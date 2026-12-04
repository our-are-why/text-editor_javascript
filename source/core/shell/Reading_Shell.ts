import {
  textWith__Sources,
  piecesWith__Sources,
  indexOf__Position,
  type _Changes_Source_,
  readOf__Structure,
  type _Head_Document_,
  type _Text_Model_,
  type _Module_Structure_,
  type _Side_Part_,
  sourcesOf__Proposed
} from "../documents/index.ts"
import {
  isOwn__Source,
  type _Reading_Proposal_,
  type _Change_Reading_,
  type _Part_Reading_,
  type _Task_Tasks_
} from "../tasks/index.ts"
import {
  waitingOf__Task,
  type _Problem_Task_,
  type _Problems_Task_
} from "./Shell.ts"

export {
  type _Api___readingOf__Proposal_,
  readingOf__Proposal,
  type _Api___problemsOf__Task_,
  problemsOf__Task,
  type _Api___problemsIn__Task_,
  problemsIn__Task
}

interface _Api___readingOf__Proposal_ {
  head: _Head_Document_
  text_Document: _Text_Model_
  id_Proposal: string
  module_Structure: _Module_Structure_
}

function readingOf__Proposal({
  head,
  text_Document,
  id_Proposal,
  module_Structure
}: _Api___readingOf__Proposal_): _Reading_Proposal_ {
  const changes_Source = head.proposed.find((changes) => changes.source === id_Proposal)
  if (changes_Source === undefined || changes_Source.changes.some((change) => change.kind === "REPLACE" && change.within.length > 0)) return READING_UNREADABLE
  const text_After = textWith__Sources({
    model_TextEditor: {
      document: text_Document,
      proposed: [changes_Source]
    },
    sources: [id_Proposal]
  })
  const flat_Before = flatOf__Text(text_Document)
  const flat_After = flatOf__Text(text_After)
  if (module_Structure.problemsOf(flat_Before).length > 0 || module_Structure.problemsOf(flat_After).length > 0) return READING_UNREADABLE
  const reading = readOf__Structure({
    module_Structure,
    text_Before: flat_Before,
    text_After: flat_After
  })
  const codePoints_Before = [...flat_Before]
  const starts_Before = startsOf__Lines(text_Document)
  const starts_After = startsOf__Changes({
    text_Document,
    changes_Source,
    starts_Before
  })
  const changes = changes_Source.changes.map((change, index): _Change_Reading_ => {
    const from_Before = (starts_Before[change.range.from.line] ?? 0) + change.range.from.offset
    const to_Before = (starts_Before[change.range.to.line] ?? 0) + change.range.to.offset
    const before = codePoints_Before.slice(from_Before, to_Before).join("")
    if (change.kind === "MOVE") {
      return {
        before,
        after: "",
        parts: []
      }
    }
    const after = flatOf__Text(change.next)
    const from_After = starts_After[index] ?? 0
    const to_After = from_After + [...after].length
    const parts = reading.units.flatMap((unit, index) => unit.parts.flatMap((part) => {
      const from_Change = part.side === "BEFORE" ? from_Before : from_After
      const to_Change = part.side === "BEFORE" ? to_Before : to_After
      const from = Math.max(part.from, from_Change)
      const to = Math.min(part.to, to_Change)
      return to <= from
        ? []
        : [
          {
            unit: index,
            kind: unit.kind,
            isMoved: unit.isMoved,
            side: part.side,
            role: part.role,
            from: from - from_Change,
            to: to - from_Change
          }
        ]
    }))
    return {
      before,
      after,
      parts: isHeld__Text({
        text: before,
        parts,
        side: "BEFORE"
      }) && isHeld__Text({
        text: after,
        parts,
        side: "AFTER"
      })
        ? parts
        : []
    }
  })
  return {
    kind: "READ",
    changes
  }
}

interface _Api___isHeld__Text_ {
  text: string
  parts: Array<_Part_Reading_>
  side: _Side_Part_
}

// every character of a change's text that isn't spacing in one of its
// parts, as in a change cut by its file's reading; one cut by lines may hold
// tokens the reading keeps, which it takes out and puts back, so its parts
// alone would leave them unboxed, read as untouched
function isHeld__Text({
  text,
  parts,
  side
}: _Api___isHeld__Text_): boolean {
  const codePoints = [...text]
  const isInPart = new Array<boolean>(codePoints.length).fill(false)
  for (const part of parts) {
    if (part.side !== side) continue
    for (let index = part.from; index < part.to; index += 1) isInPart[index] = true
  }
  return codePoints.every((codePoint, index) => isInPart[index] === true || /^\s$/u.test(codePoint))
}

const READING_UNREADABLE: _Reading_Proposal_ = {
  kind: "UNREADABLE"
}

function flatOf__Text(text: _Text_Model_): string {
  return text.lines.map((line) => `${line}`).join("\n")
}

interface _Api___startsOf__Changes_ {
  text_Document: _Text_Model_
  changes_Source: _Changes_Source_
  starts_Before: Array<number>
}

interface _Stretch_Applied_ {
  from: number
  to: number
  at: number
}

