import {
  expect,
  test
} from "bun:test"
import fc from "fast-check"
import {
  flatOf__Text,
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
  bufferOf__ViewModel,
  viewModelOf__State,
  type _Command_TextEditor_,
  type _Unit_Move_,
  type _Direction_Move_
} from "../source/ui/editor/Viewer_TextEditor.ts"
import {
  modelsProposed,
  SOURCE_YOURS
} from "./arbitraries.ts"
import {
  _Editor_Simulated_,
  type _Api__Editor_Simulated_
} from "./simulated.ts"

// the editor's own logic fuzzed, no page: a model drawn at random, held as a
// task holds its document or not, and a run of what the keyboard's and the
// mouse's modules and the text input ask, drawn at random, each run from a
// few kinds only, a swarm, so a long run of one kind happens: moves and
// extends by a character, a word, an edge or a line, either way; typing, a
// line break, a paste; deletes, either way, by any unit; undo and redo;
// clicks anywhere drawn; an input method's compositions, as the EditContext
// sends them, each update a range of what it holds. Each lowered by the
// viewer's own handlers on a layout faked as a grid, each edit made as the
// editor makes it. After every step, what must hold: what's drawn as
// proposed is the text as proposed; a selection is drawn wherever there is
// one; a task's document never changes; what's typed, pasted or composed is
// just where the caret was, or over what was selected, the caret just after
// it; a move by a character moves the caret, where there's one to move
// over, and an extend, where there's one in the anchor's run; a delete takes out just a stretch next to the caret, a character's
// where it's by a character, or what was selected. Typing at a caret
// changes nothing only where it's refused: in the words of a proposal that
// can't be edited, in the document inside an open or accepted proposal's
// change, which locks it, or where a change of yours would have the same
// span as another's, which the model refuses, at another's insertion or at
// the start of what a move carries where that's a character at most, as a
// moved empty line. Typing over a selection, and a delete, may still
// change nothing anywhere, for now. And at the end, every edit undone gives
// back the text it began with, every one redone again the text it ended
// with

type _Step_Typed_ =
  | _MOVE_Step_Typed_
  | _TYPE_Step_Typed_
  | _DELETE_Step_Typed_
  | _HISTORY_Step_Typed_
  | _CLICK_Step_Typed_
  | _COMPOSE_Step_Typed_

interface _MOVE_Step_Typed_ {
  kind: "MOVE"
  isExtending: boolean
  by: _Unit_Move_
  direction: _Direction_Move_
}

interface _TYPE_Step_Typed_ {
  kind: "TYPE"
  text: string
  how: "TYPED" | "ENTER" | "PASTED"
}

interface _DELETE_Step_Typed_ {
  kind: "DELETE"
  by: _Unit_Move_
  direction: _Direction_Move_
}

interface _HISTORY_Step_Typed_ {
  kind: "HISTORY"
  isUndo: boolean
}

interface _CLICK_Step_Typed_ {
  kind: "CLICK"
  line: number
  offset: number
  isExtending: boolean
}

interface _COMPOSE_Step_Typed_ {
  kind: "COMPOSE"
  texts: Array<string>
}

const units: Array<_Unit_Move_> = [
  "CHARACTER",
  "WORD",
  "EDGE",
  "LINE"
]

const directions: Array<_Direction_Move_> = [
  "FORWARD",
  "BACKWARD"
]

const stepsOfKind: { [Kind in _Step_Typed_["kind"]]: fc.Arbitrary<_Step_Typed_> } = {
  MOVE: fc.record({
    kind: fc.constant("MOVE" as const),
    isExtending: fc.boolean(),
    by: fc.constantFrom(...units),
    direction: fc.constantFrom(...directions)
  }),
  TYPE: fc.oneof(
    fc.record({
      kind: fc.constant("TYPE" as const),
      text: fc.constantFrom(
        "a",
        "x",
        " ",
        "é",
        "👍🏽",
        "ab"
      ),
      how: fc.constant("TYPED" as const)
    }),
    fc.record({
      kind: fc.constant("TYPE" as const),
      text: fc.constant("\n"),
      how: fc.constant("ENTER" as const)
    }),
    fc.record({
      kind: fc.constant("TYPE" as const),
      text: fc.constantFrom(
        "pasted",
        "two\nlines",
        "\n"
      ),
      how: fc.constant("PASTED" as const)
    })
  ),
  DELETE: fc.record({
    kind: fc.constant("DELETE" as const),
    by: fc.constantFrom(
      "CHARACTER" as const,
      "WORD" as const,
      "EDGE" as const
    ),
    direction: fc.constantFrom(...directions)
  }),
  HISTORY: fc.record({
    kind: fc.constant("HISTORY" as const),
    isUndo: fc.boolean()
  }),
  CLICK: fc.record({
    kind: fc.constant("CLICK" as const),
    line: fc.double({
      min: 0,
      max: 0.999,
      noNaN: true
    }),
    offset: fc.double({
      min: 0,
      max: 1,
      noNaN: true
    }),
    isExtending: fc.boolean()
  }),
  COMPOSE: fc.record({
    kind: fc.constant("COMPOSE" as const),
    texts: fc.constantFrom<Array<string>>(
      [
        "´",
        "é"
      ],
      [
        "n",
        "ni",
        "に",
        "日本"
      ],
      [
        "k",
        "か"
      ]
    )
  })
}

