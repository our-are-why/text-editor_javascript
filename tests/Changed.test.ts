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
  changedOf__Task,
  textInOf__Task,
  happenedOf__Task
} from "../source/core/shell/index.ts"
import {
  _Agent_,
  diffOf__Texts,
  type _Brief_Job_
} from "../source/agent/protocol/index.ts"
import { onFile } from "./threads.ts"

// what an agent's told has changed since its task last looked: each file
// its last job was given, the edits to it since, in runs by where they came
// from, you outside any task, the file changed on disk, another task
// applied; then what changed in the task itself, your edits in it and its
// proposals decided, never counting what changed underneath twice; each a
// diff; kept however many edits there were; and what's happened in the task
// since, requests asked, questions answered, proposals landed, decided and
// dismissed; told in the next job's brief and pointed to by its offer

const textOf = (text: string) => ({ lines: parseTexts_Line(text), marks: [] })
const AT = Date.parse("2026-11-30T10:00:00.000Z")
// each command a second after the last, so what's since is since
const shellMade = (landing_First: "NONE" | "PROPOSALS") => {
  let at = AT
  const shell = new _Shell_({
    model_Shell: { model_Tasks: { tasks: [] }, model_Documents: { documents: [] }, jobs: [], renames: [], bases_Edit: new Map(), problems_Task: new Map() },
    clock: () => {
      at += 1_000
      return at
    },
    observers: [{ changed: () => {}, effected: () => {} }]
  })
  shell.handle({ kind: "OPEN_DOCUMENT", ending: "LF", path: "retry.js", text: textOf("const ATTEMPTS = 5;\nconst DELAY_MS = 100;\n\nexport function retry() {}\n"), isPresent: true })
  shell.handle({ kind: "DRAFT", request: { id: "r-1", notes: "Retry longer.", aim: { kind: "DOCUMENT", path: "retry.js", words: { kind: "ALL" } } }, isStarting: true, path: "retry.js" })
  shell.handle({ kind: "TAKE", id_Job: "j-1", note: "starting" })
  shell.handle({ kind: "HAND_BACK", id_Job: "j-1", landing: landing_First === "NONE" ? LANDING_NONE : { proposals: [{ id: "j-1.1", path: "retry.js", effect: { kind: "CHANGE" }, title: "Wait longer", rationale: "", version: shell.documentOf("retry.js").version, changes: onFile([{ boxed: { kind: "COMPARED" as const }, kind: "REPLACE", reading: "EDITED", within: [], kept: { kind: "COMPARED" as const }, range: { from: { line: 1, offset: 17 }, to: { line: 1, offset: 20 } }, next: textOf("200") }]), ids_Request: ["r-1"] }, { id: "j-1.2", path: "retry.js", effect: { kind: "CHANGE" }, title: "Try more", rationale: "", version: shell.documentOf("retry.js").version, changes: onFile([{ boxed: { kind: "COMPARED" as const }, kind: "REPLACE", reading: "EDITED", within: [], kept: { kind: "COMPARED" as const }, range: { from: { line: 0, offset: 17 }, to: { line: 0, offset: 18 } }, next: textOf("9") }]), ids_Request: ["r-1"] }], nothings: [], notes: [], frames: [] } })
  return shell
}
const typed = (shell: _Shell_, line: number, offset: number, text: string, id_After: string) => shell.handle({ kind: "EDIT", path: "retry.js", version: shell.documentOf("retry.js").version, id_After, transaction: { steps: [{ kind: "TEXT", id_Text: { kind: "DOCUMENT" }, range: { from: { line, offset }, to: { line, offset } }, next: textOf(text) }] }, mode: { kind: "MANUAL" } })
const changedUnderneath = (shell: _Shell_) => {
  typed(shell, 0, 0, "// tidy\n", "page:1")
  typed(shell, 1, 0, "export ", "page:2")
  shell.handle({ kind: "READ_FILE", ending: "LF", path: "retry.js", text: textOf("// tidy\nexport const ATTEMPTS = 5;\nconst DELAY_MS = 250;\n\nexport function retry() {}\n") })
  shell.handle({ kind: "DRAFT", request: { id: "r-2", notes: "Name it.", aim: { kind: "DOCUMENT", path: "retry.js", words: { kind: "ALL" } } }, isStarting: false, path: "retry.js" })
  const changes: [_Change_] = [{ boxed: { kind: "COMPARED" as const }, kind: "REPLACE", reading: "EDITED", within: [], kept: { kind: "COMPARED" as const }, range: { from: { line: 4, offset: 16 }, to: { line: 4, offset: 21 } }, next: textOf("retryCall") }]
  shell.handle({ kind: "EDIT", path: "retry.js", version: shell.documentOf("retry.js").version, id_After: "page:3", transaction: { steps: [{ kind: "SOURCE", on: { kind: "DOCUMENT" as const }, source: "yours", changes }] }, mode: { kind: "TASK", id_Task: "T-2", proposed_Before: [], proposed: [{ source: "yours", changes }] } })
  shell.handle({ kind: "END", id_Task: "T-2", kind_End: "APPLY" })
}
const changedOf = (shell: _Shell_) => {
  const task = shell.taskOf("T-1")
  return task === undefined ? [] : changedOf__Task({ task, model_Documents: shell.model_Shell.model_Documents })
}
const offeredAfter = (shell: _Shell_) => {
  shell.handle({ kind: "REQUEST", id_Task: "T-1", request: { id: "r-3", notes: "Retry longer still.", aim: { kind: "DOCUMENT", path: "retry.js", words: { kind: "ALL" } } }, isStarting: true, path: "retry.js" })
  const agent = new _Agent_({ modelOf: () => shell.model_Shell, observers: [{ sent: (command_Shell) => shell.handle(command_Shell) }] })
  const answer = agent.offeredOf({ from: { kind: "TASK", id_Task: "T-1" }, at: AT, command_Agent: "doctor", command_Wait: "doctor wait" })
  return { answer, brief: answer?.kind === "JOB" ? answer.job.brief as _Brief_Job_ : undefined }
}

