import type { BunPlugin } from "bun"
import {
  join,
  relative
} from "node:path"
import {
  transformSync,
  type NodePath,
  type PluginObj
} from "@babel/core"
import * as types from "@babel/types"
import {
  dirProject,
  regexpSource
} from "./instrumentCoverage.ts"

export {
  pluginPaths,
  instrumentedOf__Path,
  type _Instrumented_Paths_,
  type _Decision_Static_
}

// doctor's source traced as it runs, for `bun run coverage`: each file under
// source/, and VS Code's adapter's under vscode/, as it's loaded, given calls
// to the tracer, tracePaths.ts, parsed by Babel's TypeScript parser and given
// back as TypeScript, its lines kept where they were, so Bun transpiles it as
// it would the file. Each function's body entered and left, left however it's
// left; each way each branch goes, an if's either way, an else where there's
// none, a ternary's, a switch's cases, a ?? taking its left or its right, a
// loop's body run; and each decision, an && or || of conditions, its
// conditions' values and its outcome, with nothing evaluated that wasn't, nor
// in another order. Each thing named by its file and where it starts in it,
// as it's written, so what Bun traces and what Chromium traces are said
// alike. In Bun through the tests' preload, preloadPaths.ts; in Chromium
// through the playground bundled with the same plugin, as servePlayground
// serves it tracing

const pathTracer = join(
  dirProject,
  "scripts",
  "tracePaths.ts"
)

const pluginPaths: BunPlugin = {
  name: "paths",
  setup(build) {
    build.onLoad(
      {
        filter: regexpSource
      },
      async ({
        path
      }) => ({
        contents: instrumentedOf__Path({
          path,
          text: await Bun.file(path).text()
        }).code,
        loader: path.endsWith(".tsx") ? "tsx" : "ts"
      })
    )
  }
}

interface _Api___instrumentedOf__Path_ {
  path: string
  text: string
}

// a file traced, and the decisions in it, for what its conditions' coverage
// is of: the tracer imported at its end, as an import's run before the
// module's body wherever it's written, so its lines stay where they were
function instrumentedOf__Path({
  path,
  text
}: _Api___instrumentedOf__Path_): _Instrumented_Paths_ {
  const file = relative(
    dirProject,
    path
  )
  const decisions: Array<_Decision_Static_> = []
  const output = transformSync(
    text,
    {
      filename: path,
      babelrc: false,
      configFile: false,
      sourceType: "module",
      parserOpts: {
        plugins: path.endsWith(".tsx")
          ? [
            "typescript",
            "jsx"
          ]
          : [
            "typescript"
          ]
      },
      generatorOpts: {
        retainLines: true
      },
      plugins: [
        pluginBabelOf({
          file,
          decisions
        })
      ]
    }
  )
  if (typeof output?.code !== "string") throw new Error(`${file} couldn't be traced`)
  return {
    code: `${output.code}\nimport ${JSON.stringify(pathTracer)}\n`,
    decisions
  }
}

interface _Instrumented_Paths_ {
  code: string
  decisions: Array<_Decision_Static_>
}

// a decision as it's written: where, and how many conditions it's made of
interface _Decision_Static_ {
  id: string
  leaves: number
}

interface _Api___pluginBabelOf_ {
  file: string
  decisions: Array<_Decision_Static_>
}

