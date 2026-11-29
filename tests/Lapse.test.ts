import {
  expect,
  setSystemTime,
  test
} from "bun:test"
import {
  mkdtemp,
  rm
} from "node:fs/promises"
import { tmpdir } from "node:os"
import { join } from "node:path"
import { madeOf__Demo } from "../scripts/demo.ts"
import { MS_LAPSE__OFFER } from "../source/agent/protocol/index.ts"
import {
  filesOf__Project,
  openedOf__Program
} from "../source/program/index.ts"

// an offer let go the moment it lapses, not after a guess past it: a job
// offered to one wait, the clock held a millisecond short of its lapse, a
// second wait looking and finding it still offered, never given it early;
// the clock stepped onto the lapse, the second wait given the job at once,
// its sleep having ended at the lapse, not run on to the end of its wait

const dir_Demos = await mkdtemp(join(tmpdir(), "doctor-lapse-"))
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

interface _Ran_Doctor_ {
  answer: Record<string, unknown>
  at: number
}

const doctorIn = async (
  dir: string,
  ...args: Array<string>
): Promise<_Ran_Doctor_> => {
  const subprocess = Bun.spawn(
    [
      "bun",
      join(import.meta.dir, "..", "source", "program", "doctor.ts"),
      ...args
    ],
    {
      cwd: dir,
      stdout: "pipe"
    }
  )
  const out = await new Response(subprocess.stdout).text()
  return {
    answer: JSON.parse(out),
    at: performance.now()
  }
}
const idOf__Job = (ran: _Ran_Doctor_) => (ran.answer["job"] as { id: string } | undefined)?.id
await program.kept("README.md")
program.shell.handle({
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
const at_Offered = Date.now()
setSystemTime(new Date(at_Offered))
const ran_First = await doctorIn(dir_Demo, "wait", "--for", "5")
setSystemTime(new Date(at_Offered + MS_LAPSE__OFFER - 1))
let isAnswered_Early = false
const waiting = doctorIn(dir_Demo, "wait", "--for", "3").then((ran) => {
  isAnswered_Early = true
  return ran
})
await Bun.sleep(600)
const isWaiting_Short = !isAnswered_Early
const at_Lapsed = performance.now()
setSystemTime(new Date(at_Offered + MS_LAPSE__OFFER))
const ran_Second = await waiting
setSystemTime()
await program.stop()
await rm(
  dir_Demos,
  {
    recursive: true
  }
)

test("a job offered to one wait, the clock held a millisecond short of its lapse: a second wait finds it still offered, and isn't given it early", () => {
  expect(idOf__Job(ran_First)).toBe("j-1")
  expect(isWaiting_Short).toBe(true)
})

test("the clock stepped onto the lapse: the second wait given the job at once, not at the end of its wait", () => {
  expect(idOf__Job(ran_Second)).toBe("j-1")
  expect(ran_Second.at - at_Lapsed).toBeLessThan(400)
})
