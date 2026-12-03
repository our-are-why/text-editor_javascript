import fc from "fast-check"
import {
  textOf__Line,
  type _ViewModel_TextEditor_,
  type _Range_Lines_,
  type _Id_Item_,
  type _Item_Proposals_
} from "../source/ui/editor/ViewModel_TextEditor.ts"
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
  type _COMMAND_Step_Typed_,
  type _Kind_Shown_,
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
// and what's done with what the editor shows, each made from what it shows
// as it's done: a frame folded, its edges grabbed and dragged, nudged, cut,
// restored or kept, all of it accepted; an action on a proposal's card, a
// confirmation, a request on it edited, removed or dismissed; the menu
// opened, stepped through, an item chosen, closed; the request form opened
// on the document, the task or a new one, its quote dropped, sent, started
// or not, closed, left; a copy, a cut, a scroll, a notice dismissed. Each
// done on an editor without a page, lowered by its viewer's own handlers

type _Step_Typed_ =
  | _MOVE_Step_Typed_
  | _TYPE_Step_Typed_
  | _DELETE_Step_Typed_
  | _HISTORY_Step_Typed_
  | _CLICK_Step_Typed_
  | _COMPOSE_Step_Typed_
  | _COMMAND_Step_Typed_

// a command made from what the editor shows as it's done: which, and the
// choices among what's shown, as fractions of it, and a yes or no
interface _COMMAND_Step_Typed_ {
  kind: "COMMAND"
  which: _Kind_Shown_
  pick: number
  pick_Other: number
  isYes: boolean
}

type _Kind_Shown_ =
  | "FOLD"
  | "RESHAPE"
  | "NUDGE_EDGE"
  | "CUT_FRAME"
  | "RESTORE_FRAME"
  | "KEEP_FRAME"
  | "ACCEPT_ALL"
  | "ACT"
  | "CONFIRM"
  | "EDIT_REQUEST"
  | "SAVE_EDIT"
  | "REMOVE"
  | "DISMISS"
  | "OPEN_MENU"
  | "STEP_MENU"
  | "CHOOSE_MENU"
  | "CLOSE_MENU"
  | "OPEN_REQUEST"
  | "DROP_QUOTE"
  | "SEND_REQUEST"
  | "CLOSE_REQUEST"
  | "LEAVE_REQUEST"
  | "COPY"
  | "CUT"
  | "SCROLL"
  | "DISMISS_NOTICE"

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

const fraction = fc.double({
  min: 0,
  max: 0.999,
  noNaN: true
})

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
  }),
  COMMAND: fc.record({
    kind: fc.constant("COMMAND" as const),
    which: fc.constantFrom<_Kind_Shown_>(
      "FOLD",
      "RESHAPE",
      "NUDGE_EDGE",
      "CUT_FRAME",
      "RESTORE_FRAME",
      "KEEP_FRAME",
      "ACCEPT_ALL",
      "ACT",
      "CONFIRM",
      "EDIT_REQUEST",
      "SAVE_EDIT",
      "REMOVE",
      "DISMISS",
      "OPEN_MENU",
      "STEP_MENU",
      "CHOOSE_MENU",
      "CLOSE_MENU",
      "OPEN_REQUEST",
      "DROP_QUOTE",
      "SEND_REQUEST",
      "CLOSE_REQUEST",
      "LEAVE_REQUEST",
      "COPY",
      "CUT",
      "SCROLL",
      "DISMISS_NOTICE"
    ),
    pick: fraction,
    pick_Other: fraction,
    isYes: fc.boolean()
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
  },
  COMMAND: ({
    editor,
    step
  }) => commandsShownOfKind[step.which]({
    editor,
    step,
    shown: shownOf__Editor(editor)
  })
}

interface _Clickable_Line_ {
  id_Run: string
  line: number
  length: number
}

type _ShownMap__Kind_ = {
  [Kind in _Kind_Shown_]: (api_Shown: _Api___commandsOf__Shown_) => Array<_Command_TextEditor_>
}

interface _Api___commandsOf__Shown_ {
  editor: _Editor_Simulated_
  step: _COMMAND_Step_Typed_
  shown: _Shown_Editor_
}

// what the editor shows that's done things with: its view model as drawn,
// menus and forms and all; its frames, folded or not; the cards of its
// proposals, each with the frame it's in; and the heads of frames that
// accept all, and the frames reshaped
interface _Shown_Editor_ {
  viewModel_TextEditor: _ViewModel_TextEditor_
  ranges_Frame: Array<_Range_Lines_>
  items: Array<_Item_Shown_>
  ranges_Accept: Array<_Range_Lines_>
  ranges_Reshaped: Array<_Range_Lines_>
}