const kinds = Object.keys(stepsOfKind) as Array<_Step_Typed_["kind"]>

// the editor as a host shows it: in a task, its document held, with the
// proposals over it; by hand, the document alone, as a host gives no
// proposals outside a task
const editorsDrawn = fc.tuple(
  modelsProposed,
  fc.boolean()
).map(([proposed_Model, isHeld_Document]): _Api__Editor_Simulated_ => isHeld_Document
  ? {
    proposed_Model,
    isHeld_Document
  }
  : {
    proposed_Model: {
      model_TextEditor: {
        document: proposed_Model.model_TextEditor.document,
        proposed: []
      },
      proposals: []
    },
    isHeld_Document
  })

// a run's steps, of the few kinds the run draws, a click first so there's a
// caret
const stepsSwarmed = fc.subarray(
  kinds,
  {
    minLength: 1
  }
).chain((kinds_Run) => fc.tuple(
  stepsOfKind.CLICK,
  fc.array(
    fc.oneof(...kinds_Run.map((kind) => stepsOfKind[kind])),
    {
      maxLength: 30
    }
  )
)).map(([click, steps]) => [
  click,
  ...steps
])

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

interface _Api___doneOn__Editor_ {
  editor: _Editor_Simulated_
  step: _Step_Typed_
}

// the step done, as the modules and the text input ask it
function doneOn__Editor({
  editor,
  step
}: _Api___doneOn__Editor_): void {
  if (step.kind === "COMPOSE") {
    composedOn__Editor({
      editor,
      texts: step.texts
    })
    return
  }
  const commandsOf = COMMANDSMAP__KIND_STEP[step.kind] as (api_Commands: _Api___commandsOf__Step_<_Step_Typed_>) => Array<_Command_TextEditor_>
  for (const command of commandsOf({
    editor,
    step
  })) editor.dispatched(command)
}

interface _Api___composedOn__Editor_ {
  editor: _Editor_Simulated_
  texts: Array<string>
}

// an input method's composition, as the EditContext sends it: the first
// update over what it was told is selected, each after over what the one
// before put in, each a range of the text as the EditContext holds it, as
// the viewer keeps it; then the commit, which repeats the last
function composedOn__Editor({
  editor,
  texts
}: _Api___composedOn__Editor_): void {
  const buffer = bufferOf__ViewModel({
    viewModel_TextEditor: viewModelOf__State(editor.state),
    selection_TextEditor: editor.state.selection
  })
  if (buffer === null) return
  let text_Context = buffer.text
  const from = Math.min(
    buffer.selectionStart,
    buffer.selectionEnd
  )
  let to = Math.max(
    buffer.selectionStart,
    buffer.selectionEnd
  )
  for (const text of [
    ...texts,
    texts.at(-1) ?? ""
  ]) {
    editor.dispatched({
      kind: "REPLACE",
      text_Context,
      from,
      to,
      text
    })
    text_Context = text_Context.slice(
      0,
      from
    ) + text + text_Context.slice(to)
    to = from + text.length
  }
}

type _CommandsMap__Kind_Step_ = {
  [Kind in Exclude<_Step_Typed_["kind"], "COMPOSE">]: (api_Commands: _Api___commandsOf__Step_<Extract<_Step_Typed_, { kind: Kind }>>) => Array<_Command_TextEditor_>
}

interface _Api___commandsOf__Step_<Step extends _Step_Typed_> {
  editor: _Editor_Simulated_
  step: Step
}

