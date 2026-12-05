import {
  expect,
  test
} from "bun:test"
import fc from "fast-check"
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
  VERSION_BOXES,
  type _Change_
} from "../source/core/documents/index.ts"
import {
  _Shell_,
  LANDING_NONE,
  savedOf__Model_Shell,
  modelOf__Saved_Shell,
  FORMAT_SAVED__SHELL,
  comparedOf__Proposed,
  type _Model_Shell_,
  type _Command_Shell_
} from "../source/core/shell/index.ts"
import {
  filesOf__Project,
  openedOf__Program
} from "../source/program/index.ts"
import { onFile } from "./threads.ts"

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
const replaceOf = (line: number, from: number, to: number, next: string): Extract<_Change_, { kind: "REPLACE" }> => ({ boxed: { kind: "COMPARED" as const }, kind: "REPLACE", reading: "EDITED", within: [], kept: { kind: "COMPARED" as const }, range: { from: { line, offset: from }, to: { line, offset: to } }, next: textOf(next) })

const first = await openedNow()
await first.kept("retry.js")
const text_Retry = await Bun.file(join(dir_Demo, "retry.js")).text()
first.shell.handle({ kind: "DRAFT", request: { id: "r-1", notes: "Retry longer.", aim: { kind: "DOCUMENT", path: "retry.js", words: { kind: "ALL" } } }, isStarting: true, path: "retry.js" })
first.shell.handle({ kind: "TAKE", id_Job: "j-1", note: "starting" })
first.shell.handle({ kind: "HAND_BACK", id_Job: "j-1", landing: { proposals: [{ id: "j-1.1", path: "retry.js", effect: { kind: "CHANGE" }, title: "Wait longer", rationale: "", version: first.shell.documentOf("retry.js").version, changes: onFile([replaceOf(4, 17, 20, "250")]), ids_Request: ["r-1"] }], nothings: [], notes: [], frames: [] } })
const changes_Yours: [_Change_] = [replaceOf(3, 17, 18, "7")]
first.shell.handle({ kind: "EDIT", path: "retry.js", version: first.shell.documentOf("retry.js").version, id_After: "saved:1", transaction: { steps: [{ kind: "SOURCE", on: { kind: "DOCUMENT" as const }, source: "yours", changes: changes_Yours }] }, mode: { kind: "TASK", id_Task: "T-1", proposed_Before: [], proposed: [{ source: "yours", changes: changes_Yours }] } })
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
  expect([saved.format === FORMAT_SAVED__SHELL, saved.model_Tasks.tasks.map((task: { id: string }) => task.id), saved.jobs.map((job: { id: string }) => job.id)]).toEqual([true, ["T-1"], ["j-1", "j-2"]])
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

test("what's saved is read back only whole and in this format: the core's state round trip the same but where pages' edits stand, which are a connection's; another format, or a part missing or of the wrong kind, nothing, each issue at its place", () => {
  const model_Shell: _Model_Shell_ = { model_Tasks: { tasks: [] }, model_Documents: { documents: [] }, jobs: [], renames: [{ path: "a.md", path_To: "b.md" }], bases_Edit: new Map([["page:1", { version: "v", steps_Unseen: [] }]]), problems_Task: new Map() }
  const saved_Round = JSON.parse(JSON.stringify(savedOf__Model_Shell({ model_Shell })))
  expect(modelOf__Saved_Shell({ saved: saved_Round })).toEqual({ kind: "VALID", value: { ...model_Shell, bases_Edit: new Map(), problems_Task: new Map() } })
  expect([
    modelOf__Saved_Shell({ saved: { ...saved_Round, format: FORMAT_SAVED__SHELL - 1 } }),
    modelOf__Saved_Shell({ saved: { ...saved_Round, jobs: "none" } }),
    modelOf__Saved_Shell({ saved: { ...saved_Round, model_Tasks: {} } }),
    modelOf__Saved_Shell({ saved: { ...saved_Round, renames: [{ path: "a.md" }] } }),
    modelOf__Saved_Shell({ saved: "state" })
  ]).toEqual([
    { kind: "INVALID", issues: [`saved.format is ${FORMAT_SAVED__SHELL - 1}, and doctor reads ${FORMAT_SAVED__SHELL}`] },
    { kind: "INVALID", issues: ["saved.jobs isn't a list"] },
    { kind: "INVALID", issues: ["saved.model_Tasks.tasks is missing"] },
    { kind: "INVALID", issues: ["saved.renames[0].path_To is missing"] },
    { kind: "INVALID", issues: [`saved.format is missing, and doctor reads ${FORMAT_SAVED__SHELL}`] }
  ])
})

