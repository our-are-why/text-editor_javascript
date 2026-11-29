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
import {
  filesOf__Project,
  openedOf__Program
} from "../source/program/index.ts"
import { claimedOf__Project } from "../source/program/Program.ts"

// one doctor to a project: its .doctor claimed with a lock made only if
// there's none, holding the process's id and the port it listens on while
// it holds it; a second claim told it's held, and by whom; two at once, one
// getting it; a lock whose process is gone taken over, and one whose
// process is alive but listens for no claim, as when its id's been given to
// another, taken over too; opening a held project refused, and doctor open
// saying where the one that's open is, its own exit code telling VS Code to
// wait for it; the lock gone once doctor stops, so the project opens again

const dir_Demos = await mkdtemp(join(tmpdir(), "doctor-claim-"))
const dir_Demo = await madeOf__Demo({
  name_Sample: "retry",
  dir_Demos
})
const dir_Both = await madeOf__Demo({
  name_Sample: "retry",
  dir_Demos: await mkdtemp(join(dir_Demos, "both-"))
})
const dir_Stale = await madeOf__Demo({
  name_Sample: "retry",
  dir_Demos: await mkdtemp(join(dir_Demos, "stale-"))
})
const claimed_First = await claimedOf__Project({
  dir_Project: dir_Both
})
const claimed_Second = await claimedOf__Project({
  dir_Project: dir_Both
})
await rm(join(dir_Both, ".doctor", "lock"))
const claimed_Together = await Promise.all([0, 1, 2].map(() => claimedOf__Project({
  dir_Project: dir_Both
})))
const exited = Bun.spawn(["bun", "-e", ""])
await exited.exited
await Bun.write(join(dir_Stale, ".doctor", "lock"), `${exited.pid}\n`)
const claimed_Stale = await claimedOf__Project({
  dir_Project: dir_Stale
})
const dir_Alive = await madeOf__Demo({
  name_Sample: "retry",
  dir_Demos: await mkdtemp(join(dir_Demos, "alive-"))
})
const listener_Gone = Bun.listen({
  hostname: "127.0.0.1",
  port: 0,
  socket: {
    data: () => {}
  }
})
const port_Gone = listener_Gone.port
listener_Gone.stop(true)
await Bun.write(join(dir_Alive, ".doctor", "lock"), `${process.pid} ${port_Gone}\n`)
const claimed_Alive = await claimedOf__Project({
  dir_Project: dir_Alive
})
const port_First = claimed_First.kind === "CLAIMED" ? claimed_First.lock.listener.port : 0
for (const claim of [claimed_First, ...claimed_Together, claimed_Stale, claimed_Alive]) {
  if (claim.kind === "CLAIMED") claim.lock.closed()
}
const files = await filesOf__Project({
  dir_Project: dir_Demo
})
const program = await openedOf__Program({
  dir_Project: dir_Demo,
  files,
  path_First: "README.md",
  dir_Copies: join(dir_Demos, "copies"),
  port: 0
})
const refused = await openedOf__Program({
  dir_Project: dir_Demo,
  files,
  path_First: "README.md",
  dir_Copies: join(dir_Demos, "copies-again"),
  port: 0
}).then(() => "opened", (error: unknown) => error instanceof Error ? error.message : String(error))
const opened_Again = Bun.spawn(["bun", join(import.meta.dir, "..", "source", "program", "doctor.ts"), "open", dir_Demo], { stdout: "pipe" })
const out_Again = await new Response(opened_Again.stdout).text()
const code_Again = await opened_Again.exited
const page_Open = `${program.server.url}?token=${program.token_Page}`
await program.stop()
const isLock_Gone = !(await Bun.file(join(dir_Demo, ".doctor", "lock")).exists())
const program_Next = await openedOf__Program({
  dir_Project: dir_Demo,
  files,
  path_First: "README.md",
  dir_Copies: join(dir_Demos, "copies"),
  port: 0
})
await program_Next.stop()
await rm(
  dir_Demos,
  {
    recursive: true
  }
)

test("a project claimed by one, a second claim told it's held, by which process and where it listens; three at once, one claiming it", () => {
  expect(claimed_First.kind).toBe("CLAIMED")
  expect(claimed_Second).toEqual({ kind: "HELD", pid: process.pid, port: port_First })
  expect(claimed_Together.filter((claim) => claim.kind === "CLAIMED").length).toBe(1)
})

test("a lock whose process is gone taken over, and one whose process is alive but listens for no claim", () => {
  expect(claimed_Stale.kind).toBe("CLAIMED")
  expect(claimed_Alive.kind).toBe("CLAIMED")
})

test("opening a project doctor's open on refused; doctor open saying where the open one is, and exiting with the code VS Code waits on", () => {
  expect(refused).toStartWith("doctor's already open on")
  expect(code_Again).toBe(3)
  expect(out_Again).toContain(page_Open)
})

test("doctor stopped, its lock gone, and the project opens again", () => {
  expect(isLock_Gone).toBe(true)
  expect(program_Next.dir_Project).toBe(dir_Demo)
})
