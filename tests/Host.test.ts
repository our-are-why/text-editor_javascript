import { expect, test, setSystemTime } from "bun:test"
import fc from "fast-check"
import { parseTexts_Line, flatOf__Text, textWith__Sources, type _Change_, type _Changes_Source_, type _Transaction_Model_ } from "../source/core/documents/index.ts"
import { _Shell_, type _Command_Shell_ } from "../source/core/shell/index.ts"
import { _Host_ } from "../source/ui/host/index.ts"
import {
  statusHostOf__Request,
  atsNextOf__Standings,
  MS_QUIET__JOB,
  MS_LIFE__TOAST
} from "../source/ui/host/Projection_Host.ts"
import type { _Update_Host_, _Target_Switch_, _Way_Request_ } from "../source/ui/editor/index.ts"
import type { _Update_Board_ } from "../source/ui/board/index.ts"
import { onFile } from "./threads.ts"

// the editor's host over a real core: what it tells the editor and the
// board of a request with the agent, waiting while its job's queued and
// running once an agent takes it, worked out from the core's jobs; and
// whether an agent's listening, as its page is told; and the file it shows
// gone, deleted, nothing proposing it, the editor taken back to the file
// it showed before

// a host's request ids, counted, the same each run, where a page makes them at random
const idsCounted = () => {
  let count = 0
  return () => {
    count += 1
    return `r-${count}`
  }
}

test("a request with the agent is waiting while its job's queued, no agent on it, and running once one takes it: in the editor's task, the task's state, its standing and the board's; with no job at all, as a playground's seed, running, as before; and whether an agent's listening, as the host's told", () => {
  let host: _Host_ | undefined
  const files = ["README.md"]
  const shell = new _Shell_({
    model_Shell: { model_Tasks: { tasks: [] }, model_Documents: { documents: [] }, jobs: [], renames: [], bases_Edit: new Map(), problems_Task: new Map() },
    clock: () => Date.now(),
    observers: [{ changed: (state_Shell) => host?.heard({ at: Date.now(), state_Shell, files, count_Edit: 0, mailbox: { waits: 0, called: 0, waits_Job: [] } }), effected: () => {} }]
  })
  shell.handle({ kind: "OPEN_DOCUMENT", ending: "LF", path: "README.md", text: { lines: parseTexts_Line("# retry\n"), marks: [] }, isPresent: true })
  const shown: Array<_Update_Host_> = []
  const boarded: Array<_Update_Board_> = []
  host = new _Host_({
    at: Date.now(),
    name_Document: "README.md",
    target_Mode: { kind: "MANUAL" },
    files,
    attributes: new Map(),
    state_Shell: shell.state(),
    idOf__Request_New: idsCounted(),
    observers: [{ sent: (command_Shell) => shell.handle(command_Shell), opening: () => {}, gone: () => {}, shown: (update_Host) => shown.push(update_Host), boarded: (update_Board) => boarded.push(update_Board) }],
    mailbox: { waits: 0, called: 0, waits_Job: [] }
  })
  host.showing()
  const seenOf = () => {
    const update_Host = shown.at(-1)
    const task = update_Host?.mode.kind === "TASK" ? update_Host.mode.task : undefined
    const task_Board = boarded.at(-1)?.tasks[0]
    return {
      state: task?.state,
      statuses: task?.requests.map((request) => request.status),
      counts_Here: task?.documents[0]?.counts_Requests,
      standing: update_Host?.tasks.map((standing_Task) => [standing_Task.state, standing_Task.count_Waiting, standing_Task.count_Running]),
      board: [task_Board?.state, task_Board?.count_Waiting, task_Board?.count_Running],
      isListening_Agent: update_Host?.isListening_Agent
    }
  }
  host.asked({ kind: "REQUEST", aim: { kind: "DOCUMENT", reference: null }, notes: "Say what it retries.", way: "START" })
  const seen_Queued = seenOf()
  shell.handle({ kind: "TAKE", id_Job: "j-1", note: "starting" })
  const seen_Taken = seenOf()
  host.mailboxed({ waits: 1, called: Date.now(), waits_Job: [] })
  const seen_Listening = seenOf()
  const task = shell.taskOf("T-1")
  const request = task?.requests[0]
  expect(seen_Queued).toEqual({
    state: "WAITING",
    statuses: ["WAITING"],
    counts_Here: { STAGED: 0, WAITING: 1, RUNNING: 0, QUESTION: 0, QUIET: 0 },
    standing: [["WAITING", 1, 0]],
    board: ["WAITING", 1, 0],
    isListening_Agent: false
  })
  expect(seen_Taken).toEqual({
    state: "WORKING",
    statuses: ["RUNNING"],
    counts_Here: { STAGED: 0, WAITING: 0, RUNNING: 1, QUESTION: 0, QUIET: 0 },
    standing: [["WORKING", 0, 1]],
    board: ["WORKING", 0, 1],
    isListening_Agent: false
  })
  expect(seen_Listening.isListening_Agent).toBe(true)
  expect(task === undefined || request === undefined ? undefined : statusHostOf__Request({ at: Date.now(), task, request, jobs: [], waits_Job: [] })).toBe("RUNNING")
})

test("a request whose job's being worked on, its latest turn the agent's question, is a question, answerable, awaited only while its agent waits on the answer; answered through the editor, the answer the core's, yours, and the request running again", () => {
  let host: _Host_ | undefined
  const files = ["README.md"]
  const shell = new _Shell_({
    model_Shell: { model_Tasks: { tasks: [] }, model_Documents: { documents: [] }, jobs: [], renames: [], bases_Edit: new Map(), problems_Task: new Map() },
    clock: () => Date.now(),
    observers: [{ changed: (state_Shell) => host?.heard({ at: Date.now(), state_Shell, files, count_Edit: 0, mailbox: { waits: 0, called: 0, waits_Job: [] } }), effected: () => {} }]
  })
  shell.handle({ kind: "OPEN_DOCUMENT", ending: "LF", path: "README.md", text: { lines: parseTexts_Line("# retry\n"), marks: [] }, isPresent: true })
  const shown: Array<_Update_Host_> = []
  host = new _Host_({
    at: Date.now(),
    name_Document: "README.md",
    target_Mode: { kind: "MANUAL" },
    files,
    attributes: new Map(),
    state_Shell: shell.state(),
    idOf__Request_New: idsCounted(),
    observers: [{ sent: (command_Shell) => shell.handle(command_Shell), opening: () => {}, gone: () => {}, shown: (update_Host) => shown.push(update_Host), boarded: () => {} }],
    mailbox: { waits: 0, called: 0, waits_Job: [] }
  })
  host.showing()
  const seenOf = () => {
    const update_Host = shown.at(-1)
    const request = update_Host?.mode.kind === "TASK" ? update_Host.mode.task.requests[0] : undefined
    return [request?.status, request?.isAwaited, request?.turns.map((turn) => [turn.kind, turn.text])]
  }
  host.asked({ kind: "REQUEST", aim: { kind: "DOCUMENT", reference: null }, notes: "Keep every error.", way: "START" })
  const id_Request = shell.taskOf("T-1")?.requests[0]?.id ?? ""
  shell.handle({ kind: "TAKE", id_Job: "j-1", note: "starting" })
  shell.handle({ kind: "ASK", id_Job: "j-1", id_Question: "q-1", on: { kind: "REQUEST", id_Request }, text: "Every one, or one of each kind?" })
  const seen_Asked = seenOf()
  shell.handle({ kind: "HEAR", id_Job: "j-1" })
  host.mailboxed({ waits: 0, called: 0, waits_Job: ["j-1"] })
  const seen_Awaited = seenOf()
  host.mailboxed({ waits: 0, called: 0, waits_Job: [] })
  shell.handle({ kind: "HEAR", id_Job: "j-1" })
  host.asked({ kind: "ANSWER", source: null, id: id_Request, text: "Every one." })
  const seen_Answered = seenOf()
  expect(seen_Asked).toEqual(["QUESTION", false, [["QUESTION", "Every one, or one of each kind?"]]])
  expect(seen_Awaited).toEqual(["QUESTION", true, [["QUESTION", "Every one, or one of each kind?"]]])
  expect(seen_Answered).toEqual(["RUNNING", false, [["QUESTION", "Every one, or one of each kind?"], ["ANSWER", "Every one."]]])
  expect(shell.taskOf("T-1")?.questions.map((question) => [question.asked.by, question.state.kind === "ANSWERED" ? question.state.stamp.by : question.state.kind])).toEqual([["AGENT", "HUMAN"]])
})

test("a command the core declines comes back declined, with why, changing nothing: an answer to a question answered, lapsed or not there, a start with nothing staged, applying with work at the agent, a stop on a task not there; the host saying it as the footer's notice till you dismiss it or send the next command", () => {
  let host: _Host_ | undefined
  const files = ["README.md"]
  const shell = new _Shell_({
    model_Shell: { model_Tasks: { tasks: [] }, model_Documents: { documents: [] }, jobs: [], renames: [], bases_Edit: new Map(), problems_Task: new Map() },
    clock: () => Date.now(),
    observers: [{ changed: (state_Shell) => host?.heard({ at: Date.now(), state_Shell, files, count_Edit: 0, mailbox: { waits: 0, called: 0, waits_Job: [] } }), effected: () => {} }]
  })
  shell.handle({ kind: "OPEN_DOCUMENT", ending: "LF", path: "README.md", text: { lines: parseTexts_Line("# retry\n"), marks: [] }, isPresent: true })
  const shown: Array<_Update_Host_> = []
  host = new _Host_({
    at: Date.now(),
    name_Document: "README.md",
    target_Mode: { kind: "MANUAL" },
    files,
    attributes: new Map(),
    state_Shell: shell.state(),
    idOf__Request_New: idsCounted(),
    observers: [{ sent: (command_Shell) => shell.handle(command_Shell), opening: () => {}, gone: () => {}, shown: (update_Host) => shown.push(update_Host), boarded: () => {} }],
    mailbox: { waits: 0, called: 0, waits_Job: [] }
  })
  host.showing()
  const noticeOf = () => shown.at(-1)?.notice
  host.asked({ kind: "REQUEST", aim: { kind: "DOCUMENT", reference: null }, notes: "Keep every error.", way: "START" })
  const id_Request = shell.taskOf("T-1")?.requests[0]?.id ?? ""
  shell.handle({ kind: "TAKE", id_Job: "j-1", note: "starting" })
  shell.handle({ kind: "ASK", id_Job: "j-1", id_Question: "q-1", on: { kind: "REQUEST", id_Request }, text: "Every one?" })
  const answered = shell.handle({ kind: "ANSWER", id_Task: "T-1", id_Question: "q-1", text: "Every one." })
  shell.handle({ kind: "ASK", id_Job: "j-1", id_Question: "q-2", on: { kind: "TASK" }, text: "The changelog too?" })
  const model_Before = shell.model_Shell.model_Tasks
  const declined = [
    shell.handle({ kind: "ANSWER", id_Task: "T-1", id_Question: "q-1", text: "Again." }),
    shell.handle({ kind: "ANSWER", id_Task: "T-1", id_Question: "q-9", text: "Hm." }),
    shell.handle({ kind: "ANSWER", id_Task: "T-1", id_Question: "q-2", text: " " }),
    shell.handle({ kind: "START", id_Task: "T-1", scope: { kind: "TASK" }, path: "README.md" }),
    shell.handle({ kind: "END", id_Task: "T-1", kind_End: "APPLY" }),
    shell.handle({ kind: "STOP", id_Task: "T-9", scope: { kind: "TASK" } })
  ]
  const isUnchanged = shell.model_Shell.model_Tasks === model_Before
  shell.handle({ kind: "STOP", id_Task: "T-1", scope: { kind: "TASK" } })
  const lapsed = shell.handle({ kind: "ANSWER", id_Task: "T-1", id_Question: "q-2", text: "Late." })
  const notice_Before = noticeOf()
  host.resulted({ kind: "DECLINED", reasons: ["it's been answered already"] })
  const notice_Declined = noticeOf()
  host.asked({ kind: "DISMISS_NOTICE" })
  const notice_Dismissed = noticeOf()
  host.resulted({ kind: "DECLINED", reasons: ["nothing's staged there to start"] })
  host.asked({ kind: "REQUEST", aim: { kind: "TASK", reference: null }, notes: "Say so in the README.", way: "ADD" })
  const notice_Next = noticeOf()
  expect(answered).toEqual({ kind: "DONE" })
  expect(declined).toEqual([
    { kind: "DECLINED", reasons: ["it's been answered already"] },
    { kind: "DECLINED", reasons: ["there's no question q-9"] },
    { kind: "DECLINED", reasons: ["your answer's empty"] },
    { kind: "DECLINED", reasons: ["nothing's staged there to start"] },
    { kind: "DECLINED", reasons: ["it can't be applied while anything in it's with the agent or in conflict"] },
    { kind: "DECLINED", reasons: ["there's no task T-9"] }
  ])
  expect(isUnchanged).toBe(true)
  expect(lapsed).toEqual({ kind: "DECLINED", reasons: ["its job ended before it was answered, so nothing's waiting on it now"] })
  expect([notice_Before, notice_Declined, notice_Dismissed, notice_Next]).toEqual([{ kind: "NONE" }, { kind: "SAID", text: "Not done: it's been answered already." }, { kind: "NONE" }, { kind: "NONE" }])
})

