import {
  expect,
  test
} from "bun:test"
import fc from "fast-check"
import {
  flatOf__Text,
  modelAt__Text,
  type _Model_TextEditor_,
  type _Position_Text_,
  type _Range_Text_
} from "../source/core/documents/Model_TextEditor.ts"
import type { _Proposal_Host_ } from "../source/ui/editor/Projection_TextEditor.ts"
import {
  textOf__Line,
  type _Place_Text_,
  type _Position_Drawn_
} from "../source/ui/editor/ViewModel_TextEditor.ts"
import {
  modelsProposed,
  SOURCE_YOURS
} from "./arbitraries.ts"
import {
  _Editor_Simulated_,
  type _Api__Editor_Simulated_
} from "./simulated.ts"
import {
  stepsSwarmed,
  doneOn__Editor,
  type _Step_Typed_
} from "./steps.ts"
import { checkedFuzz } from "./fuzzing.ts"

// the editor's own logic fuzzed, no page: a model drawn at random, held as a
// task holds its document or not, and a run of steps, `steps.ts`'s, each run
// from a few kinds only, a swarm, so a long run of one kind happens, each
// lowered by the viewer's own handlers on a layout faked as a grid, each edit
// made as the editor makes it. After every step, what must hold: what's drawn
// as proposed is the text as proposed; a selection is drawn wherever there is
// one; a task's document never changes; what's typed, pasted or composed is
// just where the caret was, or over what was selected, the caret just after
// it; a move by a character moves the caret, where there's one to move over,
// and an extend, where there's one in the anchor's run; a delete takes out
// just a stretch next to the caret, a character's where it's by a character,
// or what was selected, as a cut does. Typing at a caret changes nothing only
// where it's refused: in the words of a proposal that can't be edited, in the
// document inside an open or accepted proposal's change, which locks it, or
// where a change of yours would have the same span as another's, which the
// model refuses, at another's insertion or at the start of what a move carries
// where that's a character at most, as a moved empty line. Typing over a
// selection, and a delete, may still change nothing anywhere, for now. And at
// the end, every edit undone gives back the text it began with, every one
// redone again the text it ended with

// the editor as a host shows it: in a task, its document held, with the
// proposals over it; by hand, the document alone, as a host gives no
// proposals outside a task
const editorsDrawn = fc.tuple(
  modelsProposed,
  fc.boolean()
).map(([proposed_Model, isHeld_Document]): _Api__Editor_Simulated_ => isHeld_Document
  ? {
    proposed_Model,
    isHeld_Document,
    observers: []
  }
  : {
    proposed_Model: {
      model_TextEditor: {
        document: proposed_Model.model_TextEditor.document,
        proposed: []
      },
      proposals: []
    },
    isHeld_Document,
    observers: []
  })

interface _Before_Step_ {
  text: string
  from: number | null
  to: number | null
  head: number | null
  least_Run: number | null
  most_Run: number | null
  isCollapsed: boolean
  places_Caret: Array<_Place_Text_>
}

// where the selection is in the text as proposed, its ends ordered, or none
// where an end's in a frame's lines as they are; where its head is, and the
// least and most it can extend to, the anchor's run's start and end, as an
// extend keeps the head in the anchor's run; and the places at the
// caret: its ends', and every text's drawn just where its head is, as the
// viewer types at the one it picks of them
function beforeOf__Editor(
  editor: _Editor_Simulated_
): _Before_Step_ {
  const selection = editor.selectionDrawn()
  const anchor = selection === null ? null : editor.offsetOf(selection.anchor)
  const head = selection === null ? null : editor.offsetOf(selection.head)
  const run_Anchor = selection === null ? undefined : editor.state.viewModel_TextEditor.runs.find((run_Lines) => run_Lines.id === selection.anchor.id_Run)
  const line_Last = run_Anchor?.lines.at(-1)
  return {
    text: editor.textDrawn(),
    from: anchor === null || head === null ? null : Math.min(
      anchor,
      head
    ),
    to: anchor === null || head === null ? null : Math.max(
      anchor,
      head
    ),
    head,
    least_Run: run_Anchor === undefined
      ? null
      : editor.offsetOf({
        id_Run: run_Anchor.id,
        position: {
          line: 0,
          offset: 0
        }
      }),
    most_Run: run_Anchor === undefined || line_Last === undefined
      ? null
      : editor.offsetOf({
        id_Run: run_Anchor.id,
        position: {
          line: run_Anchor.lines.length - 1,
          offset: textOf__Line(line_Last).length
        }
      }),
    isCollapsed: anchor !== null && anchor === head,
    places_Caret: editor.state.selection === null || selection === null
      ? []
      : [
        editor.state.selection.anchor,
        editor.state.selection.head,
        ...placesAt__Drawn({
          editor,
          position_Drawn: selection.head
        })
      ]
  }
}

