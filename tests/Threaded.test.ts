import { test } from "bun:test"
import fc from "fast-check"
import {
  parseTexts_Line,
  flatOf__Text,
  indexOf__Position,
  positionOf__Index,
  textWith__Sources,
  refusalsOf__Model,
  applied__Transaction,
  modelAt__Text,
  textIn__Range,
  type _Model_TextEditor_,
  type _Text_Model_,
  type _Changes_Source_,
  type _Id_Text_
} from "../source/core/documents/index.ts"
import type { _REPLACE_Change_ } from "../source/core/documents/Model_TextEditor.ts"
import { checkedFuzz } from "./fuzzing.ts"

// the editor's model made recursive, a change stated on another's text, as
// one proposal's idea is threaded through another's: drawn at random, a
// document of a few short lines and the replacements proposed on it, apart,
// from a few sources, each replacement's text with replacements stated on it
// in turn by sources other than its own and those it's within, two deep.
// What must hold: the model's check takes it; any sources applied give the
// text worked out apart, each replacement its text with what's within it of
// those sources applied, a change within applying only with the change it's
// within; and an edit made inside any replacement's text, at any depth, as
// you type in a proposal's words, undone gives back the model it began
// with, and, apart from every change within that text, as the editor keeps
// an edit from cutting into another's change, as it does on the document,
// leaves a model the check takes, what's within replacing the same text as
// before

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

interface _Edit_Drawn_ {
  path: number
  at: number
  length: number
  text: string
}

const editDrawn = fc.record({
  path: fc.nat({
    max: 20
  }),
  at: fc.nat({
    max: 30
  }),
  length: fc.nat({
    max: 3
  }),
  text: textDrawn
})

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
        })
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

interface _Api___appliedOf_ {
  model_TextEditor: _Model_TextEditor_
  sources: Array<string>
}

// the text with the sources' changes applied, worked out apart: each
// replacement of theirs spliced in from the last back, its text with what's
// within it of those sources applied the same way
function appliedOf({
  model_TextEditor,
  sources
}: _Api___appliedOf_): string {
  const text = flatOf__Text(model_TextEditor.document)
  return model_TextEditor.proposed
    .filter((changes_Source) => sources.includes(changes_Source.source))
    .flatMap((changes_Source) => changes_Source.changes)
    .flatMap((change) => change.kind === "REPLACE"
      ? [
        {
          from: indexOf__Position({
            text_Model: model_TextEditor.document,
            position: change.range.from
          }),
          to: indexOf__Position({
            text_Model: model_TextEditor.document,
            position: change.range.to
          }),
          text: appliedOf({
            model_TextEditor: {
              document: change.next,
              proposed: change.within
            },
            sources
          })
        }
      ]
      : [])
    .toSorted((change, change_Other) => change_Other.from - change.from)
    .reduce(
      (codePoints, change) => [
        ...codePoints.slice(
          0,
          change.from
        ),
        ...Array.from(change.text),
        ...codePoints.slice(change.to)
      ],
      Array.from(text)
    )
    .join("")
}

// every replacement's text's id, depth first
function idsOf(
  model_TextEditor: _Model_TextEditor_,
  on: _Id_Text_
): Array<_Id_Text_> {
  return model_TextEditor.proposed.flatMap((changes_Source) => changes_Source.changes.flatMap((
    change,
    index
  ) => {
    if (change.kind !== "REPLACE") return []
    const id_Text: _Id_Text_ = {
      kind: "CHANGE",
      source: changes_Source.source,
      index,
      on
    }
    return [
      id_Text,
      ...idsOf(
        {
          document: change.next,
          proposed: change.within
        },
        id_Text
      )
    ]
  }))
}

