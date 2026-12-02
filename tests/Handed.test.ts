import { test } from "bun:test"
import fc from "fast-check"
import {
  parseTexts_Line,
  flatOf__Text,
  textWith__Sources,
  indexOf__Position
} from "../source/core/documents/index.ts"
import {
  _Shell_,
  changesOf__Copy,
  type _File_Copy_,
  type _Change_Copy_
} from "../source/core/shell/index.ts"
import {
  ANSWERMAPS__CALL,
  standingOf__Job,
  type _Answered_Call_,
  type _Kind_Call_
} from "../source/agent/protocol/Protocol_Agent.ts"
import { checkedFuzz } from "./fuzzing.ts"

// what an agent changes in its working copy, made proposals through the
// doctor command, as an agent's calls are answered: drawn at random, a
// file's text, and edits of it as an agent makes them in its copy, words put
// in or replaced, lines put in or taken out, a line joined to the next, a
// line broken in two, a line moved; `doctor changes` asked, as the agent
// asks it, every line taken out and put in again elsewhere said a move; the
// file the agent writes, each change framed by its own lines as given, as an
// agent says the narrowest unit each's read in, the changes grouped any way
// into proposals, a move's two in one, each answering the job's request, a
// note on it; and `doctor done` with it, its commands handed to the core.
// What must hold: it's handed back, the core taking every command; the file
// with every proposal applied is the copy's text; and, where nothing's
// moved, with any one proposal applied alone, the file is its own text with
// just that proposal's changes made

type _Edit_Copy_ =
  | _WORD_Edit_Copy_
  | _LINE_Edit_Copy_
  | _DROP_Edit_Copy_
  | _JOIN_Edit_Copy_
  | _BREAK_Edit_Copy_
  | _MOVE_Edit_Copy_

interface _WORD_Edit_Copy_ {
  kind: "WORD"
  line: number
  at: number
  length: number
  text: string
}

interface _LINE_Edit_Copy_ {
  kind: "LINE"
  line: number
  text: string
}

interface _DROP_Edit_Copy_ {
  kind: "DROP"
  line: number
}

interface _JOIN_Edit_Copy_ {
  kind: "JOIN"
  line: number
}

interface _BREAK_Edit_Copy_ {
  kind: "BREAK"
  line: number
  at: number
}

interface _MOVE_Edit_Copy_ {
  kind: "MOVE"
  line: number
  to: number
}

const fraction = fc.double({
  min: 0,
  max: 0.999,
  noNaN: true
})

const words = fc.constantFrom(
  "a",
  "bb",
  "é",
  "👍🏽",
  "x y",
  ""
)

const linesFile = fc.array(
  fc.array(
    words,
    {
      maxLength: 3
    }
  ).map((parts) => parts.join(" ")),
  {
    minLength: 1,
    maxLength: 6
  }
)

const editsCopy = fc.array(
  fc.oneof(
    fc.record({
      kind: fc.constant("WORD" as const),
      line: fraction,
      at: fraction,
      length: fraction,
      text: words
    }),
    fc.record({
      kind: fc.constant("LINE" as const),
      line: fraction,
      text: words
    }),
    fc.record({
      kind: fc.constant("DROP" as const),
      line: fraction
    }),
    fc.record({
      kind: fc.constant("JOIN" as const),
      line: fraction
    }),
    fc.record({
      kind: fc.constant("BREAK" as const),
      line: fraction,
      at: fraction
    }),
    fc.record({
      kind: fc.constant("MOVE" as const),
      line: fraction,
      to: fraction
    })
  ),
  {
    minLength: 1,
    maxLength: 5
  }
)

// steered toward moves, as a line moved among lines that repeat each other,
// or beside it, seldom reads as one taken out and put in again: lines each
// their own, and edits mostly moves
const linesDistinct = linesFile.map((lines) => lines.map((line, index) => `${index} ${line}`))

const editsMoving = fc.array(
  fc.oneof(
    {
      weight: 3,
      arbitrary: fc.record({
        kind: fc.constant("MOVE" as const),
        line: fraction,
        to: fraction
      })
    },
    {
      weight: 1,
      arbitrary: fc.record({
        kind: fc.constant("WORD" as const),
        line: fraction,
        at: fraction,
        length: fraction,
        text: words
      })
    }
  ),
  {
    minLength: 1,
    maxLength: 3
  }
)

const groupsDrawn = fc.array(
  fc.nat({
    max: 2
  }),
  {
    minLength: 12,
    maxLength: 12
  }
)

interface _Api___editedOf__Lines_ {
  lines: Array<string>
  edit: _Edit_Copy_
}

// the lines with an edit made, its places fractions of what they're of
function editedOf__Lines({
  lines,
  edit
}: _Api___editedOf__Lines_): Array<string> {
  const index = Math.floor(edit.line * lines.length)
  const codePoints = Array.from(lines[index] ?? "")
  const at = "at" in edit ? Math.floor(edit.at * (codePoints.length + 1)) : 0
  const lines_Edited = editedOfKind[edit.kind] as (api_Edit: _Api___edited__Kind_<_Edit_Copy_>) => Array<string>
  return lines_Edited({
    lines,
    index,
    codePoints,
    at,
    edit
  })
}

