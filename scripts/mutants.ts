import { join } from "node:path"
import { tmpdir } from "node:os"
import {
  mkdtempSync,
  rmSync,
  symlinkSync,
  mkdirSync,
  existsSync,
  readFileSync,
  writeFileSync,
  appendFileSync
} from "node:fs"
import {
  Parser,
  Language,
  type Node
} from "web-tree-sitter"
import {
  costUnit,
  costMove
} from "../tests/cost.ts"

// how much the tests can be trusted to catch what's wrong: a source file
// changed a little at a time, each change a mutant, each run against the
// tests that should catch it, in a copy of the committed tree outside the
// repository, so nothing running from it, doctor's own program, its
// agent's wait, ever loads a mutant. A mutant the tests fail on, or that
// runs past its time, is killed; one they all pass survived, a blind spot,
// or a change that changes nothing, which only reading it can tell. The
// tree's checked as it is first, every test passing, and canaries, mutants
// that can't but break it, must be killed, or nothing it says is trusted;
// and a control, a mutant that changes nothing, must survive, before the
// mutants and after them, or no kill is: a runner counting the harmless as
// caught, or what earlier runs left in the copy failing later ones. Each
// kill says how it was had: the tests that failed, by name, or that it ran
// past its time, or that it failed with no test named, its file not
// loading; a kill no test names is read, as a survivor is.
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
// bun scripts/mutants.ts <file> effect <report> [commits]
//   what each of a report's survivors does to doctor's readings of real
//   changes, the last commits' changes to this repository, sixty by
//   default: none changed, a mutant that changes nothing there, or a
//   mechanism doing no work another doesn't; some changed, a blind spot,
//   the first shown, to be made a test
// bun scripts/mutants.ts <file> show <id>[,<id>…] [commits]
//   each survivor's effect shown: the smallest three of the real changes it
//   reads otherwise, each reading's units and changes that the other
//   hasn't, - the file as it is, + the mutant, to judge which is right
//
// A long run keeps each mutant's result as it's had, in .coverage/mutants/,
// so one stopped, by the memory guard or a restart, takes up where it left
// off when it's run again the same way, on the same commit, with the same
// tests. A run of the tests killed from outside isn't counted: the run stops.
//
// MUTANTS_SINCE=<commit> draws a sample only from the lines changed since
// that commit, all of them if the file's new since: a branch's own pass,
// its lines and not what it came with.
//
// A sample's mutant is run only against the test files that run its line,
// each test file's lines found first by Bun's coverage, run alone in the
// copy; the suite's deterministic, so one that never runs the line runs
// the same with the mutant in, and can't kill it. One no test file reaches
// survives unrun, said so. The canary and the control run against them all.
// A run never stops at its first failure, though a kill's any: how many
// tests a mutant fails is how broadly it's caught, one caught by only one
// the suite's thin there, which stopping at the first would hide.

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
  run: _Run_Mutant_
}

// what's read of a report: its survivors, by id
interface _Report_Survivors_ {
  commit: string
  survived: Array<_Survivor_Report_>
}

interface _Survivor_Report_ {
  id: string
}

