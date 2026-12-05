import { expect, test } from "bun:test"
import { cases_Judged } from "./judged.ts"
import {
  drawingOf__Markup,
  markupOf__Boxes,
  drawingOf__Change
} from "./drawn.ts"
import { structuresReady } from "./structures.ts"
import { MODULE_STRUCTURE as module_Markdown } from "../structures/markdown.ts"
import type { _Module_Structure_ } from "../source/core/documents/index.ts"

// each change the user judged on doctor's own drawings drawn as they judged
// it: the text either side read out of the case's markup, the core's
// reading cut into changes and each boxed, written back the same way, and
// held to the case, nothing left unread. The rules the verdicts gave,
// which these hold, are in notes/STRUCTURE.md: a replacement whole; a
// statement never swallowed; runs fused; a move inside a change drawn as
// it; an edit taking in what moved, taken out and put in whole; what's
// wholly new one box, what a syntax-only wrapper keeps plain, a wrap a
// replacement whole for now; what's carried into a new statement replaced
// by it; a reordered item moved alone; a separator on another line its own
// box; text by its words; what's added on one side put in
interface _Modules_Judged_ {
  [extension: string]: _Module_Structure_ | undefined
}

const modules_Judged: _Modules_Judged_ = {
  ...structuresReady,
  md: module_Markdown
}

for (const case_Judged of cases_Judged) {
  test(`${case_Judged.id}, ${case_Judged.name}, drawn as the user judged it: ${case_Judged.verdict}`, () => {
    const extension = case_Judged.file.slice(case_Judged.file.lastIndexOf(".") + 1)
    const module_Structure = modules_Judged[extension]
    if (module_Structure === undefined) throw new Error(`no module for ${case_Judged.file}`)
    const before = drawingOf__Markup({
      markup: case_Judged.before,
      side: "BEFORE"
    })
    const after = drawingOf__Markup({
      markup: case_Judged.after,
      side: "AFTER"
    })
    const drawing = drawingOf__Change({
      module_Structure,
      text_Before: before.text,
      text_After: after.text
    })
    expect(drawing).toEqual({
      before: markupOf__Boxes(before),
      after: markupOf__Boxes(after),
      unread: []
    })
  })
}