interface _Api___edited__Kind_<Edit extends _Edit_Copy_> {
  lines: Array<string>
  index: number
  codePoints: Array<string>
  at: number
  edit: Edit
}

type _EditMap__Kind_Edit_ = {
  [Kind in _Edit_Copy_["kind"]]: (api_Edit: _Api___edited__Kind_<Extract<_Edit_Copy_, { kind: Kind }>>) => Array<string>
}

const editedOfKind: _EditMap__Kind_Edit_ = {
  WORD: ({
    lines,
    index,
    codePoints,
    at,
    edit
  }) => lines.with(
    index,
    [
      ...codePoints.slice(
        0,
        at
      ),
      ...Array.from(edit.text),
      ...codePoints.slice(Math.min(
        codePoints.length,
        at + Math.floor(edit.length * (codePoints.length - at + 1))
      ))
    ].join("")
  ),
  LINE: ({
    lines,
    index,
    edit
  }) => lines.toSpliced(
    index,
    0,
    edit.text
  ),
  DROP: ({
    lines,
    index
  }) => lines.length === 1
    ? lines
    : lines.toSpliced(
      index,
      1
    ),
  JOIN: ({
    lines,
    index
  }) => index + 1 >= lines.length
    ? lines
    : lines.toSpliced(
      index,
      2,
      `${lines[index] ?? ""}${lines[index + 1] ?? ""}`
    ),
  BREAK: ({
    lines,
    index,
    codePoints,
    at
  }) => lines.toSpliced(
    index,
    1,
    codePoints.slice(
      0,
      at
    ).join(""),
    codePoints.slice(at).join("")
  ),
  MOVE: ({
    lines,
    index,
    edit
  }) => lines.toSpliced(
    index,
    1
  ).toSpliced(
    Math.floor(edit.to * lines.length),
    0,
    lines[index] ?? ""
  )
}

const path = "copied.txt"

const textOf = (text: string) => ({
  lines: parseTexts_Line(text),
  marks: []
})

interface _Api___appliedOf__Changes_Copy_ {
  text: string
  changes: Array<_Change_Copy_>
}

// a text with a copy's changes made, from the last back
function appliedOf__Changes_Copy({
  text,
  changes
}: _Api___appliedOf__Changes_Copy_): string {
  const text_Model = textOf(text)
  return changes.toSorted((change, change_Other) => indexOf__Position({
    text_Model,
    position: change_Other.range.from
  }) - indexOf__Position({
    text_Model,
    position: change.range.from
  })).reduce(
    (codePoints, change) => [
      ...codePoints.slice(
        0,
        indexOf__Position({
          text_Model,
          position: change.range.from
        })
      ),
      ...Array.from(change.after),
      ...codePoints.slice(indexOf__Position({
        text_Model,
        position: change.range.to
      }))
    ],
    Array.from(text)
  ).join("")
}