test("the rest of a page's commands declined too, each with why, changing nothing, what a declined command did before it found it couldn't undone whole, as dismissing a proposal dismissed already: a request's words edited, removed or dismissed in a state that can't take it, a request or proposal not there, nothing resolved to delete, nothing waiting to accept, no conflict to settle, a frame on a task or file not there, an edit to a file gone; words edited to what they are already done, not declined", () => {
  const textOf = (text_Each: string) => ({ lines: parseTexts_Line(text_Each), marks: [] })
  const shell = new _Shell_({
    model_Shell: { model_Tasks: { tasks: [] }, model_Documents: { documents: [] }, jobs: [], renames: [], bases_Edit: new Map(), problems_Task: new Map() },
    clock: () => Date.now(),
    observers: []
  })
  shell.handle({ kind: "OPEN_DOCUMENT", ending: "LF", path: "README.md", text: textOf("# retry\n"), isPresent: true })
  shell.handle({ kind: "DRAFT", request: { id: "r-1", notes: "Keep every error.", aim: { kind: "DOCUMENT", path: "README.md", words: { kind: "ALL" } } }, isStarting: true, path: "README.md" })
  shell.handle({ kind: "REQUEST", id_Task: "T-1", request: { id: "r-2", notes: "Say so in the README.", aim: { kind: "DOCUMENT", path: "README.md", words: { kind: "ALL" } } }, isStarting: false, path: "README.md" })
  shell.handle({ kind: "TAKE", id_Job: "j-1", note: "starting" })
  shell.handle({ kind: "HAND_BACK", id_Job: "j-1", landing: { proposals: [{ id: "j-1.1", path: "README.md", effect: { kind: "CHANGE" }, title: "Say it", rationale: "", version: shell.documentOf("README.md").version, changes: onFile([{ boxed: { kind: "COMPARED" as const }, kind: "REPLACE", reading: "EDITED", within: [], kept: { kind: "COMPARED" as const }, range: { from: { line: 0, offset: 0 }, to: { line: 0, offset: 7 } }, next: textOf("# retry, every error") }]), ids_Request: ["r-1"] }], nothings: [], notes: [], frames: [] } })
  const model_Before = shell.model_Shell.model_Tasks
  const results = [
    shell.handle({ kind: "TASKS", command_Tasks: { kind: "EDIT", id_Task: "T-1", id_Request: "r-1", notes: "Keep them all." } }),
    shell.handle({ kind: "TASKS", command_Tasks: { kind: "EDIT", id_Task: "T-1", id_Request: "r-2", notes: "Say so in the README." } }),
    shell.handle({ kind: "TASKS", command_Tasks: { kind: "REMOVE", id_Task: "T-1", id_Request: "r-1" } }),
    shell.handle({ kind: "TASKS", command_Tasks: { kind: "DISMISS", id_Task: "T-1", id_Request: "r-2" } }),
    shell.handle({ kind: "TASKS", command_Tasks: { kind: "DISMISS", id_Task: "T-1", id_Request: "r-9" } }),
    shell.handle({ kind: "TASKS", command_Tasks: { kind: "COLLECT", ids_Task: ["T-1"] } }),
    shell.handle({ kind: "DISMISS_PROPOSAL", id_Task: "T-1", id_Proposal: "j-9.1" }),
    shell.handle({ kind: "RERUN", id_Task: "T-1", id_Proposal: "j-9.1", path: "README.md" }),
    shell.handle({ kind: "ACCEPT", id_Task: "T-1", paths: ["NOTES.md"] }),
    shell.handle({ kind: "SETTLE", id_Task: "T-1", path: "README.md", source: "j-1.1", way: "KEEP" }),
    shell.handle({ kind: "FRAME", id_Task: "T-9", path: "gone.md", frames: [], frames_Yours: [] }),
    shell.handle({ kind: "EDIT", path: "gone.md", version: "v-1", id_After: "test:gone", transaction: { steps: [{ kind: "TEXT", id_Text: { kind: "DOCUMENT" }, range: { from: { line: 0, offset: 0 }, to: { line: 0, offset: 0 } }, next: textOf("x") }] }, mode: { kind: "MANUAL" } })
  ]
  const isUnchanged = shell.model_Shell.model_Tasks === model_Before
  const dismissed = shell.handle({ kind: "DISMISS_PROPOSAL", id_Task: "T-1", id_Proposal: "j-1.1" })
  const model_Dismissed = shell.model_Shell.model_Tasks
  const dismissed_Again = shell.handle({ kind: "DISMISS_PROPOSAL", id_Task: "T-1", id_Proposal: "j-1.1" })
  const isUndone = shell.model_Shell.model_Tasks === model_Dismissed
  shell.handle({ kind: "END", id_Task: "T-1", kind_End: "CANCEL" })
  const framed_Ended = shell.handle({ kind: "FRAME", id_Task: "T-1", path: "README.md", frames: [], frames_Yours: [] })
  const deleted = shell.handle({ kind: "TASKS", command_Tasks: { kind: "COLLECT", ids_Task: ["T-1"] } })
  const deleted_Again = shell.handle({ kind: "TASKS", command_Tasks: { kind: "COLLECT", ids_Task: ["T-1"] } })
  expect(results).toEqual([
    { kind: "DECLINED", reasons: ["it's been addressed, so its words stay as they were sent"] },
    { kind: "DONE" },
    { kind: "DECLINED", reasons: ["it's been addressed; dismiss it once you're done with it"] },
    { kind: "DECLINED", reasons: ["it hasn't been sent yet; remove it instead"] },
    { kind: "DECLINED", reasons: ["there's no request r-9"] },
    { kind: "DECLINED", reasons: ["there's no resolved task there to delete"] },
    { kind: "DECLINED", reasons: ["there's no proposal j-9.1"] },
    { kind: "DECLINED", reasons: ["there's no proposal j-9.1"] },
    { kind: "DECLINED", reasons: ["there's nothing waiting on you there to accept"] },
    { kind: "DECLINED", reasons: ["j-1.1 has no conflict left in README.md to settle"] },
    { kind: "DECLINED", reasons: ["there's no task T-9", "there's no file gone.md"] },
    { kind: "DECLINED", reasons: ["there's no file gone.md"] }
  ])
  expect(isUnchanged).toBe(true)
  expect(isUndone).toBe(true)
  expect([dismissed, dismissed_Again, framed_Ended, deleted, deleted_Again]).toEqual([
    { kind: "DONE" },
    { kind: "DECLINED", reasons: ["it's dismissed already"] },
    { kind: "DECLINED", reasons: ["task T-1 has ended"] },
    { kind: "DONE" },
    { kind: "DECLINED", reasons: ["there's no resolved task there to delete"] }
  ])
})

// a page's edits held back as a slow socket would, then delivered, so a
// race between a page typing in a task and another page ending it runs the
// same way every time
const racedIn = (id_Task: string) => {
  const textOf = (text_Each: string) => ({ lines: parseTexts_Line(text_Each), marks: [] })
  let host: _Host_ | undefined
  let count_Delivered = 0
  const outbox: Array<_Command_Shell_> = []
  const shell = new _Shell_({
    model_Shell: { model_Tasks: { tasks: [] }, model_Documents: { documents: [] }, jobs: [], renames: [], bases_Edit: new Map(), problems_Task: new Map() },
    clock: () => Date.now(),
    observers: [{ changed: (state_Shell) => host?.heard({ at: Date.now(), state_Shell, files: ["retry.js"], count_Edit: count_Delivered, mailbox: { waits: 0, called: 0, waits_Job: [] } }), effected: () => {} }]
  })
  shell.handle({ kind: "OPEN_DOCUMENT", ending: "LF", path: "retry.js", text: textOf("let n = 1\n"), isPresent: true })
  shell.handle({ kind: "DRAFT", request: { id: "r-1", notes: "Retry more.", aim: { kind: "DOCUMENT", path: "retry.js", words: { kind: "ALL" } } }, isStarting: false, path: "retry.js" })
  const host_Typing = new _Host_({
    at: Date.now(),
    name_Document: "retry.js",
    target_Mode: { kind: "TASK", id: id_Task },
    files: ["retry.js"],
    attributes: new Map(),
    state_Shell: shell.state(),
    idOf__Request_New: idsCounted(),
    observers: [{ sent: (command_Shell) => outbox.push(command_Shell), opening: () => {}, gone: () => {}, shown: () => {}, boarded: () => {} }],
    mailbox: { waits: 0, called: 0, waits_Job: [] }
  })
  host = host_Typing
  host_Typing.showing()
  let proposed_Page: Array<_Changes_Source_> = []
  const typed = (next: string) => {
    const change = { boxed: { kind: "COMPARED" as const }, kind: "REPLACE" as const, reading: "EDITED" as const, within: [], kept: { kind: "COMPARED" as const }, range: { from: { line: 0, offset: 8 }, to: { line: 0, offset: 9 } }, next: textOf(next) }
    const transaction = { steps: [{ kind: "SOURCE" as const, on: { kind: "DOCUMENT" as const }, source: "yours", changes: [change] }] } satisfies _Transaction_Model_
    const proposed_After: Array<_Changes_Source_> = [{ source: "yours", changes: [change] }]
    host_Typing.edited({ request_Edit: { kind: "UNDO" }, transaction, transaction_Inverse: transaction, model_Before: { document: textOf("let n = 1\n"), proposed: proposed_Page }, model_After: { document: textOf("let n = 1\n"), proposed: proposed_After }, sources_Changed: ["yours"], isChanged_Document: false })
    proposed_Page = proposed_After
  }
  const delivered = () => outbox.splice(0).map((command_Shell) => {
    count_Delivered += 1
    const result_Shell = shell.handle(command_Shell)
    host_Typing.resulted(result_Shell)
    return result_Shell
  })
  const yoursOf = (id_Task_Each: string) => {
    const task = shell.taskOf(id_Task_Each)
    return task?.heads.map((head) => [head.path, head.proposed.map((changes_Source) => [changes_Source.source, changes_Source.changes.map((change) => change.kind === "REPLACE" ? flatOf__Text(change.next) : change.kind)]), head.stale.map((stale) => stale.source)])
  }
  return { shell, host: host_Typing, typed, delivered, yoursOf, fileOf: () => flatOf__Text(shell.documentOf("retry.js").text) }
}

