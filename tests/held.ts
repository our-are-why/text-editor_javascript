import {
  changesOf__Reading,
  parseTexts_Line,
  type _Reading_Structure_
} from "../source/core/documents/index.ts"

export {
  issuesOf
}

// what any reading must hold, whatever the kind of file, each thing found
// wanting said: what's outside every part the same either side, spacing
// aside, so the parts hold every change; and its changes, cut by its
// reading, in order, none two at one point, none the same either side,
// changing nothing, nor any run of them side by side, one undoing another,
// rebuilding what's proposed from what was. The properties hold every
// reading to it, and the measure of this repository's history,
// scripts/measureStructure.ts, each it reads
const issuesOf = (
  text_Before: string,
  text_After: string,
  reading: _Reading_Structure_
): Array<string> => {
  if (outsideOf(text_After, reading, "AFTER") !== outsideOf(text_Before, reading, "BEFORE")) return ["what's outside its parts differs either side"]
  const textOf = (text: string) => ({
    lines: parseTexts_Line(text),
    marks: []
  })
  const changes = changesOf__Reading({
    text_Before: textOf(text_Before),
    text_After: textOf(text_After),
    reading
  })
  if (changes.kind !== "READ") return ["its changes can't be cut by its reading"]
  const offsetOf = (
    text: string,
    line: number,
    offset: number
  ) => text.split("\n").slice(0, line).reduce(
    (
      sum,
      each
    ) => sum + [...each].length + 1,
    0
  ) + offset
  const spans = changes.changes.map((change) => ({
    from: offsetOf(
      text_Before,
      change.range_Before.from.line,
      change.range_Before.from.offset
    ),
    to: offsetOf(
      text_Before,
      change.range_Before.to.line,
      change.range_Before.to.offset
    ),
    text_Taken: [...text_Before].slice(
      offsetOf(
        text_Before,
        change.range_Before.from.line,
        change.range_Before.from.offset
      ),
      offsetOf(
        text_Before,
        change.range_Before.to.line,
        change.range_Before.to.offset
      )
    ).join(""),
    text: [...text_After].slice(
      offsetOf(
        text_After,
        change.range_After.from.line,
        change.range_After.from.offset
      ),
      offsetOf(
        text_After,
        change.range_After.to.line,
        change.range_After.to.offset
      )
    ).join("")
  }))
  const issues = [
    ...spans.slice(1).flatMap((span, index) => {
      const span_Before = spans[index]!
      return span_Before.to <= span.from && !(span_Before.from === span.from && span_Before.to === span.to)
        ? []
        : [`its changes ${index + 1} and ${index + 2} are out of order, or two at one point`]
    }),
    ...spans.flatMap((span, index) => span.text_Taken === span.text
      ? [`its change ${index + 1} is the same either side, changing nothing`]
      : []),
    ...runsOf__Spans(spans).map((run) => `its changes ${run.first + 1} to ${run.last + 1}, side by side, are the same either side together, changing nothing`)
  ]
  const rebuilt = [...text_Before]
  for (const span of spans.toReversed()) {
    rebuilt.splice(
      span.from,
      span.to - span.from,
      span.text
    )
  }
  return rebuilt.join("") === text_After
    ? issues
    : [
      ...issues,
      "its changes don't rebuild what's proposed"
    ]
}

interface _Span_Change_ {
  from: number
  to: number
  text_Taken: string
  text: string
}

interface _Run_Spans_ {
  first: number
  last: number
}

// each run of changes side by side, one's end the next one's start, that's
// the same either side together, changing nothing, as where one unit takes
// a stretch out and another puts it back at the same point; one alone,
// the same either side, is said on its own
const runsOf__Spans = (
  spans: Array<_Span_Change_>
): Array<_Run_Spans_> => spans.flatMap((_span, first) => {
  const runs: Array<_Run_Spans_> = []
  let text_Taken = spans[first]!.text_Taken
  let text = spans[first]!.text
  for (let last = first + 1; last < spans.length && spans[last - 1]!.to === spans[last]!.from; last += 1) {
    text_Taken += spans[last]!.text_Taken
    text += spans[last]!.text
    if (text_Taken === text) {
      runs.push({
        first,
        last
      })
    }
  }
  return runs
})

const outsideOf = (
  text: string,
  reading: _Reading_Structure_,
  side: "BEFORE" | "AFTER"
): string => {
  const codePoints = [...text]
  for (const part of reading.units.flatMap((unit) => unit.parts)) {
    if (part.side !== side) continue
    for (let index = part.from; index < part.to; index += 1) codePoints[index] = ""
  }
  return codePoints.join("").replace(/\s+/g, "")
}
