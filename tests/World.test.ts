import { test } from "bun:test"
import {
  runsWorld,
  worldOf__Run,
  expectAgreed
} from "./events.ts"
import { checkedFuzz } from "./fuzzing.ts"

// doctor's program behind its pages, fuzzed as one world: a file, pages on it
// in a task, and an agent, its first round maybe landed and every page told of
// it before anything else, and a run of what happens drawn at random, each run
// from a few kinds only, a swarm: a page's next message delivered to the
// program, or the program's next delivered to a page, each socket in order but
// the sockets in any order; a page's step, typed, clicked, composed, undone,
// as a person does it; the agent taking a job or handing back a round against
// the file as it is; a page's action on a proposal it's shown, accept, reject,
// or whatever the host offers; a quiet moment, everything in flight delivered.
// What must hold: nothing throws; and at every quiet moment, and at the end,
// every page agrees with the core, its editor holding just the file and the
// task's changes on it the core holds, as its host shows them, and draws its
// text as proposed

test("whatever happens, in whatever order, at random, among pages, the program and an agent, every page agrees with the core once everything in flight is delivered, drawing its text as proposed", () => {
  checkedFuzz({
    name: "world",
    arbitrary: runsWorld,
    predicate: (run) => {
      const world = worldOf__Run(run)
      world.drained()
      expectAgreed(world)
    },
    numRuns: 150
  })
})