// the commands each kind of step dispatches, a composition aside, which
// answers what the viewer holds after each update
const COMMANDSMAP__KIND_STEP: _CommandsMap__Kind_Step_ = {
  MOVE: ({
    step
  }) => [
    {
      kind: step.isExtending ? "EXTEND" : "MOVE",
      by: step.by,
      direction: step.direction
    }
  ],
  TYPE: ({
    step
  }) => [
    step.how === "PASTED"
      ? {
        kind: "PASTE",
        text: step.text
      }
      : {
        kind: "INSERT",
        text: step.text,
        isTyping: step.how === "TYPED"
      }
  ],
  DELETE: ({
    step
  }) => [
    {
      kind: "DELETE",
      by: step.by,
      direction: step.direction
    }
  ],
  HISTORY: ({
    step
  }) => [
    {
      kind: step.isUndo ? "UNDO" : "REDO"
    }
  ],
  CLICK: ({
    editor,
    step
  }) => {
    const lines = editor.state.viewModel_TextEditor.runs.filter((run_Lines) => editor.isProposed(run_Lines.id)).flatMap((run_Lines) => run_Lines.lines.map((line_Run, line): _Clickable_Line_ => ({
      id_Run: run_Lines.id,
      line,
      length: textOf__Line(line_Run).length
    })))
    const line_Clicked = lines[Math.floor(step.line * lines.length)]
    if (line_Clicked === undefined) return []
    const point = editor.pointOf({
      id_Run: line_Clicked.id_Run,
      position: {
        line: line_Clicked.line,
        offset: Math.round(step.offset * line_Clicked.length)
      }
    })
    return point === null
      ? []
      : [
        {
          kind: "PLACE",
          point_Screen: point,
          isExtending: step.isExtending
        },
        {
          kind: "RELEASE"
        }
      ]
  }
}

interface _Clickable_Line_ {
  id_Run: string
  line: number
  length: number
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
// can't be edited; in the document strictly inside an open or accepted
// proposal's change, which locks it; or where a change of yours would have
// the same span as another's, at another's insertion, where there may be no
// character beside it to take in, or at the start of what an applied move
// carries, where that's a character at most, as a moved empty line's line
// break, a character taken in from it covering all the move does
function isRefusable__Place({
  model_TextEditor,
  proposals,
  place_Text
}: _Api___isRefusable__Place_): boolean {
  const isApplied = (source: string) => proposals.some((proposal) => proposal.source === source && (proposal.state === "OPEN" || proposal.state === "ACCEPTED"))
  const id_Text = place_Text.id_Text
  if (id_Text.kind === "CHANGE") return !isApplied(id_Text.source)
  const position = place_Text.position
  const orderOf = (position_Other: _Position_Text_) => position_Other.line - position.line || position_Other.offset - position.offset
  return model_TextEditor.proposed.some((changes_Source) => changes_Source.source !== SOURCE_YOURS && changes_Source.changes.some((change) => isApplied(changes_Source.source) && orderOf(change.range.from) < 0 && orderOf(change.range.to) > 0 || orderOf(change.range.from) === 0 && orderOf(change.range.to) === 0 || change.kind === "MOVE" && isApplied(changes_Source.source) && orderOf(change.range.from) === 0 && [...new Intl.Segmenter().segment(textCarried__Move({
    model_TextEditor,
    sources_Applied: proposals.flatMap((proposal) => isApplied(proposal.source)
      ? [
        proposal.source
      ]
      : []),
    range_Move: change.range
  }))].length <= 1))
}

interface _Api___textCarried__Move_ {
  model_TextEditor: _Model_TextEditor_
  sources_Applied: Array<string>
  range_Move: _Range_Text_
}

// what a move carries, as proposed: the document's text in its range, with
// the applied replacements inside it, an insertion at its edge not among them
function textCarried__Move({
  model_TextEditor,
  sources_Applied,
  range_Move
}: _Api___textCarried__Move_): string {
  const indexOf = (position: _Position_Text_) => model_TextEditor.document.lines.slice(
    0,
    position.line
  ).reduce(
    (index, line) => index + Array.from(line).length + 1,
    position.offset
  )
  const isWithin = (range: _Range_Text_) => indexOf(range_Move.from) <= indexOf(range.from) && indexOf(range.to) <= indexOf(range_Move.to) && (indexOf(range.from) < indexOf(range.to) || indexOf(range_Move.from) < indexOf(range.from) && indexOf(range.to) < indexOf(range_Move.to))
  return model_TextEditor.proposed.filter((changes_Source) => sources_Applied.includes(changes_Source.source)).flatMap((changes_Source) => changes_Source.changes).flatMap((change) => change.kind === "REPLACE" && isWithin(change.range)
    ? [
      change
    ]
    : []).toSorted((
    change,
    change_Other
  ) => indexOf(change_Other.range.from) - indexOf(change.range.from)).reduce(
    (codePoints, change) => [
      ...codePoints.slice(
        0,
        indexOf(change.range.from) - indexOf(range_Move.from)
      ),
      ...Array.from(change.next.lines.join("\n")),
      ...codePoints.slice(indexOf(change.range.to) - indexOf(range_Move.from))
    ],
    Array.from(model_TextEditor.document.lines.join("\n")).slice(
      indexOf(range_Move.from),
      indexOf(range_Move.to)
    )
  ).join("")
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
  fc.assert(
    fc.property(
      editorsDrawn,
      stepsSwarmed,
      (api_Editor, steps) => {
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
      }
    ),
    {
      numRuns: 300,
      includeErrorInReport: true
    }
  )
})