interface _Item_Shown_ {
  id_Item: _Id_Item_
  item: _Item_Proposals_
}

// what the editor shows, as it now is
function shownOf__Editor(
  editor: _Editor_Simulated_
): _Shown_Editor_ {
  const viewModel_TextEditor = viewModelOf__State(editor.state)
  const blocks_Frame = viewModel_TextEditor.blocks.flatMap((block) => block.kind === "FRAME" ? [block] : [])
  return {
    viewModel_TextEditor,
    ranges_Frame: viewModel_TextEditor.blocks.flatMap((block) => block.kind === "LINES" ? [] : [block.range]),
    items: blocks_Frame.flatMap((block) => block.parts.flatMap((part) => part.kind === "PROPOSAL_LIST"
      ? part.items.map((item) => ({
        id_Item: {
          source: item.source,
          range_Frame: block.range
        },
        item
      }))
      : [])),
    ranges_Accept: blocks_Frame.flatMap((block) => block.parts.some((part) => part.kind === "PROPOSAL_HEAD" && part.accept_All !== null) ? [block.range] : []),
    ranges_Reshaped: blocks_Frame.flatMap((block) => block.parts.some((part) => part.kind === "RESHAPED") ? [block.range] : [])
  }
}

// the one of things a fraction picks, or none of none
const pickedOf = <Item>(items: Array<Item>, pick: number): Item | undefined => items[Math.floor(pick * items.length)]

