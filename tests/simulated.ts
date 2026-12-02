import {
  textWith__Sources,
  flatOf__Text,
  type _Model_TextEditor_
} from "../source/core/documents/Model_TextEditor.ts"
import {
  editedOf__Request,
  HISTORY_EMPTY,
  type _History_TextEditor_,
  type _Request_Edit_
} from "../source/ui/editor/Editing_TextEditor.ts"
import type { _Proposal_Host_ } from "../source/ui/editor/Projection_TextEditor.ts"
import {
  sectionOf__Run,
  textOf__Line,
  selectedAt__ViewModel,
  type _ViewModel_TextEditor_,
  type _Position_Drawn_,
  type _Selection_Drawn_,
  type _Point_Screen_
} from "../source/ui/editor/ViewModel_TextEditor.ts"
import {
  HANDLERMAP__TEXTEDITOR,
  stateOf__ViewModel,
  viewModelOf__State,
  type _State__Viewer_TextEditor_,
  type _Command_TextEditor_,
  type _Answer_Edit_
} from "../source/ui/editor/Viewer_TextEditor.ts"
import type { _Layout_View_ } from "../source/ui/editor/View_TextEditor.tsx"
import { MODULE_WORDS_TEXT } from "../source/ui/editor/words/text.ts"
import {
  viewModelOf__Proposed,
  SOURCE_YOURS,
  type _Proposed_Model_
} from "./arbitraries.ts"

export {
  _Editor_Simulated_,
  type _Api__Editor_Simulated_
}

// the editor without a page: its model, history and the proposals over
// them, as the editor holds them, and the viewer's state, as the viewer
// holds it; a command lowered by the viewer's own handlers, on a layout faked
// as a grid, each line a row 20 high, each unit of text 10 wide, its edits
// made as the editor makes them, by editedOf__Request, and the model
// projected again, as the editor's edited does. What's drawn is read as the
// text as proposed, the lines of every run but a frame's lines as they are,
// joined, and the caret as an offset into that text

interface _Api__Handler_Simulated_ {
  state: _State__Viewer_TextEditor_
  command: _Command_TextEditor_
  layout_View: _Layout_View_
  module_Words: typeof MODULE_WORDS_TEXT
  ask_View: () => void
  edit_View: (request_Edit: _Request_Edit_) => _Answer_Edit_ | null
}

interface _Row_Grid_ {
  id_Run: string
  line: number
  text: string
}

interface _Api__Editor_Simulated_ {
  proposed_Model: _Proposed_Model_
  isHeld_Document: boolean
}

class _Editor_Simulated_ {
  model_TextEditor: _Model_TextEditor_
  history: _History_TextEditor_
  proposals: Array<_Proposal_Host_>
  isHeld_Document: boolean
  state: _State__Viewer_TextEditor_

  constructor({
    proposed_Model,
    isHeld_Document
  }: _Api__Editor_Simulated_) {
    this.model_TextEditor = proposed_Model.model_TextEditor
    this.history = HISTORY_EMPTY
    this.proposals = proposed_Model.proposals
    this.isHeld_Document = isHeld_Document
    this.state = stateOf__ViewModel(this.projected())
  }

  projected(): _ViewModel_TextEditor_ {
    return viewModelOf__Proposed({
      model_TextEditor: this.model_TextEditor,
      proposals: this.proposals
    })
  }

  edited(
    request_Edit: _Request_Edit_
  ): _Answer_Edit_ | null {
    const edited = editedOf__Request({
      model_TextEditor: this.model_TextEditor,
      proposals: this.proposals,
      source_Yours: SOURCE_YOURS,
      isHeld_Document: this.isHeld_Document,
      module_Words: MODULE_WORDS_TEXT,
      history: this.history,
      request_Edit
    })
    if (edited === null) return null
    this.model_TextEditor = edited.model_TextEditor
    this.history = edited.history
    return {
      viewModel_TextEditor: this.projected(),
      selection: edited.selection
    }
  }

