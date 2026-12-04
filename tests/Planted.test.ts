import {
  expect,
  test
} from "bun:test"
import { checkedFuzz } from "./fuzzing.ts"
import {
  arbitrary_Planted,
  issuesOf__Planted,
  arbitrary_Apart,
  issuesOf__Grouped
} from "./planted.ts"

// a property: ideas planted in a JavaScript file, tests/planted.ts, each
// known for what it touched, the file's reading held to the truth, not
// only to what any reading must hold: a statement put in, taken out, moved
// into another block, its number edited, a name renamed through the file, a
// statement wrapped in an if, a run of them taken out into a new function,
// in blocks that are named functions and unnamed callbacks

test("planted: ideas planted in a JavaScript file, each known for what it touched; its reading holds what any reading must, marks nothing on a line no idea touched, reads a statement moved into another block as moved, never taken out and put in nor kept while what it passed is moved, and a statement wrapped as neither taken out nor put in, its if put in", () => {
  checkedFuzz({
    name: "planted",
    arbitrary: arbitrary_Planted,
    predicate: (input) => {
      expect(issuesOf__Planted({
        input
      })).toEqual([])
    },
    numRuns: 300
  })
})

test("planted-grouped: ideas planted apart, each in blocks of its own, handed back by an agent that knows them, through doctor's own protocol, one proposal for each idea; no change holds two ideas' words, the grouping's taken, each idea's proposal applied alone gives the file with that idea alone, and all of them the copy", () => {
  checkedFuzz({
    name: "planted-grouped",
    arbitrary: arbitrary_Apart,
    predicate: (input) => {
      expect(issuesOf__Grouped({
        input
      })).toEqual([])
    },
    numRuns: 200
  })
})
