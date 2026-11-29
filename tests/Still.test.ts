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
  flatOf__Text,
  textWith__Sources
} from "../source/core/documents/index.ts"
import {
  filesOf__Project,
  openedOf__Program
} from "../source/program/index.ts"

// an agent's copy made from what doctor knows, and from files once they
// hold still: a file doctor keeps copied from its document, with a line
// typed in doctor not yet written, not from the disk, which holds a line
// written by another tool doctor hasn't read in; a log still being written
// as the copy's made copied once it's done, never cut short; a file written
// to without stopping copied as it last stood, so the copy's not held up by
// it; and the agent's change to the kept file, stated against the copy,
// landed across both lines, never refused

const dir_Demos = await mkdtemp(join(tmpdir(), "doctor-still-"))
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
const settled = async () => {
  for (let index = 0; index < 3; index += 1) {
    let writing = program.writing
    await writing
    while (writing !== program.writing) {
      writing = program.writing
      await writing
    }
    await Bun.sleep(300)
  }
}
await program.kept("README.md")
await program.kept("retry.js")
const text_Retry = await Bun.file(join(dir_Demo, "retry.js")).text()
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
await doctorIn(dir_Demo, "take")
let released = () => {}
const gate = new Promise<void>((resolve) => {
  released = resolve
})
program.writing = program.writing.then(() => gate)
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
const text_Doctor = flatOf__Text(program.shell.documentOf("retry.js").text)
await Bun.write(join(dir_Demo, "retry.js"), `${text_Retry}// outside\n`)
const lines_Log = Array.from(
  {
    length: 30
  },
  (_line, index) => `line ${index}\n`
)
const writingLog = (async () => {
  for (const line of lines_Log) {
    await appendFile(join(dir_Demo, "log.txt"), line)
    await Bun.sleep(20)
  }
})()
let isStreaming = true
const writingStream = (async () => {
  for (let index = 0; isStreaming; index += 1) {
    await appendFile(join(dir_Demo, "stream.txt"), `${index}\n`)
    await Bun.sleep(10)
  }
})()
await Bun.sleep(40)
const at_Check = performance.now()
const ran_Check = await doctorIn(dir_Demo, "check", "j-1", "starting")
const ms_Check = ran_Check.at - at_Check
const dir_Copy = String(ran_Check.answer["copy"])
const copied = {
  retry: await Bun.file(join(dir_Copy, "retry.js")).text(),
  log: await Bun.file(join(dir_Copy, "log.txt")).text(),
  isStream: (await Bun.file(join(dir_Copy, "stream.txt")).text()).length > 0
}
isStreaming = false
await writingLog
await writingStream
released()
await settled()
await Bun.write(join(dir_Copy, "retry.js"), text_Doctor.replace("const ATTEMPTS = 5;", "const ATTEMPTS = 3;"))
const ran_Changes = await doctorIn(dir_Copy, "changes", "j-1")
const path_Grouping = join(dir_Demos, "grouping.json")
await Bun.write(path_Grouping, JSON.stringify({
  stamp: ran_Changes.answer["stamp"],
  frames: [
    {
      path: "retry.js",
      first: 5,
      last: 6,
      why: ""
    }
  ],
  proposals: [
    {
      title: "Fewer attempts",
      why: "Five is too many.",
      changes: [1],
      answers: ["r-1"]
    }
  ]
}))
const ran_Landed = await doctorIn(dir_Copy, "done", "j-1", "Fewer.", path_Grouping)
const head = program.shell.taskOf("T-1")?.heads.find((head_Each) => head_Each.path === "retry.js")
const text_Landed = flatOf__Text(textWith__Sources({
  model_TextEditor: {
    document: program.shell.documentOf("retry.js").text,
    proposed: head?.proposed ?? []
  },
  sources: head?.proposed.map((changes_Source) => changes_Source.source) ?? []
}))
await program.stop()
await rm(
  dir_Demos,
  {
    recursive: true
  }
)

test("a file doctor keeps copied from its document, the line typed in doctor there before it's written, not the disk's, which holds a line doctor hasn't read in", () => {
  expect(copied.retry).toBe(text_Doctor)
})

test("a log still being written as the copy's made copied once it's done, never cut short; a file written to without stopping copied as it last stood, the copy not held up by it", () => {
  expect(copied.log).toBe(lines_Log.join(""))
  expect(copied.isStream).toBe(true)
  expect(ms_Check).toBeLessThan(3000)
})

test("the agent's change to the kept file, stated against its copy, landed across the line typed in doctor and the one written outside, never refused", () => {
  expect(ran_Landed.answer["kind"]).toBe("HANDED_BACK")
  expect(text_Landed).toBe(`// typed\n${text_Retry.replace("const ATTEMPTS = 5;", "const ATTEMPTS = 3;")}// outside\n`)
})
