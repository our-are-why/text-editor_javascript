import fc from "fast-check"
import type { _Model_TextEditor_ } from "../source/core/documents/index.ts"
import {
  stepsOfKind,
  doneOn__Editor,
  type _Step_Typed_
} from "./steps.ts"
import {
  _World_Simulated_,
  type _Change_Agent_,
  type _How_Said_,
  type _How_Disk_,
  type _Call_Agent_,
  type _Copy_Agent_Simulated_
} from "./world.ts"
import type {
  _Asked_Host_,
  _Update_Host_
} from "../source/ui/editor/index.ts"
import type { _Shell_ } from "../source/core/shell/index.ts"
import type { _Host_ } from "../source/ui/host/index.ts"
import type { _Editor_Simulated_ } from "./simulated.ts"

export {
  type _Run_World_,
  runsWorld,
  worldOf__Run,
  type _Event_World_,
  countPages,
  fraction,
  roundsAgent,
  eventsSwarmed,
  textsFile,
  happenedIn__World,
  type _World_Held_,
  type _Page_Held_,
  askedsOf__Person,
  type _Api___askedsOf__Person_,
  type _Kind_Person_,
  doneOn__Page,
  type _Api___doneOn__Page_,
  expectAgreed,
  modelOf__Page
}

// what happens in the world, tests/world.ts's, drawn at random, shared by the
// properties that run one, as tests/steps.ts's steps are by the editor's: a
// file, pages on it in a task, an agent, its first round maybe landed and
// every page told of it before anything else, a click on each page, and a run
// of what happens, each run from a few kinds only, a swarm: a page's next
// message delivered to the program, or the program's next delivered to a page,
// each socket in order but the sockets in any order; a page's step, typed,
// clicked, composed, undone, as a person does it; the agent taking a job or
// handing back a round against the file as it is; a page's action on a
// proposal it's shown, accept, reject, or whatever the host offers; a quiet
// moment, everything in flight delivered, every page then held to agree with
// the core; a page reloaded; the program restarted from what it saved; a
// person asking a page for what a person asks of a task, to start or stop it,
// end it, applied, cancelled or discarded, to show another task or none, to
// rerun or settle a proposal, to answer the agent's question, to open another
// file; the agent saying something besides its proposals, a question, that
// it's still at it, that it found nothing to do, a note; and the file changed
// on disk, its text, its name, or gone; and an agent at doctor's endpoint,
// waiting for a job, calling on it to take it or check in, preview, verify or
// hand back its copy's changes, or ask; and the clock moved on by seconds or
// minutes

// a run: the file, where each page clicks first, the agent's first round if
// any, and what happens
type _Run_World_ = [
  string,
  Array<number>,
  Array<_Change_Agent_> | null,
  Array<_Event_World_>
]

// the world after a run, everything that happened in it held to what must
// hold as it happened
function worldOf__Run(
  run: _Run_World_
): _World_Simulated_ {
  const [
    text,
    lines_Clicked,
    round_Prelude,
    events
  ] = run
  const world = new _World_Simulated_({
    text,
    count_Pages: countPages
  })
  if (round_Prelude !== null) {
    world.moved(round_Prelude)
    world.moved(round_Prelude)
    world.drained()
  }
  for (const [index, page] of world.pages.entries()) doneOn__Editor({
    editor: page.editor,
    step: {
      kind: "CLICK",
      line: lines_Clicked[index] ?? 0,
      offset: 0.5,
      isExtending: false
    }
  })
  for (const event_World of events) happenedIn__World({
    world,
    event_World
  })
  return world
}

type _Event_World_ =
  | _OUT_Event_World_
  | _IN_Event_World_
  | _STEP_Event_World_
  | _AGENT_Event_World_
  | _ACTION_Event_World_
  | _SETTLE_Event_World_
  | _RELOAD_Event_World_
  | _RESTART_Event_World_
  | _PERSON_Event_World_
  | _SAID_Event_World_
  | _DISK_Event_World_
  | _WAIT_Event_World_
  | _CALL_Event_World_
  | _TICK_Event_World_