test("what you type in a task that another page ends before it arrives is kept in a task of its own, made from it, never dropped: what you typed after, before your page knew, goes to the same task, the file untouched; your page follows it there and says so", () => {
  const raced = racedIn("T-1")
  raced.typed("5")
  raced.typed("50")
  const ended = raced.shell.handle({ kind: "END", id_Task: "T-1", kind_End: "DISCARD" })
  const results = raced.delivered()
  const update = raced.host.showing()?.update_Host
  expect(ended).toEqual({ kind: "DONE" })
  expect(results).toEqual([
    { kind: "KEPT", id_Task_Ended: "T-1", id_Task: "T-2" },
    { kind: "KEPT", id_Task_Ended: "T-1", id_Task: "T-2" }
  ])
  expect(raced.shell.model_Shell.model_Tasks.tasks.map((task) => [task.id, task.kind, task.name, task.from])).toEqual([
    ["T-1", "RESOLVED", "Retry more.", { kind: "ASKED" }],
    ["T-2", "OPEN", "Kept from T-1: Retry more.", { kind: "KEPT", id_Task: "T-1" }]
  ])
  expect(raced.yoursOf("T-2")).toEqual([["retry.js", [["yours", ["50"]]], []]])
  expect(raced.fileOf()).toBe("let n = 1\n")
  expect(raced.host.target_Mode).toEqual({ kind: "TASK", id: "T-2" })
  expect(update?.notice).toEqual({ kind: "SAID", text: "T-1 ended before your last change to it arrived, so your changes are kept as T-2: apply or discard them there." })
  expect(update?.model_TextEditor.proposed.map((changes_Source) => changes_Source.source)).toEqual(["yours"])
})

test("what you type in a task another page applies before it arrives is kept, merged onto the file as applied as text is: what you'd typed onto your own change, now in the file, lands on it with no conflict, and applied, the file's as you typed it", () => {
  const raced = racedIn("T-1")
  raced.typed("5")
  const typed_First = raced.delivered()
  raced.typed("50")
  const applied = raced.shell.handle({ kind: "END", id_Task: "T-1", kind_End: "APPLY" })
  const file_Applied = raced.fileOf()
  const results = raced.delivered()
  const yours_Kept = raced.yoursOf("T-2")
  const applied_Kept = raced.shell.handle({ kind: "END", id_Task: "T-2", kind_End: "APPLY" })
  expect([typed_First, applied, results]).toEqual([[{ kind: "DONE" }], { kind: "DONE" }, [{ kind: "KEPT", id_Task_Ended: "T-1", id_Task: "T-2" }]])
  expect(file_Applied).toBe("let n = 5\n")
  expect(yours_Kept).toEqual([["retry.js", [["yours", ["50"]]], []]])
  expect(applied_Kept).toEqual({ kind: "DONE" })
  expect(raced.fileOf()).toBe("let n = 50\n")
})

test("what you type in a task that's gone, ended and deleted, before it arrives can't be told from the agent's, so it's declined, with why, nothing changed", () => {
  const raced = racedIn("T-1")
  raced.typed("5")
  raced.shell.handle({ kind: "END", id_Task: "T-1", kind_End: "DISCARD" })
  raced.shell.handle({ kind: "TASKS", command_Tasks: { kind: "COLLECT", ids_Task: ["T-1"] } })
  const model_Before = raced.shell.model_Shell.model_Tasks
  const results = raced.delivered()
  expect(results).toEqual([{ kind: "DECLINED", reasons: ["there's no task T-1, so what you typed in it can't be kept"] }])
  expect(raced.shell.model_Shell.model_Tasks).toBe(model_Before)
  expect(raced.host.showing()?.update_Host.notice).toEqual({ kind: "SAID", text: "Not done: there's no task T-1, so what you typed in it can't be kept." })
})

test("an agent waiting on its job keeps it from going quiet however long it waits, the job's own open wait saying so; its wait closed, the job's heard of then, and quiet five minutes after", () => {
  let host: _Host_ | undefined
  const files = ["README.md"]
  const shell = new _Shell_({
    model_Shell: { model_Tasks: { tasks: [] }, model_Documents: { documents: [] }, jobs: [], renames: [], bases_Edit: new Map(), problems_Task: new Map() },
    clock: () => Date.now(),
    observers: [{ changed: (state_Shell) => host?.heard({ at: Date.now(), state_Shell, files, count_Edit: 0, mailbox: { waits: 0, called: 0, waits_Job: [] } }), effected: () => {} }]
  })
  shell.handle({ kind: "OPEN_DOCUMENT", ending: "LF", path: "README.md", text: { lines: parseTexts_Line("# retry\n"), marks: [] }, isPresent: true })
  const shown: Array<_Update_Host_> = []
  host = new _Host_({
    at: Date.now(),
    name_Document: "README.md",
    target_Mode: { kind: "MANUAL" },
    files,
    attributes: new Map(),
    state_Shell: shell.state(),
    idOf__Request_New: idsCounted(),
    observers: [{ sent: (command_Shell) => shell.handle(command_Shell), opening: () => {}, gone: () => {}, shown: (update_Host) => shown.push(update_Host), boarded: () => {} }],
    mailbox: { waits: 0, called: 0, waits_Job: [] }
  })
  host.showing()
  const statusAt = (ms: number, waits_Job: Array<string>) => {
    host?.heard({ at: Date.now() + ms, state_Shell: shell.state(), files, count_Edit: 0, mailbox: { waits: 0, called: 0, waits_Job } })
    const update_Host = shown.at(-1)
    return update_Host?.mode.kind === "TASK" ? update_Host.mode.task.requests[0]?.status : undefined
  }
  host.asked({ kind: "REQUEST", aim: { kind: "DOCUMENT", reference: null }, notes: "Keep every error.", way: "START" })
  shell.handle({ kind: "TAKE", id_Job: "j-1", note: "starting" })
  shell.handle({ kind: "HEAR", id_Job: "j-1" })
  const status_Waiting = statusAt(60 * 60_000, ["j-1"])
  shell.handle({ kind: "HEAR", id_Job: "j-1" })
  expect([status_Waiting, statusAt(4 * 60_000, []), statusAt(6 * 60_000, [])]).toEqual(["RUNNING", "RUNNING", "QUIET"])
})

test("a question waiting counted as needing you: its task your turn while nothing else of it's at work, its questions counted, a level's too, agents waiting on you counted while they wait; a job queued behind it in its task said to be behind a question; answered, the task working again, nothing behind a question", () => {
  let host: _Host_ | undefined
  const files = ["README.md"]
  const shell = new _Shell_({
    model_Shell: { model_Tasks: { tasks: [] }, model_Documents: { documents: [] }, jobs: [], renames: [], bases_Edit: new Map(), problems_Task: new Map() },
    clock: () => Date.now(),
    observers: [{ changed: (state_Shell) => host?.heard({ at: Date.now(), state_Shell, files, count_Edit: 0, mailbox: { waits: 0, called: 0, waits_Job: [] } }), effected: () => {} }]
  })
  shell.handle({ kind: "OPEN_DOCUMENT", ending: "LF", path: "README.md", text: { lines: parseTexts_Line("# retry\n"), marks: [] }, isPresent: true })
  const shown: Array<_Update_Host_> = []
  host = new _Host_({
    at: Date.now(),
    name_Document: "README.md",
    target_Mode: { kind: "MANUAL" },
    files,
    attributes: new Map(),
    state_Shell: shell.state(),
    idOf__Request_New: idsCounted(),
    observers: [{ sent: (command_Shell) => shell.handle(command_Shell), opening: () => {}, gone: () => {}, shown: (update_Host) => shown.push(update_Host), boarded: () => {} }],
    mailbox: { waits: 0, called: 0, waits_Job: [] }
  })
  host.showing()
  const seenOf = () => {
    const update_Host = shown.at(-1)
    const task = update_Host?.mode.kind === "TASK" ? update_Host.mode.task : undefined
    const standing = update_Host?.tasks.find((standing_Task) => standing_Task.id === "T-1")
    return {
      state: task?.state,
      requests: task?.requests.map((request) => [request.status, request.isBehind_Question]),
      standing: [standing?.state, standing?.count_Questions, standing?.count_Running, standing?.count_Waiting, standing?.count_Awaited]
    }
  }
  host.asked({ kind: "REQUEST", aim: { kind: "DOCUMENT", reference: null }, notes: "Keep every error.", way: "START" })
  shell.handle({ kind: "TAKE", id_Job: "j-1", note: "starting" })
  host.asked({ kind: "REQUEST", aim: { kind: "TASK", reference: null }, notes: "Say so in the README.", way: "START" })
  const id_Request = shell.taskOf("T-1")?.requests[0]?.id ?? ""
  shell.handle({ kind: "ASK", id_Job: "j-1", id_Question: "q-1", on: { kind: "REQUEST", id_Request }, text: "Every one, or one of each kind?" })
  shell.handle({ kind: "ASK", id_Job: "j-1", id_Question: "q-2", on: { kind: "TASK" }, text: "Is the changelog this task's?" })
  shell.handle({ kind: "HEAR", id_Job: "j-1" })
  host.mailboxed({ waits: 0, called: 0, waits_Job: ["j-1"] })
  const seen_Asked = seenOf()
  host.mailboxed({ waits: 0, called: 0, waits_Job: [] })
  shell.handle({ kind: "HEAR", id_Job: "j-1" })
  host.asked({ kind: "ANSWER", source: null, id: id_Request, text: "Every one." })
  host.asked({ kind: "ANSWER_LEVEL", id: "q-2", text: "No." })
  const seen_Answered = seenOf()
  expect(seen_Asked).toEqual({ state: "YOUR_TURN", requests: [["QUESTION", false], ["WAITING", true]], standing: ["YOUR_TURN", 2, 0, 1, 1] })
  expect(seen_Answered).toEqual({ state: "WORKING", requests: [["RUNNING", false], ["WAITING", false]], standing: ["WORKING", 0, 1, 1, 0] })
})

test("a question stays open while its agent's gone quiet, answerable and counted as needing you, the agent's quiet minutes said beside it, nothing changed by the clock; its job stopped, it lapses, said unanswered, no longer counted", () => {
  let host: _Host_ | undefined
  const files = ["README.md"]
  const shell = new _Shell_({
    model_Shell: { model_Tasks: { tasks: [] }, model_Documents: { documents: [] }, jobs: [], renames: [], bases_Edit: new Map(), problems_Task: new Map() },
    clock: () => Date.now(),
    observers: [{ changed: (state_Shell) => host?.heard({ at: Date.now(), state_Shell, files, count_Edit: 0, mailbox: { waits: 0, called: 0, waits_Job: [] } }), effected: () => {} }]
  })
  shell.handle({ kind: "OPEN_DOCUMENT", ending: "LF", path: "README.md", text: { lines: parseTexts_Line("# retry\n"), marks: [] }, isPresent: true })
  const shown: Array<_Update_Host_> = []
  host = new _Host_({
    at: Date.now(),
    name_Document: "README.md",
    target_Mode: { kind: "MANUAL" },
    files,
    attributes: new Map(),
    state_Shell: shell.state(),
    idOf__Request_New: idsCounted(),
    observers: [{ sent: (command_Shell) => shell.handle(command_Shell), opening: () => {}, gone: () => {}, shown: (update_Host) => shown.push(update_Host), boarded: () => {} }],
    mailbox: { waits: 0, called: 0, waits_Job: [] }
  })
  host.showing()
  const seenOf = () => {
    const update_Host = shown.at(-1)
    const task = update_Host?.mode.kind === "TASK" ? update_Host.mode.task : undefined
    const standing = update_Host?.tasks.find((standing_Task) => standing_Task.id === "T-1")
    return [task?.requests.map((request) => [request.status, request.minutes_Quiet, request.turns.map((turn) => turn.kind)]), task?.questions.map((question) => [question.status, question.minutes_Quiet]), standing?.state, standing?.count_Questions, standing?.count_Quiet]
  }
  host.asked({ kind: "REQUEST", aim: { kind: "DOCUMENT", reference: null }, notes: "Keep every error.", way: "START" })
  shell.handle({ kind: "TAKE", id_Job: "j-1", note: "starting" })
  const id_Request = shell.taskOf("T-1")?.requests[0]?.id ?? ""
  shell.handle({ kind: "ASK", id_Job: "j-1", id_Question: "q-1", on: { kind: "REQUEST", id_Request }, text: "Every one, or one of each kind?" })
  shell.handle({ kind: "ASK", id_Job: "j-1", id_Question: "q-2", on: { kind: "TASK" }, text: "Is the changelog this task's?" })
  const seen_Asked = seenOf()
  host.heard({ at: Date.now() + 6 * 60_000, state_Shell: shell.state(), files, count_Edit: 0, mailbox: { waits: 0, called: 0, waits_Job: [] } })
  const seen_Gone = seenOf()
  shell.handle({ kind: "STOP", id_Task: "T-1", scope: { kind: "TASK" } })
  const seen_Stopped = seenOf()
  expect(seen_Asked).toEqual([[["QUESTION", 0, ["QUESTION"]]], [["QUESTION", 0]], "YOUR_TURN", 2, 0])
  expect(seen_Gone).toEqual([[["QUESTION", 6, ["QUESTION"]]], [["QUESTION", 6]], "YOUR_TURN", 2, 0])
  expect(seen_Stopped).toEqual([[["STAGED", 0, ["UNANSWERED"]]], [["UNANSWERED", 0]], "YOUR_TURN", 0, 0])
})

