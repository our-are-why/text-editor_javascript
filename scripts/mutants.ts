import { join } from "node:path"
import { tmpdir } from "node:os"
import {
  mkdtempSync,
  rmSync,
  symlinkSync,
  mkdirSync
} from "node:fs"
import {
  Parser,
  Language,
  type Node
} from "web-tree-sitter"

// how much the tests can be trusted to catch what's wrong: a source file
// changed a little at a time, each change a mutant, each run against the
// tests that should catch it, in a copy of the committed tree outside the
// repository, so nothing running from it, doctor's own program, its
// agent's wait, ever loads a mutant. A mutant the tests fail on, or that
// runs past its time, is killed; one they all pass survived, a blind spot,
// or a change that changes nothing, which only reading it can tell. The
// tree's checked as it is first, every test passing, and canaries, mutants
// that can't but break it, must be killed, or nothing it says is trusted.
// Not part of bun test: a campaign, run now and then, notes/CONFIDENCE.md.
//
// bun scripts/mutants.ts <file> [count] [seed] [test files…]
//   a sample of count of the file's mutants, drawn by seed, against the
//   tests given, or those of the matcher by default
// bun scripts/mutants.ts <file> only <id> [test files…]
//   one mutant, by its id, its tests' output shown
// bun scripts/mutants.ts <file> again <report> [runs] [test files…]
//   a report's survivors run again, each property drawing runs inputs, a
//   thousand by default, where the suite draws a few hundred: one killed
//   then is seen by a property, its budget in the suite too small; one
//   surviving still is seen by none

interface _Mutant_ {
  id: string
  line: number
  from: number
  to: number
  text: string
  replacement: string
}

interface _Result_Mutant_ {
  mutant: _Mutant_
  isKilled: boolean
  seconds: number
}

const dirRoot = join(
  import.meta.dir,
  ".."
)
const testsDefault = [
  "tests/Structure.test.ts",
  "tests/Planted.test.ts",
  "tests/Copy_Shell.test.ts",
  "tests/Agent.test.ts"
]
// a run of the tests takes seconds, so one past half a minute has hung or slowed
// ten times over, killed as surely as one that fails
const secondsMost = 30
// what a mutant's never made in, a type's syntax, and each operator's flip
const typesType = new Set([
  "type_annotation",
  "interface_declaration",
  "type_alias_declaration",
  "type_arguments",
  "type_parameters"
])