interface _OUT_Event_World_ {
  kind: "OUT"
  page: number
}

interface _IN_Event_World_ {
  kind: "IN"
  page: number
}

interface _STEP_Event_World_ {
  kind: "STEP"
  page: number
  step: _Step_Typed_
}

interface _AGENT_Event_World_ {
  kind: "AGENT"
  changes_Agent: Array<_Change_Agent_>
}

interface _ACTION_Event_World_ {
  kind: "ACTION"
  page: number
  pick: number
  pick_Action: number
}

interface _SETTLE_Event_World_ {
  kind: "SETTLE"
}

interface _RELOAD_Event_World_ {
  kind: "RELOAD"
  page: number
}

interface _RESTART_Event_World_ {
  kind: "RESTART"
}

interface _PERSON_Event_World_ {
  kind: "PERSON"
  page: number
  which: _Kind_Person_
  pick: number
}

// what a person asks of a task
type _Kind_Person_ = "START" | "STOP" | "END" | "SWITCH_MANUAL" | "SWITCH_TASK" | "RERUN" | "SETTLE" | "ANSWER" | "OPEN_FILE"

interface _SAID_Event_World_ {
  kind: "SAID"
  how: _How_Said_
}

interface _DISK_Event_World_ {
  kind: "DISK"
  how: _How_Disk_
  pick: number
}

interface _WAIT_Event_World_ {
  kind: "WAIT"
}

interface _CALL_Event_World_ {
  kind: "CALL"
  call: _Call_Agent_
}

// the clock moved on, by seconds or minutes, about the minute an offer
// lasts and an agent's counted listening
interface _TICK_Event_World_ {
  kind: "TICK"
  ms: number
}

type _EventsMap__Kind_ = {
  [Kind in _Event_World_["kind"]]: fc.WeightedArbitrary<_Event_World_>
}

const countPages = 2

const fraction = fc.double({
  min: 0,
  max: 0.999,
  noNaN: true
})

// a round the agent hands back: a change or two, each anywhere on the file
const roundsAgent = fc.array(
  fc.record({
    line: fraction,
    from: fraction,
    length: fraction,
    text: fc.constantFrom(
      "",
      "z",
      "two words",
      "\n",
      "a\nb"
    )
  }),
  {
    minLength: 1,
    maxLength: 2
  }
)