test("a job taken leaves its task what it was given: the job, when, each file's version and the file as the task had it, and what each proposal's decision was; the next one taken, its own in its place", () => {
  const shell = shellMade("PROPOSALS")
  const seen_First = shell.taskOf("T-1")?.seen
  shell.handle({ kind: "DECIDE", id_Task: "T-1", id_Proposal: "j-1.1", decision: "ACCEPTED" })
  shell.handle({ kind: "REQUEST", id_Task: "T-1", request: { id: "r-3", notes: "Again.", aim: { kind: "DOCUMENT", path: "retry.js", words: { kind: "ALL" } } }, isStarting: true, path: "retry.js" })
  typed(shell, 0, 0, "// a\n", "page:1")
  shell.handle({ kind: "TAKE", id_Job: "j-2", note: "" })
  const task = shell.taskOf("T-1")
  expect(seen_First?.kind === "TAKEN" ? [seen_First.id_Job, seen_First.stamp.by, seen_First.files.map((file) => [file.path, flatOf__Text(file.text)]), seen_First.proposals] : null).toEqual(["j-1", "AGENT", [["retry.js", "const ATTEMPTS = 5;\nconst DELAY_MS = 100;\n\nexport function retry() {}\n"]], []])
  expect(task?.seen.kind === "TAKEN" ? [task.seen.id_Job, task.seen.files.map((file) => [file.version, flatOf__Text(file.text)]), task.seen.proposals] : null).toEqual(["j-2", [[shell.documentOf("retry.js").version, "// a\nconst ATTEMPTS = 5;\nconst DELAY_MS = 200;\n\nexport function retry() {}\n"]], [{ id_Proposal: "j-1.1", decision: "ACCEPTED" }, { id_Proposal: "j-1.2", decision: "OPEN" }]])
})