test("a level's questions, the task's and the file's, each a question of its own the editor's given with its level, a proposal's on its proposal: a question while its job's being worked on, awaited while its agent waits on it; answered through the editor, the answer yours; one whose job's stopped without an answer, unanswered", () => {
  let host: _Host_ | undefined
  const files = ["README.md"]
  const shell = new _Shell_({
    model_Shell: { model_Tasks: { tasks: [] }, model_Documents: { documents: [] }, jobs: [], renames: [], bases_Edit: new Map(), problems_Task: new Map() },
    clock: () => Date.now(),
    observers: [{ changed: (state_Shell) => host?.heard({ at: Date.now(), state_Shell, files, count_Edit: 0, mailbox: { waits: 0, called: 0, waits_Job: [] } }), effected: () => {} }]
  })
  shell.handle({ kind: "OPEN_DOCUMENT", ending: "LF", path: "README.md", text: { lines: parseTexts_Line("# retry\n"), marks: [] }, isPresent: true })
  const shown: Array<_Update_Host_> = []
  host = new _Host_({
    at: Date.now(),
    name_Document: "README.md",
    target_Mode: { kind: "MANUAL" },
    files,
    attributes: new Map(),
    state_Shell: shell.state(),
    idOf__Request_New: idsCounted(),
    observers: [{ sent: (command_Shell) => shell.handle(command_Shell), opening: () => {}, gone: () => {}, shown: (update_Host) => shown.push(update_Host), boarded: () => {} }],
    mailbox: { waits: 0, called: 0, waits_Job: [] }
  })
  host.showing()
  const threadsOf = () => {
    const update_Host = shown.at(-1)
    return update_Host?.mode.kind === "TASK" ? update_Host.mode.task.questions.map((question) => [question.id, question.level, question.text, question.status, question.isAwaited, question.turns.map((turn) => [turn.kind, turn.text])]) : []
  }
  host.asked({ kind: "REQUEST", aim: { kind: "DOCUMENT", reference: null }, notes: "Keep every error.", way: "START" })
  shell.handle({ kind: "TAKE", id_Job: "j-1", note: "starting" })
  shell.handle({ kind: "ASK", id_Job: "j-1", id_Question: "q-1", on: { kind: "DOCUMENT", path: "README.md" }, text: "Its opening too?" })
  shell.handle({ kind: "ASK", id_Job: "j-1", id_Question: "q-2", on: { kind: "TASK" }, text: "Is the changelog this task's?" })
  const seen_Asked = threadsOf()
  shell.handle({ kind: "HEAR", id_Job: "j-1" })
  host.mailboxed({ waits: 0, called: 0, waits_Job: ["j-1"] })
  const seen_Awaited = threadsOf()
  host.mailboxed({ waits: 0, called: 0, waits_Job: [] })
  shell.handle({ kind: "HEAR", id_Job: "j-1" })
  host.asked({ kind: "ANSWER_LEVEL", id: "q-1", text: "Its first line." })
  const seen_Answered = threadsOf()
  shell.handle({ kind: "STOP", id_Task: "T-1", scope: { kind: "TASK" } })
  const seen_Handed = threadsOf()
  expect(seen_Asked).toEqual([["q-1", "DOCUMENT", "Its opening too?", "QUESTION", false, []], ["q-2", "TASK", "Is the changelog this task's?", "QUESTION", false, []]])
  expect(seen_Awaited.map((question) => question[4])).toEqual([true, true])
  expect(seen_Answered[0]).toEqual(["q-1", "DOCUMENT", "Its opening too?", "ANSWERED", false, [["ANSWER", "Its first line."]]])
  expect(seen_Handed.map((question) => question[3])).toEqual(["ANSWERED", "UNANSWERED"])
})

test("a job being worked on that nothing's heard of for five minutes is quiet, its requests saying how many minutes, the task Quiet; checked in on, it's running again; time's the program's, as its page is told it, whatever the page's own clock says; ticked with nothing changed, nothing's shown", () => {
  let host: _Host_ | undefined
  const files = ["README.md"]
  const shell = new _Shell_({
    model_Shell: { model_Tasks: { tasks: [] }, model_Documents: { documents: [] }, jobs: [], renames: [], bases_Edit: new Map(), problems_Task: new Map() },
    clock: () => Date.now(),
    observers: [{ changed: (state_Shell) => host?.heard({ state_Shell, files, at: Date.now(), count_Edit: 0, mailbox: { waits: 0, called: 0, waits_Job: [] } }), effected: () => {} }]
  })
  shell.handle({ kind: "OPEN_DOCUMENT", ending: "LF", path: "README.md", text: { lines: parseTexts_Line("# retry\n"), marks: [] }, isPresent: true })
  const shown: Array<_Update_Host_> = []
  host = new _Host_({ name_Document: "README.md", target_Mode: { kind: "MANUAL" }, files, at: Date.now(), attributes: new Map(), state_Shell: shell.state(), idOf__Request_New: idsCounted(), observers: [{ sent: (command_Shell) => shell.handle(command_Shell), opening: () => {}, gone: () => {}, shown: (update_Host) => shown.push(update_Host), boarded: () => {} }], mailbox: { waits: 0, called: 0, waits_Job: [] } })
  host.showing()
  host.asked({ kind: "REQUEST", aim: { kind: "DOCUMENT", reference: null }, notes: "Say what it retries.", way: "START" })
  shell.handle({ kind: "TAKE", id_Job: "j-1", note: "starting" })
  const seenOf = () => {
    const update_Host = shown.at(-1)
    const task = update_Host?.mode.kind === "TASK" ? update_Host.mode.task : undefined
    return [task?.state, task?.requests.map((request) => `${request.status} ${request.minutes_Quiet}`), update_Host?.tasks.map((standing_Task) => [standing_Task.count_Running, standing_Task.count_Quiet])]
  }
  const seen_Taken = seenOf()
  host.heard({ state_Shell: shell.state(), files, at: Date.now() + 4 * 60_000, count_Edit: 0, mailbox: { waits: 0, called: 0, waits_Job: [] } })
  const seen_Four = seenOf()
  host.heard({ state_Shell: shell.state(), files, at: Date.now() + 6 * 60_000 + 500, count_Edit: 0, mailbox: { waits: 0, called: 0, waits_Job: [] } })
  const seen_Six = seenOf()
  const count_Before = shown.length
  host.ticked()
  const count_Ticked = shown.length
  shell.handle({ kind: "CHECK_IN", id_Job: "j-1", note: "still at it" })
  const seen_Heard = seenOf()
  expect(seen_Taken).toEqual(["WORKING", ["RUNNING 0"], [[1, 0]]])
  expect(seen_Four).toEqual(["WORKING", ["RUNNING 0"], [[1, 0]]])
  expect(seen_Six).toEqual(["QUIET", ["QUIET 6"], [[0, 1]]])
  expect(count_Ticked).toBe(count_Before)
  expect(seen_Heard).toEqual(["WORKING", ["RUNNING 0"], [[1, 0]]])
})

test("a job being worked on shown quiet the moment five minutes pass since it was heard of, by the host's own timer, nothing ticking it", async () => {
  let host: _Host_ | undefined
  const files = ["README.md"]
  const atOf_Program = () => Date.now() + MS_QUIET__JOB - 100
  const {
    promise: quiet,
    resolve: quieted
  } = Promise.withResolvers<void>()
  const shell = new _Shell_({
    model_Shell: {
      model_Tasks: {
        tasks: []
      },
      model_Documents: {
        documents: []
      },
      jobs: [],
      renames: [],
      bases_Edit: new Map(),
      problems_Task: new Map()
    },
    clock: () => Date.now(),
    observers: [
      {
        changed: (state_Shell) => host?.heard({
          state_Shell,
          files,
          at: atOf_Program(),
          count_Edit: 0,
          mailbox: { waits: 0, called: 0, waits_Job: [] }
        }),
        effected: () => {}
      }
    ]
  })
  shell.handle({
    kind: "OPEN_DOCUMENT",
    ending: "LF",
    path: "README.md",
    text: {
      lines: parseTexts_Line("# retry\n"),
      marks: []
    },
    isPresent: true
  })
  const isQuietOf = (update_Host: _Update_Host_) => update_Host.mode.kind === "TASK" && update_Host.mode.task.state === "QUIET"
  host = new _Host_({
    name_Document: "README.md",
    target_Mode: {
      kind: "MANUAL"
    },
    files,
    at: atOf_Program(),
    attributes: new Map(),
    state_Shell: shell.state(),
    idOf__Request_New: idsCounted(),
    observers: [
      {
        sent: (command_Shell) => shell.handle(command_Shell),
        opening: () => {},
        gone: () => {},
        shown: (update_Host) => {
          if (isQuietOf(update_Host)) quieted()
        },
        boarded: () => {}
      }
    ],
    mailbox: { waits: 0, called: 0, waits_Job: [] }
  })
  host.showing()
  host.asked({
    kind: "REQUEST",
    aim: {
      kind: "DOCUMENT",
      reference: null
    },
    notes: "Say what it retries.",
    way: "START"
  })
  shell.handle({
    kind: "TAKE",
    id_Job: "j-1",
    note: "starting"
  })
  const at_Taken = performance.now()
  const isQuiet = await Promise.race([
    quiet.then(() => true),
    Bun.sleep(1000).then(() => false)
  ])
  expect(isQuiet).toBe(true)
  expect(performance.now() - at_Taken).toBeLessThan(300)
})

test("the moments a job's standing next changes: five minutes after it was heard of, then each whole minute it's quiet; none for a job queued", () => {
  const shell = new _Shell_({
    model_Shell: {
      model_Tasks: {
        tasks: []
      },
      model_Documents: {
        documents: []
      },
      jobs: [],
      renames: [],
      bases_Edit: new Map(),
      problems_Task: new Map()
    },
    clock: () => Date.now(),
    observers: []
  })
  shell.handle({
    kind: "OPEN_DOCUMENT",
    ending: "LF",
    path: "README.md",
    text: {
      lines: parseTexts_Line("# retry\n"),
      marks: []
    },
    isPresent: true
  })
  shell.handle({
    kind: "DRAFT",
    request: {
      id: "r-1",
      notes: "Say what it retries.",
      aim: {
        kind: "DOCUMENT",
        path: "README.md",
        words: {
          kind: "ALL"
        }
      }
    },
    isStarting: true,
    path: "README.md"
  })
  const ats_Queued = atsNextOf__Standings({
    jobs: shell.model_Shell.jobs,
    waits_Job: [],
    at: Date.now()
  })
  shell.handle({
    kind: "TAKE",
    id_Job: "j-1",
    note: "starting"
  })
  const state_Job = shell.model_Shell.jobs[0]?.state
  const heard = state_Job?.kind === "BEING_WORKED_ON" ? state_Job.heard : Number.NaN
  const atsOf = (at: number) => atsNextOf__Standings({
    jobs: shell.model_Shell.jobs,
    waits_Job: [],
    at
  }).map((at_Next) => at_Next - heard)
  expect(ats_Queued).toEqual([])
  expect(atsOf(heard + 2 * 60_000)).toEqual([MS_QUIET__JOB])
  expect(atsOf(heard + MS_QUIET__JOB)).toEqual([6 * 60_000])
  expect(atsOf(heard + 7 * 60_000 + 30_000)).toEqual([8 * 60_000])
})