// a state as a session leaves one, made by the core's own commands: jobs
// offered, taken, done and stopped; questions answered, lapsed and open;
// proposals accepted and asked again; your changes with a move, and a
// conflict where the file was edited under them; tasks applied, cancelled
// and discarded, and one kept from a task that ended; a file renamed, a
// frame, a hand edit, words quoted
const richOf = () => {
  const textOf_Rich = (text: string) => ({ lines: parseTexts_Line(text), marks: [] })
  const at = Date.parse("2026-11-30T10:00:00.000Z")
  const shell = new _Shell_({ model_Shell: { model_Tasks: { tasks: [] }, model_Documents: { documents: [] }, jobs: [], renames: [], bases_Edit: new Map(), problems_Task: new Map() }, clock: () => at, observers: [{ changed: () => {}, effected: () => {} }] })
  const versionOf = (path: string) => shell.documentOf(path).version
  const yoursOf = (changes: [_Change_, ...Array<_Change_>]) => [{ source: "yours", changes }]
  const commands: Array<() => _Command_Shell_> = [
    () => ({ kind: "OPEN_DOCUMENT", ending: "LF", path: "retry.js", text: textOf_Rich("const ATTEMPTS = 5;\nconst DELAY_MS = 100;\n\nexport function retry() {}\n"), isPresent: true }),
    () => ({ kind: "OPEN_DOCUMENT", ending: "CRLF", path: "README.md", text: textOf_Rich("# retry\n\nRetries a call.\n"), isPresent: true }),
    () => ({ kind: "OPEN_DOCUMENT", ending: "CR", path: "notes.md", text: textOf_Rich("notes\n"), isPresent: true }),
    () => ({ kind: "DRAFT", request: { id: "r-1", notes: "Retry longer.", aim: { kind: "DOCUMENT", path: "retry.js", words: { kind: "ALL" } } }, isStarting: true, path: "retry.js" }),
    () => ({ kind: "OFFER", id_Job: "j-1", at }),
    () => ({ kind: "TAKE", id_Job: "j-1", note: "starting" }),
    () => ({ kind: "ASK", id_Job: "j-1", id_Question: "q-1", on: { kind: "REQUEST", id_Request: "r-1" }, text: "How long?" }),
    () => ({ kind: "ANSWER", id_Task: "T-1", id_Question: "q-1", text: "Twice." }),
    () => ({ kind: "ASK", id_Job: "j-1", id_Question: "q-2", on: { kind: "TASK" }, text: "The README too?" }),
    () => ({ kind: "HAND_BACK", id_Job: "j-1", landing: { proposals: [{ id: "j-1.1", path: "retry.js", effect: { kind: "CHANGE" }, title: "Wait longer", rationale: "Twice as long.", version: versionOf("retry.js"), changes: onFile([{ ...replaceOf(1, 17, 20, "200"), boxed: { kind: "READ" as const, boxes: [{ kind: "REPLACED" as const, from_Before: 0, to_Before: 3, from_After: 0, to_After: 3, unit: "0" }], version: VERSION_BOXES } }]), ids_Request: ["r-1"] }, { id: "j-1.2", path: "notes.md", effect: { kind: "RENAME", path_To: "docs/notes.md" }, title: "Move the notes", rationale: "", version: versionOf("notes.md"), changes: onFile([]), ids_Request: ["r-1"] }], nothings: [], notes: [{ id_Request: "r-1", note: "Doubled the delay." }], frames: [] } }),
    () => ({ kind: "EDIT", path: "retry.js", version: versionOf("retry.js"), id_After: "rich:1", transaction: { steps: [{ kind: "SOURCE", on: { kind: "DOCUMENT" as const }, source: "yours", changes: [replaceOf(0, 17, 18, "7"), { kind: "MOVE", range: { from: { line: 2, offset: 0 }, to: { line: 3, offset: 0 } }, at: { line: 0, offset: 0 } }] }] }, mode: { kind: "TASK", id_Task: "T-1", proposed_Before: [], proposed: yoursOf([replaceOf(0, 17, 18, "7"), { kind: "MOVE", range: { from: { line: 2, offset: 0 }, to: { line: 3, offset: 0 } }, at: { line: 0, offset: 0 } }]) } }),
    () => ({ kind: "EDIT", path: "retry.js", version: versionOf("retry.js"), id_After: "rich:2", transaction: { steps: [{ kind: "TEXT", id_Text: { kind: "DOCUMENT" }, range: { from: { line: 0, offset: 17 }, to: { line: 0, offset: 18 } }, next: textOf_Rich("9") }] }, mode: { kind: "MANUAL" } }),
    () => ({ kind: "EDIT", path: "README.md", version: versionOf("README.md"), id_After: "rich:3", transaction: { steps: [{ kind: "TEXT", id_Text: { kind: "DOCUMENT" }, range: { from: { line: 2, offset: 0 }, to: { line: 2, offset: 0 } }, next: textOf_Rich("It ") }] }, mode: { kind: "MANUAL" } }),
    () => {
      const task = shell.taskOf("T-1")
      const head = task?.kind === "OPEN" ? task.heads.find((head_Each) => head_Each.path === "retry.js") : undefined
      return { kind: "TASKS", command_Tasks: { kind: "READ_HEAD", id_Task: "T-1", path: "retry.js", proposed: comparedOf__Proposed({ proposed: head?.proposed ?? [] }) } }
    },
    () => ({ kind: "DECIDE", id_Task: "T-1", id_Proposal: "j-1.1", decision: "ACCEPTED" }),
    () => ({ kind: "RERUN", id_Task: "T-1", id_Proposal: "j-1.1", path: "retry.js" }),
    () => ({ kind: "FRAME", id_Task: "T-1", path: "retry.js", frames: [{ first: 0, last: 1 }], frames_Yours: [] }),
    () => ({ kind: "DRAFT", request: { id: "r-2", notes: "Name it better.", aim: { kind: "DOCUMENT", path: "retry.js", words: { kind: "QUOTED", pieces: [{ id_Text: { kind: "DOCUMENT" }, range: { from: { line: 0, offset: 6 }, to: { line: 0, offset: 14 } } }], text: "ATTEMPTS", side: "CURRENT" } } }, isStarting: true, path: "retry.js" }),
    () => ({ kind: "STOP", id_Task: "T-2", scope: { kind: "TASK" } }),
    () => ({ kind: "DRAFT", request: { id: "r-3", notes: "Drop it.", aim: { kind: "TASK", words: { kind: "ALL" } } }, isStarting: false, path: "README.md" }),
    () => ({ kind: "END", id_Task: "T-3", kind_End: "DISCARD" }),
    () => ({ kind: "EDIT", path: "README.md", version: versionOf("README.md"), id_After: "rich:4", transaction: { steps: [{ kind: "SOURCE", on: { kind: "DOCUMENT" as const }, source: "yours", changes: [replaceOf(0, 2, 7, "Retry")] }] }, mode: { kind: "TASK", id_Task: "T-3", proposed_Before: [], proposed: yoursOf([replaceOf(0, 2, 7, "Retry")]) } }),
    () => ({ kind: "END", id_Task: "T-4", kind_End: "APPLY" }),
    () => ({ kind: "DRAFT", request: { id: "r-5", notes: "Cancel me.", aim: { kind: "TASK", words: { kind: "ALL" } } }, isStarting: true, path: "README.md" }),
    () => ({ kind: "END", id_Task: "T-5", kind_End: "CANCEL" }),
    () => ({ kind: "DRAFT", request: { id: "r-6", notes: "Wait for me.", aim: { kind: "DOCUMENT", path: "README.md", words: { kind: "ALL" } } }, isStarting: true, path: "README.md" }),
    () => ({ kind: "OFFER", id_Job: "j-5", at }),
    () => ({ kind: "DRAFT", request: { id: "r-7", notes: "Work on me.", aim: { kind: "DOCUMENT", path: "README.md", words: { kind: "ALL" } } }, isStarting: true, path: "README.md" }),
    () => ({ kind: "TAKE", id_Job: "j-6", note: "reading" }),
    () => ({ kind: "ASK", id_Job: "j-6", id_Question: "q-1", on: { kind: "TASK" }, text: "All of it?" }),
    () => ({ kind: "DRAFT", request: { id: "r-8", notes: "Nothing to do.", aim: { kind: "DOCUMENT", path: "README.md", words: { kind: "ALL" } } }, isStarting: true, path: "README.md" }),
    () => ({ kind: "TAKE", id_Job: "j-7", note: "" }),
    () => ({ kind: "HAND_BACK", id_Job: "j-7", landing: { proposals: [], nothings: [{ id_Request: "r-8", note: "It says so already." }], notes: [], frames: [] } }),
    () => ({ kind: "MOVE_FILE", ending: "CR", path: "notes.md", path_To: "notes/index.md", text: textOf_Rich("notes\n") })
  ]
  const results = commands.map((commandOf) => shell.handle(commandOf()))
  return { shell, results }
}
const rich = richOf()
const text_Rich = JSON.stringify(savedOf__Model_Shell({ model_Shell: rich.shell.model_Shell }))
const kindsIn = (value: unknown, key_Parent: string): Array<string> => Array.isArray(value)
  ? value.flatMap((item) => kindsIn(item, key_Parent))
  : typeof value === "object" && value !== null
    ? Object.entries(value).flatMap(([key, item]) => [...key === "kind" && typeof item === "string" ? [`${key_Parent}:${item}`] : [], ...kindsIn(item, key)])
    : []

