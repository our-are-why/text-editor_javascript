import {
  Parser,
  Language,
  type Node
} from "web-tree-sitter"
import type {
  _Module_Structure_,
  _Node_Structure_,
  _Problem_Structure_
} from "../source/core/documents/index.ts"
import { indicesOf__CodePoints } from "./CodePoints_Structures.ts"
import { wordsOf__Span } from "./Words_Structures.ts"

export {
  type _Api___structureOf__Grammar_,
  structureOf__Grammar
}

// a kind of file's structure module from a tree-sitter grammar: its tree,
// each node's type, its children and where it is, in code points, what's
// prose, a comment, its words, as Markdown's are; what a unit is, as the
// module's own file says; and its problems, the grammar's error and
// missing nodes
interface _Api___structureOf__Grammar_ {
  path_Grammar: string
  isUnit: (type: string) => boolean
  isNamed: (type: string) => boolean
  isTransparent: (type: string) => boolean
  isProse: (type: string) => boolean
  isChain: (type: string) => boolean
}

async function structureOf__Grammar({
  path_Grammar,
  isUnit,
  isNamed,
  isTransparent,
  isProse,
  isChain
}: _Api___structureOf__Grammar_): Promise<_Module_Structure_> {
  await PROMISE__PARSER
  const parser = new Parser()
  parser.setLanguage(await Language.load(path_Grammar))
  return {
    treeOf: (text) => {
      const tree = parser.parse(text)
      if (tree === null) throw new Error("the grammar gave no tree")
      const node = nodeOf__Tree({
        node: tree.rootNode,
        text,
        indices_CodePoint: indicesOf__CodePoints(text),
        isProse,
        isChain
      })
      tree.delete()
      return node
    },
    isUnit,
    isNamed,
    isTransparent,
    problemsOf: (text) => {
      const tree = parser.parse(text)
      if (tree === null) throw new Error("the grammar gave no tree")
      const problems = problemsOf__Tree({
        node: tree.rootNode,
        indices_CodePoint: indicesOf__CodePoints(text)
      })
      tree.delete()
      return problems
    }
  }
}

const PROMISE__PARSER = Parser.init()

interface _Api___nodeOf__Tree_ {
  node: Node
  text: string
  indices_CodePoint: Int32Array
  isProse: (type: string) => boolean
  isChain: (type: string) => boolean
}

// a node of the grammar's tree; prose, a comment, the grammar's one leaf,
// its words, so a comment edited is read by its words, where its whole
// text, one leaf, had shared nothing with itself edited, read as taken out
// and another put in; but prose that's a token, unspaced and marked within,
// a version in quotes, a path, is whole, where 1.0.0 made 1.1.0 had been
// read by its digits and dots, .0 taken out and 1. put in; a word alone
// still a word, so careful made more careful is more put in
function nodeOf__Tree({
  node,
  text,
  indices_CodePoint,
  isProse,
  isChain
}: _Api___nodeOf__Tree_): _Node_Structure_ {
  const children = node.childCount === 0 && isProse(node.type) && !isToken__Prose(text.slice(node.startIndex, node.endIndex))
      ? wordsOf__Span({
        from: node.startIndex,
        to: node.endIndex,
        text,
        indices_CodePoint
      })
      : node.children.flatMap((child) => child === null
        ? []
        : [
          nodeOf__Tree({
            node: child,
            text,
            indices_CodePoint,
            isProse,
            isChain
          })
        ])
  return {
    type: node.type,
    from: indices_CodePoint[node.startIndex] ?? 0,
    to: indices_CodePoint[node.endIndex] ?? 0,
    children: chainedOf__Children({
      type: node.type,
      children,
      isChain
    })
  }
}

interface _Api___chainedOf__Children_ {
  type: string
  children: Array<_Node_Structure_>
  isChain: (type: string) => boolean
}

// a chain of one operator, its terms siblings: a && b && c, parsed as
// (a && b) && c, its first term's own terms taken up into it where the
// operator's the same, so terms kept stay where they were when the rest are
// grouped round a new clause, where the term kept had read as part of what
// was regrouped: judged by the user on doctor's drawings, 2026-12-05,
// "actually just a replacement/wrap for (((parent.kind ... parent))"
function chainedOf__Children({
  type,
  children,
  isChain
}: _Api___chainedOf__Children_): Array<_Node_Structure_> {
  const [
    first,
    operator
  ] = children
  if (!isChain(type) || first === undefined || operator === undefined || first.type !== type || first.children[1]?.type !== operator.type) return children
  return [
    ...first.children,
    ...children.slice(1)
  ]
}

// prose with no space in it and a mark inside, one token
function isToken__Prose(text: string): boolean {
  return !REGEXP_SPACE.test(text) && REGEXP_MARK.test(text)
}

const REGEXP_SPACE = /\s/u

const REGEXP_MARK = /[^\p{L}\p{N}\p{M}_'’]/u

interface _Api___problemsOf__Tree_ {
  node: Node
  indices_CodePoint: Int32Array
}

function problemsOf__Tree({
  node,
  indices_CodePoint
}: _Api___problemsOf__Tree_): Array<_Problem_Structure_> {
  if (!node.hasError) return []
  if (node.isMissing) {
    return [
      {
        from: indices_CodePoint[node.startIndex] ?? 0,
        to: indices_CodePoint[node.endIndex] ?? 0,
        label: `missing ${node.isNamed ? node.type : `"${node.type}"`}`
      }
    ]
  }
  if (node.isError) {
    return [
      {
        from: indices_CodePoint[node.startIndex] ?? 0,
        to: indices_CodePoint[node.endIndex] ?? 0,
        label: `doesn't parse: ${JSON.stringify(node.text.length > 40 ? `${node.text.slice(0, 40)}…` : node.text)}`
      }
    ]
  }
  return node.children.flatMap((child) => child === null
    ? []
    : problemsOf__Tree({
      node: child,
      indices_CodePoint
    }))
}
