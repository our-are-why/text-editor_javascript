import type { _Scene_ } from "../scene.ts"
import { MODULE_READING_TEXT } from "../../source/ui/editor/index.ts"
import {
  parseTexts_Line,
  BOXED_COMPARED
} from "../../source/core/documents/index.ts"
import { ACTIONS_REVIEW } from "../../source/ui/host/index.ts"
import { projectedOf } from "../projected.ts"
import { module_JavaScript } from "../syntax.ts"

export {
  proposalsStaleWithin
}

// backoff, its delay capped, the line rewritten, and the base delay renamed,
// on that line too, a step stated on the cap's words, and on the constant's
// own line; then the cap revised, its DELAY_MS cut to DELAY, over the
// rename's step, which is stale against the cap's words
const backoff = "const DELAY_MS = 100;\n\nexport function backoff(n) {\n  const delay = DELAY_MS * 2 ** (n - 1);\n  return delay + Math.random() * (delay / 2);\n}\n"
const capped = "return withJitter(Math.min(DELAY * 2 ** (n - 1), MAX_DELAY_MS));"
const capped_Written = "return withJitter(Math.min(DELAY_MS * 2 ** (n - 1), MAX_DELAY_MS));"
const at_Delay = capped.indexOf("DELAY")

const proposalsStaleWithin: _Scene_ = {
  name: "proposals-stale-within",
  title: "A change on another's words, stale against them",
  look: "backoff, framed whole. One proposal caps the delay, its two lines rewritten as one. Another names the base delay, on line 1, and in the cap's words, a step stated on them, ringed inside the cap's ring. The cap's been revised since, DELAY_MS cut to DELAY, over the rename's step: so in the proposed lines, above the capped line, the pair, as for a change the file moved under, on the cap's words: the line as the rename was written on it, DELAY_MS, the rename ringed whole there, numbered no line; under it the line as the cap's words are now, DELAY, hatched in the file's teal, DELAY ringed as replaced; then the proposed line itself, the rename's step ringed in the cap's. The rename's item says it was written on the cap as it was.",
  size: "wide",
  variables: {},
  labels: [],
  invariants: [],
  viewModel_TextEditor: projectedOf({
    multilineText: backoff,
    marks: [],
    module_Language: module_JavaScript,
    module_Reading: MODULE_READING_TEXT,
    proposed: [
      { source: "cap", changes: [{ boxed: BOXED_COMPARED, kind: "REPLACE", reading: "REWRITTEN", within: [{ source: "rename", changes: [{ boxed: BOXED_COMPARED, kind: "REPLACE", reading: "EDITED", within: [], range: { from: { line: 0, offset: at_Delay }, to: { line: 0, offset: at_Delay + 5 } }, multilineText: "BASE_DELAY_MS", marks: [] }] }], range: { from: { line: 3, offset: 2 }, to: { line: 4, offset: 45 } }, multilineText: capped, marks: [] }] },
      { source: "rename", changes: [{ boxed: BOXED_COMPARED, kind: "REPLACE", reading: "EDITED", within: [], range: { from: { line: 0, offset: 6 }, to: { line: 0, offset: 14 } }, multilineText: "BASE_DELAY_MS", marks: [] }] }
    ],
    proposals: [
      { source: "cap", title: "Cap the delay at MAX_DELAY_MS", state: "OPEN", effect: { kind: "CHANGE" as const }, status: "", rationale: "An uncapped doubling waits minutes by the tenth try.", requests: [], actions: ACTIONS_REVIEW, attributes: {}, questions: [] },
      { source: "rename", title: "Name the base delay", state: "OPEN", effect: { kind: "CHANGE" as const }, status: "", rationale: "It's the first delay, before any doubling.", requests: [], actions: ACTIONS_REVIEW, attributes: {}, questions: [] }
    ],
    rounds_Landed: [
      { source: "rename", changes_Stale: [{ on: { kind: "CHANGE", source: "cap", index: 0, on: { kind: "DOCUMENT" } }, index: 0, over: { kind: "RANGE", version: "", text: { lines: parseTexts_Line("DELAY_MS"), marks: [] }, written: { lines: { lines: parseTexts_Line(capped_Written), marks: [] }, change: { boxed: BOXED_COMPARED, kind: "REPLACE", reading: "EDITED", within: [], kept: { kind: "COMPARED" as const }, range: { from: { line: 0, offset: at_Delay }, to: { line: 0, offset: at_Delay + 8 } }, next: { lines: parseTexts_Line("BASE_DELAY_MS"), marks: [] } } } } }], count_Dropped: 0 }
    ],
    ranges_Frame: [{ first: 2, last: 5 }]
  }),
}
