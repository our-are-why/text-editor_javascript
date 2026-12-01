import {
  expect,
  test
} from "bun:test"
import {
  mkdtemp,
  rename,
  rm
} from "node:fs/promises"
import { tmpdir } from "node:os"
import { join } from "node:path"
import { madeOf__Demo } from "../scripts/demo.ts"
import { parseTexts_Line } from "../source/core/documents/index.ts"
import {
  filesOf__Project,
  openedOf__Program
} from "../source/program/index.ts"

// a file's line endings kept as they are, by doctor on a demo project: files
// ending their lines "\r\n", "\r", both "\r\n" and "\n", and with a form feed
// and a line separator inside their lines. Kept by doctor, a line typed in
// another file leaves every one of them as it was, byte for byte, where
// they'd been written over with "\n"; typed in, each written back with its
// own ending, the separators where they were, the mixed one with the ending
// it uses most; an agent's copy of one written as the file is, the copy as
// given; rewritten outside with "\n", read as ending so, never written back
// as it was, and typed in again, with "\n"; renamed outside, followed under
// its new name, as it is; and doctor stopped and opened again, every file
// still as it was

const dir_Demos = await mkdtemp(join(tmpdir(), "doctor-endings-"))
const dir_Demo = await madeOf__Demo({
  name_Sample: "retry",
  dir_Demos
})
const paths = {
  windows: "windows.txt",
  classic: "classic.txt",
  mixed: "mixed.txt",
  separators: "separators.txt"
}
const texts_Made = {
  windows: "one\r\ntwo\r\nthree\r\n",
  classic: "one\rtwo\rthree\r",
  mixed: "a\r\nb\nc\r\n",
  separators: "page one\fpage two\u2028still the first line\nnext\n"
}
for (const name of Object.keys(paths) as Array<keyof typeof paths>) await Bun.write(join(dir_Demo, paths[name]), texts_Made[name])
const openedOf = async () => await openedOf__Program({
  dir_Project: dir_Demo,
  files: await filesOf__Project({
    dir_Project: dir_Demo
  }),
  path_First: "README.md",
  dir_Copies: join(dir_Demos, "copies"),
  port: 0
})
let program = await openedOf()
for (const path of [
  ...Object.values(paths),
  "README.md"
]) await program.kept(path)
await program.settled()
const textsOf = async () => Object.fromEntries(await Promise.all(Object.entries(paths).map(async ([
  name,
  path
]) => [
  name,
  await Bun.file(join(dir_Demo, path)).text()
])))
let count_Typed = 0
const typedIn = (path: string, line: number, text: string) => {
  count_Typed += 1
  program.shell.handle({
    kind: "EDIT",
    path,
    version: program.shell.documentOf(path).version,
    id_After: `test:typed-${count_Typed}`,
    transaction: {
      steps: [
        {
          kind: "TEXT",
          id_Text: {
            kind: "DOCUMENT"
          },
          range: {
            from: {
              line,
              offset: 0
            },
            to: {
              line,
              offset: 0
            }
          },
          next: {
            lines: parseTexts_Line(text),
            marks: []
          }
        }
      ]
    },
    mode: {
      kind: "MANUAL"
    }
  })
}
// the watcher hearing a file changed outside, failing in five seconds if it
// never does
const heardOf = async (path: string, changed: () => Promise<unknown>) => {
  const hearing = program.watcher.heardOf(path)
  await changed()
  await Promise.race([
    hearing,
    Bun.sleep(5000).then(() => {
      throw new Error(`doctor never heard ${path} change`)
    })
  ])
  await program.settled()
}

typedIn("README.md", 0, "typed elsewhere\n")
await program.settled()
const texts_Elsewhere = await textsOf()

typedIn(paths.windows, 1, "x")
typedIn(paths.classic, 1, "x")
typedIn(paths.mixed, 1, "x")
typedIn(paths.separators, 1, "x")
await program.settled()
const texts_Typed = await textsOf()
const endings_Typed = Object.values(paths).map((path) => program.shell.documentOf(path).ending)