test("the file an editor shows, deleted by a task applied, nothing proposing it, is gone: the host says so, once, and taken back, as a page takes it, to the file it showed before; a new file an open task proposes, not there yet, isn't gone till the task's cancelled", () => {
  let host: _Host_ | undefined
  const textOf = (text: string) => ({ lines: parseTexts_Line(text), marks: [] })
  const shell = new _Shell_({
    model_Shell: { model_Tasks: { tasks: [] }, model_Documents: { documents: [] }, jobs: [], renames: [], bases_Edit: new Map(), problems_Task: new Map() },
    clock: () => Date.now(),
    observers: [{ changed: (state_Shell) => host?.heard({ at: Date.now(), state_Shell, files: ["README.md", "retry.js"], count_Edit: 0, mailbox: { waits: 0, called: 0, waits_Job: [] } }), effected: () => {} }]
  })
  shell.handle({ kind: "OPEN_DOCUMENT", ending: "LF", path: "README.md", text: textOf("# retry\n"), isPresent: true })
  shell.handle({ kind: "OPEN_DOCUMENT", ending: "LF", path: "retry.js", text: textOf("let n = 1\n"), isPresent: true })
  const gones: Array<string> = []
  host = new _Host_({
    at: Date.now(),
    name_Document: "README.md",
    target_Mode: { kind: "MANUAL" },
    files: ["README.md", "retry.js"],
    attributes: new Map(),
    state_Shell: shell.state(),
    idOf__Request_New: idsCounted(),
    observers: [{ sent: (command_Shell) => shell.handle(command_Shell), opening: () => {}, gone: (path) => {
      gones.push(path)
      host?.left()
    }, shown: () => {}, boarded: () => {} }],
    mailbox: { waits: 0, called: 0, waits_Job: [] }
  })
  const landedOn = (path: string, effect: { kind: "MAKE" } | { kind: "REMOVE" }, next: string, id_Job: string) => {
    shell.handle({ kind: "DRAFT", request: { id: `r-${id_Job}`, notes: "Do it.", aim: { kind: "DOCUMENT", path, words: { kind: "ALL" } } }, isStarting: true, path })
    shell.handle({ kind: "TAKE", id_Job, note: "" })
    const document = shell.documentOf(path)
    const lines = document.text.lines
    shell.handle({ kind: "HAND_BACK", id_Job, landing: { proposals: [{ id: `${id_Job}.1`, path, effect, title: effect.kind, rationale: "", version: document.version, changes: onFile([{ boxed: { kind: "COMPARED" as const }, kind: "REPLACE", reading: "EDITED", within: [], kept: { kind: "COMPARED" as const }, range: { from: { line: 0, offset: 0 }, to: { line: lines.length - 1, offset: (lines.at(-1) ?? "").length } }, next: textOf(next) }]), ids_Request: [`r-${id_Job}`] }], nothings: [], notes: [], frames: [] } })
    return shell.taskOf(`T-${id_Job.slice(2)}`)?.id ?? ""
  }
  host.asked({ kind: "OPEN_FILE", path: "retry.js", where: "HOST" })
  const id_Deleting = landedOn("retry.js", { kind: "REMOVE" }, "", "j-1")
  shell.handle({ kind: "DECIDE", id_Task: id_Deleting, id_Proposal: "j-1.1", decision: "ACCEPTED" })
  const shown_Proposed = host.name_Document
  shell.handle({ kind: "END", id_Task: id_Deleting, kind_End: "APPLY" })
  const shown_Applied = [host.name_Document, host.path_Wanted, gones.slice()]
  shell.handle({ kind: "OPEN_DOCUMENT", ending: "LF", path: "docs/new.md", text: textOf(""), isPresent: false })
  const id_Making = landedOn("docs/new.md", { kind: "MAKE" }, "# New\n", "j-2")
  host.asked({ kind: "OPEN_FILE", path: "docs/new.md", where: "HOST" })
  const shown_Made = [host.name_Document, gones.slice()]
  shell.handle({ kind: "END", id_Task: id_Making, kind_End: "CANCEL" })
  expect([shell.documentOf("retry.js").isPresent, shown_Proposed]).toEqual([false, "retry.js"])
  expect(shown_Applied).toEqual(["README.md", "README.md", ["retry.js"]])
  expect(shown_Made).toEqual(["docs/new.md", ["retry.js"]])
  expect([host.name_Document, gones]).toEqual(["README.md", ["retry.js", "docs/new.md"]])
})

test("keystrokes typed before doctor has the ones before them, a line read in from outside meanwhile, ahead of them all: each carried across what its editor hadn't seen, landing where it was typed", () => {
  let host: _Host_ | undefined
  let count_Delivered = 0
  const textOf = (text: string) => ({ lines: parseTexts_Line(text), marks: [] })
  const outbox: Array<_Command_Shell_> = []
  const shell = new _Shell_({
    model_Shell: { model_Tasks: { tasks: [] }, model_Documents: { documents: [] }, jobs: [], renames: [], bases_Edit: new Map(), problems_Task: new Map() },
    clock: () => Date.now(),
    observers: [{ changed: (state_Shell) => host?.heard({ at: Date.now(), state_Shell, files: ["retry.js"], count_Edit: count_Delivered, mailbox: { waits: 0, called: 0, waits_Job: [] } }), effected: () => {} }]
  })
  shell.handle({ kind: "OPEN_DOCUMENT", ending: "LF", path: "retry.js", text: textOf("let n = 1\n"), isPresent: true })
  host = new _Host_({
    at: Date.now(),
    name_Document: "retry.js",
    target_Mode: { kind: "MANUAL" },
    files: ["retry.js"],
    attributes: new Map(),
    state_Shell: shell.state(),
    idOf__Request_New: idsCounted(),
    observers: [{ sent: (command_Shell) => outbox.push(command_Shell), opening: () => {}, gone: () => {}, shown: () => {}, boarded: () => {} }],
    mailbox: { waits: 0, called: 0, waits_Job: [] }
  })
  const typed = (text_Before: string, offset: number, inserted: string) => {
    const transaction = { steps: [{ kind: "TEXT" as const, id_Text: { kind: "DOCUMENT" as const }, range: { from: { line: 0, offset }, to: { line: 0, offset } }, next: textOf(inserted) }] } satisfies _Transaction_Model_
    host?.edited({ request_Edit: { kind: "UNDO" }, transaction, transaction_Inverse: transaction, model_Before: { document: textOf(text_Before), proposed: [] }, model_After: { document: textOf(`${text_Before.slice(0, offset)}${inserted}${text_Before.slice(offset)}`), proposed: [] }, sources_Changed: [], isChanged_Document: true })
  }
  typed("let n = 1\n", 0, "a")
  typed("alet n = 1\n", 1, "b")
  shell.handle({ kind: "READ_FILE", ending: "LF", path: "retry.js", text: textOf("// top\nlet n = 1\n") })
  for (const command_Shell of outbox.splice(0)) {
    count_Delivered += 1
    shell.handle(command_Shell)
  }
  expect(flatOf__Text(shell.documentOf("retry.js").text)).toBe("// top\nablet n = 1\n")
  expect(flatOf__Text(host.showing()?.update_Host.model_TextEditor.document ?? textOf(""))).toBe("// top\nablet n = 1\n")
})

test("an editor showing a file an applied task renamed follows it to its new path, never told it's gone; the file's text there, the old path absent", () => {
  let host: _Host_ | undefined
  const textOf = (text: string) => ({ lines: parseTexts_Line(text), marks: [] })
  const shell = new _Shell_({
    model_Shell: { model_Tasks: { tasks: [] }, model_Documents: { documents: [] }, jobs: [], renames: [], bases_Edit: new Map(), problems_Task: new Map() },
    clock: () => Date.now(),
    observers: [{ changed: (state_Shell) => host?.heard({ at: Date.now(), state_Shell, files: ["README.md", "retry.js"], count_Edit: 0, mailbox: { waits: 0, called: 0, waits_Job: [] } }), effected: () => {} }]
  })
  shell.handle({ kind: "OPEN_DOCUMENT", ending: "LF", path: "README.md", text: textOf("# retry\n"), isPresent: true })
  shell.handle({ kind: "OPEN_DOCUMENT", ending: "LF", path: "retry.js", text: textOf("let n = 1\n"), isPresent: true })
  const gones: Array<string> = []
  host = new _Host_({
    at: Date.now(),
    name_Document: "retry.js",
    target_Mode: { kind: "MANUAL" },
    files: ["README.md", "retry.js"],
    attributes: new Map(),
    state_Shell: shell.state(),
    idOf__Request_New: idsCounted(),
    observers: [{ sent: (command_Shell) => shell.handle(command_Shell), opening: () => {}, gone: (path) => gones.push(path), shown: () => {}, boarded: () => {} }],
    mailbox: { waits: 0, called: 0, waits_Job: [] }
  })
  shell.handle({ kind: "DRAFT", request: { id: "r-1", notes: "Move it.", aim: { kind: "DOCUMENT", path: "retry.js", words: { kind: "ALL" } } }, isStarting: true, path: "retry.js" })
  shell.handle({ kind: "TAKE", id_Job: "j-1", note: "" })
  shell.handle({ kind: "HAND_BACK", id_Job: "j-1", landing: { proposals: [{ id: "j-1.1", path: "retry.js", effect: { kind: "RENAME", path_To: "source/retry.js" }, title: "Move it", rationale: "It belongs with the rest.", version: shell.documentOf("retry.js").version, changes: onFile([]), ids_Request: ["r-1"] }], nothings: [], notes: [], frames: [] } })
  shell.handle({ kind: "DECIDE", id_Task: "T-1", id_Proposal: "j-1.1", decision: "ACCEPTED" })
  const shown_Accepted = host.name_Document
  shell.handle({ kind: "END", id_Task: "T-1", kind_End: "APPLY" })
  expect(shown_Accepted).toBe("retry.js")
  expect([shell.documentOf("retry.js").isPresent, shell.documentOf("source/retry.js").isPresent, flatOf__Text(shell.documentOf("source/retry.js").text)]).toEqual([false, true, "let n = 1\n"])
  expect([host.name_Document, gones]).toEqual(["source/retry.js", []])
})

