import { expect, test } from "bun:test"
import { parseTexts_Line, flatOf__Text, textWith__Sources, textIn__Range, refusalsAcross__Sources, type _Text_Model_, type _Change_, type _Id_Text_, type _Changes_Source_ } from "../source/core/documents/index.ts"
import { _Host_ } from "../source/ui/host/index.ts"
import { taskHostOf__Task, proposalsHostOf__Task } from "../source/ui/host/Projection_Host.ts"
import { viewModelOf__Model, MODULE_PLAINTEXT } from "../source/ui/editor/index.ts"
import { MODULE_READING_TEXT } from "../source/ui/editor/readings/text.ts"
import { _Shell_, changesOf__Copy, holdsOf__Changes, movesOf__Holds, stampOf__Changes, landingOf__Grouping, issueOf__Problem, readingOf__Proposal, problemsOf__Task, movedOf__Changes, framesOf__Copy, previewOf__Landing, readOf__Grouping, LANDING_NONE, type _Grouping_Job_, type _Job_Shell_, type _Landing_Handed_, type _File_Copy_, type _Given_Job_, type _Move_Grouped_, type _Proposal_Grouped_, type _Request_Made_, type _Change_Grouped_, type _Unit_Grouped_ } from "../source/core/shell/index.ts"
import { onFile } from "./threads.ts"
import { readingsOf__Copy } from "../source/core/shell/index.ts"
import { structuresReady } from "./structures.ts"
import { grownOf, type _Step_Grown_ } from "./grown.ts"

// an agent's working copy as the core sees it: what it's given, each file
// of its task as the task has it; what it changed, numbered, narrowed to
// the words that differ; and its hand back, grouped into proposals, checked
// and mapped onto the file, through your edits, a revision a proposal's next
// version, landed on the task

// a proposal's changes given by number, each read as doctor read it
const numbered = (numbers: Array<number>): Array<_Change_Grouped_> => numbers.map((number) => ({ number, reading: "AS_READ" as const }))
const TEXT = "const ATTEMPTS = 5;\nconst DELAY_MS = 100;\n\nexport function retry() {}\n"
const textOf = (text: string): _Text_Model_ => ({ lines: parseTexts_Line(text), marks: [] })
const madeOf = (id: string, notes: string) => ({ id, notes, aim: { kind: "DOCUMENT" as const, path: "retry.js", words: { kind: "ALL" as const } } })
const shellMade = () => {
  const shell = new _Shell_({
    model_Shell: { model_Tasks: { tasks: [] }, model_Documents: { documents: [] }, jobs: [], renames: [], bases_Edit: new Map(), problems_Task: new Map() },
    clock: () => Date.now(),
    observers: [{ changed: () => {}, effected: () => {} }]
  })
  shell.handle({ kind: "OPEN_DOCUMENT", ending: "LF", path: "retry.js", text: textOf(TEXT), isPresent: true })
  return shell
}
const takenOf = (shell: _Shell_, id_Job: string) => {
  shell.handle({ kind: "TAKE", id_Job, note: "starting" })
  const job_Shell = shell.jobOf(id_Job)
  if (job_Shell === undefined || job_Shell.state.kind !== "BEING_WORKED_ON") throw new Error(`${id_Job} isn't taken`)
  return { job_Shell, givens: job_Shell.state.givens }
}
// every file framed whole, so no change is on lines no frame holds
const framesWholeOf = (files: Array<_File_Copy_>) => files.map((file) => ({ path: file.given.path, first: 1, last: file.given.text.lines.length, why: "" }))
// a note to each request a proposal answers, as an agent writes them as it
// hands back
const notesFor = (ids_Request: Array<string>) => ids_Request.map((id_Request) => ({ id_Request, note: `What came of ${id_Request}.` }))
const checkedOf = (shell: _Shell_, job_Shell: _Job_Shell_, text_Copy: string, grouping: (stamp: string) => Omit<_Grouping_Job_, "stamp" | "moves" | "frames">) => {
  const given = job_Shell.state.kind === "BEING_WORKED_ON" ? job_Shell.state.givens[0] : undefined
  const task = shell.taskOf(job_Shell.id_Task)
  if (given === undefined || task === undefined) throw new Error("no given")
  const files = [{ given, effect: { kind: "CHANGE" as const }, text_Copy: textOf(text_Copy) }]
  const stamp = stampOf__Changes({ changes: changesOf__Copy({ readings: [], files }) })
  return landingOf__Grouping({ task, job_Shell, files, unplaceables: [], problems: [], structures: {}, grouping: { stamp, moves: [], frames: framesWholeOf(files), ...grouping(stamp) } })
}

// a host's request ids, counted, the same each run, where a page makes them at random
const idsCounted = () => {
  let count = 0
  return () => {
    count += 1
    return `r-${count}`
  }
}

test("an agent's changes in its copy, numbered across its files, each narrowed to the words that differ, what was there and what's there now", () => {
  const shell = shellMade()
  shell.handle({ kind: "DRAFT", request: madeOf("r-1", "Tidy it."), isStarting: true, path: "retry.js" })
  const { givens } = takenOf(shell, "j-1")
  const changes = changesOf__Copy({ readings: [], files: [{ given: givens[0]!, effect: { kind: "CHANGE" as const }, text_Copy: textOf(TEXT.replace("= 5;", "= 3;").replace("retry()", "retry(attempt)")) }] })
  expect(changes.map((change) => [change.number, change.path, change.range.from.line + 1, change.before, change.after])).toEqual([[1, "retry.js", 1, "5", "3"], [2, "retry.js", 4, "", "attempt"]])
})

// what an agent changed, read by lines, as doctor finds it on its own: each
// run of lines changed between lines kept one change, a block, narrowed to
// the words at its ends that differ. A phrase reworded one change, as a person
// reads it, where the words it happens to share, a "the", an "up to", had
// split it into a scatter of swaps, as the first pilot found; a word wrapped
// in asterisks one, the word and them; words changed far apart on one line
// one, a line's changes one unit's, till a proposal can be threaded through
// another's; and two lines changed one block, which the agent reads as two
// units, each its own change, so each can go in a proposal of its own
test("an agent's changes read by lines: each run of lines changed one change, narrowed to the words at its ends that differ; a phrase reworded one, a word wrapped in asterisks one, words changed far apart on a line one, and two lines changed one, read by the agent as two units two", () => {
  const filesFor = (before: string, after: string) => {
    const given: _Given_Job_ = { path: "notes.md", version: "v", text_Document: textOf(before), ending: "LF", proposed: [], sources: [], text: textOf(before), isPresent: true, frames: [] }
    return [{ given, effect: { kind: "CHANGE" as const }, text_Copy: textOf(after) }]
  }
  const changesFor = (before: string, after: string) => changesOf__Copy({ readings: [], files: filesFor(before, after) }).map((change) => [change.before, change.after])
  const readFor = (before: string, after: string) => {
    const files = filesFor(before, after)
    const read = readOf__Grouping({ files, changes: changesOf__Copy({ readings: [], files }), units: [0, 1].map((line) => ({ path: "notes.md", before: { first: line, last: line }, after: { first: line, last: line }, reading: "EDITED" as const, betweens: [] })), proposals: [] })
    return [read.issues, read.changes.map((change) => [change.number, change.before, change.after])]
  }
  expect(changesFor("> A call that keeps failing waits longer each round: by the tenth attempt, almost a minute.\n", "> A call that keeps failing waits longer each round, till the waits stop growing at `maxDelayMs`.\n")).toEqual([[": by the tenth attempt, almost a minute", ", till the waits stop growing at `maxDelayMs`"]])
  expect(changesFor("// 100ms, 200ms, 400ms, ..., and up to half as long again at random, so that\n", "// 100ms, 200ms, 400ms, ..., doubling up to maxDelayMs, and up to half as long\n")).toEqual([["and up to half as long again at random, so that", "doubling up to maxDelayMs, and up to half as long"]])
  expect(changesFor("try *5* times\n", "try **5** times\n")).toEqual([["5", "*5*"]])
  expect(changesFor("const ATTEMPTS = 5; const DELAY_MS = 100;\n", "const ATTEMPTS = 3; const DELAY_MS = 50;\n")).toEqual([["5; const DELAY_MS = 100", "3; const DELAY_MS = 50"]])
  expect(changesFor("const attempts = retries + 1;\nconst delay = base * 2;\n", "const attempts = retries + 2;\nconst delay = base * 3;\n")).toEqual([["1;\nconst delay = base * 2", "2;\nconst delay = base * 3"]])
  expect(changesFor("pick one apple\npear or two\n", "pick one banana\ncherry or two\n")).toEqual([["apple\npear", "banana\ncherry"]])
  expect(readFor("const attempts = retries + 1;\nconst delay = base * 2;\n", "const attempts = retries + 2;\nconst delay = base * 3;\n")).toEqual([[], [[2, "1", "2"], [3, "2", "3"]]])
  expect(readFor("pick one apple\npear or two\n", "pick one banana\ncherry or two\n")).toEqual([[], [[2, "apple", "banana"], [3, "pear", "cherry"]]])
})

// sleep, from the retry demo, its listener let go of, as an agent hands it
// back; read by its syntax where the program gives its copy a reading
const SLEEP_BEFORE = "function sleep(ms, signal) {\n  return new Promise((resolve, reject) => {\n    const timer = setTimeout(resolve, ms);\n    signal?.addEventListener(\"abort\", () => {\n      clearTimeout(timer);\n      reject(signal.reason);\n    }, { once: true });\n  });\n}\n"
const SLEEP_AFTER = "function sleep(ms, signal) {\n  return new Promise((resolve, reject) => {\n    if (signal?.aborted) return reject(signal.reason);\n    const onAbort = () => {\n      clearTimeout(timer);\n      reject(signal.reason);\n    };\n    const timer = setTimeout(() => {\n      signal?.removeEventListener(\"abort\", onAbort);\n      resolve();\n    }, ms);\n    signal?.addEventListener(\"abort\", onAbort, { once: true });\n  });\n}\n"

// the demo's sleep redone: its listener let go of by an AbortSignal of the
// wait's own, then, revised, the timer's callback letting it go
const SLEEP_DONE = SLEEP_BEFORE.replace("    const timer", "    const done = new AbortController();\n    const timer").replace("{ once: true }", "{ once: true, signal: done.signal }")
const SLEEP_REDONE = SLEEP_DONE.replace("setTimeout(resolve, ms)", "setTimeout(() => {\n      done.abort();\n      resolve();\n    }, ms)")
test("a revision read by its syntax, as a first hand-back is: its next version, against the file without it, cut by construct, the new declaration put in, resolve replaced by the timer's callback, the signal put in its options, each one change, and the proposal drawn from its reading, each change's parts holding its words; where it had been compared by lines, the declaration and the timer one change of whole lines its reading couldn't box, so drawn by its words, as the retry demo's redone sleep was", () => {
  const shell = shellMade()
  shell.handle({ kind: "OPEN_DOCUMENT", ending: "LF", path: "sleep.js", text: textOf(SLEEP_BEFORE), isPresent: true })
  shell.handle({ kind: "DRAFT", request: { id: "r-1", notes: "Let go of the listener.", aim: { kind: "DOCUMENT" as const, path: "sleep.js", words: { kind: "ALL" as const } } }, isStarting: true, path: "sleep.js" })
  const landed = (id_Job: string, text_Copy: string, aim: _Proposal_Grouped_["aim"], id_Request: string, structures: typeof structuresReady) => {
    const { job_Shell, givens } = takenOf(shell, id_Job)
    const given = givens.find((given_Each) => given_Each.path === "sleep.js")
    const task = shell.taskOf("T-1")
    if (given === undefined || task === undefined) throw new Error("no given")
    const files: Array<_File_Copy_> = [{ given, effect: { kind: "CHANGE" as const }, text_Copy: textOf(text_Copy) }]
    const changes = changesOf__Copy({ readings: readingsOf__Copy({ files, structures }), files })
    const checked = landingOf__Grouping({ task, job_Shell, files, unplaceables: [], problems: [], structures, grouping: { stamp: stampOf__Changes({ changes }), units: [], moves: [], frames: framesWholeOf(files), proposals: [{ aim, title: aim.kind === "NEW" ? "Let go of the listener" : "", why: "One listener per wait otherwise.", changes: numbered(changes.map((change) => change.number)), ids_Request: [id_Request] }], nothings: [], notes: notesFor([id_Request]) } })
    expect(checked.issues).toEqual([])
    shell.handle({ kind: "HAND_BACK", id_Job, landing: checked.landing })
  }
  landed("j-1", SLEEP_DONE, { kind: "NEW" }, "r-1", structuresReady)
  shell.handle({ kind: "REQUEST", id_Task: "T-1", request: { id: "r-2", notes: "Let it go as the timer fires.", aim: { kind: "PROPOSAL", id_Proposal: "j-1.1", words: { kind: "ALL" } } }, isStarting: true, path: "sleep.js" })
  landed("j-2", SLEEP_REDONE, { kind: "REVISION", id_Proposal: "j-1.1" }, "r-2", structuresReady)
  const task = shell.taskOf("T-1")
  const head = task?.kind === "OPEN" ? task.heads.find((head_Each) => head_Each.path === "sleep.js") : undefined
  if (head === undefined) throw new Error("no head")
  const text_Document = shell.documentOf("sleep.js").text
  const changes_Revised = head.proposed.find((changes_Source) => changes_Source.source === "j-1.1")?.changes ?? []
  expect(flatOf__Text(textWith__Sources({ model_TextEditor: { document: text_Document, proposed: head.proposed }, sources: ["j-1.1"] }))).toBe(SLEEP_REDONE)
  expect(changes_Revised.map((change) => [
    flatOf__Text(textIn__Range({ text_Model: text_Document, range: change.range })),
    change.kind === "REPLACE" ? flatOf__Text(change.next) : "MOVE"
  ])).toEqual([
    ["", "const done = new AbortController();\n    "],
    ["resolve", "() => {\n      done.abort();\n      resolve();\n    }"],
    ["", ", signal: done.signal"]
  ])
  const reading = readingOf__Proposal({ head, text_Document, id_Proposal: "j-1.1", module_Structure: structuresReady["js"]! })
  expect(reading.kind === "READ" ? reading.changes.map((change) => change.parts.length > 0) : reading.kind).toEqual([true, true, true])
})

test("a revision inside its proposal's own words read by its syntax too, where nothing's stated on them: sleep's proposal stored by lines, as one landed before files were read by their syntax, done renamed listening inside it, landing as three changes by construct, each drawn from its reading; where its edits inside the proposal's words had kept the proposal's changes, one of whole lines its reading couldn't box, as the retry demo's second redo did", () => {
  const shell = shellMade()
  shell.handle({ kind: "OPEN_DOCUMENT", ending: "LF", path: "sleep.js", text: textOf(SLEEP_BEFORE), isPresent: true })
  shell.handle({ kind: "DRAFT", request: { id: "r-1", notes: "Let go of the listener.", aim: { kind: "DOCUMENT" as const, path: "sleep.js", words: { kind: "ALL" as const } } }, isStarting: true, path: "sleep.js" })
  const landed = (id_Job: string, text_Copy: string, aim: _Proposal_Grouped_["aim"], id_Request: string, structures: typeof structuresReady) => {
    const { job_Shell, givens } = takenOf(shell, id_Job)
    const given = givens.find((given_Each) => given_Each.path === "sleep.js")
    const task = shell.taskOf("T-1")
    if (given === undefined || task === undefined) throw new Error("no given")
    const files: Array<_File_Copy_> = [{ given, effect: { kind: "CHANGE" as const }, text_Copy: textOf(text_Copy) }]
    const changes = changesOf__Copy({ readings: readingsOf__Copy({ files, structures }), files })
    const checked = landingOf__Grouping({ task, job_Shell, files, unplaceables: [], problems: [], structures, grouping: { stamp: stampOf__Changes({ changes }), units: [], moves: [], frames: framesWholeOf(files), proposals: [{ aim, title: aim.kind === "NEW" ? "Let go of the listener" : "", why: "One listener per wait otherwise.", changes: numbered(changes.map((change) => change.number)), ids_Request: [id_Request] }], nothings: [], notes: notesFor([id_Request]) } })
    expect(checked.issues).toEqual([])
    shell.handle({ kind: "HAND_BACK", id_Job, landing: checked.landing })
  }
  const SLEEP_LISTENING = SLEEP_REDONE.replaceAll("done", "listening")
  landed("j-1", SLEEP_REDONE, { kind: "NEW" }, "r-1", {})
  shell.handle({ kind: "REQUEST", id_Task: "T-1", request: { id: "r-2", notes: "Name it for what it ends.", aim: { kind: "PROPOSAL", id_Proposal: "j-1.1", words: { kind: "ALL" } } }, isStarting: true, path: "sleep.js" })
  landed("j-2", SLEEP_LISTENING, { kind: "REVISION", id_Proposal: "j-1.1" }, "r-2", structuresReady)
  const task = shell.taskOf("T-1")
  const head = task?.kind === "OPEN" ? task.heads.find((head_Each) => head_Each.path === "sleep.js") : undefined
  if (head === undefined) throw new Error("no head")
  const text_Document = shell.documentOf("sleep.js").text
  const changes_Revised = head.proposed.find((changes_Source) => changes_Source.source === "j-1.1")?.changes ?? []
  expect(flatOf__Text(textWith__Sources({ model_TextEditor: { document: text_Document, proposed: head.proposed }, sources: ["j-1.1"] }))).toBe(SLEEP_LISTENING)
  expect(changes_Revised.map((change) => [
    flatOf__Text(textIn__Range({ text_Model: text_Document, range: change.range })),
    change.kind === "REPLACE" ? flatOf__Text(change.next) : "MOVE"
  ])).toEqual([
    ["", "const listening = new AbortController();\n    "],
    ["resolve", "() => {\n      listening.abort();\n      resolve();\n    }"],
    ["", ", signal: listening.signal"]
  ])
  const reading = readingOf__Proposal({ head, text_Document, id_Proposal: "j-1.1", module_Structure: structuresReady["js"]! })
  expect(reading.kind === "READ" ? reading.changes.map((change) => change.parts.length > 0) : reading.kind).toEqual([true, true, true])
})

test("a proposal holding a move read by its syntax: the retry demo's first sleep, the abort handler moved into const onAbort, landed as a move and the replacements round it, each replacement drawn from its reading, placed where it lands past the move, the move drawn as one; where any move had left the whole proposal unread, drawn by its words", () => {
  const shell = shellMade()
  shell.handle({ kind: "OPEN_DOCUMENT", ending: "LF", path: "sleep.js", text: textOf(SLEEP_BEFORE), isPresent: true })
  shell.handle({ kind: "DRAFT", request: { id: "r-1", notes: "Let go of the listener.", aim: { kind: "DOCUMENT" as const, path: "sleep.js", words: { kind: "ALL" as const } } }, isStarting: true, path: "sleep.js" })
  const { job_Shell, givens } = takenOf(shell, "j-1")
  const given = givens.find((given_Each) => given_Each.path === "sleep.js")
  const task = shell.taskOf("T-1")
  if (given === undefined || task === undefined) throw new Error("no given")
  const SLEEP_MOVED = SLEEP_AFTER.replace("    if (signal?.aborted) return reject(signal.reason);\n", "")
  const files: Array<_File_Copy_> = [{ given, effect: { kind: "CHANGE" as const }, text_Copy: textOf(SLEEP_MOVED) }]
  const changes = changesOf__Copy({ readings: readingsOf__Copy({ files, structures: structuresReady }), files })
  const checked = landingOf__Grouping({ task, job_Shell, files, unplaceables: [], problems: [], structures: structuresReady, grouping: { stamp: stampOf__Changes({ changes }), units: [], moves: sidesOf(changes), frames: framesWholeOf(files), proposals: [{ aim: { kind: "NEW" as const }, title: "Let go of the listener", why: "One listener per wait otherwise.", changes: numbered(changes.map((change) => change.number)), ids_Request: ["r-1"] }], nothings: [], notes: notesFor(["r-1"]) } })
  expect(checked.issues).toEqual([])
  shell.handle({ kind: "HAND_BACK", id_Job: "j-1", landing: checked.landing })
  const task_Landed = shell.taskOf("T-1")
  const head = task_Landed?.kind === "OPEN" ? task_Landed.heads.find((head_Each) => head_Each.path === "sleep.js") : undefined
  if (head === undefined) throw new Error("no head")
  const text_Document = shell.documentOf("sleep.js").text
  expect(head.proposed.find((changes_Source) => changes_Source.source === "j-1.1")?.changes.map((change) => change.kind)).toContain("MOVE")
  const reading = readingOf__Proposal({ head, text_Document, id_Proposal: "j-1.1", module_Structure: structuresReady["js"]! })
  expect(reading.kind === "READ" ? reading.changes.map((change) => [change.before, change.after, change.parts.map((part) => `${part.kind} ${part.role} ${JSON.stringify([...(part.side === "BEFORE" ? change.before : change.after)].slice(part.from, part.to).join(""))}`)]) : reading.kind).toEqual([
    ["", " const onAbort =", ["NEW PUT_IN \"const onAbort =\""]],
    ["", ";\n    ", ["NEW PUT_IN \";\""]],
    ["resolve", "() => {\n      signal?.removeEventListener(\"abort\", onAbort);\n      resolve();\n    }", ["EDITED TAKEN_OUT \"resolve\"", "EDITED PUT_IN \"() => {\\n      signal?.removeEventListener(\\\"abort\\\", onAbort);\\n      resolve();\\n    }\""]],
    ["() => {\n      clearTimeout(timer);\n      reject(signal.reason);\n    }", "", []],
    ["", "onAbort", ["EDITED PUT_IN \"onAbort\""]]
  ])
})

