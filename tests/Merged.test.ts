import { test } from "bun:test"
import fc from "fast-check"
import {
  mergedOf__Texts,
  parseTexts_Line
} from "../source/core/documents/index.ts"
import { checkedFuzz } from "./fuzzing.ts"

// the core's merge of two texts made from one, as it merges two pages'
// changes of yours made at once, or a file changed on disk under what's
// typed: drawn at random, a short text, and two edits of it, each a stretch
// replaced, anywhere, apart, as two people typing at once make; what must
// hold is that the merge is the text with both, whichever's ours, as
// neither touched what the other did. Edits apart: neither inside the
// other, nor both put in at one point, where which goes first is anyone's
// guess. And each edit reading one way: the text's characters each once,
// and what's put in none of them, a line break put in only where the text
// has none, as where a text repeats a character, which of them an edit took
// out is anyone's guess too

interface _Edit_Merged_ {
  from: number
  to: number
  text: string
}

const textsBase = fc.shuffledSubarray([
  "a",
  "b",
  "c",
  " ",
  "\n",
  "é",
  "👍🏽"
]).map((characters) => characters.join(""))

const textsPut = fc.constantFrom(
  "",
  "x",
  "yz",
  "Q\nR"
)

const editsMerged = textsBase.chain((text_Base) => {
  const count = Array.from(text_Base).length
  const edit = fc.tuple(
    fc.nat({
      max: count
    }),
    fc.nat({
      max: 3
    }),
    textsPut
  ).map(([from, length, text]): _Edit_Merged_ => ({
    from,
    to: Math.min(
      count,
      from + length
    ),
    text
  }))
  return fc.tuple(
    fc.constant(text_Base),
    edit,
    edit
  )
}).filter(([text_Base, edit_Ours, edit_Theirs]) => isApart__Edits({
  edit: edit_Ours,
  edit_Other: edit_Theirs
}) && !(text_Base.includes("\n") && (edit_Ours.text.includes("\n") || edit_Theirs.text.includes("\n"))))

interface _Api___isApart__Edits_ {
  edit: _Edit_Merged_
  edit_Other: _Edit_Merged_
}

// whether two edits are apart: each a change, not neither nothing to
// nothing, neither strictly inside the other's stretch, and not both put in
// at one point
function isApart__Edits({
  edit,
  edit_Other
}: _Api___isApart__Edits_): boolean {
  const isNothing = (edit_Each: _Edit_Merged_) => edit_Each.from === edit_Each.to && edit_Each.text === ""
  if (isNothing(edit) || isNothing(edit_Other)) return false
  if (edit.from === edit.to && edit_Other.from === edit_Other.to) return edit.from !== edit_Other.from
  return edit.to <= edit_Other.from || edit_Other.to <= edit.from
}

interface _Api___appliedOf__Edits_ {
  text: string
  edits: Array<_Edit_Merged_>
}

// a text with edits made, from the last back
function appliedOf__Edits({
  text,
  edits
}: _Api___appliedOf__Edits_): string {
  return edits.toSorted((edit, edit_Other) => edit_Other.from - edit.from || edit_Other.to - edit.to).reduce(
    (codePoints, edit) => [
      ...codePoints.slice(
        0,
        edit.from
      ),
      ...Array.from(edit.text),
      ...codePoints.slice(edit.to)
    ],
    Array.from(text)
  ).join("")
}

const textOf = (text: string) => ({
  lines: parseTexts_Line(text),
  marks: []
})

test("two edits of one text made apart merge to the text with both, whichever's ours: neither touched what the other did", () => {
  checkedFuzz({
    name: "merged",
    arbitrary: editsMerged,
    predicate: ([
      text_Base,
      edit_Ours,
      edit_Theirs
    ]) => {
      const text_Ours = appliedOf__Edits({
        text: text_Base,
        edits: [
          edit_Ours
        ]
      })
      const text_Theirs = appliedOf__Edits({
        text: text_Base,
        edits: [
          edit_Theirs
        ]
      })
      const text_Both = appliedOf__Edits({
        text: text_Base,
        edits: [
          edit_Ours,
          edit_Theirs
        ]
      })
      const text_Merged = mergedOf__Texts({
        text_Base: textOf(text_Base),
        text_Ours: textOf(text_Ours),
        text_Theirs: textOf(text_Theirs)
      }).lines.join("\n")
      if (text_Merged !== text_Both) throw new Error(`${JSON.stringify(text_Ours)} and ${JSON.stringify(text_Theirs)}, both from ${JSON.stringify(text_Base)}, merged to ${JSON.stringify(text_Merged)}, not ${JSON.stringify(text_Both)}`)
    },
    numRuns: 500
  })
})
