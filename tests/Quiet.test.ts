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
// lines typed in doctor in another file meanwhile each written while the
// tool's still writing the first, the write queue never held up waiting on
// it to go quiet, which it can't till the tool stops; and once the tool's
// done, the file read in whole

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
let isWritten_Meanwhile = true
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
  // held up behind the first file's wait for quiet, a write can't land
  // till the tool stops, after these, so a deadline far past any load
  // tells it from one that's only slow
  const isWritten_Each = await Promise.race([
    program.writing.then(() => isWriting),
    Bun.sleep(5_000).then(() => false)
  ])
  isWritten_Meanwhile = isWritten_Meanwhile && isWritten_Each
  await Bun.sleep(37)
}
const isWritten = (await Bun.file(join(dir_Demo, "README.md")).text()).startsWith("typed\n".repeat(10))
await Bun.sleep(1000)
isWriting = false
await writingTool
const count_Writing = count_Reads
await program.settled()
const isRead_Whole = flatOf__Text(program.shell.documentOf("retry.js").text) === await Bun.file(join(dir_Demo, "retry.js")).text()
await program.stop()
await rm(
  dir_Demos,
  {
    recursive: true
  }
)

test("a kept file written to without stopping for two and a half seconds, read again only as the watcher says it's quiet or the look at least once a second comes, never polled: a few reads, where read at each write it'd be over a hundred, polled every tenth of a second some thirty, with room for a loaded machine's writes to fall quiet now and then", () => {
  expect(count_Writing).toBeLessThan(12)
})

test("lines typed in doctor in another file meanwhile each written while the tool's still writing the first, the write queue not held up by it", () => {
  expect(isWritten).toBe(true)
  expect(isWritten_Meanwhile).toBe(true)
})

test("once the tool's done, the file read in whole", () => {
  expect(isRead_Whole).toBe(true)
})