test("handed back read by its syntax, then each proposal landed read by it alone, as it's drawn, its changes' parts by unit, a unit's parts in two changes the same unit, as the arrow function moved out of the call and into the new declaration: a file the program's given a reading has its changes cut by it, sleep's four, the guard and new declaration put in at one point, resolve made a callback, the arrow function taken out, onAbort put in where it was; grouped into two proposals as an agent would, the listener let go of and the timer's callback, landing with nothing wrong; where its changes had been two rewritten runs of lines", async () => {
  const structures = structuresReady
  const shell = shellMade()
  shell.handle({ kind: "OPEN_DOCUMENT", ending: "LF", path: "sleep.js", text: textOf(SLEEP_BEFORE), isPresent: true })
  shell.handle({ kind: "DRAFT", request: { id: "r-1", notes: "Let go of the listener.", aim: { kind: "DOCUMENT" as const, path: "sleep.js", words: { kind: "ALL" as const } } }, isStarting: true, path: "sleep.js" })
  const { job_Shell } = takenOf(shell, "j-1")
  const task = shell.taskOf("T-1")
  if (task === undefined) throw new Error("no task")
  const files: Array<_File_Copy_> = [{ given: givenOf(shell, "sleep.js"), effect: { kind: "CHANGE" as const }, text_Copy: textOf(SLEEP_AFTER) }]
  const readings = readingsOf__Copy({ files, structures })
  const changes = changesOf__Copy({ readings, files })
  expect(changes.map((change) => [change.number, change.before, change.after])).toEqual([
    [1, "", "if (signal?.aborted) return reject(signal.reason);\n    const onAbort = () => {\n      clearTimeout(timer);\n      reject(signal.reason);\n    };\n    "],
    [2, "resolve", "() => {\n      signal?.removeEventListener(\"abort\", onAbort);\n      resolve();\n    }"],
    [3, "() => {\n      clearTimeout(timer);\n      reject(signal.reason);\n    }", ""],
    [4, "", "onAbort"]
  ])
  const checked = landingOf__Grouping({ task, job_Shell, files, unplaceables: [], problems: [], structures, grouping: { stamp: stampOf__Changes({ changes }), moves: [], frames: framesWholeOf(files), units: [], proposals: [
    { aim: { kind: "NEW" as const }, title: "Let go of the abort listener", why: "Named, so the timer can take it off.", changes: numbered([1, 3, 4]), ids_Request: ["r-1"] },
    { aim: { kind: "NEW" as const }, title: "Take the listener off as the timer fires", why: "One more listener per retry otherwise.", changes: numbered([2]), ids_Request: ["r-1"] }
  ], nothings: [], notes: notesFor(["r-1"]) } })
  expect([checked.issues, checked.reports]).toEqual([[], []])
  shell.handle({ kind: "HAND_BACK", id_Job: "j-1", landing: checked.landing })
  const task_Landed = shell.taskOf("T-1")
  const head = task_Landed?.kind === "OPEN" ? task_Landed.heads.find((head_Each) => head_Each.path === "sleep.js") : undefined
  if (head === undefined || structures["js"] === undefined) throw new Error("no head")
  const summaryOf = (id_Proposal: string) => {
    const reading = readingOf__Proposal({ head, text_Document: shell.documentOf("sleep.js").text, id_Proposal, module_Structure: structures["js"]! })
    return reading.kind !== "READ" ? reading.kind : reading.changes.map((change) => change.parts.map((part) => `${part.unit} ${part.kind} ${part.role} ${JSON.stringify([...(part.side === "BEFORE" ? change.before : change.after)].slice(part.from, part.to).join(""))}`))
  }
  expect(summaryOf("j-1.1")).toEqual([
    [
      `0 MOVED MOVED_IN "() => {\\n      clearTimeout(timer);\\n      reject(signal.reason);\\n    }"`,
      `1 NEW PUT_IN "if (signal?.aborted) return reject(signal.reason);"`,
      `2 NEW PUT_IN "const onAbort ="`,
      `2 NEW PUT_IN ";"`
    ],
    [
      `0 MOVED MOVED_OUT "() => {\\n      clearTimeout(timer);\\n      reject(signal.reason);\\n    }"`
    ],
    [
      `3 EDITED PUT_IN "onAbort"`
    ]
  ])
  const task_Open = task_Landed?.kind === "OPEN" ? task_Landed : undefined
  if (task_Open === undefined) throw new Error("no open task")
  const problem = { path: "sleep.js", line: 3, range: { from: { line: 2, offset: 0 }, to: { line: 2, offset: 1 } }, label: "missing \")\"" }
  const hostOf = (problems: Array<typeof problem>, ids_Fixing: Array<string>, paths_Fixing: Array<string>) => {
    const problems_Task = { id_Task: task_Open.id, problems, ids_Fixing, paths_Fixing }
    return {
      task: taskHostOf__Task({ task: task_Open, name_Document: "sleep.js", jobs: [], waits_Job: [], at: 0, problems_Task }),
      proposals: proposalsHostOf__Task({ task: task_Open, content: { attributes: new Map() }, name_Document: "sleep.js", jobs: [], waits_Job: [], at: 0, problems_Task })
    }
  }
  // the task's commands, the file's, then each proposal's by its source
  const commandsOf = (host: ReturnType<typeof hostOf>) => [
    ...host.task.actions.map((action) => action.command),
    ...host.task.actions_Document.map((action) => action.command),
    ...host.proposals.filter((proposal) => proposal.source.startsWith("j-1.")).flatMap((proposal) => proposal.actions.map((action) => `${proposal.source} ${action.command}`))
  ]
  const acceptsOf = (host: ReturnType<typeof hostOf>) => commandsOf(host).filter((command) => /(^| )accept/.test(command))
  expect(acceptsOf(hostOf([], [], []))).toEqual(["accept-task", "accept-here", "j-1.1 accept", "j-1.2 accept"])
  expect(acceptsOf(hostOf([problem], [], []))).toEqual([])
  expect(commandsOf(hostOf([problem], [], []))).toContain("j-1.1 reject")
  expect(hostOf([problem], [], []).task.problems).toEqual([problem])
  // a fix offered still: a proposal leaving the file parsing, and the
  // file's accept all, the task's too, where what's waiting fixes it
  expect(acceptsOf(hostOf([problem], ["j-1.2"], []))).toEqual(["j-1.2 accept"])
  expect(acceptsOf(hostOf([problem], ["j-1.2"], ["sleep.js"]))).toEqual(["accept-task", "accept-here", "j-1.2 accept"])
  expect(summaryOf("j-1.2")).toEqual([
    [
      `0 EDITED TAKEN_OUT "resolve"`,
      `0 EDITED PUT_IN "() => {\\n      signal?.removeEventListener(\\"abort\\", onAbort);\\n      resolve();\\n    }"`
    ]
  ])
})

test("a proposal whose changes were cut by lines, as every one was before files were read by their syntax, read with no parts where its parts don't hold all of a change's words: sleep's two runs of lines each take out tokens its reading keeps, the timer's and the call's, and put them back, so its parts alone would leave them unboxed, read as untouched; the change drawn as before", async () => {
  const structures = structuresReady
  const shell = shellMade()
  shell.handle({ kind: "OPEN_DOCUMENT", ending: "LF", path: "sleep.js", text: textOf(SLEEP_BEFORE), isPresent: true })
  shell.handle({ kind: "DRAFT", request: { id: "r-1", notes: "Let go of the listener.", aim: { kind: "DOCUMENT" as const, path: "sleep.js", words: { kind: "ALL" as const } } }, isStarting: true, path: "sleep.js" })
  const { job_Shell } = takenOf(shell, "j-1")
  const task = shell.taskOf("T-1")
  if (task === undefined) throw new Error("no task")
  const files: Array<_File_Copy_> = [{ given: givenOf(shell, "sleep.js"), effect: { kind: "CHANGE" as const }, text_Copy: textOf(SLEEP_AFTER) }]
  const changes = changesOf__Copy({ readings: [], files })
  const checked = landingOf__Grouping({ task, job_Shell, files, unplaceables: [], problems: [], structures: {}, grouping: { stamp: stampOf__Changes({ changes }), moves: [], frames: framesWholeOf(files), units: [], proposals: [
    { aim: { kind: "NEW" as const }, title: "Let go of the abort listener", why: "Named, so the timer can take it off.", changes: numbered(changes.map((change) => change.number)), ids_Request: ["r-1"] }
  ], nothings: [], notes: notesFor(["r-1"]) } })
  shell.handle({ kind: "HAND_BACK", id_Job: "j-1", landing: checked.landing })
  const task_Landed = shell.taskOf("T-1")
  const head = task_Landed?.kind === "OPEN" ? task_Landed.heads.find((head_Each) => head_Each.path === "sleep.js") : undefined
  if (head === undefined || structures["js"] === undefined) throw new Error("no head")
  const reading = readingOf__Proposal({ head, text_Document: shell.documentOf("sleep.js").text, id_Proposal: "j-1.1", module_Structure: structures["js"] })
  expect(reading.kind).toBe("READ")
  expect(reading.kind === "READ" ? reading.changes.map((change) => change.parts.length) : []).toEqual(reading.kind === "READ" ? reading.changes.map(() => 0) : [])
  expect(reading.kind === "READ" ? reading.changes.length : 0).toBeGreaterThan(0)
})

test("a task's problems, what applying it now would leave in its files, your edits and what's accepted, by each file's own check: none while it parses; your edit leaving a call unclosed, its problem by its line; told the core, a proposal of it that isn't a fix can't be accepted, nor the task applied, a rejection still taken; told again the same, nothing's told; cleared, nothing's refused for them", async () => {
  const structures = structuresReady
  let count_Changed = 0
  const shell = new _Shell_({ model_Shell: { model_Tasks: { tasks: [] }, model_Documents: { documents: [] }, jobs: [], renames: [], bases_Edit: new Map(), problems_Task: new Map() }, clock: () => 0, observers: [{ changed: () => { count_Changed += 1 }, effected: () => {} }] })
  shell.handle({ kind: "OPEN_DOCUMENT", ending: "LF", path: "retry.js", text: textOf(TEXT), isPresent: true })
  shell.handle({ kind: "DRAFT", request: madeOf("r-1", "Tidy it."), isStarting: false, path: "retry.js" })
  const problemsNow = () => {
    const task = shell.taskOf("T-1")
    if (task === undefined) throw new Error("no task")
    return problemsOf__Task({ task, textOf: (path) => shell.documentOf(path).text, structureOf: (path) => structures[path.slice(path.lastIndexOf(".") + 1)] })
  }
  expect(problemsNow()).toEqual({ id_Task: "T-1", problems: [], ids_Fixing: [], paths_Fixing: [] })
  const changes_Yours: [_Change_] = [{ kind: "REPLACE", reading: "EDITED", within: [], kept: { kind: "COMPARED" as const }, range: { from: { line: 0, offset: 0 }, to: { line: 0, offset: 19 } }, next: { lines: parseTexts_Line("const ATTEMPTS = f(5;"), marks: [] } }]
  shell.handle({ kind: "EDIT", path: "retry.js", version: shell.documentOf("retry.js").version, id_After: "test:yours", transaction: { steps: [{ kind: "SOURCE", on: { kind: "DOCUMENT" as const }, source: "yours", changes: changes_Yours }] }, mode: { kind: "TASK", id_Task: "T-1", proposed_Before: [], proposed: [{ source: "yours", changes: changes_Yours }] } })
  const problems_Task = problemsNow()
  expect(problems_Task.problems.map((problem) => [problem.path, problem.line, problem.label])).toEqual([["retry.js", 1, "missing \")\""]])
  shell.handle({ kind: "PROBLEMS", problems_Task })
  expect(shell.state().problems).toEqual([problems_Task])
  const reasonsOf = (result: ReturnType<typeof shell.handle>) => result.kind === "DECLINED" ? result.reasons : []
  const isFirst = (reasons: Array<string>) => reasons.some((reason) => reason.startsWith("its problems come first"))
  expect(isFirst(reasonsOf(shell.handle({ kind: "DECIDE", id_Task: "T-1", id_Proposal: "p-1", decision: "ACCEPTED" })))).toBe(true)
  expect(isFirst(reasonsOf(shell.handle({ kind: "END", id_Task: "T-1", kind_End: "APPLY" })))).toBe(true)
  expect(isFirst(reasonsOf(shell.handle({ kind: "DECIDE", id_Task: "T-1", id_Proposal: "p-1", decision: "REJECTED" })))).toBe(false)
  const count_Before = count_Changed
  shell.handle({ kind: "PROBLEMS", problems_Task })
  expect(count_Changed).toBe(count_Before)
  shell.handle({ kind: "PROBLEMS", problems_Task: { id_Task: "T-1", problems: [], ids_Fixing: [], paths_Fixing: [] } })
  expect(shell.state().problems).toEqual([])
  expect(isFirst(reasonsOf(shell.handle({ kind: "END", id_Task: "T-1", kind_End: "APPLY" })))).toBe(false)
})

test("a task's problems fixed by a proposal: a job given the file as the task has it, your edit leaving a call unclosed in it, hands back a fix and a change elsewhere; while the problem stands only the fix is accepted, alone, or with what else is waiting where that leaves the file parsing, and the task isn't applied; once it's accepted the problem's gone and the rest is accepted, the task applied; where every accept had been refused while there were any, a fix's too, so nothing but your own hand could fix them", async () => {
  const structures = structuresReady
  const shell = shellMade()
  shell.handle({ kind: "DRAFT", request: madeOf("r-1", "Tidy it."), isStarting: true, path: "retry.js" })
  const changes_Yours: [_Change_] = [{ kind: "REPLACE", reading: "EDITED", within: [], kept: { kind: "COMPARED" as const }, range: { from: { line: 0, offset: 0 }, to: { line: 0, offset: 19 } }, next: { lines: parseTexts_Line("const ATTEMPTS = f(5;"), marks: [] } }]
  shell.handle({ kind: "EDIT", path: "retry.js", version: shell.documentOf("retry.js").version, id_After: "test:yours", transaction: { steps: [{ kind: "SOURCE", on: { kind: "DOCUMENT" as const }, source: "yours", changes: changes_Yours }] }, mode: { kind: "TASK", id_Task: "T-1", proposed_Before: [], proposed: [{ source: "yours", changes: changes_Yours }] } })
  // the task's problems worked out and told the core, as the program does
  // each time the core changes
  const told = () => {
    const task = shell.taskOf("T-1")
    if (task === undefined) throw new Error("no task")
    const problems_Task = problemsOf__Task({ task, textOf: (path) => shell.documentOf(path).text, structureOf: (path) => structures[path.slice(path.lastIndexOf(".") + 1)] })
    shell.handle({ kind: "PROBLEMS", problems_Task })
    return problems_Task
  }
  expect(told().problems.map((problem) => problem.line)).toEqual([1])
  const { job_Shell, givens } = takenOf(shell, "j-1")
  expect(flatOf__Text(givens[0]?.text ?? textOf(""))).toBe(TEXT.replace("= 5;", "= f(5;"))
  const checked = checkedOf(shell, job_Shell, TEXT.replace("= 5;", "= f(5);").replace("retry() {}", "retry() { return 1 }"), () => ({ units: [], proposals: [{ aim: { kind: "NEW" }, title: "Close the call", why: "It doesn't parse.", changes: numbered([1]), ids_Request: ["r-1"] }, { aim: { kind: "NEW" }, title: "Return one", why: "Callers want a value.", changes: numbered([2]), ids_Request: ["r-1"] }], nothings: [], notes: notesFor(["r-1"]) }))
  expect([checked.issues, checked.reports]).toEqual([[], []])
  shell.handle({ kind: "HAND_BACK", id_Job: "j-1", landing: checked.landing })
  expect(told()).toEqual({ id_Task: "T-1", problems: [expect.objectContaining({ line: 1 })], ids_Fixing: ["j-1.1"], paths_Fixing: ["retry.js"] })
  const reasonsOf = (result: ReturnType<typeof shell.handle>) => result.kind === "DECLINED" ? result.reasons : []
  const isFirst = (reasons: Array<string>) => reasons.some((reason) => reason.startsWith("its problems come first"))
  expect(isFirst(reasonsOf(shell.handle({ kind: "DECIDE", id_Task: "T-1", id_Proposal: "j-1.2", decision: "ACCEPTED" })))).toBe(true)
  expect(isFirst(reasonsOf(shell.handle({ kind: "END", id_Task: "T-1", kind_End: "APPLY" })))).toBe(true)
  expect(reasonsOf(shell.handle({ kind: "DECIDE", id_Task: "T-1", id_Proposal: "j-1.1", decision: "ACCEPTED" }))).toEqual([])
  const head = shell.taskOf("T-1")?.heads.find((head_Each) => head_Each.path === "retry.js")
  expect(flatOf__Text(textWith__Sources({ model_TextEditor: { document: shell.documentOf("retry.js").text, proposed: head?.proposed ?? [] }, sources: ["yours", "j-1.1"] }))).toBe(TEXT.replace("= 5;", "= f(5);"))
  // cleared as it's accepted, as what accepting it would leave was worked out,
  // and the same once the program works them out again
  expect(shell.state().problems).toEqual([])
  expect(told().problems).toEqual([])
  expect(reasonsOf(shell.handle({ kind: "DECIDE", id_Task: "T-1", id_Proposal: "j-1.2", decision: "ACCEPTED" }))).toEqual([])
  expect(reasonsOf(shell.handle({ kind: "END", id_Task: "T-1", kind_End: "APPLY" }))).toEqual([])
  expect(flatOf__Text(shell.documentOf("retry.js").text)).toBe(TEXT.replace("= 5;", "= f(5);").replace("retry() {}", "retry() { return 1 }"))
})

