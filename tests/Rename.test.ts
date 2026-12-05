import {
  expect,
  test
} from "bun:test"
import {
  mkdir,
  mkdtemp,
  rename,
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

// a file an agent renames in its copy, with a plain rename, not git's,
// and edits there too: found by git as one rename, said to the agent as one
// change more, "renamed to" its new path, its edit listed under its old
// path, a frame on it named by its new path; a rename grouped with the
// edit refused, as a rename goes in a proposal of its own; grouped apart,
// landed as two proposals on the old path, the rename's carrying its new
// path and no change, the project as it was; both accepted and the task
// applied, the file written at its new path, its edit in it, and gone from
// its old one, the project's files listed so; then a file you rename by
// hand in the project, and edit as you do, with a task's request on it and
// an edit of yours: noticed by doctor's watcher, paired with the file gone
// by its text, the task's work following it to its new path, the document
// there your text, never written over, the old path never written again

const dir_Demos = await mkdtemp(join(tmpdir(), "doctor-rename-"))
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
await program.kept("retry.js")
const text_Retry = await Bun.file(join(dir_Demo, "retry.js")).text()
program.shell.handle({
  kind: "DRAFT",
  request: {
    id: "r-1",
    notes: "Put retry beside its backoff, and try fewer times.",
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
await doctorIn(dir_Demo, "take")
const ran_Taken = await doctorIn(dir_Demo, "check", "j-1", "starting")
const dir_Copy = String(ran_Taken.answer["copy"])
await mkdir(join(dir_Copy, "source"))
await rename(join(dir_Copy, "retry.js"), join(dir_Copy, "source", "retry.js"))
await Bun.write(join(dir_Copy, "source", "retry.js"), text_Retry.replace("const ATTEMPTS = 5;", "const ATTEMPTS = 3;"))
const ran_Changes = await doctorIn(dir_Copy, "changes", "j-1")
const groupedIn = async (name: string, proposals: Array<{ title: string, why: string, changes: Array<number>, answers: Array<string> }>) => {
  const path = join(dir_Demos, name)
  await Bun.write(path, JSON.stringify({
    stamp: ran_Changes.answer["stamp"],
    frames: [
      {
        path: "source/retry.js",
        first: 4,
        last: 4,
        why: ""
      }
    ],
    notes: [
      {
        request: "r-1",
        note: "Moved into source/, and fewer attempts."
      }
    ],
    proposals
  }))
  return path
}
const path_Together = await groupedIn("together.json", [
  {
    title: "Move it and try fewer times",
    why: "Both asked.",
    changes: [1, 2],
    answers: ["r-1"]
  }
])
const path_Apart = await groupedIn("apart.json", [
  {
    title: "Put retry beside backoff",
    why: "It belongs with what it calls.",
    changes: [1],
    answers: ["r-1"]
  },
  {
    title: "Fewer attempts",
    why: "Five is too many.",
    changes: [2],
    answers: ["r-1"]
  }
])
const ran_Together = await doctorIn(dir_Copy, "verify", "j-1", path_Together)
const ran_Apart = await doctorIn(dir_Copy, "verify", "j-1", path_Apart)
const ran_Landed = await doctorIn(dir_Copy, "done", "j-1", path_Apart)
const proposals_Landed = program.shell.taskOf("T-1")?.proposals.map((proposal) => [proposal.id, proposal.path, proposal.effect, proposal.title])
const heads_Landed = program.shell.taskOf("T-1")?.heads.map((head) => [head.path, head.proposed.map((changes_Source) => [changes_Source.source, changes_Source.changes.length])])
const isUnchanged = await Bun.file(join(dir_Demo, "retry.js")).text() === text_Retry && !(await Bun.file(join(dir_Demo, "source", "retry.js")).exists())
for (const id_Proposal of ["j-1.1", "j-1.2"]) {
  program.shell.handle({
    kind: "DECIDE",
    id_Task: "T-1",
    id_Proposal,
    decision: "ACCEPTED"
  })
}
program.shell.handle({
  kind: "END",
  id_Task: "T-1",
  kind_End: "APPLY"
})
await program.settled()
const applied = {
  isOld_Gone: !(await Bun.file(join(dir_Demo, "retry.js")).exists()),
  text_New: await Bun.file(join(dir_Demo, "source", "retry.js")).text().catch(() => "none"),
  files: program.files
}
await program.kept("README.md")
const text_README = await Bun.file(join(dir_Demo, "README.md")).text()
program.shell.handle({
  kind: "DRAFT",
  request: {
    id: "r-2",
    notes: "Say it waits longer each time.",
    aim: {
      kind: "DOCUMENT",
      path: "README.md",
      words: {
        kind: "ALL"
      }
    }
  },
  isStarting: false,
  path: "README.md"
})
const change_Yours: _Change_ = {
  boxed: { kind: "COMPARED" as const },
  kind: "REPLACE",
  reading: "EDITED",
  within: [],
  kept: {
    kind: "COMPARED" as const
  },
  range: {
    from: {
      line: 0,
      offset: 2
    },
    to: {
      line: 0,
      offset: 7
    }
  },
  next: {
    lines: parseTexts_Line("retry, backing off"),
    marks: []
  }
}
program.shell.handle({
  kind: "EDIT",
  path: "README.md",
  version: program.shell.documentOf("README.md").version,
  id_After: "test:yours",
  transaction: {
    steps: [
      {
        kind: "SOURCE",
        on: {
          kind: "DOCUMENT"
        },
        source: "yours",
        changes: [
          change_Yours
        ]
      }
    ]
  },
  mode: {
    kind: "TASK",
    id_Task: "T-2",
    proposed_Before: [],
    proposed: [
      {
        source: "yours",
        changes: [
          change_Yours
        ]
      }
    ]
  }
})
const text_Moved = `${text_README}\nMore to come.\n`
await mkdir(
  join(dir_Demo, "docs"),
  {
    recursive: true
  }
)
const hearing_Moved = program.watcher.heardOf("README.md")
await rename(join(dir_Demo, "README.md"), join(dir_Demo, "docs", "README.md"))
await Bun.write(join(dir_Demo, "docs", "README.md"), text_Moved)
await hearing_Moved
await program.settled()
const task_Moved = program.shell.taskOf("T-2")
const byHand = {
  files: [program.files.includes("docs/README.md"), program.files.includes("README.md")],
  heads: task_Moved?.heads.map((head) => [head.path, head.proposed.map((changes_Source) => [changes_Source.source, changes_Source.changes.length])]),
  requests: task_Moved?.requests.map((request) => request.aim.kind === "DOCUMENT" ? request.aim.path : request.aim.kind),
  documents: [program.shell.documentOf("README.md").isPresent, program.shell.documentOf("docs/README.md").isPresent, flatOf__Text(program.shell.documentOf("docs/README.md").text) === text_Moved],
  renames: program.shell.model_Shell.renames,
  disk: [await Bun.file(join(dir_Demo, "docs", "README.md")).text() === text_Moved, await Bun.file(join(dir_Demo, "README.md")).exists()]
}
await program.stop()
await rm(
  dir_Demos,
  {
    recursive: true
  }
)

test("a file renamed in the copy, with a plain rename, and edited there: one rename, said renamed to its new path, its edit listed under its old path", () => {
  const changes = ran_Changes.answer["changes"] as Array<{ number: number, path: string, file: string, lines: string, before: string, after: string }>
  expect(changes.map((change) => [change.number, change.path, change.file, change.lines, change.before, change.after])).toEqual([
    [1, "retry.js", "renamed to source/retry.js", "", "", ""],
    [2, "retry.js", "changed", "4", "5", "3"]
  ])
})

test("a rename grouped with an edit refused, as a rename goes in a proposal of its own; apart, with a frame named by the file's new path, verified", () => {
  expect(ran_Together.answer["issues"]).toEqual(["proposal \"Move it and try fewer times\" has a rename and other changes: a rename goes in a proposal of its own"])
  expect([ran_Apart.answer["kind"], ran_Apart.answer["issues"]]).toEqual(["VERIFIED", []])
})

test("landed, two proposals on the file's old path, the rename's carrying its new path and no change, the edit's on the head; the project as it was", () => {
  expect(ran_Landed.answer["kind"]).toBe("HANDED_BACK")
  expect(proposals_Landed).toEqual([
    ["j-1.1", "retry.js", { kind: "RENAME", path_To: "source/retry.js" }, "Put retry beside backoff"],
    ["j-1.2", "retry.js", { kind: "CHANGE" }, "Fewer attempts"]
  ])
  expect(heads_Landed).toEqual([["retry.js", [["j-1.2", 1]]]])
  expect(isUnchanged).toBe(true)
})

test("both accepted and the task applied: the file at its new path, its edit in it, gone from its old one, the project's files listed so", () => {
  expect(applied.isOld_Gone).toBe(true)
  expect(applied.text_New).toBe(text_Retry.replace("const ATTEMPTS = 5;", "const ATTEMPTS = 3;"))
  expect([applied.files.includes("source/retry.js"), applied.files.includes("retry.js")]).toEqual([true, false])
})

test("a file you rename by hand, and edit as you do, noticed and paired by its text: the task's request and your edit follow it, the document there your text, the old path absent and never written again, both moves recorded", () => {
  expect(byHand.files).toEqual([true, false])
  expect(byHand.heads).toEqual([["docs/README.md", [["yours", 1]]]])
  expect(byHand.requests).toEqual(["docs/README.md"])
  expect(byHand.documents).toEqual([false, true, true])
  expect(byHand.renames).toEqual([{ path: "retry.js", path_To: "source/retry.js" }, { path: "README.md", path_To: "docs/README.md" }])
  expect(byHand.disk).toEqual([true, false])
})