const eventsOfKind: _EventsMap__Kind_ = {
  OUT: {
    weight: 3,
    arbitrary: fc.record({
      kind: fc.constant("OUT" as const),
      page: fc.nat({
        max: countPages - 1
      })
    })
  },
  IN: {
    weight: 3,
    arbitrary: fc.record({
      kind: fc.constant("IN" as const),
      page: fc.nat({
        max: countPages - 1
      })
    })
  },
  STEP: {
    weight: 3,
    arbitrary: fc.record({
      kind: fc.constant("STEP" as const),
      page: fc.nat({
        max: countPages - 1
      }),
      step: fc.oneof(...Object.values(stepsOfKind))
    })
  },
  AGENT: {
    weight: 1,
    arbitrary: fc.record({
      kind: fc.constant("AGENT" as const),
      changes_Agent: roundsAgent
    })
  },
  ACTION: {
    weight: 2,
    arbitrary: fc.record({
      kind: fc.constant("ACTION" as const),
      page: fc.nat({
        max: countPages - 1
      }),
      pick: fc.nat(),
      pick_Action: fc.nat()
    })
  },
  SETTLE: {
    weight: 1,
    arbitrary: fc.constant({
      kind: "SETTLE" as const
    })
  },
  RELOAD: {
    weight: 1,
    arbitrary: fc.record({
      kind: fc.constant("RELOAD" as const),
      page: fc.nat({
        max: countPages - 1
      })
    })
  },
  RESTART: {
    weight: 1,
    arbitrary: fc.constant({
      kind: "RESTART" as const
    })
  },
  PERSON: {
    weight: 2,
    arbitrary: fc.record({
      kind: fc.constant("PERSON" as const),
      page: fc.nat({
        max: countPages - 1
      }),
      which: fc.constantFrom<_Kind_Person_>(
        "START",
        "STOP",
        "END",
        "SWITCH_MANUAL",
        "SWITCH_TASK",
        "RERUN",
        "SETTLE",
        "ANSWER",
        "OPEN_FILE"
      ),
      pick: fc.nat()
    })
  },
  SAID: {
    weight: 1,
    arbitrary: fc.record({
      kind: fc.constant("SAID" as const),
      how: fc.constantFrom<_How_Said_>(
        "QUESTION",
        "CHECK_IN",
        "NOTHING",
        "NOTE"
      )
    })
  },
  WAIT: {
    weight: 1,
    arbitrary: fc.constant({
      kind: "WAIT" as const
    })
  },
  CALL: {
    weight: 2,
    arbitrary: fc.record({
      kind: fc.constant("CALL" as const),
      call: fc.record({
        call: fc.constantFrom<_Call_Agent_["call"]>(
          "CHECK",
          "PREVIEW",
          "VERIFY",
          "DONE",
          "ASK"
        ),
        pick: fc.nat(),
        copy: fc.constantFrom<_Copy_Agent_Simulated_>(
          "CHANGE",
          "MAKE",
          "REMOVE",
          "RENAME"
        )
      })
    })
  },
  TICK: {
    weight: 1,
    arbitrary: fc.record({
      kind: fc.constant("TICK" as const),
      ms: fc.constantFrom(
        5_000,
        30_000,
        59_000,
        61_000,
        300_000
      )
    })
  },
  DISK: {
    weight: 1,
    arbitrary: fc.record({
      kind: fc.constant("DISK" as const),
      how: fc.constantFrom<_How_Disk_>(
        "CHANGED",
        "RENAMED",
        "DELETED"
      ),
      pick: fc.nat()
    })
  }
}

// a run's events, of the few kinds the run draws; a click on each page
// first, so each has a caret
const eventsSwarmed = fc.subarray(
  Object.keys(eventsOfKind) as Array<_Event_World_["kind"]>,
  {
    minLength: 1
  }
).chain((kinds_Run) => fc.array(
  fc.oneof(...kinds_Run.map((kind) => eventsOfKind[kind])),
  {
    maxLength: 60
  }
))

const textsFile = fc.array(
  fc.constantFrom(
    "let n = 1",
    "",
    "a b",
    "é👍🏽"
  ),
  {
    minLength: 1,
    maxLength: 4
  }
).map((lines) => `${lines.join("\n")}\n`)

interface _Api___eventsOf__Files_ {
  pick_File: number
  copy: _Copy_Agent_Simulated_
}