test("a task's file accepted all at once while it has problems where what's waiting in it leaves it parsing, as that's a fix, and not where it doesn't; a file named beside it with nothing waiting in it no matter", async () => {
  const structures = structuresReady
  const shell = shellMade()
  shell.handle({ kind: "OPEN_DOCUMENT", ending: "LF", path: "wait.js", text: textOf("const WAIT = 1;\n"), isPresent: true })
  shell.handle({ kind: "DRAFT", request: madeOf("r-1", "Tidy it."), isStarting: true, path: "retry.js" })
  const changes_Yours: [_Change_] = [{ kind: "REPLACE", reading: "EDITED", within: [], kept: { kind: "COMPARED" as const }, range: { from: { line: 0, offset: 0 }, to: { line: 0, offset: 19 } }, next: { lines: parseTexts_Line("const ATTEMPTS = f(5;"), marks: [] } }]
  shell.handle({ kind: "EDIT", path: "retry.js", version: shell.documentOf("retry.js").version, id_After: "test:yours", transaction: { steps: [{ kind: "SOURCE", on: { kind: "DOCUMENT" as const }, source: "yours", changes: changes_Yours }] }, mode: { kind: "TASK", id_Task: "T-1", proposed_Before: [], proposed: [{ source: "yours", changes: changes_Yours }] } })
  const told = () => {
    const task = shell.taskOf("T-1")
    if (task === undefined) throw new Error("no task")
    const problems_Task = problemsOf__Task({ task, textOf: (path) => shell.documentOf(path).text, structureOf: (path) => structures[path.slice(path.lastIndexOf(".") + 1)] })
    shell.handle({ kind: "PROBLEMS", problems_Task })
    return problems_Task
  }
  const { job_Shell } = takenOf(shell, "j-1")
  // a change elsewhere only: what's waiting leaves the call unclosed
  const checked = checkedOf(shell, job_Shell, TEXT.replace("= 5;", "= f(5;").replace("retry() {}", "retry() { return 1 }"), () => ({ units: [], proposals: [{ aim: { kind: "NEW" }, title: "Return one", why: "Callers want a value.", changes: numbered([1]), ids_Request: ["r-1"] }], nothings: [], notes: notesFor(["r-1"]) }))
  expect([checked.issues, checked.reports]).toEqual([[], []])
  shell.handle({ kind: "HAND_BACK", id_Job: "j-1", landing: checked.landing })
  expect(told()).toEqual({ id_Task: "T-1", problems: [expect.objectContaining({ line: 1 })], ids_Fixing: [], paths_Fixing: [] })
  const result = shell.handle({ kind: "ACCEPT", id_Task: "T-1", paths: ["retry.js"] })
  expect(result.kind === "DECLINED" ? result.reasons.some((reason) => reason.startsWith("its problems come first")) : false).toBe(true)
  // and a fix beside it: all of what's waiting, accepted at once, fixes it
  shell.handle({ kind: "REQUEST", id_Task: "T-1", request: madeOf("r-2", "Close it."), isStarting: true, path: "retry.js" })
  const { job_Shell: job_Fix } = takenOf(shell, "j-2")
  const checked_Fix = checkedOf(shell, job_Fix, TEXT.replace("= 5;", "= f(5);"), () => ({ units: [], proposals: [{ aim: { kind: "NEW" }, title: "Close the call", why: "It doesn't parse.", changes: numbered([1]), ids_Request: ["r-2"] }], nothings: [], notes: notesFor(["r-2"]) }))
  expect([checked_Fix.issues, checked_Fix.reports]).toEqual([[], []])
  shell.handle({ kind: "HAND_BACK", id_Job: "j-2", landing: checked_Fix.landing })
  expect(told()).toEqual({ id_Task: "T-1", problems: [expect.objectContaining({ line: 1 })], ids_Fixing: ["j-2.1"], paths_Fixing: ["retry.js"] })
  expect(shell.handle({ kind: "ACCEPT", id_Task: "T-1", paths: ["retry.js", "wait.js"] }).kind).not.toBe("DECLINED")
  expect(shell.state().problems).toEqual([])
  expect(told().problems).toEqual([])
})

test("handed back with a file it changed that doesn't parse, refused, each problem named by its file and line, as a proposal's read by its syntax and a task's problems come first; where a copy with broken syntax had been taken as any other", () => {
  const shell = shellMade()
  shell.handle({ kind: "DRAFT", request: madeOf("r-1", "Tidy it."), isStarting: true, path: "retry.js" })
  const { job_Shell } = takenOf(shell, "j-1")
  const given = job_Shell.state.kind === "BEING_WORKED_ON" ? job_Shell.state.givens[0] : undefined
  const task = shell.taskOf("T-1")
  if (given === undefined || task === undefined) throw new Error("no given")
  const files = [{ given, effect: { kind: "CHANGE" as const }, text_Copy: textOf(TEXT.replace("= 5;", "= (5;")) }]
  const stamp = stampOf__Changes({ changes: changesOf__Copy({ readings: [], files }) })
  const problem = { path: "retry.js", line: 4, label: "missing \")\"" }
  const grouping = { stamp, moves: [], frames: framesWholeOf(files), units: [], proposals: [{ aim: { kind: "NEW" as const }, title: "Fewer attempts", why: "Five is too many.", changes: numbered([1]), ids_Request: ["r-1"] }], nothings: [], notes: notesFor(["r-1"]) }
  const refused = landingOf__Grouping({ task, job_Shell, files, unplaceables: [], problems: [problem], structures: {}, grouping })
  expect(refused.issues).toContain(issueOf__Problem(problem))
  expect(issueOf__Problem(problem)).toBe("retry.js line 4: missing \")\", in your copy: a file you change must parse, as its proposals are read by their syntax, so fix it first")
  const taken = landingOf__Grouping({ task, job_Shell, files, unplaceables: [], problems: [], structures: {}, grouping })
  expect(taken.issues).not.toContain(issueOf__Problem(problem))
})

test("handed back grouped, a new proposal lands on the task's head, its changes placed on the file as given, its request answered by it; the file itself unchanged, for review", () => {
  const shell = shellMade()
  shell.handle({ kind: "DRAFT", request: madeOf("r-1", "Tidy it."), isStarting: true, path: "retry.js" })
  const { job_Shell } = takenOf(shell, "j-1")
  const checked = checkedOf(shell, job_Shell, TEXT.replace("= 5;", "= 3;"), () => ({ units: [], proposals: [{ aim: { kind: "NEW" }, title: "Fewer attempts", why: "Five is too many.", changes: numbered([1]), ids_Request: ["r-1"] }], nothings: [], notes: notesFor(["r-1"]) }))
  expect([checked.issues, checked.reports]).toEqual([[], []])
  shell.handle({ kind: "HAND_BACK", id_Job: "j-1", landing: checked.landing })
  const task = shell.taskOf("T-1")
  const head = task?.heads.find((head_Each) => head_Each.path === "retry.js")
  const model = { document: shell.documentOf("retry.js").text, proposed: head?.proposed ?? [] }
  expect(task?.proposals.map((proposal) => [proposal.id, proposal.title, proposal.rationale, proposal.decision])).toEqual([["j-1.1", "Fewer attempts", "Five is too many.", { kind: "OPEN" }]])
  expect(task?.requests.map((request) => request.status)).toEqual([{ kind: "ADDRESSED", answer: { kind: "PROPOSALS", ids_Proposal: ["j-1.1"] } }])
  expect(flatOf__Text(textWith__Sources({ model_TextEditor: model, sources: ["j-1.1"] }))).toBe(TEXT.replace("= 5;", "= 3;"))
  expect(flatOf__Text(shell.documentOf("retry.js").text)).toBe(TEXT)
})

// what a job's requests reach: a request on the whole task, every file of
// the project, though the task's touched none of them yet; so a change to a
// file the task was drafted away from is said to be in no request only where
// the job's requests are on other files, as the first pilot found it said
// where its request was on the whole task
test("a change to a file the task's never touched, its job drafted on another: in no request of a job whose requests are on that other file, reported; in a job with a request on the whole task, which reaches every file, not", () => {
  const reportsFor = (aim: _Request_Made_["aim"]) => {
    const shell = shellMade()
    shell.handle({ kind: "OPEN_DOCUMENT", ending: "LF", path: "README.md", text: textOf("# retry\n"), isPresent: true })
    shell.handle({ kind: "DRAFT", request: { id: "r-1", notes: "Tidy it.", aim }, isStarting: true, path: "README.md" })
    const { job_Shell, givens } = takenOf(shell, "j-1")
    const document = shell.documentOf("retry.js")
    const given_Retry: _Given_Job_ = { path: "retry.js", version: document.version, text_Document: document.text, ending: "LF", proposed: [], sources: [], text: document.text, isPresent: true, frames: [] }
    const files = [{ given: given_Retry, effect: { kind: "CHANGE" as const }, text_Copy: textOf(TEXT.replace("= 5;", "= 3;")) }]
    const stamp = stampOf__Changes({ changes: changesOf__Copy({ readings: [], files }) })
    const checked = landingOf__Grouping({ task: shell.taskOf("T-1")!, job_Shell, files, unplaceables: [], problems: [], structures: {}, grouping: { stamp, units: [], moves: [], frames: framesWholeOf(files), proposals: [{ aim: { kind: "NEW" }, title: "Fewer attempts", why: "Five is too many.", changes: numbered([1]), ids_Request: ["r-1"] }], nothings: [], notes: notesFor(["r-1"]) } })
    return { given: givens.map((given) => given.path), issues: checked.issues, reports: checked.reports }
  }
  expect(reportsFor({ kind: "DOCUMENT", path: "README.md", words: { kind: "ALL" } })).toEqual({ given: ["README.md"], issues: [], reports: ["retry.js is in no request of this job: its changes are proposed all the same, for review"] })
  expect(reportsFor({ kind: "TASK", words: { kind: "ALL" } })).toEqual({ given: ["README.md"], issues: [], reports: [] })
})

test("a hand back's issues, each said: a stamp that's not the changes', a change in no proposal and one in two, a request unanswered and one that isn't, a proposal without its title or why, and a file it can't place; a request answered with nothing, its why; and reports, never refusals, of a request outside the job answered", () => {
  const shell = shellMade()
  shell.handle({ kind: "DRAFT", request: madeOf("r-1", "Tidy it."), isStarting: false, path: "retry.js" })
  shell.handle({ kind: "REQUEST", id_Task: "T-1", request: madeOf("r-2", "Name it."), isStarting: false, path: "retry.js" })
  shell.handle({ kind: "START", id_Task: "T-1", scope: { kind: "REQUESTS", ids_Request: ["r-1"] }, path: "retry.js" })
  shell.handle({ kind: "REQUEST", id_Task: "T-1", request: madeOf("r-3", "Later."), isStarting: false, path: "retry.js" })
  const { job_Shell } = takenOf(shell, "j-1")
  const text_Copy = TEXT.replace("= 5;", "= 3;").replace("retry()", "retry(fn)")
  const checked_Bad = checkedOf(shell, job_Shell, text_Copy, () => ({ units: [], proposals: [{ aim: { kind: "NEW" }, title: "", why: "", changes: numbered([1, 9]), ids_Request: ["r-9"] }], nothings: [], notes: notesFor(["r-9"]) }))
  const task = shell.taskOf("T-1")!
  const given = job_Shell.state.kind === "BEING_WORKED_ON" ? job_Shell.state.givens[0]! : undefined!
  const checked_Stale = landingOf__Grouping({ task, job_Shell, files: [{ given, effect: { kind: "CHANGE" as const }, text_Copy: textOf(text_Copy) }], unplaceables: [{ path: "notes.md", why: "was made in your copy" }], problems: [], structures: {}, grouping: { stamp: "old", units: [], moves: [], frames: [{ path: "retry.js", first: 1, last: given.text.lines.length, why: "" }], proposals: [], nothings: [{ id_Request: "r-1", why: "" }], notes: notesFor([]) } })
  const checked_Twice = checkedOf(shell, job_Shell, text_Copy, () => ({ units: [], proposals: [{ aim: { kind: "NEW" }, title: "One", why: "Why.", changes: numbered([1, 2]), ids_Request: ["r-1"] }, { aim: { kind: "NEW" }, title: "Two", why: "Why.", changes: numbered([2]), ids_Request: ["r-3"] }], nothings: [], notes: notesFor(["r-1", "r-3"]) }))
  expect(checked_Bad.issues).toEqual([
    "there's no change 9",
    "change 2 is in no proposal",
    "there's no request r-9",
    "request r-1 isn't answered: put it in the answers of the proposal it's answered by, or say why nothing needs to change",
    "a proposal with changes 1, 9 has no title",
    "proposal \"\" doesn't say why"
  ])
  expect(checked_Stale.issues).toEqual([
    "the copy's changed since you asked what you changed, or you've given no stamp: ask what you changed again, and hand back with the stamp it gives",
    "notes.md was made in your copy",
    "change 1 is in no proposal",
    "change 2 is in no proposal",
    "say why request r-1 needs nothing"
  ])
  expect([checked_Twice.issues, checked_Twice.reports]).toEqual([["change 2 is in more than one proposal"], ["request r-3 isn't this job's, so answering it here leaves it as it is"]])
})

test("a note to each request a proposal answers, said under notes: refused without one, or on a request that needs nothing, whose why is its note, or on one no proposal answers, or twice; handed back, every request's note kept on it, the agent's, its words to it", () => {
  const shell = shellMade()
  shell.handle({ kind: "DRAFT", request: madeOf("r-1", "Tidy it."), isStarting: false, path: "retry.js" })
  shell.handle({ kind: "REQUEST", id_Task: "T-1", request: madeOf("r-2", "Name it."), isStarting: false, path: "retry.js" })
  shell.handle({ kind: "START", id_Task: "T-1", scope: { kind: "TASK" }, path: "retry.js" })
  const { job_Shell } = takenOf(shell, "j-1")
  const text_Copy = TEXT.replace("= 5;", "= 3;")
  const proposals = [{ aim: { kind: "NEW" as const }, title: "Fewer attempts", why: "Five is too many.", changes: numbered([1]), ids_Request: ["r-1"] }]
  const nothings = [{ id_Request: "r-2", why: "It's named retry already." }]
  const checked_Unnoted = checkedOf(shell, job_Shell, text_Copy, () => ({ units: [], proposals, nothings, notes: [] }))
  const checked_Misnoted = checkedOf(shell, job_Shell, text_Copy, () => ({ units: [], proposals, nothings, notes: [{ id_Request: "r-1", note: "Three." }, { id_Request: "r-1", note: "Three, again." }, { id_Request: "r-2", note: "Named." }, { id_Request: "r-9", note: "Elsewhere." }] }))
  const checked = checkedOf(shell, job_Shell, text_Copy, () => ({ units: [], proposals, nothings, notes: [{ id_Request: "r-1", note: "Three attempts, as five was too many." }] }))
  expect(checked_Unnoted.issues).toEqual(["say what you did for request r-1, in a note to it under \"notes\""])
  expect(checked_Misnoted.issues).toEqual([
    "request r-2 needs nothing: its why under \"nothing\" is its note, so leave it out of \"notes\"",
    "request r-9 is answered by no proposal: \"notes\" are for the requests your proposals answer",
    "request r-1 has more than one note: give it one"
  ])
  expect([checked.issues, checked.reports]).toEqual([[], []])
  shell.handle({ kind: "HAND_BACK", id_Job: "j-1", landing: checked.landing })
  expect(shell.taskOf("T-1")?.requests.map((request) => [request.id, request.status.kind, request.turns.map((turn) => [turn.kind, turn.text, turn.made.by])])).toEqual([
    ["r-1", "ADDRESSED", [["NOTE", "Three attempts, as five was too many.", "AGENT"]]],
    ["r-2", "ADDRESSED", [["NOTE", "It's named retry already.", "AGENT"]]]
  ])
})

// files made or deleted in a copy: a file the project hasn't opened absent,
// empty, as the program opens it, given as it is; a copy's files grouped,
// one proposal a file, and landed, as a hand back lands them
const givenOf = (shell: _Shell_, path: string): _Given_Job_ => {
  const document = shell.documentOf(path)
  return { path, version: document.version, text_Document: document.text, ending: document.ending, proposed: [], sources: [], text: document.text, isPresent: document.isPresent, frames: [] }
}
const absentOpened = (shell: _Shell_, path: string) => shell.handle({ kind: "OPEN_DOCUMENT", ending: "LF", path, text: textOf(""), isPresent: false })
const filesLanded = (shell: _Shell_, job_Shell: _Job_Shell_, files: Array<_File_Copy_>, titles: Array<string>, id_Request: string) => {
  const task = shell.taskOf(job_Shell.id_Task)
  if (task === undefined) throw new Error("no task")
  const changes = changesOf__Copy({ readings: [], files })
  const checked = landingOf__Grouping({ task, job_Shell, files, unplaceables: [], problems: [], structures: {}, grouping: { stamp: stampOf__Changes({ changes }), units: [], moves: [], frames: framesWholeOf(files), proposals: titles.map((title, index) => ({ aim: { kind: "NEW" as const }, title, why: "Why.", changes: numbered([index + 1]), ids_Request: [id_Request] })), nothings: [], notes: notesFor([id_Request]) } })
  if (checked.issues.length === 0) shell.handle({ kind: "HAND_BACK", id_Job: job_Shell.id, landing: checked.landing })
  return { changes, checked }
}
// each proposal the editor lists in a file's frames, and what it says it
// does to the file, through the host, as a page draws it
const itemsDrawnOf = (shell: _Shell_, path: string) => {
  const host = new _Host_({ name_Document: path, target_Mode: { kind: "TASK", id: "T-1" }, files: ["retry.js"], at: Date.now(), attributes: new Map(), state_Shell: shell.state(), idOf__Request_New: idsCounted(), observers: [{ sent: () => {}, opening: () => {}, gone: () => {}, shown: () => {}, boarded: () => {} }], mailbox: { waits: 0, called: 0, waits_Job: [] } })
  const update_Host = host.showing()?.update_Host
  if (update_Host === undefined) throw new Error("nothing shown")
  const viewModel = viewModelOf__Model({ ...update_Host, source_Yours: "yours", ranges_Frame: [], module_Language: MODULE_PLAINTEXT, module_Reading: MODULE_READING_TEXT })
  return viewModel.blocks.flatMap((block) => block.kind === "FRAME" ? block.parts.flatMap((part) => part.kind === "PROPOSAL_LIST" ? part.items.map((item) => [item.source, item.label_Effect]) : []) : [])
}
const BACKOFF = "# Backoff\n\nEach retry waits twice as long as the one before.\n"

test("a file made in the copy lands as a new file: one change, its whole text, read as rewritten, on the file opened absent and empty, the proposal said to make it and drawn as a new file; the file not there till it's accepted and the task applied, a job given it meanwhile as the task has it, there once accepted; one rejected never made", () => {
  const shell = shellMade()
  shell.handle({ kind: "DRAFT", request: madeOf("r-1", "Say how it backs off."), isStarting: true, path: "retry.js" })
  const first = takenOf(shell, "j-1")
  absentOpened(shell, "docs/backoff.md")
  absentOpened(shell, "docs/jitter.md")
  const { changes, checked } = filesLanded(shell, first.job_Shell, [
    { given: givenOf(shell, "docs/backoff.md"), effect: { kind: "MAKE" as const }, text_Copy: textOf(BACKOFF) },
    { given: givenOf(shell, "docs/jitter.md"), effect: { kind: "MAKE" as const }, text_Copy: textOf("# Jitter\n") }
  ], ["Say how it backs off", "Say it jitters"], "r-1")
  expect(changes.map((change) => [change.number, change.path, change.effect.kind, change.before, change.after])).toEqual([[1, "docs/backoff.md", "MAKE", "", BACKOFF], [2, "docs/jitter.md", "MAKE", "", "# Jitter\n"]])
  expect(checked.issues).toEqual([])
  expect(checked.landing.proposals.map((proposal) => [proposal.id, proposal.path, proposal.effect.kind, proposal.changes.map((change_Landed) => change_Landed.change)])).toEqual([
    ["j-1.1", "docs/backoff.md", "MAKE", [{ kind: "REPLACE", reading: "REWRITTEN", within: [], kept: { kind: "RECORDED" as const, stretches: [] }, range: { from: { line: 0, offset: 0 }, to: { line: 0, offset: 0 } }, next: textOf(BACKOFF) }]],
    ["j-1.2", "docs/jitter.md", "MAKE", [{ kind: "REPLACE", reading: "REWRITTEN", within: [], kept: { kind: "RECORDED" as const, stretches: [] }, range: { from: { line: 0, offset: 0 }, to: { line: 0, offset: 0 } }, next: textOf("# Jitter\n") }]]
  ])
  expect(itemsDrawnOf(shell, "docs/backoff.md")).toEqual([["j-1.1", "New file"]])
  expect(shell.documentOf("docs/backoff.md").isPresent).toBe(false)
  shell.handle({ kind: "DECIDE", id_Task: "T-1", id_Proposal: "j-1.1", decision: "ACCEPTED" })
  shell.handle({ kind: "DECIDE", id_Task: "T-1", id_Proposal: "j-1.2", decision: "REJECTED" })
  shell.handle({ kind: "REQUEST", id_Task: "T-1", request: madeOf("r-2", "Check it."), isStarting: true, path: "retry.js" })
  const second = takenOf(shell, "j-2")
  expect(second.givens.map((given) => [given.path, given.isPresent, flatOf__Text(given.text)])).toEqual([["retry.js", true, TEXT], ["docs/backoff.md", true, BACKOFF], ["docs/jitter.md", false, ""]])
  shell.handle({ kind: "HAND_BACK", id_Job: "j-2", landing: LANDING_NONE })
  shell.handle({ kind: "END", id_Task: "T-1", kind_End: "APPLY" })
  expect(["docs/backoff.md", "docs/jitter.md"].map((path) => [path, shell.documentOf(path).isPresent, flatOf__Text(shell.documentOf(path).text)])).toEqual([["docs/backoff.md", true, BACKOFF], ["docs/jitter.md", false, ""]])
})

