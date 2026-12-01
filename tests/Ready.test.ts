import {
  expect,
  mock,
  test
} from "bun:test"
import {
  mkdtemp,
  readFile,
  rm,
  writeFile
} from "node:fs/promises"
import { watch } from "node:fs"
import { tmpdir } from "node:os"
import { join } from "node:path"
import { madeOf__Demo } from "../scripts/demo.ts"
import {
  claimedOf__Project,
  isAlive__Process
} from "../source/program/Program.ts"
import { STANDIN_VSCODE } from "./StandIn_VsCode.ts"
import { commandWritten__Terminals } from "../vscode/Command_VsCode.ts"

// doctor open saying how it went the moment it knows, as one line of JSON
// when asked, as VS Code asks: open, with its endpoint, as written to
// .doctor/; refused, with doctor's own words for why; held by a doctor still
// opening, waiting for it on the socket its claim listens on, and answering
// with the open one's endpoint the moment it says it's open; held by one
// that dies before it's open, its socket closed as it dies, taking the
// project over at once and opening it itself. And VS Code's
// adapter reading that answer in place of polling for the endpoint: a
// doctor started and its endpoint given, a second start given the same one,
// a refusal given in doctor's words; the first started with doctor's
// command first on its path, as VS Code's terminals have it, so what it
// tells an agent names the command doctor

// VS Code stood in for as every test loading the adapter stands it in
mock.module(
  "vscode",
  () => STANDIN_VSCODE
)
const { startedOf__Doctor } = await import("../vscode/Adapter.ts")

// doctor bound to this test's process, as every doctor a test starts in a
// process of its own is, so none outlives the run: tests/doctor.ts
const PATH_DOCTOR = join(import.meta.dir, "doctor.ts")

const PATH_BOUND = join(import.meta.dir, "bound.ts")

const PATH_PROGRAM = join(import.meta.dir, "..", "source", "program", "Program.ts")

interface _Answered_Open_ {
  answer: Record<string, unknown>
  at: number
}

const openingIn = (dir: string) => {
  const subprocess = Bun.spawn(
    [
      "bun",
      PATH_DOCTOR,
      "open",
      dir,
      "--json"
    ],
    {
      stdout: "pipe"
    }
  )
  const answered = (async (): Promise<_Answered_Open_> => {
    const reader = subprocess.stdout.getReader()
    let text = ""
    while (!text.includes("\n")) {
      const read = await reader.read()
      if (read.done) break
      text += new TextDecoder().decode(read.value)
    }
    reader.releaseLock()
    return {
      answer: JSON.parse(text.slice(0, text.indexOf("\n"))),
      at: performance.now()
    }
  })()
  return {
    subprocess,
    answered
  }
}
const stopped = async (pid: number) => {
  process.kill(
    pid,
    "SIGINT"
  )
  while (isAlive__Process({
    pid
  })) await Bun.sleep(20)
}
const isAnsweredBy = async (answered: Promise<_Answered_Open_>, ms: number) => await Promise.race([
  answered.then(() => true),
  Bun.sleep(ms).then(() => false)
])
// the moment the lock names the process, as the folder's watched; failing
// in ten seconds if it never does, rather than holding the run up
const claimedBy = async (dir: string, pid: number) => {
  const {
    promise,
    resolve,
    reject
  } = Promise.withResolvers<number>()
  const looked = async () => {
    const text_Lock = await readFile(join(dir, ".doctor", "lock"), "utf8").catch(() => "")
    if (text_Lock.startsWith(`${pid} `)) resolve(performance.now())
  }
  const watcher = watch(
    join(dir, ".doctor"),
    () => looked()
  )
  const timer = setTimeout(
    () => reject(new Error(`process ${pid} never claimed ${dir}`)),
    10_000
  )
  await looked()
  try {
    return await promise
  } finally {
    clearTimeout(timer)
    watcher.close()
  }
}
const dir_Demos = await mkdtemp(join(tmpdir(), "doctor-ready-"))
const demoOf = async (name: string) => await madeOf__Demo({
  name_Sample: "retry",
  dir_Demos: await mkdtemp(join(dir_Demos, `${name}-`))
})

const dir_Open = await demoOf("open")
const opening_Open = openingIn(dir_Open)
const answered_Open = await opening_Open.answered
const text_Endpoint = await Bun.file(join(dir_Open, ".doctor", "endpoint.json")).text()
opening_Open.subprocess.kill("SIGINT")
await opening_Open.subprocess.exited

const dir_Loose = await mkdtemp(join(dir_Demos, "loose-"))
await writeFile(join(dir_Loose, "notes.md"), "# notes\n")
const opening_Loose = openingIn(dir_Loose)
const answered_Loose = await opening_Loose.answered
const code_Loose = await opening_Loose.subprocess.exited

const dir_Starting = await demoOf("starting")
const claim_Starting = await claimedOf__Project({
  dir_Project: dir_Starting
})
const opening_Starting = openingIn(dir_Starting)
const isAnswered_Early = await isAnsweredBy(opening_Starting.answered, 800)
const endpoint_Starting = {
  address: "http://127.0.0.1:9/",
  token_Page: "page",
  token_Agent: "agent",
  pid: process.pid
}
const at_Opened = performance.now()
if (claim_Starting.kind === "CLAIMED") claim_Starting.lock.opened(JSON.stringify(endpoint_Starting))
const answered_Starting = await opening_Starting.answered
const code_Starting = await opening_Starting.subprocess.exited
if (claim_Starting.kind === "CLAIMED") claim_Starting.lock.closed()

