import { expect, test } from "bun:test"
import { parseTexts_Line } from "../source/core/documents/index.ts"
import { _Shell_, stampOf__Changes } from "../source/core/shell/index.ts"
import { _Agent_, MS_LAPSE__OFFER, type _Answer_Agent_, type _From_Wait_, type _Copy_Agent_ } from "../source/agent/protocol/index.ts"
import { readingsOf__Copy } from "../source/core/shell/index.ts"
import { structuresReady } from "./structures.ts"

// the agent's adapter over a real core: a wait offered the job it may take,
// an offer lapsing a minute on, and each call answered by where its job
// stands, a check-in taking an offered job in the core, a hand back landing
// it; the core holding the jobs, the adapter only its offers

const COMMAND = "doctor"
const COPY_EMPTY: _Copy_Agent_ = { path: "/copy", files: [], unplaceables: [], problems: [], structures: {} }
// a hand back of a job that changed nothing: why, for each request, as an
// agent writes it, the stamp of no changes
const nothingFor = (id_Request: string, why: string) => ({ stamp: stampOf__Changes({ changes: [] }), nothing: [{ request: id_Request, why }] })
const wired = () => {
  let agent: _Agent_ | undefined
  const shell = new _Shell_({
    model_Shell: { model_Tasks: { tasks: [] }, model_Documents: { documents: [] }, jobs: [], renames: [], bases_Edit: new Map(), problems_Task: new Map() },
    clock: () => Date.now(),
    observers: [{ changed: () => {}, effected: () => {} }]
  })
  agent = new _Agent_({ modelOf: () => shell.model_Shell, observers: [{ sent: (command_Shell) => shell.handle(command_Shell) }] })
  shell.handle({ kind: "OPEN_DOCUMENT", ending: "LF", path: "README.md", text: { lines: parseTexts_Line("# retry\n"), marks: [] }, isPresent: true })
  return { shell, agent }
}
const madeOf = (notes: string) => ({ id: `r-${notes}`, notes, aim: { kind: "DOCUMENT" as const, path: "README.md", words: { kind: "ALL" as const } } })
const ANY: _From_Wait_ = { kind: "ANY" }
const offered = (agent: _Agent_, from: _From_Wait_, at: number) => {
  const answer: _Answer_Agent_ | undefined = agent.offeredOf({ from, at, command_Agent: COMMAND, command_Wait: `${COMMAND} wait` })
  return answer === undefined ? "none" : answer.kind === "JOB" ? answer.job.id : answer.kind
}

test("a wait's offered the first job it may take, of any task, one at a time within a task, at once across tasks; kept to a task, only that task's; an offer not taken isn't offered again till it lapses, a minute on, keeping its place", () => {
  const { shell, agent } = wired()
  shell.handle({ kind: "DRAFT", request: madeOf("a"), isStarting: true, path: "README.md" })
  shell.handle({ kind: "REQUEST", id_Task: "T-1", request: madeOf("b"), isStarting: true, path: "README.md" })
  shell.handle({ kind: "DRAFT", request: madeOf("c"), isStarting: true, path: "README.md" })
  const offers = [offered(agent, { kind: "TASK", id_Task: "T-2" }, 1_000), offered(agent, ANY, 1_000), offered(agent, ANY, 1_000)]
  const lapsed = [offered(agent, { kind: "TASK", id_Task: "T-1" }, 1_000 + MS_LAPSE__OFFER - 1), offered(agent, { kind: "TASK", id_Task: "T-1" }, 1_000 + MS_LAPSE__OFFER)]
  expect(offers).toEqual(["j-3", "j-1", "none"])
  expect(lapsed).toEqual(["none", "j-1"])
  expect(shell.state().jobs.map((job) => job.state.kind)).toEqual(["QUEUED", "QUEUED", "QUEUED"])
})