test("a file deleted in the copy lands as a deletion: one change, its whole text taken away, the proposal said to delete it and drawn so; once accepted a job given it absent, as the task has it, its revision refused to make it again, as a file made goes in a proposal of its own; the task applied, the file absent", () => {
  const shell = shellMade()
  shell.handle({ kind: "DRAFT", request: madeOf("r-1", "Drop it."), isStarting: true, path: "retry.js" })
  const first = takenOf(shell, "j-1")
  const { changes, checked } = filesLanded(shell, first.job_Shell, [{ given: first.givens[0]!, effect: { kind: "REMOVE" as const }, text_Copy: textOf("") }], ["Drop retry.js"], "r-1")
  expect(changes.map((change) => [change.number, change.effect.kind, change.range, change.before, change.after])).toEqual([[1, "REMOVE", { from: { line: 0, offset: 0 }, to: { line: 4, offset: 0 } }, TEXT, ""]])
  expect([checked.issues, checked.landing.proposals.map((proposal) => [proposal.id, proposal.effect.kind])]).toEqual([[], [["j-1.1", "REMOVE"]]])
  expect(itemsDrawnOf(shell, "retry.js")).toEqual([["j-1.1", "Deletes the file"]])
  shell.handle({ kind: "REQUEST", id_Task: "T-1", request: { id: "r-2", notes: "Keep it after all.", aim: { kind: "PROPOSAL", id_Proposal: "j-1.1", words: { kind: "ALL" } } }, isStarting: true, path: "retry.js" })
  const second = takenOf(shell, "j-2")
  const given = second.givens[0]!
  const task = shell.taskOf("T-1")!
  const files: Array<_File_Copy_> = [{ given, effect: { kind: "MAKE" as const }, text_Copy: textOf(TEXT) }]
  const revised = landingOf__Grouping({ task, job_Shell: second.job_Shell, files, unplaceables: [], problems: [], structures: {}, grouping: { stamp: stampOf__Changes({ changes: changesOf__Copy({ readings: [], files }) }), units: [], moves: [], frames: framesWholeOf(files), proposals: [{ aim: { kind: "REVISION", id_Proposal: "j-1.1" }, title: "", why: "Kept.", changes: numbered([1]), ids_Request: ["r-2"] }], nothings: [], notes: notesFor(["r-2"]) } })
  expect([given.isPresent, flatOf__Text(given.text)]).toEqual([false, ""])
  expect(revised.issues).toEqual(["change 1 makes retry.js: a file made, deleted or renamed goes in a new proposal of its own, not a revision"])
  shell.handle({ kind: "HAND_BACK", id_Job: "j-2", landing: LANDING_NONE })
  shell.handle({ kind: "DECIDE", id_Task: "T-1", id_Proposal: "j-1.1", decision: "ACCEPTED" })
  shell.handle({ kind: "END", id_Task: "T-1", kind_End: "APPLY" })
  expect([shell.documentOf("retry.js").isPresent, flatOf__Text(shell.documentOf("retry.js").text)]).toEqual([false, ""])
})

// text an agent moved in its copy: a file of functions, one moved, as the
// agent says, its two sides one move, and an edit in it, if any, a proposal
// of its own; what lands applied all of it the copy, every way round
const blockOf = (name: string, value: string) => `function ${name}() {\n  return ${value}\n}\n`
const FUNCTIONS = [
  "function attempts() {\n  return 5\n}\n",
  "function delayOf(attempt) {\n  const base = 100\n  return base * 2 ** attempt\n}\n",
  "export async function retry(fn) {\n  for (let attempt = 0; attempt < attempts(); attempt += 1) {\n    try {\n      return await fn()\n    } catch {\n      await sleep(delayOf(attempt))\n    }\n  }\n}\n",
  "function sleep(ms) {\n  return new Promise((resolve) => setTimeout(resolve, ms))\n}\n"
]
const movesLanded = (units: Array<_Unit_Grouped_>, text_Before: string, text_After: string, sides: (changes: Array<{ number: number, before: string, after: string }>) => Array<_Move_Grouped_>, proposals: (moves: Array<{ numbers: Array<number>, numbers_Inside: Array<number> }>, numbers: Array<number>) => Array<Omit<_Proposal_Grouped_, "aim" | "why" | "ids_Request">>) => {
  const shell = shellMade()
  shell.handle({ kind: "OPEN_DOCUMENT", ending: "LF", path: "moves.js", text: textOf(text_Before), isPresent: true })
  shell.handle({ kind: "DRAFT", request: madeOf("r-1", "Tidy it."), isStarting: true, path: "retry.js" })
  const { job_Shell } = takenOf(shell, "j-1")
  const files: Array<_File_Copy_> = [{ given: givenOf(shell, "moves.js"), effect: { kind: "CHANGE" as const }, text_Copy: textOf(text_After) }]
  const changes = changesOf__Copy({ readings: [], files })
  const read = readOf__Grouping({ files, changes, units, proposals: [] })
  const moves = sides(read.changes)
  const moved = movedOf__Changes({ files, changes: read.changes, moves })
  const grouped = proposals(moved.moves.map((move) => ({ numbers: [move.change_From.number, move.change_To.number], numbers_Inside: move.numbers_Inside })), moved.changes.map((change) => change.number))
  const checked = landingOf__Grouping({ task: shell.taskOf("T-1")!, job_Shell, files, unplaceables: [], problems: [], structures: {}, grouping: { stamp: stampOf__Changes({ changes }), units, moves, frames: framesWholeOf(files), proposals: grouped.map((proposal) => ({ ...proposal, aim: { kind: "NEW" as const }, why: "Why.", ids_Request: ["r-1"] })), nothings: [], notes: notesFor(["r-1"]) } })
  const clashes = checked.issues.length > 0 ? [] : shell.clashesOf({ id_Task: "T-1", landing: checked.landing })
  if (checked.issues.length === 0 && clashes.length === 0) shell.handle({ kind: "HAND_BACK", id_Job: "j-1", landing: checked.landing })
  const head = shell.taskOf("T-1")?.heads.find((head_Each) => head_Each.path === "moves.js")
  const preview = previewOf__Landing({ task: shell.taskOf("T-1")!, job_Shell, files, landing: checked.landing })
  const textWith = (sources: Array<string>) => flatOf__Text(textWith__Sources({ model_TextEditor: { document: shell.documentOf("moves.js").text, proposed: head?.proposed ?? [] }, sources }))
  return { shell, changes, read, moved, checked, clashes, head, preview, textWith }
}

// the agent's reading of a function it moved, its lines and the line after
// them removed where it was, and its lines and the line after them new where
// it is, as doctor's line pass, keeping what it can, may have kept a line of
// it, as it keeps an edited function's body, moved up, and read the
// functions it passed as moved the other way
const unitsMoved = (text_Before: string, text_After: string, block: string, block_Moved: string): Array<_Unit_Grouped_> => {
  const lineOf = (text: string, part: string) => text.slice(0, text.indexOf(part)).split("\n").length - 1
  const count = block.split("\n").length - 1
  const line_From = lineOf(text_Before, block)
  const line_To = lineOf(text_After, block_Moved)
  const isUp = text_After.indexOf(block_Moved) < text_Before.indexOf(block)
  return [
    { path: "moves.js", before: { first: line_From, last: line_From + count }, after: { first: line_From + (isUp ? count + 1 : 0), last: line_From + (isUp ? count + 1 : 0) - 1 }, reading: "REWRITTEN", betweens: [] },
    { path: "moves.js", before: { first: line_To + (isUp ? 0 : count + 1), last: line_To + (isUp ? 0 : count + 1) - 1 }, after: { first: line_To, last: line_To + count }, reading: "REWRITTEN", betweens: [] }
  ]
}
const sidesOf = (changes: Array<{ number: number, before: string, after: string }>): Array<_Move_Grouped_> => {
  const removal = changes.filter((change) => change.after === "").toSorted((change, change_Other) => change_Other.before.length - change.before.length)[0]
  const insertion = changes.filter((change) => change.before === "").toSorted((change, change_Other) => change_Other.after.length - change.after.length)[0]
  return removal === undefined || insertion === undefined ? [] : [{ number_From: removal.number, number_To: insertion.number }]
}

test("every way a function's moved in a file of four, edited inside or not, said as one move: its sides found, doctor's own where they're only text taken out and put in, as where it's moved as it was, else read by the agent, its lines removed and new, slid till they match, landed as one move, an edit in it a proposal of its own drawn inside it, and what lands, applied, the copy", () => {
  const failures: Array<string> = []
  for (const [index_From, block] of FUNCTIONS.entries()) {
    for (const index_To of FUNCTIONS.keys()) {
      if (index_To === index_From) continue
      for (const [isEdited, isRead] of [[false, false], [false, true], [true, true]]) {
        const rest = FUNCTIONS.filter((_, index) => index !== index_From)
        const block_Moved = isEdited ? block.replace(") {\n", ") { // moved\n") : block
        const text_After = [...rest.slice(0, index_To), block_Moved, ...rest.slice(index_To)].join("\n")
        const landed = movesLanded(isRead ? unitsMoved(FUNCTIONS.join("\n"), text_After, block, block_Moved) : [], FUNCTIONS.join("\n"), text_After, sidesOf, (moves, numbers) => [
          { title: "Move it", changes: numbered(moves.flatMap((move) => move.numbers)) },
          ...moves.some((move) => move.numbers_Inside.length > 0) ? [{ title: "Edit it", changes: numbered(moves.flatMap((move) => move.numbers_Inside)) }] : [],
          ...numbers.filter((number) => !moves.some((move) => move.numbers.includes(number) || move.numbers_Inside.includes(number))).length > 0 ? [{ title: "The rest", changes: numbered(numbers.filter((number) => !moves.some((move) => move.numbers.includes(number) || move.numbers_Inside.includes(number)))) }] : []
        ])
        const name = `${"abcd"[index_From]} to ${index_To}${isEdited ? ", edited" : ""}${isRead ? ", read" : ""}`
        const proposal_Move = landed.checked.landing.proposals[0]
        if (landed.read.issues.length > 0) failures.push(`${name}: ${landed.read.issues.join("; ")}`)
        else if (landed.moved.moves.length !== 1) failures.push(`${name}: no move found in ${landed.read.changes.length} changes`)
        else if (landed.checked.issues.length > 0 || landed.clashes.length > 0) failures.push(`${name}: ${[...landed.checked.issues, ...landed.clashes].join("; ")}`)
        else if (proposal_Move?.changes.filter((change_Landed) => change_Landed.change.kind === "MOVE").length !== 1) failures.push(`${name}: no one move`)
        else if (landed.textWith(landed.checked.landing.proposals.map((proposal) => proposal.id)) !== text_After) failures.push(`${name}: applied, not the copy`)
      }
    }
  }
  expect(failures).toEqual([])
})

test("a function moved down, the line pass's text put in turned by a closing brace and a line, the sides slid till they're the same text: one move, nothing else, drawn as one; and one moved to the top of a file, whose last function has no line after it, its sides slid to the shape that leaves least at its edges: the function moved whole, the line before it taken out and a line put in after it the move's own changes", () => {
  const helper = "const x = 1\n\nfunction helper() {\n  return x\n}\n\nexport function main() {\n  return helper()\n}\n"
  const helper_Moved = "const x = 1\n\nexport function main() {\n  return helper()\n}\n\nfunction helper() {\n  return x\n}\n"
  const down = movesLanded([], helper, helper_Moved, sidesOf, (moves) => [{ title: "Helpers after", changes: numbered(moves.flatMap((move) => move.numbers)) }])
  const top = movesLanded([], FUNCTIONS.join("\n"), [FUNCTIONS[3], ...FUNCTIONS.slice(0, 3)].join("\n"), sidesOf, (moves) => [{ title: "d first", changes: numbered(moves.flatMap((move) => move.numbers)) }])
  expect(down.changes.map((change) => [change.before, change.after])).toEqual([["function helper() {\n  return x\n}\n\n", ""], ["", "}\n\nfunction helper() {\n  return x\n"]])
  expect([down.checked.issues, down.clashes, down.checked.landing.proposals[0]?.changes.map((change_Landed) => change_Landed.change)]).toEqual([[], [], [{ kind: "MOVE", range: { from: { line: 1, offset: 0 }, to: { line: 5, offset: 0 } }, at: { line: 9, offset: 0 } }]])
  expect(itemsDrawnOf(down.shell, "moves.js")).toEqual([["j-1.1", ""], ["j-1.1", ""]])
  expect(down.textWith(["j-1.1"])).toBe(helper_Moved)
  expect([top.checked.issues, top.clashes, top.checked.landing.proposals[0]?.changes.map((change_Landed) => change_Landed.change).map((change) => change.kind === "MOVE" ? ["MOVE", change.range.from.line, change.range.to.line, change.at.line] : ["REPLACE", change.range.from.line, change.range.to.line, flatOf__Text(change.next)])]).toEqual([[], [], [["REPLACE", 0, 0, "\n"], ["REPLACE", 18, 19, ""], ["MOVE", 19, 22, 0]]])
  expect(top.textWith(["j-1.1"])).toBe([FUNCTIONS[3], ...FUNCTIONS.slice(0, 3)].join("\n"))
})

test("a move's issues, each said: its sides in two proposals; an edit in it in the move's own; a side that isn't only text taken out or put in; one that's no change; a move between two files; text put in that isn't mostly what's taken out; one change in two moves; and a move in a revision", () => {
  const text_After = [FUNCTIONS[1], FUNCTIONS[2], FUNCTIONS[0]!.replace(") {\n", ") { // moved\n"), FUNCTIONS[3]].join("\n")
  const split = movesLanded([], FUNCTIONS.join("\n"), text_After, sidesOf, (moves) => [{ title: "Out", changes: numbered([moves[0]!.numbers[0]!]) }, { title: "In", changes: numbered([moves[0]!.numbers[1]!, ...moves[0]!.numbers_Inside]) }])
  const swapped = movesLanded([], FUNCTIONS.join("\n"), text_After, (changes) => sidesOf(changes).map((move) => ({ number_From: move.number_To, number_To: move.number_From })), (_, numbers) => [{ title: "All", changes: numbered(numbers) }])
  const unlike = movesLanded([], FUNCTIONS.join("\n"), [FUNCTIONS[1], FUNCTIONS[2], "const LIMIT = 10\n", FUNCTIONS[3]].join("\n"), sidesOf, (_, numbers) => [{ title: "All", changes: numbered(numbers) }])
  const twice = movesLanded([], FUNCTIONS.join("\n"), text_After, (changes) => [...sidesOf(changes), ...sidesOf(changes), { number_From: 9, number_To: 1 }], (_, numbers) => [{ title: "All", changes: numbered(numbers) }])
  expect(split.checked.issues).toEqual(["changes 1 and 2 are move 1 to 2, so they go in one proposal", "change 3 is an edit in the text move 1 to 2 moves, drawn inside the move, so it goes in a proposal apart from the move's"])
  expect(swapped.checked.issues).toEqual(["change 2 isn't only text taken out, so move 2 to 1 can't take its text from there", "change 1 isn't only text put in, so move 2 to 1 can't put its text there"])
  expect(unlike.checked.issues).toEqual(["what change 2 puts in isn't mostly what change 1 takes out, starting as it does, so move 1 to 2 can't be drawn as a move: say them apart"])
  expect(twice.checked.issues).toEqual(["change 1 is in more than one move, or both sides of one", "change 2 is in more than one move, or both sides of one", "move 9 to 1 takes its text from change 9, but there's no change 9", "change 1 isn't only text put in, so move 9 to 1 can't put its text there"])
  const shell = shellMade()
  shell.handle({ kind: "OPEN_DOCUMENT", ending: "LF", path: "moves.js", text: textOf(FUNCTIONS.join("\n")), isPresent: true })
  shell.handle({ kind: "DRAFT", request: madeOf("r-1", "Tidy it."), isStarting: true, path: "retry.js" })
  const { job_Shell, givens } = takenOf(shell, "j-1")
  const files: Array<_File_Copy_> = [{ given: givens[0]!, effect: { kind: "CHANGE" as const }, text_Copy: textOf(TEXT.replace("const ATTEMPTS = 5;\n", "")) }, { given: givenOf(shell, "moves.js"), effect: { kind: "CHANGE" as const }, text_Copy: textOf(FUNCTIONS.join("\n") + "const ATTEMPTS = 5;\n") }]
  const changes = changesOf__Copy({ readings: [], files })
  const across = landingOf__Grouping({ task: shell.taskOf("T-1")!, job_Shell, files, unplaceables: [], problems: [], structures: {}, grouping: { stamp: stampOf__Changes({ changes }), units: [], moves: sidesOf(changes), frames: framesWholeOf(files), proposals: [{ aim: { kind: "REVISION", id_Proposal: "p" }, title: "", why: "Why.", changes: numbered([1, 2]), ids_Request: ["r-1"] }], nothings: [], notes: notesFor(["r-1"]) } })
  expect(changes.map((change) => [change.number, change.path])).toEqual([[1, "moves.js"], [2, "retry.js"]])
  expect(across.issues.filter((issue) => issue.startsWith("move "))).toEqual(["move 2 to 1 goes from retry.js to moves.js: a move stays in its file, for now, so say it as text taken out of one and put in the other"])
  const files_Moved: Array<_File_Copy_> = [{ given: givenOf(shell, "moves.js"), effect: { kind: "CHANGE" as const }, text_Copy: textOf(text_After) }]
  const changes_Moved = changesOf__Copy({ readings: [], files: files_Moved })
  const revised = landingOf__Grouping({ task: shell.taskOf("T-1")!, job_Shell, files: files_Moved, unplaceables: [], problems: [], structures: {}, grouping: { stamp: stampOf__Changes({ changes: changes_Moved }), units: [], moves: sidesOf(changes_Moved), frames: framesWholeOf(files_Moved), proposals: [{ aim: { kind: "REVISION", id_Proposal: "p" }, title: "", why: "Why.", changes: numbered(changes_Moved.map((change) => change.number)), ids_Request: ["r-1"] }], nothings: [], notes: notesFor(["r-1"]) } })
  expect(revised.issues.filter((issue) => issue.startsWith("move "))).toEqual(["move 1 to 2 is in a revision: a move goes in a new proposal, for now"])
})

// the agent's reading of what it changed, where doctor's line pass, keeping
// the most lines it can, reads it otherwise: backoff's last line's work moved
// into a new function, withJitter, whose body is that line, which the line
// pass keeps, reading backoff's old line now inside withJitter, as the first
// pilot drew it. The agent reads backoff's two old lines rewritten as its one
// new line, and withJitter new, whole; each its own change, numbered after
// doctor's, the block they read in theirs; landed as read
test("backoff's last lines rewritten and withJitter new, read by the agent where the line pass had kept withJitter's body as backoff's old line: its units numbered after doctor's change, which it reads in them, landed each rewritten, the proposal applied the copy; doctor's change named refused, with the units it's read in", () => {
  const BACKOFF_BEFORE = "export function backoff(n) {\n  const delay = BASE_DELAY_MS * 2 ** (n - 1);\n  return delay + Math.random() * (delay / 2);\n}\n"
  const BACKOFF_AFTER = "export function backoff(n) {\n  return withJitter(Math.min(BASE_DELAY_MS * 2 ** (n - 1), MAX_DELAY_MS));\n}\n\nfunction withJitter(delay) {\n  return delay + Math.random() * (delay / 2);\n}\n"
  const landedOf = (numbers: Array<number>) => {
    const shell = shellMade()
    shell.handle({ kind: "OPEN_DOCUMENT", ending: "LF", path: "backoff.js", text: textOf(BACKOFF_BEFORE), isPresent: true })
    shell.handle({ kind: "DRAFT", request: madeOf("r-1", "Cap the delay."), isStarting: true, path: "backoff.js" })
    const { job_Shell } = takenOf(shell, "j-1")
    const files: Array<_File_Copy_> = [{ given: givenOf(shell, "backoff.js"), effect: { kind: "CHANGE" as const }, text_Copy: textOf(BACKOFF_AFTER) }]
    const changes = changesOf__Copy({ readings: [], files })
    const units: Array<_Unit_Grouped_> = [
      { path: "backoff.js", before: { first: 1, last: 2 }, after: { first: 1, last: 1 }, reading: "REWRITTEN", betweens: [] },
      { path: "backoff.js", before: { first: 4, last: 3 }, after: { first: 3, last: 6 }, reading: "REWRITTEN", betweens: [] }
    ]
    const read = readOf__Grouping({ files, changes, units, proposals: [] })
    const checked = landingOf__Grouping({ task: shell.taskOf("T-1")!, job_Shell, files, unplaceables: [], problems: [], structures: {}, grouping: { stamp: stampOf__Changes({ changes }), units, moves: [], frames: framesWholeOf(files), proposals: [{ aim: { kind: "NEW" as const }, title: "Cap the delay", why: "It grew without end.", changes: numbered(numbers), ids_Request: ["r-1"] }], nothings: [], notes: notesFor(["r-1"]) } })
    if (checked.issues.length === 0) shell.handle({ kind: "HAND_BACK", id_Job: "j-1", landing: checked.landing })
    const head = shell.taskOf("T-1")?.heads.find((head_Each) => head_Each.path === "backoff.js")
    const text = flatOf__Text(textWith__Sources({ model_TextEditor: { document: shell.documentOf("backoff.js").text, proposed: head?.proposed ?? [] }, sources: checked.landing.proposals.map((proposal) => proposal.id) }))
    return {
      changes: changes.map((change) => [change.number, change.before, change.after]),
      read: read.changes.map((change) => [change.number, change.before, change.after, change.unit.reading]),
      issues: checked.issues,
      landed: (head?.proposed ?? []).flatMap((changes_Source) => changes_Source.changes.map((change) => change.kind === "REPLACE" ? change.reading : change.kind)),
      text
    }
  }
  const read = landedOf([2, 3])
  const named = landedOf([1])
  expect(read.changes).toEqual([[1, "const delay = BASE_DELAY_MS * 2 ** (n - 1);", "return withJitter(Math.min(BASE_DELAY_MS * 2 ** (n - 1), MAX_DELAY_MS));\n}\n\nfunction withJitter(delay) {"]])
  expect(read.read).toEqual([
    [2, "  const delay = BASE_DELAY_MS * 2 ** (n - 1);\n  return delay + Math.random() * (delay / 2);", "  return withJitter(Math.min(BASE_DELAY_MS * 2 ** (n - 1), MAX_DELAY_MS));", "REWRITTEN"],
    [3, "", "\nfunction withJitter(delay) {\n  return delay + Math.random() * (delay / 2);\n}\n", "REWRITTEN"]
  ])
  expect([read.issues, read.landed, read.text]).toEqual([[], ["REWRITTEN", "REWRITTEN"], BACKOFF_AFTER])
  expect(named.issues).toContain("change 1's lines are read in your units, changes 2 and 3: give them instead")
})

