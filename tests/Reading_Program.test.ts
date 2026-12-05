import {
  expect,
  test
} from "bun:test"
import { mkdtemp } from "node:fs/promises"
import { tmpdir } from "node:os"
import { join } from "node:path"
import { openedOf__Program } from "../source/program/index.ts"
import {
  parseTexts_Line,
  type _Change_
} from "../source/core/documents/index.ts"
import {
  changesOf__Copy,
  stampOf__Changes,
  landingOf__Grouping
} from "../source/core/shell/index.ts"

// the program's reading side: as the core changes, it reads each proposal
// not read yet by its file's syntax, and works out what applying each open
// task would leave in its files, by the project's structure modules, and
// tells the core both, as no part of the core reads a file's syntax

const textOf = (text: string) => ({
  lines: parseTexts_Line(text),
  marks: []
})

test("the program tells the core each open task's problems as the core changes: an edit of yours in a task leaving its file not parsing, its problem told, by its file and line", async () => {
  const dir_Project = await mkdtemp(join(tmpdir(), "doctor-problems-"))
  await Bun.write(join(dir_Project, "retry.js"), "const ATTEMPTS = 5;\n")
  await Bun.write(join(dir_Project, ".doctor", "config.json"), JSON.stringify({ structures: { js: "doctor:javascript" } }))
  await Bun.$`git -C ${dir_Project} init -q && git -C ${dir_Project} add -A && git -C ${dir_Project} -c user.name=doctor-test -c user.email=doctor-test@localhost commit -qm first`.quiet()
  const program = await openedOf__Program({ dir_Project, files: ["retry.js"], path_First: "retry.js", dir_Copies: join(dir_Project, ".copies"), port: 0 })
  try {
    const shell = program.shell
    shell.handle({ kind: "OPEN_DOCUMENT", ending: "LF", path: "retry.js", text: textOf("const ATTEMPTS = 5;\n"), isPresent: true })
    shell.handle({ kind: "DRAFT", request: { id: "r-1", notes: "Tidy it.", aim: { kind: "DOCUMENT", path: "retry.js", words: { kind: "ALL" } } }, isStarting: false, path: "retry.js" })
    const edited = (line: string) => {
      const changes: [_Change_] = [{ boxed: { kind: "COMPARED" as const }, kind: "REPLACE", reading: "EDITED", within: [], kept: { kind: "COMPARED" }, range: { from: { line: 0, offset: 0 }, to: { line: 0, offset: 19 } }, next: textOf(line) }]
      shell.handle({ kind: "EDIT", path: "retry.js", version: shell.documentOf("retry.js").version, id_After: `test:${line}`, transaction: { steps: [{ kind: "SOURCE", on: { kind: "DOCUMENT" }, source: "yours", changes }] }, mode: { kind: "TASK", id_Task: "T-1", proposed_Before: [], proposed: [{ source: "yours", changes }] } })
    }
    const settled = async (isDone: () => boolean) => {
      for (let tries = 0; tries < 200 && !isDone(); tries += 1) await Bun.sleep(10)
    }
    edited("const ATTEMPTS = f(5;")
    await settled(() => shell.state().problems.length > 0)
    expect(shell.state().problems.map((problems_Task) => [problems_Task.id_Task, problems_Task.problems.map((problem) => [problem.path, problem.line, problem.label])])).toEqual([["T-1", [["retry.js", 1, "missing \")\""]]]])
  }
  finally {
    await program.stop()
  }
})

test("the program reads each change not read yet by its file's syntax, the core's own reading, and tells the core: an edit of yours, unread as you type it, read, 5 made 6 one replacement; where it had read each proposal whole after it landed, a second diff", async () => {
  const dir_Project = await mkdtemp(join(tmpdir(), "doctor-reading-"))
  await Bun.write(join(dir_Project, "retry.js"), "const ATTEMPTS = 5;\n")
  await Bun.write(join(dir_Project, ".doctor", "config.json"), JSON.stringify({ structures: { js: "doctor:javascript" } }))
  await Bun.$`git -C ${dir_Project} init -q && git -C ${dir_Project} add -A && git -C ${dir_Project} -c user.name=doctor-test -c user.email=doctor-test@localhost commit -qm first`.quiet()
  const program = await openedOf__Program({ dir_Project, files: ["retry.js"], path_First: "retry.js", dir_Copies: join(dir_Project, ".copies"), port: 0 })
  try {
    const shell = program.shell
    shell.handle({ kind: "OPEN_DOCUMENT", ending: "LF", path: "retry.js", text: textOf("const ATTEMPTS = 5;\n"), isPresent: true })
    shell.handle({ kind: "DRAFT", request: { id: "r-1", notes: "More tries.", aim: { kind: "DOCUMENT", path: "retry.js", words: { kind: "ALL" } } }, isStarting: false, path: "retry.js" })
    const changes: [_Change_] = [{ boxed: { kind: "UNREAD" as const }, kind: "REPLACE", reading: "EDITED", within: [], kept: { kind: "COMPARED" }, range: { from: { line: 0, offset: 17 }, to: { line: 0, offset: 18 } }, next: textOf("6") }]
    shell.handle({ kind: "EDIT", path: "retry.js", version: shell.documentOf("retry.js").version, id_After: "test:6", transaction: { steps: [{ kind: "SOURCE", on: { kind: "DOCUMENT" }, source: "yours", changes }] }, mode: { kind: "TASK", id_Task: "T-1", proposed_Before: [], proposed: [{ source: "yours", changes }] } })
    const boxedOf = () => {
      const task = shell.taskOf("T-1")
      const change = task?.kind === "OPEN" ? task.heads.find((head) => head.path === "retry.js")?.proposed.find((changes_Source) => changes_Source.source === "yours")?.changes[0] : undefined
      return change?.kind === "REPLACE" ? change.boxed : undefined
    }
    for (let tries = 0; tries < 200 && boxedOf()?.kind !== "READ"; tries += 1) await Bun.sleep(10)
    const boxed = boxedOf()
    expect(boxed?.kind === "READ" ? boxed.boxes.map((box) => [box.kind, box.from_Before, box.to_Before, box.from_After, box.to_After]) : boxed).toEqual([
      ["REPLACED", 0, 1, 0, 1]
    ])
  }
  finally {
    await program.stop()
  }
})
