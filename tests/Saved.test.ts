import {
  expect,
  test
} from "bun:test"
import {
  mkdtemp,
  mkdir,
  readdir
} from "node:fs/promises"
import { tmpdir } from "node:os"
import { join } from "node:path"
import { madeOf__Demo } from "../scripts/demo.ts"
import {
  parseTexts_Line,
  flatOf__Text,
  type _Change_
} from "../source/core/documents/index.ts"
import {
  savedOf__Model_Shell,
  modelOf__Saved_Shell,
  type _Model_Shell_
} from "../source/core/shell/index.ts"
import {
  filesOf__Project,
  openedOf__Program
} from "../source/program/index.ts"

// what doctor keeps across a restart: the core's state written out as it
// changes, a task with your change and an agent's proposal on a file, a job
// still being worked on, read back as doctor opens; a file changed by hand
// while doctor was off brought in the way a change made outside doctor
// always is, your change and the proposal carried across it; the working
// copy of a task still open kept, one of a task that's gone taken away;
// what it kept kept out of git; and what it can't read set aside, doctor
// starting afresh, never half of it believed

const dir_Demos = await mkdtemp(join(tmpdir(), "doctor-saved-"))
const dir_Demo = await madeOf__Demo({
  name_Sample: "retry",
  dir_Demos
})
const dir_Copies = join(dir_Demos, "copies")
const openedNow = async () => await openedOf__Program({
  dir_Project: dir_Demo,
  files: await filesOf__Project({
    dir_Project: dir_Demo
  }),
  path_First: "README.md",
  dir_Copies,
  port: 0
})
const textOf = (text: string) => ({ lines: parseTexts_Line(text), marks: [] })
const replaceOf = (line: number, from: number, to: number, next: string): _Change_ => ({ kind: "REPLACE", range: { from: { line, offset: from }, to: { line, offset: to } }, next: textOf(next) })

const first = await openedNow()
await first.kept("retry.js")
const text_Retry = await Bun.file(join(dir_Demo, "retry.js")).text()
first.shell.handle({ kind: "DRAFT", request: { id: "r-1", notes: "Retry longer.", aim: { kind: "DOCUMENT", path: "retry.js", words: { kind: "ALL" } } }, isStarting: true, path: "retry.js" })
first.shell.handle({ kind: "TAKE", id_Job: "j-1", note: "starting" })
first.shell.handle({ kind: "HAND_BACK", id_Job: "j-1", landing: { proposals: [{ id: "j-1.1", path: "retry.js", effect: { kind: "CHANGE" }, title: "Wait longer", rationale: "", version: first.shell.documentOf("retry.js").version, changes: [replaceOf(4, 17, 20, "250")], ids_Request: ["r-1"] }], nothings: [], notes: [], frames: [] } })
const changes_Yours: [_Change_] = [replaceOf(3, 17, 18, "7")]
first.shell.handle({ kind: "EDIT", path: "retry.js", version: first.shell.documentOf("retry.js").version, id_After: "saved:1", transaction: { steps: [{ kind: "SOURCE", source: "yours", changes: changes_Yours }] }, mode: { kind: "TASK", id_Task: "T-1", proposed_Before: [], proposed: [{ source: "yours", changes: changes_Yours }] } })
first.shell.handle({ kind: "REQUEST", id_Task: "T-1", request: { id: "r-2", notes: "Log each retry.", aim: { kind: "DOCUMENT", path: "retry.js", words: { kind: "ALL" } } }, isStarting: true, path: "retry.js" })
first.shell.handle({ kind: "TAKE", id_Job: "j-2", note: "logging" })
await first.settled()
const model_First = first.shell.model_Shell
await first.stop()
const saved = await Bun.file(join(dir_Demo, ".doctor", "state.json")).json()
const ignored = (await Bun.file(join(dir_Demo, ".doctor", ".gitignore")).text()).split("\n")

