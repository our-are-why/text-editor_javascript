import {
  textWith__Sources,
  piecesWith__Sources,
  readOf__Structure,
  type _Reading_Structure_,
  boxedOf__Span,
  indexOf__Position,
  mapped__NonEmpty,
  BOXED_COMPARED,
  type _Head_Document_,
  type _Text_Model_,
  type _Module_Structure_,
  type _Changes_Source_,
  type _Boxed_Change_,
  type _Reading_Change_,
  sourcesOf__Proposed
} from "../documents/index.ts"
import {
  isOwn__Source,
  type _Task_Tasks_
} from "../tasks/index.ts"
import {
  waitingOf__Task,
  type _Problem_Task_,
  type _Problems_Task_
} from "./Shell.ts"

export {
  type _Api___boxedOf__Head_,
  boxedOf__Head,
  type _Api___comparedOf__Proposed_,
  comparedOf__Proposed,
  type _Api___isUnread__Proposed_,
  isUnread__Proposed,
  type _Api___problemsOf__Task_,
  problemsOf__Task,
  type _Api___problemsIn__Task_,
  problemsIn__Task
}

interface _Api___boxedOf__Head_ {
  head: _Head_Document_
  text_Document: _Text_Model_
  module_Structure: _Module_Structure_
}

// a head's changes boxed as the core reads them: each still unread read by
// the file's syntax, the file against the file with it alone applied, as
// it's drawn; one stated on another's words against the file with that one
// applied; its boxes the reading's parts in it; compared by its words where
// a side doesn't parse or the reading's parts don't hold its words; every
// other change as it is. Where the program had read each proposal whole
// after it landed, a second diff, and the host had boxed its changes by
// their texts
function boxedOf__Head({
  head,
  text_Document,
  module_Structure
}: _Api___boxedOf__Head_): Array<_Changes_Source_> {
  const codePoints_Document = Array.from(flatOf__Text(text_Document))
  const starts_Before = startsOf__Lines(text_Document)
  return head.proposed.map((changes_Source) => {
    const isUnread = changes_Source.changes.some((change) => change.kind === "REPLACE" && change.boxed.kind === "UNREAD")
    const read_Source = isUnread
      ? readOf__Source({
        module_Structure,
        text_Document,
        changes_Source,
        starts_Before
      })
      : READ_SOURCE_NONE
    return {
      ...changes_Source,
      changes: mapped__NonEmpty({
        items: changes_Source.changes,
        map: (
          change,
          index
        ) => {
          if (change.kind === "MOVE") return change
          const from = (starts_Before[change.range.from.line] ?? 0) + change.range.from.offset
          const to = (starts_Before[change.range.to.line] ?? 0) + change.range.to.offset
          const codePoints_Next = Array.from(flatOf__Text(change.next))
          const from_After = read_Source.starts_After[index] ?? 0
          const key = `${changes_Source.source}:`
          return {
            ...change,
            boxed: change.boxed.kind !== "UNREAD"
              ? change.boxed
              : read_Source.reading === undefined
                ? BOXED_COMPARED
                : comparedOf__Unread(boxedOf__Span({
                  reading: read_Source.reading,
                  from_Before: from,
                  to_Before: to,
                  from_After,
                  to_After: from_After + codePoints_Next.length,
                  before: codePoints_Document.slice(from, to).join(""),
                  after: codePoints_Next.join(""),
                  reading_Change: change.reading,
                  key
                })),
            within: boxedOf__Level({
              module_Structure,
              codePoints_Whole: [
                ...codePoints_Document.slice(0, from),
                ...codePoints_Next,
                ...codePoints_Document.slice(to)
              ],
              text_Level: change.next,
              from_Level: from,
              changes_Sources: change.within,
              key
            })
          }
        }
      })
    }
  })
}

interface _Read_Source_ {
  reading: _Reading_Structure_ | undefined
  starts_After: Array<number>
}

const READ_SOURCE_NONE: _Read_Source_ = {
  reading: undefined,
  starts_After: []
}

interface _Api___readOf__Source_ {
  module_Structure: _Module_Structure_
  text_Document: _Text_Model_
  changes_Source: _Changes_Source_
  starts_Before: Array<number>
}

// a proposal read as it stands, the file against the file with it applied,
// its moves too, so what's put in round a move reads with what's moved,
// where read a change at a time it doesn't parse; and where each of its
// changes starts in the text applying it leaves. No reading where a side
// doesn't parse
function readOf__Source({
  module_Structure,
  text_Document,
  changes_Source,
  starts_Before
}: _Api___readOf__Source_): _Read_Source_ {
  const text_Before = flatOf__Text(text_Document)
  const text_After = flatOf__Text(textWith__Sources({
    model_TextEditor: {
      document: text_Document,
      proposed: [changes_Source]
    },
    sources: [changes_Source.source]
  }))
  const starts_After = startsOf__Changes({
    text_Document,
    changes_Source,
    starts_Before
  })
  if (module_Structure.problemsOf(text_Before).length > 0 || module_Structure.problemsOf(text_After).length > 0) {
    return {
      reading: undefined,
      starts_After
    }
  }
  return {
    reading: readOf__Structure({
      module_Structure,
      text_Before,
      text_After
    }),
    starts_After
  }
}

