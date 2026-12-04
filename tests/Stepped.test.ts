import {
  expect,
  test
} from "bun:test"
import fc from "fast-check"
import {
  parseTexts_Line,
  flatOf__Text,
  textWith__Sources
} from "../source/core/documents/index.ts"
import {
  _Shell_,
  type _File_Copy_
} from "../source/core/shell/index.ts"
import {
  ANSWERMAPS__CALL,
  standingOf__Job,
  type _Answered_Call_,
  type _Kind_Call_
} from "../source/agent/protocol/Protocol_Agent.ts"
import { checkedFuzz } from "./fuzzing.ts"

// one proposal's idea threaded through another's, as an agent hands them back
// through the doctor command: drawn at random, a file of a few short lines,
// and a stretch of them rewritten in two steps, each changing something, and
// the two together, as an agent reads only what it changed, lines kept before
// and after it, the text between the steps the first's, each step read edited
// or rewritten, each its own proposal; `doctor changes` asked with the unit
// read in steps, and `doctor done` with the proposals, each naming its step.
// What must hold: it's handed back, the core taking every command; both
// proposals applied give the copy; the first alone gives the text between;
// and the second alone changes nothing, as a change within applies only with
// the change it's within

const words = fc.constantFrom(
  "a",
  "bb",
  "é",
  "👍🏽",
  "x y",
  ""
)

const linesDrawn = (minLength: number) => fc.array(
  fc.array(
    words,
    {
      maxLength: 3
    }
  ).map((parts) => parts.join(" ")),
  {
    minLength,
    maxLength: 3
  }
)

// lines after a step: others altogether, or the lines before with a word
// put at the end of one of them
const linesStepped = (lines: Array<string>) => fc.oneof(
  linesDrawn(1),
  fc.tuple(
    fc.nat(),
    words
  ).map(([
    at,
    word
  ]) => lines.map((line, index) => index === at % lines.length ? `${line} ${word}x` : line))
)

const unitsStepped = fc.tuple(
  linesDrawn(0),
  linesDrawn(1),
  linesDrawn(0)
).chain(([
  lines_Head,
  lines_Before,
  lines_Tail
]) => linesStepped(lines_Before).chain((lines_Between) => fc.tuple(
  fc.constant(lines_Head),
  fc.constant(lines_Before),
  fc.constant(lines_Between),
  linesStepped(lines_Between),
  fc.constant(lines_Tail),
  fc.constantFrom(
    "edited",
    "rewritten"
  ),
  fc.constantFrom(
    "edited",
    "rewritten"
  )
)))

const path = "stepped.txt"

const textOf = (text: string) => ({
  lines: parseTexts_Line(text),
  marks: []
})