test("what's changed in a task's file since its last job was given it: the edits to the file since, in runs by where they came from, you outside any task, the file changed on disk, another task applied, each the text before and after; nothing, for a file as it was", () => {
  const shell = shellMade("NONE")
  const unchanged = changedOf(shell)
  changedUnderneath(shell)
  const changed = changedOf(shell)
  expect(unchanged).toEqual([])
  expect(changed.map((changed_Document) => [changed_Document.kind, changed_Document.path, changed_Document.isPresent, changed_Document.kind === "TOLD" ? changed_Document.runs.map((run) => [run.by, flatOf__Text(run.text_Before).split("\n")[0], flatOf__Text(run.text_After).split("\n").slice(0, 3).join(" | ")]) : []])).toEqual([
    ["TOLD", "retry.js", true, [
      [{ kind: "FILE", from: { kind: "YOURS" } }, "const ATTEMPTS = 5;", "// tidy | export const ATTEMPTS = 5; | const DELAY_MS = 100;"],
      [{ kind: "FILE", from: { kind: "OUTSIDE" } }, "// tidy", "// tidy | export const ATTEMPTS = 5; | const DELAY_MS = 250;"],
      [{ kind: "FILE", from: { kind: "APPLIED", id_Task: "T-2" } }, "// tidy", "// tidy | export const ATTEMPTS = 5; | const DELAY_MS = 250;"]
    ]]
  ])
})

test("what changed in the task itself since, your edits in it and its proposals accepted, its own run after the file's, the text then made to stand on the file as it is now, so what changed underneath isn't said twice", () => {
  const shell = shellMade("PROPOSALS")
  typed(shell, 3, 0, "// above\n", "page:1")
  shell.handle({ kind: "DECIDE", id_Task: "T-1", id_Proposal: "j-1.1", decision: "ACCEPTED" })
  const changes: [_Change_] = [{ boxed: { kind: "COMPARED" as const }, kind: "REPLACE", reading: "EDITED", within: [], kept: { kind: "COMPARED" as const }, range: { from: { line: 0, offset: 6 }, to: { line: 0, offset: 14 } }, next: textOf("TRIES") }]
  const head = shell.taskOf("T-1")?.heads.find((head_Each) => head_Each.path === "retry.js")
  shell.handle({ kind: "EDIT", path: "retry.js", version: shell.documentOf("retry.js").version, id_After: "page:2", transaction: { steps: [{ kind: "SOURCE", on: { kind: "DOCUMENT" as const }, source: "yours", changes }] }, mode: { kind: "TASK", id_Task: "T-1", proposed_Before: head?.proposed ?? [], proposed: [...(head?.proposed ?? []), { source: "yours", changes }] } })
  const changed = changedOf(shell)
  const runs = changed[0]?.kind === "TOLD" ? changed[0].runs : []
  const task = shell.taskOf("T-1")
  expect(runs.map((run) => run.by)).toEqual([{ kind: "FILE", from: { kind: "YOURS" } }, { kind: "TASK" }])
  expect(runs[1] === undefined ? null : diffOf__Texts({ text_Before: runs[1].text_Before, text_After: runs[1].text_After })).toBe("@@ -1,4 +1,4 @@\n-const ATTEMPTS = 5;\n-const DELAY_MS = 100;\n+const TRIES = 5;\n+const DELAY_MS = 200;\n \n // above")
  expect(flatOf__Text(runs[1]?.text_After ?? textOf(""))).toBe(task === undefined ? "" : flatOf__Text(textInOf__Task({ task, document: shell.documentOf("retry.js") })))
})

test("however many edits since, all kept while the task's open, so what changed is still told", () => {
  const shell = shellMade("NONE")
  for (const index of Array.from({ length: 200 }, (_item, index_Each) => index_Each)) typed(shell, 2, 0, "x", `page:${index}`)
  expect(changedOf(shell).map((changed_Document) => [changed_Document.kind, changed_Document.kind === "TOLD" ? changed_Document.runs.length : 0])).toEqual([["TOLD", 1]])
  expect(shell.documentOf("retry.js").edits.length).toBeGreaterThanOrEqual(200)
})