test("a check-in on a job offered takes it in the core, later ones keeping it heard of; handed back with no file, refused; with why nothing needs to change, it's done, its request addressed, the agent's note on it; once done, refused; an offer lapsed is told so; a job stopped is answered stopped, what it hands back refused; a job that isn't, refused", () => {
  const { shell, agent } = wired()
  const called = (kind_Call: "CHECK" | "DONE", id_Job: string, note: string, said: unknown, at: number) => agent.called({ kind_Call, id_Job, note, said, copy: COPY_EMPTY, clashesOf: () => [], at, command_Agent: COMMAND }).kind
  shell.handle({ kind: "DRAFT", request: madeOf("a"), isStarting: true, path: "README.md" })
  offered(agent, ANY, 0)
  const answers_Worked = [called("CHECK", "j-1", "starting", {}, 10), called("CHECK", "j-1", "reading README.md", {}, 20)]
  const state_Worked = shell.jobOf("j-1")?.state
  const answer_Bare = called("DONE", "j-1", "", {}, 25)
  const answers_Done = [called("DONE", "j-1", "", nothingFor("r-a", "Nothing needs to change."), 30), called("DONE", "j-1", "", nothingFor("r-a", "Again."), 40)]
  const request_Done = shell.taskOf("T-1")?.requests.find((request) => request.id === "r-a")
  shell.handle({ kind: "REQUEST", id_Task: "T-1", request: madeOf("b"), isStarting: true, path: "README.md" })
  offered(agent, ANY, 100)
  const answer_Lapsed = called("CHECK", "j-2", "starting", {}, 100 + MS_LAPSE__OFFER)
  shell.handle({ kind: "STOP", id_Task: "T-1", scope: { kind: "TASK" } })
  const answers_Stopped = [called("CHECK", "j-2", "still reading", {}, 200), called("DONE", "j-2", "", nothingFor("r-b", "Did it anyway."), 210), called("CHECK", "j-9", "", {}, 220)]
  expect(answers_Worked).toEqual(["TAKEN", "STILL_ON"])
  expect(state_Worked).toEqual({ kind: "BEING_WORKED_ON", taken: expect.any(Number), heard: expect.any(Number), note: "reading README.md", givens: expect.any(Array) })
  expect(answer_Bare).toBe("REFUSED")
  expect(answers_Done).toEqual(["HANDED_BACK", "REFUSED"])
  expect([request_Done?.status, request_Done?.turns.map((turn) => [turn.kind, turn.text, turn.made.by])]).toEqual([{ kind: "ADDRESSED", answer: { kind: "NOTHING" } }, [["NOTE", "Nothing needs to change.", "AGENT"]]])
  expect(answer_Lapsed).toBe("LAPSED")
  expect(answers_Stopped).toEqual(["STOPPED", "STOPPED", "REFUSED"])
  expect(shell.state().jobs.map((job) => `${job.id} ${job.state.kind}`)).toEqual(["j-1 DONE", "j-2 CANCELLED"])
})

test("done on a job offered and never checked in on is refused, the agent told to take it first, as only a job taken is handed back, with a note to each request", () => {
  const { shell, agent } = wired()
  shell.handle({ kind: "DRAFT", request: madeOf("a"), isStarting: true, path: "README.md" })
  offered(agent, ANY, 0)
  const answer = agent.called({ kind_Call: "DONE", id_Job: "j-1", note: "", said: nothingFor("r-a", "Nothing needs to change."), copy: COPY_EMPTY, clashesOf: () => [], at: 10, command_Agent: COMMAND })
  expect([answer.kind, shell.jobOf("j-1")?.state.kind]).toEqual(["REFUSED", "QUEUED"])
})

