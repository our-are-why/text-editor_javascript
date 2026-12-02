import fc from "fast-check"
import type { _Model_TextEditor_ } from "../source/core/documents/index.ts"
import {
  stepsOfKind,
  doneOn__Editor,
  type _Step_Typed_
} from "./steps.ts"
import {
  _World_Simulated_,
  type _Change_Agent_
} from "./world.ts"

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
  expectAgreed,
  modelOf__World
}

// what happens in the world, tests/world.ts's, drawn at random, shared by the
// properties that run one, as tests/steps.ts's steps are by the editor's: a
// file, pages on it in a task, an agent, its first round maybe landed and
// every page told of it before anything else, a click on each page, and a run
// of what happens, each run from a few kinds only, a swarm: a page's next
// message delivered to the program, or the program's next delivered to a
// page, each socket in order but the sockets in any order; a page's step,
// typed, clicked, composed, undone, as a person does it; the agent taking a
// job or handing back a round against the file as it is; a page's action on a
// proposal it's shown, accept, reject, or whatever the host offers; a quiet
// moment, everything in flight delivered, every page then held to agree with
// the core; a page reloaded; the program restarted from what it saved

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

// a run, drawn from its parts, declared after them as a value needs them
// made first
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
  eventsSwarmed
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
  if (page === undefined) return
  if (event_World.kind === "RELOAD") world.reloaded(page)
  if (event_World.kind === "OUT") world.deliveredOut(page)
  if (event_World.kind === "IN") world.deliveredIn(page)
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
}

// every page agreeing with the core, and drawing its text as proposed; or
// what doesn't, said, its words quoted
function expectAgreed(
  world: _World_Simulated_
): void {
  const model_World = JSON.stringify(modelOf__World(world))
  for (const page of world.pages) {
    const model_Editor = JSON.stringify(page.editor.model_TextEditor)
    if (model_Editor !== model_World) throw new Error(`page ${page.index}'s editor holds ${JSON.stringify(model_Editor)} where the core holds ${JSON.stringify(model_World)}`)
    const model_Shown = JSON.stringify(page.shown()?.model_TextEditor)
    if (model_Shown !== model_World) throw new Error(`page ${page.index}'s host shows ${JSON.stringify(model_Shown)} where the core holds ${JSON.stringify(model_World)}`)
    const text_Drawn = page.editor.textDrawn()
    const text_Proposed = page.editor.textProposed()
    if (text_Drawn !== text_Proposed) throw new Error(`page ${page.index} draws ${JSON.stringify(text_Drawn)} for the text as proposed, ${JSON.stringify(text_Proposed)}`)
  }
}

// what the core holds of the file, as a page in its task should show it
function modelOf__World(
  world: _World_Simulated_
): _Model_TextEditor_ {
  const task = world.shell.taskOf("T-1")
  return {
    document: world.shell.documentOf(world.path).text,
    proposed: task?.kind === "OPEN"
      ? task.heads.find((head) => head.path === world.path)?.proposed ?? []
      : []
  }
}