// the test drive's case: in backoff, the delay capped, its last lines
// rewritten as one, and the base delay renamed, on that line too; read in
// steps, the cap first, its text between with DELAY_MS still, the rename's
// step stated on the cap's text, the rename's own change on the file beside it
const STEPPED_BEFORE = "const DELAY_MS = 100;\n\nexport function backoff(n) {\n  const delay = DELAY_MS * 2 ** (n - 1);\n  return delay + Math.random() * (delay / 2);\n}\n"
const STEPPED_BETWEEN = "  return withJitter(Math.min(DELAY_MS * 2 ** (n - 1), MAX_DELAY_MS));"
const STEPPED_AFTER = "const BASE_DELAY_MS = 100;\n\nexport function backoff(n) {\n  return withJitter(Math.min(BASE_DELAY_MS * 2 ** (n - 1), MAX_DELAY_MS));\n}\n"
const UNITS_STEPPED: Array<_Unit_Grouped_> = [{ path: "backoff.js", before: { first: 3, last: 4 }, after: { first: 3, last: 3 }, reading: "EDITED", betweens: [{ lines: [STEPPED_BETWEEN], reading: "REWRITTEN" }] }]
const steppedLanded = (units: Array<_Unit_Grouped_>, proposals: Array<{ title: string, changes: Array<number> }>) => {
  const shell = shellMade()
  shell.handle({ kind: "OPEN_DOCUMENT", ending: "LF", path: "backoff.js", text: textOf(STEPPED_BEFORE), isPresent: true })
  shell.handle({ kind: "DRAFT", request: madeOf("r-1", "Cap the delay."), isStarting: true, path: "backoff.js" })
  const { job_Shell } = takenOf(shell, "j-1")
  const files: Array<_File_Copy_> = [{ given: givenOf(shell, "backoff.js"), effect: { kind: "CHANGE" as const }, text_Copy: textOf(STEPPED_AFTER) }]
  const changes = changesOf__Copy({ readings: [], files })
  const checked = landingOf__Grouping({ task: shell.taskOf("T-1")!, job_Shell, files, unplaceables: [], problems: [], structures: {}, grouping: { stamp: stampOf__Changes({ changes }), units, moves: [], frames: framesWholeOf(files), proposals: proposals.map((proposal) => ({ aim: { kind: "NEW" as const }, title: proposal.title, why: "Asked for.", changes: numbered(proposal.changes), ids_Request: ["r-1"] })), nothings: [], notes: notesFor(["r-1"]) } })
  if (checked.issues.length === 0) shell.handle({ kind: "HAND_BACK", id_Job: "j-1", landing: checked.landing })
  const head = shell.taskOf("T-1")?.heads.find((head_Each) => head_Each.path === "backoff.js")
  const idOf = (title: string) => checked.landing.proposals.find((proposal) => proposal.title === title)?.id ?? ""
  const textWith = (titles: Array<string>) => flatOf__Text(textWith__Sources({ model_TextEditor: { document: shell.documentOf("backoff.js").text, proposed: head?.proposed ?? [] }, sources: titles.map(idOf) }))
  const preview = previewOf__Landing({ task: shell.taskOf("T-1")!, job_Shell, files, landing: checked.landing })
  return { shell, changes, checked, idOf, textWith, preview }
}

test("backoff's cap and its base delay renamed, both on one line, read in steps, the cap first, the rename's step stated on its text, beside the rename's own change on the file: landed, the cap alone its text between, the rename alone only its own change, both the copy; the preview lists the rename's step under it, within the cap's change; landed with the rename first or last, its step kept, where landing it after the cap had taken its step out of the cap's change", () => {
  for (const proposals of [[{ title: "Cap the delay", changes: [3] }, { title: "Name the base delay", changes: [1, 4] }], [{ title: "Name the base delay", changes: [1, 4] }, { title: "Cap the delay", changes: [3] }]]) {
    const landed = steppedLanded(UNITS_STEPPED, proposals)
    expect(landed.changes.map((change) => change.number)).toEqual([1, 2])
    expect(landed.checked.issues).toEqual([])
    expect(landed.textWith(["Cap the delay", "Name the base delay"])).toBe(STEPPED_AFTER)
    expect(landed.textWith(["Cap the delay"])).toBe(`const DELAY_MS = 100;\n\nexport function backoff(n) {\n${STEPPED_BETWEEN}\n}\n`)
    expect(landed.textWith(["Name the base delay"])).toBe(STEPPED_BEFORE.replace("const DELAY_MS", "const BASE_DELAY_MS"))
    const items = landed.preview.flatMap((file) => file.frames.flatMap((frame) => frame.items))
    expect(items.filter((item) => item.source === landed.idOf("Name the base delay")).flatMap((item) => item.changes).flatMap((change) => change.kind === "REPLACE" ? [[change.before, change.after, change.titles_Around]] : [])).toEqual([["DELAY_MS", "BASE_DELAY_MS", []], ["DELAY_MS", "BASE_DELAY_MS", ["Cap the delay"]]])
  }
})

test("a unit read in steps refused: its steps in one proposal; one with no lines in the copy, as one new or removed is one step", () => {
  const together = steppedLanded(UNITS_STEPPED, [{ title: "All", changes: [1, 3, 4] }])
  const removed = steppedLanded([{ ...UNITS_STEPPED[0]!, after: { first: 3, last: 2 } }], [{ title: "Cap the delay", changes: [3] }, { title: "Name the base delay", changes: [1, 4] }])
  expect(together.checked.issues).toEqual(["changes 3 and 4 are steps of one unit, the second within the first, in one proposal: give them to proposals apart, or read them as one step"])
  expect(removed.checked.issues).toContain("change 3 is read in steps, but has no lines in your copy: a unit read in steps has lines on both sides, as one new or removed is one step")
})

test("a step of a unit read in steps with no lines refused, saying to take in a line kept beside the unit; where it had been taken, the lines it took out whole left as an empty line, the text applied not the text meant, found by planted-threaded", () => {
  const empty = steppedLanded([{ ...UNITS_STEPPED[0]!, betweens: [{ lines: [], reading: "REWRITTEN" }] }], [{ title: "Cap the delay", changes: [3] }, { title: "Name the base delay", changes: [1, 4] }])
  expect(empty.checked.issues.filter((issue) => issue.startsWith("change 3's step 1 has no lines: a step of a unit read in steps keeps a line"))).toHaveLength(1)
})

// the cap, with the rename's step stated on its words, revised by a job of
// its own: the rename isn't in that job's copy, as it's no proposal the job
// revises nor one the cap is stated on
const capRevised = (edit: (text: string) => string) => {
  const landed = steppedLanded(UNITS_STEPPED, [{ title: "Cap the delay", changes: [3] }, { title: "Name the base delay", changes: [1, 4] }])
  const id_Cap = landed.idOf("Cap the delay")
  landed.shell.handle({ kind: "REQUEST", id_Task: "T-1", request: { id: "r-2", notes: "Cap it at a minute.", aim: { kind: "PROPOSAL", id_Proposal: id_Cap, words: { kind: "ALL" } } }, isStarting: true, path: "backoff.js" })
  const second = takenOf(landed.shell, "j-2")
  const given = second.givens.find((given_Each) => given_Each.path === "backoff.js")!
  const files: Array<_File_Copy_> = [{ given, effect: { kind: "CHANGE" as const }, text_Copy: textOf(edit(flatOf__Text(given.text))) }]
  const changes = changesOf__Copy({ readings: [], files })
  const revised = landingOf__Grouping({ task: landed.shell.taskOf("T-1")!, job_Shell: second.job_Shell, files, unplaceables: [], problems: [], structures: {}, grouping: { stamp: stampOf__Changes({ changes }), units: [], moves: [], frames: framesWholeOf(files), proposals: [{ aim: { kind: "REVISION", id_Proposal: id_Cap }, title: "", why: "A minute.", changes: numbered(changes.map((change) => change.number)), ids_Request: ["r-2"] }], nothings: [], notes: notesFor(["r-2"]) } })
  if (revised.issues.length === 0) landed.shell.handle({ kind: "HAND_BACK", id_Job: "j-2", landing: revised.landing })
  const head = landed.shell.taskOf("T-1")?.heads.find((head_Each) => head_Each.path === "backoff.js")
  const textWith = (titles: Array<string>) => flatOf__Text(textWith__Sources({ model_TextEditor: { document: landed.shell.documentOf("backoff.js").text, proposed: head?.proposed ?? [] }, sources: titles.map(landed.idOf) }))
  const stale = (head?.stale ?? []).map((stale_Source) => [stale_Source.source, stale_Source.changes_Stale.map((change_Stale) => [change_Stale.on.kind, change_Stale.over.kind, flatOf__Text(change_Stale.over.text)])])
  return { issues: revised.issues, textWith, stale, idOf: landed.idOf, given: flatOf__Text(given.text) }
}

test("a proposal with another's stated on its words revised, threads being no bar to it: what's stated on its old words carried onto its next version, placed where its words now fall, not stale where the revision left them alone, stale over the words it was written on where the revision touched them, where revising a proposal threaded with another's had been refused", () => {
  const apart = capRevised((text) => text.replace("MAX_DELAY_MS", "60_000"))
  expect(apart.given).toBe(STEPPED_BEFORE.replace(/  const delay[^\n]*\n[^\n]*\n/, `${STEPPED_BETWEEN}\n`))
  expect(apart.issues).toEqual([])
  expect(apart.textWith(["Cap the delay", "Name the base delay"])).toBe(STEPPED_AFTER.replace("MAX_DELAY_MS", "60_000"))
  expect(apart.textWith(["Cap the delay"])).toBe(`const DELAY_MS = 100;\n\nexport function backoff(n) {\n${STEPPED_BETWEEN.replace("MAX_DELAY_MS", "60_000")}\n}\n`)
  expect(apart.textWith(["Name the base delay"])).toBe(STEPPED_BEFORE.replace("const DELAY_MS", "const BASE_DELAY_MS"))
  expect(apart.stale).toEqual([])
  const touched = capRevised((text) => text.replace("DELAY_MS * 2", "DELAY * 2"))
  expect(touched.issues).toEqual([])
  expect(touched.textWith(["Cap the delay"])).toBe(`const DELAY_MS = 100;\n\nexport function backoff(n) {\n${STEPPED_BETWEEN.replace("DELAY_MS * 2", "DELAY * 2")}\n}\n`)
  expect(touched.stale).toEqual([[touched.idOf("Name the base delay"), [["CHANGE", "RANGE", "DELAY_MS"]]]])
})

// two changes putting text in at one place, as doctor's line pass gives where
// an empty file's only line is kept, a line put in before it and one after:
// both take their line breaks from it, the first the break after it, the
// second the break before, which in an empty line are one place. Which goes
// first is known in one proposal, its changes in order, never across two,
// accepted either way round
test("two changes putting text in at one place, in two proposals, refused, as which comes first is only known with both, where accepted both they had made the text the wrong way round; in one proposal, landed in order, the copy", () => {
  const landedOf = (groups: Array<Array<number>>) => {
    const shell = shellMade()
    shell.handle({ kind: "OPEN_DOCUMENT", ending: "LF", path: "empty.txt", text: textOf(""), isPresent: true })
    shell.handle({ kind: "DRAFT", request: madeOf("r-1", "Fill it."), isStarting: true, path: "empty.txt" })
    const { job_Shell } = takenOf(shell, "j-1")
    const files: Array<_File_Copy_> = [{ given: givenOf(shell, "empty.txt"), effect: { kind: "CHANGE" as const }, text_Copy: textOf("a\n\na") }]
    const changes = changesOf__Copy({ readings: [], files })
    const checked = landingOf__Grouping({ task: shell.taskOf("T-1")!, job_Shell, files, unplaceables: [], problems: [], structures: {}, grouping: { stamp: stampOf__Changes({ changes }), units: [], moves: [], frames: framesWholeOf(files), proposals: groups.map((numbers, index) => ({ aim: { kind: "NEW" as const }, title: `Part ${index + 1}`, why: "Why.", changes: numbered(numbers), ids_Request: ["r-1"] })), nothings: [], notes: notesFor(["r-1"]) } })
    if (checked.issues.length === 0) shell.handle({ kind: "HAND_BACK", id_Job: "j-1", landing: checked.landing })
    const head = shell.taskOf("T-1")?.heads.find((head_Each) => head_Each.path === "empty.txt")
    const text = flatOf__Text(textWith__Sources({ model_TextEditor: { document: shell.documentOf("empty.txt").text, proposed: head?.proposed ?? [] }, sources: checked.landing.proposals.map((proposal) => proposal.id) }))
    return { changes: changes.map((change) => [change.number, change.range.from.line, change.range.from.offset, change.before, change.after]), issues: checked.issues, text }
  }
  const apart = landedOf([[2], [1]])
  const together = landedOf([[1, 2]])
  expect(apart.changes).toEqual([[1, 0, 0, "", "a\n"], [2, 0, 0, "", "\na"]])
  expect(apart.issues).toEqual(["changes 1 and 2 both put text in at one place, line 1 of empty.txt, so they go in one proposal: which comes first is only known with both"])
  expect([together.issues, together.text]).toEqual([[], "a\n\na"])
})

// frames, lines read together, the task's: an agent framing what it changed
// on lines no frame holds, in the lines as it was given them, past what you
// typed, the same lines its changes are said to be on; landed
// on the task's head, merged where they share lines, carried across edits,
// and drawn whole by the editor
const framedLanded = (shell: _Shell_, job_Shell: _Job_Shell_, id_Request: string, edit: (text: string) => string, frames: Array<{ path: string, first: number, last: number, why: string }>) => {
  const given = job_Shell.state.kind === "BEING_WORKED_ON" ? job_Shell.state.givens.find((given_Each) => given_Each.path === "retry.js") : undefined
  if (given === undefined) throw new Error("no given")
  const files: Array<_File_Copy_> = [{ given, effect: { kind: "CHANGE" as const }, text_Copy: textOf(edit(flatOf__Text(given.text))) }]
  const changes = changesOf__Copy({ readings: [], files })
  const checked = landingOf__Grouping({ task: shell.taskOf("T-1")!, job_Shell, files, unplaceables: [], problems: [], structures: {}, grouping: { stamp: stampOf__Changes({ changes }), units: [], moves: [], frames, proposals: [{ aim: { kind: "NEW" }, title: "Agent's", why: "Why.", changes: numbered(changes.map((change) => change.number)), ids_Request: [id_Request] }], nothings: [], notes: notesFor([id_Request]) } })
  if (checked.issues.length === 0) shell.handle({ kind: "HAND_BACK", id_Job: job_Shell.id, landing: checked.landing })
  return { given, checked, listed: framesOf__Copy({ givens: [given] }) }
}
const framesOf = (shell: _Shell_) => shell.taskOf("T-1")?.heads.find((head) => head.path === "retry.js")?.frames

test("an agent's change on lines no frame holds refused till it frames it, in the lines as it was given them, past the line you typed above it; its frame landed on the task's head in the file's lines; the next job given it in the lines as given it, a change in it needing no other, a frame reaching it making one frame with it; carried across your typing, growing with what's typed in it; and the editor drawing the change's frame whole", () => {
  const shell = shellMade()
  shell.handle({ kind: "DRAFT", request: madeOf("r-1", "Tidy it."), isStarting: false, path: "retry.js" })
  yoursBy(shell, [replaceOf(0, 0, 0, "// top\n")])
  const first = jobFor(shell, "r-2")
  const bare = framedLanded(shell, first.job_Shell, "r-2", (text) => text.replace("= 5;", "= 3;"), [])
  const framed = framedLanded(shell, first.job_Shell, "r-2", (text) => text.replace("= 5;", "= 3;"), [{ path: "retry.js", first: 2, last: 3, why: "" }])
  const frames_First = framesOf(shell)
  const second = jobFor(shell, "r-3")
  const inside = framedLanded(shell, second.job_Shell, "r-3", (text) => text.replace("= 100;", "= 50;"), [{ path: "retry.js", first: 3, last: 5, why: "" }])
  const frames_Second = framesOf(shell)
  shell.handle({ kind: "EDIT", path: "retry.js", version: shell.documentOf("retry.js").version, id_After: "test:gap", transaction: { steps: [{ kind: "TEXT", id_Text: { kind: "DOCUMENT" }, range: { from: { line: 2, offset: 0 }, to: { line: 2, offset: 0 } }, next: textOf("// gap\n") }] }, mode: { kind: "MANUAL" } })
  const host = new _Host_({ name_Document: "retry.js", target_Mode: { kind: "TASK", id: "T-1" }, files: ["retry.js"], at: Date.now(), attributes: new Map(), state_Shell: shell.state(), idOf__Request_New: idsCounted(), observers: [{ sent: () => {}, opening: () => {}, gone: () => {}, shown: () => {}, boarded: () => {} }], mailbox: { waits: 0, called: 0, waits_Job: [] } })
  const update_Host = host.showing()?.update_Host
  if (update_Host === undefined) throw new Error("nothing shown")
  const viewModel = viewModelOf__Model({ ...update_Host, source_Yours: "yours", module_Language: MODULE_PLAINTEXT, module_Reading: MODULE_READING_TEXT })
  expect(flatOf__Text(first.givens[0]!.text).startsWith("// top\nconst ATTEMPTS = 5;")).toBe(true)
  expect(bare.checked.issues).toEqual(["change 1, on line 2 of retry.js, is on lines no frame holds: say the frame it's read in under \"frames\", {\"path\": \"retry.js\", \"first\": <line>, \"last\": <line>}, in the lines as you were given them, as this change's are said, not your copy's as it is now, the narrowest whole unit holding it"])
  expect(framed.checked.issues).toEqual([])
  expect(framed.checked.landing.frames.map((frame) => [frame.path, frame.first, frame.last])).toEqual([["retry.js", 0, 1]])
  expect(frames_First).toEqual([{ kind: "PROPOSED", first: 0, last: 1 }])
  expect(second.givens[0]?.frames).toEqual([{ kind: "PROPOSED", first: 0, last: 1 }])
  expect(inside.listed).toEqual([{ path: "retry.js", first: 2, last: 3, by: "TASK" }])
  expect(inside.checked.issues).toEqual([])
  expect(frames_Second).toEqual([{ kind: "PROPOSED", first: 0, last: 3 }])
  expect(framesOf(shell)).toEqual([{ kind: "PROPOSED", first: 0, last: 4 }])
  expect([update_Host.ranges_Frame, viewModel.blocks.flatMap((block) => block.kind === "FRAME" ? [block.range] : [])]).toEqual([[{ first: 1, last: 5 }], [{ first: 1, last: 5 }]])
})

