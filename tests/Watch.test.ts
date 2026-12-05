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
import { onFile } from "./threads.ts"

// a file doctor keeps, edited by hand in the project while a task has two
// proposals on it, one on the line you edit: noticed by doctor's watcher
// and read in, the document your text, both proposals carried across your
// edit, the one on your line stale, written on what was there before, as
// the editor draws it hatched, the other not, the file as you left it,
// never written over; and a file it keeps deleted by hand, the document
// absent, the file never written again, the project's files listed without
// it; and the race, held still: a line typed in doctor's editor while the
// watcher's check is reading the file, after it's read the text from before
// it, doctor's copy and its record of what it last wrote changing, the
// write queued behind the check; the check, finding the record changed
// since it noted it, leaving the file alone, so the keystroke's never
// undone, the typed text written once the check's done, and kept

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
  boxed: { kind: "COMPARED" as const },
  kind: "REPLACE",
  reading: "EDITED",
  within: [],
  kept: {
    kind: "COMPARED" as const
  },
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
        changes: onFile([
          replaceOf(3, 17, 18, "3")
        ]),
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
        changes: onFile([
          replaceOf(4, 17, 20, "50")
        ]),
        ids_Request: ["r-1"]
      }
    ],
    nothings: [], notes: [],
    frames: []
  }
})
const text_Yours = text_Retry.replace("const ATTEMPTS = 5;", "const ATTEMPTS = 4;")
const hearing_Yours = program.watcher.heardOf("retry.js")
await Bun.write(join(dir_Demo, "retry.js"), text_Yours)
await hearing_Yours
await program.settled()
const head_Read = program.shell.taskOf("T-1")?.heads.find((head) => head.path === "retry.js")
const read = {
  isDocument_Yours: flatOf__Text(program.shell.documentOf("retry.js").text) === text_Yours,
  proposed: head_Read?.proposed.map((changes_Source) => [changes_Source.source, changes_Source.changes.length]),
  stale: head_Read?.stale.map((stale_Source) => [stale_Source.source, stale_Source.changes_Stale.length]),
  isDisk_Yours: await Bun.file(join(dir_Demo, "retry.js")).text() === text_Yours
}
const hearing_Gone = program.watcher.heardOf("README.md")
await rm(join(dir_Demo, "README.md"))
await hearing_Gone
await program.settled()
const deleted = {
  isPresent: program.shell.documentOf("README.md").isPresent,
  isOnDisk: await Bun.file(join(dir_Demo, "README.md")).exists(),
  isListed: program.files.includes("README.md")
}
const text_Typed = `// typed\n${flatOf__Text(program.shell.documentOf("retry.js").text)}`
const textOf_Disk = program.textOf.bind(program)
let isTyped = false
program.textOf = async (path: string) => {
  const text = await textOf_Disk(path)
  if (path === "retry.js" && !isTyped) {
    isTyped = true
    program.shell.handle({
      kind: "EDIT",
      path: "retry.js",
      version: program.shell.documentOf("retry.js").version,
      id_After: "test:typed",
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
              lines: parseTexts_Line("// typed\n"),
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
  return text
}
const settled = () => program.settled()
program.writing = program.writing.then(() => program.reconciled())
await settled()
program.textOf = textOf_Disk
const raced = {
  isTyped,
  isDocument_Typed: flatOf__Text(program.shell.documentOf("retry.js").text) === text_Typed,
  isDisk_Typed: await Bun.file(join(dir_Demo, "retry.js")).text() === text_Typed
}
const text_Apart = flatOf__Text(program.shell.documentOf("retry.js").text)
let released = () => {}
const gate = new Promise<void>((resolve) => {
  released = resolve
})
program.writing = program.writing.then(() => gate)
program.shell.handle({
  kind: "EDIT",
  path: "retry.js",
  version: program.shell.documentOf("retry.js").version,
  id_After: "test:doctor",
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
          lines: parseTexts_Line("// in doctor\n"),
          marks: []
        }
      }
    ]
  },
  mode: {
    kind: "MANUAL"
  }
})
const hearing_Outside = program.watcher.heardOf("retry.js")
await Bun.write(join(dir_Demo, "retry.js"), `${text_Apart}// outside\n`)
await hearing_Outside
released()
await settled()
const text_Both = `// in doctor\n${text_Apart}// outside\n`
const both = {
  isDocument_Both: flatOf__Text(program.shell.documentOf("retry.js").text) === text_Both,
  isDisk_Both: await Bun.file(join(dir_Demo, "retry.js")).text() === text_Both
}
const text_Finished = `${text_Both}// end\n`
let isTruncated_Read = false
program.textOf = async (path: string) => {
  if (path !== "retry.js" || isTruncated_Read) return await textOf_Disk(path)
  isTruncated_Read = true
  return `${text_Both.split("\n").slice(0, 3).join("\n")}\n`
}
await Bun.write(join(dir_Demo, "retry.js"), text_Finished)
program.queued("retry.js")
await settled()
program.textOf = textOf_Disk
const head_Finished = program.shell.taskOf("T-1")?.heads.find((head) => head.path === "retry.js")
const finished = {
  isTruncated_Read,
  isDocument_Finished: flatOf__Text(program.shell.documentOf("retry.js").text) === text_Finished,
  changes_Delay: head_Finished?.proposed.find((changes_Source) => changes_Source.source === "j-1.2")?.changes.length,
  isStale_Delay: head_Finished?.stale.some((stale_Source) => stale_Source.source === "j-1.2")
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

test("a line typed in doctor while its check reads the file, after it's read the text from before it: the disk still what doctor last saw, so the change is doctor's, and the typed line written, never undone", () => {
  expect(raced).toEqual({
    isTyped: true,
    isDocument_Typed: true,
    isDisk_Typed: true
  })
})

test("a line typed in doctor and one written by another tool, both before doctor's written its: the two merged, doctor's and the tool's, in doctor's copy and on disk", () => {
  expect(both).toEqual({
    isDocument_Both: true,
    isDisk_Both: true
  })
})

test("a file read half written, cut short: never read in till it holds still, so the proposal on a line it cut is neither stale nor dropped; the whole file read once it's done", () => {
  expect(finished).toEqual({
    isTruncated_Read: true,
    isDocument_Finished: true,
    changes_Delay: 1,
    isStale_Delay: false
  })
})
