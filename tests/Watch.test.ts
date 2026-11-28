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
  parseTexts_Line,
  flatOf__Text,
  type _Change_
} from "../source/core/documents/index.ts"
import {
  filesOf__Project,
  openedOf__Program
} from "../source/program/index.ts"

// a file doctor keeps, edited by hand in the project while a task has two
// proposals on it, one on the line you edit: noticed by doctor's watcher
// and read in, the document your text, both proposals carried across your
// edit, the one on your line stale, written on what was there before, as
// the editor draws it hatched, the other not, the file as you left it,
// never written over; and a file it keeps deleted by hand, the document absent,
// the file never written again, the project's files listed without it

const dir_Demos = await mkdtemp(join(tmpdir(), "doctor-watch-"))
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
const text_Retry = await Bun.file(join(dir_Demo, "retry.js")).text()
const replaceOf = (line: number, from: number, to: number, next: string): _Change_ => ({
  kind: "REPLACE",
  range: {
    from: {
      line,
      offset: from
    },
    to: {
      line,
      offset: to
    }
  },
  next: {
    lines: parseTexts_Line(next),
    marks: []
  }
})
program.shell.handle({
  kind: "DRAFT",
  request: {
    id: "r-1",
    notes: "Try fewer times, sooner.",
    aim: {
      kind: "DOCUMENT",
      path: "retry.js",
      words: {
        kind: "ALL"
      }
    }
  },
  isStarting: true,
  path: "retry.js"
})
program.shell.handle({
  kind: "TAKE",
  id_Job: "j-1",
  note: ""
})
program.shell.handle({
  kind: "HAND_BACK",
  id_Job: "j-1",
  landing: {
    proposals: [
      {
        id: "j-1.1",
        path: "retry.js",
        effect: {
          kind: "CHANGE"
        },
        title: "Fewer attempts",
        rationale: "Five is too many.",
        version: program.shell.documentOf("retry.js").version,
        changes: [
          replaceOf(3, 17, 18, "3")
        ],
        ids_Request: ["r-1"]
      },
      {
        id: "j-1.2",
        path: "retry.js",
        effect: {
          kind: "CHANGE"
        },
        title: "Wait less",
        rationale: "A tenth of a second is long.",
        version: program.shell.documentOf("retry.js").version,
        changes: [
          replaceOf(4, 17, 20, "50")
        ],
        ids_Request: ["r-1"]
      }
    ],
    nothings: [],
    frames: []
  },
  note: ""
})
const text_Yours = text_Retry.replace("const ATTEMPTS = 5;", "const ATTEMPTS = 4;")
await Bun.write(join(dir_Demo, "retry.js"), text_Yours)
await Bun.sleep(1000)
const head_Read = program.shell.taskOf("T-1")?.heads.find((head) => head.path === "retry.js")
const read = {
  isDocument_Yours: flatOf__Text(program.shell.documentOf("retry.js").text) === text_Yours,
  proposed: head_Read?.proposed.map((changes_Source) => [changes_Source.source, changes_Source.changes.length]),
  stale: head_Read?.stale.map((stale_Source) => [stale_Source.source, stale_Source.changes_Stale.length]),
  isDisk_Yours: await Bun.file(join(dir_Demo, "retry.js")).text() === text_Yours
}
await rm(join(dir_Demo, "README.md"))
await Bun.sleep(1000)
const deleted = {
  isPresent: program.shell.documentOf("README.md").isPresent,
  isOnDisk: await Bun.file(join(dir_Demo, "README.md")).exists(),
  isListed: program.files.includes("README.md")
}
await program.stop()
await rm(
  dir_Demos,
  {
    recursive: true
  }
)

test("a kept file edited by hand, read in: the document your text, both proposals carried across your edit, the one on the line you edited stale, the file never written over", () => {
  expect(read.isDocument_Yours).toBe(true)
  expect(read.proposed).toEqual([["j-1.1", 1], ["j-1.2", 1]])
  expect(read.stale).toEqual([["j-1.1", 1]])
  expect(read.isDisk_Yours).toBe(true)
})

test("a kept file deleted by hand: the document absent, the file never written again, the project's files listed without it", () => {
  expect(deleted).toEqual({
    isPresent: false,
    isOnDisk: false,
    isListed: false
  })
})