const dirRoot = join(
  import.meta.dir,
  ".."
)
const dirReport = join(
  dirRoot,
  ".coverage",
  "mutants"
)
const testsDefault = [
  "tests/Structure.test.ts",
  "tests/Planted.test.ts",
  "tests/Copy_Shell.test.ts",
  "tests/Agent.test.ts"
]
// a run of the matcher's tests takes seconds, so one past half a minute has
// hung or slowed ten times over, killed as surely as one that fails; past
// ten times the tree's own run, for tests that take longer, as a file's
// whose tests take fifteen seconds, where a mutant only slower had been
// counted killed
const secondsMost = 30
// what a run of the tests says: its colours, a test failed, an error
const regexpColour = /\x1b\[[0-9;]*m/g
const regexpFail = /^\(fail\) (.*?)(?: \[[\d.]+m?s\])?$/
const regexpError = /^(?:error:|# Unhandled error)/
// a file Bun's coverage reports on, its path
const regexpSourceFile = /^SF:(.*)$/m
// a line Bun's coverage says was run, its number
const regexpLineHit = /^DA:(\d+),[1-9]\d*$/gm
// a hunk of git's diff, the lines it holds now, from and how many
const regexpHunk = /^@@ -\S+ \+(\d+)(?:,(\d+))? @@/gm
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
// what the copy runs to read the real changes, by the copy's own doctor and
// modules: each one's hash of its reading, its changes cut by it, and its
// changes by lines, as a file read by no module's are; and the reading's
// cost, tests/cost.ts, its characters taken out or put in, then that with
// its units and moves weighed in, so where neither reading of a survivor's
// is plainly right, which explains the change the more cheaply is measured,
// never judged by eye
const textDigest = `import { readOf__Structure, changesOf__Reading, changesOf__Units, unitsOf__Lines, parseTexts_Line } from "./source/core/documents/index.ts"
import { costOf__Reading } from "./tests/cost.ts"
import { MODULE_STRUCTURE as ts } from "./structures/typescript.ts"
import { MODULE_STRUCTURE as tsx } from "./structures/tsx.ts"
import { MODULE_STRUCTURE as md } from "./structures/markdown.ts"
import { MODULE_STRUCTURE as json } from "./structures/json.ts"
const modules = { ts, tsx, md, json }
const texts = JSON.parse(await Bun.file("effect-texts.json").text())
const lines = []
for (const text of texts) {
  const reading = readOf__Structure({ module_Structure: modules[text.extension], text_Before: text.before, text_After: text.after })
  const model_Before = { lines: parseTexts_Line(text.before), marks: [] }
  const model_After = { lines: parseTexts_Line(text.after), marks: [] }
  const changes = changesOf__Reading({ text_Before: model_Before, text_After: model_After, reading })
  const changes_Lines = changesOf__Units({ text_Before: model_Before, text_After: model_After, units: unitsOf__Lines({ lines_Before: text.before.split("\\n"), lines_After: text.after.split("\\n") }) })
  const cost = costOf__Reading({ reading, text_Before: text.before, text_After: text.after })
  lines.push(\`\${text.key.split(" ").join("_")} \${Bun.hash(JSON.stringify([reading.units, changes, changes_Lines])).toString(16)} \${cost.chars} \${cost.cost}\`)
}
console.log(lines.join("\\n\\u0000\\n"))
`
// what the copy runs to show its readings of the texts given: each unit,
// its kind and type, its parts' sides, roles and texts; each change cut, its
// lines either side
const textShown = `import { readOf__Structure, changesOf__Reading, parseTexts_Line } from "./source/core/documents/index.ts"
import { MODULE_STRUCTURE as ts } from "./structures/typescript.ts"
import { MODULE_STRUCTURE as tsx } from "./structures/tsx.ts"
import { MODULE_STRUCTURE as md } from "./structures/markdown.ts"
import { MODULE_STRUCTURE as json } from "./structures/json.ts"
const modules = { ts, tsx, md, json }
const texts = JSON.parse(await Bun.file("effect-texts.json").text())
const entries = []
for (const text of texts) {
  const reading = readOf__Structure({ module_Structure: modules[text.extension], text_Before: text.before, text_After: text.after })
  const codePoints = { BEFORE: Array.from(text.before), AFTER: Array.from(text.after) }
  const lines = reading.units.map((unit) => \`unit \${unit.kind} \${unit.type}\${unit.isMoved ? " moved" : ""}: \${unit.parts.map((part) => \`\${part.side === "BEFORE" ? "b" : "a"}.\${part.role} \${JSON.stringify(codePoints[part.side].slice(part.from, part.to).join("")).slice(0, 70)}\`).join(", ")}\`)
  const changes = changesOf__Reading({ text_Before: { lines: parseTexts_Line(text.before), marks: [] }, text_After: { lines: parseTexts_Line(text.after), marks: [] }, reading })
  if (changes.kind === "READ") for (const change of changes.changes) lines.push(\`change lines \${change.unit.before.first + 1}-\${change.unit.before.last + 1} to \${change.unit.after.first + 1}-\${change.unit.after.last + 1} \${JSON.stringify(change.unit.reading).slice(0, 80)}\`)
  else lines.push("changes UNREAD")
  entries.push(\`\${text.key.split(" ").join("_")} \${lines.join("\\n")}\`)
}
console.log(entries.join("\\n\\u0000\\n"))
`
const pathGiven = process.argv[2]
if (pathGiven === undefined) {
  console.log("bun scripts/mutants.ts <file> [count] [seed] [test files…], or <file> only <id> [test files…]")
  process.exit(1)
}
const pathFile: string = pathGiven
const isOnly = process.argv[3] === "only"
const isAgain = process.argv[3] === "again"
const isEffect = process.argv[3] === "effect"
const pathReport_Effect = isEffect ? process.argv[4] ?? "" : ""
const commitsEffect = isEffect ? Number(process.argv[5] ?? "60") : 0
const isShow = process.argv[3] === "show"
const idsShow = isShow ? (process.argv[4] ?? "").split(",") : []
const commitsShow = isShow ? Number(process.argv[5] ?? "60") : 0
const idOnly = isOnly ? process.argv[4] ?? "" : ""
const pathReport_Again = isAgain ? process.argv[4] ?? "" : ""
const runsAgain = isAgain ? process.argv[5] ?? "1000" : ""
const count = isOnly || isAgain ? 1 : Number(process.argv[3] ?? "60")
const seed = isOnly || isAgain ? 0 : Number(process.argv[4] ?? "1")
const testsGiven = process.argv.slice(isAgain || isEffect || isShow ? 6 : 5)
const tests = testsGiven.length > 0 ? testsGiven : testsDefault
const since = process.env["MUTANTS_SINCE"] ?? ""
if ((await Bun.$`git -C ${dirRoot} diff --quiet HEAD -- ${pathFile}`.nothrow()).exitCode !== 0) {
  console.log(`${pathFile} has changes not committed: mutants are drawn from the committed tree, so commit it first`)
  process.exit(1)
}
const textFile = await Bun.file(join(
  dirRoot,
  pathFile
)).text()
const commitHead = (await Bun.$`git -C ${dirRoot} rev-parse --short HEAD`.text()).trim()
const hashTests = await hashOf__Tests()
const hashScript = Bun.hash(await Bun.file(import.meta.path).text()).toString(16)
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
const linesSince = await linesSinceOf(since)
const dirTree = treeCopied()
// the copy taken away, then the program left, as leaving from inside the
// try below would pass its finally by, the copy left behind
const exited: (code: number) => never = (code) => {
  rmSync(
    dirTree,
    {
      recursive: true,
      force: true
    }
  )
  process.exit(code)
}
try {
  const baseline = await runOf({
    dirTree,
    text: textFile,
    isShown: false,
    runs: runsAgain,
    seconds_Most: (runsAgain === "" ? secondsMost : secondsMost * 10) * 10,
    tests_Run: tests
  })
  if (isKilled__Run(baseline)) {
    console.log(`the tree as it is fails its tests: nothing a mutant says can be trusted till it passes`)
    exited(1)
  }
  const seconds_Run = Math.max(
    runsAgain === "" ? secondsMost : secondsMost * 10,
    Math.ceil(baseline.seconds * 10)
  )
  if (isOnly) {
    const mutant = mutants.find((mutant_Each) => mutant_Each.id === idOnly)
    if (mutant === undefined) {
      console.log(`there's no mutant ${idOnly} of ${pathFile}`)
      exited(1)
    }
    const result = await runOf({
      dirTree,
      text: textMutated(mutant),
      isShown: true,
      runs: "",
      seconds_Most: seconds_Run,
      tests_Run: tests
    })
    console.log(`${mutant.id}, line ${mutant.line}: ${JSON.stringify(mutant.text)} to ${JSON.stringify(mutant.replacement)}: ${labelOf__Run(result)}${result.said.map((said) => `\n  ${said}`).join("")}`)
    exited(0)
  }
  if (isShow) {
    await shownOf({
      dirTree,
      ids: idsShow,
      commits: commitsShow
    })
    exited(0)
  }
  if (isEffect) {
    await effectsOf({
      dirTree,
      pathReport: pathReport_Effect,
      commits: commitsEffect
    })
    exited(0)
  }
  if (isAgain) {
    const textReport_Again = await Bun.file(pathReport_Again).text()
    const report_Again: _Report_Survivors_ = JSON.parse(textReport_Again)
    await checked__Report(report_Again)
    const survivors = report_Again.survived.flatMap((survivor) => mutants.filter((mutant) => mutant.id === survivor.id))
    const progress_Again = progressOf<_Run_Mutant_>({
      name: `again-${runsAgain}`,
      key: JSON.stringify({
        mode: "again",
        commit: commitHead,
        report: Bun.hash(textReport_Again).toString(16),
        runs: runsAgain,
        tests,
        hashTests,
        hashScript
      })
    })
    await checked__Controls({
      dirTree,
      runs: runsAgain,
      seconds_Most: seconds_Run,
      when: "before the survivors"
    })
    let count_Killed = 0
    const runs_Again: Array<_Run_Mutant_> = []
    for (const [index, mutant] of survivors.entries()) {
      const run = await resultOf__Progress({
        progress: progress_Again,
        id: mutant.id,
        made: () => runOf({
          dirTree,
          text: textMutated(mutant),
          isShown: false,
          runs: runsAgain,
          seconds_Most: seconds_Run,
          tests_Run: tests
        })
      })
      runs_Again.push(run)
      if (isKilled__Run(run)) count_Killed += 1
      console.log(`${index + 1}/${survivors.length} ${isKilled__Run(run) ? "killed at depth " : "SURVIVED still  "} ${mutant.id} line ${mutant.line}: ${JSON.stringify(mutant.text.slice(0, 50))} to ${JSON.stringify(mutant.replacement.slice(0, 50))}${saidOf__Run(run)}`)
    }
    await checked__Controls({
      dirTree,
      runs: runsAgain,
      seconds_Most: seconds_Run,
      when: "after the survivors"
    })
    console.log(`\n${count_Killed} of ${survivors.length} survivors killed with ${runsAgain} runs a property, ${countsOf__Outcomes(runs_Again)}; ${survivors.length - count_Killed} seen by none`)
    exited(0)
  }
  await checked__Controls({
    dirTree,
    runs: "",
    seconds_Most: seconds_Run,
    when: "before the mutants"
  })
  const drawn = drawnOf({
    mutants: mutants.filter((mutant) => !isCheck__Mutant(mutant) && isSince__Mutant(mutant)),
    count,
    seed
  })
  const progress_Sample = progressOf<_Run_Mutant_>({
    name: String(seed),
    key: JSON.stringify({
      mode: "sample",
      commit: commitHead,
      since,
      seed,
      count,
      tests,
      hashTests,
      hashScript
    })
  })
  const lines_Tests = await linesOf__Tests(dirTree)
  const results: Array<_Result_Mutant_> = []
  for (const [index, mutant] of drawn.entries()) {
    const reached = lines_Tests.filter((each) => each.lines.has(mutant.line))
    const run = await resultOf__Progress({
      progress: progress_Sample,
      id: mutant.id,
      made: () => reached.length === 0
        ? Promise.resolve<_Run_Mutant_>({
          outcome: "UNREACHED",
          said: [],
          seconds: 0
        })
        : runOf({
          dirTree,
          text: textMutated(mutant),
          isShown: false,
          runs: "",
          seconds_Most: Math.max(
            secondsMost,
            Math.ceil(reached.reduce((sum, each) => sum + each.seconds, 0) * 10)
          ),
          tests_Run: reached.map((each) => each.test)
        })
    })
    results.push({
      mutant,
      run
    })
    console.log(`${index + 1}/${drawn.length} ${isKilled__Run(run) ? "killed  " : "SURVIVED"} ${mutant.id} line ${mutant.line}: ${JSON.stringify(mutant.text.slice(0, 50))} to ${JSON.stringify(mutant.replacement.slice(0, 50))}${saidOf__Run(run)}`)
  }
  await checked__Controls({
    dirTree,
    runs: "",
    seconds_Most: seconds_Run,
    when: "after the mutants"
  })
  const kills = results.filter((result) => isKilled__Run(result.run))
  const report = {
    file: pathFile,
    commit: commitHead,
    tests,
    seed,
    since,
    sites: mutants.filter((mutant) => !isCheck__Mutant(mutant) && isSince__Mutant(mutant)).length,
    drawn: results.length,
    killed: kills.length,
    score: results.length === 0 ? 100 : Math.round(kills.length / results.length * 1000) / 10,
    killedHow: countsOf__Outcomes(results.map((result) => result.run)),
    seconds: Math.round(results.reduce((sum, result) => sum + result.run.seconds, 0)),
    survived: results.filter((result) => !isKilled__Run(result.run)).map((result) => ({
      id: result.mutant.id,
      line: result.mutant.line,
      text: result.mutant.text,
      replacement: result.mutant.replacement,
      isReached: result.run.outcome !== "UNREACHED"
    })),
    // kills no test names, to be read as a survivor is: one past its time
    // run again alone, as the machine may have been slow; one that failed
    // with none named, its error read
    killed_Unnamed: kills.filter((result) => result.run.outcome !== "FAILED").map((result) => ({
      id: result.mutant.id,
      line: result.mutant.line,
      text: result.mutant.text,
      replacement: result.mutant.replacement,
      outcome: result.run.outcome,
      said: result.run.said
    })),
    killed_Named: kills.filter((result) => result.run.outcome === "FAILED").map((result) => ({
      id: result.mutant.id,
      tests: result.run.said.length,
      first: result.run.said[0]
    }))
  }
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
  console.log(`\n${report.killed} of ${report.drawn} killed, ${report.score}%, ${countsOf__Outcomes(results.map((result) => result.run))}, of ${report.sites} sites, in ${report.seconds}s; the survivors, and the kills no test names, in ${pathReport}`)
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

interface _Api___effectsOf_ {
  dirTree: string
  pathReport: string
  commits: number
}

// each survivor's effect on the readings of real changes: the last commits'
// changes to files doctor reads by syntax, their texts read from git once,
// into the copy, each read by the copy's own doctor, the file as it is and
// then with each survivor made, a reading told apart by its hash
async function effectsOf({
  dirTree,
  pathReport,
  commits
}: _Api___effectsOf_): Promise<void> {
  const textReport_Effect = await Bun.file(pathReport).text()
  const report_Effect: _Report_Survivors_ = JSON.parse(textReport_Effect)
  await checked__Report(report_Effect)
  const progress_Effect = progressOf<Array<_Changed_Effect_>>({
    name: `effect-${commits}`,
    key: JSON.stringify({
      mode: "effect",
      commit: commitHead,
      report: Bun.hash(textReport_Effect).toString(16),
      commits,
      hashScript
    })
  })
  const texts = await textsOf__Commits(commits)
  await Bun.write(
    join(
      dirTree,
      "effect-texts.json"
    ),
    JSON.stringify(texts)
  )
  const digestOf = (text: string) => digestOf__Tree({
    dirTree,
    text,
    script: textDigest
  })
  const baseline = await digestOf(textFile)
  if (baseline === null) throw new Error("the file as it is couldn't read the changes")
  console.log(`${baseline.size} real changes read, from the last ${commits} commits`)
  const survivors = report_Effect.survived.flatMap((survivor) => mutants.filter((mutant) => mutant.id === survivor.id))
  const ids_Missing = report_Effect.survived.filter((survivor) => !mutants.some((mutant) => mutant.id === survivor.id)).map((survivor) => survivor.id)
  if (ids_Missing.length > 0) console.log(`no such mutant of ${pathFile}, passed over: ${ids_Missing.join(", ")}`)
  let count_None = 0
  for (const [index, mutant] of survivors.entries()) {
    const changed = await resultOf__Progress({
      progress: progress_Effect,
      id: mutant.id,
      made: async () => {
        const digest = await digestOf(textMutated(mutant))
        if (digest === null) {
          return [
            {
              key: "(it threw or hung)",
              chars: 0,
              chars_Mutant: 0,
              cost: 0,
              cost_Mutant: 0
            }
          ]
        }
        return [...baseline].flatMap(([
          key,
          said
        ]) => {
          const said_Mutant = digest.get(key) ?? ""
          const [
            hash,
            chars,
            cost
          ] = said.split(" ")
          const [
            hash_Mutant,
            chars_Mutant,
            cost_Mutant
          ] = said_Mutant.split(" ")
          return hash_Mutant === hash
            ? []
            : [
              {
                key,
                chars: Number(chars),
                chars_Mutant: Number(chars_Mutant),
                cost: Number(cost),
                cost_Mutant: Number(cost_Mutant)
              }
            ]
        })
      }
    })
    if (changed.length === 0) count_None += 1
    console.log(`${index + 1}/${survivors.length} ${changed.length === 0 ? "no effect     " : `${String(changed.length).padStart(4)} changed`} ${mutant.id} line ${mutant.line}: ${JSON.stringify(mutant.text.slice(0, 40))} to ${JSON.stringify(mutant.replacement.slice(0, 30))}${changed.length === 0 ? "" : `, ${costsOf__Changed(changed)}, as ${changed[0]!.key}`}`)
  }
  console.log(`\n${count_None} of ${survivors.length} survivors change no reading of ${baseline.size} real changes; ${survivors.length - count_None} change some, blind spots; the costs, the mutant's against the file's as it is, each a reading's characters taken out or put in, then with ${costUnit} a unit and ${costMove} a move, tests/cost.ts`)
}

// a reading the mutant changes, by its real change's key, and its costs, as
// the file is and with the mutant
interface _Changed_Effect_ {
  key: string
  chars: number
  chars_Mutant: number
  cost: number
  cost_Mutant: number
}

// what a mutant's readings cost against the file's as it is: how many it
// makes cheaper and dearer, and by how much in all, by its cost and by its
// characters alone, so a verdict that hangs on the weights is seen
function costsOf__Changed(
  changed: Array<_Changed_Effect_>
): string {
  const cheaper = changed.filter((each) => each.cost_Mutant < each.cost).length
  const dearer = changed.filter((each) => each.cost_Mutant > each.cost).length
  const delta = changed.reduce((sum, each) => sum + each.cost_Mutant - each.cost, 0)
  const delta_Chars = changed.reduce((sum, each) => sum + each.chars_Mutant - each.chars, 0)
  const cheaper_Chars = changed.filter((each) => each.chars_Mutant < each.chars).length
  const dearer_Chars = changed.filter((each) => each.chars_Mutant > each.chars).length
  return `cost ${cheaper} cheaper ${dearer} dearer ${delta >= 0 ? "+" : ""}${delta}; characters ${cheaper_Chars} cheaper ${dearer_Chars} dearer ${delta_Chars >= 0 ? "+" : ""}${delta_Chars}`
}

// a report's survivors named by their ids, each its kind, line and column in
// the file as it was when the report was had; the file changed since, an id
// names another mutant, or none, so a report's taken only on its own commit
// or one where the file's the same
async function checked__Report(
  report: _Report_Survivors_
): Promise<void> {
  if (report.commit === commitHead) return
  if ((await Bun.$`git -C ${dirRoot} diff --quiet ${report.commit} HEAD -- ${pathFile}`.nothrow()).exitCode === 0) return
  console.log(`the report's from ${report.commit}, and ${pathFile} has changed since: its ids would name other mutants; run a sample on this commit first`)
  exited(1)
}

interface _Api___progressOf_ {
  name: string
  key: string
}

interface _Progress_<Result> {
  path: string
  done: Map<string, Result>
}

interface _Entry_Progress_<Result> {
  id: string
  result: Result
}

// a long run's progress, kept in .coverage/mutants/ as it's made: its key,
// what makes it the same run, on the first line, then each mutant's result,
// a line each; its results kept from before if the key's the same, or none,
// the file begun again, if it isn't. A line cut short as the run was stopped
// is passed over, its mutant run again
function progressOf<Result>({
  name,
  key
}: _Api___progressOf_): _Progress_<Result> {
  mkdirSync(
    dirReport,
    {
      recursive: true
    }
  )
  const path = join(
    dirReport,
    `${pathFile.split("/").join("_")}-${name}.progress.jsonl`
  )
  const lines = existsSync(path) ? readFileSync(
    path,
    "utf8"
  ).split("\n").filter((line) => line !== "") : []
  const isSame = lines[0] === key
  if (!isSame) writeFileSync(
    path,
    `${key}\n`
  )
  const done = new Map((isSame ? lines.slice(1) : []).flatMap((line) => entriesOf__Line<Result>(line)).map((entry) => [
    entry.id,
    entry.result
  ]))
  if (done.size > 0) console.log(`${done.size} done before, kept in ${path}: taken up from there`)
  return {
    path,
    done
  }
}

// a progress line's entry, or none if the line was cut short
function entriesOf__Line<Result>(
  line: string
): Array<_Entry_Progress_<Result>> {
  try {
    return [JSON.parse(line)]
  }
  catch {
    return []
  }
}

interface _Api___resultOf__Progress_<Result> {
  progress: _Progress_<Result>
  id: string
  made: () => Promise<Result>
}

// a mutant's result, kept from before, or made now and kept
async function resultOf__Progress<Result>({
  progress,
  id,
  made
}: _Api___resultOf__Progress_<Result>): Promise<Result> {
  const result_Kept = progress.done.get(id)
  if (result_Kept !== undefined) return result_Kept
  const result = await made()
  const entry: _Entry_Progress_<Result> = {
    id,
    result
  }
  appendFileSync(
    progress.path,
    `${JSON.stringify(entry)}\n`
  )
  return result
}

interface _Text_Commit_ {
  key: string
  extension: string
  before: string
  after: string
}

// the last commits' changes to files doctor reads by syntax, each file's
// text before and after, read from git
async function textsOf__Commits(commits: number): Promise<Array<_Text_Commit_>> {
  const revisions = (await Bun.$`git -C ${dirRoot} rev-list --no-merges -n ${commits} HEAD`.text()).trim().split("\n")
  const texts: Array<_Text_Commit_> = []
  for (const revision of revisions) {
    const changed = (await Bun.$`git -C ${dirRoot} diff-tree --no-commit-id -r --name-status ${revision}`.nothrow().text()).trim().split("\n")
    for (const line of changed) {
      const [
        status,
        path
      ] = line.split("\t")
      const extension = path?.slice(path.lastIndexOf(".") + 1) ?? ""
      if (status !== "M" || path === undefined || ![
        "ts",
        "tsx",
        "md",
        "json"
      ].includes(extension)) continue
      const before = await Bun.$`git -C ${dirRoot} show ${`${revision}~1:${path}`}`.nothrow().text()
      const after = await Bun.$`git -C ${dirRoot} show ${`${revision}:${path}`}`.nothrow().text()
      if (before !== after) {
        texts.push({
          key: `${revision.slice(
            0,
            7
          )} ${path}`,
          extension,
          before,
          after
        })
      }
    }
  }
  return texts
}

interface _Api___digestOf__Tree_ {
  dirTree: string
  text: string
  script: string
}

// the file given put in the copy, and a script run there, reading the texts
// written beside it, its lines taken as each text's key and what it says
async function digestOf__Tree({
  dirTree,
  text,
  script
}: _Api___digestOf__Tree_): Promise<Map<string, string> | null> {
  await Bun.write(
    join(
      dirTree,
      pathFile
    ),
    text
  )
  await Bun.write(
    join(
      dirTree,
      "effect-script.ts"
    ),
    script
  )
  const subprocess = Bun.spawn(
    [
      "bun",
      "effect-script.ts"
    ],
    {
      cwd: dirTree,
      stdout: "pipe",
      stderr: "ignore",
      timeout: secondsMost * 4 * 1000
    }
  )
  const output = await new Response(subprocess.stdout).text()
  const code = await subprocess.exited
  stoppedIfKilled__Outside(subprocess.signalCode)
  if (code !== 0) return null
  return new Map(output.trim().split("\n\u0000\n").map((entry) => {
    const at = entry.indexOf(" ")
    return [
      entry.slice(
        0,
        at
      ),
      entry.slice(at + 1)
    ]
  }))
}

interface _Api___shownOf_ {
  dirTree: string
  ids: Array<string>
  commits: number
}

// each survivor's effect shown on the smallest of the real changes it reads
// otherwise: what each reading says that the other doesn't
async function shownOf({
  dirTree,
  ids,
  commits
}: _Api___shownOf_): Promise<void> {
  const texts = await textsOf__Commits(commits)
  await Bun.write(
    join(
      dirTree,
      "effect-texts.json"
    ),
    JSON.stringify(texts)
  )
  const baseline = await digestOf__Tree({
    dirTree,
    text: textFile,
    script: textDigest
  })
  for (const id of ids) {
    const mutant = mutants.find((mutant_Each) => mutant_Each.id === id)
    if (mutant === undefined) throw new Error(`no mutant ${id}`)
    await shownOf__Mutant({
      dirTree,
      mutant,
      texts,
      baseline
    })
  }
}

interface _Api___shownOf__Mutant_ {
  dirTree: string
  mutant: _Mutant_
  texts: Array<_Text_Commit_>
  baseline: Map<string, string> | null
}

async function shownOf__Mutant({
  dirTree,
  mutant,
  texts,
  baseline
}: _Api___shownOf__Mutant_): Promise<void> {
  await Bun.write(
    join(
      dirTree,
      "effect-texts.json"
    ),
    JSON.stringify(texts)
  )
  const digest = await digestOf__Tree({
    dirTree,
    text: textMutated(mutant),
    script: textDigest
  })
  if (baseline === null || digest === null) throw new Error("a reading threw or hung")
  const texts_Changed = texts
    .filter((text) => baseline.get(text.key.split(" ").join("_")) !== digest.get(text.key.split(" ").join("_")))
    .sort((one, other) => one.before.length + one.after.length - other.before.length - other.after.length)
    .slice(
      0,
      3
    )
  console.log(`\n######## ${mutant.id} line ${mutant.line}: ${JSON.stringify(mutant.text)} to ${JSON.stringify(mutant.replacement)}, read otherwise in ${texts.filter((text) => baseline.get(text.key.split(" ").join("_")) !== digest.get(text.key.split(" ").join("_"))).length} of ${texts.length}`)
  await Bun.write(
    join(
      dirTree,
      "effect-texts.json"
    ),
    JSON.stringify(texts_Changed)
  )
  const shown_Before = await digestOf__Tree({
    dirTree,
    text: textFile,
    script: textShown
  })
  const shown_After = await digestOf__Tree({
    dirTree,
    text: textMutated(mutant),
    script: textShown
  })
  for (const text of texts_Changed) {
    const key = text.key.split(" ").join("_")
    const lines_Before = (shown_Before?.get(key) ?? "").split("\n")
    const lines_After = (shown_After?.get(key) ?? "").split("\n")
    console.log(`\n== ${text.key}, ${text.before.length + text.after.length} characters`)
    for (const line of lines_Before.filter((line_Before) => !lines_After.includes(line_Before))) console.log(`- ${line}`)
    for (const line of lines_After.filter((line_After) => !lines_Before.includes(line_After))) console.log(`+ ${line}`)
  }
}

interface _Api___mutantsOf_ {
  text: string
  language: Language
}

// each change worth making to the file, found by its syntax, so never in a
// string, a comment or a type: comparisons and equalities flipped, && and ||
// swapped, + and - swapped, a number nudged, a boolean flipped, a ! dropped,
// an if's condition made false, a call standing as a statement taken out;
// and the campaign's own checks there: a canary, the first function's body
// thrown out at its start, and a control, a statement doing nothing put at
// its start, a mutant that changes nothing. Each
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
    mutants.push({
      id: `control@${body.startPosition.row + 1}:${body.startPosition.column + 1}`,
      line: body.startPosition.row + 1,
      from: body.startIndex,
      to: body.startIndex + 1,
      text: "{",
      replacement: "{ void 0;"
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

// a test file's coverage kept: its lines of each file it runs, by the file's
// path in the tree, and its time
interface _Coverage_Kept_ {
  lines: Record<string, Array<number>>
  seconds: number
}

interface _Lines_Test_ {
  test: string
  lines: Set<number>
  seconds: number
}

// each test file's lines of the file, run alone in the copy with Bun's
// coverage, and its time; one that fails alone stops the campaign, as its
// kills wouldn't be its mutants'. Each test file's run kept, its lines of
// every file it runs, in .coverage/mutants/, for this commit and these
// tests, so another file's campaign takes it as it is, never running it
// again: which lines a test file runs doesn't hang on which file's mutated
async function linesOf__Tests(
  dirTree: string
): Promise<Array<_Lines_Test_>> {
  const pathKept = join(
    dirReport,
    `coverage-${commitHead}-${hashTests}.json`
  )
  const kept: Record<string, _Coverage_Kept_> = existsSync(pathKept) ? JSON.parse(readFileSync(
    pathKept,
    "utf8"
  )) : {}
  const lines_Tests: Array<_Lines_Test_> = []
  for (const [index, test] of tests.entries()) {
    const coverage_Kept = kept[test]
    if (coverage_Kept !== undefined) {
      lines_Tests.push({
        test,
        lines: new Set(coverage_Kept.lines[pathFile] ?? []),
        seconds: coverage_Kept.seconds
      })
      continue
    }
    const dirCoverage = join(
      dirTree,
      `.coverage-${index}`
    )
    const started = performance.now()
    const subprocess = Bun.spawn(
      [
        "bun",
        "test",
        "--coverage",
        "--coverage-reporter=lcov",
        `--coverage-dir=${dirCoverage}`,
        test
      ],
      {
        cwd: dirTree,
        stdout: "ignore",
        stderr: "ignore",
        timeout: secondsMost * 20 * 1000
      }
    )
    const code = await subprocess.exited
    stoppedIfKilled__Outside(subprocess.signalCode)
    if (code !== 0) {
      console.log(`${test} fails run alone: its kills wouldn't be its mutants'; give the tests that pass alone`)
      exited(1)
    }
    const lcov = existsSync(join(
      dirCoverage,
      "lcov.info"
    ))
      ? readFileSync(
        join(
          dirCoverage,
          "lcov.info"
        ),
        "utf8"
      )
      : ""
    const seconds = (performance.now() - started) / 1000
    const lines_Files: Record<string, Array<number>> = {}
    for (const record of lcov.split("end_of_record")) {
      const file = regexpSourceFile.exec(record)?.[1]
      if (file === undefined) continue
      lines_Files[file.startsWith(`${dirTree}/`) ? file.slice(dirTree.length + 1) : file] = [...record.matchAll(regexpLineHit)].map((match) => Number(match[1]))
    }
    kept[test] = {
      lines: lines_Files,
      seconds
    }
    writeFileSync(
      pathKept,
      JSON.stringify(kept)
    )
    lines_Tests.push({
      test,
      lines: new Set(lines_Files[pathFile] ?? []),
      seconds
    })
  }
  console.log(`each test file's lines of ${pathFile}: ${lines_Tests.map((each) => `${each.test.replace("tests/", "")} ${each.lines.size}`).join(", ")}`)
  return lines_Tests
}

// a mutant on a line changed since MUTANTS_SINCE, or any, none given
function isSince__Mutant(
  mutant: _Mutant_
): boolean {
  return since === "" || linesSince.has(mutant.line)
}

// the lines of the file changed since a commit, by git's own diff, each
// hunk's lines as they are now; every line, the file new since; none
// asked, none
async function linesSinceOf(
  commit: string
): Promise<Set<number>> {
  if (commit === "") return new Set()
  if ((await Bun.$`git -C ${dirRoot} cat-file -e ${commit}:${pathFile}`.nothrow().quiet()).exitCode !== 0) return new Set(textFile.split("\n").map((_line, index) => index + 1))
  const diff = await Bun.$`git -C ${dirRoot} diff -U0 ${commit} HEAD -- ${pathFile}`.text()
  return new Set([...diff.matchAll(regexpHunk)].flatMap((match) => {
    const first = Number(match[1])
    const count = match[2] === undefined ? 1 : Number(match[2])
    return Array.from({ length: count }, (_each, index) => first + index)
  }))
}

// a mutant that's the campaign's own check, not one of its mutants
function isCheck__Mutant(
  mutant: _Mutant_
): boolean {
  return mutant.id.startsWith("canary") || mutant.id.startsWith("control")
}

interface _Api___checked__Controls_ {
  dirTree: string
  runs: string
  seconds_Most: number
  when: string
}

// the campaign's own checks, before its mutants and after them, at their
// budget: each canary must be killed, or the tests don't run this file's
// code; each control must survive, or the tests fail on what changes
// nothing, the runner counting the harmless as caught, or what the runs
// before left in the copy failing those after, so no kill's trusted
async function checked__Controls({
  dirTree,
  runs,
  seconds_Most,
  when
}: _Api___checked__Controls_): Promise<void> {
  const said: Array<string> = []
  for (const mutant of mutants.filter((mutant_Each) => isCheck__Mutant(mutant_Each))) {
    const run = await runOf({
      dirTree,
      text: textMutated(mutant),
      isShown: false,
      runs,
      seconds_Most,
      tests_Run: tests
    })
    if (mutant.id.startsWith("canary") && !isKilled__Run(run)) {
      console.log(`${when}, the canary ${mutant.id} survived: the tests don't run this file's code, or the runner's broken`)
      exited(1)
    }
    if (mutant.id.startsWith("control") && isKilled__Run(run)) {
      console.log(`${when}, the control ${mutant.id}, which changes nothing, was killed${saidOf__Run(run)}: the tests fail on what changes nothing, so no kill can be trusted`)
      exited(1)
    }
    said.push(`${mutant.id} ${labelOf__Run(run)}`)
  }
  console.log(`${when}: ${said.join(", ")}`)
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
// the committed tree, its tests as they are in the working tree, so a test
// written to kill a survivor is tried before it's committed; the file
// mutated must be as committed, the tests needn't
function treeCopied(): string {
  const dir = mkdtempSync(join(tmpdir(), "doctor-mutants-"))
  Bun.spawnSync(
    [
      "sh",
      "-c",
      `git -C "${dirRoot}" archive HEAD | tar -x -C "${dir}"`
    ]
  )
  Bun.spawnSync(
    [
      "sh",
      "-c",
      `tar -C "${dirRoot}" -c tests | tar -x -C "${dir}"`
    ]
  )
  if (Bun.spawnSync(
    [
      "git",
      "-C",
      dirRoot,
      "diff",
      "--quiet",
      "HEAD",
      "--",
      "tests"
    ]
  ).exitCode !== 0) console.log("the tests as they are in the working tree, not as committed")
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

// the tests as they are in the working tree, which the copy runs, by their
// paths and texts: a result kept stands only for the tests it was had with
async function hashOf__Tests(): Promise<string> {
  const paths = (await Bun.$`git -C ${dirRoot} ls-files -co --exclude-standard tests`.text())
    .trim()
    .split("\n")
    .filter((path) => existsSync(join(
      dirRoot,
      path
    )))
    .toSorted()
  const texts = await Promise.all(paths.map((path) => Bun.file(join(
    dirRoot,
    path
  )).text()))
  return Bun.hash(JSON.stringify([
    paths,
    texts
  ])).toString(16)
}

// runs, each property's inputs, or none to draw the suite's own budget;
// seconds_Most, its time, past which it's killed; tests_Run, the test files
// it runs
interface _Api___runOf_ {
  dirTree: string
  text: string
  isShown: boolean
  runs: string
  seconds_Most: number
  tests_Run: Array<string>
}

// how a run of the tests ended: every test passing; some failing, named,
// whether or not it ran past its time after; past its time with none
// named, hung or slowed ten times over; or failing with no test named, the
// file not loading, an error between tests; or never run, no test file
// running the mutant's line, a survivor
type _Outcome_Run_ = "PASSED" | "FAILED" | "TIMED_OUT" | "CRASHED" | "UNREACHED"

interface _Said_Run_ {
  outcome: _Outcome_Run_
  // the tests that failed, by name, or what a crash said of its error
  said: Array<string>
}

interface _Run_Mutant_ extends _Said_Run_ {
  seconds: number
}

// the tests run with the file as given, killed if they fail or run past
// their time, and how, from what they say
async function runOf({
  dirTree,
  text,
  isShown,
  runs,
  seconds_Most,
  tests_Run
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
      ...tests_Run,
      ...runs === ""
        ? []
        : [
          "--timeout",
          "300000"
        ]
    ],
    {
      cwd: dirTree,
      stdout: "pipe",
      stderr: "pipe",
      timeout: seconds_Most * 1000,
      env: runs === ""
        ? process.env
        : {
          ...process.env,
          FUZZ_RUNS: runs
        }
    }
  )
  const [
    textOut,
    textErr,
    code
  ] = await Promise.all([
    new Response(subprocess.stdout).text(),
    new Response(subprocess.stderr).text(),
    subprocess.exited
  ])
  stoppedIfKilled__Outside(subprocess.signalCode)
  if (isShown) console.log(`${textOut}${textErr}`)
  return {
    ...saidOf__Output({
      text: `${textOut}\n${textErr}`,
      code,
      signalCode: subprocess.signalCode
    }),
    seconds: (performance.now() - started) / 1000
  }
}

interface _Api___saidOf__Output_ {
  text: string
  code: number
  signalCode: NodeJS.Signals | number | null
}

// how a run ended, from its exit and what it said: bun test names each test
// that failed on a line of its own, "(fail) <name> [<time>]", and its own
// time's up by SIGTERM; a test named failing before the time's up says the
// kill, though the run hung after it, where two such had been said to be
// only past their time, unconfirmed
function saidOf__Output({
  text,
  code,
  signalCode
}: _Api___saidOf__Output_): _Said_Run_ {
  if (code === 0) {
    return {
      outcome: "PASSED",
      said: []
    }
  }
  const lines = text.replaceAll(regexpColour, "").split("\n")
  const tests_Failed = [...new Set(lines.flatMap((line) => {
    const match = regexpFail.exec(line)
    return match === null ? [] : [match[1]!]
  }))]
  if (tests_Failed.length > 0) {
    return {
      outcome: "FAILED",
      said: tests_Failed
    }
  }
  if (signalCode === "SIGTERM") {
    return {
      outcome: "TIMED_OUT",
      said: []
    }
  }
  return {
    outcome: "CRASHED",
    said: lines.filter((line) => regexpError.test(line)).slice(0, 3).map((line) => line.trim().slice(0, 200))
  }
}

// a run's mutant killed: any test failing, or the run past its time
function isKilled__Run(
  run: _Said_Run_
): boolean {
  return run.outcome === "FAILED" || run.outcome === "TIMED_OUT" || run.outcome === "CRASHED"
}

// what a run said of how its mutant was killed, for a line of the log
function saidOf__Run(
  run: _Said_Run_
): string {
  if (run.outcome === "PASSED") return ""
  if (run.outcome === "UNREACHED") return ", no test file runs its line"
  if (run.outcome === "TIMED_OUT") return ", past its time"
  if (run.outcome === "CRASHED") return `, failing with no test named${run.said.length === 0 ? "" : `: ${run.said[0]!.slice(0, 80)}`}`
  return `, by ${run.said.length}: ${run.said[0]!.slice(0, 60)}`
}

// a run's outcome as the one-run mode says it
function labelOf__Run(
  run: _Said_Run_
): string {
  return isKilled__Run(run) ? `killed, ${run.outcome}` : "survived"
}

// the kills of runs, counted by how they were had
function countsOf__Outcomes(
  runs: Array<_Said_Run_>
): string {
  const kills = runs.filter((run) => isKilled__Run(run))
  return `${kills.filter((run) => run.outcome === "FAILED").length} by a test named, ${kills.filter((run) => run.outcome === "TIMED_OUT").length} past their time, ${kills.filter((run) => run.outcome === "CRASHED").length} failing with none named; ${runs.filter((run) => run.outcome === "UNREACHED").length} survivors no test file reaches`
}

// a run killed by SIGKILL was killed from outside, by the memory guard or
// the kernel out of memory, as its own time's up by SIGTERM: what it says
// isn't the mutant's doing, so the campaign stops, every result before it
// kept, rather than count it killed
function stoppedIfKilled__Outside(
  signalCode: NodeJS.Signals | number | null
): void {
  if (signalCode === "SIGKILL") throw new Error("a run was killed from outside, by the memory guard or the kernel: stopped, so it isn't counted; run it again the same way to take up where it left off")
}