test("a question asked within a job taken: refused blank, saying nothing of what it's on, though the job has one request, on a request not the job's, or on one with a question open; asked, given back its id, on the request it says, the agent's, the job keeping it and heard of; the job's questions read as they stand, the same each time, your answer with it once given", () => {
  const { shell, agent } = wired()
  shell.handle({ kind: "DRAFT", request: madeOf("a"), isStarting: false, path: "README.md" })
  shell.handle({ kind: "REQUEST", id_Task: "T-1", request: madeOf("b"), isStarting: false, path: "README.md" })
  shell.handle({ kind: "START", id_Task: "T-1", scope: { kind: "REQUESTS", ids_Request: ["r-a"] }, path: "README.md" })
  shell.handle({ kind: "START", id_Task: "T-1", scope: { kind: "REQUESTS", ids_Request: ["r-b"] }, path: "README.md" })
  const called = (kind_Call: "CHECK" | "ASK", id_Job: string, said: object, at: number) => agent.called({ kind_Call, id_Job, note: "", said, copy: COPY_EMPTY, clashesOf: () => [], at, command_Agent: COMMAND })
  offered(agent, ANY, 0)
  called("CHECK", "j-1", {}, 10)
  const questions_Taken = agent.questionsOf("j-1")
  const refusals = [
    called("ASK", "j-1", { question: " " }, 20),
    called("ASK", "j-1", { question: "Which?", request: "r-b" }, 20)
  ].map((answer) => answer.kind === "REFUSED" ? answer.issues : [answer.kind])
  const unsaid = called("ASK", "j-1", { question: "Every error, or one of each kind?" }, 30)
  const asked = called("ASK", "j-1", { question: "Every error, or one of each kind?", request: "r-a" }, 30)
  const again = called("ASK", "j-1", { question: "In order?", request: "r-a" }, 31)
  const state_Asked = shell.jobOf("j-1")?.state
  const questions_Asked = agent.questionsOf("j-1")
  const questions_Again = agent.questionsOf("j-1")
  shell.handle({ kind: "ANSWER", id_Task: "T-1", id_Question: "q-1", text: "Every one." })
  const questions_Answered = agent.questionsOf("j-1")
  expect([questions_Taken, refusals]).toEqual([[], [["say what you're asking", "say what it's on: --request <id>, this job's being r-a; --proposal <id>; --file <path>; or --task T-1"], ["request r-b isn't this job's: its requests are r-a"]]])
  expect(unsaid.kind === "REFUSED" ? unsaid.issues : unsaid.kind).toEqual(["say what it's on: --request <id>, this job's being r-a; --proposal <id>; --file <path>; or --task T-1"])
  expect([asked.kind, asked.kind === "ASKED" ? asked.question : null]).toEqual(["ASKED", "q-1"])
  expect(again.kind === "REFUSED" ? again.issues : again.kind).toEqual(["request r-a has a question open already, q-1: wait for its answer, or ask on something else"])
  expect([shell.jobOf("j-1")?.ids_Question, shell.taskOf("T-1")?.questions.map((question) => question.asked.by)]).toEqual([["q-1"], ["AGENT"]])
  expect(state_Asked?.kind === "BEING_WORKED_ON" ? state_Asked.heard : null).toBeGreaterThanOrEqual(30)
  expect(questions_Asked).toEqual([{ kind: "OPEN", id: "q-1", on: "request r-a", question: "Every error, or one of each kind?" }])
  expect(questions_Again).toEqual(questions_Asked)
  expect(questions_Answered).toEqual([{ kind: "ANSWERED", id: "q-1", on: "request r-a", question: "Every error, or one of each kind?", answer: "Every one." }])
})

test("a question asked of a job of several requests, without saying what it's on, refused, told what it can be on; saying which, asked on it", () => {
  const { shell, agent } = wired()
  shell.handle({ kind: "DRAFT", request: madeOf("a"), isStarting: false, path: "README.md" })
  shell.handle({ kind: "REQUEST", id_Task: "T-1", request: madeOf("b"), isStarting: false, path: "README.md" })
  shell.handle({ kind: "START", id_Task: "T-1", scope: { kind: "TASK" }, path: "README.md" })
  const called = (kind_Call: "CHECK" | "ASK", said: object) => agent.called({ kind_Call, id_Job: "j-1", note: "", said, copy: COPY_EMPTY, clashesOf: () => [], at: 10, command_Agent: COMMAND })
  offered(agent, ANY, 0)
  called("CHECK", {})
  const unsaid = called("ASK", { question: "Which first?" })
  const said = called("ASK", { question: "Which first?", request: "r-b" })
  expect(unsaid.kind === "REFUSED" ? unsaid.issues : unsaid.kind).toEqual(["say what it's on: --request <id>, this job's being r-a, r-b; --proposal <id>; --file <path>; or --task T-1"])
  expect([said.kind, shell.taskOf("T-1")?.questions.map((question) => question.on)]).toEqual(["ASKED", [{ kind: "REQUEST", id_Request: "r-b" }]])
})

