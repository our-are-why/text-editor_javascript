import { test } from "bun:test"
import fc from "fast-check"
import { parseTexts_Line } from "../source/core/documents/index.ts"
import { diffOf__Texts } from "../source/agent/protocol/index.ts"
import { checkedFuzz } from "./fuzzing.ts"

// what the brief tells an agent changed in a file since it last saw it, a
// unified diff, held to what one means, as an agent reads it so and may hand
// it to git apply: drawn at random, a file's lines, some alike, and the file
// after, edited a few lines at a time or another altogether. What must hold:
// nothing changed, nothing said; each hunk's header counts the lines under it
// on either side, a side with no lines numbered by the line before it; each
// hunk's lines kept and taken out are the file's before at the line its
// header says; the hunks in order, apart; and the hunks applied to the file
// before give the file after

const linesFile = fc.array(
  fc.constantFrom<string>(
    "a",
    "b",
    "",
    "let n = 1",
    "  }"
  ),
  {
    maxLength: 10
  }
)

// an edit of a few lines: some taken out at a line and some put in there
interface _Edit_Lines_ {
  at: number
  count_Out: number
  lines_In: Array<string>
}

const editsLines = fc.array(
  fc.record({
    at: fc.nat(),
    count_Out: fc.nat({
      max: 3
    }),
    lines_In: linesFile.map((lines) => lines.slice(
      0,
      3
    ))
  }),
  {
    maxLength: 4
  }
)

const pairsFile: fc.Arbitrary<[Array<string>, Array<string>]> = fc.oneof(
  fc.tuple(
    linesFile,
    editsLines
  ).map(([
    lines_Before,
    edits
  ]): [Array<string>, Array<string>] => [
    lines_Before,
    edits.reduce(
      (lines, edit) => editedOf__Lines({
        lines,
        edit
      }),
      lines_Before
    )
  ]),
  fc.tuple(
    linesFile,
    linesFile
  )
)

interface _Api___editedOf__Lines_ {
  lines: Array<string>
  edit: _Edit_Lines_
}

function editedOf__Lines({
  lines,
  edit
}: _Api___editedOf__Lines_): Array<string> {
  const at = edit.at % (lines.length + 1)
  return [
    ...lines.slice(
      0,
      at
    ),
    ...edit.lines_In,
    ...lines.slice(at + edit.count_Out)
  ]
}

// a hunk as read: its header's numbers, and its lines, each with its mark
interface _Hunk_Read_ {
  start_Before: number
  count_Before: number
  start_After: number
  count_After: number
  lines: Array<string>
}

const regexpHeader = /^@@ -(\d+),(\d+) \+(\d+),(\d+) @@$/

function hunksOf__Diff(
  diff: string
): Array<_Hunk_Read_> {
  if (diff === "") return []
  return diff.split("\n").reduce(
    (hunks: Array<_Hunk_Read_>, line) => {
      const header = line.match(regexpHeader)
      if (header !== null) {
        return [
          ...hunks,
          {
            start_Before: Number(header[1]),
            count_Before: Number(header[2]),
            start_After: Number(header[3]),
            count_After: Number(header[4]),
            lines: []
          }
        ]
      }
      const hunk = hunks.at(-1)
      if (hunk === undefined) throw new Error(`a line before any hunk's header: ${JSON.stringify(line)}`)
      hunk.lines.push(line)
      return hunks
    },
    []
  )
}

interface _Api___brokenOf__Diff_ {
  lines_Before: Array<string>
  lines_After: Array<string>
  diff: string
}

// what's wrong with a diff of the lines before to the lines after, said; or
// nothing
function brokenOf__Diff({
  lines_Before,
  lines_After,
  diff
}: _Api___brokenOf__Diff_): string | undefined {
  const isSame = lines_Before.join("\n") === lines_After.join("\n")
  if (isSame) return diff === "" ? undefined : `nothing changed, but the diff says ${JSON.stringify(diff)}`
  const hunks = hunksOf__Diff(diff)
  if (hunks.length === 0) return "something changed, but the diff says nothing"
  const lines_Applied: Array<string> = []
  let index_Before = 0
  for (const hunk of hunks) {
    const marks = hunk.lines.map((line) => line[0])
    if (marks.some((mark) => mark !== " " && mark !== "-" && mark !== "+")) return `a hunk's line marked otherwise than " ", - or +: ${JSON.stringify(hunk.lines)}`
    const count_Before = marks.filter((mark) => mark !== "+").length
    const count_After = marks.filter((mark) => mark !== "-").length
    if (count_Before !== hunk.count_Before || count_After !== hunk.count_After) return `a hunk's header says ${hunk.count_Before} lines before and ${hunk.count_After} after, where it holds ${count_Before} and ${count_After}`
    const start = hunk.count_Before === 0 ? hunk.start_Before : hunk.start_Before - 1
    const start_After = hunk.count_After === 0 ? hunk.start_After : hunk.start_After - 1
    if (start < index_Before) return `a hunk at line ${hunk.start_Before} overlaps the one before, which ends at ${index_Before}`
    if (start_After !== lines_Applied.length + (start - index_Before)) return `a hunk's header puts it at line ${hunk.start_After} after, where it falls at ${lines_Applied.length + (start - index_Before) + 1}`
    lines_Applied.push(...lines_Before.slice(
      index_Before,
      start
    ))
    index_Before = start
    for (const line of hunk.lines) {
      const text = line.slice(1)
      if (line[0] === "+") {
        lines_Applied.push(text)
        continue
      }
      if (lines_Before[index_Before] !== text) return `a hunk's line ${JSON.stringify(line)} isn't the file's line ${index_Before + 1} before, ${JSON.stringify(lines_Before[index_Before])}`
      if (line[0] === " ") lines_Applied.push(text)
      index_Before = index_Before + 1
    }
  }
  lines_Applied.push(...lines_Before.slice(index_Before))
  return lines_Applied.join("\n") === lines_After.join("\n")
    ? undefined
    : `the diff applied gives ${JSON.stringify(lines_Applied)}, not ${JSON.stringify(lines_After)}`
}

test("what the brief tells an agent changed, a unified diff, means what one means: its headers count its lines, a side with none numbered by the line before, its lines the file's before where it says, in order, and applied it gives the file after", () => {
  checkedFuzz({
    name: "diffed",
    arbitrary: pairsFile,
    predicate: ([
      lines_Before,
      lines_After
    ]) => {
      const diff = diffOf__Texts({
        text_Before: {
          lines: parseTexts_Line(lines_Before.join("\n")),
          marks: []
        },
        text_After: {
          lines: parseTexts_Line(lines_After.join("\n")),
          marks: []
        }
      })
      const broken = brokenOf__Diff({
        lines_Before: parseTexts_Line(lines_Before.join("\n")).map(String),
        lines_After: parseTexts_Line(lines_After.join("\n")).map(String),
        diff
      })
      if (broken !== undefined) throw new Error(`${JSON.stringify(lines_Before)} to ${JSON.stringify(lines_After)}: ${broken}; the diff ${JSON.stringify(diff)}`)
    },
    numRuns: 500
  })
})