const commandsShownOfKind: _ShownMap__Kind_ = {
  FOLD: ({
    step,
    shown
  }) => {
    const range_Frame = pickedOf(shown.ranges_Frame, step.pick)
    return range_Frame === undefined
      ? []
      : [
        {
          kind: "FOLD",
          range_Frame,
          point_Screen: {
            x: 0,
            y: 0
          }
        }
      ]
  },
  RESHAPE: ({
    editor,
    step,
    shown
  }) => {
    const range_Frame = pickedOf(shown.ranges_Frame, step.pick)
    const rows = editor.rows()
    return range_Frame === undefined
      ? []
      : [
        {
          kind: "GRAB_EDGE",
          range_Frame,
          side: step.isYes ? "FIRST" : "LAST"
        },
        {
          kind: "DRAG",
          point_Screen: {
            x: 0,
            y: Math.floor(step.pick_Other * rows.length) * 20 + 10
          }
        },
        {
          kind: "RELEASE"
        }
      ]
  },
  NUDGE_EDGE: ({
    step,
    shown
  }) => {
    const range_Frame = pickedOf(shown.ranges_Frame, step.pick)
    return range_Frame === undefined
      ? []
      : [
        {
          kind: "NUDGE_EDGE",
          range_Frame,
          side: step.isYes ? "FIRST" : "LAST",
          step: step.pick_Other < 0.5 ? -1 : 1
        }
      ]
  },
  CUT_FRAME: ({
    step,
    shown
  }) => {
    const range_Frame = pickedOf(shown.ranges_Frame, step.pick)
    return range_Frame === undefined
      ? []
      : [
        {
          kind: "CUT_FRAME",
          range_Frame,
          line: range_Frame.first + Math.floor(step.pick_Other * (range_Frame.last - range_Frame.first + 1))
        }
      ]
  },
  RESTORE_FRAME: ({
    step,
    shown
  }) => {
    const range_Frame = pickedOf(shown.ranges_Reshaped, step.pick)
    return range_Frame === undefined
      ? []
      : [
        {
          kind: "RESTORE_FRAME",
          range_Frame
        }
      ]
  },
  KEEP_FRAME: ({
    step,
    shown
  }) => {
    const range_Frame = pickedOf(shown.ranges_Reshaped, step.pick)
    return range_Frame === undefined
      ? []
      : [
        {
          kind: "KEEP_FRAME",
          range_Frame
        }
      ]
  },
  ACCEPT_ALL: ({
    step,
    shown
  }) => {
    const range = pickedOf(shown.ranges_Accept, step.pick)
    return range === undefined
      ? []
      : [
        {
          kind: "ACCEPT_ALL",
          range
        }
      ]
  },
  ACT: ({
    step,
    shown
  }) => {
    const item_Shown = pickedOf(shown.items.filter((item_Each) => item_Each.item.actions.length > 0), step.pick)
    const action = item_Shown === undefined ? undefined : pickedOf(item_Shown.item.actions, step.pick_Other)
    return item_Shown === undefined || action === undefined
      ? []
      : [
        {
          kind: "ACT",
          id_Item: item_Shown.id_Item,
          command: action.command
        }
      ]
  },
  CONFIRM: ({
    step
  }) => [
    {
      kind: "CONFIRM",
      isConfirmed: step.isYes
    }
  ],
  EDIT_REQUEST: ({
    step,
    shown
  }) => {
    const item_Shown = pickedOf(shown.items.filter((item_Each) => item_Each.item.requests.length > 0), step.pick)
    const request = item_Shown === undefined ? undefined : pickedOf(item_Shown.item.requests, step.pick_Other)
    return item_Shown === undefined || request === undefined
      ? []
      : [
        {
          kind: "EDIT",
          id_Item: item_Shown.id_Item,
          id: request.id
        }
      ]
  },
  SAVE_EDIT: ({
    step
  }) => [
    step.isYes
      ? {
        kind: "SAVE_EDIT",
        notes: "Edited."
      }
      : {
        kind: "CLOSE_EDIT"
      }
  ],
  REMOVE: ({
    step,
    shown
  }) => {
    const pair = pickedOf(shown.items.flatMap((item_Each) => item_Each.item.requests.filter((request) => request.isRemovable).map((request) => [
      item_Each.item.source,
      request.id
    ] as const)), step.pick)
    return pair === undefined
      ? []
      : [
        {
          kind: "REMOVE",
          source: pair[0],
          id: pair[1]
        }
      ]
  },
  DISMISS: ({
    step,
    shown
  }) => {
    const pair = pickedOf(shown.items.flatMap((item_Each) => item_Each.item.requests.filter((request) => request.isDismissable).map((request) => [
      item_Each.item.source,
      request.id
    ] as const)), step.pick)
    return pair === undefined
      ? []
      : [
        {
          kind: "DISMISS",
          source: pair[0],
          id: pair[1]
        }
      ]
  },
  OPEN_MENU: () => [
    {
      kind: "OPEN_MENU",
      point_Screen: null
    }
  ],
  STEP_MENU: ({
    step
  }) => [
    {
      kind: "STEP_MENU",
      direction: step.isYes ? "FORWARD" : "BACKWARD"
    }
  ],
  // the menu opened first where it isn't, as choosing needs it open
  CHOOSE_MENU: ({
    step,
    shown
  }) => {
    const menu = shown.viewModel_TextEditor.menu
    return [
      ...(menu === null
        ? [
          {
            kind: "OPEN_MENU" as const,
            point_Screen: null
          }
        ]
        : []),
      {
        kind: "CHOOSE_MENU",
        index: Math.floor(step.pick * (menu?.items.length ?? 4))
      }
    ]
  },
  CLOSE_MENU: () => [
    {
      kind: "CLOSE_MENU"
    }
  ],
  OPEN_REQUEST: ({
    step
  }) => [
    {
      kind: "OPEN_REQUEST",
      target: step.pick < 0.4
        ? {
          kind: "DOCUMENT",
          reference: null
        }
        : step.pick < 0.8
          ? {
            kind: "TASK",
            reference: null
          }
          : {
            kind: "NEW_TASK",
            reference: null
          }
    }
  ],
  DROP_QUOTE: () => [
    {
      kind: "DROP_QUOTE"
    }
  ],
  // the form opened first where it isn't, on the task, as sending needs it
  // open
  SEND_REQUEST: ({
    step,
    shown
  }) => [
    ...(shown.viewModel_TextEditor.request === null
      ? [
        {
          kind: "OPEN_REQUEST" as const,
          target: {
            kind: "TASK" as const,
            reference: null
          }
        }
      ]
      : []),
    {
      kind: "SEND_REQUEST",
      notes: "Do it.",
      way: step.pick < 1 / 3 ? "DRAFT" : step.isYes ? "START" : "ADD"
    }
  ],
  CLOSE_REQUEST: () => [
    {
      kind: "CLOSE_REQUEST"
    }
  ],
  LEAVE_REQUEST: () => [
    {
      kind: "LEAVE_REQUEST"
    }
  ],
  COPY: () => [
    {
      kind: "COPY"
    }
  ],
  CUT: () => [
    {
      kind: "CUT"
    }
  ],
  SCROLL: ({
    step
  }) => [
    {
      kind: "SCROLL",
      isWritten_Form: step.isYes
    }
  ],
  DISMISS_NOTICE: () => [
    {
      kind: "DISMISS_NOTICE"
    }
  ]
}