interface _Api___placesAt__Drawn_ {
  editor: _Editor_Simulated_
  position_Drawn: _Position_Drawn_
}

// every text's place drawn at a position: each origin on its line that the
// position is in or at the edge of
function placesAt__Drawn({
  editor,
  position_Drawn
}: _Api___placesAt__Drawn_): Array<_Place_Text_> {
  const line_Run = editor.state.viewModel_TextEditor.runs.find((run_Lines) => run_Lines.id === position_Drawn.id_Run)?.lines[position_Drawn.position.line]
  if (line_Run === undefined) return []
  const offset = position_Drawn.position.offset
  return line_Run.origins.flatMap((origin_Line) => origin_Line.from <= offset && offset <= origin_Line.to
    ? [
      {
        id_Text: origin_Line.id_Text,
        position: {
          line: origin_Line.position.line,
          offset: origin_Line.position.offset + Array.from(textOf__Line(line_Run).slice(
            origin_Line.from,
            offset
          )).length
        }
      }
    ]
    : [])
}

interface _Api___brokenAfter__Step_ {
  editor: _Editor_Simulated_
  step: _Step_Typed_
  before: _Before_Step_
  model_Before: _Model_TextEditor_
  text_Document: string
}

// what of what must hold doesn't, after a step, said, or nothing
function brokenAfter__Step({
  editor,
  step,
  before,
  model_Before,
  text_Document
}: _Api___brokenAfter__Step_): string | null {
  const text_Drawn = editor.textDrawn()
  if (text_Drawn !== editor.textProposed()) return `what's drawn isn't the text as proposed: ${JSON.stringify(text_Drawn)} for ${JSON.stringify(editor.textProposed())}`
  if (editor.state.selection !== null && editor.selectionDrawn() === null) return "a selection with no caret drawn"
  if (editor.isHeld_Document && flatOf__Text(editor.model_TextEditor.document) !== text_Document) return "a task's document changed"
  const isEdited = editor.model_TextEditor !== model_Before
  const after = beforeOf__Editor(editor)
  const text_Put = textOfStep(step)
  if (text_Put !== null && before.from !== null && before.to !== null) {
    if (!isEdited && text_Drawn !== before.text) return "nothing edited, yet what's drawn changed"
    if (!isEdited) {
      return !before.isCollapsed || before.places_Caret.some((place_Text) => isRefusable__Place({
        model_TextEditor: model_Before,
        proposals: editor.proposals,
        place_Text
      }))
        ? null
        : `${JSON.stringify(text_Put)} put in at ${before.from} of ${JSON.stringify(before.text)} changed nothing, where nothing refuses it`
    }
    const text_Expected = before.text.slice(
      0,
      before.from
    ) + text_Put + before.text.slice(before.to)
    if (text_Drawn !== text_Expected) return `${JSON.stringify(text_Put)} put in at ${before.from}-${before.to} of ${JSON.stringify(before.text)} gave ${JSON.stringify(text_Drawn)}, not ${JSON.stringify(text_Expected)}`
    if (after.isCollapsed && after.from !== before.from + text_Put.length) return `the caret's at ${after.from} after ${JSON.stringify(text_Put)} put in at ${before.from}, not just after it`
  }
  if (step.kind === "MOVE" && step.by === "CHARACTER" && (step.isExtending || before.isCollapsed) && before.head !== null && after.head !== null) {
    const least = step.isExtending ? before.least_Run : 0
    const most = step.isExtending ? before.most_Run : before.text.length
    const isRoom = least !== null && most !== null && (step.direction === "FORWARD" ? before.head < most : before.head > least)
    if (isRoom && after.head === before.head) return `${step.isExtending ? "an extend" : "a move"} ${step.direction} by a character at ${before.head} of ${JSON.stringify(before.text)} didn't move the caret`
  }
  if (step.kind === "COMMAND" && step.which === "CUT" && !before.isCollapsed && before.from !== null && before.to !== null && isEdited) {
    const text_Expected = before.text.slice(
      0,
      before.from
    ) + before.text.slice(before.to)
    if (text_Drawn !== text_Expected) return `a cut of ${before.from}-${before.to} of ${JSON.stringify(before.text)} gave ${JSON.stringify(text_Drawn)}, not what was selected taken out`
  }
  if (step.kind === "DELETE" && before.from !== null && before.to !== null) {
    if (!isEdited) return text_Drawn === before.text ? null : "nothing edited, yet what's drawn changed"
    if (!before.isCollapsed) {
      const text_Expected = before.text.slice(
        0,
        before.from
      ) + before.text.slice(before.to)
      return text_Drawn === text_Expected ? null : `the selection ${before.from}-${before.to} of ${JSON.stringify(before.text)} deleted gave ${JSON.stringify(text_Drawn)}`
    }
    const isBackward = step.direction === "BACKWARD"
    const length_Taken = before.text.length - text_Drawn.length
    const from_Taken = isBackward ? before.from - length_Taken : before.from
    const isStretch = length_Taken > 0 && before.text.slice(
      0,
      from_Taken
    ) + before.text.slice(from_Taken + length_Taken) === text_Drawn
    if (!isStretch) return `a delete ${step.direction} by ${step.by} at ${before.from} of ${JSON.stringify(before.text)} gave ${JSON.stringify(text_Drawn)}, not a stretch taken out next to the caret`
    if (step.by === "CHARACTER" && length_Taken !== lengthOf__Grapheme({
      text: before.text,
      offset: before.from,
      isBefore: isBackward
    })) return `a delete ${step.direction} by a character at ${before.from} of ${JSON.stringify(before.text)} took ${length_Taken} units, not a character's`
  }
  return null
}