// a run's first events where it's steered to more than one file and task: the
// second page on another file, the second kept or the third, read in from
// disk, and a new task's request sent from it, its job started, everything in
// flight then delivered; then the agent at doctor's endpoint working both jobs
// in turn, the first task's and the new one's, each waited for, taken,
// previewed, verified and handed back, so there are proposals on both files
// and the agent's whole path is walked; then the first file changed on disk, a
// proposal of the new task's rerun and another request sent on the first task,
// and the agent working those two jobs, so it comes back to a task whose files
// changed since it saw them, its brief saying how, and revises a proposal of
// its own, then makes, removes or renames a file; as a run drawn evenly seldom
// opens another file, more seldom starts a task there, and the agent's first
// job is always the first task's
function eventsOf__Files({
  pick_File,
  copy
}: _Api___eventsOf__Files_): Array<_Event_World_> {
  return [
    {
      kind: "PERSON",
      page: 1,
      which: "OPEN_FILE",
      pick: pick_File
    },
    {
      kind: "SETTLE"
    },
    {
      kind: "STEP",
      page: 1,
      step: {
        kind: "COMMAND",
        which: "OPEN_REQUEST",
        pick: 0.9,
        pick_Other: 0,
        isYes: false
      }
    },
    {
      kind: "STEP",
      page: 1,
      step: {
        kind: "COMMAND",
        which: "SEND_REQUEST",
        pick: 0,
        pick_Other: 0,
        isYes: true
      }
    },
    {
      kind: "SETTLE"
    },
    ...eventsOf__Jobs({
      pick: pick_File,
      copy: "CHANGE"
    }),
    {
      kind: "DISK",
      how: "CHANGED",
      pick: pick_File
    },
    {
      kind: "PERSON",
      page: 1,
      which: "RERUN",
      pick: 0
    },
    {
      kind: "STEP",
      page: 0,
      step: {
        kind: "COMMAND",
        which: "SEND_REQUEST",
        pick: 0,
        pick_Other: 0,
        isYes: true
      }
    },
    {
      kind: "SETTLE"
    },
    ...eventsOf__Jobs({
      pick: pick_File + 1,
      copy
    })
  ]
}

interface _Api___eventsOf__Jobs_ {
  pick: number
  copy: _Copy_Agent_Simulated_
}

// the agent at doctor's endpoint working the next two jobs in turn, each
// waited for, taken, previewed, verified and handed back, its copy changed as
// it's said to, a job revising a proposal changing only lines, then everything
// in flight delivered
function eventsOf__Jobs({
  pick,
  copy
}: _Api___eventsOf__Jobs_): Array<_Event_World_> {
  return [
    ...[
      0,
      1
    ].flatMap((): Array<_Event_World_> => [
      {
        kind: "WAIT"
      },
      {
        kind: "CALL",
        call: {
          call: "CHECK",
          pick: 0,
          copy
        }
      },
      {
        kind: "CALL",
        call: {
          call: "PREVIEW",
          pick,
          copy
        }
      },
      {
        kind: "CALL",
        call: {
          call: "VERIFY",
          pick,
          copy
        }
      },
      {
        kind: "CALL",
        call: {
          call: "DONE",
          pick,
          copy
        }
      }
    ]),
    {
      kind: "SETTLE"
    }
  ]
}

// a run, drawn from its parts, declared after them as a value needs them
// made first; a third of runs steered to more than one file and task
const runsWorld: fc.Arbitrary<_Run_World_> = fc.tuple(
  textsFile,
  fc.array(
    fraction,
    {
      minLength: countPages,
      maxLength: countPages
    }
  ),
  fc.option(
    roundsAgent,
    {
      freq: 3
    }
  ),
  fc.oneof(
    {
      weight: 2,
      arbitrary: eventsSwarmed
    },
    {
      weight: 1,
      arbitrary: fc.tuple(
        fc.constantFrom(
          1,
          2
        ),
        fc.constantFrom<_Copy_Agent_Simulated_>(
          "MAKE",
          "REMOVE",
          "RENAME"
        ),
        eventsSwarmed
      ).map(([
        pick_File,
        copy,
        events
      ]) => [
        ...eventsOf__Files({
          pick_File,
          copy
        }),
        ...events
      ])
    }
  )
)

interface _Api___happenedIn__World_ {
  world: _World_Simulated_
  event_World: _Event_World_
}

