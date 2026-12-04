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

test("a change read by its syntax boxed by its parts, each its own box, resolve replaced, the new arrow function's two ends replaced, the statement inside it inserted, each on its side, the other side a point; a change its reading doesn't know read by the text reading, as before", () => {
  const before = "resolve"
  const after = "() => {\n      resolve();\n    }"
  const module_Reading = moduleOf__Reading_Host({
    tasksOf: () => [taskOf(before, after)],
    module_Reading: MODULE_READING_TEXT
  })
  const boxes = module_Reading.boxesOf__Replacement({ text_Before: textOf(before), text_After: textOf(after), runs: [] })
  expect(boxes.map((box) => [box.word, JSON.stringify(box.range_Before), JSON.stringify(box.range_After)])).toEqual([
    ["replaced", JSON.stringify({ from: { line: 0, offset: 0 }, to: { line: 0, offset: 7 } }), JSON.stringify({ from: { line: 0, offset: 0 }, to: { line: 0, offset: 0 } })],
    ["replaced", JSON.stringify({ from: { line: 0, offset: 0 }, to: { line: 0, offset: 0 } }), JSON.stringify({ from: { line: 0, offset: 0 }, to: { line: 0, offset: 7 } })],
    ["inserted", JSON.stringify({ from: { line: 0, offset: 7 }, to: { line: 0, offset: 7 } }), JSON.stringify({ from: { line: 1, offset: 6 }, to: { line: 1, offset: 16 } })],
    ["replaced", JSON.stringify({ from: { line: 0, offset: 7 }, to: { line: 0, offset: 7 } }), JSON.stringify({ from: { line: 2, offset: 4 }, to: { line: 2, offset: 5 } })]
  ])
  const runs = [{ kind: "CHANGED" as const, range_Before: { from: { line: 0, offset: 0 }, to: { line: 0, offset: 1 } }, range_After: { from: { line: 0, offset: 0 }, to: { line: 0, offset: 1 } } }]
  expect(module_Reading.boxesOf__Replacement({ text_Before: textOf("a"), text_After: textOf("b"), runs })).toEqual(MODULE_READING_TEXT.boxesOf__Replacement({ text_Before: textOf("a"), text_After: textOf("b"), runs }))
})
