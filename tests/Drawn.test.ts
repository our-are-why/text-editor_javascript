import {
  expect,
  test
} from "bun:test"
import fc from "fast-check"
import {
  textWith__Sources,
  flatOf__Text,
  type _Range_Text_,
  type _Position_Text_
} from "../source/core/documents/Model_TextEditor.ts"
import {
  sectionOf__Run,
  textOf__Line,
  positionIn__Run,
  selectedAt__ViewModel,
  type _ViewModel_TextEditor_
} from "../source/ui/editor/ViewModel_TextEditor.ts"
import {
  HANDLERMAP__TEXTEDITOR,
  stateOf__ViewModel,
  type _State__Viewer_TextEditor_,
  type _Command_TextEditor_
} from "../source/ui/editor/Viewer_TextEditor.ts"
import type { _Layout_View_ } from "../source/ui/editor/View_TextEditor.tsx"
import { MODULE_WORDS_TEXT } from "../source/ui/editor/words/text.ts"
import {
  modelsProposed,
  viewModelOf__Proposed,
  type _Proposed_Model_
} from "./arbitraries.ts"
import { checkedFuzz } from "./fuzzing.ts"

// what's drawn of any model, documents and the proposals over them drawn at
// random, as the editor's projection draws them: the lines it draws as
// proposed are the text as proposed, every place in a change's own words
// is drawn somewhere, a caret can be put there, and a click on any place
// drawn puts the caret just there. Each would have found, at once, what the
// input's fuzz found in the browser over minutes: a line drawn split across
// a frame's edge, a caret drawn nowhere after Enter at a line's start, or
// after a line taken out where a move lands

const isApplied = (proposed_Model: _Proposed_Model_, source: string) => proposed_Model.proposals.some((proposal) => proposal.source === source && (proposal.state === "OPEN" || proposal.state === "ACCEPTED"))

// the runs drawing the text as proposed: every one but a frame's lines as
// they are
const runsProposed = (viewModel_TextEditor: _ViewModel_TextEditor_) => viewModel_TextEditor.runs.filter((run_Lines) => sectionOf__Run({
  viewModel_TextEditor,
  id_Run: run_Lines.id
}) !== "CURRENT_LINES")

test("the lines drawn as proposed, every run's but a frame's lines as they are, in order, are the text with the applied proposals' changes, line for line", () => {
  checkedFuzz({
    name: "drawn-text",
    arbitrary: modelsProposed,
    predicate: (proposed_Model) => {
      const viewModel_TextEditor = viewModelOf__Proposed(proposed_Model)
      const sources = proposed_Model.model_TextEditor.proposed.map((changes_Source) => changes_Source.source).filter((source) => isApplied(proposed_Model, source))
      const text_Proposed = flatOf__Text(textWith__Sources({
        model_TextEditor: proposed_Model.model_TextEditor,
        sources
      }))
      const text_Drawn = runsProposed(viewModel_TextEditor).flatMap((run_Lines) => run_Lines.lines.map(textOf__Line)).join("\n")
      expect(text_Drawn).toBe(text_Proposed)
    },
    numRuns: 400
  })
})

// whether a change sits inside what another applied source's change takes
// out, its range within the other's, where by design it isn't drawn, as
// nothing inside what's taken out is
const isNested = (
  proposed_Model: _Proposed_Model_,
  source: string,
  range: _Range_Text_
) => {
  const isBefore = (
    one: _Position_Text_,
    other: _Position_Text_
  ) => one.line < other.line || (one.line === other.line && one.offset <= other.offset)
  return proposed_Model.model_TextEditor.proposed.some((changes_Source) => changes_Source.source !== source && isApplied(proposed_Model, changes_Source.source) && changes_Source.changes.some((change) => change.kind === "REPLACE" && isBefore(change.range.from, range.from) && isBefore(range.to, change.range.to) && !(change.range.from.line === change.range.to.line && change.range.from.offset === change.range.to.offset)))
}

