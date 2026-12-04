import {
  expect,
  test
} from "bun:test"
import { parseTexts_Line } from "../source/core/documents/index.ts"
import { moduleOf__Reading_Host } from "../source/ui/host/index.ts"
import { MODULE_READING_TEXT } from "../source/ui/editor/index.ts"
import type { _Task_Tasks_ } from "../source/core/tasks/index.ts"

// the host's reading: a change read by its file's syntax, its texts as they
// were read, boxed by its parts, each a box of its own, worded by what
// became of its unit; any other change as the reading it's given reads it

const textOf = (text: string) => ({ lines: parseTexts_Line(text), marks: [] })

const taskOf = (before: string, after: string): _Task_Tasks_ => ({
  kind: "OPEN",
  id: "T-1",
  name: "Let go",
  made: { at: "2026-12-04T00:00:00.000Z", by: "HUMAN" },
  from: { kind: "ASKED" },
  summary: "",
  summaries_Document: [],
  requests: [],
  questions: [],
  proposals: [
    {
      id: "j-1.2",
      path: "sleep.js",
      effect: { kind: "CHANGE" },
      title: "Take it off",
      rationale: "",
      made: { at: "2026-12-04T00:00:00.000Z", by: "AGENT" },
      decision: { kind: "OPEN" },
      dismissal: { kind: "NONE" },
      round: { kind: "NONE" },
      reading: {
        kind: "READ",
        changes: [
          {
            before,
            after,
            parts: [
              { unit: 0, kind: "EDITED", isMoved: false, side: "BEFORE", role: "TAKEN_OUT", from: 0, to: 7 },
              { unit: 0, kind: "EDITED", isMoved: false, side: "AFTER", role: "PUT_IN", from: 0, to: 7 },
              { unit: 1, kind: "NEW", isMoved: false, side: "AFTER", role: "PUT_IN", from: 14, to: 24 },
              { unit: 0, kind: "EDITED", isMoved: false, side: "AFTER", role: "PUT_IN", from: 29, to: 30 }
            ]
          }
        ]
      }
    }
  ],
  heads: [],
  start: { kind: "UNSTARTED" },
  seen: { kind: "NONE" }
})

test("a change read by its syntax boxed by its parts: resolve and what's put in at its place one replacement, the arrow function's start; the statement inside it inserted; its end, put in on its own, replaced, the other side a point; a change its reading doesn't know read by the text reading, as before", () => {
  const before = "resolve"
  const after = "() => {\n      resolve();\n    }"
  const module_Reading = moduleOf__Reading_Host({
    tasksOf: () => [taskOf(before, after)],
    module_Reading: MODULE_READING_TEXT
  })
  const boxes = module_Reading.boxesOf__Replacement({ text_Before: textOf(before), text_After: textOf(after), runs: [] })
  expect(boxes.map((box) => [box.word, JSON.stringify(box.range_Before), JSON.stringify(box.range_After)])).toEqual([
    ["replaced", JSON.stringify({ from: { line: 0, offset: 0 }, to: { line: 0, offset: 7 } }), JSON.stringify({ from: { line: 0, offset: 0 }, to: { line: 0, offset: 7 } })],
    ["inserted", JSON.stringify({ from: { line: 0, offset: 7 }, to: { line: 0, offset: 7 } }), JSON.stringify({ from: { line: 1, offset: 6 }, to: { line: 1, offset: 16 } })],
    ["replaced", JSON.stringify({ from: { line: 0, offset: 7 }, to: { line: 0, offset: 7 } }), JSON.stringify({ from: { line: 2, offset: 4 }, to: { line: 2, offset: 5 } })]
  ])
  const runs = [{ kind: "CHANGED" as const, range_Before: { from: { line: 0, offset: 0 }, to: { line: 0, offset: 1 } }, range_After: { from: { line: 0, offset: 0 }, to: { line: 0, offset: 1 } } }]
  expect(module_Reading.boxesOf__Replacement({ text_Before: textOf("a"), text_After: textOf("b"), runs })).toEqual(MODULE_READING_TEXT.boxesOf__Replacement({ text_Before: textOf("a"), text_After: textOf("b"), runs }))
})

test("a unit's part taken out and its part put in at one place boxed as one replacement, what it was and what it became: resolve, a call's argument, replaced by the arrow function put in its place, one box with both sides, so it's drawn as what replaced resolve, its lines changed, not inserted; where each had been a box of its own, the other side a point, the arrow function's lines marked as put in, as the retry demo's redo showed", () => {
  const before = "resolve"
  const after = "() => {\n      listening.abort();\n      resolve();\n    }"
  const task = taskOf(before, after)
  const module_Reading = moduleOf__Reading_Host({
    tasksOf: () => [{ ...task, proposals: [{ ...task.proposals[0]!, reading: { kind: "READ", changes: [{ before, after, parts: [{ unit: 0, kind: "EDITED", isMoved: false, side: "BEFORE", role: "TAKEN_OUT", from: 0, to: 7 }, { unit: 0, kind: "EDITED", isMoved: false, side: "AFTER", role: "PUT_IN", from: 0, to: [...after].length }] }] } }] }],
    module_Reading: MODULE_READING_TEXT
  })
  expect(module_Reading.boxesOf__Replacement({ text_Before: textOf(before), text_After: textOf(after), runs: [] }).map((box) => [box.word, JSON.stringify(box.range_Before), JSON.stringify(box.range_After)])).toEqual([
    ["replaced", JSON.stringify({ from: { line: 0, offset: 0 }, to: { line: 0, offset: 7 } }), JSON.stringify({ from: { line: 0, offset: 0 }, to: { line: 3, offset: 5 } })]
  ])
})