test("the editor's frames asked of the host, in a task, set as the task's frames on its file, in its lines from 0, ones sharing a line merged into one, the one you shaped yours, still yours merged with one that isn't, the rest proposed, and given the editor again; in no task, nothing's set", () => {
  let host: _Host_ | undefined
  const shell = new _Shell_({
    model_Shell: { model_Tasks: { tasks: [] }, model_Documents: { documents: [] }, jobs: [], renames: [], bases_Edit: new Map(), problems_Task: new Map() },
    clock: () => Date.now(),
    observers: [{ changed: (state_Shell) => host?.heard({ at: Date.now(), state_Shell, files: ["retry.js"], count_Edit: 0, mailbox: { waits: 0, called: 0, waits_Job: [] } }), effected: () => {} }]
  })
  shell.handle({ kind: "OPEN_DOCUMENT", ending: "LF", path: "retry.js", text: { lines: parseTexts_Line("one\ntwo\nthree\nfour\nfive\nsix\n"), marks: [] }, isPresent: true })
  shell.handle({ kind: "DRAFT", request: { id: "r-1", notes: "Tidy it.", aim: { kind: "DOCUMENT", path: "retry.js", words: { kind: "ALL" } } }, isStarting: false, path: "retry.js" })
  const changes_Yours: [_Change_] = [{ boxed: { kind: "COMPARED" as const }, kind: "REPLACE", reading: "EDITED", within: [], kept: { kind: "COMPARED" as const }, range: { from: { line: 1, offset: 0 }, to: { line: 1, offset: 3 } }, next: { lines: parseTexts_Line("2"), marks: [] } }]
  shell.handle({ kind: "EDIT", path: "retry.js", version: shell.documentOf("retry.js").version, id_After: "test:yours", transaction: { steps: [{ kind: "SOURCE", on: { kind: "DOCUMENT" as const }, source: "yours", changes: changes_Yours }] }, mode: { kind: "TASK", id_Task: "T-1", proposed_Before: [], proposed: [{ source: "yours", changes: changes_Yours }] } })
  host = new _Host_({
    at: Date.now(),
    name_Document: "retry.js",
    target_Mode: { kind: "MANUAL" },
    files: ["retry.js"],
    attributes: new Map(),
    state_Shell: shell.state(),
    idOf__Request_New: idsCounted(),
    observers: [{ sent: (command_Shell) => shell.handle(command_Shell), opening: () => {}, gone: () => {}, shown: () => {}, boarded: () => {} }],
    mailbox: { waits: 0, called: 0, waits_Job: [] }
  })
  const framesOf = () => shell.taskOf("T-1")?.heads.find((head) => head.path === "retry.js")?.frames
  host.asked({ kind: "FRAMES", ranges: [{ first: 1, last: 2 }], ranges_Yours: [{ first: 1, last: 2 }] })
  const frames_Manual = framesOf()
  host.asked({ kind: "SWITCH", target: { kind: "TASK", id: "T-1" } })
  host.asked({ kind: "FRAMES", ranges: [{ first: 1, last: 2 }, { first: 2, last: 4 }, { first: 6, last: 6 }], ranges_Yours: [{ first: 1, last: 2 }] })
  expect(frames_Manual).toEqual([])
  expect(framesOf()).toEqual([{ kind: "YOURS", first: 0, last: 3 }, { kind: "PROPOSED", first: 5, last: 5 }])
  expect(host.showing()?.update_Host.ranges_Frame).toEqual([{ first: 1, last: 4 }, { first: 6, last: 6 }])
})

// pages on one task's file, each its own editor, its edits held back as a
// slow socket would, then delivered in the order given, each page told every
// state the shell sends, as the program tells them
const pagesOn = (text_File: string, count_Pages: number) => {
  const textOf = (text_Each: string) => ({ lines: parseTexts_Line(text_Each), marks: [] })
  const hosts: Array<_Host_> = []
  const counts_Delivered = Array.from({ length: count_Pages }, () => 0)
  const outboxes: Array<Array<_Command_Shell_>> = Array.from({ length: count_Pages }, () => [])
  const shell = new _Shell_({
    model_Shell: { model_Tasks: { tasks: [] }, model_Documents: { documents: [] }, jobs: [], renames: [], bases_Edit: new Map(), problems_Task: new Map() },
    clock: () => Date.now(),
    observers: [{ changed: (state_Shell) => hosts.forEach((host, index) => host.heard({ at: Date.now(), state_Shell, files: ["retry.js"], count_Edit: counts_Delivered[index] ?? 0, mailbox: { waits: 0, called: 0, waits_Job: [] } })), effected: () => {} }]
  })
  shell.handle({ kind: "OPEN_DOCUMENT", ending: "LF", path: "retry.js", text: textOf(text_File), isPresent: true })
  shell.handle({ kind: "DRAFT", request: { id: "r-1", notes: "Retry more.", aim: { kind: "DOCUMENT", path: "retry.js", words: { kind: "ALL" } } }, isStarting: true, path: "retry.js" })
  for (const index of Array.from({ length: count_Pages }, (_item, index_Each) => index_Each)) {
    hosts.push(new _Host_({
      at: Date.now(),
      name_Document: "retry.js",
      target_Mode: { kind: "TASK", id: "T-1" },
      files: ["retry.js"],
      attributes: new Map(),
      state_Shell: shell.state(),
      idOf__Request_New: idsCounted(),
      observers: [{ sent: (command_Shell) => outboxes[index]?.push(command_Shell), opening: () => {}, gone: () => {}, shown: () => {}, boarded: () => {} }],
      mailbox: { waits: 0, called: 0, waits_Job: [] }
    }))
  }
  // a line's text replaced, by one page, as its editor makes your change:
  // what it had of yours before, and after, with the line's change put in
  const typed = (index: number, line: number, next: string) => {
    const host = hosts[index]
    const update = host?.showing()?.update_Host
    if (host === undefined || update === undefined) throw new Error(`no page ${index}`)
    const length_Line = (update.model_TextEditor.document.lines[line] ?? "").length
    const change: _Change_ = { boxed: { kind: "COMPARED" as const }, kind: "REPLACE", reading: "EDITED", within: [], kept: { kind: "COMPARED" as const }, range: { from: { line, offset: 0 }, to: { line, offset: length_Line } }, next: textOf(next) }
    const proposed_Before = update.model_TextEditor.proposed
    const changes_Yours = [...(proposed_Before.find((changes_Source) => changes_Source.source === "yours")?.changes ?? []).filter((change_Each) => change_Each.range.from.line !== line), change].toSorted((change_One, change_Other) => change_One.range.from.line - change_Other.range.from.line)
    const [change_First, ...changes_Rest] = changes_Yours
    if (change_First === undefined) throw new Error("no change")
    const proposed_After: Array<_Changes_Source_> = [...proposed_Before.filter((changes_Source) => changes_Source.source !== "yours"), { source: "yours", changes: [change_First, ...changes_Rest] }]
    const transaction = { steps: [{ kind: "SOURCE" as const, on: { kind: "DOCUMENT" as const }, source: "yours", changes: [change_First, ...changes_Rest] }] } satisfies _Transaction_Model_
    host.edited({ request_Edit: { kind: "UNDO" }, transaction, transaction_Inverse: transaction, model_Before: update.model_TextEditor, model_After: { document: update.model_TextEditor.document, proposed: proposed_After }, sources_Changed: ["yours"], isChanged_Document: false })
  }
  const delivered = (index: number) => (outboxes[index]?.splice(0) ?? []).map((command_Shell) => {
    counts_Delivered[index] = (counts_Delivered[index] ?? 0) + 1
    return shell.handle(command_Shell)
  })
  const textYours = () => flatOf__Text(textWith__Sources({
    model_TextEditor: {
      document: shell.documentOf("retry.js").text,
      proposed: shell.taskOf("T-1")?.heads.find((head_Each) => head_Each.path === "retry.js")?.proposed ?? []
    },
    sources: ["yours"]
  }))
  const textShown = (index: number) => {
    const model_TextEditor = hosts[index]?.showing()?.update_Host.model_TextEditor
    return model_TextEditor === undefined
      ? ""
      : flatOf__Text(textWith__Sources({
        model_TextEditor,
        sources: ["yours"]
      }))
  }
  return { shell, hosts, typed, delivered, textYours, textShown }
}

test("your changes merged as the file's text is: two pages typing in one task at once, each on its own line, both kept, neither overwriting the other, each page shown both once told", () => {
  const pages = pagesOn("let n = 1\nlet m = 2\n", 2)
  pages.typed(0, 0, "let n = 5")
  pages.typed(1, 1, "let m = 7")
  const results = [...pages.delivered(0), ...pages.delivered(1)]
  expect(results).toEqual([{ kind: "DONE" }, { kind: "DONE" }])
  expect(pages.textYours()).toBe("let n = 5\nlet m = 7\n")
  expect([pages.textShown(0), pages.textShown(1)]).toEqual(["let n = 5\nlet m = 7\n", "let n = 5\nlet m = 7\n"])
})

test("what you type while the agent's proposal lands on the same file is merged, never put in its place: the proposal's changes kept beside yours, where your page's whole list had overwritten them", () => {
  const pages = pagesOn("let n = 1\nlet m = 2\n", 1)
  pages.shell.handle({ kind: "TAKE", id_Job: "j-1", note: "starting" })
  pages.typed(0, 0, "let n = 5")
  pages.shell.handle({ kind: "HAND_BACK", id_Job: "j-1", landing: { proposals: [{ id: "j-1.1", path: "retry.js", effect: { kind: "CHANGE" }, title: "Retry more", rationale: "", version: pages.shell.documentOf("retry.js").version, changes: onFile([{ boxed: { kind: "COMPARED" as const }, kind: "REPLACE", reading: "EDITED", within: [], kept: { kind: "COMPARED" as const }, range: { from: { line: 1, offset: 8 }, to: { line: 1, offset: 9 } }, next: { lines: parseTexts_Line("9"), marks: [] } }]), ids_Request: ["r-1"] }], nothings: [], notes: [], frames: [] } })
  const results = pages.delivered(0)
  const head = pages.shell.taskOf("T-1")?.heads.find((head_Each) => head_Each.path === "retry.js")
  expect(results).toEqual([{ kind: "DONE" }])
  expect(head?.proposed.map((changes_Source) => [changes_Source.source, changes_Source.changes.map((change) => change.kind === "REPLACE" ? flatOf__Text(change.next) : change.kind)])).toEqual([["j-1.1", ["9"]], ["yours", ["let n = 5"]]])
})

test("any two pages' changes on lines of their own, sent at once from the same text, merge to the text with both, whichever lands first; one page's own, sent alone, kept just as it made them", () => {
  fc.assert(
    fc.property(
      fc.array(fc.constantFrom(0, 1, 2), { minLength: 6, maxLength: 6 }),
      fc.boolean(),
      (owners, isFirst_Zero) => {
        const lines = ["a", "b", "c", "d", "e", "f"]
        const pages = pagesOn(`${lines.join("\n")}\n`, 2)
        for (const [line, owner] of owners.entries()) {
          if (owner < 2) pages.typed(owner, line, `${lines[line]}${owner}`)
        }
        if (isFirst_Zero) {
          pages.delivered(0)
          pages.delivered(1)
        } else {
          pages.delivered(1)
          pages.delivered(0)
        }
        const expected = `${lines.map((line, index) => owners[index] === 2 ? line : `${line}${owners[index]}`).join("\n")}\n`
        return pages.textYours() === expected
      }
    ),
    { numRuns: 1000 }
  )
  const alone = pagesOn("let n = 1\nlet m = 2\n", 1)
  alone.typed(0, 0, "let n = 5")
  alone.typed(0, 1, "let m = 7")
  alone.delivered(0)
  const changes_Sent = alone.hosts[0]?.showing()?.update_Host.model_TextEditor.proposed
  expect(alone.shell.taskOf("T-1")?.heads[0]?.proposed).toEqual(changes_Sent)
})

test("an agent's round that lands while a page's edit is on its way is shown to the page once its edit has arrived, where the edit's own acknowledgement had kept the page's model without it, the round missing till something else changed", () => {
  const pages = pagesOn("let n = 1\nlet m = 2\n", 1)
  const shown: Array<_Update_Host_> = []
  pages.hosts[0]?.observers.push({ sent: () => {}, opening: () => {}, gone: () => {}, shown: (update_Host) => shown.push(update_Host), boarded: () => {} })
  pages.shell.handle({ kind: "TAKE", id_Job: "j-1", note: "starting" })
  pages.typed(0, 0, "let n = 5")
  pages.shell.handle({ kind: "HAND_BACK", id_Job: "j-1", landing: { proposals: [{ id: "j-1.1", path: "retry.js", effect: { kind: "CHANGE" }, title: "Retry more", rationale: "", version: pages.shell.documentOf("retry.js").version, changes: onFile([{ boxed: { kind: "COMPARED" as const }, kind: "REPLACE", reading: "EDITED", within: [], kept: { kind: "COMPARED" as const }, range: { from: { line: 1, offset: 8 }, to: { line: 1, offset: 9 } }, next: { lines: parseTexts_Line("9"), marks: [] } }]), ids_Request: ["r-1"] }], nothings: [], notes: [], frames: [] } })
  const sources_Ahead = shown.at(-1)?.model_TextEditor.proposed.map((changes_Source) => changes_Source.source)
  pages.delivered(0)
  expect(sources_Ahead).toEqual(["yours"])
  expect(shown.at(-1)?.model_TextEditor.proposed.map((changes_Source) => changes_Source.source)).toEqual(["j-1.1", "yours"])
})