test("a frame you shaped is yours, listed to the agent as the person's; an agent's frame reaching past it refused till it says why, and a change crossing its edge till a frame of its reaches past it; landed, yours reshaped, the lines you set and the agent's why kept, listed to the next job as the person's still, a frame inside it needing no why", () => {
  const shell = shellMade()
  shell.handle({ kind: "DRAFT", request: madeOf("r-1", "Tidy it."), isStarting: false, path: "retry.js" })
  yoursBy(shell, [replaceOf(0, 0, 0, "// top\n")])
  shell.handle({ kind: "FRAME", id_Task: "T-1", path: "retry.js", frames: [{ first: 0, last: 0 }], frames_Yours: [{ first: 0, last: 0 }] })
  const frames_Set = framesOf(shell)
  const first = jobFor(shell, "r-2")
  const listed_First = framesOf__Copy({ givens: first.givens })
  const twoLines = (text: string) => text.replace("= 5;", "= 3;").replace("= 100;", "= 50;")
  const unexplained = framedLanded(shell, first.job_Shell, "r-2", twoLines, [{ path: "retry.js", first: 2, last: 3, why: "" }])
  const crossing = framedLanded(shell, first.job_Shell, "r-2", (text) => text.replace("const ATTEMPTS = 5;\nconst DELAY_MS = 100;", "const LIMITS = { attempts: 3, delayMs: 50 };"), [{ path: "retry.js", first: 3, last: 3, why: "" }])
  const explained = framedLanded(shell, first.job_Shell, "r-2", twoLines, [{ path: "retry.js", first: 2, last: 3, why: "Both limits are read together." }])
  const frames_Reshaped = framesOf(shell)
  const second = jobFor(shell, "r-3")
  const listed_Second = framesOf__Copy({ givens: second.givens })
  const inside = framedLanded(shell, second.job_Shell, "r-3", (text) => text.replace("ATTEMPTS", "TRIES"), [{ path: "retry.js", first: 2, last: 2, why: "" }])
  expect(frames_Set).toEqual([{ kind: "YOURS", first: 0, last: 0 }])
  expect(listed_First).toEqual([{ path: "retry.js", first: 2, last: 2, by: "PERSON" }])
  expect(unexplained.checked.issues).toEqual(["frame 1, lines 2–3 of retry.js, reaches past lines 2–2, a frame the person set: say why you reshape theirs, under its \"why\", or keep it inside theirs"])
  expect(crossing.checked.issues).toEqual(["change 1, on lines 2–3 of retry.js, crosses the edge of lines 2–2, a frame the person set: say the frame it's read in under \"frames\", holding it and reaching past theirs, with why you reshape theirs under its \"why\""])
  expect(explained.checked.issues).toEqual([])
  expect(frames_Reshaped).toEqual([{ kind: "RESHAPED", first: 0, last: 1, lines_Yours: { first: 0, last: 0 }, why: "Both limits are read together." }])
  expect(listed_Second).toEqual([{ path: "retry.js", first: 2, last: 3, by: "PERSON" }])
  expect(inside.checked.issues).toEqual([])
  expect(framesOf(shell)).toEqual(frames_Reshaped)
})

test("a preview, how a hand back will be drawn: each file's frames its proposals are in, in the lines as given, each frame's proposals, the person's edits and the task's beside the agent's, and each change, what becomes what, what's put in or taken out, what moves where and lands from where, and whose change it's inside", () => {
  const shell = shellMade()
  shell.handle({ kind: "DRAFT", request: madeOf("r-1", "Tidy it."), isStarting: false, path: "retry.js" })
  yoursBy(shell, [replaceOf(0, 0, 0, "// top\n")])
  const job = jobFor(shell, "r-2")
  const given = job.givens[0]!
  const files: Array<_File_Copy_> = [{ given, effect: { kind: "CHANGE" as const }, text_Copy: textOf(flatOf__Text(given.text).replace("= 5;", "= 3;").replace("export function retry() {}\n", "")) }]
  const changes = changesOf__Copy({ readings: [], files })
  const checked = landingOf__Grouping({ task: shell.taskOf("T-1")!, job_Shell: job.job_Shell, files, unplaceables: [], problems: [], structures: {}, grouping: { stamp: stampOf__Changes({ changes }), units: [], moves: [], frames: [{ path: "retry.js", first: 2, last: 3, why: "" }, { path: "retry.js", first: 4, last: 5, why: "" }], proposals: [{ aim: { kind: "NEW" }, title: "Fewer attempts", why: "Why.", changes: numbered([1]), ids_Request: ["r-2"] }, { aim: { kind: "NEW" }, title: "Drop retry", why: "Why.", changes: numbered([2]), ids_Request: ["r-2"] }], nothings: [], notes: notesFor(["r-2"]) } })
  const preview = previewOf__Landing({ task: shell.taskOf("T-1")!, job_Shell: job.job_Shell, files, landing: checked.landing })
  const shell_Open = shellMade()
  shell_Open.handle({ kind: "DRAFT", request: madeOf("r-1", "Tidy it."), isStarting: true, path: "retry.js" })
  landedBy(shell_Open, "j-1", "p", [replaceOf(0, 6, 18, "TRIES = 3")])
  const job_Open = jobFor(shell_Open, "r-2")
  const files_Open: Array<_File_Copy_> = [{ given: job_Open.givens[0]!, effect: { kind: "CHANGE" as const }, text_Copy: textOf(TEXT.replace("ATTEMPTS =", "RETRIES =")) }]
  const changes_Open = changesOf__Copy({ readings: [], files: files_Open })
  const checked_Open = landingOf__Grouping({ task: shell_Open.taskOf("T-1")!, job_Shell: job_Open.job_Shell, files: files_Open, unplaceables: [], problems: [], structures: {}, grouping: { stamp: stampOf__Changes({ changes: changes_Open }), units: [], moves: [], frames: framesWholeOf(files_Open), proposals: [{ aim: { kind: "NEW" }, title: "Say retries", why: "Why.", changes: numbered([1]), ids_Request: ["r-2"] }], nothings: [], notes: notesFor(["r-2"]) } })
  const preview_Open = previewOf__Landing({ task: shell_Open.taskOf("T-1")!, job_Shell: job_Open.job_Shell, files: files_Open, landing: checked_Open.landing })
  const helper = "const x = 1\n\nfunction helper() {\n  return x\n}\n\nexport function main() {\n  return helper()\n}\n"
  const helper_Moved = "const x = 1\n\nexport function main() {\n  return helper()\n}\n\nfunction helper() {\n  return x\n}\n"
  const down = movesLanded([], helper, helper_Moved, sidesOf, (moves) => [{ title: "Helpers after", changes: numbered(moves.flatMap((move) => move.numbers)) }])
  const linesOf = (first: number, last: number) => ({ first, last })
  expect([checked.issues, checked_Open.issues, down.checked.issues]).toEqual([[], [], []])
  expect(preview).toEqual([{ path: "retry.js", frames: [
    { lines: linesOf(2, 3), items: [
      { source: "yours", title: "Your edits", whose: "YOURS", effect: { kind: "CHANGE" as const }, changes: [{ kind: "REPLACE", lines: linesOf(2, 1), before: "", after: "// top\n", titles_Around: [] }] },
      { source: "j-1.1", title: "Fewer attempts", whose: "NEW", effect: { kind: "CHANGE" as const }, changes: [{ kind: "REPLACE", lines: linesOf(2, 2), before: "5", after: "3", titles_Around: [] }] }
    ] },
    { lines: linesOf(4, 5), items: [{ source: "j-1.2", title: "Drop retry", whose: "NEW", effect: { kind: "CHANGE" as const }, changes: [{ kind: "REPLACE", lines: linesOf(5, 5), before: "export function retry() {}\n", after: "", titles_Around: [] }] }] }
  ] }])
  expect(preview_Open).toEqual([{ path: "retry.js", frames: [{ lines: linesOf(1, 5), items: [
    { source: "p", title: "p", whose: "OPEN", effect: { kind: "CHANGE" as const }, changes: [{ kind: "REPLACE", lines: linesOf(1, 1), before: "ATTEMPTS = 5", after: "TRIES = 3", titles_Around: [] }] },
    { source: "j-2.1", title: "Say retries", whose: "NEW", effect: { kind: "CHANGE" as const }, changes: [{ kind: "REPLACE", lines: linesOf(1, 1), before: "ATTEMPTS", after: "RETRIES", titles_Around: ["p"] }] }
  ] }] }])
  expect(down.preview).toEqual([{ path: "moves.js", frames: [{ lines: linesOf(1, 10), items: [
    { source: "j-1.1", title: "Helpers after", whose: "NEW", effect: { kind: "CHANGE" as const }, changes: [{ kind: "MOVE", lines: linesOf(2, 5), lines_At: linesOf(10, 9) }, { kind: "LANDING", lines: linesOf(10, 9), lines_From: linesOf(2, 5) }] }
  ] }] }])
})

// the frames the editor draws, through the host, as a page would
const rangesDrawnOf = (shell: _Shell_, path: string) => {
  const host = new _Host_({ name_Document: path, target_Mode: { kind: "TASK", id: "T-1" }, files: ["retry.js"], at: Date.now(), attributes: new Map(), state_Shell: shell.state(), idOf__Request_New: idsCounted(), observers: [{ sent: () => {}, opening: () => {}, gone: () => {}, shown: () => {}, boarded: () => {} }], mailbox: { waits: 0, called: 0, waits_Job: [] } })
  const update_Host = host.showing()?.update_Host
  if (update_Host === undefined) throw new Error("nothing shown")
  const viewModel = viewModelOf__Model({ ...update_Host, source_Yours: "yours", ranges_Frame: [], module_Language: MODULE_PLAINTEXT, module_Reading: MODULE_READING_TEXT })
  return viewModel.blocks.flatMap((block) => block.kind === "FRAME" ? [block.range] : [])
}

test("a preview frames what the editor will: a proposal taking out a line's break and changing the line after it framed from the line it joins onto, as the editor frames it, where the preview had framed without the editor's growing and left the joined line out", () => {
  const shell = shellMade()
  shell.handle({ kind: "DRAFT", request: madeOf("r-1", "Tidy it."), isStarting: true, path: "retry.js" })
  const { job_Shell, givens } = takenOf(shell, "j-1")
  const landing: _Landing_Handed_ = { proposals: [{ id: "j-1.1", path: "retry.js", effect: { kind: "CHANGE" as const }, title: "Joined", rationale: "", version: shell.documentOf("retry.js").version, changes: onFile([{ kind: "REPLACE", reading: "EDITED", within: [], kept: { kind: "COMPARED" as const }, range: { from: { line: 1, offset: 21 }, to: { line: 2, offset: 0 } }, next: textOf("") }, { kind: "REPLACE", reading: "EDITED", within: [], kept: { kind: "COMPARED" as const }, range: { from: { line: 2, offset: 0 }, to: { line: 3, offset: 6 } }, next: textOf(" // joined\nexport default") }]), ids_Request: ["r-1"] }], nothings: [], notes: notesFor(["r-1"]), frames: [] }
  const preview = previewOf__Landing({ task: shell.taskOf("T-1")!, job_Shell, files: [{ given: givens[0]!, effect: { kind: "CHANGE" as const }, text_Copy: givens[0]!.text }], landing })
  shell.handle({ kind: "HAND_BACK", id_Job: "j-1", landing })
  expect(preview.flatMap((file) => file.frames.map((frame) => frame.lines))).toEqual([{ first: 2, last: 4 }])
  expect(rangesDrawnOf(shell, "retry.js")).toEqual([{ first: 2, last: 4 }])
})

test("a frame said wrong, each said: on a file the job wasn't given and didn't change, and on lines that aren't the file's", () => {
  const shell = shellMade()
  shell.handle({ kind: "DRAFT", request: madeOf("r-1", "Tidy it."), isStarting: true, path: "retry.js" })
  const { job_Shell } = takenOf(shell, "j-1")
  const checked = framedLanded(shell, job_Shell, "r-1", (text) => text.replace("= 5;", "= 3;"), [{ path: "notes.md", first: 1, last: 2, why: "" }, { path: "retry.js", first: 3, last: 2, why: "" }, { path: "retry.js", first: 1, last: 9, why: "" }, { path: "retry.js", first: 1, last: 1, why: "" }])
  expect(checked.checked.issues).toEqual(["frame 1 is on notes.md, which isn't a file you were given or changed", "frame 2, lines 3–2 of retry.js, isn't lines of it as you were given it, 1 to 5", "frame 3, lines 1–9 of retry.js, isn't lines of it as you were given it, 1 to 5"])
})

// a job's work handed back on a task with changes of its own, the case's
// first job landing them, as given, whatever the editor would draw: yours,
// typed in the task, and proposals, open or accepted, a move among them
const landedBy = (shell: _Shell_, id_Job: string, id_Proposal: string, changes: [_Change_, ...Array<_Change_>]) => {
  shell.handle({ kind: "TAKE", id_Job, note: "" })
  shell.handle({ kind: "HAND_BACK", id_Job, landing: { proposals: [{ id: id_Proposal, path: "retry.js", effect: { kind: "CHANGE" as const }, title: id_Proposal, rationale: "", version: shell.documentOf("retry.js").version, changes: onFile(changes), ids_Request: [] }], nothings: [], notes: notesFor([]), frames: [] } })
}
const yoursBy = (shell: _Shell_, changes: [_Change_, ...Array<_Change_>]) => shell.handle({ kind: "EDIT", path: "retry.js", version: shell.documentOf("retry.js").version, id_After: "test:yours", transaction: { steps: [{ kind: "SOURCE", on: { kind: "DOCUMENT" as const }, source: "yours", changes }] }, mode: { kind: "TASK", id_Task: "T-1", proposed_Before: [], proposed: [{ source: "yours", changes }] } })
const replaceOf = (line: number, from: number, to: number, next: string): _Change_ => ({ kind: "REPLACE", reading: "EDITED", within: [], kept: { kind: "COMPARED" as const }, range: { from: { line, offset: from }, to: { line, offset: to } }, next: textOf(next) })
// a change as a landing makes it, keeping none of the words it replaces
const keptNoneOf = (change: _Change_): _Change_ => change.kind === "REPLACE" ? { ...change, kept: { kind: "RECORDED", stretches: [] } } : change
// two proposals threaded on one line, as an agent hands them back: the
// delay capped, its line rewritten, and the base delay renamed, stated on
// the cap's text, its own proposal with no change of its own on the file
const threadedBy = (shell: _Shell_, id_Job: string) => {
  const capped = TEXT.split("\n")[1]!.replace("= 100;", "= Math.min(DELAY_MS, 30_000);")
  const at = capped.indexOf("DELAY_MS", capped.indexOf("("))
  shell.handle({ kind: "TAKE", id_Job, note: "" })
  shell.handle({ kind: "HAND_BACK", id_Job, landing: { proposals: [
    { id: "cap", path: "retry.js", effect: { kind: "CHANGE" as const }, title: "Cap the delay", rationale: "", version: shell.documentOf("retry.js").version, changes: onFile([{ kind: "REPLACE" as const, range: { from: { line: 1, offset: 0 }, to: { line: 1, offset: TEXT.split("\n")[1]!.length } }, next: textOf(capped), reading: "REWRITTEN" as const, within: [{ source: "rename", changes: [replaceOf(0, at, at + "DELAY_MS".length, "BASE_DELAY_MS")] }], kept: { kind: "COMPARED" as const } }]), ids_Request: [] },
    { id: "rename", path: "retry.js", effect: { kind: "CHANGE" as const }, title: "Name the base delay", rationale: "", version: shell.documentOf("retry.js").version, changes: onFile([]), ids_Request: [] }
  ], nothings: [], notes: notesFor([]), frames: [] } })
  return capped
}
const linesOn = (shell: _Shell_, sources: Array<string>): Array<string> => textWith__Sources({ model_TextEditor: { document: shell.documentOf("retry.js").text, proposed: shell.taskOf("T-1")?.heads.find((head) => head.path === "retry.js")?.proposed ?? [] }, sources }).lines

test("a proposal threaded through another's, its change stated on the other's text: shown only with it, the cap alone its text, the cap and the rename both; dismissed, gone from within the cap's change", () => {
  const shell = shellMade()
  shell.handle({ kind: "DRAFT", request: madeOf("r-1", "Cap it."), isStarting: true, path: "retry.js" })
  const capped = threadedBy(shell, "j-1")
  expect(linesOn(shell, ["cap"])[1]).toBe(capped)
  expect(linesOn(shell, ["cap", "rename"])[1]).toBe(capped.replace("(DELAY_MS", "(BASE_DELAY_MS"))
  expect(linesOn(shell, ["rename"])[1]).toBe(TEXT.split("\n")[1])
  shell.handle({ kind: "DISMISS_PROPOSAL", id_Task: "T-1", id_Proposal: "rename" })
  expect(linesOn(shell, ["cap", "rename"])[1]).toBe(capped)
})

test("a task applied with a proposal threaded through another's: both accepted, the file both; the one within accepted and the other rejected, the file without either, as a change within applies only with the change it's within", () => {
  const appliedWith = (decision_Cap: "ACCEPTED" | "REJECTED") => {
    const shell = shellMade()
    shell.handle({ kind: "DRAFT", request: madeOf("r-1", "Cap it."), isStarting: true, path: "retry.js" })
    threadedBy(shell, "j-1")
    shell.handle({ kind: "DECIDE", id_Task: "T-1", id_Proposal: "cap", decision: decision_Cap })
    shell.handle({ kind: "DECIDE", id_Task: "T-1", id_Proposal: "rename", decision: "ACCEPTED" })
    shell.handle({ kind: "END", id_Task: "T-1", kind_End: "APPLY" })
    return flatOf__Text(shell.documentOf("retry.js").text)
  }
  expect(appliedWith("ACCEPTED")).toBe(TEXT.replace("= 100;", "= Math.min(BASE_DELAY_MS, 30_000);"))
  expect(appliedWith("REJECTED")).toBe(TEXT)
})

const jobFor = (shell: _Shell_, id_Request: string) => {
  shell.handle({ kind: "REQUEST", id_Task: "T-1", request: madeOf(id_Request, "Tidy it."), isStarting: true, path: "retry.js" })
  return takenOf(shell, shell.model_Shell.jobs.at(-1)?.id ?? "")
}
const handedOf = (shell: _Shell_, job_Shell: _Job_Shell_, id_Request: string, edit: (text: string) => string) => {
  const given = job_Shell.state.kind === "BEING_WORKED_ON" ? job_Shell.state.givens[0] : undefined
  if (given === undefined) throw new Error("no given")
  const text_Copy = edit(flatOf__Text(given.text))
  const numbers = changesOf__Copy({ readings: [], files: [{ given, effect: { kind: "CHANGE" as const }, text_Copy: textOf(text_Copy) }] }).map((change) => change.number)
  const checked = checkedOf(shell, job_Shell, text_Copy, () => ({ units: [], proposals: [{ aim: { kind: "NEW" }, title: "Agent's", why: "Why.", changes: numbered(numbers), ids_Request: [id_Request] }], nothings: [], notes: notesFor([id_Request]) }))
  return { checked, clashes: checked.issues.length > 0 ? [] : shell.clashesOf({ id_Task: "T-1", landing: checked.landing }) }
}
const drawableAfter = (shell: _Shell_, job_Shell: _Job_Shell_, landing: _Landing_Handed_) => {
  shell.handle({ kind: "HAND_BACK", id_Job: job_Shell.id, landing })
  const head = shell.taskOf("T-1")?.heads.find((head_Each) => head_Each.path === "retry.js")
  return { refusals: refusalsAcross__Sources(head?.proposed ?? []), head, sources_Drawn: sourcesDrawnOf(shell) }
}
// the task as the editor draws it, through the host, as a page would: the
// proposals it lists in its frames
const sourcesDrawnOf = (shell: _Shell_) => {
  const host = new _Host_({ name_Document: "retry.js", target_Mode: { kind: "TASK", id: "T-1" }, files: ["retry.js"], at: Date.now(), attributes: new Map(), state_Shell: shell.state(), idOf__Request_New: idsCounted(), observers: [{ sent: () => {}, opening: () => {}, gone: () => {}, shown: () => {}, boarded: () => {} }], mailbox: { waits: 0, called: 0, waits_Job: [] } })
  const update_Host = host.showing()?.update_Host
  if (update_Host === undefined) throw new Error("nothing shown")
  const viewModel = viewModelOf__Model({ ...update_Host, source_Yours: "yours", ranges_Frame: [], module_Language: MODULE_PLAINTEXT, module_Reading: MODULE_READING_TEXT })
  return [...new Set(viewModel.blocks.flatMap((block) => block.kind === "FRAME" ? block.parts.flatMap((part) => part.kind === "PROPOSAL_LIST" ? part.items.map((item) => item.source) : []) : []))].toSorted()
}

