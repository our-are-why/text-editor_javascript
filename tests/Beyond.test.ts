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
  textWith__Sources
} from "../source/core/documents/index.ts"
import {
  filesOf__Project,
  openedOf__Program
} from "../source/program/index.ts"

// an agent's changes to files beyond its job, edited since its copy was
// made: one doctor hadn't opened, edited by hand on disk, opened as the copy
// had it and your edit read in after; one doctor had open, edited in doctor;
// each change stated against the version the copy was made from and carried
// across your edit, landed where the agent put it, below the line you put in
// above it, never refused

const dir_Demos = await mkdtemp(join(tmpdir(), "doctor-beyond-"))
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
  code: number
}

const doctorIn = async (
  dir: string,
  ...args: Array<string>
): Promise<_Ran_Doctor_> => {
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
  return {
    answer: JSON.parse(out),
    code: await subprocess.exited
  }
}
await program.kept("README.md")
await program.kept("package.json")
const text_Retry = await Bun.file(join(dir_Demo, "retry.js")).text()
const text_Package = await Bun.file(join(dir_Demo, "package.json")).text()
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
const dir_Copy = String((await doctorIn(dir_Demo, "check", "j-1", "starting")).answer["copy"])
await Bun.write(join(dir_Copy, "retry.js"), text_Retry.replace("const ATTEMPTS = 5;", "const ATTEMPTS = 3;"))
await Bun.write(join(dir_Copy, "package.json"), text_Package.replace("\"0.1.0\"", "\"0.2.0\""))
await Bun.write(join(dir_Demo, "retry.js"), `// yours\n${text_Retry}`)
program.shell.handle({
  kind: "EDIT",
  path: "package.json",
  version: program.shell.documentOf("package.json").version,
  id_After: "test:yours",
  transaction: {
    steps: [
      {
        kind: "TEXT",
        id_Text: {
          kind: "DOCUMENT"
        },
        range: {
          from: {
            line: 1,
            offset: 0
          },
          to: {
            line: 1,
            offset: 0
          }
        },
        next: {
          lines: parseTexts_Line("  \"private\": true,\n"),
          marks: []
        }
      }
    ]
  },
  mode: {
    kind: "MANUAL"
  }
})
const ran_Changes = await doctorIn(dir_Copy, "changes", "j-1")
const path_Grouping = join(dir_Demos, "grouping.json")
await Bun.write(path_Grouping, JSON.stringify({
  stamp: ran_Changes.answer["stamp"],
  frames: [
    {
      path: "package.json",
      first: 1,
      last: 6,
      why: ""
    },
    {
      path: "retry.js",
      first: 4,
      last: 5,
      why: ""
    }
  ],
  notes: [
    {
      request: "r-1",
      note: "Three attempts, and the version bumped, as callers see the change."
    }
  ],
  proposals: [
    {
      title: "Bump the version",
      why: "Fewer attempts is a change callers see.",
      changes: [1],
      answers: ["r-1"]
    },
    {
      title: "Fewer attempts",
      why: "Five is too many.",
      changes: [2],
      answers: ["r-1"]
    }
  ]
}))
const ran_Verified = await doctorIn(dir_Copy, "verify", "j-1", path_Grouping)
const ran_Landed = await doctorIn(dir_Copy, "done", "j-1", path_Grouping)
const textOf__Landed = (path: string) => {
  const head = program.shell.taskOf("T-1")?.heads.find((head_Each) => head_Each.path === path)
  return flatOf__Text(textWith__Sources({
    model_TextEditor: {
      document: program.shell.documentOf(path).text,
      proposed: head?.proposed ?? []
    },
    sources: head?.proposed.map((changes_Source) => changes_Source.source) ?? []
  }))
}
const landed = {
  retry: textOf__Landed("retry.js"),
  package: textOf__Landed("package.json"),
  isDisk_Yours: await Bun.file(join(dir_Demo, "retry.js")).text() === `// yours\n${text_Retry}`
}
await program.stop()
await rm(
  dir_Demos,
  {
    recursive: true
  }
)

test("an agent's changes to files beyond its job, each edited since its copy was made, one by hand on disk and one in doctor, verified with no issue and landed, never refused", () => {
  expect([ran_Verified.answer["kind"], ran_Verified.answer["issues"]]).toEqual(["VERIFIED", []])
  expect(ran_Landed.answer["kind"]).toBe("HANDED_BACK")
})

test("each change carried across your edit since: retry.js's below the line you put in above it on disk, package.json's past the line you typed in doctor, the file on disk as you left it", () => {
  expect(landed.retry).toBe(`// yours\n${text_Retry.replace("const ATTEMPTS = 5;", "const ATTEMPTS = 3;")}`)
  expect(landed.package).toBe(text_Package.replace("{\n", "{\n  \"private\": true,\n").replace("\"0.1.0\"", "\"0.2.0\""))
  expect(landed.isDisk_Yours).toBe(true)
})