test("a state as a session leaves one, made by the core's own commands, every kind of task, job, question, proposal, change and conflict among them, read back the very same, each record checked whole", () => {
  expect(rich.results.filter((result) => result.kind !== "DONE")).toEqual([{ kind: "KEPT", id_Task_Ended: "T-3", id_Task: "T-4" }])
  expect(new Set(kindsIn(JSON.parse(text_Rich), ""))).toEqual(new Set([
    "tasks:OPEN", "tasks:RESOLVED", "from:ASKED", "from:KEPT", "from:YOURS", "from:OUTSIDE", "from:APPLIED", "seen:NONE", "seen:TAKEN", "decision:OPEN", "decision:ACCEPTED", "dismissal:NONE", "aim:DOCUMENT", "aim:TASK", "aim:PROPOSAL", "words:ALL", "words:QUOTED", "id_Text:DOCUMENT",
    "status:STAGED", "status:WITH_AGENT", "status:ADDRESSED", "answer:PROPOSALS", "answer:NOTHING", "turns:NOTE", "on:REQUEST", "on:TASK", "on:DOCUMENT", "state:OPEN", "state:ANSWERED", "state:LAPSED",
    "effect:CHANGE", "effect:RENAME", "round:NONE", "round:ASKED", "start:UNSTARTED", "start:STARTED", "changes:REPLACE", "changes:MOVE", "over:RANGE", "frames:PROPOSED",
    "steps:TEXT", "scope:REQUESTS", "scope:PROPOSALS", "state:QUEUED", "state:BEING_WORKED_ON", "state:DONE", "state:CANCELLED", "offer:NONE", "offer:OFFERED", "change:REPLACE", "kept:COMPARED", "kept:RECORDED", "boxed:READ", "boxes:REPLACED", "boxed:COMPARED"
  ]))
  expect(new Set(rich.shell.model_Shell.model_Documents.documents.map((document) => document.ending))).toEqual(new Set(["LF", "CRLF", "CR"]))
  expect(modelOf__Saved_Shell({ saved: JSON.parse(text_Rich) })).toEqual({ kind: "VALID", value: { ...rich.shell.model_Shell, bases_Edit: new Map(), problems_Task: new Map() } })
})