// an event, as it happens in the world
function happenedIn__World({
  world,
  event_World
}: _Api___happenedIn__World_): void {
  world.at = world.at + 1000
  const page = "page" in event_World ? world.pages[event_World.page] : undefined
  if (event_World.kind === "AGENT") {
    world.moved(event_World.changes_Agent)
    return
  }
  if (event_World.kind === "SETTLE") {
    world.drained()
    expectAgreed(world)
    return
  }
  if (event_World.kind === "RESTART") {
    world.restarted()
    return
  }
  if (event_World.kind === "SAID") {
    world.said(event_World.how)
    return
  }
  if (event_World.kind === "DISK") {
    world.changedOnDisk({
      how: event_World.how,
      pick: event_World.pick
    })
    return
  }
  if (event_World.kind === "WAIT") {
    world.waited()
    return
  }
  if (event_World.kind === "CALL") {
    world.called(event_World.call)
    return
  }
  if (event_World.kind === "TICK") {
    world.at = world.at + event_World.ms
    return
  }
  if (page === undefined) return
  if (event_World.kind === "RELOAD") world.reloaded(page)
  if (event_World.kind === "OUT") world.deliveredOut(page)
  if (event_World.kind === "IN") world.deliveredIn(page)
  doneOn__Page({
    world,
    page,
    event_World
  })
}

interface _Api___doneOn__Page_ {
  world: _World_Held_
  page: _Page_Held_
  event_World: _Event_World_
}

// what a person does on a page, as it happens there, in either world: a step,
// an action on a proposal it's shown, or what a person asks of a task; nothing
// for what isn't a page's
function doneOn__Page({
  world,
  page,
  event_World
}: _Api___doneOn__Page_): void {
  if (event_World.kind === "STEP") doneOn__Editor({
    editor: page.editor,
    step: event_World.step
  })
  if (event_World.kind === "ACTION") {
    const proposals = (page.shown()?.proposals ?? []).filter((proposal) => proposal.actions.length > 0)
    const proposal = proposals[event_World.pick % Math.max(
      1,
      proposals.length
    )]
    const action = proposal?.actions[event_World.pick_Action % Math.max(
      1,
      proposal.actions.length
    )]
    if (proposal === undefined || action === undefined) return
    page.host.asked({
      kind: "ACTION",
      source: proposal.source,
      command: action.command,
      notes: null,
      reference: null
    })
  }
  if (event_World.kind === "PERSON") {
    for (const asked_Host of askedsOf__Person({
      world,
      page,
      which: event_World.which,
      pick: event_World.pick
    })) page.host.asked(asked_Host)
  }
}

// a world as holding its pages to the core needs it: its pages, its core,
// and the project's files, the simulated world's or the real program's
interface _World_Held_ {
  pages: Array<_Page_Held_>
  shell: _Shell_
  files(): Array<string>
}

// a page as holding it to the core needs it: its host and its editor
interface _Page_Held_ {
  index: number
  host: _Host_
  editor: _Editor_Simulated_
  shown(): _Update_Host_ | undefined
}

interface _Api___askedsOf__Person_ {
  world: _World_Held_
  page: _Page_Held_
  which: _Kind_Person_
  pick: number
}