test("a frame of no lines, or past the file's end, declined with why, the task's frames as they were, where a cut at a frame's first line had set a frame of lines 0 to -1, which what doctor saved then failed reading back, so it stopped saving its state", () => {
  const textOf = (text_Each: string) => ({ lines: parseTexts_Line(text_Each), marks: [] })
  const shell = new _Shell_({
    model_Shell: { model_Tasks: { tasks: [] }, model_Documents: { documents: [] }, jobs: [], renames: [], bases_Edit: new Map(), problems_Task: new Map() },
    clock: () => Date.now(),
    observers: []
  })
  shell.handle({ kind: "OPEN_DOCUMENT", ending: "LF", path: "README.md", text: textOf("# retry\nSay it.\n"), isPresent: true })
  shell.handle({ kind: "DRAFT", request: { id: "r-1", notes: "Keep every error.", aim: { kind: "DOCUMENT", path: "README.md", words: { kind: "ALL" } } }, isStarting: false, path: "README.md" })
  const framesOf = () => shell.taskOf("T-1")?.heads.find((head) => head.path === "README.md")?.frames
  const results = [
    shell.handle({ kind: "FRAME", id_Task: "T-1", path: "README.md", frames: [{ first: 0, last: -1 }, { first: 0, last: 0 }], frames_Yours: [] }),
    shell.handle({ kind: "FRAME", id_Task: "T-1", path: "README.md", frames: [{ first: 4, last: 5 }], frames_Yours: [] }),
    shell.handle({ kind: "FRAME", id_Task: "T-1", path: "README.md", frames: [{ first: 0, last: 0 }], frames_Yours: [{ first: 1, last: 0 }] })
  ]
  const frames_Declined = framesOf() ?? []
  const framed = shell.handle({ kind: "FRAME", id_Task: "T-1", path: "README.md", frames: [{ first: 0, last: 1 }], frames_Yours: [] })
  expect(results).toEqual([
    { kind: "DECLINED", reasons: ["a frame of lines 1 to 0 holds no lines of README.md, which has 3"] },
    { kind: "DECLINED", reasons: ["a frame of lines 5 to 6 holds no lines of README.md, which has 3"] },
    { kind: "DECLINED", reasons: ["a frame of lines 2 to 1 holds no lines of README.md, which has 3"] }
  ])
  expect(frames_Declined).toEqual([])
  expect(framed).toEqual({ kind: "DONE" })
})

test("a page's edit in a task, still on its way when the page switches to editing by hand: the page shows the file as the core holds it, with no change of yours, where it had kept its own model, the task's change of yours in it, which by hand it couldn't draw, and threw; and once both have arrived, the core holds the task's change of yours and the edit by hand, the page showing the file with it", () => {
  const pages = pagesOn("let n = 1\nlet m = 2\n", 1)
  const shown: Array<_Update_Host_> = []
  pages.hosts[0]?.observers.push({ sent: () => {}, opening: () => {}, gone: () => {}, shown: (update_Host) => shown.push(update_Host), boarded: () => {} })
  pages.typed(0, 0, "let n = 5")
  pages.hosts[0]?.asked({ kind: "SWITCH", target: { kind: "MANUAL" } })
  const switched = shown.at(-1)
  expect([switched?.mode.kind, switched?.model_TextEditor.proposed, switched?.model_TextEditor.document.lines.join("\n")]).toEqual(["MANUAL", [], "let n = 1\nlet m = 2\n"])
  const transaction = { steps: [{ kind: "TEXT" as const, id_Text: { kind: "DOCUMENT" as const }, range: { from: { line: 1, offset: 9 }, to: { line: 1, offset: 9 } }, next: { lines: parseTexts_Line(";"), marks: [] } }] } satisfies _Transaction_Model_
  pages.hosts[0]?.edited({ request_Edit: { kind: "UNDO" }, transaction, transaction_Inverse: transaction, model_Before: switched?.model_TextEditor ?? { document: { lines: parseTexts_Line(""), marks: [] }, proposed: [] }, model_After: { document: { lines: parseTexts_Line("let n = 1\nlet m = 2;\n"), marks: [] }, proposed: [] }, sources_Changed: [], isChanged_Document: true })
  pages.delivered(0)
  const showing = pages.hosts[0]?.showing()?.update_Host
  const yours = pages.shell.taskOf("T-1")?.heads.find((head) => head.path === "retry.js")?.proposed.find((changes_Source) => changes_Source.source === "yours")?.changes.map((change) => change.kind === "REPLACE" ? change.next.lines.join("\n") : change.kind)
  expect([pages.shell.documentOf("retry.js").text.lines.join("\n"), yours, showing?.mode.kind, showing?.model_TextEditor.document.lines.join("\n")]).toEqual(["let n = 1\nlet m = 2;\n", ["let n = 5"], "MANUAL", "let n = 1\nlet m = 2;\n"])
})

test("a page's two edits in a task on their way, the file read in changed on disk before either arrives: each lands against the text the page saw, the second's base its first's, so the change of yours is carried past the disk's line to its own, where the second had been taken as stated against the text after the disk's change, its change landing on the wrong line, or past a deleted file's end", () => {
  const pages = pagesOn("let n = 1\nlet m = 2\n", 1)
  pages.typed(0, 0, "let n = 5")
  pages.typed(0, 0, "let n = 6")
  pages.shell.handle({ kind: "READ_FILE", path: "retry.js", ending: "LF", text: { lines: parseTexts_Line("// read in\nlet n = 1\nlet m = 2\n"), marks: [] } })
  pages.delivered(0)
  expect(pages.textYours()).toBe("// read in\nlet n = 6\nlet m = 2\n")
})

test("a proposal rerun by a page that hasn't heard its file's been renamed: the work started on the file where it went, so it's taken, where it had been started on the file gone, its version the empty text's, and taking it threw", () => {
  const textOf = (text_Each: string) => ({ lines: parseTexts_Line(text_Each), marks: [] })
  const shell = new _Shell_({
    model_Shell: { model_Tasks: { tasks: [] }, model_Documents: { documents: [] }, jobs: [], renames: [], bases_Edit: new Map(), problems_Task: new Map() },
    clock: () => Date.now(),
    observers: []
  })
  shell.handle({ kind: "OPEN_DOCUMENT", ending: "LF", path: "retry.js", text: textOf("let n = 1\n"), isPresent: true })
  shell.handle({ kind: "DRAFT", request: { id: "r-1", notes: "Retry more.", aim: { kind: "DOCUMENT", path: "retry.js", words: { kind: "ALL" } } }, isStarting: true, path: "retry.js" })
  shell.handle({ kind: "TAKE", id_Job: "j-1", note: "starting" })
  shell.handle({ kind: "HAND_BACK", id_Job: "j-1", landing: { proposals: [{ id: "j-1.1", path: "retry.js", effect: { kind: "CHANGE" }, title: "Retry more", rationale: "", version: shell.documentOf("retry.js").version, changes: onFile([{ boxed: { kind: "COMPARED" as const }, kind: "REPLACE", reading: "EDITED", within: [], kept: { kind: "COMPARED" as const }, range: { from: { line: 0, offset: 8 }, to: { line: 0, offset: 9 } }, next: textOf("5") }]), ids_Request: ["r-1"] }], nothings: [], notes: [], frames: [] } })
  shell.handle({ kind: "MOVE_FILE", path: "retry.js", path_To: "tries.js", text: textOf("let n = 1\n"), ending: "LF" })
  const rerun = shell.handle({ kind: "RERUN", id_Task: "T-1", id_Proposal: "j-1.1", path: "retry.js" })
  const job = shell.jobOf("j-2")
  expect([rerun, job?.path, job?.version === shell.documentOf("tries.js").version]).toEqual([{ kind: "DONE" }, "tries.js", true])
  expect(() => shell.handle({ kind: "TAKE", id_Job: "j-2", note: "again" })).not.toThrow()
})

test("a file renamed back onto its old path, where a task still has changes stated against the file that was there: those changes carried to the file as it is now, so the task applies, where they'd been left against the gone file's version and applying the task threw", () => {
  const textOf = (text_Each: string) => ({ lines: parseTexts_Line(text_Each), marks: [] })
  const shell = new _Shell_({
    model_Shell: { model_Tasks: { tasks: [] }, model_Documents: { documents: [] }, jobs: [], renames: [], bases_Edit: new Map(), problems_Task: new Map() },
    clock: () => Date.now(),
    observers: []
  })
  shell.handle({ kind: "OPEN_DOCUMENT", ending: "LF", path: "retry.js", text: textOf("let n = 1\n"), isPresent: true })
  shell.handle({ kind: "DRAFT", request: { id: "r-1", notes: "Retry more.", aim: { kind: "DOCUMENT", path: "retry.js", words: { kind: "ALL" } } }, isStarting: true, path: "retry.js" })
  shell.handle({ kind: "MOVE_FILE", path: "retry.js", path_To: "tries.js", text: textOf("let n = 1\n"), ending: "LF" })
  shell.handle({ kind: "TAKE", id_Job: "j-1", note: "starting" })
  shell.handle({ kind: "HAND_BACK", id_Job: "j-1", landing: { proposals: [{ id: "j-1.1", path: "retry.js", effect: { kind: "CHANGE" }, title: "Say so", rationale: "", version: shell.documentOf("retry.js").version, changes: onFile([{ boxed: { kind: "COMPARED" as const }, kind: "REPLACE", reading: "EDITED", within: [], kept: { kind: "COMPARED" as const }, range: { from: { line: 0, offset: 0 }, to: { line: 0, offset: 0 } }, next: textOf("// gone\n") }]), ids_Request: ["r-1"] }], nothings: [], notes: [], frames: [] } })
  shell.handle({ kind: "MOVE_FILE", path: "tries.js", path_To: "retry.js", text: textOf("let n = 1\n"), ending: "LF" })
  const head = shell.taskOf("T-1")?.heads.find((head_Each) => head_Each.path === "retry.js")
  expect(head?.version).toBe(shell.documentOf("retry.js").version)
  expect(() => shell.handle({ kind: "END", id_Task: "T-1", kind_End: "APPLY" })).not.toThrow()
})

test("a task started from a page on another of its files, with a proposal's rerun waiting: the rerun's work started on the proposal's own file, at its version, its round too, where it had been started on the page's file, the round stated against that file's version, and the core threw letting go of edits", () => {
  const textOf = (text_Each: string) => ({ lines: parseTexts_Line(text_Each), marks: [] })
  const shell = new _Shell_({
    model_Shell: { model_Tasks: { tasks: [] }, model_Documents: { documents: [] }, jobs: [], renames: [], bases_Edit: new Map(), problems_Task: new Map() },
    clock: () => Date.now(),
    observers: []
  })
  shell.handle({ kind: "OPEN_DOCUMENT", ending: "LF", path: "retry.js", text: textOf("let n = 1\n"), isPresent: true })
  shell.handle({ kind: "OPEN_DOCUMENT", ending: "LF", path: "README.md", text: textOf("# retry\n"), isPresent: true })
  shell.handle({ kind: "DRAFT", request: { id: "r-1", notes: "Retry more.", aim: { kind: "DOCUMENT", path: "retry.js", words: { kind: "ALL" } } }, isStarting: true, path: "retry.js" })
  shell.handle({ kind: "TAKE", id_Job: "j-1", note: "starting" })
  shell.handle({ kind: "HAND_BACK", id_Job: "j-1", landing: { proposals: [{ id: "j-1.1", path: "retry.js", effect: { kind: "CHANGE" }, title: "Retry more", rationale: "", version: shell.documentOf("retry.js").version, changes: onFile([{ boxed: { kind: "COMPARED" as const }, kind: "REPLACE", reading: "EDITED", within: [], kept: { kind: "COMPARED" as const }, range: { from: { line: 0, offset: 8 }, to: { line: 0, offset: 9 } }, next: textOf("5") }]), ids_Request: ["r-1"] }], nothings: [], notes: [], frames: [] } })
  shell.handle({ kind: "RERUN", id_Task: "T-1", id_Proposal: "j-1.1", path: "retry.js" })
  shell.handle({ kind: "STOP", id_Task: "T-1", scope: { kind: "TASK" } })
  const started = shell.handle({ kind: "START", id_Task: "T-1", scope: { kind: "TASK" }, path: "README.md" })
  const job = shell.model_Shell.jobs.findLast((job_Each) => job_Each.sources.includes("j-1.1"))
  const proposal = shell.taskOf("T-1")?.proposals.find((proposal_Each) => proposal_Each.id === "j-1.1")
  const version_Retry = shell.documentOf("retry.js").version
  expect([started, job?.state.kind, job?.path, job?.version === version_Retry, proposal?.round.kind === "ASKED" && proposal.round.version === version_Retry]).toEqual([{ kind: "DONE" }, "QUEUED", "retry.js", true, true])
  expect(() => shell.handle({ kind: "TAKE", id_Job: job?.id ?? "", note: "again" })).not.toThrow()
})