// every place in what's saved, by its path, and how to reach it
const placesOf = (value: unknown, path: string, keys: Array<string | number>): Array<{ path: string, keys: Array<string | number>, value: unknown }> => [
  { path, keys, value },
  ...Array.isArray(value)
    ? value.flatMap((item, index) => placesOf(item, `${path}[${index}]`, [...keys, index]))
    : typeof value === "object" && value !== null
      ? Object.entries(value).flatMap(([key, item]) => placesOf(item, `${path}.${key}`, [...keys, key]))
      : []
]
const damagedOf = (saved: unknown, keys: Array<string | number>, damage: (parent: Record<string | number, unknown>, key: string | number) => void) => {
  const copy = JSON.parse(JSON.stringify(saved))
  const parent = keys.slice(0, -1).reduce((value, key) => value[key], copy)
  damage(parent, keys.at(-1) ?? "")
  return copy
}
// a field what was saved before lacks, read back as it was then: a
// replacement's reading, what's within a replacement, what it keeps of the
// words it replaces, what's boxed in it and by which version of the rule, and
// the text a step or a text's id is on, a question's own `on` not among them
const isUnsaved = (saved: unknown, keys: Array<string | number>) => {
  const key = keys.at(-1)
  const parent = keys.slice(0, -1).reduce<unknown>((value, key_Each) => (value as Record<string | number, unknown>)[key_Each], saved) as Record<string, unknown>
  return key === "reading" || key === "within" || key === "kept" || key === "boxed" || (key === "version" && parent["kind"] === "READ" && "boxes" in parent) || (key === "on" && (((parent["kind"] === "CHANGE" || parent["kind"] === "SOURCE") && "source" in parent) || ("index" in parent && "over" in parent)))
}

test("whatever's damaged in what's saved, a field missing, one of the wrong type, one it doesn't know, a line broken, it's refused, never read, the issue named at its place; but for what was saved before lacks, a replacement's reading, read as edited, what's within a replacement, read as nothing, what's boxed in it, read as unread, and the text a step or a text's id is on, read as the document", () => {
  const saved = JSON.parse(text_Rich)
  const places = placesOf(saved, "saved", []).filter((place) => place.keys.length > 0 && !place.path.includes(".data"))
  const isAt = (issue: string, path: string) => issue === path || [" ", ".", "[", ":"].some((after) => issue.startsWith(`${path}${after}`))
  fc.assert(
    fc.property(
      fc.nat({ max: places.length - 1 }),
      fc.constantFrom("MISSING", "RETYPED", "UNKNOWN", "BROKEN"),
      (index, kind_Damage) => {
        const place = places[index]
        if (place === undefined) return true
        const isField = typeof place.keys.at(-1) === "string"
        const isRecord = typeof place.value === "object" && place.value !== null && !Array.isArray(place.value)
        const isLine = typeof place.value === "string" && /\.lines\[\d+\]$/.test(place.path)
        if (kind_Damage === "MISSING" && !isField) return true
        if (kind_Damage === "MISSING" && isUnsaved(saved, place.keys)) return true
        if (kind_Damage === "UNKNOWN" && !isRecord) return true
        if (kind_Damage === "BROKEN" && !isLine) return true
        const damaged = damagedOf(saved, place.keys, (parent, key) => {
          if (kind_Damage === "MISSING") delete parent[key]
          if (kind_Damage === "RETYPED") parent[key] = typeof place.value === "string" ? 42 : "damaged"
          if (kind_Damage === "UNKNOWN") parent[key] = { ...(place.value as object), damaged: true }
          if (kind_Damage === "BROKEN") parent[key] = `${place.value}\nbroken`
        })
        const checked = modelOf__Saved_Shell({ saved: damaged })
        return checked.kind === "INVALID" && checked.issues.some((issue) => isAt(issue, place.path))
      }
    ),
    { numRuns: 2000 }
  )
})

