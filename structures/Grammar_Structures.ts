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

export {
  type _Api___structureOf__Grammar_,
  structureOf__Grammar
}

// a kind of file's structure module from a tree-sitter grammar: its tree,
// each node's type, its children and where it is, in code points; what a
// unit is, as the module's own file says; and its problems, the grammar's
// error and missing nodes
interface _Api___structureOf__Grammar_ {
  path_Grammar: string
  isUnit: (type: string) => boolean
}

async function structureOf__Grammar({
  path_Grammar,
  isUnit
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
        indices_CodePoint: indicesOf__CodePoints(text)
      })
      tree.delete()
      return node
    },
    isUnit,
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
  indices_CodePoint: Int32Array
}

function nodeOf__Tree({
  node,
  indices_CodePoint
}: _Api___nodeOf__Tree_): _Node_Structure_ {
  return {
    type: node.type,
    from: indices_CodePoint[node.startIndex] ?? 0,
    to: indices_CodePoint[node.endIndex] ?? 0,
    children: node.children.flatMap((child) => child === null
      ? []
      : [
        nodeOf__Tree({
          node: child,
          indices_CodePoint
        })
      ])
  }
}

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

function indicesOf__CodePoints(text: string): Int32Array {
  const indices = new Int32Array(text.length + 1)
  let codePoint = 0
  for (let index = 0; index < text.length; index += 1) {
    indices[index] = codePoint
    const code = text.charCodeAt(index)
    if (code < 0xd800 || code > 0xdbff || index + 1 >= text.length) codePoint += 1
  }
  indices[text.length] = codePoint
  return indices
}
