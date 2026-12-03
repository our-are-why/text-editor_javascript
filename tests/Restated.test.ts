import { test } from "bun:test"
import fc from "fast-check"
import {
  flatOf__Text,
  refusalsOf__Model,
  textIn__Range,
  restatedAt__Text,
  proposedAt__Text,
  textAt__Id,
  placeOf__Change,
  type _Changes_Source_,
  type _Change_,
  type _Id_Text_,
  type _Range_Text_,
  type _Text_Model_
} from "../source/core/documents/index.ts"
import { checkedFuzz } from "./fuzzing.ts"
import {
  textDrawn,
  plansAt,
  textOf,
  proposedOf
} from "./threads.ts"

// a source's changes on one text replaced, as a revision's next version
// replaces them or a settle does, in a tree of changes stated on one
// another's words: drawn at random, a document and replacements on it and on
// their words, three deep, any text in it, any source with changes on it,
// and those changes kept, their words edited, or dropped. What must hold:
// every change stated on the old changes' words is placed where its words
// now fall, whole, its words and what's stated on them its own still, or
// counted dropped; one whose words the edit didn't touch on the same words
// as before, not stale; one whose words it touched stale, over the words it
// was written on, its line where it puts words in, as every stale change's
// is; and the check takes the tree as it took the one before

interface _Edit_Revised_ {
  kind: "KEEP" | "EDIT" | "DROP"
  at: number
  length: number
  text: string
}

const editsRevised = fc.array(
  fc.record({
    kind: fc.constantFrom<_Edit_Revised_["kind"]>(
      "KEEP",
      "EDIT",
      "EDIT",
      "DROP"
    ),
    at: fc.nat({
      max: 8
    }),
    length: fc.nat({
      max: 3
    }),
    text: textDrawn
  }),
  {
    minLength: 1,
    maxLength: 4
  }
)

interface _Text_Placed_ {
  on: _Id_Text_
  text: _Text_Model_
}

// every text in the tree, the document's and each replacement's words, with
// its id
function textsOf(
  proposed: Array<_Changes_Source_>,
  on: _Id_Text_,
  text: _Text_Model_
): Array<_Text_Placed_> {
  return [
    {
      on,
      text
    },
    ...proposed.flatMap((changes_Source) => changes_Source.changes.flatMap((change, index) => change.kind === "REPLACE"
      ? textsOf(
        change.within,
        {
          kind: "CHANGE",
          source: changes_Source.source,
          index,
          on
        },
        change.next
      )
      : []))
  ]
}

// whether a range is a point, putting words in
function isEmpty(
  range: _Range_Text_
): boolean {
  return range.from.line === range.to.line && range.from.offset === range.to.offset
}

// a text's words, edited at a stretch
function editedOf(
  text: _Text_Model_,
  edit: _Edit_Revised_
): _Text_Model_ {
  const codePoints = Array.from(flatOf__Text(text))
  const from = edit.at % (codePoints.length + 1)
  const to = Math.min(
    codePoints.length,
    from + edit.length
  )
  return textOf([
    ...codePoints.slice(
      0,
      from
    ),
    ...Array.from(edit.text),
    ...codePoints.slice(to)
  ].join(""))
}