test("what doctor saved before a replacement said how it reads, read back, each replacement read as edited, as every one was drawn then; one saying how it reads read as it says; one saying something else refused at its place", () => {
  const saved = JSON.parse(text_Rich)
  const keys$_Reading = placesOf(saved, "saved", []).filter((place) => place.keys.at(-1) === "reading" && typeof place.value === "string").map((place) => place.keys)
  const unread = keys$_Reading.reduce((damaged, keys) => damagedOf(damaged, keys, (parent, key) => { delete parent[key] }), saved)
  const rewritten = keys$_Reading.reduce((damaged, keys) => damagedOf(damaged, keys, (parent, key) => { parent[key] = "REWRITTEN" }), saved)
  const readingsOf = (checked: ReturnType<typeof modelOf__Saved_Shell>) => checked.kind === "VALID" ? checked.value.model_Tasks.tasks.flatMap((task) => task.kind === "OPEN" ? task.heads.flatMap((head) => head.proposed.flatMap((changes_Source) => changes_Source.changes.flatMap((change) => change.kind === "REPLACE" ? [change.reading] : []))) : []) : ["INVALID"]
  const keys_First = keys$_Reading[0] ?? []
  const checked_Wrong = modelOf__Saved_Shell({ saved: damagedOf(saved, keys_First, (parent, key) => { parent[key] = "SKIMMED" }) })
  expect(keys$_Reading.length).toBeGreaterThan(0)
  expect([...new Set(readingsOf(modelOf__Saved_Shell({ saved: unread })))]).toEqual(["EDITED"])
  expect([...new Set(readingsOf(modelOf__Saved_Shell({ saved: rewritten })))]).toEqual(["REWRITTEN"])
  expect(checked_Wrong.kind === "INVALID" && checked_Wrong.issues.some((issue) => issue.includes("reading isn't one of EDITED, REWRITTEN"))).toBe(true)
})

test("what doctor saved while each proposal kept a reading of its own, read whole after it landed, read back with that reading set aside, the same as what's saved now, each change's boxes on the change itself", () => {
  const saved = JSON.parse(text_Rich)
  const places_Proposal = placesOf(saved, "saved", []).filter((place) => place.keys.at(-2) === "proposals" && typeof place.value === "object")
  const older = places_Proposal.reduce((damaged, place) => damagedOf(damaged, place.keys, (parent, key) => { parent[key] = { ...(parent[key] as object), reading: { kind: "UNREAD" } } }), saved)
  expect(places_Proposal.length).toBeGreaterThan(0)
  expect(modelOf__Saved_Shell({ saved: older })).toEqual(modelOf__Saved_Shell({ saved }))
})

test("what doctor saved before a change could be stated on another's text, read back: every replacement with nothing within it, the same as what's saved now", () => {
  const saved = JSON.parse(text_Rich)
  const keys$_Unthreaded = placesOf(saved, "saved", []).filter((place) => place.keys.at(-1) !== "reading" && place.keys.at(-1) !== "kept" && place.keys.at(-1) !== "boxed" && place.keys.at(-1) !== "version" && isUnsaved(saved, place.keys)).map((place) => place.keys)
  const unthreaded = keys$_Unthreaded.toReversed().reduce((damaged, keys) => damagedOf(damaged, keys, (parent, key) => { delete parent[key] }), saved)
  const checked = modelOf__Saved_Shell({ saved })
  const checked_Unthreaded = modelOf__Saved_Shell({ saved: unthreaded })
  expect(keys$_Unthreaded.some((keys) => keys.at(-1) === "within")).toBe(true)
  expect(checked.kind).toBe("VALID")
  expect(checked_Unthreaded).toEqual(checked)
})

test("what doctor saved before a replacement said what's boxed in it and how, read back: each unread, to be read once it's loaded; one read read as read, its boxes as saved, made by this version of the rule; one made by another unread, to be made again; one boxed wrong refused at its place", () => {
  const saved = JSON.parse(text_Rich)
  const keys$_Boxed = placesOf(saved, "saved", []).filter((place) => place.keys.at(-1) === "boxed").map((place) => place.keys)
  const unboxed = keys$_Boxed.toReversed().reduce((damaged, keys) => damagedOf(damaged, keys, (parent, key) => { delete parent[key] }), saved)
  const boxedsOf = (checked: ReturnType<typeof modelOf__Saved_Shell>) => checked.kind === "VALID" ? checked.value.model_Tasks.tasks.flatMap((task) => task.kind === "OPEN" ? task.heads.flatMap((head) => head.proposed.flatMap((changes_Source) => changes_Source.changes.flatMap((change) => change.kind === "REPLACE" ? [change.boxed.kind] : []))) : []) : []
  const keys_Read = keys$_Boxed.find((keys) => (keys.reduce<unknown>((value, key) => (value as Record<string | number, unknown>)[key], saved) as { kind: string }).kind === "READ") ?? []
  const checked_Wrong = modelOf__Saved_Shell({ saved: damagedOf(saved, keys_Read, (parent, key) => { parent[key] = { kind: "READ", boxes: [{ kind: "SWAPPED", from_Before: 0, to_Before: 1, from_After: 0, to_After: 1, unit: "0" }], version: VERSION_BOXES } }) })
  expect(keys$_Boxed.length).toBeGreaterThan(0)
  expect([...new Set(boxedsOf(modelOf__Saved_Shell({ saved: unboxed })))]).toEqual(["UNREAD"])
  expect([...new Set(boxedsOf(modelOf__Saved_Shell({ saved })))].toSorted()).toEqual(["COMPARED", "READ"])
  const outdated = damagedOf(saved, keys_Read, (parent, key) => { parent[key] = { ...(parent[key] as object), version: VERSION_BOXES - 1 } })
  expect([...new Set(boxedsOf(modelOf__Saved_Shell({ saved: outdated })))].toSorted()).toEqual(["COMPARED", "UNREAD"])
  expect(checked_Wrong.kind === "INVALID" ? checked_Wrong.issues.some((issue) => issue.startsWith(`saved.${keys_Read.join(".").replace(/\.(\d+)/g, "[$1]")}`)) : checked_Wrong.kind).toBe(true)
})

