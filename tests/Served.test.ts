import { test } from "bun:test"
import fc from "fast-check"
import {
  runsWorld,
  fraction
} from "./events.ts"
import { checkedFuzz_Async } from "./fuzzing.ts"
import {
  servedOf__Run,
  type _Kind_Fault_
} from "./served.ts"

// the world tests/events.ts draws, the same runs the world property draws,
// through doctor's real program, tests/served.ts's: its endpoint over HTTP,
// its pages' sockets, the agent's working copy a git worktree changed in its
// folder, the file changed, renamed or deleted on disk by someone else, a
// page reloaded, the program stopped and opened again on what it saved; and
// among them, up to three of an agent's calls gone wrong, a token not the
// project's, a route or a job there isn't, a body that isn't JSON, a wait
// given up on, or a socket asked for with a token not the page's. What must
// hold: nothing throws and nothing's logged as gone wrong; and at every quiet
// moment, and at the end, every page agrees with the core, every file doctor
// keeps there is on disk as doctor keeps it, doctor lists just the project's
// files, and every answer to the agent is one of the endpoint's, said with
// its status. A run costs about a hundred of a quick property's, so the
// suite runs a few and a campaign's round a hundredth of the others'

const faultsServed = fc.array(
  fc.record({
    at: fraction,
    kind: fc.constantFrom<_Kind_Fault_>(
      "TOKEN",
      "ROUTE",
      "JOB",
      "BODY",
      "GONE",
      "SOCKET"
    )
  }),
  {
    maxLength: 3
  }
)

test("whatever happens among pages, an agent at the endpoint and the disk, through doctor's real program, every page agrees with the core once everything's delivered, every file doctor keeps is on disk as it keeps it, nothing's logged as gone wrong, and the agent's every answer is the endpoint's", async () => {
  await checkedFuzz_Async({
    name: "served",
    arbitrary: fc.record({
      run: runsWorld,
      faults: faultsServed
    }),
    predicate: async (served) => {
      await servedOf__Run({
        ...served,
        besides: []
      })
    },
    numRuns: 6,
    cost_Run: 100
  })
}, 600_000)