const operatorsFlipped = new Map([
  ["<", "<="],
  ["<=", "<"],
  [">", ">="],
  [">=", ">"],
  ["===", "!=="],
  ["!==", "==="],
  ["&&", "||"],
  ["||", "&&"],
  ["+", "-"],
  ["-", "+"]
])
const pathGiven = process.argv[2]
if (pathGiven === undefined) {
  console.log("bun scripts/mutants.ts <file> [count] [seed] [test files…], or <file> only <id> [test files…]")
  process.exit(1)
}
const pathFile: string = pathGiven
const isOnly = process.argv[3] === "only"
const isAgain = process.argv[3] === "again"
const idOnly = isOnly ? process.argv[4] ?? "" : ""
const pathReport_Again = isAgain ? process.argv[4] ?? "" : ""
const runsAgain = isAgain ? process.argv[5] ?? "1000" : ""
const count = isOnly || isAgain ? 1 : Number(process.argv[3] ?? "60")
const seed = isOnly || isAgain ? 0 : Number(process.argv[4] ?? "1")
const testsGiven = process.argv.slice(isAgain ? 6 : 5)
const tests = testsGiven.length > 0 ? testsGiven : testsDefault
if ((await Bun.$`git -C ${dirRoot} diff --quiet HEAD -- ${pathFile}`.nothrow()).exitCode !== 0) {
  console.log(`${pathFile} has changes not committed: mutants are drawn from the committed tree, so commit it first`)
  process.exit(1)
}
const textFile = await Bun.file(join(
  dirRoot,
  pathFile
)).text()
await Parser.init()
const mutants = mutantsOf({
  text: textFile,
  language: await Language.load(join(
    dirRoot,
    "node_modules",
    "tree-sitter-typescript",
    pathFile.endsWith(".tsx") ? "tree-sitter-tsx.wasm" : "tree-sitter-typescript.wasm"
  ))
})
const dirTree = treeCopied()
try {
  const baseline = await runOf({
    dirTree,
    text: textFile,
    isShown: false,
    runs: runsAgain
  })
  if (baseline.isKilled) {
    console.log(`the tree as it is fails its tests: nothing a mutant says can be trusted till it passes`)
    process.exit(1)
  }
  if (isOnly) {
    const mutant = mutants.find((mutant_Each) => mutant_Each.id === idOnly)
    if (mutant === undefined) {
      console.log(`there's no mutant ${idOnly} of ${pathFile}`)
      process.exit(1)
    }
    const result = await runOf({
      dirTree,
      text: textMutated(mutant),
      isShown: true,
      runs: ""
    })
    console.log(`${mutant.id}, line ${mutant.line}: ${JSON.stringify(mutant.text)} to ${JSON.stringify(mutant.replacement)}: ${result.isKilled ? "killed" : "survived"}`)
    process.exit(0)
  }
  if (isAgain) {
    const report_Again: {
      survived: Array<{
        id: string
      }>
    } = JSON.parse(await Bun.file(pathReport_Again).text())
    const survivors = report_Again.survived.flatMap((survivor) => mutants.filter((mutant) => mutant.id === survivor.id))
    let count_Killed = 0
    for (const [index, mutant] of survivors.entries()) {
      const run = await runOf({
        dirTree,
        text: textMutated(mutant),
        isShown: false,
        runs: runsAgain
      })
      if (run.isKilled) count_Killed += 1
      console.log(`${index + 1}/${survivors.length} ${run.isKilled ? "killed at depth " : "SURVIVED still  "} ${mutant.id} line ${mutant.line}: ${JSON.stringify(mutant.text.slice(0, 50))} to ${JSON.stringify(mutant.replacement.slice(0, 50))}`)
    }
    console.log(`\n${count_Killed} of ${survivors.length} survivors killed with ${runsAgain} runs a property; ${survivors.length - count_Killed} seen by none`)
    process.exit(0)
  }
  const canaries = mutants.filter((mutant) => mutant.id.startsWith("canary"))
  for (const canary of canaries) {
    const result = await runOf({
      dirTree,
      text: textMutated(canary),
      isShown: false,
      runs: ""
    })
    if (!result.isKilled) {
      console.log(`canary ${canary.id} survived: the tests don't run this file's code, or the runner's broken`)
      process.exit(1)
    }
  }
  const drawn = drawnOf({
    mutants: mutants.filter((mutant) => !mutant.id.startsWith("canary")),
    count,
    seed
  })
  const results: Array<_Result_Mutant_> = []
  for (const [index, mutant] of drawn.entries()) {
    const run = await runOf({
      dirTree,
      text: textMutated(mutant),
      isShown: false,
      runs: ""
    })
    results.push({
      mutant,
      isKilled: run.isKilled,
      seconds: run.seconds
    })
    console.log(`${index + 1}/${drawn.length} ${run.isKilled ? "killed  " : "SURVIVED"} ${mutant.id} line ${mutant.line}: ${JSON.stringify(mutant.text.slice(0, 50))} to ${JSON.stringify(mutant.replacement.slice(0, 50))}`)
  }
  const killed = results.filter((result) => result.isKilled).length
  const report = {
    file: pathFile,
    commit: (await Bun.$`git -C ${dirRoot} rev-parse --short HEAD`.text()).trim(),
    tests,
    seed,
    sites: mutants.length - canaries.length,
    drawn: results.length,
    killed,
    score: results.length === 0 ? 1 : Math.round(killed / results.length * 1000) / 10,
    seconds: Math.round(results.reduce((sum, result) => sum + result.seconds, 0)),
    survived: results.filter((result) => !result.isKilled).map((result) => ({
      id: result.mutant.id,
      line: result.mutant.line,
      text: result.mutant.text,
      replacement: result.mutant.replacement
    }))
  }
  const dirReport = join(
    dirRoot,
    ".coverage",
    "mutants"
  )
  mkdirSync(
    dirReport,
    {
      recursive: true
    }
  )
  const pathReport = join(
    dirReport,
    `${pathFile.split("/").join("_")}-${seed}.json`
  )
  await Bun.write(
    pathReport,
    `${JSON.stringify(
      report,
      null,
      1
    )}\n`
  )
  console.log(`\n${report.killed} of ${report.drawn} killed, ${report.score}%, of ${report.sites} sites, in ${report.seconds}s; the survivors in ${pathReport}`)
}
finally {
  rmSync(
    dirTree,
    {
      recursive: true,
      force: true
    }
  )
}

// where a mutant's made, and what's put there
interface _Site_Mutant_ {
  kind: string
  node: Node
  replacement: string
}

interface _Api___mutantsOf_ {
  text: string
  language: Language
}