  // the command lowered as the viewer lowers it, on the grid
  dispatched(
    command: _Command_TextEditor_
  ): void {
    this.state = (HANDLERMAP__TEXTEDITOR[command.kind] as (api_Command: _Api__Handler_Simulated_) => _State__Viewer_TextEditor_)({
      state: this.state,
      command,
      layout_View: this.layout(),
      module_Words: MODULE_WORDS_TEXT,
      ask_View: () => {},
      edit_View: (request_Edit) => this.edited(request_Edit)
    })
  }

  // every line of every run, in order, a row each
  rows(): Array<_Row_Grid_> {
    return this.state.viewModel_TextEditor.runs.flatMap((run_Lines) => run_Lines.lines.map((line_Run, line) => ({
      id_Run: run_Lines.id,
      line,
      text: textOf__Line(line_Run)
    })))
  }

  layout(): _Layout_View_ {
    const rows = this.rows()
    return {
      sourceAt: () => null,
      placeAt: () => null,
      targetAt: () => null,
      foldAt: () => null,
      boundaryAt: () => null,
      isMoved: () => false,
      positionAt: ({
        x,
        y
      }) => {
        const row = rows[Math.floor(y / 20)]
        return row === undefined
          ? null
          : {
            id_Run: row.id_Run,
            position: {
              line: row.line,
              offset: Math.max(
                0,
                Math.min(
                  row.text.length,
                  Math.round(x / 10)
                )
              )
            }
          }
      },
      caretOf: ({
        id_Run,
        position
      }) => {
        const index = rows.findIndex((row) => row.id_Run === id_Run && row.line === position.line)
        return index === -1
          ? null
          : {
            x: position.offset * 10,
            top: index * 20 + 2,
            bottom: index * 20 + 17,
            height_Row: 20
          }
      }
    }
  }

  // the point on the grid where a drawn position is
  pointOf(
    position_Drawn: _Position_Drawn_
  ): _Point_Screen_ | null {
    const index = this.rows().findIndex((row) => row.id_Run === position_Drawn.id_Run && row.line === position_Drawn.position.line)
    return index === -1
      ? null
      : {
        x: position_Drawn.position.offset * 10,
        y: index * 20 + 10
      }
  }

  // the runs drawing the text as proposed, every one but a frame's lines as
  // they are
  isProposed(
    id_Run: string
  ): boolean {
    return sectionOf__Run({
      viewModel_TextEditor: this.state.viewModel_TextEditor,
      id_Run
    }) !== "CURRENT_LINES"
  }

  textDrawn(): string {
    return this.state.viewModel_TextEditor.runs.filter((run_Lines) => this.isProposed(run_Lines.id)).flatMap((run_Lines) => run_Lines.lines.map(textOf__Line)).join("\n")
  }

  textProposed(): string {
    return flatOf__Text(textWith__Sources({
      model_TextEditor: this.model_TextEditor,
      sources: this.proposals.filter((proposal) => proposal.state === "OPEN" || proposal.state === "ACCEPTED").map((proposal) => proposal.source)
    }))
  }

  // the selection as drawn, its ends where the view draws them
  selectionDrawn(): _Selection_Drawn_ | null {
    return selectedAt__ViewModel({
      viewModel_TextEditor: viewModelOf__State(this.state),
      selection_TextEditor: this.state.selection
    }).selection
  }

  // a drawn position as an offset into the text as proposed, or none where
  // it's in a frame's lines as they are
  offsetOf(
    position_Drawn: _Position_Drawn_
  ): number | null {
    if (!this.isProposed(position_Drawn.id_Run)) return null
    let offset = 0
    for (const run_Lines of this.state.viewModel_TextEditor.runs) {
      if (!this.isProposed(run_Lines.id)) continue
      for (const [line, line_Run] of run_Lines.lines.entries()) {
        if (run_Lines.id === position_Drawn.id_Run && line === position_Drawn.position.line) return offset + position_Drawn.position.offset
        offset = offset + textOf__Line(line_Run).length + 1
      }
    }
    return null
  }
}
