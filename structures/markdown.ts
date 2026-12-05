import { fromMarkdown } from "mdast-util-from-markdown"
import { gfm } from "micromark-extension-gfm"
import { gfmFromMarkdown } from "mdast-util-gfm"
import type { Nodes } from "mdast"
import type {
  _Module_Structure_,
  _Node_Structure_
} from "../source/core/documents/index.ts"
import { indicesOf__CodePoints } from "./CodePoints_Structures.ts"
import { wordsOf__Span } from "./Words_Structures.ts"

export {
  MODULE_STRUCTURE,
  isUnit__Markdown
}

// Markdown's structure, named doctor:markdown: its blocks as micromark
// finds them, GitHub's tables and task lists among them; a paragraph's
// sentences, as JavaScript's sentence segmenter finds them, in English,
// fixed, so every machine reads the same; a code block's lines; what wraps
// words inside a sentence or a heading, emphasis, a code span, a link, a
// node holding its marks and words; and the words of each, a run of letters and digits a word, every other mark on
// its own, a block's own marks too, a list item's, a quote's, a table's
// pipes, a fence's, so a change to one is seen. Markdown always parses,
// so it has no problems
const MODULE_STRUCTURE: _Module_Structure_ = {
  treeOf: (text) => nodeOf__Markdown({
    node: fromMarkdown(
      text,
      {
        extensions: [gfm()],
        mdastExtensions: [gfmFromMarkdown()]
      }
    ),
    text,
    indices_CodePoint: indicesOf__CodePoints(text)
  }),
  isUnit: isUnit__Markdown,
  isNamed: () => false,
  isTransparent: () => false,
  problemsOf: () => []
}

interface _Api___nodeOf__Markdown_ {
  node: Nodes
  text: string
  indices_CodePoint: Int32Array
}

// a node of Markdown's tree: a block that holds blocks, its children and
// the marks between them; a paragraph, its sentences; a code block, or
// HTML, its lines; any other, its words, what wraps them a node of its own
function nodeOf__Markdown({
  node,
  text,
  indices_CodePoint
}: _Api___nodeOf__Markdown_): _Node_Structure_ {
  const from = node.position?.start.offset ?? 0
  const to = node.position?.end.offset ?? text.length
  const children = TYPES_PARENT__MARKDOWN.has(node.type) && "children" in node
    ? childrenWith__Marks({
      children: node.children,
      from,
      to,
      text,
      indices_CodePoint
    })
    : node.type === "paragraph"
      ? sentencesOf__Span({
        from,
        to,
        inlines: node.children,
        text,
        indices_CodePoint
      })
      : node.type === "code" || node.type === "html"
        ? linesOf__Span({
          from,
          to,
          text,
          indices_CodePoint
        })
        : inlinesOf__Span({
          from,
          to,
          inlines: "children" in node ? node.children : [],
          text,
          indices_CodePoint
        })
  return {
    type: node.type,
    from: indices_CodePoint[from] ?? 0,
    to: indices_CodePoint[to] ?? 0,
    children
  }
}

// the blocks that hold blocks; any other's what's inside it read as text
const TYPES_PARENT__MARKDOWN = new Set([
  "root",
  "blockquote",
  "list",
  "listItem",
  "table",
  "tableRow",
  "footnoteDefinition"
])

interface _Api___childrenWith__Marks_ {
  children: Array<Nodes>
  from: number
  to: number
  text: string
  indices_CodePoint: Int32Array
}

// a block's children, and the words of what's between them, a list item's
// marker, a quote's, a table's pipes, each where it is, by the parser's
// own offsets
function childrenWith__Marks({
  children,
  from,
  to,
  text,
  indices_CodePoint
}: _Api___childrenWith__Marks_): Array<_Node_Structure_> {
  const nodes: Array<_Node_Structure_> = []
  let at = from
  for (const child of [
    ...[...children].sort((child_Each, child_Other) => (child_Each.position?.start.offset ?? 0) - (child_Other.position?.start.offset ?? 0)),
    null
  ]) {
    const end = child === null ? to : child.position?.start.offset ?? at
    if (at < end) {
      nodes.push(...wordsOf__Span({
        from: at,
        to: end,
        text,
        indices_CodePoint
      }))
    }
    if (child !== null) {
      nodes.push(nodeOf__Markdown({
        node: child,
        text,
        indices_CodePoint
      }))
      at = Math.max(
        at,
        child.position?.end.offset ?? at
      )
    }
  }
  return nodes
}