test("what doctor saved before a replacement recorded which of its words are the words it replaces, read back: each worked out by comparing them, as every one was then; one recorded read as recorded; one recorded wrong refused at its place", () => {
  const saved = JSON.parse(text_Rich)
  const keys$_Kept = placesOf(saved, "saved", []).filter((place) => place.keys.at(-1) === "kept").map((place) => place.keys)
  const unrecorded = keys$_Kept.toReversed().reduce((damaged, keys) => damagedOf(damaged, keys, (parent, key) => { delete parent[key] }), saved)
  const keptsOf = (checked: ReturnType<typeof modelOf__Saved_Shell>) => checked.kind === "VALID" ? checked.value.model_Tasks.tasks.flatMap((task) => task.kind === "OPEN" ? task.heads.flatMap((head) => head.proposed.flatMap((changes_Source) => changes_Source.changes.flatMap((change) => change.kind === "REPLACE" ? [change.kept.kind] : []))) : []) : []
  const keys_Recorded = keys$_Kept.find((keys) => (keys.reduce<unknown>((value, key) => (value as Record<string | number, unknown>)[key], saved) as { kind: string }).kind === "RECORDED") ?? []
  const checked_Wrong = modelOf__Saved_Shell({ saved: damagedOf(saved, keys_Recorded, (parent, key) => { parent[key] = { kind: "RECORDED", stretches: [{ from: -1, to: 0, at: 0 }] } }) })
  expect(keys$_Kept.length).toBeGreaterThan(0)
  expect([...new Set(keptsOf(modelOf__Saved_Shell({ saved: unrecorded })))]).toEqual(["COMPARED"])
  expect([...new Set(keptsOf(modelOf__Saved_Shell({ saved })))].toSorted()).toEqual(["COMPARED", "RECORDED"])
  expect(checked_Wrong.kind === "INVALID" && checked_Wrong.issues.some((issue) => issue.includes(".kept.stretches[0].from"))).toBe(true)
})