test("the change boxed is the first a proposal read by its syntax holds, with parts, of these texts: a proposal not read passed over, a change of no parts passed over, a change of one part taken", () => {
  const before = "resolve"
  const after = "resolve()"
  const task = taskOf(before, after)
  const proposal = task.proposals[0]!
  const tasks: Array<_Task_Tasks_> = [
    {
      ...task,
      proposals: [
        { ...proposal, id: "j-1.1", reading: { kind: "UNREAD" } },
        { ...proposal, id: "j-1.2", reading: { kind: "READ", changes: [{ before, after, parts: [] }] } },
        { ...proposal, id: "j-1.3", reading: { kind: "READ", changes: [{ before, after, parts: [{ unit: 0, kind: "EDITED", isMoved: false, side: "AFTER", role: "PUT_IN", from: 7, to: 9 }] }] } }
      ]
    }
  ]
  const module_Reading = moduleOf__Reading_Host({
    tasksOf: () => tasks,
    module_Reading: MODULE_READING_TEXT
  })
  const boxes = module_Reading.boxesOf__Replacement({ text_Before: textOf(before), text_After: textOf(after), runs: [] })
  expect(boxes.map((box) => [box.word, JSON.stringify(box.range_Before), JSON.stringify(box.range_After)])).toEqual([
    ["replaced", JSON.stringify({ from: { line: 0, offset: 7 }, to: { line: 0, offset: 7 } }), JSON.stringify({ from: { line: 0, offset: 7 }, to: { line: 0, offset: 9 } })]
  ])
})

test("a change's parts boxed in order, what was before what's after, each side by where it starts, however they're given; a part moved worded as a move, one removed as removed", () => {
  // what's after given first, starting before what was: what was first still
  const before_Late = "a b c d"
  const after_Early = "x a b c d"
  const task_Late = taskOf(before_Late, after_Early)
  const module_Late = moduleOf__Reading_Host({
    tasksOf: () => [{ ...task_Late, proposals: [{ ...task_Late.proposals[0]!, reading: { kind: "READ", changes: [{ before: before_Late, after: after_Early, parts: [{ unit: 1, kind: "NEW", isMoved: false, side: "AFTER", role: "PUT_IN", from: 0, to: 1 }, { unit: 0, kind: "REMOVED", isMoved: false, side: "BEFORE", role: "TAKEN_OUT", from: 6, to: 7 }] }] } }] }],
    module_Reading: MODULE_READING_TEXT
  })
  expect(module_Late.boxesOf__Replacement({ text_Before: textOf(before_Late), text_After: textOf(after_Early), runs: [] }).map((box) => [box.word, JSON.stringify(box.range_Before), JSON.stringify(box.range_After)])).toEqual([
    ["removed", JSON.stringify({ from: { line: 0, offset: 6 }, to: { line: 0, offset: 7 } }), JSON.stringify({ from: { line: 0, offset: 9 }, to: { line: 0, offset: 9 } })],
    ["inserted", JSON.stringify({ from: { line: 0, offset: 0 }, to: { line: 0, offset: 0 } }), JSON.stringify({ from: { line: 0, offset: 0 }, to: { line: 0, offset: 1 } })]
  ])
  const before = "a b"
  const after = "b a"
  const task = taskOf(before, after)
  const proposal = task.proposals[0]!
  const tasks: Array<_Task_Tasks_> = [
    {
      ...task,
      proposals: [
        {
          ...proposal,
          reading: {
            kind: "READ",
            changes: [
              {
                before,
                after,
                parts: [
                  { unit: 1, kind: "REMOVED", isMoved: false, side: "BEFORE", role: "TAKEN_OUT", from: 2, to: 3 },
                  { unit: 0, kind: "EDITED", isMoved: true, side: "AFTER", role: "MOVED_IN", from: 2, to: 3 },
                  { unit: 0, kind: "EDITED", isMoved: true, side: "BEFORE", role: "MOVED_OUT", from: 0, to: 1 }
                ]
              }
            ]
          }
        }
      ]
    }
  ]
  const module_Reading = moduleOf__Reading_Host({
    tasksOf: () => tasks,
    module_Reading: MODULE_READING_TEXT
  })
  const boxes = module_Reading.boxesOf__Replacement({ text_Before: textOf(before), text_After: textOf(after), runs: [] })
  expect(boxes.map((box) => [box.word, JSON.stringify(box.range_Before), JSON.stringify(box.range_After)])).toEqual([
    ["moved", JSON.stringify({ from: { line: 0, offset: 0 }, to: { line: 0, offset: 1 } }), JSON.stringify({ from: { line: 0, offset: 0 }, to: { line: 0, offset: 0 } })],
    ["removed", JSON.stringify({ from: { line: 0, offset: 2 }, to: { line: 0, offset: 3 } }), JSON.stringify({ from: { line: 0, offset: 3 }, to: { line: 0, offset: 3 } })],
    ["moved", JSON.stringify({ from: { line: 0, offset: 3 }, to: { line: 0, offset: 3 } }), JSON.stringify({ from: { line: 0, offset: 2 }, to: { line: 0, offset: 3 } })]
  ])
})