program.shell.handle({
  kind: "DRAFT",
  request: {
    id: "request-classic",
    notes: "Count to four.",
    aim: {
      kind: "DOCUMENT",
      path: paths.classic,
      words: {
        kind: "ALL"
      }
    }
  },
  isStarting: true,
  path: paths.classic
})
await program.settled()
const doctorIn = async (dir: string, ...args: Array<string>) => {
  const subprocess = Bun.spawn(
    [
      "bun",
      join(import.meta.dir, "doctor.ts"),
      ...args
    ],
    {
      cwd: dir,
      stdout: "pipe"
    }
  )
  const out = await new Response(subprocess.stdout).text()
  await subprocess.exited
  return JSON.parse(out) as Record<string, unknown>
}
await doctorIn(dir_Demo, "take")
const dir_Copy = String((await doctorIn(dir_Demo, "check", "j-1", "starting"))["copy"])
const copy_Classic = {
  isAsFile: await Bun.file(join(dir_Copy, paths.classic)).text() === await Bun.file(join(dir_Demo, paths.classic)).text(),
  diff: (await Bun.$`git -C ${dir_Copy} status --porcelain`.quiet().text()).trim()
}

await heardOf(paths.windows, () => Bun.write(join(dir_Demo, paths.windows), "one\nxtwo\nthree\n"))
const outside = {
  ending: program.shell.documentOf(paths.windows).ending,
  text: await Bun.file(join(dir_Demo, paths.windows)).text()
}
typedIn(paths.windows, 2, "y")
await program.settled()
const text_Typed_Outside = await Bun.file(join(dir_Demo, paths.windows)).text()

await heardOf(paths.mixed, () => rename(join(dir_Demo, paths.mixed), join(dir_Demo, "moved.txt")))
const moved = {
  isFollowed: program.shell.isKept("moved.txt") && program.shell.documentOf("moved.txt").isPresent,
  ending: program.shell.isKept("moved.txt") ? program.shell.documentOf("moved.txt").ending : null,
  text: await Bun.file(join(dir_Demo, "moved.txt")).text()
}

const paths_Now = [
  paths.windows,
  paths.classic,
  "moved.txt",
  paths.separators
]
const textsOf_Now = async () => await Promise.all(paths_Now.map((path) => Bun.file(join(dir_Demo, path)).text()))
// each file's ending, as doctor has it, or that it isn't kept
const endingsOf_Now = () => paths_Now.map((path) => program.shell.isKept(path) ? program.shell.documentOf(path).ending : "not kept")
const texts_Stopped = await textsOf_Now()
const endings_Stopped = endingsOf_Now()
await program.stop()
program = await openedOf()
await program.settled()
const texts_Opened = await textsOf_Now()
const endings_Opened = endingsOf_Now()
await program.stop()
await rm(
  dir_Demos,
  {
    recursive: true
  }
)

test("a line typed in another file leaves every kept file as it was, byte for byte, whatever its lines end with", () => {
  expect(texts_Elsewhere).toEqual(texts_Made)
})

test("a file typed in written back with its own ending, the separators inside its lines where they were; one whose lines end more than one way, with the ending it uses most", () => {
  expect(texts_Typed).toEqual({
    windows: "one\r\nxtwo\r\nthree\r\n",
    classic: "one\rxtwo\rthree\r",
    mixed: "a\r\nxb\r\nc\r\n",
    separators: "page one\fpage two\u2028still the first line\nxnext\n"
  })
  expect(endings_Typed).toEqual([
    "CRLF",
    "CR",
    "CRLF",
    "LF"
  ])
})

test("an agent's copy of a file written as the file is, its lines' endings and all, the copy as it was given", () => {
  expect(copy_Classic).toEqual({
    isAsFile: true,
    diff: ""
  })
})

test("a file rewritten outside with other endings read as ending so, not written back as it was, and typed in again written with them", () => {
  expect(outside).toEqual({
    ending: "LF",
    text: "one\nxtwo\nthree\n"
  })
  expect(text_Typed_Outside).toBe("one\nxtwo\nythree\n")
})

test("a file renamed outside followed under its new name, its ending with it, as it is", () => {
  expect(moved).toEqual({
    isFollowed: true,
    ending: "CRLF",
    text: "a\r\nxb\r\nc\r\n"
  })
})

test("doctor stopped and opened again: every file as it was, each document's ending kept", () => {
  expect(texts_Opened).toEqual(texts_Stopped)
  expect(endings_Opened).toEqual([
    "LF",
    "CR",
    "CRLF",
    "LF"
  ])
  expect(endings_Stopped).toEqual(endings_Opened)
})
