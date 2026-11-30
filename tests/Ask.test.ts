import {
  expect,
  test
} from "bun:test"
import {
  mkdtemp,
  rm
} from "node:fs/promises"
import { tmpdir } from "node:os"
import { join } from "node:path"
import { madeOf__Demo } from "../scripts/demo.ts"
import type {
  _Message_Shell_,
  _STATE_Message_Shell_,
  _Mailbox_Shell_
} from "../source/core/shell/index.ts"
import {
  filesOf__Project,
  openedOf__Program
} from "../source/program/index.ts"

// an agent's questions within its job, through the doctor command, as
// notes/AGENT.md decided under 12, revised 2026-11-30, each a record of the
// task's by its id: asked, answered at once with its id, on its request,
// the agent's; a wait on it held while it's open, a page told the job's
// awaited while it's held and not after, your answer ending it at once; the
// job's questions given with whatever's said of it, as they stand, the same
// each time; a second on a request refused while one's open there; a wait
// with no answer in time answered nothing yet, hearing of its job as it
// ends; one on a question not the job's refused; a question on one of the
// task's files; and the job stopped, its open questions lapsed, a wait told
// it's stopped

const dir_Demos = await mkdtemp(join(tmpdir(), "doctor-ask-"))
const dir_Demo = await madeOf__Demo({
  name_Sample: "retry",
  dir_Demos
})
const program = await openedOf__Program({
  dir_Project: dir_Demo,
  files: await filesOf__Project({
    dir_Project: dir_Demo
  }),
  path_First: "README.md",
  dir_Copies: join(dir_Demos, "copies"),
  port: 0
})

const doctor = async (...args: Array<string>): Promise<Record<string, unknown>> => {
  const subprocess = Bun.spawn(
    [
      "bun",
      join(import.meta.dir, "doctor.ts"),
      ...args
    ],
    {
      cwd: dir_Demo,
      stdout: "pipe"
    }
  )
  return JSON.parse(await new Response(subprocess.stdout).text())
}

// a page's socket, and its state messages, waited on for the one wanted,
// failing in five seconds if it never comes
const url_Socket = new URL(`socket?token=${program.token_Page}`, program.server.url)
url_Socket.protocol = "ws:"
const socket = new WebSocket(url_Socket)
const messages: Array<_STATE_Message_Shell_> = []
const mailboxes: Array<_Mailbox_Shell_> = []
const untils: Array<() => void> = []
socket.addEventListener("message", (event) => {
  const message: _Message_Shell_ = JSON.parse(String(event.data))
  if (message.kind === "STATE") messages.push(message)
  if (message.kind === "STATE" || message.kind === "MAILBOX") mailboxes.push(message.mailbox)
  for (const until of untils.splice(0)) until()
})
const messageWhen = async (isWanted: (message: _STATE_Message_Shell_) => boolean) => await Promise.race([
  (async () => {
    for (;;) {
      const message = messages.findLast(isWanted)
      if (message !== undefined && message === messages.at(-1)) return message
      await new Promise<void>((resolve) => untils.push(resolve))
    }
  })(),
  Bun.sleep(5000).then(() => {
    throw new Error("the page was never told what it waits for")
  })
])
const mailboxWhen = async (isWanted: (mailbox: _Mailbox_Shell_) => boolean) => await Promise.race([
  (async () => {
    for (;;) {
      const mailbox = mailboxes.findLast(isWanted)
      if (mailbox !== undefined && mailbox === mailboxes.at(-1)) return mailbox
      await new Promise<void>((resolve) => untils.push(resolve))
    }
  })(),
  Bun.sleep(5000).then(() => {
    throw new Error("the page was never told the mailbox it waits for")
  })
])
await new Promise((resolve) => socket.addEventListener("open", resolve, { once: true }))