test("a question on a level, asked within a job taken: on one of the task's files or the task, each a question of its own; refused on a proposal, a file or a task not the job's, or said on two things; read by what each's on, your answer with it; the job stopped, its open questions lapsed, yours", () => {
  const { shell, agent } = wired()
  shell.handle({ kind: "DRAFT", request: madeOf("a"), isStarting: true, path: "README.md" })
  const called = (kind_Call: "CHECK" | "ASK", said: object, at: number) => agent.called({ kind_Call, id_Job: "j-1", note: "", said, copy: COPY_EMPTY, clashesOf: () => [], at, command_Agent: COMMAND })
  offered(agent, ANY, 0)
  called("CHECK", {}, 10)
  const refusals = [
    called("ASK", { question: "Which?", proposal: "p-9" }, 20),
    called("ASK", { question: "Which?", file: "NOTES.md" }, 20),
    called("ASK", { question: "Which?", task: "T-9" }, 20),
    called("ASK", { question: "Which?", file: "README.md", task: "T-1" }, 20)
  ].map((answer) => answer.kind === "REFUSED" ? answer.issues : [answer.kind])
  const asked = [
    called("ASK", { question: "Rewrite the README's opening too?", file: "README.md" }, 30),
    called("ASK", { question: "Is the changelog this task's?", task: "T-1" }, 30),
    called("ASK", { question: "And its title?", file: "README.md" }, 40)
  ].map((answer) => answer.kind === "ASKED" ? answer.question : answer.kind)
  shell.handle({ kind: "ANSWER", id_Task: "T-1", id_Question: "q-1", text: "Only its first line." })
  const questions_Answered = agent.questionsOf("j-1")
  shell.handle({ kind: "STOP", id_Task: "T-1", scope: { kind: "TASK" } })
  expect(refusals).toEqual([["proposal p-9 isn't this task's: it has none"], ["file NOTES.md isn't this task's: its files are README.md"], ["task T-9 isn't this job's: its task is T-1"], ["say one thing it's on: a request, a proposal, a file or the task"]])
  expect(asked).toEqual(["q-1", "q-2", "q-3"])
  expect(questions_Answered).toEqual([
    { kind: "ANSWERED", id: "q-1", on: "file README.md", question: "Rewrite the README's opening too?", answer: "Only its first line." },
    { kind: "OPEN", id: "q-2", on: "the task", question: "Is the changelog this task's?" },
    { kind: "OPEN", id: "q-3", on: "file README.md", question: "And its title?" }
  ])
  expect(shell.taskOf("T-1")?.questions.map((question) => [question.id, question.state.kind === "LAPSED" ? `LAPSED ${question.state.stamp.by}` : question.state.kind])).toEqual([["q-1", "ANSWERED"], ["q-2", "LAPSED HUMAN"], ["q-3", "LAPSED HUMAN"]])
})

