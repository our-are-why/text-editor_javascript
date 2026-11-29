import {
  expect,
  test
} from "bun:test"
import {
  appendFile,
  mkdtemp,
  rm
} from "node:fs/promises"
import { tmpdir } from "node:os"
import { join } from "node:path"
import { madeOf__Demo } from "../scripts/demo.ts"
import {
  parseTexts_Line,
  flatOf__Text
} from "../source/core/documents/index.ts"
import {
  filesOf__Project,
  openedOf__Program
} from "../source/program/index.ts"

// a file doctor keeps, written by another tool for two and a half seconds
// without stopping: read again only as the watcher says it's gone quiet, or
// as the look over the project it makes at least once a second comes, never
// polled;
// lines typed in doctor in another file meanwhile each written at once,
// the write queue never held up waiting on the first; and once the tool's done,
// the file read in whole

const dir_Demos = await mkdtemp(join(tmpdir(), "doctor-quiet-"))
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
await program.kept("retry.js")
await program.kept("README.md")
const textOf_Disk = program.textOf.bind(program)
let count_Reads = 0
program.textOf = async (path: string) => {
  if (path === "retry.js") count_Reads += 1
  return await textOf_Disk(path)
}
let isWriting = true
const writingTool = (async () => {
  for (let index = 0; isWriting; index += 1) {
    await appendFile(join(dir_Demo, "retry.js"), `// ${index}\n`)
    await Bun.sleep(20)
  }
})()
await Bun.sleep(1500)
let ms_Written = 0
for (let index = 0; index < 10; index += 1) {
  program.shell.handle({
    kind: "EDIT",
    path: "README.md",
    version: program.shell.documentOf("README.md").version,
    id_After: `test:typed-${index}`,
    transaction: {
      steps: [
        {
          kind: "TEXT",
          id_Text: {
            kind: "DOCUMENT"
          },
          range: {
            from: {
              line: 0,
              offset: 0
            },
            to: {
              line: 0,
              offset: 0
            }
          },
          next: {
            lines: parseTexts_Line("typed\n"),
            marks: []
          }
        }
      ]
    },
    mode: {
      kind: "MANUAL"
    }
  })
  const at_Typed = performance.now()
  await program.writing
  ms_Written = Math.max(
    ms_Written,
    performance.now() - at_Typed
  )
  await Bun.sleep(37)
}
const isWritten = (await Bun.file(join(dir_Demo, "README.md")).text()).startsWith("typed\n".repeat(10))
await Bun.sleep(1000)
isWriting = false
await writingTool
const count_Writing = count_Reads
for (let index = 0; index < 3; index += 1) {
  let writing = program.writing
  await writing
  while (writing !== program.writing) {
    writing = program.writing
    await writing
  }
  await Bun.sleep(300)
}
const isRead_Whole = flatOf__Text(program.shell.documentOf("retry.js").text) === await Bun.file(join(dir_Demo, "retry.js")).text()
await program.stop()
await rm(
  dir_Demos,
  {
    recursive: true
  }
)

test("a kept file written to without stopping for two and a half seconds, read again only as the watcher says it's quiet or the look at least once a second comes, never polled", () => {
  expect(count_Writing).toBeLessThan(6)
})

test("lines typed in doctor in another file meanwhile each written at once, the write queue not held up by the first", () => {
  expect(isWritten).toBe(true)
  expect(ms_Written).toBeLessThan(20)
})

test("once the tool's done, the file read in whole", () => {
  expect(isRead_Whole).toBe(true)
})
