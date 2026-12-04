import {
  Parser,
  Language,
  type Node
} from "web-tree-sitter"
import {
  type _Module_Structure_,
  type _Node_Structure_,
  type _Problem_Structure_,
  readOf__Structure
} from "../core/documents/index.ts"
import {
  type _File_Copy_,
  type _Problem_Copy_,
  type _Reading_Copy_
} from "../core/shell/index.ts"

export {
  type _Api___structureOf__Grammar_,
  structureOf__Grammar,
  isUnit__JavaScript,
  PATH_GRAMMAR__JAVASCRIPT,
  structuresOf__Program,
  type _Structures_Program_,
  type _Api___problemsOf__Copy_,
  problemsOf__Copy,
  type _Api___readingsOf__Copy_,
  readingsOf__Copy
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

interface _Structures_Program_ {
  [extension: string]: _Module_Structure_
}

async function structuresOf__Program(): Promise<_Structures_Program_> {
  const javascript = await structureOf__Grammar({
    path_Grammar: PATH_GRAMMAR__JAVASCRIPT,
    isUnit: isUnit__JavaScript
  })
  const typescript = await structureOf__Grammar({
    path_Grammar: new URL("../../node_modules/tree-sitter-typescript/tree-sitter-typescript.wasm", import.meta.url).pathname,
    isUnit: isUnit__TypeScript
  })
  const tsx = await structureOf__Grammar({
    path_Grammar: new URL("../../node_modules/tree-sitter-typescript/tree-sitter-tsx.wasm", import.meta.url).pathname,
    isUnit: isUnit__TypeScript
  })
  const json = await structureOf__Grammar({
    path_Grammar: new URL("../../node_modules/tree-sitter-json/tree-sitter-json.wasm", import.meta.url).pathname,
    isUnit: isUnit__Json
  })
  return {
    js: javascript,
    mjs: javascript,
    cjs: javascript,
    jsx: javascript,
    ts: typescript,
    mts: typescript,
    cts: typescript,
    tsx,
    json
  }
}

function isUnit__TypeScript(type: string): boolean {
  return isUnit__JavaScript(type) || TYPES_UNIT__TYPESCRIPT.has(type)
}

const TYPES_UNIT__TYPESCRIPT = new Set([
  "public_field_definition",
  "property_signature",
  "method_signature",
  "abstract_method_signature",
  "index_signature",
  "call_signature",
  "construct_signature",
  "enum_assignment"
])

function isUnit__Json(type: string): boolean {
  return type === "pair" || type === "comment"
}

interface _Api___problemsOf__Copy_ {
  files: Array<_File_Copy_>
  structures: _Structures_Program_
}

function problemsOf__Copy({
  files,
  structures
}: _Api___problemsOf__Copy_): Array<_Problem_Copy_> {
  return files.flatMap((file) => {
    if (file.effect.kind === "REMOVE") return []
    const path = file.effect.kind === "RENAME" ? file.effect.path_To : file.given.path
    const module_Structure = structures[path.slice(path.lastIndexOf(".") + 1)]
    if (module_Structure === undefined) return []
    const lines = file.text_Copy.lines.map((line) => `${line}`)
    const text = lines.join("\n")
    const starts: Array<number> = []
    let start = 0
    for (const line of lines) {
      starts.push(start)
      start += [...line].length + 1
    }
    return module_Structure.problemsOf(text).map((problem) => {
      let line = 0
      while (line + 1 < starts.length && (starts[line + 1] ?? 0) <= problem.from) line += 1
      return {
        path,
        line: line + 1,
        label: problem.label
      }
    })
  })
}

interface _Api___readingsOf__Copy_ {
  files: Array<_File_Copy_>
  structures: _Structures_Program_
}

function readingsOf__Copy({
  files,
  structures
}: _Api___readingsOf__Copy_): Array<_Reading_Copy_> {
  return files.flatMap((file) => {
    if (file.effect.kind !== "CHANGE" && file.effect.kind !== "RENAME") return []
    const path = file.effect.kind === "RENAME" ? file.effect.path_To : file.given.path
    const module_Structure = structures[path.slice(path.lastIndexOf(".") + 1)]
    if (module_Structure === undefined) return []
    const text_Before = file.given.text.lines.map((line) => `${line}`).join("\n")
    const text_After = file.text_Copy.lines.map((line) => `${line}`).join("\n")
    if (module_Structure.problemsOf(text_Before).length > 0 || module_Structure.problemsOf(text_After).length > 0) return []
    return [
      {
        path: file.given.path,
        reading: readOf__Structure({
          module_Structure,
          text_Before,
          text_After
        })
      }
    ]
  })
}
