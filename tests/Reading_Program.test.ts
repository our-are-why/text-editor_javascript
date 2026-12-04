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
      const changes: [_Change_] = [{ kind: "REPLACE", reading: "EDITED", within: [], kept: { kind: "COMPARED" }, range: { from: { line: 0, offset: 0 }, to: { line: 0, offset: 19 } }, next: textOf(line) }]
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

test("the program reads each proposal not read yet by its file's syntax and tells the core: a proposal handed back, unread as it lands, read, its change's parts by unit", async () => {
  const dir_Project = await mkdtemp(join(tmpdir(), "doctor-reading-"))
  await Bun.write(join(dir_Project, "retry.js"), "const ATTEMPTS = 5;\n")
  await Bun.write(join(dir_Project, ".doctor", "config.json"), JSON.stringify({ structures: { js: "doctor:javascript" } }))
  await Bun.$`git -C ${dir_Project} init -q && git -C ${dir_Project} add -A && git -C ${dir_Project} -c user.name=doctor-test -c user.email=doctor-test@localhost commit -qm first`.quiet()
  const program = await openedOf__Program({ dir_Project, files: ["retry.js"], path_First: "retry.js", dir_Copies: join(dir_Project, ".copies"), port: 0 })
  try {
    const shell = program.shell
    shell.handle({ kind: "OPEN_DOCUMENT", ending: "LF", path: "retry.js", text: textOf("const ATTEMPTS = 5;\n"), isPresent: true })
    shell.handle({ kind: "DRAFT", request: { id: "r-1", notes: "More tries.", aim: { kind: "DOCUMENT", path: "retry.js", words: { kind: "ALL" } } }, isStarting: true, path: "retry.js" })
    shell.handle({ kind: "TAKE", id_Job: "j-1", note: "starting" })
    const job_Shell = shell.jobOf("j-1")
    const task = shell.taskOf("T-1")
    const given = job_Shell?.state.kind === "BEING_WORKED_ON" ? job_Shell.state.givens[0] : undefined
    if (job_Shell === undefined || task === undefined || given === undefined) throw new Error("no job taken")
    const files = [{ given, effect: { kind: "CHANGE" as const }, text_Copy: textOf("const ATTEMPTS = 6;\n") }]
    const changes = changesOf__Copy({ readings: [], files })
    const checked = landingOf__Grouping({ task, job_Shell, files, unplaceables: [], problems: [], structures: {}, grouping: { stamp: stampOf__Changes({ changes }), moves: [], frames: [{ path: "retry.js", first: 1, last: 1, why: "" }], units: [], proposals: [{ aim: { kind: "NEW" }, title: "Try more", why: "Five isn't enough.", changes: changes.map((change) => ({ number: change.number, reading: "AS_READ" as const })), ids_Request: ["r-1"] }], nothings: [], notes: [{ id_Request: "r-1", note: "More tries." }] } })
    expect(checked.issues).toEqual([])
    shell.handle({ kind: "HAND_BACK", id_Job: "j-1", landing: checked.landing })
    const readingOf = () => {
      const task_Now = shell.taskOf("T-1")
      return task_Now?.kind === "OPEN" ? task_Now.proposals.find((proposal) => proposal.id === "j-1.1")?.reading : undefined
    }
    for (let tries = 0; tries < 200 && readingOf()?.kind !== "READ"; tries += 1) await Bun.sleep(10)
    const reading = readingOf()
    expect(reading?.kind === "READ" ? reading.changes.map((change) => [change.before, change.after, change.parts.map((part) => [part.kind, part.side, part.role])]) : reading).toEqual([
      ["5", "6", [["EDITED", "BEFORE", "TAKEN_OUT"], ["EDITED", "AFTER", "PUT_IN"]]]
    ])
  }
  finally {
    await program.stop()
  }
})
