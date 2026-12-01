import {
  expect,
  test
} from "bun:test"
import {
  mkdtemp,
  rm,
  writeFile,
  stat,
  mkdir
} from "node:fs/promises"
import { tmpdir } from "node:os"
import {
  join,
  delimiter
} from "node:path"
import {
  commandWritten__Terminals,
  NAME_COMMAND
} from "../vscode/Command_VsCode.ts"

// doctor's command as the extension writes it for VS Code's terminals: a
// script named doctor, executable, running the program it's given with Bun
// and every word it's given, as given, the program's path quoted for the
// shell whatever's in it, a space or a quote; and its folder put first on
// the terminals' path, said so in the collection's description

const dir_Test = await mkdtemp(join(tmpdir(), "doctor-command-"))
// a program in a folder whose name a shell would split or end, saying the
// words it's run with
const dir_Program = join(dir_Test, "a folder, it's")
await mkdir(dir_Program)
const path_Program = join(dir_Program, "program.ts")
await writeFile(path_Program, "console.log(JSON.stringify(process.argv.slice(2)))\n")
const dir_Command = join(dir_Test, "command")
const prepended: Array<[string, string]> = []
const collection = {
  description: undefined as string | undefined,
  prepend: (variable: string, value: string) => {
    prepended.push([
      variable,
      value
    ])
  }
}
commandWritten__Terminals({
  dir_Command,
  path_Program,
  collection: collection as never
})
const path_Command = join(dir_Command, NAME_COMMAND)
const mode = (await stat(path_Command)).mode
const run = Bun.spawn(
  [
    path_Command,
    "check",
    "job-1",
    "two words",
    "it's \"quoted\""
  ],
  {
    stdout: "pipe"
  }
)
const said = await new Response(run.stdout).text()
const code = await run.exited
await rm(
  dir_Test,
  {
    recursive: true
  }
)

test("a script named doctor, executable, running the program with Bun and every word it's given as given, the program's path quoted whatever's in it", () => {
  expect(mode & 0o111).toBe(0o111)
  expect(code).toBe(0)
  expect(JSON.parse(said)).toEqual([
    "check",
    "job-1",
    "two words",
    "it's \"quoted\""
  ])
})

test("its folder put first on the terminals' path, the collection describing why", () => {
  expect(prepended).toEqual([
    [
      "PATH",
      `${dir_Command}${delimiter}`
    ]
  ])
  expect(collection.description).toContain("agent")
})