// what the step put in, where something was put in
const textOfStep = (step: _Step_Typed_) => step.kind === "TYPE" ? step.text : step.kind === "COMPOSE" ? step.texts.at(-1) ?? "" : null

interface _Api___isRefusable__Place_ {
  model_TextEditor: _Model_TextEditor_
  proposals: Array<_Proposal_Host_>
  place_Text: _Place_Text_
}

// whether typing at a place may be refused: in the words of a proposal that
// can't be edited, or at or inside an open or accepted change stated on them,
// which locks them there, its edges too, as where a change within sits the
// words' place and its are one point; in the document strictly inside an open
// or accepted proposal's change, which locks it; or where a change of yours
// would have the same span as another's, at another's insertion, where there
// may be no character beside it to take in, or at the start of what an
// applied move carries, where the document's own words in it, outside the
// replacements inside it, applied or not, are a character at most, as a moved
// empty line's line break, a character taken in from it, joined with those
// replacements, or on one's very span, covering all the move does
function isRefusable__Place({
  model_TextEditor,
  proposals,
  place_Text
}: _Api___isRefusable__Place_): boolean {
  const isApplied = (source: string) => proposals.some((proposal) => proposal.source === source && (proposal.state === "OPEN" || proposal.state === "ACCEPTED"))
  const id_Text = place_Text.id_Text
  const position = place_Text.position
  const orderOf = (position_Other: _Position_Text_) => position_Other.line - position.line || position_Other.offset - position.offset
  if (id_Text.kind === "CHANGE") return !isApplied(id_Text.source) || modelAt__Text({
    model_TextEditor,
    id_Text
  }).proposed.some((changes_Source) => isApplied(changes_Source.source) && changes_Source.changes.some((change) => orderOf(change.range.from) <= 0 && orderOf(change.range.to) >= 0))
  return model_TextEditor.proposed.some((changes_Source) => changes_Source.source !== SOURCE_YOURS && changes_Source.changes.some((change) => isApplied(changes_Source.source) && orderOf(change.range.from) < 0 && orderOf(change.range.to) > 0 || orderOf(change.range.from) === 0 && orderOf(change.range.to) === 0 || change.kind === "MOVE" && isApplied(changes_Source.source) && orderOf(change.range.from) === 0 && countOf__DocumentCarried({
    model_TextEditor,
    range_Move: change.range
  }) <= 1))
}

