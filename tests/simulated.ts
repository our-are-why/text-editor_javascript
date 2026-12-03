import {
  textWith__Sources,
  flatOf__Text,
  type _Model_TextEditor_
} from "../source/core/documents/Model_TextEditor.ts"
import {
  editedOf__Request,
  carriedOf__Selection,
  HISTORY_EMPTY,
  type _History_TextEditor_,
  type _Request_Edit_
} from "../source/ui/editor/Editing_TextEditor.ts"
import {
  appliedOf__Edited,
  carriedOf__Update,
  ISHELDMAP__KIND_MODE,
  type _Applied_Edit_,
  type _Update_Host_
} from "../source/ui/editor/TextEditor.ts"
import type { _Proposal_Host_ } from "../source/ui/editor/Projection_TextEditor.ts"
import {
  sectionOf__Run,
  textOf__Line,
  selectedAt__ViewModel,
  type _ViewModel_TextEditor_,
  type _Position_Drawn_,
  type _Selection_Drawn_,
  type _Point_Screen_,
  MODULE_PLAINTEXT
} from "../source/ui/editor/ViewModel_TextEditor.ts"
import {
  HANDLERMAP__TEXTEDITOR,
  stateOf__ViewModel,
  viewModelOf__State,
  type _State__Viewer_TextEditor_,
  type _Command_TextEditor_,
  type _Answer_Edit_,
  type _Asked_Host_
} from "../source/ui/editor/Viewer_TextEditor.ts"
import type { _Layout_View_ } from "../source/ui/editor/View_TextEditor.tsx"
import { MODULE_WORDS_TEXT } from "../source/ui/editor/words/text.ts"
import { viewModelOf__Model } from "../source/ui/editor/Projection_TextEditor.ts"
import { MODULE_READING_TEXT } from "../source/ui/editor/readings/text.ts"
import {
  SOURCE_YOURS,
  type _Proposed_Model_
} from "./arbitraries.ts"

export {
  _Editor_Simulated_,
  type _Api__Editor_Simulated_,
  type _Observer_Editor_Simulated_
}

// the editor without a page: its model, history and the proposals over
// them, as the editor holds them, and the viewer's state, as the viewer
// holds it; a command lowered by the viewer's own handlers, on a layout faked
// as a grid, each line a row 20 high, each unit of text 10 wide, its edits
// made as the editor makes them, by editedOf__Request, and the model
// projected again, as the editor's edited does. Each edit's told its
// observers once the command's done, as the editor tells its host in a
// microtask, by the editor's own appliedOf__Edited; and a host's update
// taken as the editor's update takes it, its history and selection carried
// by the editor's own carriedOf__Update, the selection kept only where it's
// still drawn, as the viewer's show keeps it. What's drawn is read as the
// text as proposed, the lines of every run but a frame's lines as they are,
// joined, and the caret as an offset into that text

interface _Api__Handler_Simulated_ {
  state: _State__Viewer_TextEditor_
  command: _Command_TextEditor_
  layout_View: _Layout_View_
  module_Words: typeof MODULE_WORDS_TEXT
  ask_View: (asked_Host: _Asked_Host_) => void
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
  observers: Array<_Observer_Editor_Simulated_>
}

interface _Observer_Editor_Simulated_ {
  applied: (applied_Edit: _Applied_Edit_) => void
  asked: (asked_Host: _Asked_Host_) => void
}

class _Editor_Simulated_ {
  model_TextEditor: _Model_TextEditor_
  history: _History_TextEditor_
  proposals: Array<_Proposal_Host_>
  isHeld_Document: boolean
  observers: Array<_Observer_Editor_Simulated_>
  applieds_Waiting: Array<_Applied_Edit_>
  askeds_Waiting: Array<_Asked_Host_>
  context: _Update_Host_
  state: _State__Viewer_TextEditor_

  constructor({
    proposed_Model,
    isHeld_Document,
    observers
  }: _Api__Editor_Simulated_) {
    this.model_TextEditor = proposed_Model.model_TextEditor
    this.history = HISTORY_EMPTY
    this.proposals = proposed_Model.proposals
    this.isHeld_Document = isHeld_Document
    this.observers = observers
    this.applieds_Waiting = []
    this.askeds_Waiting = []
    this.context = {
      model_TextEditor: this.model_TextEditor,
      name_Document: "fuzzed.txt",
      proposals: this.proposals,
      mode: {
        kind: "MANUAL"
      },
      tasks: [],
      files: [],
      rounds_Landed: [],
      isListening_Agent: false,
      isShown_Board: false,
      state_Program: "RUNNING",
      toasts: [],
      notice: {
        kind: "NONE"
      },
      ranges_Frame: [],
      reshapes_Frame: []
    }
    this.state = stateOf__ViewModel(this.projected())
  }

  // projected as the editor projects, from what the host last gave it, or,
  // given nothing yet, as by hand
  projected(): _ViewModel_TextEditor_ {
    return viewModelOf__Model({
      ...this.context,
      model_TextEditor: this.model_TextEditor,
      proposals: this.proposals,
      source_Yours: SOURCE_YOURS,
      module_Language: MODULE_PLAINTEXT,
      module_Reading: MODULE_READING_TEXT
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
    this.applieds_Waiting.push(appliedOf__Edited({
      request_Edit,
      edited,
      model_Before: this.model_TextEditor
    }))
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
      ask_View: (asked_Host) => this.askeds_Waiting.push(asked_Host),
      edit_View: (request_Edit) => this.edited(request_Edit)
    })
    for (const applied_Edit of this.applieds_Waiting.splice(0)) {
      for (const observer of this.observers) observer.applied(applied_Edit)
    }
    for (const asked_Host of this.askeds_Waiting.splice(0)) {
      for (const observer of this.observers) observer.asked(asked_Host)
    }
  }

  // a host's update, as the editor takes it
  update(
    update_Host: _Update_Host_
  ): void {
    const isKept_Model = update_Host.model_TextEditor === this.model_TextEditor
    const model_Before = this.model_TextEditor
    this.context = update_Host
    this.model_TextEditor = update_Host.model_TextEditor
    this.proposals = update_Host.proposals
    this.isHeld_Document = ISHELDMAP__KIND_MODE[update_Host.mode.kind]
    const selection_Carried = this.state.selection
    if (!isKept_Model) {
      const carried_Update = carriedOf__Update({
        model_Before,
        model_After: this.model_TextEditor,
        history: this.history,
        source_Yours: SOURCE_YOURS
      })
      this.history = carried_Update.history
      this.state = {
        ...this.state,
        selection: selection_Carried === null || carried_Update.steps.length === 0
          ? selection_Carried
          : carriedOf__Selection({
            selection: selection_Carried,
            steps: carried_Update.steps
          })
      }
    }
    const viewModel_TextEditor = this.projected()
    const isDrawn_Selection = selectedAt__ViewModel({
      viewModel_TextEditor,
      selection_TextEditor: this.state.selection
    }).selection !== null
    this.state = {
      ...this.state,
      viewModel_TextEditor,
      selection: isDrawn_Selection ? this.state.selection : null
    }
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