test("a hand back's notes read from its file, \"notes\" a list of each request's note: not a list, or one naming no request, said so", () => {
  const { shell, agent } = wired()
  shell.handle({ kind: "DRAFT", request: madeOf("a"), isStarting: true, path: "README.md" })
  offered(agent, ANY, 0)
  agent.called({ kind_Call: "CHECK", id_Job: "j-1", note: "starting", said: {}, copy: COPY_EMPTY, clashesOf: () => [], at: 10, command_Agent: COMMAND })
  const issuesOf = (said: object) => {
    const answer = agent.called({ kind_Call: "VERIFY", id_Job: "j-1", note: "", said, copy: COPY_EMPTY, clashesOf: () => [], at: 20, command_Agent: COMMAND })
    return answer.kind === "VERIFIED" ? answer.issues : [answer.kind]
  }
  const grouping = nothingFor("r-a", "Nothing needs to change.")
  expect(issuesOf(grouping)).toEqual([])
  expect(issuesOf({ ...grouping, notes: "Three." })).toContain("\"notes\" isn't a list")
  expect(issuesOf({ ...grouping, notes: [{ note: "Three." }] })).toContain("\"notes\" 1 names no request")
})

test("asked what it changed with its moves said, each change says its part in a move, the edits in the text one moves numbered after the rest; a move that can't be, said why; and every answer of what it changed telling the agent to say its moves, how each change reads, and how to read its changes itself, as units, a move's too, and in steps, where a stretch holds two ideas", () => {
  const { shell, agent } = wired()
  const textOf = (text: string) => ({ lines: parseTexts_Line(text), marks: [] })
  shell.handle({ kind: "OPEN_DOCUMENT", ending: "LF", path: "retry.js", text: textOf("function attempts() {\n  return 5\n}\n\nexport async function retry(fn) {\n  for (let attempt = 0; attempt < attempts(); attempt += 1) {\n    try {\n      return await fn()\n    } catch {\n      await sleep(100)\n    }\n  }\n}\n\nfunction sleep(ms) {\n  return new Promise((resolve) => setTimeout(resolve, ms))\n}\n"), isPresent: true })
  shell.handle({ kind: "DRAFT", request: madeOf("a"), isStarting: true, path: "README.md" })
  offered(agent, ANY, 0)
  const called = (kind_Call: "CHECK" | "CHANGES", said: object, copy: _Copy_Agent_) => agent.called({ kind_Call, id_Job: "j-1", note: "", said, copy, clashesOf: () => [], at: 10, command_Agent: COMMAND })
  called("CHECK", {}, COPY_EMPTY)
  const document = shell.documentOf("retry.js")
  const copy: _Copy_Agent_ = { path: "/copy", files: [{ given: { path: "retry.js", version: document.version, text_Document: document.text, ending: document.ending, proposed: [], sources: [], text: document.text, isPresent: true, frames: [] }, effect: { kind: "CHANGE" as const }, text_Copy: textOf("function sleep(ms) { // moved\n  return new Promise((resolve) => setTimeout(resolve, ms))\n}\n\nfunction attempts() {\n  return 5\n}\n\nexport async function retry(fn) {\n  for (let attempt = 0; attempt < attempts(); attempt += 1) {\n    try {\n      return await fn()\n    } catch {\n      await sleep(100)\n    }\n  }\n}\n") }], unplaceables: [], problems: [], structures: {} }
  const plain = called("CHANGES", {}, copy)
  const moved = called("CHANGES", { moves: [{ from: 2, to: 1 }] }, copy)
  const wrong = called("CHANGES", { moves: [{ from: 1, to: 1 }, { to: 2 }] }, copy)
  const listedOf = (answer: _Answer_Agent_) => answer.kind === "CHANGES" ? { stamp: answer.stamp, changes: answer.changes.map((change) => [change.number, change.move, change.lines, change.before.length, change.after]), issues: answer.issues } : answer.kind
  const SLEEP = "function sleep(ms) { // moved\n  return new Promise((resolve) => setTimeout(resolve, ms))\n}\n\n"
  expect(listedOf(plain)).toEqual({ stamp: "0547f316", changes: [[1, "", "1", 0, SLEEP], [2, "", "13–16", 83, ""]], issues: [] })
  expect(listedOf(moved)).toEqual({ stamp: "0547f316", changes: [[1, "move 2 to 1 puts its text here", "1", 0, SLEEP], [2, "move 2 to 1 takes its text from here", "13–16", 83, ""], [3, "an edit in the text move 2 to 1 moves", "15", 0, " // moved"]], issues: [] })
  expect(listedOf(wrong)).toEqual({ stamp: "0547f316", changes: [[1, "", "1", 0, SLEEP], [2, "", "13–16", 83, ""]], issues: ["move 2 isn't {\"from\": <the change taking its text out>, \"to\": <the change putting it in>}", "change 1 isn't only text taken out, so move 1 to 1 can't take its text from there", "change 1 is in more than one move, or both sides of one"] })
  expect(plain.kind === "CHANGES" && plain.next.includes("say every move, edited or not, under \"moves\"")).toBe(true)
  expect(plain.kind === "CHANGES" && plain.next.includes("{\"change\": 3, \"as\": \"rewritten\"}") && plain.next.includes("read them yourself, under \"units\"") && plain.next.includes("read its lines removed and new as units") && plain.next.includes("read it in steps, \"steps\" in place of its \"as\"") && plain.next.includes("put first what stands alone")).toBe(true)
})