// each change worth making to the file, found by its syntax, so never in a
// string, a comment or a type: comparisons and equalities flipped, && and ||
// swapped, + and - swapped, a number nudged, a boolean flipped, a ! dropped,
// an if's condition made false, a call standing as a statement taken out;
// and the canaries, the first function's body thrown out at its start. Each
// named by its kind, line and column, so it's the same mutant run to run
function mutantsOf({
  text,
  language
}: _Api___mutantsOf_): Array<_Mutant_> {
  const parser = new Parser()
  parser.setLanguage(language)
  const tree = parser.parse(text)
  if (tree === null) throw new Error("the file doesn't parse")
  const mutants: Array<_Mutant_> = []
  const add = ({
    kind,
    node,
    replacement
  }: _Site_Mutant_) => {
    mutants.push({
      id: `${kind}@${node.startPosition.row + 1}:${node.startPosition.column + 1}`,
      line: node.startPosition.row + 1,
      from: node.startIndex,
      to: node.endIndex,
      text: node.text,
      replacement
    })
  }
  const isInType = (node: Node) => {
    for (let ancestor = node.parent; ancestor !== null; ancestor = ancestor.parent) {
      if (typesType.has(ancestor.type)) return true
    }
    return false
  }
  const walk = (node: Node) => {
    if (isInType(node)) return
    if (node.type === "binary_expression") {
      const operator = node.childForFieldName("operator")
      const flipped = operator === null ? undefined : operatorsFlipped.get(operator.type)
      if (operator !== null && flipped !== undefined) {
        add({
          kind: "operator",
          node: operator,
          replacement: flipped
        })
      }
    }
    if (node.type === "number" && /^\d+$/.test(node.text)) {
      add({
        kind: "number",
        node,
        replacement: node.text === "1" ? "0" : String(Number(node.text) + 1)
      })
    }
    if (node.type === "true" || node.type === "false") {
      add({
        kind: "boolean",
        node,
        replacement: node.type === "true" ? "false" : "true"
      })
    }
    if (node.type === "unary_expression" && node.child(0)?.type === "!") {
      add({
        kind: "not",
        node,
        replacement: node.text.slice(1)
      })
    }
    if (node.type === "if_statement") {
      const condition = node.childForFieldName("condition")
      if (condition !== null) {
        add({
          kind: "if",
          node: condition,
          replacement: "(false)"
        })
      }
    }
    if (node.type === "expression_statement" && (node.child(0)?.type === "call_expression" || node.child(0)?.type === "await_expression")) {
      add({
        kind: "call",
        node,
        replacement: "void 0"
      })
    }
    for (const child of node.children) {
      if (child !== null) walk(child)
    }
  }
  walk(tree.rootNode)
  const body = tree.rootNode.descendantsOfType("function_declaration")[0]?.childForFieldName("body")
  if (body !== null && body !== undefined) {
    mutants.push({
      id: `canary@${body.startPosition.row + 1}:${body.startPosition.column + 1}`,
      line: body.startPosition.row + 1,
      from: body.startIndex,
      to: body.startIndex + 1,
      text: "{",
      replacement: "{ throw new Error(\"canary\");"
    })
  }
  tree.delete()
  return mutants
}

// the file with one mutant made
function textMutated(
  mutant: _Mutant_
): string {
  return `${textFile.slice(0, mutant.from)}${mutant.replacement}${textFile.slice(mutant.to)}`
}

interface _Api___drawnOf_ {
  mutants: Array<_Mutant_>
  count: number
  seed: number
}

// count of the mutants, drawn by seed, the same each time with the same
// seed, in the file's order
function drawnOf({
  mutants,
  count,
  seed
}: _Api___drawnOf_): Array<_Mutant_> {
  let state = seed >>> 0
  const random = () => {
    state = (state + 0x6D2B79F5) >>> 0
    let value = state
    value = Math.imul(value ^ (value >>> 15), value | 1)
    value ^= value + Math.imul(value ^ (value >>> 7), value | 61)
    return ((value ^ (value >>> 14)) >>> 0) / 4294967296
  }
  return mutants
    .map((mutant) => ({
      mutant,
      key: random()
    }))
    .toSorted((
      drawn,
      drawn_Other
    ) => drawn.key - drawn_Other.key)
    .slice(0, count)
    .map((drawn) => drawn.mutant)
    .toSorted((
      mutant,
      mutant_Other
    ) => mutant.from - mutant_Other.from)
}

// the committed tree copied outside the repository, the repository's own
// node_modules linked in
function treeCopied(): string {
  const dir = mkdtempSync(join(tmpdir(), "doctor-mutants-"))
  Bun.spawnSync(
    [
      "sh",
      "-c",
      `git -C "${dirRoot}" archive HEAD | tar -x -C "${dir}"`
    ]
  )
  symlinkSync(
    join(
      dirRoot,
      "node_modules"
    ),
    join(
      dir,
      "node_modules"
    )
  )
  return dir
}

// runs, each property's inputs, or none to draw the suite's own budget
interface _Api___runOf_ {
  dirTree: string
  text: string
  isShown: boolean
  runs: string
}

interface _Run_Mutant_ {
  isKilled: boolean
  seconds: number
}

// the tests run with the file as given, killed if they fail or run past
// their time
async function runOf({
  dirTree,
  text,
  isShown,
  runs
}: _Api___runOf_): Promise<_Run_Mutant_> {
  await Bun.write(
    join(
      dirTree,
      pathFile
    ),
    text
  )
  const started = performance.now()
  const subprocess = Bun.spawn(
    [
      "bun",
      "test",
      ...tests,
      ...runs === ""
        ? []
        : [
          "--timeout",
          "300000"
        ]
    ],
    {
      cwd: dirTree,
      stdout: isShown ? "inherit" : "ignore",
      stderr: isShown ? "inherit" : "ignore",
      timeout: (runs === "" ? secondsMost : secondsMost * 10) * 1000,
      env: runs === ""
        ? process.env
        : {
          ...process.env,
          FUZZ_RUNS: runs
        }
    }
  )
  const code = await subprocess.exited
  return {
    isKilled: code !== 0,
    seconds: (performance.now() - started) / 1000
  }
}