// what a person asks, made from what the page shows and the core holds;
// nothing where there's nothing of its kind to ask about
function askedsOf__Person({
  world,
  page,
  which,
  pick
}: _Api___askedsOf__Person_): Array<_Asked_Host_> {
  const shown = page.shown()
  const sources = (shown?.proposals ?? []).map((proposal) => proposal.source)
  const source = sources[pick % Math.max(
    1,
    sources.length
  )]
  // a rerun asked only of the agent's proposals, as a person's own changes have
  // none to ask
  const sources_Agent = sources.filter((source_Each) => source_Each !== "yours")
  const source_Agent = sources_Agent[pick % Math.max(
    1,
    sources_Agent.length
  )]
  const tasks = world.shell.model_Shell.model_Tasks.tasks
  const task_Shown = shown?.mode.kind === "TASK" ? world.shell.taskOf(shown.mode.task.id) : undefined
  const questions = task_Shown?.questions ?? []
  const question = questions[pick % Math.max(
    1,
    questions.length
  )]
  const task = tasks[pick % Math.max(
    1,
    tasks.length
  )]
  const files = world.files()
  const file = files[pick % Math.max(
    1,
    files.length
  )]
  const askedsOfKind: Record<_Kind_Person_, () => Array<_Asked_Host_>> = {
    START: () => [
      {
        kind: "START",
        scope: {
          kind: "TASK"
        }
      }
    ],
    STOP: () => [
      {
        kind: "STOP",
        scope: {
          kind: "TASK"
        }
      }
    ],
    END: () => [
      {
        kind: "END",
        end: ([
          "APPLY",
          "CANCEL",
          "DISCARD"
        ] as const)[pick % 3] ?? "CANCEL"
      }
    ],
    SWITCH_MANUAL: () => [
      {
        kind: "SWITCH",
        target: {
          kind: "MANUAL"
        }
      }
    ],
    SWITCH_TASK: () => task === undefined
      ? []
      : [
        {
          kind: "SWITCH",
          target: {
            kind: "TASK",
            id: task.id
          }
        }
      ],
    RERUN: () => source_Agent === undefined
      ? []
      : [
        {
          kind: "RERUN",
          source: source_Agent
        }
      ],
    SETTLE: () => source === undefined
      ? []
      : [
        {
          kind: "SETTLE",
          source,
          way: ([
            "KEEP",
            "TAKE",
            "BOTH"
          ] as const)[pick % 3] ?? "KEEP"
        }
      ],
    ANSWER: () => question === undefined
      ? []
      : [
        {
          kind: "ANSWER",
          source: null,
          id: question.id,
          text: "This way."
        }
      ],
    OPEN_FILE: () => file === undefined
      ? []
      : [
        {
          kind: "OPEN_FILE",
          path: file,
          where: "HOST"
        }
      ]
  }
  return askedsOfKind[which]()
}

// every page agreeing with the core on its own file, in the task it shows,
// or none, the task one the core holds, and drawing its text as proposed;
// or what doesn't, said, its words quoted
function expectAgreed(
  world: _World_Held_
): void {
  for (const page of world.pages) {
    const mode = page.shown()?.mode
    if (mode?.kind === "TASK" && world.shell.taskOf(mode.task.id) === undefined) throw new Error(`page ${page.index} shows a task the core doesn't hold, ${JSON.stringify(mode.task.id)}`)
    if (!world.shell.isKept(page.host.name_Document)) throw new Error(`page ${page.index} shows a file the core doesn't keep, ${JSON.stringify(page.host.name_Document)}`)
    const model_World = JSON.stringify(modelOf__Page({
      world,
      page
    }))
    const model_Editor = JSON.stringify(page.editor.model_TextEditor)
    if (model_Editor !== model_World) throw new Error(`page ${page.index}'s editor holds ${JSON.stringify(model_Editor)} where the core holds ${JSON.stringify(model_World)}`)
    const model_Shown = JSON.stringify(page.shown()?.model_TextEditor)
    if (model_Shown !== model_World) throw new Error(`page ${page.index}'s host shows ${JSON.stringify(model_Shown)} where the core holds ${JSON.stringify(model_World)}`)
    const text_Drawn = page.editor.textDrawn()
    const text_Proposed = page.editor.textProposed()
    if (text_Drawn !== text_Proposed) throw new Error(`page ${page.index} draws ${JSON.stringify(text_Drawn)} for the text as proposed, ${JSON.stringify(text_Proposed)}`)
  }
}

interface _Api___modelOf__Page_ {
  world: _World_Held_
  page: _Page_Held_
}

// what the core holds of a page's file, as the page should show it: in the
// task it shows, that task's changes on it, where the task's open; by hand,
// the file alone
function modelOf__Page({
  world,
  page
}: _Api___modelOf__Page_): _Model_TextEditor_ {
  const path = page.host.name_Document
  const mode = page.shown()?.mode
  const task = mode?.kind === "TASK" ? world.shell.taskOf(mode.task.id) : undefined
  return {
    document: world.shell.documentOf(path).text,
    proposed: task?.kind === "OPEN"
      ? task.heads.find((head) => head.path === path)?.proposed ?? []
      : []
  }
}