test("what an agent changes in its copy, grouped any way and handed back, lands with no issue, and its proposals all applied give the copy's text, each alone just its own changes", () => {
  checkedFuzz({
    name: "handed",
    arbitrary: fc.oneof(
      {
        weight: 2,
        arbitrary: fc.tuple(
          linesFile,
          editsCopy,
          groupsDrawn
        )
      },
      {
        weight: 1,
        arbitrary: fc.tuple(
          linesDistinct,
          editsMoving,
          groupsDrawn
        )
      }
    ),
    predicate: ([
      lines_File,
      edits,
      groups
    ]) => {
      const text_File = lines_File.join("\n")
      const text_Copy = edits.reduce(
        (lines, edit) => editedOf__Lines({
          lines,
          edit
        }),
        lines_File
      ).join("\n")
      const shell = new _Shell_({
        model_Shell: {
          model_Tasks: {
            tasks: []
          },
          model_Documents: {
            documents: []
          },
          jobs: [],
          renames: [],
          bases_Edit: new Map()
        },
        clock: () => 1_000_000,
        observers: []
      })
      shell.handle({
        kind: "OPEN_DOCUMENT",
        ending: "LF",
        path,
        text: textOf(text_File),
        isPresent: true
      })
      shell.handle({
        kind: "DRAFT",
        request: {
          id: "r-copy",
          notes: "Change it.",
          aim: {
            kind: "DOCUMENT",
            path,
            words: {
              kind: "ALL"
            }
          }
        },
        isStarting: true,
        path
      })
      const job_Queued = shell.state().jobs[0]
      if (job_Queued === undefined) throw new Error("no job")
      shell.handle({
        kind: "TAKE",
        id_Job: job_Queued.id,
        note: "taken"
      })
      const job_Shell = shell.state().jobs[0]
      const task = shell.taskOf(job_Queued.id_Task)
      if (job_Shell === undefined || task === undefined) throw new Error("no job taken")
      const document = shell.documentOf(path)
      const files: Array<_File_Copy_> = [
        {
          given: {
            path,
            version: document.version,
            text_Document: document.text,
            ending: "LF",
            proposed: [],
            sources: [],
            text: document.text,
            isPresent: true,
            frames: []
          },
          effect: {
            kind: "CHANGE"
          },
          text_Copy: textOf(text_Copy)
        }
      ]
      const changes = changesOf__Copy({
        files
      })
      if (changes.length === 0) return
      const called = (kind: _Kind_Call_, said: unknown): _Answered_Call_ => ANSWERMAPS__CALL[kind][standingOf__Job({
        job_Shell,
        at: 1_000_000
      })]({
        task,
        job_Shell,
        note: "working",
        said,
        copy: {
          path: "/copy",
          files,
          unplaceables: []
        },
        clashesOf: () => [],
        command_Agent: "doctor"
      })
      const moves = changes.flatMap((change_From) => {
        const change_To = change_From.after === "" && change_From.before !== ""
          ? changes.find((change_Each) => change_Each.before === "" && change_Each.after === change_From.before)
          : undefined
        return change_To === undefined
          ? []
          : [
            {
              from: change_From.number,
              to: change_To.number
            }
          ]
      }).filter((move, index, moves_All) => moves_All.findIndex((move_Other) => move_Other.to === move.to) === index)
      const answer_Changes = called(
        "CHANGES",
        {
          moves
        }
      ).answer_Agent
      if (answer_Changes.kind !== "CHANGES") throw new Error(`asking what changed was answered ${JSON.stringify(answer_Changes).slice(
        0,
        400
      )}`)
      const groupOf = (number: number): number => {
        const move = moves.find((move_Each) => move_Each.to === number)
        return move === undefined ? groups[(number - 1) % groups.length] ?? 0 : groupOf(move.from)
      }
      const numbers_Said = answer_Changes.changes.map((change) => change.number)
      const numbers_Groups = [0, 1, 2].map((group) => numbers_Said.filter((number) => groupOf(number) === group)).filter((numbers) => numbers.length > 0)
      const said = {
        stamp: answer_Changes.stamp,
        moves,
        frames: changes.map((change) => {
            const count_Lines = document.text.lines.length
            const last = change.range.to.offset === 0 && change.range.to.line > change.range.from.line ? change.range.to.line : change.range.to.line + 1
            return {
              path,
              first: Math.min(
                count_Lines,
                change.range.from.line + 1
              ),
              last: Math.max(
                1,
                Math.min(
                  count_Lines,
                  last
                )
              ),
              why: "The lines it's on."
            }
          }),
        proposals: numbers_Groups.map((numbers, index) => ({
          title: `Proposal ${index + 1}`,
          why: "Asked for.",
          changes: numbers,
          answers: [
            "r-copy"
          ]
        })),
        notes: [
          {
            request: "r-copy",
            note: "Done."
          }
        ]
      }
      const done = called(
        "DONE",
        said
      )
      if (done.answer_Agent.kind !== "HANDED_BACK") throw new Error(`${JSON.stringify(text_File)} to ${JSON.stringify(text_Copy)}, its changes ${JSON.stringify(answer_Changes.changes.map((change) => [change.number, change.move, change.before, change.after]))}, moves ${JSON.stringify(moves)}, grouped ${JSON.stringify(numbers_Groups)}, handed back, answered ${JSON.stringify(done.answer_Agent).slice(
        0,
        800
      )}`)
      for (const command_Shell of done.commands_Shell) {
        const result_Shell = shell.handle(command_Shell)
        if (result_Shell.kind !== "DONE") throw new Error(`${JSON.stringify(text_File)} to ${JSON.stringify(text_Copy)} handed back, the core declining ${command_Shell.kind}: ${JSON.stringify(result_Shell)}`)
      }
      const proposals_Handed = shell.taskOf(task.id)?.proposals.filter((proposal) => proposal.path === path) ?? []
      const head = shell.taskOf(task.id)?.heads.find((head_Each) => head_Each.path === path)
      const model_TextEditor = {
        document: shell.documentOf(path).text,
        proposed: head?.proposed ?? []
      }
      const sources = proposals_Handed.map((proposal) => proposal.id)
      const text_All = flatOf__Text(textWith__Sources({
        model_TextEditor,
        sources
      }))
      if (text_All !== text_Copy) throw new Error(`${JSON.stringify(text_File)} to ${JSON.stringify(text_Copy)}, grouped ${JSON.stringify(numbers_Groups)}, every proposal applied gives ${JSON.stringify(text_All)}`)
      if (moves.length > 0) return
      for (const [index, source] of sources.entries()) {
        const text_Alone = flatOf__Text(textWith__Sources({
          model_TextEditor,
          sources: [
            source
          ]
        }))
        const text_Expected = appliedOf__Changes_Copy({
          text: text_File,
          changes: changes.filter((change) => numbers_Groups[index]?.includes(change.number) === true)
        })
        if (text_Alone !== text_Expected) throw new Error(`${JSON.stringify(text_File)} to ${JSON.stringify(text_Copy)}, grouped ${JSON.stringify(numbers_Groups)}, proposal ${source} alone gives ${JSON.stringify(text_Alone)}, not ${JSON.stringify(text_Expected)}`)
      }
    },
    numRuns: 300
  })
})