test("a source's changes on a text replaced, in a tree of changes stated on one another's words: what's stated on their words placed where its words now fall, whole, or counted dropped; untouched, on the same words and not stale; touched, stale over the words it was written on; the tree still valid", () => {
  checkedFuzz({
    name: "restated",
    arbitrary: fc.tuple(
      textDrawn,
      plansAt(3),
      fc.nat({
        max: 40
      }),
      fc.nat({
        max: 3
      }),
      editsRevised
    ),
    predicate: ([
      text_Document,
      plans,
      pick_Text,
      pick_Source,
      edits
    ]) => {
      const proposed = proposedOf({
        text: text_Document,
        plans,
        sources_Around: []
      })
      const texts = textsOf(
        proposed,
        {
          kind: "DOCUMENT"
        },
        textOf(text_Document)
      )
      const text_Placed = texts[pick_Text % texts.length]
      if (text_Placed === undefined) return
      const proposed_On = proposedAt__Text({
        proposed,
        on: text_Placed.on
      }) ?? []
      const changes_Source = proposed_On[pick_Source % Math.max(
        1,
        proposed_On.length
      )]
      if (changes_Source === undefined) return
      const changes_Old: Array<_Change_> = [...changes_Source.changes]
      const changes_New = changes_Old.flatMap((change, index): Array<_Change_> => {
        const edit = edits[index % edits.length]
        if (edit === undefined || change.kind !== "REPLACE" || edit.kind === "DROP") return []
        return [
          {
            ...change,
            next: edit.kind === "KEEP" ? change.next : editedOf(change.next, edit),
            within: []
          }
        ]
      })
      // every other input, the edits themselves handed over with the changes,
      // as a revision of a proposal's own words hands them, where none's
      // dropped
      const isHanded = pick_Text % 2 === 1 && changes_Old.every((change, index) => change.kind === "REPLACE" && edits[index % edits.length]?.kind !== "DROP")
      const edits_Old = isHanded
        ? changes_Old.map((change, index) => {
          const edit = edits[index % edits.length]
          const codePoints = change.kind === "REPLACE" ? Array.from(flatOf__Text(change.next)) : []
          const from = (edit?.at ?? 0) % (codePoints.length + 1)
          const to = Math.min(
            codePoints.length,
            from + (edit?.length ?? 0)
          )
          return {
            change_Old: change,
            steps: edit === undefined || edit.kind !== "EDIT"
              ? []
              : [
                {
                  from,
                  to,
                  text: edit.text
                }
              ]
          }
        })
        : []
      const name = `${JSON.stringify(proposed)} at ${JSON.stringify(text_Placed.on)}, ${changes_Source.source}'s changes made ${JSON.stringify(changes_New)}${isHanded ? ", the edits handed" : ""}`
      const restated = restatedAt__Text({
        proposed,
        on: text_Placed.on,
        text_On: text_Placed.text,
        source: changes_Source.source,
        changes_Old,
        changes_New,
        edits_Old
      })
      const refusals = refusalsOf__Model({
        model_TextEditor: {
          document: textOf(text_Document),
          proposed: restated.proposed
        },
        sources_Around: []
      })
      if (refusals.length > 0) throw new Error(`${name}: refused, ${refusals.map((refusal) => `${refusal.source}: ${refusal.reason}`).join("; ")}`)
      const descendants = changes_Old.flatMap((change_Old) => change_Old.kind === "REPLACE"
        ? change_Old.within.flatMap((changes_Within) => changes_Within.changes.map((change) => ({
          source: changes_Within.source,
          change,
          words: flatOf__Text(textIn__Range({
            text_Model: change_Old.next,
            range: change.range
          })),
          over: flatOf__Text(textIn__Range({
            text_Model: change_Old.next,
            range: isEmpty(change.range)
              ? {
                from: {
                  line: change.range.from.line,
                  offset: 0
                },
                to: {
                  line: change.range.from.line,
                  offset: Array.from(change_Old.next.lines[change.range.from.line] ?? "").length
                }
              }
              : change.range
          }))
        })))
        : [])
      for (const source of [...new Set(descendants.map((descendant) => descendant.source))]) {
        const descendants_Source = descendants.filter((descendant) => descendant.source === source)
        const count_Placed = descendants_Source.filter((descendant) => restated.carried.has(descendant.change)).length
        const count_Dropped = restated.stale.find((stale_Source) => stale_Source.source === source)?.count_Dropped ?? 0
        if (count_Placed + count_Dropped !== descendants_Source.length) throw new Error(`${name}: of ${source}'s ${descendants_Source.length} stated on them, ${count_Placed} placed and ${count_Dropped} counted dropped`)
      }
      for (const descendant of descendants) {
        const change_Placed = restated.carried.get(descendant.change)
        if (change_Placed === undefined) continue
        const place = placeOf__Change({
          proposed: restated.proposed,
          change: change_Placed,
          on: {
            kind: "DOCUMENT"
          }
        })
        if (place === undefined) throw new Error(`${name}: ${descendant.source}'s change said placed isn't in the tree`)
        const text_New = textAt__Id({
          proposed: restated.proposed,
          on: place.on,
          text_Document: textOf(text_Document)
        })
        if (text_New === undefined) throw new Error(`${name}: ${descendant.source}'s change placed on a text that isn't there`)
        if (change_Placed.kind === "REPLACE" && descendant.change.kind === "REPLACE" && (change_Placed.next !== descendant.change.next || change_Placed.within !== descendant.change.within)) throw new Error(`${name}: ${descendant.source}'s change placed without its words, or what's stated on them`)
        const stale_Change = restated.stale.find((stale_Source) => stale_Source.source === descendant.source)?.changes_Stale.find((resolved) => resolved.change === change_Placed)
        const words_New = flatOf__Text(textIn__Range({
          text_Model: text_New,
          range: change_Placed.range
        }))
        if (stale_Change === undefined && words_New !== descendant.words) throw new Error(`${name}: ${descendant.source}'s change, not stale, on ${JSON.stringify(words_New)} where it had been on ${JSON.stringify(descendant.words)}`)
        if (stale_Change !== undefined && flatOf__Text(stale_Change.over.text) !== descendant.over) throw new Error(`${name}: ${descendant.source}'s change, stale, over ${JSON.stringify(flatOf__Text(stale_Change.over.text))}, not the words it was written on, ${JSON.stringify(descendant.over)}, its line where it puts words in`)
      }
    },
    numRuns: 400
  })
})
