import { expect, test } from "bun:test"
import { renamesOf__Files } from "../source/core/documents/index.ts"

// doctor's own rule for a rename: a file gone and one made whose text is
// mostly the same, at least half the larger one's lines that aren't blank
// shared, are one rename; the likest pairs first, a file in one pair at
// most; an empty file never paired

const RETRY = "const ATTEMPTS = 5;\nconst DELAY_MS = 100;\n\nexport function retry() {}\n"

test("a file gone and one made with the same text are a rename", () => {
  expect(renamesOf__Files({ gones: [{ path: "retry.js", text: RETRY }], mades: [{ path: "source/retry.js", text: RETRY }] })).toEqual([{ path: "retry.js", path_To: "source/retry.js" }])
})

test("edited as it moved, mostly the same, still a rename; mostly changed, a deletion and a new file", () => {
  expect(renamesOf__Files({ gones: [{ path: "retry.js", text: RETRY }], mades: [{ path: "source/retry.js", text: RETRY.replace("= 5;", "= 3;") }] })).toEqual([{ path: "retry.js", path_To: "source/retry.js" }])
  expect(renamesOf__Files({ gones: [{ path: "retry.js", text: RETRY }], mades: [{ path: "source/retry.js", text: RETRY.replace("= 5;", "= 3;").replace("= 100;", "= 50;") }] })).toEqual([])
})

test("blank lines shared count for nothing, so two files of a line each and a blank are no rename", () => {
  expect(renamesOf__Files({ gones: [{ path: "a.js", text: "a\n\n" }], mades: [{ path: "b.js", text: "b\n\n" }] })).toEqual([])
})

test("two gone and two made, each paired with its likest, a file in one pair at most", () => {
  const BACKOFF = "export function backoff(n) {\n  return 2 ** n\n}\n"
  expect(renamesOf__Files({
    gones: [{ path: "retry.js", text: RETRY }, { path: "backoff.js", text: BACKOFF }],
    mades: [{ path: "source/backoff.js", text: BACKOFF }, { path: "source/retry.js", text: RETRY }]
  })).toEqual([{ path: "backoff.js", path_To: "source/backoff.js" }, { path: "retry.js", path_To: "source/retry.js" }])
  expect(renamesOf__Files({ gones: [{ path: "retry.js", text: RETRY }], mades: [{ path: "a.js", text: RETRY }, { path: "b.js", text: RETRY }] })).toEqual([{ path: "retry.js", path_To: "a.js" }])
})

test("an empty file never paired", () => {
  expect(renamesOf__Files({ gones: [{ path: "empty.js", text: "" }], mades: [{ path: "other.js", text: "" }] })).toEqual([])
})
