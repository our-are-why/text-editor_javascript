import {
  expect,
  mock,
  test
} from "bun:test"
import {
  mkdir,
  mkdtemp,
  rename,
  rm,
  writeFile
} from "node:fs/promises"
import { tmpdir } from "node:os"
import { join } from "node:path"
import { madeOf__Demo } from "../scripts/demo.ts"
import { isAlive__Process } from "../source/program/Program.ts"

// doctor open saying how it went the moment it knows, as one line of JSON
// when asked, as VS Code asks: open, with its endpoint, as written to
// .doctor/; refused, with doctor's own words for why; held by a doctor still
// opening, waiting for it, watching .doctor/, and answering with the open
// one's endpoint the moment it's written; held by one that dies before it's
// open, taking the project over and opening it itself. And VS Code's
// adapter reading that answer in place of polling for the endpoint: a
// doctor started and its endpoint given, a second start given the same one,
// a refusal given in doctor's words

mock.module(
  "vscode",
  () => ({})
)
const { startedOf__Doctor } = await import("../vscode/Adapter.ts")

const PATH_DOCTOR = join(import.meta.dir, "..", "source", "program", "doctor.ts")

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
const heldIn = async (dir: string, pid: number) => {
  await mkdir(
    join(dir, ".doctor"),
    {
      recursive: true
    }
  )
  await writeFile(join(dir, ".doctor", "lock"), `${pid}\n`)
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
const sleeper_Starting = Bun.spawn(["sleep", "30"])
await heldIn(dir_Starting, sleeper_Starting.pid)
const opening_Starting = openingIn(dir_Starting)
const isAnswered_Early = await isAnsweredBy(opening_Starting.answered, 800)
const endpoint_Starting = {
  address: "http://127.0.0.1:9/",
  token_Page: "page",
  token_Agent: "agent",
  pid: sleeper_Starting.pid
}
await writeFile(join(dir_Starting, ".doctor", "endpoint.json.writing"), JSON.stringify(endpoint_Starting))
const at_Written = performance.now()
await rename(join(dir_Starting, ".doctor", "endpoint.json.writing"), join(dir_Starting, ".doctor", "endpoint.json"))
const answered_Starting = await opening_Starting.answered
const code_Starting = await opening_Starting.subprocess.exited
sleeper_Starting.kill()

const dir_Dying = await demoOf("dying")
const sleeper_Dying = Bun.spawn(["sleep", "30"])
await heldIn(dir_Dying, sleeper_Dying.pid)
const opening_Dying = openingIn(dir_Dying)
const isAnswered_Alive = await isAnsweredBy(opening_Dying.answered, 600)
sleeper_Dying.kill()
const answered_Dying = await opening_Dying.answered
const text_Lock_Dying = await Bun.file(join(dir_Dying, ".doctor", "lock")).text()
opening_Dying.subprocess.kill("SIGINT")
await opening_Dying.subprocess.exited

const dir_Started = await demoOf("started")
const endpoint_Started = await startedOf__Doctor({
  dir_Project: dir_Started,
  path_Program: PATH_DOCTOR
})
const isAnswering_Started = await fetch(endpoint_Started.address).then((response) => response.ok, () => false)
const endpoint_Again = await startedOf__Doctor({
  dir_Project: dir_Started,
  path_Program: PATH_DOCTOR
})
await stopped(endpoint_Started.pid)
const refused_Started = await startedOf__Doctor({
  dir_Project: dir_Loose,
  path_Program: PATH_DOCTOR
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

test("held by a doctor still opening: waits for it, then answers with the open one's endpoint the moment it's written, exiting with 3", () => {
  expect(isAnswered_Early).toBe(false)
  expect(answered_Starting.answer).toEqual({
    kind: "HELD",
    endpoint: endpoint_Starting
  })
  expect(answered_Starting.at - at_Written).toBeLessThan(100)
  expect(code_Starting).toBe(3)
})

test("held by one that dies before it's open: the project taken over and opened", () => {
  expect(isAnswered_Alive).toBe(false)
  expect(answered_Dying.answer["kind"]).toBe("OPEN")
  expect(text_Lock_Dying).toBe(`${opening_Dying.subprocess.pid}\n`)
})

test("VS Code's adapter given the endpoint of the doctor it starts, the same one starting it again, and a refusal in doctor's words", () => {
  expect(isAnswering_Started).toBe(true)
  expect(endpoint_Again).toEqual(endpoint_Started)
  expect(refused_Started).toStartWith(`doctor won't open on ${dir_Loose}: `)
  expect(refused_Started).toContain("isn't a git repository")
})
