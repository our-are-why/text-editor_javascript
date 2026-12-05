import fc from "fast-check"
import {
  parseTexts_Line,
  positionOf__Index,
  type _Text_Model_,
  type _Changes_Source_,
  type _Change_,
  type _Change_Landed_
} from "../source/core/documents/index.ts"
import type { _REPLACE_Change_ } from "../source/core/documents/Model_TextEditor.ts"

export {
  type _Plan_Change_,
  textDrawn,
  plansAt,
  textOf,
  type _Api___proposedOf_,
  proposedOf,
  onFile
}

// what the threading properties draw on, shared: trees of changes stated on
// one another's words, a document's or a replacement's text with
// replacements on it from a few sources, each source kept off the changes
// it's itself within, to a depth asked

interface _Plan_Change_ {
  at: number
  length: number
  source: number
  text: string
  within: Array<_Plan_Change_>
}

const textDrawn = fc.array(
  fc.constantFrom(
    "a",
    "bb",
    "é",
    " ",
    "\n",
    "👍🏽"
  ),
  {
    maxLength: 5
  }
).map((parts) => parts.join(""))

const plansAt = (depth: number): fc.Arbitrary<Array<_Plan_Change_>> => fc.array(
  fc.record({
    at: fc.nat({
      max: 30
    }),
    length: fc.nat({
      max: 4
    }),
    source: fc.nat({
      max: 3
    }),
    text: textDrawn,
    within: depth === 0
      ? fc.constant([])
      : plansAt(depth - 1)
  }),
  {
    maxLength: 3
  }
)

// a text as the model holds it
function textOf(
  text: string
): _Text_Model_ {
  return {
    lines: parseTexts_Line(text),
    marks: []
  }
}

interface _Api___proposedOf_ {
  text: string
  plans: Array<_Plan_Change_>
  sources_Around: Array<string>
}

// the replacements a plan draws on a text, those overlapping one before them
// left out, and those of a source the text's within, each source's in order
function proposedOf({
  text,
  plans,
  sources_Around
}: _Api___proposedOf_): Array<_Changes_Source_> {
  const text_Model = textOf(text)
  const count = Array.from(text).length
  const placed: Array<{
    source: string
    from: number
    to: number
    change: _REPLACE_Change_
  }> = []
  for (const plan of plans) {
    const source = `s${plan.source}`
    const from = plan.at % (count + 1)
    const to = Math.min(
      count,
      from + plan.length
    )
    if (sources_Around.includes(source) || placed.some((other) => !(to < other.from || other.to < from))) continue
    placed.push({
      source,
      from,
      to,
      change: {
        boxed: { kind: "COMPARED" as const },
        kind: "REPLACE",
        range: {
          from: positionOf__Index({
            text_Model,
            index: from
          }),
          to: positionOf__Index({
            text_Model,
            index: to
          })
        },
        next: textOf(plan.text),
        reading: "EDITED",
        within: proposedOf({
          text: plan.text,
          plans: plan.within,
          sources_Around: [
            ...sources_Around,
            source
          ]
        }),
        kept: {
          kind: "COMPARED" as const
        }
      }
    })
  }
  return [...new Set(placed.map((each) => each.source))].flatMap((source) => {
    const [
      change_First,
      ...changes_Rest
    ] = placed
      .filter((each) => each.source === source)
      .toSorted((each, other) => each.from - other.from)
      .map((each) => each.change)
    return change_First === undefined
      ? []
      : [
        {
          source,
          changes: [
            change_First,
            ...changes_Rest
          ]
        }
      ]
  })
}


// changes landed on the file, as a hand back gives each change with the text
// it's on
function onFile(
  changes: Array<_Change_>
): Array<_Change_Landed_> {
  return changes.map((change) => ({
    on: {
      kind: "DOCUMENT"
    },
    change,
    edits: {
      kind: "NONE"
    }
  }))
}