test("around your edits, as the editor nests: a change taking in the whole of what you typed and more lands with yours nested in it; one with just your span, or in part of it, stated on what you typed, as a change falling in another's words is, where they had been refused, as a clash and as no change going in another's text", () => {
  const shell = shellMade()
  shell.handle({ kind: "DRAFT", request: madeOf("r-1", "Tidy it."), isStarting: false, path: "retry.js" })
  yoursBy(shell, [replaceOf(0, 6, 14, "MAX_ATTEMPTS = 7")])
  const job = jobFor(shell, "r-2")
  const around = handedOf(shell, job.job_Shell, "r-2", (text) => text.replace("MAX_ATTEMPTS = 7 = 5", "RETRIES = 3"))
  const same = handedOf(shell, job.job_Shell, "r-2", (text) => text.replace("MAX_ATTEMPTS = 7", "TRIES"))
  const part = handedOf(shell, job.job_Shell, "r-2", (text) => text.replace("= 7", "= 3"))
  expect(flatOf__Text(job.givens[0]!.text).startsWith("const MAX_ATTEMPTS = 7 = 5;")).toBe(true)
  expect([around.checked.issues, around.clashes, around.checked.landing.proposals[0]?.changes.map((change_Landed) => change_Landed.change)]).toEqual([[], [], [keptNoneOf(replaceOf(0, 6, 18, "RETRIES = 3"))]])
  const yours = { kind: "CHANGE" as const, source: "yours", index: 0, on: { kind: "DOCUMENT" as const } }
  expect([same.checked.issues, same.clashes, same.checked.landing.proposals[0]?.changes]).toEqual([[], [], [{ on: yours, change: keptNoneOf(replaceOf(0, 0, 16, "TRIES")), edits: { kind: "NONE" } }]])
  expect([part.checked.issues, part.clashes, part.checked.landing.proposals[0]?.changes]).toEqual([[], [], [{ on: yours, change: keptNoneOf(replaceOf(0, 15, 16, "3")), edits: { kind: "NONE" } }]])
  const drawn = drawableAfter(shell, job.job_Shell, around.checked.landing)
  expect([drawn.refusals, drawn.sources_Drawn]).toEqual([[], ["j-1.1", "yours"]])
  for (const [edit, text] of [[(text_Given: string) => text_Given.replace("MAX_ATTEMPTS = 7", "TRIES"), "const TRIES = 5;"], [(text_Given: string) => text_Given.replace("= 7", "= 3"), "const MAX_ATTEMPTS = 3 = 5;"]] as const) {
    const shell_Within = shellMade()
    shell_Within.handle({ kind: "DRAFT", request: madeOf("r-1", "Tidy it."), isStarting: false, path: "retry.js" })
    yoursBy(shell_Within, [replaceOf(0, 6, 14, "MAX_ATTEMPTS = 7")])
    const job_Within = jobFor(shell_Within, "r-2")
    const within = handedOf(shell_Within, job_Within.job_Shell, "r-2", edit)
    const drawn_Within = drawableAfter(shell_Within, job_Within.job_Shell, within.checked.landing)
    expect([drawn_Within.refusals, drawn_Within.sources_Drawn]).toEqual([[], ["j-1.1", "yours"]])
    const proposed = drawn_Within.head?.proposed ?? []
    expect(flatOf__Text(textWith__Sources({ model_TextEditor: { document: shell_Within.documentOf("retry.js").text, proposed }, sources: ["yours", "j-1.1"] })).startsWith(text)).toBe(true)
    expect(flatOf__Text(textWith__Sources({ model_TextEditor: { document: shell_Within.documentOf("retry.js").text, proposed }, sources: ["j-1.1"] })).startsWith("const ATTEMPTS = 5;")).toBe(true)
  }
})

// a change the agent stated on what you typed, landed after you typed more:
// what you typed while it worked, as the job's given is the tree when it
// was taken
const withinYoursAfter = (typed: [_Change_, ...Array<_Change_>]) => {
  const shell = shellMade()
  shell.handle({ kind: "DRAFT", request: madeOf("r-1", "Tidy it."), isStarting: false, path: "retry.js" })
  yoursBy(shell, [replaceOf(0, 6, 14, "MAX_ATTEMPTS = 7")])
  const job = jobFor(shell, "r-2")
  const within = handedOf(shell, job.job_Shell, "r-2", (text) => text.replace("= 7", "= 3"))
  const proposed_Before = shell.taskOf("T-1")?.heads.find((head_Each) => head_Each.path === "retry.js")?.proposed ?? []
  shell.handle({ kind: "EDIT", path: "retry.js", version: shell.documentOf("retry.js").version, id_After: "test:typed", transaction: { steps: [{ kind: "SOURCE", on: { kind: "DOCUMENT" as const }, source: "yours", changes: typed }] }, mode: { kind: "TASK", id_Task: "T-1", proposed_Before, proposed: [{ source: "yours", changes: typed }] } })
  shell.handle({ kind: "HAND_BACK", id_Job: job.job_Shell.id, landing: within.checked.landing })
  const head = shell.taskOf("T-1")?.heads.find((head_Each) => head_Each.path === "retry.js")
  const textWith = (sources: Array<string>) => flatOf__Text(textWith__Sources({ model_TextEditor: { document: shell.documentOf("retry.js").text, proposed: head?.proposed ?? [] }, sources })).split("\n")[0]
  return { issues: within.checked.issues, textWith, stale: (head?.stale ?? []).map((stale_Source) => [stale_Source.source, stale_Source.changes_Stale.map((change_Stale) => [change_Stale.on.kind, flatOf__Text(change_Stale.over.text)]), stale_Source.count_Dropped]), refusals: refusalsAcross__Sources(head?.proposed ?? []) }
}

test("a change stated on what you typed, landed after you typed more, found on your edit it was stated on, not the one at its place in the list, and carried onto its words now, stale where you typed over them, where a new edit of yours before it had it landed on that one", () => {
  const before = withinYoursAfter([replaceOf(0, 0, 5, "let"), replaceOf(0, 6, 14, "MAX_ATTEMPTS = 7")])
  expect([before.issues, before.refusals, before.stale]).toEqual([[], [], []])
  expect([before.textWith(["yours", "j-1.1"]), before.textWith(["yours"]), before.textWith(["j-1.1"])]).toEqual(["let MAX_ATTEMPTS = 3 = 5;", "let MAX_ATTEMPTS = 7 = 5;", "const ATTEMPTS = 5;"])
  const inside = withinYoursAfter([replaceOf(0, 6, 14, "THE_MAX_ATTEMPTS = 7")])
  expect([inside.refusals, inside.stale, inside.textWith(["yours", "j-1.1"])]).toEqual([[], [], "const THE_MAX_ATTEMPTS = 3 = 5;"])
  const over = withinYoursAfter([replaceOf(0, 6, 14, "MAX_ATTEMPTS = 8")])
  expect([over.refusals, over.stale, over.textWith(["yours", "j-1.1"])]).toEqual([[], [["j-1.1", [["CHANGE", "7"]], 0]], "const MAX_ATTEMPTS = 3 = 5;"])
})

test("a change landed on the file as it was when the job was taken, carried onto the file as read since, stale where what was read changed its words, the stale kept, where the landing had marked a copy of the change the restate replaced, so the mark was lost", () => {
  const shell = shellMade()
  shell.handle({ kind: "DRAFT", request: madeOf("r-1", "Tidy it."), isStarting: true, path: "retry.js" })
  const { job_Shell } = takenOf(shell, "j-1")
  const handed = handedOf(shell, job_Shell, "r-1", (text) => text.replace("ATTEMPTS = 5", "RETRIES = 3"))
  shell.handle({ kind: "READ_FILE", ending: "LF", path: "retry.js", text: textOf(TEXT.replace("ATTEMPTS = 5", "ATTEMPTS = 6")) })
  shell.handle({ kind: "HAND_BACK", id_Job: job_Shell.id, landing: handed.checked.landing })
  const head = shell.taskOf("T-1")?.heads.find((head_Each) => head_Each.path === "retry.js")
  expect(handed.checked.issues).toEqual([])
  expect((head?.stale ?? []).map((stale_Source) => [stale_Source.source, stale_Source.changes_Stale.map((change_Stale) => [change_Stale.on.kind, change_Stale.index, flatOf__Text(change_Stale.over.text).split("\n")[0]]), stale_Source.count_Dropped])).toEqual([["j-1.1", [["DOCUMENT", 0, "ATTEMPTS = 5"]], 0]])
})

test("an open proposal, not in the copy, its words the file's there: a change inside its span lands nested, applying only if it's rejected; one crossing its edge, which the editor can't draw, refused as a clash", () => {
  const shell = shellMade()
  shell.handle({ kind: "DRAFT", request: madeOf("r-1", "Tidy it."), isStarting: true, path: "retry.js" })
  landedBy(shell, "j-1", "p", [replaceOf(0, 6, 18, "TRIES = 3")])
  const job = jobFor(shell, "r-2")
  const inside = handedOf(shell, job.job_Shell, "r-2", (text) => text.replace("ATTEMPTS =", "RETRIES ="))
  const crossing = handedOf(shell, job.job_Shell, "r-2", (text) => text.replace("const ATTEMPTS", "let TRIES"))
  expect(flatOf__Text(job.givens[0]!.text)).toBe(TEXT)
  expect([inside.checked.issues, inside.clashes]).toEqual([[], []])
  expect(crossing.clashes).toEqual(["proposal \"Agent's\" can't be drawn with proposal \"p\" on retry.js: one of its changes shares the span of one of theirs, or crosses its edge; a change has to take in another's whole span, or stay apart from it"])
  const drawn = drawableAfter(shell, job.job_Shell, inside.checked.landing)
  expect([drawn.refusals, drawn.sources_Drawn]).toEqual([[], ["j-2.1", "p"]])
})

test("an accepted move, in the copy where it lands: a change inside the text it carries lands on that text where the move takes it from, carried by it; one reaching across its edge refused, as it takes in text from two places", () => {
  const shell = shellMade()
  shell.handle({ kind: "DRAFT", request: madeOf("r-1", "Tidy it."), isStarting: true, path: "retry.js" })
  landedBy(shell, "j-1", "m", [{ kind: "MOVE", range: { from: { line: 3, offset: 0 }, to: { line: 4, offset: 0 } }, at: { line: 0, offset: 0 } }])
  shell.handle({ kind: "DECIDE", id_Task: "T-1", id_Proposal: "m", decision: "ACCEPTED" })
  const job = jobFor(shell, "r-2")
  const inside = handedOf(shell, job.job_Shell, "r-2", (text) => text.replace("retry()", "retry(attempt)"))
  const across = handedOf(shell, job.job_Shell, "r-2", (text) => text.replace("retry() {}\nconst ATTEMPTS", "retryAttempts"))
  expect(flatOf__Text(job.givens[0]!.text).startsWith("export function retry() {}\nconst ATTEMPTS")).toBe(true)
  expect([inside.checked.issues, inside.clashes, inside.checked.landing.proposals[0]?.changes.map((change_Landed) => change_Landed.change)]).toEqual([[], [], [{ kind: "REPLACE", reading: "EDITED", within: [], kept: { kind: "RECORDED" as const, stretches: [] }, range: { from: { line: 3, offset: 22 }, to: { line: 3, offset: 22 } }, next: textOf("attempt") }]])
  expect(across.checked.issues).toEqual(["change 1 reaches across the edge of a move, taking in text from two places: change what's moved and what's around it apart"])
  const drawn = drawableAfter(shell, job.job_Shell, inside.checked.landing)
  expect([drawn.refusals, drawn.sources_Drawn]).toEqual([[], ["j-2.1", "m"]])
  expect(flatOf__Text(textWith__Sources({ model_TextEditor: { document: shell.documentOf("retry.js").text, proposed: drawn.head?.proposed ?? [] }, sources: ["m", "j-2.1"] })).startsWith("export function retry(attempt) {}\nconst ATTEMPTS")).toBe(true)
})

test("revising a proposal, its text in the copy in place, a change to it grouped as its revision makes its next version, compared with the file without it, landed in its place, its request answered by it", () => {
  const shell = shellMade()
  shell.handle({ kind: "DRAFT", request: madeOf("r-1", "Tidy it."), isStarting: true, path: "retry.js" })
  const first = takenOf(shell, "j-1")
  const checked_First = checkedOf(shell, first.job_Shell, TEXT.replace("= 5;", "= 3;"), () => ({ units: [], proposals: [{ aim: { kind: "NEW" }, title: "Fewer attempts", why: "Five is too many.", changes: numbered([1]), ids_Request: ["r-1"] }], nothings: [], notes: notesFor(["r-1"]) }))
  shell.handle({ kind: "HAND_BACK", id_Job: "j-1", landing: checked_First.landing })
  shell.handle({ kind: "REQUEST", id_Task: "T-1", request: { id: "r-2", notes: "Two, not three.", aim: { kind: "PROPOSAL", id_Proposal: "j-1.1", words: { kind: "ALL" } } }, isStarting: true, path: "retry.js" })
  const second = takenOf(shell, "j-2")
  const text_Given = flatOf__Text(second.givens[0]!.text)
  const checked = checkedOf(shell, second.job_Shell, text_Given.replace("= 3;", "= 2;"), () => ({ units: [], proposals: [{ aim: { kind: "REVISION", id_Proposal: "j-1.1" }, title: "", why: "Two's enough.", changes: numbered([1]), ids_Request: ["r-2"] }], nothings: [], notes: notesFor(["r-2"]) }))
  shell.handle({ kind: "HAND_BACK", id_Job: "j-2", landing: checked.landing })
  const task = shell.taskOf("T-1")
  const head = task?.heads.find((head_Each) => head_Each.path === "retry.js")
  expect(text_Given.startsWith("const ATTEMPTS = 3;")).toBe(true)
  expect(checked.issues).toEqual([])
  expect(task?.proposals.map((proposal) => [proposal.id, proposal.title, proposal.rationale])).toEqual([["j-1.1", "Fewer attempts", "Two's enough."]])
  expect(flatOf__Text(textWith__Sources({ model_TextEditor: { document: shell.documentOf("retry.js").text, proposed: head?.proposed ?? [] }, sources: ["j-1.1"] }))).toBe(TEXT.replace("= 5;", "= 2;"))
  expect(task?.requests.find((request) => request.id === "r-2")?.status).toEqual({ kind: "ADDRESSED", answer: { kind: "PROPOSALS", ids_Proposal: ["j-1.1"] } })
})

test("a proposal's round on the proposal: starting a request on it begins its round, numbered, the file's version it's asked against and what it's asked, the round's version held from release while it runs; Run again asks the round's requests again, by ids from its round, and begins the next; dismissed, the proposal says so, hidden from the editor; and each job's id one past the jobs there are", () => {
  const shell = shellMade()
  shell.handle({ kind: "DRAFT", request: madeOf("r-1", "Tidy it."), isStarting: true, path: "retry.js" })
  const first = takenOf(shell, "j-1")
  const checked_First = checkedOf(shell, first.job_Shell, TEXT.replace("= 5;", "= 3;"), () => ({ units: [], proposals: [{ aim: { kind: "NEW" }, title: "Fewer attempts", why: "Five is too many.", changes: numbered([1]), ids_Request: ["r-1"] }], nothings: [], notes: notesFor(["r-1"]) }))
  shell.handle({ kind: "HAND_BACK", id_Job: "j-1", landing: checked_First.landing })
  const roundOf = () => shell.taskOf("T-1")?.proposals.find((proposal) => proposal.id === "j-1.1")?.round
  const round_Landed = roundOf()
  const version_Asked = shell.documentOf("retry.js").version
  shell.handle({ kind: "REQUEST", id_Task: "T-1", request: { id: "r-2", notes: "Two, not three.", aim: { kind: "PROPOSAL", id_Proposal: "j-1.1", words: { kind: "ALL" } } }, isStarting: true, path: "retry.js" })
  const round_Asked = roundOf()
  shell.handle({ kind: "STOP", id_Task: "T-1", scope: { kind: "PROPOSALS", ids_Proposal: ["j-1.1"] } })
  shell.handle({ kind: "RERUN", id_Task: "T-1", id_Proposal: "j-1.1", path: "retry.js" })
  const round_Again = roundOf()
  const requests_Again = shell.taskOf("T-1")?.requests.filter((request) => request.id.startsWith("j-1.1-again-")).map((request) => [request.id, request.notes, request.status.kind])
  shell.handle({ kind: "DISMISS_PROPOSAL", id_Task: "T-1", id_Proposal: "j-1.1" })
  expect(round_Landed).toEqual({ kind: "NONE" })
  expect(round_Asked).toEqual({ kind: "ASKED", number: 1, version: version_Asked, requests: [{ notes: "Two, not three.", aim: { kind: "PROPOSAL", id_Proposal: "j-1.1", words: { kind: "ALL" } } }] })
  expect([round_Again?.kind === "ASKED" ? round_Again.number : null, requests_Again]).toEqual([2, [["j-1.1-again-2-1", "Two, not three.", "WITH_AGENT"]]])
  expect(shell.model_Shell.jobs.map((job) => job.id)).toEqual(["j-1", "j-2", "j-3"])
  expect([shell.taskOf("T-1")?.proposals[0]?.dismissal.kind, sourcesDrawnOf(shell)]).toEqual(["DISMISSED", []])
})

// a tree grown through the doctor command and the core, as grown does it,
// each step's answer and the head after
const stepOf = (kind: _Step_Grown_["kind"], words: Array<string>, at_Step = 0, length = 0, target = 0): _Step_Grown_ => ({ kind, target, at: at_Step, length, words, choice: 0 })
const grownAt = (text_File: string, steps: Array<_Step_Grown_>) => {
  const grown = grownOf({ text_File, steps })
  const head = grown.shell.taskOf(grown.id_Task)?.heads.find((head_Each) => head_Each.path === "grown.txt")
  return { answers: grown.answers.map((answer) => [answer.kind, answer.issues.join(" ")]), stale: (head?.stale ?? []).flatMap((stale_Source) => stale_Source.changes_Stale.length > 0 ? [stale_Source.source] : []) }
}

test("two new proposals over one span inside a third's words, the second refused as a clash, the editor unable to draw them, where the clash check had looked only at the file and let it land, the tree refused", () => {
  const grown = grownAt("a", [stepOf("NEW", ["👍🏽"]), stepOf("WITHIN", ["a"]), stepOf("WITHIN", ["a"]), stepOf("NEW", ["a"])])
  expect(grown.answers.map(([kind]) => kind)).toEqual(["HANDED_BACK", "HANDED_BACK", "TOLD", "HANDED_BACK"])
  expect(grown.answers[2]?.[1]).toContain("can't be drawn with")
})

test("a revision of a proposal beside an accepted insertion, its edits inside its own words, handed back on its own range, where its lines compared afresh had put its change at the insertion and refused it as in part of the accepted text", () => {
  expect(grownAt("a", [stepOf("NEW", ["a", "a"]), stepOf("DECIDE", ["a"]), stepOf("NEW", ["👍🏽"]), stepOf("REVISE", ["a", "a"]), stepOf("NEW", ["a"])]).answers[2]).toEqual(["HANDED_BACK", ""])
})

test("a revision putting back the words its proposal took out, read on its words, told it leaves its proposal changing nothing, where it had been put on the file and its change lost", () => {
  const answer = grownAt("a", [stepOf("NEW", ["a", "a"]), stepOf("DECIDE", ["a"]), stepOf("NEW", ["a"], 0, 1), stepOf("REVISE", ["a"]), stepOf("NEW", ["a"])]).answers[2]
  expect([answer?.[0], answer?.[1]]).toEqual(["TOLD", "the revision of j-2.1 leaves its proposal changing nothing"])
})

test("a change taking in an accepted insertion at its edge on the file told the file can't say it's inside the change, where it had landed without it, the copy not given", () => {
  const answer = grownAt("a", [stepOf("NEW", ["a", "a"]), stepOf("DECIDE", ["a"]), stepOf("NEW", ["👍🏽"], 0, 1), stepOf("NEW", ["a"])]).answers[1]
  expect(answer?.[0]).toBe("TOLD")
  expect(answer?.[1]).toContain("put in at its edge, where the file can't say it's inside the change")
})

test("a word taken out at the end of a proposal's words, read with the space after it, slid to the space before, so it's inside them and lands stated on them, where it had reached into the file's text and been refused", () => {
  expect(grownAt("a a", [stepOf("NEW", ["cc", "bb"]), stepOf("WITHIN", ["cc"], 0, 1), stepOf("NEW", ["a"])]).answers[1]).toEqual(["HANDED_BACK", ""])
})