test("every place in an applied proposal's own words, each line of them, from its start to its end, is drawn somewhere, so a caret there is drawn; but for a change inside what another applied change takes out", () => {
  checkedFuzz({
    name: "drawn-places",
    arbitrary: modelsProposed,
    predicate: (proposed_Model) => {
      const viewModel_TextEditor = viewModelOf__Proposed(proposed_Model)
      const runs = runsProposed(viewModel_TextEditor)
      const places_Undrawn = proposed_Model.model_TextEditor.proposed.filter((changes_Source) => isApplied(proposed_Model, changes_Source.source)).flatMap((changes_Source) => changes_Source.changes.flatMap((change, index) => change.kind !== "REPLACE" || isNested(proposed_Model, changes_Source.source, change.range)
        ? []
        : change.next.lines.flatMap((line_Text, line) => Array.from(
          {
            length: Array.from(line_Text).length + 1
          },
          (_each, offset) => ({
            id_Text: {
              kind: "CHANGE" as const,
              source: changes_Source.source,
              index,
              on: {
                kind: "DOCUMENT" as const
              }
            },
            position: {
              line,
              offset
            }
          })
        )).filter((place_Text) => !runs.some((run_Lines) => positionIn__Run({
          run_Lines,
          place_Text
        }) !== null)).map((place_Text) => `${place_Text.id_Text.source}#${place_Text.id_Text.index} ${place_Text.position.line}:${place_Text.position.offset}`)))
      expect(places_Undrawn).toEqual([])
    },
    numRuns: 400
  })
})

// a click, as the viewer lowers one, on a layout that says the point's at
// the place asked
const clickedAt = (
  state: _State__Viewer_TextEditor_,
  id_Run: string,
  line: number,
  offset: number
): _State__Viewer_TextEditor_ => {
  const layout_View: _Layout_View_ = {
    sourceAt: () => null,
    placeAt: () => null,
    targetAt: () => null,
    foldAt: () => null,
    boundaryAt: () => null,
    positionAt: () => ({
      id_Run,
      position: {
        line,
        offset
      }
    }),
    caretOf: () => null,
    isMoved: () => false
  }
  const command: _Command_TextEditor_ = {
    kind: "PLACE",
    point_Screen: {
      x: 0,
      y: 0
    },
    isExtending: false
  }
  return (HANDLERMAP__TEXTEDITOR.PLACE as (api: {
    state: _State__Viewer_TextEditor_
    command: _Command_TextEditor_
    layout_View: _Layout_View_
    module_Words: typeof MODULE_WORDS_TEXT
    ask_View: () => void
    edit_View: () => null
  }) => _State__Viewer_TextEditor_)({
    state,
    command,
    layout_View,
    module_Words: MODULE_WORDS_TEXT,
    ask_View: () => {},
    edit_View: () => null
  })
}

test("a click on any place drawn as proposed, at every character boundary of every line, puts the caret just there", () => {
  checkedFuzz({
    name: "drawn-click",
    arbitrary: modelsProposed,
    predicate: (proposed_Model) => {
      const viewModel_TextEditor = viewModelOf__Proposed(proposed_Model)
      const state = stateOf__ViewModel(viewModel_TextEditor)
      const missed = runsProposed(viewModel_TextEditor).flatMap((run_Lines) => run_Lines.lines.flatMap((line_Run, line) => {
        const text = textOf__Line(line_Run)
        const offsets = [
          0,
          ...Array.from(text).map((_character, index) => Array.from(text).slice(
            0,
            index + 1
          ).join("").length)
        ]
        return offsets.flatMap((offset) => {
          const state_Clicked = clickedAt(
            state,
            run_Lines.id,
            line,
            offset
          )
          const head = selectedAt__ViewModel({
            viewModel_TextEditor,
            selection_TextEditor: state_Clicked.selection
          }).selection?.head ?? null
          return head !== null && head.id_Run === run_Lines.id && head.position.line === line && head.position.offset === offset
            ? []
            : [`${run_Lines.id} ${line}:${offset} → ${head === null ? "nowhere" : `${head.id_Run} ${head.position.line}:${head.position.offset}`}`]
        })
      }))
      expect(missed).toEqual([])
    },
    numRuns: 300
  })
})
