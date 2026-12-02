import fc from "fast-check"
import { textOf__Line } from "../source/ui/editor/ViewModel_TextEditor.ts"
import {
  bufferOf__ViewModel,
  viewModelOf__State,
  type _Command_TextEditor_,
  type _Unit_Move_,
  type _Direction_Move_
} from "../source/ui/editor/Viewer_TextEditor.ts"
import type { _Editor_Simulated_ } from "./simulated.ts"

export {
  type _Step_Typed_,
  type _MOVE_Step_Typed_,
  type _TYPE_Step_Typed_,
  type _DELETE_Step_Typed_,
  type _HISTORY_Step_Typed_,
  type _CLICK_Step_Typed_,
  type _COMPOSE_Step_Typed_,
  stepsOfKind,
  stepsSwarmed,
  doneOn__Editor,
  type _Api___doneOn__Editor_
}

// what a person does in an editor, as steps drawn at random: what the
// keyboard's and the mouse's modules and the text input ask, moves and
// extends by a character, a word, an edge or a line, either way; typing, a
// line break, a paste; deletes, either way; undo and redo; clicks anywhere
// drawn; an input method's compositions, as the EditContext sends them;
// and each done on an editor without a page, lowered by its viewer's own
// handlers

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

type _StepsMap__Kind_ = {
  [Kind in _Step_Typed_["kind"]]: fc.Arbitrary<_Step_Typed_>
}

const stepsOfKind: _StepsMap__Kind_ = {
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
  const commandsOf = commandsOfKind[step.kind] as (api_Commands: _Api___commandsOf__Step_<_Step_Typed_>) => Array<_Command_TextEditor_>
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
const commandsOfKind: _CommandsMap__Kind_Step_ = {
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