test("one proposal's idea threaded through another's, handed back in steps through the doctor command: both applied give the copy, the first alone the text between, the second alone nothing", () => {
  checkedFuzz({
    name: "stepped",
    arbitrary: unitsStepped,
    predicate: ([
      lines_Head,
      lines_Before,
      lines_Between,
      lines_After,
      lines_Tail,
      as_First,
      as_Second
    ]) => {
      if (lines_Before.join("\n") === lines_Between.join("\n") || lines_Between.join("\n") === lines_After.join("\n") || lines_Before.join("\n") === lines_After.join("\n")) return
      const text_File = [
        ...lines_Head,
        ...lines_Before,
        ...lines_Tail
      ].join("\n")
      const text_Copy = [
        ...lines_Head,
        ...lines_After,
        ...lines_Tail
      ].join("\n")
      const text_Between = [
        ...lines_Head,
        ...lines_Between,
        ...lines_Tail
      ].join("\n")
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
          bases_Edit: new Map(),
          problems_Task: new Map()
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
          unplaceables: [],
          problems: [],
          structures: {}
        },
        clashesOf: () => [],
        command_Agent: "doctor"
      })
      const units = [
        {
          path,
          before: [
            lines_Head.length + 1,
            lines_Head.length + lines_Before.length
          ],
          after: [
            lines_Head.length + 1,
            lines_Head.length + lines_After.length
          ],
          steps: [
            {
              as: as_First,
              lines: lines_Between
            },
            {
              as: as_Second
            }
          ]
        }
      ]
      const answer_Changes = called(
        "CHANGES",
        {
          units
        }
      ).answer_Agent
      const name = `${JSON.stringify(text_File)} to ${JSON.stringify(text_Between)} to ${JSON.stringify(text_Copy)}, ${as_First} then ${as_Second}`
      if (answer_Changes.kind !== "CHANGES" || answer_Changes.issues.length > 0) throw new Error(`${name}, asking what changed was answered ${JSON.stringify(answer_Changes).slice(
        0,
        600
      )}`)
      const [
        number_First,
        number_Second
      ] = answer_Changes.changes.filter((change) => change.step !== "").map((change) => change.number)
      const numbers_Rest = answer_Changes.changes.filter((change) => change.step === "").map((change) => change.number)
      if (number_First === undefined || number_Second === undefined) throw new Error(`${name}, its steps not listed: ${JSON.stringify(answer_Changes.changes)}`)
      // each step said as the agent's told it: its place in the chain, and the
      // change it's within, the step before
      expect(answer_Changes.changes.filter((change) => change.step !== "").map((change) => change.step)).toEqual([
        "step 1 of 2",
        `step 2 of 2, within change ${number_First}`
      ])
      const done = called(
        "DONE",
        {
          stamp: answer_Changes.stamp,
          units,
          moves: [],
          frames: [
            {
              path,
              first: 1,
              last: document.text.lines.length,
              why: "The whole of it."
            }
          ],
          proposals: [
            {
              title: "First",
              why: "Asked for.",
              changes: [
                number_First,
                ...numbers_Rest
              ],
              answers: [
                "r-copy"
              ]
            },
            {
              title: "Second",
              why: "Asked for.",
              changes: [
                number_Second
              ],
              answers: [
                "r-copy"
              ]
            }
          ],
          notes: [
            {
              request: "r-copy",
              note: "Done."
            }
          ]
        }
      )
      if (done.answer_Agent.kind !== "HANDED_BACK") throw new Error(`${name}, handed back, answered ${JSON.stringify(done.answer_Agent).slice(
        0,
        800
      )}`)
      for (const command_Shell of done.commands_Shell) {
        const result_Shell = shell.handle(command_Shell)
        if (result_Shell.kind !== "DONE") throw new Error(`${name}, the core declining ${command_Shell.kind}: ${JSON.stringify(result_Shell)}`)
      }
      const head = shell.taskOf(task.id)?.heads.find((head_Each) => head_Each.path === path)
      const proposals = shell.taskOf(task.id)?.proposals.filter((proposal) => proposal.path === path) ?? []
      const [
        source_First,
        source_Second
      ] = proposals.map((proposal) => proposal.id)
      const textWith = (sources: Array<string>) => flatOf__Text(textWith__Sources({
        model_TextEditor: {
          document: shell.documentOf(path).text,
          proposed: head?.proposed ?? []
        },
        sources
      }))
      if (source_First === undefined || source_Second === undefined) throw new Error(`${name}, landed ${proposals.length} proposals`)
      const texts = [
        [
          [
            source_First,
            source_Second
          ],
          text_Copy
        ],
        [
          [
            source_First
          ],
          text_Between
        ],
        [
          [
            source_Second
          ],
          text_File
        ]
      ] as const
      for (const [
        sources,
        text_Expected
      ] of texts) {
        const text = textWith([...sources])
        if (text !== text_Expected) throw new Error(`${name}, landed, with ${sources.join(" and ")} gives ${JSON.stringify(text)}, not ${JSON.stringify(text_Expected)}`)
      }
    },
    numRuns: 300
  })
})
