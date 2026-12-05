import {
  expect,
  test
} from "bun:test"
import {
  parseTexts_Line,
  flatOf__Text,
  textWith__Sources,
  type _Changes_Source_
} from "../source/core/documents/index.ts"
import {
  _Shell_,
  type _Command_Shell_
} from "../source/core/shell/index.ts"
import { onFile } from "./threads.ts"

// an edit on a proposal's own words, in a task, is the proposal's next
// round, yours, kept in the task's head as the shell's own: so what the
// host shows next, after anything asked, an Accept of another proposal,
// still has it, where the shell had kept only yours and put the proposal's
// words back; and, where the head's moved on from what the page edited, a
// round landed or another page's edit since, the head's kept, as an edit to
// the round before isn't one to the round after

const textOf = (text: string) => ({ lines: parseTexts_Line(text), marks: [] })
const AT = Date.parse("2026-12-01T10:00:00.000Z")

const shellMade = () => {
  let at = AT
  const shell = new _Shell_({
    model_Shell: { model_Tasks: { tasks: [] }, model_Documents: { documents: [] }, jobs: [], renames: [], bases_Edit: new Map(), problems_Task: new Map() },
    clock: () => {
      at += 1_000
      return at
    },
    observers: [{ changed: () => {}, effected: () => {} }]
  })
  shell.handle({ kind: "OPEN_DOCUMENT", ending: "LF", path: "retry.js", text: textOf("const ATTEMPTS = 5;\nconst DELAY_MS = 100;\n"), isPresent: true })
  shell.handle({ kind: "DRAFT", request: { id: "r-1", notes: "Retry longer.", aim: { kind: "DOCUMENT", path: "retry.js", words: { kind: "ALL" } } }, isStarting: true, path: "retry.js" })
  shell.handle({ kind: "TAKE", id_Job: "j-1", note: "starting" })
  shell.handle({ kind: "HAND_BACK", id_Job: "j-1", landing: { proposals: [{ id: "j-1.1", path: "retry.js", effect: { kind: "CHANGE" }, title: "Wait longer", rationale: "", version: shell.documentOf("retry.js").version, changes: onFile([{ boxed: { kind: "COMPARED" as const }, kind: "REPLACE", reading: "EDITED", within: [], kept: { kind: "COMPARED" as const }, range: { from: { line: 1, offset: 17 }, to: { line: 1, offset: 20 } }, next: textOf("200") }]), ids_Request: ["r-1"] }, { id: "j-1.2", path: "retry.js", effect: { kind: "CHANGE" }, title: "Try more", rationale: "", version: shell.documentOf("retry.js").version, changes: onFile([{ boxed: { kind: "COMPARED" as const }, kind: "REPLACE", reading: "EDITED", within: [], kept: { kind: "COMPARED" as const }, range: { from: { line: 0, offset: 17 }, to: { line: 0, offset: 18 } }, next: textOf("9") }]), ids_Request: ["r-1"] }], nothings: [], notes: [], frames: [] } })
  return shell
}

const proposedOf = (shell: _Shell_) => shell.taskOf("T-1")?.heads.find((head) => head.path === "retry.js")?.proposed ?? []

// the page's proposals with j-1.1's words, "200", typed over with next, as
// its editor makes the edit
const wordsTyped = (proposed: Array<_Changes_Source_>, next: string): Array<_Changes_Source_> => proposed.map((changes_Source) => changes_Source.source === "j-1.1"
  ? { source: "j-1.1", changes: [{ boxed: { kind: "COMPARED" as const }, kind: "REPLACE", reading: "EDITED", within: [], kept: { kind: "COMPARED" as const }, range: { from: { line: 1, offset: 17 }, to: { line: 1, offset: 20 } }, next: textOf(next) }] }
  : changes_Source)

const editOf = (shell: _Shell_, proposed_Before: Array<_Changes_Source_>, next: string, id_After: string): _Command_Shell_ => ({
  kind: "EDIT",
  path: "retry.js",
  version: shell.documentOf("retry.js").version,
  id_After,
  transaction: { steps: [{ kind: "TEXT", id_Text: { kind: "CHANGE", source: "j-1.1", index: 0 , on: { kind: "DOCUMENT" as const } }, range: { from: { line: 0, offset: 0 }, to: { line: 0, offset: 3 } }, next: textOf(next) }] },
  mode: { kind: "TASK", id_Task: "T-1", proposed_Before, proposed: wordsTyped(proposed_Before, next) }
})

const textOf__Proposal = (shell: _Shell_) => flatOf__Text(textWith__Sources({
  model_TextEditor: { document: shell.documentOf("retry.js").text, proposed: proposedOf(shell) },
  sources: ["j-1.1"]
}))

test("a proposal's words typed over are kept in the task's head, its next round, and still there once another proposal's accepted; the other proposal, and the document, as they were", () => {
  const shell = shellMade()
  const proposed_Landed = proposedOf(shell)
  expect(shell.handle(editOf(shell, proposed_Landed, "250", "page:1"))).toEqual({ kind: "DONE" })
  expect(textOf__Proposal(shell)).toBe("const ATTEMPTS = 5;\nconst DELAY_MS = 250;\n")
  shell.handle({ kind: "DECIDE", id_Task: "T-1", id_Proposal: "j-1.2", decision: "ACCEPTED" })
  expect(textOf__Proposal(shell)).toBe("const ATTEMPTS = 5;\nconst DELAY_MS = 250;\n")
  expect(proposedOf(shell).find((changes_Source) => changes_Source.source === "j-1.2")).toEqual(proposed_Landed.find((changes_Source) => changes_Source.source === "j-1.2"))
  expect(flatOf__Text(shell.documentOf("retry.js").text)).toBe("const ATTEMPTS = 5;\nconst DELAY_MS = 100;\n")
})

test("where the head's moved on from the words the page typed over, another page's edit since, the head's kept: an edit to a round isn't one to the round after it", () => {
  const shell = shellMade()
  const proposed_Landed = proposedOf(shell)
  shell.handle(editOf(shell, proposed_Landed, "300", "other:1"))
  shell.handle(editOf(shell, proposed_Landed, "250", "page:1"))
  expect(textOf__Proposal(shell)).toBe("const ATTEMPTS = 5;\nconst DELAY_MS = 300;\n")
})