// where each of a proposal's changes starts in the text applying it leaves,
// by the pieces that text's made of: a replacement where its words are, one
// taking words out only where the document's text round it is, a move's
// text where it lands, so what's past a move is placed past it, where
// counting each change's length in order had placed nothing right once a
// move was among them, and a proposal holding one went unread
function startsOf__Changes({
  text_Document,
  changes_Source,
  starts_Before
}: _Api___startsOf__Changes_): Array<number> {
  const line_Last = `${text_Document.lines.at(-1) ?? ""}`
  const pieces = piecesWith__Sources({
    model_TextEditor: {
      document: text_Document,
      proposed: [changes_Source]
    },
    sources: [changes_Source.source],
    range: {
      from: {
        line: 0,
        offset: 0
      },
      to: {
        line: text_Document.lines.length - 1,
        offset: [...line_Last].length
      }
    },
    isOpen_Start: false,
    isOpen_End: false
  })
  const starts_Change = new Map<number, number>()
  const stretches: Array<_Stretch_Applied_> = []
  let at = 0
  for (const piece of pieces) {
    if (piece.kind === "CHANGE" && piece.source === changes_Source.source && !starts_Change.has(piece.index)) starts_Change.set(piece.index, at)
    if (piece.kind === "DOCUMENT" && piece.move === null) {
      stretches.push({
        from: indexOf__Position({
          text_Model: text_Document,
          position: piece.range.from
        }),
        to: indexOf__Position({
          text_Model: text_Document,
          position: piece.range.to
        }),
        at
      })
    }
    at += [...piece.text].length
  }
  return changes_Source.changes.map((change, index) => {
    const start = starts_Change.get(index)
    if (start !== undefined) return start
    const from = (starts_Before[change.range.from.line] ?? 0) + change.range.from.offset
    const stretch = stretches.find((stretch_Each) => stretch_Each.from <= from && from <= stretch_Each.to)
    return stretch === undefined ? 0 : stretch.at + from - stretch.from
  })
}

function startsOf__Lines(text: _Text_Model_): Array<number> {
  const starts: Array<number> = []
  let start = 0
  for (const line of text.lines) {
    starts.push(start)
    start += [...`${line}`].length + 1
  }
  return starts
}

interface _Api___problemsOf__Task_ {
  task: _Task_Tasks_
  textOf: (path: string) => _Text_Model_ | undefined
  structureOf: (path: string) => _Module_Structure_ | undefined
}

// a task's problems, and what fixes them: while it has any, the only
// proposals accepted are those that fix them, so each undecided proposal on
// a file with problems is checked accepted alone, and each such file with
// everything waiting on you in it accepted at once; a fix leaves its file
// parsing
function problemsOf__Task({
  task,
  textOf,
  structureOf
}: _Api___problemsOf__Task_): _Problems_Task_ {
  const problems = problemsIn__Task({
    task,
    ids_Accepted: [],
    textOf,
    structureOf
  })
  const paths_Problem = [...new Set(problems.map((problem) => problem.path))]
  const isFixed = (
    path: string,
    ids_Accepted: Array<string>
  ) => problemsIn__Task({
    task: {
      ...task,
      heads: task.heads.filter((head) => head.path === path)
    },
    ids_Accepted,
    textOf,
    structureOf
  }).length === 0
  return {
    id_Task: task.id,
    problems,
    ids_Fixing: task.proposals
      .filter((proposal) => proposal.decision.kind === "OPEN" && paths_Problem.includes(proposal.path) && isFixed(
        proposal.path,
        [proposal.id]
      ))
      .map((proposal) => proposal.id),
    paths_Fixing: paths_Problem.filter((path) => {
      const ids_Waiting = waitingOf__Task({
        task,
        path
      }).map((proposal) => proposal.id)
      return ids_Waiting.length > 0 && isFixed(
        path,
        ids_Waiting
      )
    })
  }
}

interface _Api___problemsIn__Task_ {
  task: _Task_Tasks_
  ids_Accepted: Array<string>
  textOf: (path: string) => _Text_Model_ | undefined
  structureOf: (path: string) => _Module_Structure_ | undefined
}

// what applying a task would leave in each file it has a head on, with
// these proposals accepted too: the file with every source of the task's
// own, your edits and what's accepted, by its kind of file's own check;
// each problem where it is in that text, its line, the range it's over,
// what it is
function problemsIn__Task({
  task,
  ids_Accepted,
  textOf,
  structureOf
}: _Api___problemsIn__Task_): Array<_Problem_Task_> {
  return task.heads.flatMap((head) => {
    const module_Structure = structureOf(head.path)
    const text_Document = textOf(head.path)
    if (module_Structure === undefined || text_Document === undefined) return []
    const text = textWith__Sources({
      model_TextEditor: {
        document: text_Document,
        proposed: head.proposed
      },
      sources: sourcesOf__Proposed(head.proposed).filter((source) => ids_Accepted.includes(source) || isOwn__Source({
        task,
        source
      }))
    })
    const starts = startsOf__Lines(text)
    const positionOf = (offset: number) => {
      let line = 0
      while (line + 1 < starts.length && (starts[line + 1] ?? 0) <= offset) line += 1
      return {
        line,
        offset: offset - (starts[line] ?? 0)
      }
    }
    return module_Structure.problemsOf(flatOf__Text(text)).map((problem) => {
      const from = positionOf(problem.from)
      return {
        path: head.path,
        line: from.line + 1,
        range: {
          from,
          to: positionOf(problem.to)
        },
        label: problem.label
      }
    })
  })
}