test("a request sent to a new task, from no task or from the switcher, as the form's button says: Draft makes the task and leaves the editor where it was, Add makes it and moves the editor into it, not started, Start moves it in and starts it; Draft sent from a task makes a new task beside it, the editor kept in its own; where every request with no task had moved the editor into its new task", () => {
  const sentFrom = (target_Mode: _Target_Switch_, kind: "REQUEST" | "DRAFT_TASK", way: _Way_Request_) => {
    let host: _Host_ | undefined
    const files = ["README.md"]
    const shell = new _Shell_({
      model_Shell: { model_Tasks: { tasks: [] }, model_Documents: { documents: [] }, jobs: [], renames: [], bases_Edit: new Map(), problems_Task: new Map() },
      clock: () => Date.now(),
      observers: [{ changed: (state_Shell) => host?.heard({ at: Date.now(), state_Shell, files, count_Edit: 0, mailbox: { waits: 0, called: 0, waits_Job: [] } }), effected: () => {} }]
    })
    shell.handle({ kind: "OPEN_DOCUMENT", ending: "LF", path: "README.md", text: { lines: parseTexts_Line("# retry\n"), marks: [] }, isPresent: true })
    if (target_Mode.kind === "TASK") shell.handle({ kind: "DRAFT", request: { id: "r-0", notes: "Keep every error.", aim: { kind: "DOCUMENT", path: "README.md", words: { kind: "ALL" } } }, isStarting: false, path: "README.md" })
    host = new _Host_({
      at: Date.now(),
      name_Document: "README.md",
      target_Mode,
      files,
      attributes: new Map(),
      state_Shell: shell.state(),
      idOf__Request_New: idsCounted(),
      observers: [{ sent: (command_Shell) => shell.handle(command_Shell), opening: () => {}, gone: () => {}, shown: () => {}, boarded: () => {} }],
      mailbox: { waits: 0, called: 0, waits_Job: [] }
    })
    host.showing()
    host.asked(kind === "REQUEST"
      ? { kind, aim: { kind: "TASK", reference: null }, notes: "Say what it retries.", way }
      : { kind, reference: null, notes: "Say what it retries.", way })
    return {
      tasks: shell.model_Shell.model_Tasks.tasks.map((task) => `${task.id} ${task.kind === "OPEN" ? task.start.kind : task.kind}`),
      in: host.taskIn()?.id ?? "NO_TASK"
    }
  }
  for (const kind of ["REQUEST", "DRAFT_TASK"] as const) {
    expect(sentFrom({ kind: "MANUAL" }, kind, "DRAFT")).toEqual({ tasks: ["T-1 UNSTARTED"], in: "NO_TASK" })
    expect(sentFrom({ kind: "MANUAL" }, kind, "ADD")).toEqual({ tasks: ["T-1 UNSTARTED"], in: "T-1" })
    expect(sentFrom({ kind: "MANUAL" }, kind, "START")).toEqual({ tasks: ["T-1 STARTED"], in: "T-1" })
  }
  expect(sentFrom({ kind: "TASK", id: "T-1" }, "REQUEST", "DRAFT")).toEqual({ tasks: ["T-1 UNSTARTED", "T-2 UNSTARTED"], in: "T-1" })
  expect(sentFrom({ kind: "TASK", id: "T-1" }, "DRAFT_TASK", "ADD")).toEqual({ tasks: ["T-1 UNSTARTED", "T-2 UNSTARTED"], in: "T-2" })
  expect(sentFrom({ kind: "TASK", id: "T-1" }, "REQUEST", "ADD")).toEqual({ tasks: ["T-1 UNSTARTED"], in: "T-1" })
})

test("a task whose last undecided proposal this window accepts or rejects is applied by itself, as Apply would apply it, once its state's heard with the decision in it, a toast raised for its moment and gone after; not one with a proposal left, nor one with a request staged, nor later once that's removed, nor one decided in another window; accepting all applies it too; nor one with a problem standing, though one whose last decision accepts its fix is; the core as it was, where every task was applied by hand alone, and where a task with problems had its toast raised and its apply refused, a fix accepted last not applied, as its problems were heard after", () => {
  // the clock held still, so the host's, read as the toast's raised, and
  // the shell's, which tells the host of each change, agree to the
  // millisecond: where the time a decision took had been taken off its six
  // seconds, so it stayed up past them on a busy machine
  setSystemTime(new Date("2026-12-04T00:00:00.000Z"))
  try {
    const textOf = (text: string) => ({ lines: parseTexts_Line(text), marks: [] })
    const worldOf = (isStaged: boolean) => {
      let host: _Host_ | undefined
      let at = Date.now()
      const files = ["README.md", "NOTES.md"]
      const mailbox = { waits: 0, called: 0, waits_Job: [] }
      const shell = new _Shell_({
        model_Shell: { model_Tasks: { tasks: [] }, model_Documents: { documents: [] }, jobs: [], renames: [], bases_Edit: new Map(), problems_Task: new Map() },
        clock: () => Date.now(),
        observers: [{ changed: (state_Shell) => host?.heard({ at, state_Shell, files, count_Edit: 0, mailbox }), effected: () => {} }]
      })
      shell.handle({ kind: "OPEN_DOCUMENT", ending: "LF", path: "README.md", text: textOf("# retry\n"), isPresent: true })
      shell.handle({ kind: "OPEN_DOCUMENT", ending: "LF", path: "NOTES.md", text: textOf("# notes\n"), isPresent: true })
      shell.handle({ kind: "DRAFT", request: { id: "r-1", notes: "Say it.", aim: { kind: "DOCUMENT", path: "README.md", words: { kind: "ALL" } } }, isStarting: true, path: "README.md" })
      shell.handle({ kind: "TAKE", id_Job: "j-1", note: "starting" })
      shell.handle({ kind: "HAND_BACK", id_Job: "j-1", landing: { proposals: [
        { id: "j-1.1", path: "README.md", effect: { kind: "CHANGE" }, title: "Say it", rationale: "", version: shell.documentOf("README.md").version, changes: onFile([{ boxed: { kind: "COMPARED" as const }, kind: "REPLACE", reading: "EDITED", within: [], kept: { kind: "COMPARED" as const }, range: { from: { line: 0, offset: 0 }, to: { line: 0, offset: 7 } }, next: textOf("# retry, every error") }]), ids_Request: ["r-1"] },
        { id: "j-1.2", path: "NOTES.md", effect: { kind: "CHANGE" }, title: "Note it", rationale: "", version: shell.documentOf("NOTES.md").version, changes: onFile([{ boxed: { kind: "COMPARED" as const }, kind: "REPLACE", reading: "EDITED", within: [], kept: { kind: "COMPARED" as const }, range: { from: { line: 0, offset: 0 }, to: { line: 0, offset: 7 } }, next: textOf("# notes, kept") }]), ids_Request: ["r-1"] }
      ], nothings: [], notes: [], frames: [] } })
      if (isStaged) shell.handle({ kind: "REQUEST", id_Task: "T-1", request: { id: "r-2", notes: "And the notes.", aim: { kind: "DOCUMENT", path: "NOTES.md", words: { kind: "ALL" } } }, isStarting: false, path: "README.md" })
      const shown: Array<_Update_Host_> = []
      host = new _Host_({
        at,
        name_Document: "README.md",
        target_Mode: { kind: "TASK", id: "T-1" },
        files,
        attributes: new Map(),
        state_Shell: shell.state(),
        idOf__Request_New: idsCounted(),
        observers: [{ sent: (command_Shell) => shell.handle(command_Shell), opening: () => {}, gone: () => {}, shown: (update_Host) => shown.push(update_Host), boarded: () => {} }],
        mailbox
      })
      host.showing()
      const hosted = host
      return {
        shell,
        host: hosted,
        // where the task stands in the core, and the toasts the editor's last shown
        seen: () => {
          const task = shell.model_Shell.model_Tasks.tasks.find((task_Each) => task_Each.id === "T-1")
          return {
            task: task?.kind === "RESOLVED" ? task.resolution.how : task?.kind,
            toasts: shown.at(-1)?.toasts ?? []
          }
        },
        later: (ms: number) => {
          at += ms
          hosted.heard({ at, state_Shell: shell.state(), files, count_Edit: 0, mailbox })
        }
      }
    }
    const applied = { task: "APPLIED" as const, toasts: [{ kind: "APPLIED" as const, id_Task: "T-1", name: "Say it." }] }

    const decided = worldOf(false)
    decided.host.asked({ kind: "ACTION", source: "j-1.1", command: "accept", notes: null, reference: null })
    expect(decided.seen()).toEqual({ task: "OPEN", toasts: [] })
    decided.host.asked({ kind: "ACTION", source: "j-1.2", command: "reject", notes: null, reference: null })
    expect(decided.seen()).toEqual(applied)
    decided.later(MS_LIFE__TOAST - 1)
    expect(decided.seen()).toEqual(applied)
    decided.later(1)
    expect(decided.seen()).toEqual({ task: "APPLIED", toasts: [] })

    const staged = worldOf(true)
    staged.host.asked({ kind: "ACTION", source: "j-1.1", command: "accept", notes: null, reference: null })
    staged.host.asked({ kind: "ACTION", source: "j-1.2", command: "accept", notes: null, reference: null })
    expect(staged.seen()).toEqual({ task: "OPEN", toasts: [] })
    staged.host.asked({ kind: "REMOVE", source: null, id: "r-2" })
    expect(staged.seen()).toEqual({ task: "OPEN", toasts: [] })

    const elsewhere = worldOf(false)
    elsewhere.shell.handle({ kind: "DECIDE", id_Task: "T-1", id_Proposal: "j-1.1", decision: "ACCEPTED" })
    elsewhere.shell.handle({ kind: "DECIDE", id_Task: "T-1", id_Proposal: "j-1.2", decision: "REJECTED" })
    expect(elsewhere.seen()).toEqual({ task: "OPEN", toasts: [] })

    const all = worldOf(false)
    all.host.asked({ kind: "TASK", command: "accept-task" })
    expect(all.seen()).toEqual(applied)

    // a problem in README.md, as the program says one, by what accepting
    // would leave: nothing waiting fixes it, then j-1.1 does
    const problemOf = (ids_Fixing: Array<string>, paths_Fixing: Array<string>) => ({ kind: "PROBLEMS" as const, problems_Task: { id_Task: "T-1", problems: [{ path: "README.md", line: 1, range: { from: { line: 0, offset: 0 }, to: { line: 0, offset: 1 } }, label: "unclosed" }], ids_Fixing, paths_Fixing } })
    const standing = worldOf(false)
    standing.shell.handle(problemOf([], []))
    standing.host.asked({ kind: "ACTION", source: "j-1.1", command: "reject", notes: null, reference: null })
    standing.host.asked({ kind: "ACTION", source: "j-1.2", command: "reject", notes: null, reference: null })
    expect(standing.seen()).toEqual({ task: "OPEN", toasts: [] })
    const fixed = worldOf(false)
    fixed.shell.handle(problemOf(["j-1.1"], ["README.md"]))
    fixed.host.asked({ kind: "ACTION", source: "j-1.2", command: "reject", notes: null, reference: null })
    fixed.host.asked({ kind: "ACTION", source: "j-1.1", command: "accept", notes: null, reference: null })
    expect(fixed.seen()).toEqual(applied)
  }
  finally {
    setSystemTime()
  }
})