test("asked what it changed in a file read by its syntax, each change says what it holds, each construct with a part in it, in order, its kind and type, what it takes out, puts in or moves there, and the change a moved part comes from or goes to; the moves found listed as the agent would say them, where they're whole changes a move can be reviewed as, a function moved to the file's end and edited; sleep's arrow function, moved into the new declaration, said in the change onAbort replaces it in, which is no whole move, as the user ruled, judging doctor's drawings, that a move inside a change is drawn as that change, where that change had been the arrow function alone, a move listed; and before that, where it had been told only each change's lines and texts, and every move left for it to find", () => {
  const textOf = (text: string) => ({ lines: parseTexts_Line(text), marks: [] })
  const answerOf = (path: string, text_Before: string, text_After: string) => {
    const { shell, agent } = wired()
    shell.handle({ kind: "OPEN_DOCUMENT", ending: "LF", path, text: textOf(text_Before), isPresent: true })
    shell.handle({ kind: "DRAFT", request: madeOf("a"), isStarting: true, path: "README.md" })
    offered(agent, ANY, 0)
    agent.called({ kind_Call: "CHECK", id_Job: "j-1", note: "", said: {}, copy: COPY_EMPTY, clashesOf: () => [], at: 10, command_Agent: COMMAND })
    const document = shell.documentOf(path)
    const files: _Copy_Agent_["files"] = [{ given: { path, version: document.version, text_Document: document.text, ending: document.ending, proposed: [], sources: [], text: document.text, isPresent: true, frames: [] }, effect: { kind: "CHANGE" }, text_Copy: textOf(text_After) }]
    const answer = agent.called({ kind_Call: "CHANGES", id_Job: "j-1", note: "", said: {}, copy: { path: "/copy", files, unplaceables: [], problems: [], structures: structuresReady }, clashesOf: () => [], at: 10, command_Agent: COMMAND })
    return answer.kind === "CHANGES" ? { holds: answer.changes.map((change) => [change.number, change.holds]), moves: answer.moves, next: answer.next } : { holds: [], moves: [], next: answer.kind }
  }
  const SLEEP_BEFORE = "function sleep(ms, signal) {\n  return new Promise((resolve, reject) => {\n    const timer = setTimeout(resolve, ms);\n    signal?.addEventListener(\"abort\", () => {\n      clearTimeout(timer);\n      reject(signal.reason);\n    }, { once: true });\n  });\n}\n"
  const SLEEP_AFTER = "function sleep(ms, signal) {\n  return new Promise((resolve, reject) => {\n    if (signal?.aborted) return reject(signal.reason);\n    const onAbort = () => {\n      clearTimeout(timer);\n      reject(signal.reason);\n    };\n    const timer = setTimeout(() => {\n      signal?.removeEventListener(\"abort\", onAbort);\n      resolve();\n    }, ms);\n    signal?.addEventListener(\"abort\", onAbort, { once: true });\n  });\n}\n"
  const ARROW = "\"() => {\\n      clearTimeout(timer);\\n      reject(signal.reason);\\n    }\""
  const sleep = answerOf("sleep.js", SLEEP_BEFORE, SLEEP_AFTER)
  expect(sleep.holds).toEqual([
    [1, [
      "new if statement: \"if (signal?.aborted) return reject(signal.reason);\" put in",
      "new lexical declaration: \"const onAbort =\" put in, \";\" put in",
      `moved arrow function: ${ARROW} moved in, from change 3`
    ]],
    [2, [
      "edited lexical declaration: \"resolve\" taken out, \"() => {\\n      signal?.removeEventListener(\\\"abort\\\", onAbort);\\n      resolve();\\n    }\" put in"
    ]],
    [3, [
      `moved arrow function: ${ARROW} moved out, to change 1`,
      "edited expression statement: \"onAbort\" put in"
    ]]
  ])
  expect(sleep.moves).toEqual([])
  expect(sleep.next).toContain("each change says what it holds, under \"holds\"")
  const moved = answerOf("order.js", "function a() {\n  return compute(1, 2, 3);\n}\n\nfunction b() {\n  return 2;\n}\n\nfunction c() {\n  return 3;\n}\n", "function b() {\n  return 2;\n}\n\nfunction c() {\n  return 3;\n}\n\nfunction a() {\n  return compute(1, 2, 4);\n}\n")
  expect(moved.holds).toEqual([
    [1, ["moved and edited function declaration: \"function a() {\\n  return compute(1, 2,\" moved out, \"3\" taken out, \");\\n}\" moved out, to change 2"]],
    [2, ["moved and edited function declaration: \"function a() {\\n  return compute(1, 2,\" moved in, \"4\" put in, \");\\n}\" moved in, from change 1"]]
  ])
  expect(moved.moves).toEqual([{ from: 1, to: 2 }])
  expect(moved.next).toContain("The moves doctor found, whole changes it can review as moves, are under \"moves\"")
})