test("a revision's word put in after its words, read at the line's end, slid to its words' end, so it lands as the revision, where it had landed on the file beside the old version", () => {
  expect(grownAt("a a\n👍🏽 a a", [stepOf("NEW", ["a"], 12), stepOf("WITHIN", ["bb"]), stepOf("REVISE", ["bb", "a"], 0, 0, 3), stepOf("NEW", ["a"])]).answers[2]).toEqual(["HANDED_BACK", ""])
})

test("a revision taking in the whole of what an accepted proposal states on its words, carried by the revision's own edits, the accepted one stale over them, a conflict to settle, where its words compared afresh had read nothing changed there and kept it as it was", () => {
  const grown = grownAt("é", [stepOf("NEW", ["a", "a"]), stepOf("WITHIN", ["cc"]), stepOf("DECIDE", ["a"], 0, 0, 7), stepOf("REVISE", ["a"], 0, 1), stepOf("NEW", ["a"])])
  expect([grown.answers[2], grown.stale]).toEqual([["HANDED_BACK", ""], ["j-2.1"]])
})

test("a revision of a proposal whose change takes in the whole of what an accepted proposal states on its words lands on its own words, where it had been put inside the accepted one's, within itself, and lost", () => {
  const grown = grownAt("a", [stepOf("NEW", ["bb"]), stepOf("WITHIN", ["a"]), stepOf("DECIDE", ["a"], 0, 0, 3), stepOf("WITHIN", ["bb"]), stepOf("REVISE", ["é"])])
  expect([grown.answers[3], grown.stale]).toEqual([["HANDED_BACK", ""], ["j-2.1"]])
})

test("a revision's change in part of what an accepted proposal states on its words told it takes it in whole or leaves it, where it had been composed afresh and the accepted one kept where its words were taken", () => {
  const answer = grownAt("a", [stepOf("NEW", ["cc", "bb"]), stepOf("WITHIN", ["cc", "a"]), stepOf("DECIDE", ["a"], 0, 0, 1), stepOf("REVISE", ["é"], 0, 1), stepOf("NEW", ["a"])]).answers[2]
  expect(answer?.[0]).toBe("TOLD")
  expect(answer?.[1]).toContain("a revision takes it in whole or leaves it")
})

test("a revision taking in an accepted insertion stated on its words, at its edge, told its words can't say it's inside the change, where the insertion had been kept", () => {
  const answer = grownAt("a", [stepOf("NEW", ["cc", "bb"]), stepOf("WITHIN", ["cc", "a"]), stepOf("DECIDE", ["a"], 0, 0, 1), stepOf("REVISE", ["é"], 4, 1), stepOf("NEW", ["a"])]).answers[2]
  expect(answer?.[0]).toBe("TOLD")
  expect(answer?.[1]).toContain("put in at its edge, where j-1.1")
})

test("a revision of a proposal with a change on the file and one on another's words, revised on the file only, its change on the other's words kept, with what's stated on it once, carried by the landing, the kept change re-listed with nothing within it", () => {
  const shell = new _Shell_({ model_Shell: { model_Tasks: { tasks: [] }, model_Documents: { documents: [] }, jobs: [], renames: [], bases_Edit: new Map(), problems_Task: new Map() }, clock: () => Date.now(), observers: [{ changed: () => {}, effected: () => {} }] })
  shell.handle({ kind: "OPEN_DOCUMENT", ending: "LF", path: "ab.txt", text: textOf("a b\n"), isPresent: true })
  const landed = (id_Job: string, id_Proposal: string, changes: Array<{ on: _Id_Text_, change: _Change_ }>) => {
    shell.handle({ kind: "TAKE", id_Job, note: "" })
    shell.handle({ kind: "HAND_BACK", id_Job, landing: { proposals: [{ id: id_Proposal, path: "ab.txt", effect: { kind: "CHANGE" as const }, title: id_Proposal, rationale: "", version: shell.documentOf("ab.txt").version, changes: changes.map((change) => ({ ...change, edits: { kind: "NONE" as const } })), ids_Request: [] }], nothings: [], notes: notesFor([]), frames: [] } })
  }
  const asked = (id_Request: string) => shell.handle({ kind: "REQUEST", id_Task: "T-1", request: { id: id_Request, notes: "Again.", aim: { kind: "DOCUMENT", path: "ab.txt", words: { kind: "ALL" } } }, isStarting: true, path: "ab.txt" })
  const file = { kind: "DOCUMENT" as const }
  const onQ = { kind: "CHANGE" as const, source: "q", index: 0, on: file }
  shell.handle({ kind: "DRAFT", request: { id: "r-1", notes: "Grow b.", aim: { kind: "DOCUMENT", path: "ab.txt", words: { kind: "ALL" } } }, isStarting: true, path: "ab.txt" })
  landed("j-1", "q", [{ on: file, change: replaceOf(0, 2, 3, "bbb") }])
  asked("r-2")
  landed("j-2", "p", [{ on: file, change: replaceOf(0, 0, 1, "aa") }, { on: onQ, change: replaceOf(0, 0, 1, "c") }])
  asked("r-3")
  landed("j-3", "d", [{ on: { kind: "CHANGE", source: "p", index: 0, on: onQ }, change: replaceOf(0, 0, 1, "dd") }])
  const textWith = (sources: Array<string>) => flatOf__Text(textWith__Sources({ model_TextEditor: { document: shell.documentOf("ab.txt").text, proposed: shell.taskOf("T-1")?.heads[0]?.proposed ?? [] }, sources }))
  expect(textWith(["q", "p", "d"])).toBe("aa ddbb\n")
  shell.handle({ kind: "REQUEST", id_Task: "T-1", request: { id: "r-4", notes: "Not aa.", aim: { kind: "PROPOSAL", id_Proposal: "p", words: { kind: "ALL" } } }, isStarting: true, path: "ab.txt" })
  const { job_Shell } = takenOf(shell, "j-4")
  const given = job_Shell.state.kind === "BEING_WORKED_ON" ? job_Shell.state.givens[0] : undefined
  const text_Copy = flatOf__Text(given?.text ?? textOf("")).replace("aa", "ae")
  const numbers = changesOf__Copy({ readings: [], files: [{ given: given!, effect: { kind: "CHANGE" as const }, text_Copy: textOf(text_Copy) }] }).map((change) => change.number)
  const revised = checkedOf(shell, job_Shell, text_Copy, () => ({ units: [], proposals: [{ aim: { kind: "REVISION", id_Proposal: "p" }, title: "", why: "Not aa.", changes: numbered(numbers), ids_Request: ["r-4"] }], nothings: [], notes: notesFor(["r-4"]) }))
  expect([flatOf__Text(given?.text ?? textOf("")), revised.issues]).toEqual(["aa cbb\n", []])
  shell.handle({ kind: "HAND_BACK", id_Job: "j-4", landing: revised.landing })
  const countOf = (proposed: Array<_Changes_Source_>, source: string): number => proposed.reduce((count, changes_Source) => count + (changes_Source.source === source ? changes_Source.changes.length : 0) + changes_Source.changes.reduce((count_Within, change) => count_Within + (change.kind === "REPLACE" ? countOf(change.within, source) : 0), 0), 0)
  expect([countOf(shell.taskOf("T-1")?.heads[0]?.proposed ?? [], "d"), textWith(["q", "p", "d"]), textWith(["q", "p"])]).toEqual([1, "ae ddbb\n", "ae cbb\n"])
})

// a shell on a file of one call, an agent's proposals landed through the copy
// and the core, each job taken, its copy the agent's
const callShellOf = () => {
  const shell = new _Shell_({ model_Shell: { model_Tasks: { tasks: [] }, model_Documents: { documents: [] }, jobs: [], renames: [], bases_Edit: new Map(), problems_Task: new Map() }, clock: () => Date.now(), observers: [{ changed: () => {}, effected: () => {} }] })
  shell.handle({ kind: "OPEN_DOCUMENT", ending: "LF", path: "load.js", text: textOf("retry(load, 3, 100);\n"), isPresent: true })
  shell.handle({ kind: "DRAFT", request: { id: "r-1", notes: "Tidy it.", aim: { kind: "DOCUMENT", path: "load.js", words: { kind: "ALL" } } }, isStarting: true, path: "load.js" })
  let count = 1
  const handedBack = (edit: (text: string) => string, aim: { kind: "NEW" } | { kind: "REVISION", id_Proposal: string }, title: string, isWhole: boolean) => {
    const id_Job = `j-${count}`
    if (count > 1) shell.handle({ kind: "REQUEST", id_Task: "T-1", request: { id: `r-${count}`, notes: "Again.", aim: aim.kind === "REVISION" ? { kind: "PROPOSAL", id_Proposal: aim.id_Proposal, words: { kind: "ALL" } } : { kind: "DOCUMENT", path: "load.js", words: { kind: "ALL" } } }, isStarting: true, path: "load.js" })
    count += 1
    const { job_Shell } = takenOf(shell, id_Job)
    const given = job_Shell.state.kind === "BEING_WORKED_ON" ? job_Shell.state.givens[0] : undefined
    if (given === undefined) throw new Error("no given")
    const files = [{ given, effect: { kind: "CHANGE" as const }, text_Copy: textOf(edit(flatOf__Text(given.text))) }]
    const changes = changesOf__Copy({ readings: [], files })
    const units = isWhole ? [{ path: "load.js", before: { first: 0, last: 0 }, after: { first: 0, last: 0 }, reading: "REWRITTEN" as const, betweens: [] }] : []
    const numbers = isWhole ? [changes.length + 1] : changes.map((change) => change.number)
    const checked = landingOf__Grouping({ task: shell.taskOf("T-1")!, job_Shell, files, unplaceables: [], problems: [], structures: {}, grouping: { stamp: stampOf__Changes({ changes }), units, moves: [], frames: framesWholeOf(files), proposals: [{ aim, title, why: "Asked.", changes: numbered(numbers), ids_Request: [`r-${count - 1}`] }], nothings: [], notes: notesFor([`r-${count - 1}`]) } })
    if (checked.issues.length > 0) throw new Error(checked.issues.join("; "))
    shell.handle({ kind: "HAND_BACK", id_Job, landing: checked.landing })
    return checked.landing.proposals[0]?.id ?? ""
  }
  const textWith = (sources: Array<string>) => flatOf__Text(textWith__Sources({ model_TextEditor: { document: shell.documentOf("load.js").text, proposed: shell.taskOf("T-1")?.heads[0]?.proposed ?? [] }, sources }))
  return { shell, handedBack, textWith }
}

test("an accepted change inside a proposal's span carried into its words where the agent kept the file's words, as recorded when it landed, not where it wrote them anew: a revision writing back the 100 it took out lands as written, where its words compared afresh had read the 100 kept and put the accepted 250 in it; one keeping the file's 100 all along still carries it", () => {
  const anew = callShellOf()
  const wait = anew.handedBack((text) => text.replace("100", "250"), { kind: "NEW" }, "Wait longer", false)
  anew.shell.handle({ kind: "DECIDE", id_Task: "T-1", id_Proposal: wait, decision: "ACCEPTED" })
  const backoff = anew.handedBack((text) => text.replace("retry(load, 3, 250)", "withBackoff(load)"), { kind: "NEW" }, "Use backoff", false)
  expect(anew.textWith([wait, backoff])).toBe("withBackoff(load);\n")
  anew.handedBack((text) => text.replace("withBackoff(load)", "withBackoff(load, 100)"), { kind: "REVISION", id_Proposal: backoff }, "", false)
  expect(anew.textWith([wait, backoff])).toBe("withBackoff(load, 100);\n")
  const kept = callShellOf()
  const all = kept.handedBack((text) => text.replace("retry(load, 3, 100)", "retryAll(load, 5, 100)"), { kind: "NEW" }, "Retry all", true)
  const wait_Later = kept.handedBack((text) => text.replace("100", "250"), { kind: "NEW" }, "Wait longer", false)
  kept.shell.handle({ kind: "DECIDE", id_Task: "T-1", id_Proposal: wait_Later, decision: "ACCEPTED" })
  expect([kept.textWith([all]), kept.textWith([wait_Later, all])]).toEqual(["retryAll(load, 5, 100);\n", "retryAll(load, 5, 250);\n"])
})

test("a proposal's reading by its file's syntax: read, a plain replacement of the document's own text, and one that's a move, the move drawn as one, where a move had left it unread; unreadable, one carrying another source's changes within it, or one leaving its file not parsing, a single problem enough", () => {
  const replacementOf = (from: number, to: number, next: string, within: Array<_Changes_Source_>): _Change_ => ({ kind: "REPLACE", reading: "EDITED", within, kept: { kind: "COMPARED" }, range: { from: { line: 0, offset: from }, to: { line: 0, offset: to } }, next: textOf(next) })
  const kindOf = (change: _Change_) => readingOf__Proposal({
    head: { path: "retry.js", version: "v", proposed: [{ source: "p-1", changes: [change] }], stale: [], frames: [] },
    text_Document: textOf(TEXT),
    id_Proposal: "p-1",
    module_Structure: structuresReady["js"]!
  }).kind
  expect(kindOf(replacementOf(17, 18, "9", []))).toBe("READ")
  expect(kindOf({ kind: "MOVE", range: { from: { line: 0, offset: 0 }, to: { line: 1, offset: 0 } }, at: { line: 2, offset: 0 } })).toBe("READ")
  expect(kindOf(replacementOf(17, 18, "9", [{ source: "q-1", changes: [replacementOf(0, 1, "x", [])] }]))).toBe("UNREADABLE")
  expect(structuresReady["js"]!.problemsOf("const ATTEMPTS = f(9;\nconst DELAY_MS = 100;\n\nexport function retry() {}\n")).toHaveLength(1)
  expect(kindOf(replacementOf(17, 18, "f(9", []))).toBe("UNREADABLE")
})

test("a task's problem is on the line it starts on, one starting at a line's very start on that line, not the one before", () => {
  const shell = shellMade()
  shell.handle({ kind: "OPEN_DOCUMENT", ending: "LF", path: "stray.js", text: textOf("const a = 1;\n@@ x\n"), isPresent: true })
  shell.handle({ kind: "DRAFT", request: { id: "r-1", notes: "Look.", aim: { kind: "DOCUMENT" as const, path: "stray.js", words: { kind: "ALL" as const } } }, isStarting: false, path: "stray.js" })
  const task_Drafted = shell.taskOf("T-1")
  if (task_Drafted?.kind !== "OPEN") throw new Error("no open task")
  const task = { ...task_Drafted, heads: [{ path: "stray.js", version: shell.documentOf("stray.js").version, proposed: [], stale: [], frames: [] }] }
  const problems = problemsOf__Task({ task, textOf: (path) => shell.documentOf(path).text, structureOf: () => structuresReady["js"] }).problems
  expect(problems.map((problem) => [problem.line, problem.range.from])).toEqual([[2, { line: 1, offset: 0 }]])
})

test("what each change holds, by its file's reading, in the order it's met in the change, and the moves found: two statements from two functions moved together into a third, each a change taken out, one change putting both in, which holds each in its order there, two moves into the one change both kept; and a change not as its file has it, its text before not the file's, leaves the file holding nothing", () => {
  const before = "function a() {\n  const total = compute(options, 21)\n  keep(a)\n}\nfunction b() {\n  keep(b)\n  record(options.items, 32)\n}\nfunction c() {\n  keep(c)\n}\n"
  const after = "function a() {\n  keep(a)\n}\nfunction b() {\n  keep(b)\n}\nfunction c() {\n  keep(c)\n  const total = compute(options, 21)\n  record(options.items, 32)\n}\n"
  const files: Array<_File_Copy_> = [{ given: { path: "a.js", version: "v", text_Document: textOf(before), ending: "LF", proposed: [], sources: [], text: textOf(before), isPresent: true, frames: [] }, effect: { kind: "CHANGE" }, text_Copy: textOf(after) }]
  const readings = readingsOf__Copy({ files, structures: structuresReady })
  const changes = changesOf__Copy({ readings, files })
  expect(changes.map((change) => [change.number, change.before, change.after])).toEqual([
    [1, "const total = compute(options, 21)\n  ", ""],
    [2, "  record(options.items, 32)\n", ""],
    [3, "", "  const total = compute(options, 21)\n  record(options.items, 32)\n"]
  ])
  const holds = holdsOf__Changes({ files, changes, readings })
  expect(holds.map((hold) => [hold.number, hold.kind, hold.type, hold.numbers_Moved])).toEqual([
    [1, "MOVED", "lexical_declaration", [3]],
    [2, "MOVED", "expression_statement", [3]],
    [3, "MOVED", "lexical_declaration", [1]],
    [3, "MOVED", "expression_statement", [2]]
  ])
  expect(movesOf__Holds({ files, changes, holds })).toEqual([
    { number_From: 1, number_To: 3 },
    { number_From: 2, number_To: 3 }
  ])
  expect(holdsOf__Changes({ files, changes: changes.map((change) => change.number === 2 ? { ...change, before: "  record(options.items, 33)\n" } : change), readings })).toEqual([])
})

test("a fix accepted clears only its own files' problems: of a task's problems in two files, each with its own fix, the first file's fixed, its problem, its fix and its path dropped, the other file's problem, fix and path kept", () => {
  const shell = shellMade()
  shell.handle({ kind: "OPEN_DOCUMENT", ending: "LF", path: "wait.js", text: textOf("const WAIT = 1;\n"), isPresent: true })
  shell.handle({ kind: "DRAFT", request: madeOf("r-1", "Tidy it."), isStarting: true, path: "retry.js" })
  const { job_Shell } = takenOf(shell, "j-1")
  const { checked } = filesLanded(shell, job_Shell, [
    { given: givenOf(shell, "retry.js"), effect: { kind: "CHANGE" as const }, text_Copy: textOf(TEXT.replace("= 5;", "= 6;")) },
    { given: givenOf(shell, "wait.js"), effect: { kind: "CHANGE" as const }, text_Copy: textOf("const WAIT = 2;\n") }
  ], ["Fix retry", "Fix wait"], "r-1")
  expect(checked.issues).toEqual([])
  const problemOf = (path_Problem: string) => ({ path: path_Problem, line: 1, range: { from: { line: 0, offset: 0 }, to: { line: 0, offset: 1 } }, label: "missing \")\"" })
  shell.handle({ kind: "PROBLEMS", problems_Task: { id_Task: "T-1", problems: [problemOf("retry.js"), problemOf("wait.js")], ids_Fixing: ["j-1.1", "j-1.2"], paths_Fixing: ["retry.js", "wait.js"] } })
  shell.problemsFixed({ id_Task: "T-1", paths: ["retry.js"] })
  expect(shell.state().problems).toEqual([{ id_Task: "T-1", problems: [problemOf("wait.js")], ids_Fixing: ["j-1.2"], paths_Fixing: ["wait.js"] }])
})

test("a copy's file read by its syntax only where both its texts parse: one problem in either, the file as given or as the copy has it, and it has no reading of its own, cut by its lines", () => {
  const fileOf = (before: string, after: string): _File_Copy_ => ({ given: { path: "a.js", version: "v", text_Document: textOf(before), ending: "LF", proposed: [], sources: [], text: textOf(before), isPresent: true, frames: [] }, effect: { kind: "CHANGE" }, text_Copy: textOf(after) })
  expect(readingsOf__Copy({ files: [fileOf("const a = 1;\n", "const a = 2;\n")], structures: structuresReady }).map((reading) => reading.path)).toEqual(["a.js"])
  expect(readingsOf__Copy({ files: [fileOf("const a = 1;\n", "const a = f(2;\n")], structures: structuresReady })).toEqual([])
  expect(readingsOf__Copy({ files: [fileOf("const a = f(1;\n", "const a = 2;\n")], structures: structuresReady })).toEqual([])
})

test("a proposal's change keeps its parts only where they hold all its text either side, each side by its own parts: one keeping a token the reading kept, its parts leaving it unboxed, has none, though the other side's parts fall where it is", () => {
  const change: _Change_ = { kind: "REPLACE", reading: "EDITED", within: [], kept: { kind: "COMPARED" }, range: { from: { line: 0, offset: 10 }, to: { line: 0, offset: 15 } }, next: textOf("ccc + d") }
  expect(readingOf__Proposal({
    head: { path: "a.js", version: "v", proposed: [{ source: "p-1", changes: [change] }], stale: [], frames: [] },
    text_Document: textOf("const x = a + b;\n"),
    id_Proposal: "p-1",
    module_Structure: structuresReady["js"]!
  })).toEqual({ kind: "READ", changes: [{ before: "a + b", after: "ccc + d", parts: [] }] })
})