await program.kept("README.md")
program.shell.handle({
  kind: "DRAFT",
  request: {
    id: "r-1",
    notes: "Keep every error the attempts throw.",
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
const questionsOf = () => program.shell.taskOf("T-1")?.questions.map((question) => [question.id, question.text, question.state.kind, question.asked.by])

await doctor("take")
await doctor("check", "j-1", "starting")
const ran_Asked = await doctor("ask", "j-1", "Every error, or one of each kind?", "--request", "r-1")
const questions_Asked = questionsOf()
const waiting = doctor("wait", "j-1", "q-1", "--for", "20")
const waitsIn = (mailbox: _Mailbox_Shell_) => mailbox.waits_Job.filter((id_Job) => id_Job === "j-1").length
const mailbox_Awaited = await mailboxWhen((mailbox) => waitsIn(mailbox) > 0)
program.shell.handle({
  kind: "ANSWER",
  id_Task: "T-1",
  id_Question: "q-1",
  text: "Every one."
})
const ran_Waited = await waiting
const mailbox_Released = await mailboxWhen((mailbox) => waitsIn(mailbox) === 0)

const ran_Second = await doctor("ask", "j-1", "In order, the first one first?", "--request", "r-1")
const ran_Refused = await doctor("ask", "j-1", "And the last one last?", "--request", "r-1")
program.shell.handle({
  kind: "ANSWER",
  id_Task: "T-1",
  id_Question: "q-2",
  text: "Yes."
})
const ran_Checked = await doctor("check", "j-1", "keeping them")
const ran_Checked_Again = await doctor("check", "j-1", "still keeping them")
await doctor("ask", "j-1", "Say so in its doc comment too?", "--request", "r-1")
const at_Waited = Date.now()
const ran_Unanswered = await doctor("wait", "j-1", "q-3", "--for", "1")
const state_Waited = program.shell.jobOf("j-1")?.state
const heard_Waited = state_Waited?.kind === "BEING_WORKED_ON" ? state_Waited.heard : 0
const ran_Unknown = await doctor("wait", "j-1", "q-9", "--for", "1")
const ran_Level = await doctor("ask", "j-1", "Should its opening say so too?", "--file", "README.md")
program.shell.handle({
  kind: "ANSWER",
  id_Task: "T-1",
  id_Question: "q-4",
  text: "Its first line, yes."
})
const ran_Level_Waited = await doctor("wait", "j-1", "q-4", "--for", "5")
program.shell.handle({
  kind: "STOP",
  id_Task: "T-1",
  scope: {
    kind: "TASK"
  }
})
const ran_Stopped = await doctor("wait", "j-1", "--for", "1")
const questions_Last = questionsOf()
const message_Declined = await Promise.race([
  new Promise<unknown>((resolve) => {
    socket.addEventListener("message", (event) => {
      const message: unknown = JSON.parse(String(event.data))
      if (typeof message === "object" && message !== null && "kind" in message && message.kind === "RESULT") resolve(message)
    })
    socket.send(JSON.stringify({ kind: "COMMAND", command_Shell: { kind: "ANSWER", id_Task: "T-1", id_Question: "q-3", text: "Late." } }))
  }),
  Bun.sleep(5000).then(() => "never told")
])

socket.close()
await program.stop()
await rm(
  dir_Demos,
  {
    recursive: true
  }
)

test("a question asked within a job, answered at once with its id, saying how to wait for it, kept as the task's, open, the agent's", () => {
  expect([ran_Asked["kind"], ran_Asked["question"]]).toEqual(["ASKED", "q-1"])
  expect(String(ran_Asked["next"])).toContain("wait j-1 q-1")
  expect(questions_Asked).toEqual([["q-1", "Every error, or one of each kind?", "OPEN", "AGENT"]])
})

test("a wait on a question held while it's open, the program counting it open on the job while it's held, its page told so in the mailbox, and closed after, your answer ending it at once, the job's questions with it", () => {
  expect(waitsIn(mailbox_Awaited)).toBe(1)
  expect([ran_Waited["kind"], ran_Waited["questions"]]).toEqual(["ANSWERED", [{ kind: "ANSWERED", id: "q-1", on: "request r-1", question: "Every error, or one of each kind?", answer: "Every one." }]])
  expect(waitsIn(mailbox_Released)).toBe(0)
})

test("a second question on a request refused while one's open there; the job's questions given with whatever's said of it, as they stand, the same each time it's read", () => {
  expect([ran_Second["kind"], ran_Second["question"]]).toEqual(["ASKED", "q-2"])
  expect([ran_Refused["kind"], ran_Refused["issues"]]).toEqual(["REFUSED", ["request r-1 has a question open already, q-2: wait for its answer, or ask on something else"]])
  const questions_Answered = [
    { kind: "ANSWERED", id: "q-1", on: "request r-1", question: "Every error, or one of each kind?", answer: "Every one." },
    { kind: "ANSWERED", id: "q-2", on: "request r-1", question: "In order, the first one first?", answer: "Yes." }
  ]
  expect([ran_Checked["kind"], ran_Checked["questions"]]).toEqual(["STILL_ON", questions_Answered])
  expect(ran_Checked_Again["questions"]).toEqual(questions_Answered)
})

test("a wait on your answer, closed, hears of its job as it closes, the job's quiet five minutes counted from then", () => {
  expect(heard_Waited).toBeGreaterThanOrEqual(at_Waited + 900)
})

test("a wait with no answer in time answered nothing yet, saying to wait again as it was asked; one on a question not the job's refused", () => {
  expect([ran_Unanswered["kind"], String(ran_Unanswered["next"])]).toEqual(["NOTHING_YET", expect.stringContaining("wait j-1 q-3 --for 1")])
  expect([ran_Unknown["kind"], ran_Unknown["issues"]]).toEqual(["REFUSED", ["question q-9 isn't job j-1's: its questions are q-1, q-2, q-3"]])
})

test("a question on one of the task's files, through the command, a question of the task's by its id, answered, a wait on it told by what it was on", () => {
  expect([ran_Level["kind"], ran_Level["question"]]).toEqual(["ASKED", "q-4"])
  expect([ran_Level_Waited["kind"], (ran_Level_Waited["questions"] as Array<Record<string, unknown>>).at(-1)]).toEqual(["ANSWERED", { kind: "ANSWERED", id: "q-4", on: "file README.md", question: "Should its opening say so too?", answer: "Its first line, yes." }])
})

test("an answer a page sends to a question that lapsed declined, the page that sent it told why, the question as it was", () => {
  expect(message_Declined).toEqual({ kind: "RESULT", result_Shell: { kind: "DECLINED", reasons: ["its job ended before it was answered, so nothing's waiting on it now"] } })
})

test("the job stopped, a wait on it told it's stopped, its open question lapsed, yours, the rest kept as they were", () => {
  expect(ran_Stopped["kind"]).toBe("STOPPED")
  expect(questions_Last).toEqual([
    ["q-1", "Every error, or one of each kind?", "ANSWERED", "AGENT"],
    ["q-2", "In order, the first one first?", "ANSWERED", "AGENT"],
    ["q-3", "Say so in its doc comment too?", "LAPSED", "AGENT"],
    ["q-4", "Should its opening say so too?", "ANSWERED", "AGENT"]
  ])
})
