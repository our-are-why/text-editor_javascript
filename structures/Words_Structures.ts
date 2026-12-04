import type { _Node_Structure_ } from "../source/core/documents/index.ts"

export {
  type _Api___wordsOf__Span_,
  wordsOf__Span
}

interface _Api___wordsOf__Span_ {
  from: number
  to: number
  text: string
  indices_CodePoint: Int32Array
}

// a span's words, prose's, Markdown's or a comment's: each run of letters
// and digits, an apostrophe inside it kept, a word; every other mark one on
// its own, its type itself
function wordsOf__Span({
  from,
  to,
  text,
  indices_CodePoint
}: _Api___wordsOf__Span_): Array<_Node_Structure_> {
  return [...text.slice(from, to).matchAll(REGEXP_WORD)].map((match) => ({
    type: REGEXP_WORD__WHOLE.test(match[0]) ? "word" : match[0],
    from: indices_CodePoint[from + match.index] ?? 0,
    to: indices_CodePoint[from + match.index + match[0].length] ?? 0,
    children: []
  }))
}

const REGEXP_WORD = /[\p{L}\p{N}\p{M}_]+(?:['’][\p{L}\p{N}\p{M}_]+)*|\S/gu

const REGEXP_WORD__WHOLE = /^[\p{L}\p{N}\p{M}_]/u