test("a change stated on another's text, as one proposal's idea is threaded through another's: the check takes it, any sources applied give the text worked out apart, and an edit inside any replacement's text keeps what's within it apart from the edit on the same text, undone giving back the model", () => {
  checkedFuzz({
    name: "threaded",
    arbitrary: fc.tuple(
      textDrawn,
      plansAt(2),
      editDrawn
    ),
    predicate: ([
      text_Document,
      plans,
      edit
    ]) => {
      const model_TextEditor: _Model_TextEditor_ = {
        document: textOf(text_Document),
        proposed: proposedOf({
          text: text_Document,
          plans,
          sources_Around: []
        })
      }
      const name = JSON.stringify(model_TextEditor)
      const refusals = refusalsOf__Model({
        model_TextEditor,
        sources_Around: []
      })
      if (refusals.length > 0) throw new Error(`${name} refused: ${refusals.map((refusal) => `${refusal.source}: ${refusal.reason}`).join("; ")}`)
      const sources_All = [
        "s0",
        "s1",
        "s2",
        "s3"
      ]
      for (const [
        index_Subset,
        _
      ] of Array.from({
        length: 16
      }).entries()) {
        const sources = sources_All.filter((_source, index) => (index_Subset >> index) % 2 === 1)
        const text = flatOf__Text(textWith__Sources({
          model_TextEditor,
          sources
        }))
        const text_Apart = appliedOf({
          model_TextEditor,
          sources
        })
        if (text !== text_Apart) throw new Error(`${name} with ${sources.join(", ")} gives ${JSON.stringify(text)}, not ${JSON.stringify(text_Apart)}`)
      }
      const ids = idsOf(
        model_TextEditor,
        {
          kind: "DOCUMENT"
        }
      )
      const id_Text = ids[edit.path % Math.max(
        1,
        ids.length
      )]
      if (id_Text === undefined) return
      const model_Text = modelAt__Text({
        model_TextEditor,
        id_Text
      })
      const count = Array.from(flatOf__Text(model_Text.document)).length
      const from = edit.at % (count + 1)
      const to = Math.min(
        count,
        from + edit.length
      )
      const range = {
        from: positionOf__Index({
          text_Model: model_Text.document,
          index: from
        }),
        to: positionOf__Index({
          text_Model: model_Text.document,
          index: to
        })
      }
      const applied = applied__Transaction({
        model_TextEditor,
        transaction: {
          steps: [
            {
              kind: "TEXT",
              id_Text,
              range,
              next: textOf(edit.text)
            }
          ]
        }
      })
      const undone = applied__Transaction({
        model_TextEditor: applied.model_TextEditor,
        transaction: applied.transaction_Inverse
      })
      if (JSON.stringify(undone.model_TextEditor) !== name) throw new Error(`${name} edited at ${JSON.stringify(id_Text)} ${from}–${to} to ${JSON.stringify(edit.text)} and undone gives ${JSON.stringify(undone.model_TextEditor)}`)
      const isApart = model_Text.proposed.every((changes_Source) => changes_Source.changes.every((change) => to < indexOf__Position({
        text_Model: model_Text.document,
        position: change.range.from
      }) || indexOf__Position({
        text_Model: model_Text.document,
        position: change.range.to
      }) < from))
      if (!isApart) return
      const refusals_Edited = refusalsOf__Model({
        model_TextEditor: applied.model_TextEditor,
        sources_Around: []
      })
      if (refusals_Edited.length > 0) throw new Error(`${name} edited at ${JSON.stringify(id_Text)} ${from}–${to} to ${JSON.stringify(edit.text)}, refused: ${refusals_Edited.map((refusal) => `${refusal.source}: ${refusal.reason}`).join("; ")}`)
      const model_Edited = modelAt__Text({
        model_TextEditor: applied.model_TextEditor,
        id_Text
      })
      for (const [
        index_Source,
        changes_Source
      ] of model_Text.proposed.entries()) {
        for (const [
          index_Change,
          change
        ] of changes_Source.changes.entries()) {
          const change_From = indexOf__Position({
            text_Model: model_Text.document,
            position: change.range.from
          })
          const change_To = indexOf__Position({
            text_Model: model_Text.document,
            position: change.range.to
          })
          const change_Edited = model_Edited.proposed[index_Source]?.changes[index_Change]
          const text_Before = flatOf__Text(textIn__Range({
            text_Model: model_Text.document,
            range: change.range
          }))
          const text_After = change_Edited === undefined
            ? undefined
            : flatOf__Text(textIn__Range({
              text_Model: model_Edited.document,
              range: change_Edited.range
            }))
          if (text_After !== text_Before) throw new Error(`${name} edited at ${JSON.stringify(id_Text)} ${from}–${to} to ${JSON.stringify(edit.text)}: ${changes_Source.source}'s change within, apart from the edit, replaced ${JSON.stringify(text_Before)} and now ${JSON.stringify(text_After)}`)
        }
      }
    },
    numRuns: 400
  })
})
