import {
  expect,
  test
} from "bun:test"
import {
  parseTexts_Line,
  flatOf__Text,
  type _Change_
} from "../source/core/documents/index.ts"
import {
  _Shell_,
  LANDING_NONE,
  changedOf__Task
} from "../source/core/shell/index.ts"
import {
  _Agent_,
  diffOf__Texts,
  type _Brief_Job_
} from "../source/agent/protocol/index.ts"

// what an agent's told has changed since its task last looked: each file
// its last job was given, the edits since, in runs by where they came
// from, you outside any task, the file changed on disk, another task
// applied, each a diff; kept however many edits there were; told in the
// next job's brief and pointed to by its offer

const textOf = (text: string) => ({ lines: parseTexts_Line(text), marks: [] })
const AT = Date.parse("2026-11-30T10:00:00.000Z")
const shellMade = () => {
  const shell = new _Shell_({
    model_Shell: { model_Tasks: { tasks: [] }, model_Documents: { documents: [] }, jobs: [], renames: [], bases_Edit: new Map() },
    clock: () => AT,
    observers: [{ changed: () => {}, effected: () => {} }]
  })
  shell.handle({ kind: "OPEN_DOCUMENT", path: "retry.js", text: textOf("const ATTEMPTS = 5;\nconst DELAY_MS = 100;\n\nexport function retry() {}\n"), isPresent: true })
  shell.handle({ kind: "DRAFT", request: { id: "r-1", notes: "Retry longer.", aim: { kind: "DOCUMENT", path: "retry.js", words: { kind: "ALL" } } }, isStarting: true, path: "retry.js" })
  shell.handle({ kind: "TAKE", id_Job: "j-1", note: "starting" })
  shell.handle({ kind: "HAND_BACK", id_Job: "j-1", landing: LANDING_NONE })
  return shell
}
const typed = (shell: _Shell_, line: number, offset: number, text: string, id_After: string) => shell.handle({ kind: "EDIT", path: "retry.js", version: shell.documentOf("retry.js").version, id_After, transaction: { steps: [{ kind: "TEXT", id_Text: { kind: "DOCUMENT" }, range: { from: { line, offset }, to: { line, offset } }, next: textOf(text) }] }, mode: { kind: "MANUAL" } })
const changedAfter = (shell: _Shell_) => {
  typed(shell, 0, 0, "// tidy\n", "page:1")
  typed(shell, 1, 0, "export ", "page:2")
  shell.handle({ kind: "READ_FILE", path: "retry.js", text: textOf("// tidy\nexport const ATTEMPTS = 5;\nconst DELAY_MS = 250;\n\nexport function retry() {}\n") })
  shell.handle({ kind: "DRAFT", request: { id: "r-2", notes: "Name it.", aim: { kind: "DOCUMENT", path: "retry.js", words: { kind: "ALL" } } }, isStarting: false, path: "retry.js" })
  const changes: [_Change_] = [{ kind: "REPLACE", range: { from: { line: 4, offset: 16 }, to: { line: 4, offset: 21 } }, next: textOf("retryCall") }]
  shell.handle({ kind: "EDIT", path: "retry.js", version: shell.documentOf("retry.js").version, id_After: "page:3", transaction: { steps: [{ kind: "SOURCE", source: "yours", changes }] }, mode: { kind: "TASK", id_Task: "T-2", proposed_Before: [], proposed: [{ source: "yours", changes }] } })
  shell.handle({ kind: "END", id_Task: "T-2", kind_End: "APPLY" })
}

test("a job taken leaves its task what it was given, the job, when, and each file's version; the next one taken, its own in its place", () => {
  const shell = shellMade()
  const seen_First = shell.taskOf("T-1")?.seen
  shell.handle({ kind: "REQUEST", id_Task: "T-1", request: { id: "r-3", notes: "Again.", aim: { kind: "DOCUMENT", path: "retry.js", words: { kind: "ALL" } } }, isStarting: true, path: "retry.js" })
  typed(shell, 0, 0, "// a\n", "page:1")
  shell.handle({ kind: "TAKE", id_Job: "j-2", note: "" })
  expect(seen_First).toEqual({ kind: "TAKEN", id_Job: "j-1", stamp: { at: "2026-11-30T10:00:00.000Z", by: "AGENT" }, files: [{ path: "retry.js", version: expect.any(String) }] })
  expect(shell.taskOf("T-1")?.seen).toEqual({ kind: "TAKEN", id_Job: "j-2", stamp: { at: "2026-11-30T10:00:00.000Z", by: "AGENT" }, files: [{ path: "retry.js", version: shell.documentOf("retry.js").version }] })
})