interface _Api___countOf__DocumentCarried_ {
  model_TextEditor: _Model_TextEditor_
  range_Move: _Range_Text_
}

// how many of the document's own characters a move carries, its code points
// in the move's range that no replacement inside it covers
function countOf__DocumentCarried({
  model_TextEditor,
  range_Move
}: _Api___countOf__DocumentCarried_): number {
  const indexOf = (position: _Position_Text_) => model_TextEditor.document.lines.slice(
    0,
    position.line
  ).reduce(
    (index, line) => index + Array.from(line).length + 1,
    position.offset
  )
  const from_Move = indexOf(range_Move.from)
  const to_Move = indexOf(range_Move.to)
  const ranges_Covered = model_TextEditor.proposed.flatMap((changes_Source) => changes_Source.changes).flatMap((change) => change.kind === "REPLACE" && from_Move <= indexOf(change.range.from) && indexOf(change.range.to) <= to_Move
    ? [
      [
        indexOf(change.range.from),
        indexOf(change.range.to)
      ]
    ]
    : [])
  return Array.from(
    {
      length: to_Move - from_Move
    },
    (_codePoint, index) => from_Move + index
  ).filter((index) => !ranges_Covered.some(([from, to]) => from !== undefined && to !== undefined && from <= index && index < to)).length
}

interface _Api___lengthOf__Grapheme_ {
  text: string
  offset: number
  isBefore: boolean
}

// a grapheme's length, before or after an offset in a text
function lengthOf__Grapheme({
  text,
  offset,
  isBefore
}: _Api___lengthOf__Grapheme_): number {
  const boundaries = [
    ...[...new Intl.Segmenter(
      undefined,
      {
        granularity: "grapheme"
      }
    ).segment(text)].map((segment) => segment.index),
    text.length
  ]
  const index = boundaries.findIndex((boundary) => boundary >= offset)
  return isBefore
    ? offset - (boundaries[index - 1] ?? offset)
    : (boundaries[index + (boundaries[index] === offset ? 1 : 0)] ?? offset) - offset
}

test("whatever's done, in whatever order, at random, what must hold of the editor holds after every step, and undoing everything gives back where it began", () => {
  checkedFuzz({
    name: "typed",
    arbitrary: fc.tuple(
      editorsDrawn,
      stepsSwarmed
    ),
    predicate: ([
      api_Editor,
      steps
    ]) => {
      const editor = new _Editor_Simulated_(api_Editor)
      const text_Start = editor.textDrawn()
      const text_Document = flatOf__Text(editor.model_TextEditor.document)
      for (const [index, step] of steps.entries()) {
        const before = beforeOf__Editor(editor)
        const model_Before = editor.model_TextEditor
        doneOn__Editor({
          editor,
          step
        })
        const broken = brokenAfter__Step({
          editor,
          step,
          before,
          model_Before,
          text_Document
        })
        if (broken !== null) throw new Error(`step ${index}, ${JSON.stringify(step)}: ${broken}`)
      }
      for (let count = 0; editor.history.redos.length > 0 && count < 200; count = count + 1) editor.dispatched({
        kind: "REDO"
      })
      const text_Top = editor.textDrawn()
      for (let count = 0; editor.history.undos.length > 0 && count < 200; count = count + 1) editor.dispatched({
        kind: "UNDO"
      })
      expect(editor.textDrawn()).toBe(text_Start)
      for (let count = 0; editor.history.redos.length > 0 && count < 200; count = count + 1) editor.dispatched({
        kind: "REDO"
      })
      expect(editor.textDrawn()).toBe(text_Top)
    },
    numRuns: 300
  })
})