const dir_Dying = await demoOf("dying")
const holder_Dying = Bun.spawn(
  [
    "bun",
    "-e",
    `const { boundTo__Parent } = await import(${JSON.stringify(PATH_BOUND)}); boundTo__Parent(); const { claimedOf__Project } = await import(${JSON.stringify(PATH_PROGRAM)}); await claimedOf__Project({ dir_Project: ${JSON.stringify(dir_Dying)} }); console.log("claimed")`
  ],
  {
    stdout: "pipe"
  }
)
const reader_Holder = holder_Dying.stdout.getReader()
await reader_Holder.read()
reader_Holder.releaseLock()
const opening_Dying = openingIn(dir_Dying)
const isAnswered_Alive = await isAnsweredBy(opening_Dying.answered, 800)
const claiming_Dying = claimedBy(dir_Dying, opening_Dying.subprocess.pid)
const at_Killed = performance.now()
holder_Dying.kill()
const at_Claimed_Dying = await claiming_Dying
const answered_Dying = await opening_Dying.answered
const text_Lock_Dying = await Bun.file(join(dir_Dying, ".doctor", "lock")).text()
opening_Dying.subprocess.kill("SIGINT")
await opening_Dying.subprocess.exited

const dir_Started = await demoOf("started")
// doctor's command written as the extension writes it, the terminals'
// collection stood in for
const dir_Command = join(dir_Demos, "command")
commandWritten__Terminals({
  dir_Command,
  path_Program: PATH_DOCTOR,
  collection: {
    description: undefined,
    prepend: () => {}
  } as never
})
const endpoint_Started = await startedOf__Doctor({
  dir_Project: dir_Started,
  path_Program: PATH_DOCTOR,
  dir$_Path: [
    dir_Command
  ]
})
const isAnswering_Started = await fetch(endpoint_Started.address).then((response) => response.ok, () => false)
// an agent's wait in the project, nothing to do yet: its next step as the
// started doctor says it
const waited_Started = Bun.spawn(
  [
    "bun",
    join(import.meta.dir, "..", "source", "program", "doctor.ts"),
    "wait",
    "--for",
    "1"
  ],
  {
    cwd: dir_Started,
    stdout: "pipe"
  }
)
const next_Started = JSON.parse(await new Response(waited_Started.stdout).text())["next"]
const endpoint_Again = await startedOf__Doctor({
  dir_Project: dir_Started,
  path_Program: PATH_DOCTOR,
  dir$_Path: []
})
await stopped(endpoint_Started.pid)
const refused_Started = await startedOf__Doctor({
  dir_Project: dir_Loose,
  path_Program: PATH_DOCTOR,
  dir$_Path: []
}).then(() => "started", (error: unknown) => error instanceof Error ? error.message : String(error))
await rm(
  dir_Demos,
  {
    recursive: true
  }
)

test("doctor open --json answers open the moment it is, with its endpoint as written to .doctor/", () => {
  expect(answered_Open.answer).toEqual({
    kind: "OPEN",
    endpoint: JSON.parse(text_Endpoint)
  })
  expect((answered_Open.answer["endpoint"] as { pid: number }).pid).toBe(opening_Open.subprocess.pid)
})

test("doctor open --json on a folder that isn't a git repository answers refused, in doctor's words, exiting with 1", () => {
  expect(answered_Loose.answer["kind"]).toBe("REFUSED")
  expect(String(answered_Loose.answer["why"])).toContain("isn't a git repository")
  expect(code_Loose).toBe(1)
})

test("held by a doctor still opening: waits for it, then answers with the open one's endpoint the moment it says it's open, exiting with 3", () => {
  expect(isAnswered_Early).toBe(false)
  expect(answered_Starting.answer).toEqual({
    kind: "HELD",
    endpoint: endpoint_Starting
  })
  expect(answered_Starting.at - at_Opened).toBeLessThan(100)
  expect(code_Starting).toBe(3)
})

test("held by one that dies before it's open: the project taken over the moment it dies, and opened", () => {
  expect(isAnswered_Alive).toBe(false)
  expect(at_Claimed_Dying - at_Killed).toBeLessThan(300)
  expect(answered_Dying.answer["kind"]).toBe("OPEN")
  expect(text_Lock_Dying).toStartWith(`${opening_Dying.subprocess.pid} `)
})

test("VS Code's adapter given the endpoint of the doctor it starts, the same one starting it again, and a refusal in doctor's words", () => {
  expect(isAnswering_Started).toBe(true)
  expect(endpoint_Again).toEqual(endpoint_Started)
  expect(refused_Started).toStartWith(`doctor won't open on ${dir_Loose}: `)
  expect(refused_Started).toContain("isn't a git repository")
})

test("started by VS Code's adapter with doctor's command first on its path, as the terminals have it: what it tells an agent names the command doctor, as an agent in a terminal runs it", () => {
  expect(next_Started).toBe("Nothing yet. Run `doctor wait --for 1` again.")
})