test("what's changed in a task's file since its last job was given it: the edits since, in runs by where they came from, you outside any task, the file changed on disk, another task applied, each the text before and after; nothing, for a file as it was", () => {
  const shell = shellMade()
  const task = shell.taskOf("T-1")
  const unchanged = task === undefined ? null : changedOf__Task({ task, model_Documents: shell.model_Shell.model_Documents })
  changedAfter(shell)
  const task_After = shell.taskOf("T-1")
  const changed = task_After === undefined ? [] : changedOf__Task({ task: task_After, model_Documents: shell.model_Shell.model_Documents })
  expect(unchanged).toEqual([])
  expect(changed.map((changed_Document) => [changed_Document.kind, changed_Document.path, changed_Document.isPresent, changed_Document.kind === "TOLD" ? changed_Document.runs.map((run) => [run.from, flatOf__Text(run.text_Before).split("\n")[0], flatOf__Text(run.text_After).split("\n").slice(0, 3).join(" | ")]) : []])).toEqual([
    ["TOLD", "retry.js", true, [
      [{ kind: "YOURS" }, "const ATTEMPTS = 5;", "// tidy | export const ATTEMPTS = 5; | const DELAY_MS = 100;"],
      [{ kind: "OUTSIDE" }, "// tidy", "// tidy | export const ATTEMPTS = 5; | const DELAY_MS = 250;"],
      [{ kind: "APPLIED", id_Task: "T-2" }, "// tidy", "// tidy | export const ATTEMPTS = 5; | const DELAY_MS = 250;"]
    ]]
  ])
  expect(changed[0]?.kind === "TOLD" ? flatOf__Text(changed[0].runs[2]?.text_After ?? textOf("")) : "").toContain("export function retryCall() {}")
})

test("however many edits since, all kept while the task's open, so what changed is still told", () => {
  const shell = shellMade()
  for (const index of Array.from({ length: 200 }, (_item, index_Each) => index_Each)) typed(shell, 2, 0, "x", `page:${index}`)
  const task = shell.taskOf("T-1")
  const changed = task === undefined ? [] : changedOf__Task({ task, model_Documents: shell.model_Shell.model_Documents })
  expect(changed.map((changed_Document) => [changed_Document.kind, changed_Document.kind === "TOLD" ? changed_Document.runs.length : 0])).toEqual([["TOLD", 1]])
  expect(shell.documentOf("retry.js").edits.length).toBeGreaterThanOrEqual(200)
})

test("the next job's brief says what's changed, each file, since which job, who changed it, and a diff for each; its offer pointing to it", () => {
  const shell = shellMade()
  changedAfter(shell)
  shell.handle({ kind: "REQUEST", id_Task: "T-1", request: { id: "r-3", notes: "Retry longer still.", aim: { kind: "DOCUMENT", path: "retry.js", words: { kind: "ALL" } } }, isStarting: true, path: "retry.js" })
  const agent = new _Agent_({ modelOf: () => shell.model_Shell, observers: [{ sent: (command_Shell) => shell.handle(command_Shell) }] })
  const answer = agent.offeredOf({ from: { kind: "TASK", id_Task: "T-1" }, at: AT, command_Agent: "doctor", command_Wait: "doctor wait" })
  const brief = answer?.kind === "JOB" ? answer.job.brief as _Brief_Job_ : undefined
  expect(brief?.changed.map((changed) => [changed.path, changed.since, changed.said, changed.edits.map((edit) => edit.by)])).toEqual([
    ["retry.js", "job j-1, taken 2026-11-30T10:00:00.000Z", "changed by you, outside any task, then by a change to the file on disk, from outside doctor, then by task T-2, applied", ["you, outside any task", "a change to the file on disk, from outside doctor", "task T-2, applied"]]
  ])
  expect(brief?.changed[0]?.edits[0]?.diff).toBe("@@ -1,3 +1,4 @@\n-const ATTEMPTS = 5;\n+// tidy\n+export const ATTEMPTS = 5;\n const DELAY_MS = 100;\n ")
  expect(answer?.next).toContain("Since its task last looked, retry.js changed: what changed, and who changed it, is under \"changed\" in its brief")
})

test("a diff of two texts as one reads them: each change with two lines either side, lines taken out before lines put in, changes far apart their own hunks, a text as it was none", () => {
  const lines = Array.from({ length: 12 }, (_item, index) => `line ${index + 1}`)
  const before = textOf(`${lines.join("\n")}\n`)
  const after = textOf(`${lines.map((line, index) => index === 1 ? "line two" : index === 9 ? "line ten" : line).join("\n")}\n`)
  expect(diffOf__Texts({ text_Before: before, text_After: after })).toBe([
    "@@ -1,4 +1,4 @@", " line 1", "-line 2", "+line two", " line 3", " line 4",
    "@@ -8,5 +8,5 @@", " line 8", " line 9", "-line 10", "+line ten", " line 11", " line 12"
  ].join("\n"))
  expect(diffOf__Texts({ text_Before: before, text_After: before })).toBe("")
})