test("what holds across what's saved, checked too, each at its place: two tasks of one id, a job of a task that isn't there, an open task's changes on a file doctor doesn't keep, or past the end of the file they're stated against, a range ending before it starts, a mark outside its text", () => {
  const saved = JSON.parse(text_Rich)
  const index_Open = saved.model_Tasks.tasks.findIndex((task: { kind: string, heads: Array<unknown> }) => task.kind === "OPEN" && task.heads.length > 0)
  const issuesOf = (keys: Array<string | number>, damage: (parent: Record<string | number, unknown>, key: string | number) => void) => {
    const checked = modelOf__Saved_Shell({ saved: damagedOf(saved, keys, damage) })
    return checked.kind === "INVALID" ? checked.issues : []
  }
  const path_Head = `saved.model_Tasks.tasks[${index_Open}].heads[0]`
  expect(issuesOf(["model_Tasks", "tasks", 1, "id"], (parent, key) => { parent[key] = saved.model_Tasks.tasks[0].id })).toEqual([`saved.model_Tasks.tasks[1].id is ${saved.model_Tasks.tasks[0].id}, as another's is`, "saved.jobs[2].id_Task names no task, T-2"])
  expect(issuesOf(["jobs", 0, "id_Task"], (parent, key) => { parent[key] = "T-99" })).toEqual(["saved.jobs[0].id_Task names no task, T-99"])
  expect(issuesOf(["model_Tasks", "tasks", index_Open, "heads", 0, "path"], (parent, key) => { parent[key] = "gone.md" })).toEqual([`${path_Head}.path names no file doctor keeps, gone.md`])
  expect(issuesOf(["model_Tasks", "tasks", index_Open, "heads", 0, "proposed", 0, "changes", 0, "range", "to"], (parent, key) => { parent[key] = { line: 40, offset: 0 } })).toContain(`${path_Head}.proposed[0].changes[0].range isn't inside the text it's stated against`)
  expect(issuesOf(["model_Tasks", "tasks", index_Open, "heads", 0, "proposed", 0, "changes", 0, "range", "from"], (parent, key) => { parent[key] = { line: 3, offset: 0 } })).toEqual([`${path_Head}.proposed[0].changes[0].range ends before it starts`])
  expect(issuesOf(["model_Documents", "documents", 0, "text", "marks"], (parent, key) => { parent[key] = [{ range: { from: { line: 0, offset: 0 }, to: { line: 99, offset: 0 } }, data: {} }] })).toEqual([expect.stringMatching(/^saved\.model_Documents\.documents\[0\]\.text: mark at .* isn't inside its text/)])
})

test("whatever a session does, in any order, the state doctor would save after each command passes the check it'd be read back by: random runs of every kind of command, tasks made, started, stopped, answered, decided, applied, ended and deleted, jobs taken and handed back, files edited by hand and read from disk", () => {
  const textOf_Run = (text: string) => ({ lines: parseTexts_Line(text), marks: [] })
  const commandsOf = (shell: _Shell_, count: { request: number }): Array<(task: number, job: number, flag: boolean) => _Command_Shell_> => [
    (_task, _job, flag) => ({ kind: "DRAFT", request: { id: `r-${count.request += 1}`, notes: "Do it.", aim: { kind: "DOCUMENT", path: flag ? "retry.js" : "README.md", words: { kind: "ALL" } } }, isStarting: flag, path: flag ? "retry.js" : "README.md" }),
    (task, _job, flag) => ({ kind: "REQUEST", id_Task: `T-${task}`, request: { id: `r-${count.request += 1}`, notes: "And this.", aim: { kind: "TASK", words: { kind: "ALL" } } }, isStarting: flag, path: "retry.js" }),
    (task) => ({ kind: "START", id_Task: `T-${task}`, scope: { kind: "TASK" }, path: "retry.js" }),
    (task) => ({ kind: "STOP", id_Task: `T-${task}`, scope: { kind: "TASK" } }),
    (_task, job) => ({ kind: "TAKE", id_Job: `j-${job}`, note: "" }),
    (_task, job) => ({ kind: "CHECK_IN", id_Job: `j-${job}`, note: "going" }),
    (_task, job, flag) => ({ kind: "HAND_BACK", id_Job: `j-${job}`, landing: flag ? { proposals: [{ id: `j-${job}.1`, path: "retry.js", effect: { kind: "CHANGE" }, title: "Tidy", rationale: "", version: shell.documentOf("retry.js").version, changes: onFile([{ boxed: { kind: "COMPARED" as const }, kind: "REPLACE", reading: "EDITED", within: [], kept: { kind: "COMPARED" as const }, range: { from: { line: 0, offset: 0 }, to: { line: 0, offset: 5 } }, next: textOf_Run("let") }]), ids_Request: shell.jobOf(`j-${job}`)?.requests.map((request) => request.id) ?? [] }], nothings: [], notes: [], frames: [] } : LANDING_NONE }),
    (task, job) => ({ kind: "ASK", id_Job: `j-${job}`, id_Question: `q-${task}`, on: { kind: "TASK" }, text: "Sure?" }),
    (task) => ({ kind: "ANSWER", id_Task: `T-${task}`, id_Question: `q-${task}`, text: "Yes." }),
    (task, job, flag) => ({ kind: "DECIDE", id_Task: `T-${task}`, id_Proposal: `j-${job}.1`, decision: flag ? "ACCEPTED" : "REJECTED" }),
    (task, job) => ({ kind: "DISMISS_PROPOSAL", id_Task: `T-${task}`, id_Proposal: `j-${job}.1` }),
    (task, job) => ({ kind: "RERUN", id_Task: `T-${task}`, id_Proposal: `j-${job}.1`, path: "retry.js" }),
    (task, job) => ({ kind: "END", id_Task: `T-${task}`, kind_End: (["APPLY", "CANCEL", "DISCARD"] as const)[job % 3] ?? "APPLY" }),
    (task) => ({ kind: "TASKS", command_Tasks: { kind: "COLLECT", ids_Task: [`T-${task}`] } }),
    (_task, job) => ({ kind: "EDIT", path: "retry.js", version: shell.documentOf("retry.js").version, id_After: `run:${job}`, transaction: { steps: [{ kind: "TEXT", id_Text: { kind: "DOCUMENT" }, range: { from: { line: 1, offset: 0 }, to: { line: 1, offset: 0 } }, next: textOf_Run(`// ${job} `) }] }, mode: { kind: "MANUAL" } }),
    (task) => {
      const changes: [_Change_] = [{ boxed: { kind: "COMPARED" as const }, kind: "REPLACE", reading: "EDITED", within: [], kept: { kind: "COMPARED" as const }, range: { from: { line: 0, offset: 6 }, to: { line: 0, offset: 7 } }, next: textOf_Run(`N${task}`) }]
      const head = shell.taskOf(`T-${task}`)?.heads.find((head_Each) => head_Each.path === "retry.js")
      return { kind: "EDIT", path: "retry.js", version: shell.documentOf("retry.js").version, id_After: `run:yours:${task}`, transaction: { steps: [{ kind: "SOURCE", on: { kind: "DOCUMENT" as const }, source: "yours", changes }] }, mode: { kind: "TASK", id_Task: `T-${task}`, proposed_Before: head?.proposed ?? [], proposed: [...(head?.proposed ?? []).filter((changes_Source) => changes_Source.source !== "yours"), { source: "yours", changes }] } }
    },
    (_task, job) => ({ kind: "READ_FILE", ending: (["LF", "CRLF", "CR"] as const)[job % 3] ?? "LF", path: "retry.js", text: textOf_Run(`const n = ${job};\nconst m = 2;\n// read\n`) }),
    (task) => ({ kind: "FRAME", id_Task: `T-${task}`, path: "retry.js", frames: [{ first: 0, last: 1 }], frames_Yours: [] })
  ]
  fc.assert(
    fc.property(
      fc.array(fc.tuple(fc.nat({ max: 17 }), fc.integer({ min: 1, max: 2 }), fc.integer({ min: 1, max: 4 }), fc.boolean()), { minLength: 1, maxLength: 60 }),
      (steps) => {
        const shell = new _Shell_({ model_Shell: { model_Tasks: { tasks: [] }, model_Documents: { documents: [] }, jobs: [], renames: [], bases_Edit: new Map(), problems_Task: new Map() }, clock: () => Date.parse("2026-11-30T10:00:00.000Z"), observers: [{ changed: () => {}, effected: () => {} }] })
        shell.handle({ kind: "OPEN_DOCUMENT", ending: "LF", path: "retry.js", text: textOf_Run("const n = 1;\nconst m = 2;\n"), isPresent: true })
        shell.handle({ kind: "OPEN_DOCUMENT", ending: "LF", path: "README.md", text: textOf_Run("# retry\n"), isPresent: true })
        const commands = commandsOf(shell, { request: 0 })
        for (const [index, task, job, flag] of steps) {
          shell.handle(commands[index]?.(task, job, flag) ?? { kind: "STOP", id_Task: "T-1", scope: { kind: "TASK" } })
          const checked = modelOf__Saved_Shell({ saved: JSON.parse(JSON.stringify(savedOf__Model_Shell({ model_Shell: shell.model_Shell }))) })
          if (checked.kind === "INVALID") throw new Error(checked.issues.join("\n"))
        }
        return true
      }
    ),
    {
      numRuns: 600,
      examples: [[[[0, 1, 1, true], [12, 1, 1, false], [13, 1, 1, false]]]]
    }
  )
})

test("a task with two heads on one file, or two requests, questions or proposals of one id, refused, each issue at its place, as the core finds each by its file or its id, where a saved task with a head doubled had been read back and ending the task threw", () => {
  const saved = JSON.parse(JSON.stringify(savedOf__Model_Shell({ model_Shell: rich.shell.model_Shell })))
  const index = saved.model_Tasks.tasks.findIndex((task: { heads: Array<unknown>, requests: Array<unknown>, proposals: Array<unknown>, questions: Array<unknown> }) => task.heads.length > 0 && task.requests.length > 0 && task.proposals.length > 0 && task.questions.length > 0)
  const doubled = (field: string) => {
    const copy = JSON.parse(JSON.stringify(saved))
    copy.model_Tasks.tasks[index][field].push(copy.model_Tasks.tasks[index][field][0])
    const checked = modelOf__Saved_Shell({ saved: copy })
    return checked.kind === "INVALID" ? checked.issues : checked.kind
  }
  const count = (field: string) => saved.model_Tasks.tasks[index][field].length
  expect([index >= 0, doubled("heads"), doubled("requests"), doubled("questions"), doubled("proposals")]).toEqual([
    true,
    [`saved.model_Tasks.tasks[${index}].heads[${count("heads")}].path is ${saved.model_Tasks.tasks[index].heads[0].path}, as another's is`],
    [`saved.model_Tasks.tasks[${index}].requests[${count("requests")}].id is ${saved.model_Tasks.tasks[index].requests[0].id}, as another's is`],
    [`saved.model_Tasks.tasks[${index}].questions[${count("questions")}].id is ${saved.model_Tasks.tasks[index].questions[0].id}, as another's is`],
    [`saved.model_Tasks.tasks[${index}].proposals[${count("proposals")}].id is ${saved.model_Tasks.tasks[index].proposals[0].id}, as another's is`]
  ])
})

test("a version the core carries something from that its file never was, or no longer keeps the edits from, refused at its place, an open task's head's, a job's, where a saved head stated against no version the file had was read back and ending the task threw", () => {
  const saved = JSON.parse(JSON.stringify(savedOf__Model_Shell({ model_Shell: rich.shell.model_Shell })))
  const index_Task = saved.model_Tasks.tasks.findIndex((task: { kind: string, heads: Array<unknown> }) => task.kind === "OPEN" && task.heads.length > 0)
  const index_Job = saved.jobs.findIndex((job: { state: { kind: string } }) => job.state.kind === "QUEUED" || job.state.kind === "BEING_WORKED_ON")
  const issuesWith = (change: (copy: { model_Tasks: { tasks: Array<{ heads: Array<{ version: string, path: string }> }> }, jobs: Array<{ version: string, path: string }> }) => void) => {
    const copy = JSON.parse(JSON.stringify(saved))
    change(copy)
    const checked = modelOf__Saved_Shell({ saved: copy })
    return checked.kind === "INVALID" ? checked.issues : checked.kind
  }
  const head = saved.model_Tasks.tasks[index_Task]?.heads[0]
  const job = saved.jobs[index_Job]
  expect([
    index_Task >= 0 && index_Job >= 0,
    issuesWith((copy) => {
      const head_Copy = copy.model_Tasks.tasks[index_Task]?.heads[0]
      if (head_Copy !== undefined) head_Copy.version = "never"
    }),
    issuesWith((copy) => {
      const job_Copy = copy.jobs[index_Job]
      if (job_Copy !== undefined) job_Copy.version = "never"
    })
  ]).toEqual([
    true,
    [`saved.model_Tasks.tasks[${index_Task}].heads[0].version is never, which ${head.path} as doctor keeps it never was, or was too long ago to carry from`],
    [`saved.jobs[${index_Job}].version is never, which ${job.path} as doctor keeps it never was, or was too long ago to carry from`]
  ])
})