test("the agent's side reads the core's state as it acts, never a copy told it, so a job started after it was made is offered with no word to it; and it answers from what came of what it sent: an offer or a check-in the core declines is refused, with why, never said taken", () => {
  const shell = new _Shell_({
    model_Shell: { model_Tasks: { tasks: [] }, model_Documents: { documents: [] }, jobs: [], renames: [], bases_Edit: new Map(), problems_Task: new Map() },
    clock: () => Date.now(),
    observers: [{ changed: () => {}, effected: () => {} }]
  })
  const sent: Array<string> = []
  let isDeclining = false
  const agent = new _Agent_({
    modelOf: () => shell.model_Shell,
    observers: [{ sent: (command_Shell) => {
      sent.push(command_Shell.kind)
      return isDeclining ? { kind: "DECLINED", reasons: ["the core said no"] } : shell.handle(command_Shell)
    } }]
  })
  shell.handle({ kind: "OPEN_DOCUMENT", ending: "LF", path: "README.md", text: { lines: parseTexts_Line("# retry\n"), marks: [] }, isPresent: true })
  shell.handle({ kind: "DRAFT", request: madeOf("a"), isStarting: true, path: "README.md" })
  isDeclining = true
  const offer_Declined = offered(agent, ANY, 0)
  isDeclining = false
  const offer = offered(agent, ANY, 10)
  isDeclining = true
  const answer_Declined = agent.called({ kind_Call: "CHECK", id_Job: "j-1", note: "starting", said: {}, copy: COPY_EMPTY, clashesOf: () => [], at: 20, command_Agent: COMMAND })
  expect([offer_Declined, offer, sent]).toEqual(["none", "j-1", ["OFFER", "OFFER", "TAKE"]])
  expect(answer_Declined.kind).toBe("REFUSED")
  expect(JSON.stringify(answer_Declined)).toContain("the core said no")
  expect(shell.jobOf("j-1")?.state.kind).toBe("QUEUED")
})