// what's done to each node, once: each node done is kept, as what's given back
// holds the nodes it was given, which Babel visits again
function pluginBabelOf({
  file,
  decisions
}: _Api___pluginBabelOf_): PluginObj {
  const nodes_Done = new WeakSet<types.Node>()
  const isToDo = (node: types.Node) => {
    if (node.loc === null || node.loc === undefined || nodes_Done.has(node)) return false
    nodes_Done.add(node)
    return true
  }
  const idOf = (node: types.Node) => `${file}:${node.loc?.start.line}:${node.loc?.start.column}`
  const fnOf = (path: NodePath) => {
    const path_Function = path.getFunctionParent()
    return path_Function === null
      ? `${file}:module`
      : idOf(path_Function.node)
  }
  const armOf = (path: NodePath, way: string) => types.expressionStatement(callOf__Tracer({
    method: "arm",
    properties: {
      fn: types.stringLiteral(fnOf(path)),
      id: types.stringLiteral(`${idOf(path.node)}:${way}`)
    }
  }))
  return {
    visitor: {
      Function(path) {
        const node = path.node
        if (!isToDo(node)) return
        if (types.isClassMethod(node) && node.kind === "constructor" && types.isClass(path.parentPath.parent) && path.parentPath.parent.superClass !== null && path.parentPath.parent.superClass !== undefined) return
        const body = types.isBlockStatement(node.body)
          ? node.body
          : types.blockStatement([
            types.returnStatement(node.body)
          ])
        if (types.isArrowFunctionExpression(node)) node.expression = false
        node.body = types.blockStatement(
          [
            types.variableDeclaration(
              "const",
              [
                types.variableDeclarator(
                  types.identifier("__paths_depth"),
                  callOf__Tracer({
                    method: "enter",
                    properties: {
                      fn: types.stringLiteral(idOf(node))
                    }
                  })
                )
              ]
            ),
            types.tryStatement(
              types.blockStatement(body.body),
              null,
              types.blockStatement([
                types.expressionStatement(callOf__Tracer({
                  method: "leave",
                  properties: {
                    depth: types.identifier("__paths_depth")
                  }
                }))
              ])
            )
          ],
          body.directives
        )
      },
      IfStatement(path) {
        const node = path.node
        if (!isToDo(node)) return
        node.consequent = armedOf__Statement({
          statement: node.consequent,
          arm: armOf(
            path,
            "T"
          )
        })
        node.alternate = armedOf__Statement({
          statement: node.alternate ?? types.blockStatement([]),
          arm: armOf(
            path,
            "F"
          )
        })
      },
      ConditionalExpression(path) {
        const node = path.node
        if (!isToDo(node)) return
        node.consequent = types.sequenceExpression([
          armOf(
            path,
            "T"
          ).expression,
          node.consequent
        ])
        node.alternate = types.sequenceExpression([
          armOf(
            path,
            "F"
          ).expression,
          node.alternate
        ])
      },
      SwitchStatement(path) {
        const node = path.node
        if (!isToDo(node)) return
        node.cases.forEach((case_Switch, index) => case_Switch.consequent.unshift(armOf(
          path,
          `${index}`
        )))
      },
      Loop(path) {
        const node = path.node
        if (!isToDo(node)) return
        node.body = armedOf__Statement({
          statement: node.body,
          arm: armOf(
            path,
            "L"
          )
        })
      },
      LogicalExpression(path) {
        const node = path.node
        if (!isToDo(node)) return
        if (node.operator === "??") {
          node.left = callOf__Tracer({
            method: "nullish",
            properties: {
              fn: types.stringLiteral(fnOf(path)),
              id: types.stringLiteral(idOf(node)),
              value: node.left
            }
          })
          return
        }
        const decision = idOf(node)
        const count_Leaves = {
          leaves: 0
        }
        const tree = conditionedOf__Tree({
          node,
          decision,
          count_Leaves,
          nodes_Done
        })
        decisions.push({
          id: decision,
          leaves: count_Leaves.leaves
        })
        path.replaceWith(callOf__Tracer({
          method: "decided",
          properties: {
            fn: types.stringLiteral(fnOf(path)),
            decision: types.stringLiteral(decision),
            value: types.sequenceExpression([
              callOf__Tracer({
                method: "open",
                properties: {
                  decision: types.stringLiteral(decision),
                  leaves: types.numericLiteral(count_Leaves.leaves)
                }
              }),
              tree
            ])
          }
        }))
      }
    }
  }
}

interface _Api___callOf__Tracer_ {
  method: string
  properties: Record<string, types.Expression>
}

// a call to the tracer on globalThis, given its options
function callOf__Tracer({
  method,
  properties
}: _Api___callOf__Tracer_): types.CallExpression {
  return types.callExpression(
    types.memberExpression(
      types.memberExpression(
        types.identifier("globalThis"),
        types.identifier("__paths__")
      ),
      types.identifier(method)
    ),
    [
      types.objectExpression(Object.entries(properties).map(([
        key,
        value
      ]) => types.objectProperty(
        types.identifier(key),
        value
      )))
    ]
  )
}

interface _Api___armedOf__Statement_ {
  statement: types.Statement
  arm: types.ExpressionStatement
}

// a statement that, run, says its arm first
function armedOf__Statement({
  statement,
  arm
}: _Api___armedOf__Statement_): types.BlockStatement {
  if (!types.isBlockStatement(statement)) {
    return types.blockStatement([
      arm,
      statement
    ])
  }
  statement.body.unshift(arm)
  return statement
}

interface _Api___conditionedOf__Tree_ {
  node: types.Expression
  decision: string
  count_Leaves: _Count_Leaves_
  nodes_Done: WeakSet<types.Node>
}

// how many conditions a decision's been found to have so far
interface _Count_Leaves_ {
  leaves: number
}

// a decision's conditions, its && and ||'s operands that aren't themselves
// && or ||, each said to the tracer as it's evaluated, numbered from the left
function conditionedOf__Tree({
  node,
  decision,
  count_Leaves,
  nodes_Done
}: _Api___conditionedOf__Tree_): types.Expression {
  if (types.isLogicalExpression(node) && node.operator !== "??") {
    nodes_Done.add(node)
    node.left = conditionedOf__Tree({
      node: node.left,
      decision,
      count_Leaves,
      nodes_Done
    })
    node.right = conditionedOf__Tree({
      node: node.right,
      decision,
      count_Leaves,
      nodes_Done
    })
    return node
  }
  const index = count_Leaves.leaves
  count_Leaves.leaves = index + 1
  return callOf__Tracer({
    method: "cond",
    properties: {
      decision: types.stringLiteral(decision),
      index: types.numericLiteral(index),
      value: node
    }
  })
}