// read, or else compared by its words, never left unread once it's been read
function comparedOf__Unread(
  boxed: _Boxed_Change_
): _Boxed_Change_ {
  return boxed.kind === "READ" ? boxed : BOXED_COMPARED
}

interface _Api___boxedOf__Level_ {
  module_Structure: _Module_Structure_
  codePoints_Whole: Array<string>
  text_Level: _Text_Model_
  from_Level: number
  changes_Sources: Array<_Changes_Source_>
  key: string
}

// the changes stated on one text, the level's, which starts at from_Level
// in the whole file's text, each read in that whole, and what's stated on
// its words read in the whole with it applied
function boxedOf__Level({
  module_Structure,
  codePoints_Whole,
  text_Level,
  from_Level,
  changes_Sources,
  key
}: _Api___boxedOf__Level_): Array<_Changes_Source_> {
  return changes_Sources.map((changes_Source) => ({
    ...changes_Source,
    changes: mapped__NonEmpty({
      items: changes_Source.changes,
      map: (change) => {
        if (change.kind === "MOVE") return change
        const from = from_Level + indexOf__Position({
          text_Model: text_Level,
          position: change.range.from
        })
        const to = from_Level + indexOf__Position({
          text_Model: text_Level,
          position: change.range.to
        })
        const codePoints_Next = Array.from(flatOf__Text(change.next))
        const codePoints_After = [
          ...codePoints_Whole.slice(0, from),
          ...codePoints_Next,
          ...codePoints_Whole.slice(to)
        ]
        const key_Change = `${key}${changes_Source.source}@${from}:`
        return {
          ...change,
          boxed: change.boxed.kind === "UNREAD"
            ? boxedOf__Read({
              module_Structure,
              codePoints_Before: codePoints_Whole,
              codePoints_After,
              from,
              to,
              count_Next: codePoints_Next.length,
              reading_Change: change.reading,
              key: key_Change
            })
            : change.boxed,
          within: boxedOf__Level({
            module_Structure,
            codePoints_Whole: codePoints_After,
            text_Level: change.next,
            from_Level: from,
            changes_Sources: change.within,
            key: key_Change
          })
        }
      }
    })
  }))
}

interface _Api___comparedOf__Proposed_ {
  proposed: Array<_Changes_Source_>
}

// changes in a file of a kind no structure module reads: each still unread
// compared by its words, as a fact, what's stated on its words too
function comparedOf__Proposed({
  proposed
}: _Api___comparedOf__Proposed_): Array<_Changes_Source_> {
  return proposed.map((changes_Source) => ({
    ...changes_Source,
    changes: mapped__NonEmpty({
      items: changes_Source.changes,
      map: (change) => change.kind === "MOVE"
        ? change
        : {
          ...change,
          boxed: change.boxed.kind === "UNREAD" ? BOXED_COMPARED : change.boxed,
          within: comparedOf__Proposed({
            proposed: change.within
          })
        }
    })
  }))
}

interface _Api___isUnread__Proposed_ {
  proposed: Array<_Changes_Source_>
}

// any change still unread, what's stated on another's words too
function isUnread__Proposed({
  proposed
}: _Api___isUnread__Proposed_): boolean {
  return proposed.some((changes_Source) => changes_Source.changes.some((change) => change.kind === "REPLACE" && (change.boxed.kind === "UNREAD" || isUnread__Proposed({
    proposed: change.within
  }))))
}

interface _Api___boxedOf__Read_ {
  module_Structure: _Module_Structure_
  codePoints_Before: Array<string>
  codePoints_After: Array<string>
  from: number
  to: number
  count_Next: number
  reading_Change: _Reading_Change_
  key: string
}

function boxedOf__Read({
  module_Structure,
  codePoints_Before,
  codePoints_After,
  from,
  to,
  count_Next,
  reading_Change,
  key
}: _Api___boxedOf__Read_): _Boxed_Change_ {
  const text_Before = codePoints_Before.join("")
  const text_After = codePoints_After.join("")
  if (module_Structure.problemsOf(text_Before).length > 0 || module_Structure.problemsOf(text_After).length > 0) return BOXED_COMPARED
  const boxed = boxedOf__Span({
    reading: readOf__Structure({
      module_Structure,
      text_Before,
      text_After
    }),
    from_Before: from,
    to_Before: to,
    from_After: from,
    to_After: from + count_Next,
    before: codePoints_Before.slice(from, to).join(""),
    after: codePoints_After.slice(from, from + count_Next).join(""),
    reading_Change,
    key
  })
  return boxed.kind === "READ" ? boxed : BOXED_COMPARED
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
