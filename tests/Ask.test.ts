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
import type { _STATE_Message_Shell_ } from "../source/core/shell/index.ts"
import {
  filesOf__Project,
  openedOf__Program
} from "../source/program/index.ts"

// an agent's question within its job, through the doctor command, as
// notes/AGENT.md decided under 12: asked, answered at once, the question on
// its request, the agent's; a wait on the job held while you've not
// answered, a page told the job's awaited while it's held and not after,
// your answer ending it at once with your words; an answer given while the
// agent's busy told it with the next thing said of the job; a wait with no
// answer in time answered nothing yet, saying to wait again; a question on
// one of the task's files, a thread of the task's, its answer told the
// agent by what it was on; and a wait on a job stopped told it's stopped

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
const untils: Array<() => void> = []
socket.addEventListener("message", (event) => {
  messages.push(JSON.parse(String(event.data)))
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
const turnsOf = () => program.shell.taskOf("T-1")?.requests.find((request) => request.id === "r-1")?.turns.map((turn) => [turn.kind, turn.text, turn.made.by])

await doctor("take")
await doctor("check", "j-1", "starting")
const ran_Asked = await doctor("ask", "j-1", "Every error, or one of each kind?")
const turns_Asked = turnsOf()
const waiting = doctor("wait", "j-1", "--for", "20")
const message_Awaited = await messageWhen((message) => message.ids_Job_Awaited.includes("j-1"))
program.shell.handle({
  kind: "ANSWER",
  id_Task: "T-1",
  id_Request: "r-1",
  text: "Every one."
})
const ran_Waited = await waiting
const message_Released = await messageWhen((message) => !message.ids_Job_Awaited.includes("j-1"))

await doctor("ask", "j-1", "In order, the first one first?")
program.shell.handle({
  kind: "ANSWER",
  id_Task: "T-1",
  id_Request: "r-1",
  text: "Yes."
})
const ran_Checked = await doctor("check", "j-1", "keeping them")
const ran_Checked_Again = await doctor("check", "j-1", "still keeping them")
const at_Waited = Date.now()
const ran_Unanswered = await doctor("wait", "j-1", "--for", "1")
const state_Waited = program.shell.jobOf("j-1")?.state
const heard_Waited = state_Waited?.kind === "BEING_WORKED_ON" ? state_Waited.heard : 0
const ran_Level = await doctor("ask", "j-1", "Should its opening say so too?", "--file", "README.md")
program.shell.handle({
  kind: "ANSWER_LEVEL",
  id_Task: "T-1",
  id_Thread: "q-1",
  text: "Its first line, yes."
})
const ran_Level_Waited = await doctor("wait", "j-1", "--for", "5")
const threads_Level = program.shell.taskOf("T-1")?.threads.map((thread) => [thread.id, thread.level, thread.turns.map((turn) => [turn.kind, turn.text, turn.made.by])])
program.shell.handle({
  kind: "STOP",
  id_Task: "T-1",
  scope: {
    kind: "TASK"
  }
})
const ran_Stopped = await doctor("wait", "j-1", "--for", "1")
const turns_Last = turnsOf()

socket.close()
await program.stop()
await rm(
  dir_Demos,
  {
    recursive: true
  }
)

test("a question asked within a job, answered at once, saying how the answer comes, the question kept on its request as the agent's", () => {
  expect(ran_Asked["kind"]).toBe("ASKED")
  expect(String(ran_Asked["next"])).toContain("wait j-1")
  expect(turns_Asked).toEqual([["QUESTION", "Every error, or one of each kind?", "AGENT"]])
})

test("a wait on the job held while it's not answered, the page told the job's awaited while it's held and not after, your answer ending it at once with your words", () => {
  expect(message_Awaited.ids_Job_Awaited).toEqual(["j-1"])
  expect([ran_Waited["kind"], ran_Waited["answers"]]).toEqual(["ANSWERED", [{ on: "request r-1", question: "Every error, or one of each kind?", answer: "Every one." }]])
  expect(message_Released.ids_Job_Awaited).toEqual([])
})

test("an answer given while the agent's busy told it once, with the next thing said of the job", () => {
  expect([ran_Checked["kind"], ran_Checked["answers"]]).toEqual(["STILL_ON", [{ on: "request r-1", question: "In order, the first one first?", answer: "Yes." }]])
  expect(ran_Checked_Again["answers"]).toEqual([])
})

test("a question on one of the task's files, through the command, a thread of the task's, its answer told the agent by what it was on", () => {
  expect(ran_Level["kind"]).toBe("ASKED")
  expect(threads_Level).toEqual([["q-1", { kind: "DOCUMENT", path: "README.md" }, [["QUESTION", "Should its opening say so too?", "AGENT"], ["ANSWER", "Its first line, yes.", "HUMAN"]]]])
  expect([ran_Level_Waited["kind"], ran_Level_Waited["answers"]]).toEqual(["ANSWERED", [{ on: "file README.md", question: "Should its opening say so too?", answer: "Its first line, yes." }]])
})

test("a wait on your answer hears of its job as it ends, as it does each minute while it's held, so an agent waiting on you never goes quiet", () => {
  expect(heard_Waited).toBeGreaterThanOrEqual(at_Waited + 900)
})

test("a wait with no answer in time answered nothing yet, saying to wait again as it was asked; one on a job stopped told it's stopped; what was said kept on the request, in order, whose each was", () => {
  expect([ran_Unanswered["kind"], String(ran_Unanswered["next"])]).toEqual(["NOTHING_YET", expect.stringContaining("wait j-1 --for 1")])
  expect(ran_Stopped["kind"]).toBe("STOPPED")
  expect(turns_Last).toEqual([
    ["QUESTION", "Every error, or one of each kind?", "AGENT"],
    ["ANSWER", "Every one.", "HUMAN"],
    ["QUESTION", "In order, the first one first?", "AGENT"],
    ["ANSWER", "Yes.", "HUMAN"]
  ])
})