// while doctor's off: a line put at the file's top by hand, and two working
// copies left, one of the task still open, one of a task that's gone
await Bun.write(join(dir_Demo, "retry.js"), `// by hand\n${text_Retry}`)
for (const id_Task of ["T-1", "T-9"]) {
  await mkdir(join(dir_Copies, id_Task), { recursive: true })
  await Bun.write(join(dir_Copies, id_Task, "left"), "")
}
const second = await openedNow()
await second.settled()
const model_Second = second.shell.model_Shell
const copies_Second = (await readdir(dir_Copies)).toSorted()
const textsOf = (model_Shell: _Model_Shell_) => {
  const head = model_Shell.model_Tasks.tasks[0]?.heads.find((head_Each) => head_Each.path === "retry.js")
  return head?.proposed.map((changes_Source) => [changes_Source.source, changes_Source.changes.map((change) => [change.range.from.line, change.kind === "REPLACE" ? flatOf__Text(change.next) : change.kind])])
}
await second.stop()

// what doctor kept made unreadable: set aside, doctor starting afresh
await Bun.write(join(dir_Demo, ".doctor", "state.json"), "{ not what doctor writes")
const third = await openedNow()
const tasks_Third = third.shell.model_Shell.model_Tasks.tasks
const names_Doctor = await readdir(join(dir_Demo, ".doctor"))
await third.stop()

test("the core's state written out as it changes, in the format doctor reads, kept out of git", () => {
  expect([saved.format, saved.model_Tasks.tasks.map((task: { id: string }) => task.id), saved.jobs.map((job: { id: string }) => job.id)]).toEqual([1, ["T-1"], ["j-1", "j-2"]])
  expect(ignored).toContain("state.json")
})

test("read back as doctor opens: the task, its requests, the agent's proposal and your change, its job still being worked on; the file changed by hand while doctor was off read in, your change and the proposal carried across it", () => {
  const task_First = model_First.model_Tasks.tasks[0]
  const task_Second = model_Second.model_Tasks.tasks[0]
  expect([task_Second?.id, task_Second?.kind, task_Second?.requests.map((request) => [request.id, request.status.kind]), task_Second?.proposals.map((proposal) => proposal.id)]).toEqual([task_First?.id, "OPEN", [["r-1", "ADDRESSED"], ["r-2", "WITH_AGENT"]], ["j-1.1"]])
  expect(model_Second.jobs.map((job_Shell) => [job_Shell.id, job_Shell.state.kind])).toEqual([["j-1", "DONE"], ["j-2", "BEING_WORKED_ON"]])
  expect(textsOf(model_First)).toEqual([["j-1.1", [[4, "250"]]], ["yours", [[3, "7"]]]])
  expect(textsOf(model_Second)).toEqual([["j-1.1", [[5, "250"]]], ["yours", [[4, "7"]]]])
  expect(flatOf__Text(model_Second.model_Documents.documents.find((document) => document.path === "retry.js")?.text ?? textOf(""))).toBe(`// by hand\n${text_Retry}`)
})

test("the working copy of a task still open kept as doctor opens, one of a task that's gone taken away", () => {
  expect(copies_Second).toEqual(["T-1"])
})

test("what doctor kept that it can't read set aside, never half of it believed, doctor starting afresh", () => {
  expect(tasks_Third).toEqual([])
  expect(names_Doctor.some((name) => name.startsWith("state.json.unread-"))).toBe(true)
})

test("what's saved is read back only whole and in this format: the core's state round trip the same but where pages' edits stand, which are a connection's; another format, or a part missing, nothing", () => {
  const model_Shell: _Model_Shell_ = { model_Tasks: { tasks: [] }, model_Documents: { documents: [] }, jobs: [], renames: [{ path: "a.md", path_To: "b.md" }], bases_Edit: new Map([["page:1", { version: "v", steps_Unseen: [] }]]) }
  const saved_Round = JSON.parse(JSON.stringify(savedOf__Model_Shell({ model_Shell })))
  expect(modelOf__Saved_Shell({ saved: saved_Round })).toEqual({ ...model_Shell, bases_Edit: new Map() })
  expect([
    modelOf__Saved_Shell({ saved: { ...saved_Round, format: 2 } }),
    modelOf__Saved_Shell({ saved: { ...saved_Round, jobs: undefined } }),
    modelOf__Saved_Shell({ saved: { ...saved_Round, model_Tasks: {} } }),
    modelOf__Saved_Shell({ saved: "state" }),
    modelOf__Saved_Shell({ saved: null })
  ]).toEqual([undefined, undefined, undefined, undefined, undefined])
})