interface _Api___sentencesOf__Span_ {
  from: number
  to: number
  inlines: Array<Nodes>
  text: string
  indices_CodePoint: Int32Array
}

function sentencesOf__Span({
  from,
  to,
  inlines,
  text,
  indices_CodePoint
}: _Api___sentencesOf__Span_): Array<_Node_Structure_> {
  return [...SEGMENTER_SENTENCE.segment(text.slice(from, to))].flatMap((segment) => {
    const words = inlinesOf__Span({
      from: from + segment.index,
      to: from + segment.index + segment.segment.length,
      inlines,
      text,
      indices_CodePoint
    })
    const first = words[0]
    const last = words.at(-1)
    return first === undefined || last === undefined
      ? []
      : [
        {
          type: "sentence",
          from: first.from,
          to: last.to,
          children: words
        }
      ]
  })
}

interface _Api___inlinesOf__Span_ {
  from: number
  to: number
  inlines: Array<Nodes>
  text: string
  indices_CodePoint: Int32Array
}

// a span's words, and what wraps some of them wholly inside it, emphasis,
// strong, struck through, a code span, a link, a node of its own holding
// its marks and its words, and what wraps inside it, so **quick** made of
// quick is a wrap, a replacement whole, quick carried inside, where its
// marks had been words beside it, put in as edges round what's kept.
// Judged by the user on doctor's drawings, 2026-12-05: "the change box
// should be like the replacements change box for that case... not the edges
// only". What wraps across a sentence's end is its words, as it was
function inlinesOf__Span({
  from,
  to,
  inlines,
  text,
  indices_CodePoint
}: _Api___inlinesOf__Span_): Array<_Node_Structure_> {
  const nodes: Array<_Node_Structure_> = []
  let at = from
  const wrapping = inlines
    .filter((inline) => TYPES_INLINE__MARKDOWN.has(inline.type) && (inline.position?.start.offset ?? -1) >= from && (inline.position?.end.offset ?? Infinity) <= to)
    .toSorted((inline, inline_Other) => (inline.position?.start.offset ?? 0) - (inline_Other.position?.start.offset ?? 0))
  for (const inline of wrapping) {
    const start = inline.position?.start.offset ?? at
    const end = inline.position?.end.offset ?? at
    if (start < at) continue
    nodes.push(...wordsOf__Span({
      from: at,
      to: start,
      text,
      indices_CodePoint
    }))
    nodes.push({
      type: inline.type,
      from: indices_CodePoint[start] ?? 0,
      to: indices_CodePoint[end] ?? 0,
      children: inlinesOf__Span({
        from: start,
        to: end,
        inlines: "children" in inline ? inline.children : [],
        text,
        indices_CodePoint
      })
    })
    at = end
  }
  nodes.push(...wordsOf__Span({
    from: at,
    to,
    text,
    indices_CodePoint
  }))
  return nodes
}

// what wraps words inside a sentence or a heading
const TYPES_INLINE__MARKDOWN = new Set([
  "emphasis",
  "strong",
  "delete",
  "inlineCode",
  "link"
])

const SEGMENTER_SENTENCE = new Intl.Segmenter(
  "en",
  {
    granularity: "sentence"
  }
)

interface _Api___linesOf__Span_ {
  from: number
  to: number
  text: string
  indices_CodePoint: Int32Array
}

function linesOf__Span({
  from,
  to,
  text,
  indices_CodePoint
}: _Api___linesOf__Span_): Array<_Node_Structure_> {
  const lines: Array<_Node_Structure_> = []
  let start = from
  for (const line of text.slice(from, to).split("\n")) {
    const words = wordsOf__Span({
      from: start,
      to: start + line.length,
      text,
      indices_CodePoint
    })
    const first = words[0]
    const last = words.at(-1)
    if (first !== undefined && last !== undefined) {
      lines.push({
        type: "line",
        from: first.from,
        to: last.to,
        children: words
      })
    }
    start += line.length + 1
  }
  return lines
}

// what a reviewer decides at: a sentence, a heading, a list item, a table's
// row, a code block's line; and a block put in or taken out whole, a
// paragraph, a list, a quote, a table, a code block, as one
function isUnit__Markdown(type: string): boolean {
  return TYPES_UNIT__MARKDOWN.has(type)
}

const TYPES_UNIT__MARKDOWN = new Set([
  "sentence",
  "heading",
  "paragraph",
  "listItem",
  "list",
  "blockquote",
  "tableRow",
  "table",
  "code",
  "line",
  "html",
  "thematicBreak",
  "definition",
  "footnoteDefinition"
])