test("the next job's brief says what's changed, each file, since which job, who changed it, and a diff for each; and what's happened in the task since, in order; its offer pointing to both", () => {
  const shell = shellMade("PROPOSALS")
  const seen = shell.taskOf("T-1")?.seen
  changedUnderneath(shell)
  shell.handle({ kind: "DECIDE", id_Task: "T-1", id_Proposal: "j-1.1", decision: "ACCEPTED" })
  shell.handle({ kind: "DISMISS_PROPOSAL", id_Task: "T-1", id_Proposal: "j-1.2" })
  const { answer, brief } = offeredAfter(shell)
  const at = (seconds: number) => new Date(AT + seconds * 1_000).toISOString()
  expect(brief?.changed.map((changed) => [changed.path, changed.since, changed.said, changed.edits.map((edit) => edit.by)])).toEqual([
    ["retry.js", `job j-1, taken ${seen?.kind === "TAKEN" ? seen.stamp.at : ""}`, "changed by you, outside any task, then by a change to the file on disk, from outside doctor, then by task T-2, applied, then by this task: your edits in it, and its proposals decided", ["you, outside any task", "a change to the file on disk, from outside doctor", "task T-2, applied", "this task: your edits in it, and its proposals decided"]]
  ])
  expect(brief?.changed[0]?.edits[0]?.diff).toBe("@@ -1,3 +1,4 @@\n-const ATTEMPTS = 5;\n+// tidy\n+export const ATTEMPTS = 5;\n const DELAY_MS = 100;\n ")
  expect(brief?.happened).toEqual([
    `${at(5)}: proposal j-1.1, "Wait longer", landed`,
    `${at(5)}: proposal j-1.2, "Try more", landed`,
    `${at(12)}: proposal j-1.1, "Wait longer", was accepted`,
    `${at(13)}: proposal j-1.2, "Try more", was dismissed`,
    `${at(14)}: you asked r-3, "Retry longer still."`
  ])
  expect(answer?.next).toContain("Since its task last looked, retry.js changed: what changed, and who changed it, is under \"changed\" in its brief")
  expect(answer?.next).toContain("What's happened in the task since it last looked")
})

test("the next job's brief says its task's problems, each by its file and line, and its offer says to fix them first, as nothing else of the task's is accepted till they are; a task with none says nothing of them", () => {
  const nextOf = (offered: ReturnType<typeof offeredAfter>) => offered.answer?.kind === "JOB" ? offered.answer.next : ""
  const quiet = offeredAfter(shellMade("NONE"))
  expect(quiet.brief?.problems).toEqual([])
  expect(nextOf(quiet)).not.toContain("problems come first")
  const shell = shellMade("NONE")
  shell.handle({ kind: "PROBLEMS", problems_Task: { id_Task: "T-1", problems: [{ path: "retry.js", line: 1, range: { from: { line: 0, offset: 20 }, to: { line: 0, offset: 20 } }, label: "missing \")\"" }], ids_Fixing: [], paths_Fixing: [] } })
  const told = offeredAfter(shell)
  expect(told.brief?.problems).toEqual([{ path: "retry.js", line: 1, label: "missing \")\"" }])
  expect(nextOf(told)).toContain("Its task's problems come first: what applying it now would leave in retry.js doesn't parse, each problem under \"problems\" in its brief by its file and line, and it's in your copy too. Fix them before anything else it asks")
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

test("a proposal decided keeps when, and by whom, as it's dismissed does; one decided before the last job looked and opened again since, said opened again", () => {
  const shell = shellMade("PROPOSALS")
  shell.handle({ kind: "DECIDE", id_Task: "T-1", id_Proposal: "j-1.1", decision: "ACCEPTED" })
  shell.handle({ kind: "DISMISS_PROPOSAL", id_Task: "T-1", id_Proposal: "j-1.2" })
  const proposals = shell.taskOf("T-1")?.proposals.map((proposal) => [proposal.decision, proposal.dismissal])
  shell.handle({ kind: "REQUEST", id_Task: "T-1", request: { id: "r-3", notes: "Again.", aim: { kind: "DOCUMENT", path: "retry.js", words: { kind: "ALL" } } }, isStarting: true, path: "retry.js" })
  shell.handle({ kind: "TAKE", id_Job: "j-2", note: "" })
  shell.handle({ kind: "DECIDE", id_Task: "T-1", id_Proposal: "j-1.1", decision: "OPEN" })
  const task = shell.taskOf("T-1")
  expect(proposals).toEqual([
    [{ kind: "ACCEPTED", stamp: { at: new Date(AT + 6_000).toISOString(), by: "HUMAN" } }, { kind: "NONE" }],
    [{ kind: "OPEN" }, { kind: "DISMISSED", stamp: { at: new Date(AT + 7_000).toISOString(), by: "HUMAN" } }]
  ])
  expect(task === undefined ? [] : happenedOf__Task({ task })).toEqual([{ kind: "REOPENED", id_Proposal: "j-1.1", title: "Wait longer" }])
})
