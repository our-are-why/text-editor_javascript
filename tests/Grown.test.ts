import { test } from "bun:test"
import fc from "fast-check"
import { checkedFuzz } from "./fuzzing.ts"
import {
  grownOf,
  type _Step_Grown_
} from "./grown.ts"

// threads as a tree, grown, revised and settled as an agent and a person do
// it, through the doctor command's own answers and the core's commands:
// drawn at random, a file of a few short lines, then a few steps, each one
// of: a job on the file, the agent's edit of some of its words handed back
// as a new proposal; a job on an open proposal, the agent's edit of words
// inside that proposal's words handed back as a new proposal, stated on
// them, or as the proposal's revision, carrying what's stated on its words;
// an open proposal accepted or rejected; and a stale proposal settled, kept,
// taken or both. What must hold after each: the core takes every command
// but a decision or a settle it says why it declines; a job handed back
// gives, with what it was given and what it handed back applied, its copy;
// the tree's check takes it; every stale entry names a change there; and
// what's kept across a restart reads back

const words = fc.constantFrom(
  "a",
  "bb",
  "é",
  "👍🏽",
  "cc"
)

const fileDrawn = fc.array(
  fc.array(
    words,
    {
      minLength: 1,
      maxLength: 3
    }
  ).map((line) => line.join(" ")),
  {
    minLength: 1,
    maxLength: 3
  }
).map((lines) => lines.join("\n"))

const stepDrawn: fc.Arbitrary<_Step_Grown_> = fc.record({
  kind: fc.constantFrom<_Step_Grown_["kind"]>(
    "NEW",
    "WITHIN",
    "WITHIN",
    "REVISE",
    "REVISE",
    "DECIDE",
    "SETTLE"
  ),
  target: fc.nat({
    max: 7
  }),
  at: fc.nat({
    max: 12
  }),
  length: fc.nat({
    max: 2
  }),
  words: fc.array(
    words,
    {
      minLength: 1,
      maxLength: 2
    }
  ),
  choice: fc.nat({
    max: 5
  })
})

test("threads as a tree grown, revised and settled through the doctor command and the core: every job handed back gives its copy with what it was given and handed back, the tree's check takes it, every stale entry names a change, and it reads back across a restart", () => {
  checkedFuzz({
    name: "grown",
    arbitrary: fc.tuple(
      fileDrawn,
      fc.array(
        stepDrawn,
        {
          minLength: 1,
          maxLength: 6
        }
      )
    ),
    predicate: ([
      text_File,
      steps
    ]) => {
      grownOf({
        text_File,
        steps
      })
    },
    numRuns: 200
  })
})
