import {
  Parser,
  Language,
  type Node
} from "web-tree-sitter"
import {
  type _Module_Structure_,
  type _Node_Structure_
} from "../core/documents/index.ts"

export {
  type _Api___structureOf__Grammar_,
  structureOf__Grammar,
  isUnit__JavaScript,
  PATH_GRAMMAR__JAVASCRIPT
}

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
    isUnit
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

function isUnit__JavaScript(type: string): boolean {
  return type.endsWith("_statement") || type.endsWith("_declaration") || TYPES_UNIT__JAVASCRIPT.has(type)
}

const TYPES_UNIT__JAVASCRIPT = new Set([
  "method_definition",
  "field_definition",
  "class_static_block",
  "switch_case",
  "switch_default",
  "pair",
  "comment"
])

const PATH_GRAMMAR__JAVASCRIPT = new URL("../../node_modules/tree-sitter-javascript/tree-sitter-javascript.wasm", import.meta.url).pathname
