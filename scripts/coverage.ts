import {
  mkdirSync,
  readdirSync,
  readFileSync,
  rmSync,
  writeFileSync
} from "node:fs"
import {
  dirname,
  join,
  relative
} from "node:path"
import {
  createCoverageMap,
  createCoverageSummary,
  type CoverageMap,
  type CoverageSummary,
  type FileCoverageData,
  type Totals
} from "istanbul-lib-coverage"
import { createContext } from "istanbul-lib-report"
import { create } from "istanbul-reports"
import {
  dirProject,
  type _Kind_Coverage_,
  type _Where_Coverage_,
  instrumenterOf__Path
} from "./instrumentCoverage.ts"
import {
  filesOf__Properties,
  examplesBrowser
} from "./fuzz.ts"
import {
  _Tally_Paths_,
  type _Kept_Paths_,
  type _Property_Paths_,
  type _Kind_Paths_,
  type _Species_Paths_,
  kindsPaths
} from "./tracePaths.ts"
import { instrumentedOf__Path } from "./instrumentPaths.ts"

// how much of doctor its fuzz reaches, measured, as FUZZING.md's corners are:
// every property the suite fuzzes, run with as many inputs as it's given, in
// Bun; and with browser, the browser's fuzz on each example as a sweep runs
// it, eight runs of 150 steps from a fresh seed, in Chromium. Each twice: once
// counted, by istanbul, instrumentCoverage.ts, a line reached where a
// statement on it ran, a branch where it went that way, each way an if, a
// ternary, an && or ||, a ?? or a switch can go, a function where it was
// called; and once traced, instrumentPaths.ts, each input's paths: the
// branches it took, the combinations of conditions its decisions went by,
// the pairs of branches taken one after another in a call, each branch by
// the call stack it was taken in, each call's path, and the input's own,
// how many inputs reached each, so how many were reached by one input and by
// two estimates how many there are to reach; and, of each decision, its
// conditions seen both true and false, and seen to decide its outcome alone,
// MC/DC, as aviation's software is held to. Said for each file under source/
// and vscode/, what anything reached of it, with browser the branches each
// reached, Bun and Chromium; for each part, together; the files nothing
// loaded, those with nothing to run left out, as a file that only declares
// types; and for each property, its paths. Put together in .coverage/:
// istanbul's report, report/index.html, each file's lines marked by how
// often they ran and each branch never taken, and report/lcov.info, which an
// editor's coverage gutters read; and measured.json, everything said. With
// report, what was last kept said again, nothing run.
//
// bun run coverage <inputs> [browser]
// bun run coverage report

const dirCoverage = join(
  dirProject,
  ".coverage"
)

const dirKept = join(
  dirCoverage,
  "kept"
)

const dirReport = join(
  dirCoverage,
  "report"
)

const seedsBrowser = 8

const stepsBrowser = 150

interface _Api___ranOf__Properties_ {
  inputs: string
  kind: _Kind_Coverage_
}

// every property, with as many inputs as it's given, what's kept tried too,
// as the suite tries it; counted or traced as its preload says, which slows
// it, istanbul's counters twice over, the tracer fifteen times, so no test's
// held to the suite's five seconds; what failed said with why
async function ranOf__Properties({
  inputs,
  kind
}: _Api___ranOf__Properties_): Promise<void> {
  const files_Properties = filesOf__Properties()
  const process_Test = Bun.spawn(
    [
      "bun",
      "test",
      "--timeout",
      `${msTest}`,
      "--preload",
      kind === "COUNTED"
        ? "./scripts/preloadCoverage.ts"
        : "./scripts/preloadPaths.ts",
      ...files_Properties
    ],
    {
      cwd: dirProject,
      env: {
        ...process.env,
        FUZZ_RUNS: inputs,
        COVERAGE_DIR: dirKept,
        COVERAGE_KIND: kind
      },
      stdout: "pipe",
      stderr: "pipe"
    }
  )
  const output = `${await new Response(process_Test.stdout).text()}${await new Response(process_Test.stderr).text()}`
  const code = await process_Test.exited
  const failed = output.split("\n").filter((line) => line.startsWith("(fail)") || /^(error|Got error|.*timed out after)/.test(line))
  const count_Held = Number(output.match(/^ *(\d+) pass$/m)?.[1] ?? "0")
  console.log(`in Bun, ${saidOfKind[kind]}: ${files_Properties.length} files of properties, ${inputs} inputs each property, ${count_Held} held${failed.length === 0 ? "" : ", not every one"}${code !== 0 && failed.length === 0 ? `, the tests stopped, exit code ${code}` : ""}`)
  for (const line of failed) console.log(`  ${line.slice(
    0,
    160
  )}`)
}

type _SaidMap__Kind_Coverage_ = {
  [Kind in _Kind_Coverage_]: string
}

const msTest = 3_600_000

const saidOfKind: _SaidMap__Kind_Coverage_ = {
  COUNTED: "counted",
  TRACED: "traced"
}

interface _Api___ranOf__Browser_ {
  example: string
  kind: _Kind_Coverage_
}

// the browser's fuzz on an example, from a fresh seed, as a sweep runs it,
// counted or traced; what it finds said, to run again by its seed, but not
// kept, as `bun run fuzz browser` keeps it
async function ranOf__Browser({
  example,
  kind
}: _Api___ranOf__Browser_): Promise<void> {
  const seed = Math.floor(Math.random() * 1_000_000)
  const process_Fuzz = Bun.spawn(
    [
      "bun",
      "tests/browser/fuzz.ts",
      example,
      `${seed}`,
      `${seedsBrowser}`,
      `${stepsBrowser}`,
      "keep"
    ],
    {
      cwd: dirProject,
      env: {
        ...process.env,
        COVERAGE_DIR: dirKept,
        COVERAGE_KIND: kind
      },
      stdout: "pipe",
      stderr: "pipe"
    }
  )
  const output = await new Response(process_Fuzz.stdout).text()
  await process_Fuzz.exited
  const count_Held = output.split("\n").filter((line) => line.startsWith("{\"seed\"") && line.includes("\"held\":true")).length
  console.log(`in Chromium, ${saidOfKind[kind]}, ${example}, from seed ${seed}: ${count_Held} of ${seedsBrowser} runs held`)
  for (const match of output.matchAll(/\{\n "seed"[\s\S]*?\n\}/g)) {
    const finding = JSON.parse(match[0]) as _Finding_Browser_
    console.log(`  seed ${finding.seed}, ${finding.width} wide, step ${finding.at}: ${finding.kind}, ${finding.detail.slice(
      0,
      160
    )}`)
  }
}

// what a run of the browser's fuzz found, as it says it
interface _Finding_Browser_ {
  seed: number
  width: number
  kind: string
  at: number
  detail: string
}

// what each place counted, every file it kept put together
type _Coverages_Where_ = {
  [Where in _Where_Coverage_]: CoverageMap
}

function coveragesOf__Kept(): _Coverages_Where_ {
  const coverages: _Coverages_Where_ = {
    BUN: createCoverageMap({}),
    CHROMIUM: createCoverageMap({})
  }
  for (const file of readdirSync(dirKept)) {
    const where = wheresCoverage.find((where_Each) => file.startsWith(`COUNTED-${where_Each}-`))
    if (where === undefined) continue
    coverages[where].merge(JSON.parse(readFileSync(
      join(
        dirKept,
        file
      ),
      "utf8"
    )))
  }
  return coverages
}

const wheresCoverage: Array<_Where_Coverage_> = [
  "BUN",
  "CHROMIUM"
]

// every file of doctor's own that runs: its source and VS Code's adapter,
// not what only declares types
function pathsOf__Doctor(): Array<string> {
  return [
    "source",
    "vscode"
  ].flatMap((dir) => readdirSync(
    join(
      dirProject,
      dir
    ),
    {
      recursive: true
    }
  ).map((path) => join(
    dirProject,
    dir,
    String(path)
  ))).filter((path) => /\.tsx?$/.test(path) && !path.endsWith(".d.ts")).sort()
}

// a file as counted where none of it ran, as istanbul counts it, so a file
// nothing loaded is said, at nothing, beside those something did
function nothingOf__Path(
  path: string
): FileCoverageData {
  const instrumenter = instrumenterOf__Path(path)
  instrumenter.instrumentSync(
    readFileSync(
      path,
      "utf8"
    ),
    path
  )
  return instrumenter.lastFileCoverage()
}

// what each place traced, each file it kept
interface _Traced_Where_ {
  where: _Where_Coverage_
  kept: _Kept_Paths_
}

// Bun's first, then Chromium's, as the files are said
function tracedsOf__Kept(): Array<_Traced_Where_> {
  return readdirSync(dirKept).toSorted().flatMap((file) => {
    const where = wheresCoverage.find((where_Each) => file.startsWith(`TRACED-${where_Each}-`))
    return where === undefined
      ? []
      : [
        {
          where,
          kept: JSON.parse(readFileSync(
            join(
              dirKept,
              file
            ),
            "utf8"
          )) as _Kept_Paths_
        }
      ]
  })
}

// of a file's decisions, as they're written, every one, run or not: how many
// conditions they're made of, how many were seen both true and false, and
// how many were seen to decide their decision's outcome alone
interface _Conditions_File_ {
  conditions: number
  both: number
  independent: number
}

interface _Api___conditionsOf__Paths_ {
  paths: Array<string>
  tally: _Tally_Paths_
}

function conditionsOf__Paths({
  paths,
  tally
}: _Api___conditionsOf__Paths_): Map<string, _Conditions_File_> {
  return new Map(paths.map((path) => {
    const decisions = instrumentedOf__Path({
      path,
      text: readFileSync(
        path,
        "utf8"
      )
    }).decisions
    const conditions_Decisions = decisions.map((decision) => conditionsOf__Decision({
      leaves: decision.leaves,
      combinations: [...tally.decisions.get(decision.id)?.combinations ?? []]
    }))
    return [
      path,
      sumOf__Conditions(conditions_Decisions)
    ]
  }))
}

interface _Api___conditionsOf__Decision_ {
  leaves: number
  combinations: Array<string>
}

// a decision's conditions: those seen both true and false; and those seen to
// decide its outcome alone, two combinations seen that differ in it and in
// the outcome, and in no other condition evaluated in both, as && and ||
// stop as soon as they know, so a condition never evaluated can't have
// decided anything
function conditionsOf__Decision({
  leaves,
  combinations
}: _Api___conditionsOf__Decision_): _Conditions_File_ {
  const seens = combinations.map((combination) => ({
    values: combination.slice(
      0,
      leaves
    ).split(""),
    outcome: combination.slice(-1)
  }))
  const indexes = Array.from(
    {
      length: leaves
    },
    (_value, index) => index
  )
  const isBoth = (index: number) => seens.some((seen) => seen.values[index] === "T") && seens.some((seen) => seen.values[index] === "F")
  const isIndependent = (index: number) => seens.some((seen) => seens.some((seen_Other) => seen.values[index] === "T" && seen_Other.values[index] === "F" && seen.outcome !== seen_Other.outcome && indexes.every((index_Other) => index_Other === index || seen.values[index_Other] === seen_Other.values[index_Other] || seen.values[index_Other] === "-" || seen_Other.values[index_Other] === "-")))
  return {
    conditions: leaves,
    both: indexes.filter(isBoth).length,
    independent: indexes.filter(isIndependent).length
  }
}

function sumOf__Conditions(
  conditions: Array<_Conditions_File_>
): _Conditions_File_ {
  return {
    conditions: conditions.reduce((sum, each) => sum + each.conditions, 0),
    both: conditions.reduce((sum, each) => sum + each.both, 0),
    independent: conditions.reduce((sum, each) => sum + each.independent, 0)
  }
}

interface _Api___said__Coverage_ {
  coverages: _Coverages_Where_
  coverage_All: CoverageMap
  conditions: Map<string, _Conditions_File_>
  paths: Array<string>
  paths_Loaded: Set<string>
  isBrowser: boolean
}

// each part, together, and each of its files: the share of its lines, its
// branches and its functions reached, of its conditions seen both ways and
// seen to decide alone, and with browser, of its branches where each reached
// them; everything together; and the files nothing loaded
function said__Coverage({
  coverages,
  coverage_All,
  conditions,
  paths,
  paths_Loaded,
  isBrowser
}: _Api___said__Coverage_): void {
  const width_Name = Math.max(...paths.map((path) => relative(
    dirProject,
    path
  ).length)) + 2
  console.log(`\n${"".padEnd(width_Name)}${headersCoverage.map((header) => header.padStart(widthColumn)).join("")}${isBrowser ? "   branches in" : ""}`)
  if (isBrowser) console.log(`${"".padEnd(width_Name + widthColumn * headersCoverage.length)}${wheresCoverage.map((where) => saidOfWhere[where].padStart(widthColumn)).join("")}`)
  const rowOf = (name: string, paths_Row: Array<string>) => rowOf__Summaries({
    name,
    width_Name,
    summary_All: summaryOf__Paths({
      coverage: coverage_All,
      paths: paths_Row
    }),
    conditions: sumOf__Conditions(paths_Row.map((path) => conditions.get(path) ?? conditionsOfNothing)),
    summaries_Where: isBrowser
      ? wheresCoverage.map((where) => summaryOf__Paths({
        coverage: coverages[where],
        paths: paths_Row
      }))
      : []
  })
  const parts = [...new Set(paths.map((path) => dirname(path)))]
  for (const part of parts) {
    const paths_Part = paths.filter((path) => dirname(path) === part)
    console.log(rowOf(
      relative(
        dirProject,
        part
      ),
      paths_Part
    ))
    for (const path of paths_Part) {
      console.log(rowOf(
        `  ${relative(
          part,
          path
        )}`,
        [
          path
        ]
      ))
    }
  }
  console.log(rowOf(
    "everything",
    paths
  ))
  const paths_Unloaded = paths.filter((path) => !paths_Loaded.has(path))
  console.log(`\nloaded by nothing, ${paths_Unloaded.length} files:`)
  for (const path of paths_Unloaded) console.log(`  ${relative(
    dirProject,
    path
  )}`)
}

const headersCoverage = [
  "lines",
  "branches",
  "functions",
  "conditions",
  "MC/DC"
]

const widthColumn = 11

type _SaidMap__Where_Coverage_ = {
  [Where in _Where_Coverage_]: string
}

const saidOfWhere: _SaidMap__Where_Coverage_ = {
  BUN: "Bun",
  CHROMIUM: "Chromium"
}

const conditionsOfNothing: _Conditions_File_ = {
  conditions: 0,
  both: 0,
  independent: 0
}

interface _Api___summaryOf__Paths_ {
  coverage: CoverageMap
  paths: Array<string>
}

function summaryOf__Paths({
  coverage,
  paths
}: _Api___summaryOf__Paths_): CoverageSummary {
  const summary = createCoverageSummary()
  for (const path of paths) summary.merge(coverage.fileCoverageFor(path).toSummary())
  return summary
}

interface _Api___rowOf__Summaries_ {
  name: string
  width_Name: number
  summary_All: CoverageSummary
  conditions: _Conditions_File_
  summaries_Where: Array<CoverageSummary>
}

function rowOf__Summaries({
  name,
  width_Name,
  summary_All,
  conditions,
  summaries_Where
}: _Api___rowOf__Summaries_): string {
  return [
    name.padEnd(width_Name),
    ...[
      summary_All.lines,
      summary_All.branches,
      summary_All.functions,
      {
        covered: conditions.both,
        total: conditions.conditions
      },
      {
        covered: conditions.independent,
        total: conditions.conditions
      },
      ...summaries_Where.map((summary_Where) => summary_Where.branches)
    ].map((totals) => shareOf__Totals(totals).padStart(widthColumn))
  ].join("")
}

// the share reached, rounded down, so only all of it says 100%; a dash where
// there's nothing to reach
function shareOf__Totals(
  totals: Pick<Totals, "covered" | "total">
): string {
  return totals.total === 0
    ? "—"
    : `${Math.floor(100 * totals.covered / totals.total)}%`
}

interface _Api___said__Paths_ {
  traceds: Array<_Traced_Where_>
}

// each property's paths, kind by kind: how many its inputs reached; how many
// there are to reach, as estimated; the share reached; how many new the next
// input's expected to find; and how many had been reached as its inputs went,
// at each eighth of them, as a bar of the most
function said__Paths({
  traceds
}: _Api___said__Paths_): void {
  console.log(`\npaths, by property: reached; reachable, as estimated from those reached by one input and by two, Chao's; the share reached; the new ones the next input's expected to find, Good and Turing's; and how many had been reached as the inputs went`)
  for (const traced of traceds) {
    for (const property of traced.kept.properties) {
      console.log(`\n${property.name}, in ${saidOfWhere[traced.where]}, ${property.inputs} inputs`)
      for (const kind of kindsPaths) {
        const species = property.species[kind]
        const estimate = estimateOf__Species({
          species,
          inputs: property.inputs
        })
        console.log([
          `  ${saidOfKindPaths[kind].padEnd(26)}`,
          species.seen.toLocaleString("en-US").padStart(10),
          `~${Math.round(estimate.reachable).toLocaleString("en-US")}`.padStart(14),
          `${Math.floor(100 * estimate.share)}%`.padStart(6),
          estimate.next.toFixed(2).padStart(9),
          `  ${barOf__Curve(species.curve)}`
        ].join(""))
      }
    }
  }
}

type _SaidMap__Kind_Paths_ = {
  [Kind in _Kind_Paths_]: string
}

const saidOfKindPaths: _SaidMap__Kind_Paths_ = {
  BRANCHES: "branches",
  CONDITIONS: "conditions' combinations",
  PAIRS: "branch pairs",
  CONTEXTS: "branches by call stack",
  CALLS: "calls' paths",
  INPUTS: "inputs' paths"
}

interface _Api___estimateOf__Species_ {
  species: _Species_Paths_
  inputs: number
}

// how many there are to reach, from how many inputs reached each: Chao's
// estimator for incidence, those reached by one input only telling how many
// are still unreached, against those reached by two, or, none reached by
// two, its bias-corrected form; the share reached of that; and the number
// the next input's expected to find that none has, Good and Turing's, those
// reached by one input only over how many inputs there were
interface _Estimate_Species_ {
  reachable: number
  share: number
  next: number
}

function estimateOf__Species({
  species,
  inputs
}: _Api___estimateOf__Species_): _Estimate_Species_ {
  if (inputs === 0) {
    return {
      reachable: species.seen,
      share: 1,
      next: 0
    }
  }
  const unseen = species.twice > 0
    ? species.once * species.once / (2 * species.twice)
    : species.once * (species.once - 1) / 2
  const reachable = species.seen + (inputs - 1) / inputs * unseen
  return {
    reachable,
    share: reachable === 0 ? 1 : species.seen / reachable,
    next: species.once / inputs
  }
}

// how many had been reached at each eighth of the inputs, as a bar of eighths
// of the most, so a curve that's flattened says the property's found what it
// finds
function barOf__Curve(
  curve: Array<number>
): string {
  const most = curve.at(-1) ?? 0
  if (most === 0) return ""
  return Array.from(
    {
      length: 8
    },
    (_value, index) => curve[Math.max(0, Math.ceil(curve.length * (index + 1) / 8) - 1)] ?? 0
  ).map((count) => barsEighth[Math.max(0, Math.ceil(8 * count / most) - 1)]).join("")
}

const barsEighth = [
  "▁",
  "▂",
  "▃",
  "▄",
  "▅",
  "▆",
  "▇",
  "█"
]

interface _Api___written__Measured_ {
  coverage_All: CoverageMap
  coverages: _Coverages_Where_
  conditions: Map<string, _Conditions_File_>
  paths: Array<string>
  paths_Loaded: Set<string>
  traceds: Array<_Traced_Where_>
}

// everything said, as data: each file's figures, and each property's paths
// with their estimates, for a page to draw
function written__Measured({
  coverage_All,
  coverages,
  conditions,
  paths,
  paths_Loaded,
  traceds
}: _Api___written__Measured_): void {
  const totalsOf = (totals: Totals) => ({
    covered: totals.covered,
    total: totals.total
  })
  writeFileSync(
    join(
      dirCoverage,
      "measured.json"
    ),
    `${JSON.stringify(
      {
        files: paths.map((path) => {
          const summary = coverage_All.fileCoverageFor(path).toSummary()
          return {
            file: relative(
              dirProject,
              path
            ),
            isLoaded: paths_Loaded.has(path),
            lines: totalsOf(summary.lines),
            branches: totalsOf(summary.branches),
            functions: totalsOf(summary.functions),
            branches_Where: Object.fromEntries(wheresCoverage.map((where) => [
              where,
              totalsOf(coverages[where].fileCoverageFor(path).toSummary().branches)
            ])),
            conditions: conditions.get(path) ?? conditionsOfNothing
          }
        }),
        properties: traceds.flatMap((traced) => traced.kept.properties.map((property: _Property_Paths_) => ({
          name: property.name,
          where: traced.where,
          inputs: property.inputs,
          kinds: Object.fromEntries(kindsPaths.map((kind) => [
            kind,
            {
              ...property.species[kind],
              ...estimateOf__Species({
                species: property.species[kind],
                inputs: property.inputs
              })
            }
          ]))
        })))
      },
      null,
      1
    )}\n`
  )
}

interface _Api___measured_ {
  inputs: string
  isBrowser: boolean
}

// every pass run afresh, what was kept before cleared: the properties
// counted and traced at once, and the browser's counted beside them, then
// the browser's traced, as two pages traced at once beside the rest would
// slow each other past what the fuzz waits for
async function measured({
  inputs,
  isBrowser
}: _Api___measured_): Promise<void> {
  rmSync(
    dirCoverage,
    {
      recursive: true,
      force: true
    }
  )
  mkdirSync(
    dirKept,
    {
      recursive: true
    }
  )
  await Promise.all([
    ranOf__Properties({
      inputs,
      kind: "COUNTED"
    }),
    ranOf__Properties({
      inputs,
      kind: "TRACED"
    }),
    ...(isBrowser
      ? examplesBrowser.map((example) => ranOf__Browser({
        example,
        kind: "COUNTED"
      }))
      : [])
  ])
  if (isBrowser) {
    await Promise.all(examplesBrowser.map((example) => ranOf__Browser({
      example,
      kind: "TRACED"
    })))
  }
}

// what was kept said: the browser's said beside Bun's where any of it was
// kept
function reported(): void {
  const isBrowser = readdirSync(dirKept).some((file) => file.includes("-CHROMIUM-"))
  const coverages = coveragesOf__Kept()
  const paths = pathsOf__Doctor()
  const paths_Loaded = new Set(wheresCoverage.flatMap((where) => coverages[where].files()))
  for (const where of wheresCoverage) {
    const files_Counted = new Set(coverages[where].files())
    for (const path of paths) {
      if (!files_Counted.has(path)) coverages[where].addFileCoverage(nothingOf__Path(path))
    }
  }
  // put together from copies, as a map merged in holds the very counts it
  // was given, which merging another into would change
  const coverage_All = createCoverageMap({})
  for (const where of wheresCoverage) coverage_All.merge(JSON.parse(JSON.stringify(coverages[where])))
  const context = createContext({
    dir: dirReport,
    coverageMap: coverage_All,
    defaultSummarizer: "nested"
  })
  create(
    "html",
    {}
  ).execute(context)
  create(
    "lcovonly",
    {
      file: "lcov.info"
    }
  ).execute(context)
  // a file that only declares types, or only says them again, has nothing
  // to run, nor to reach
  const paths_Running = paths.filter((path) => {
    const summary = coverage_All.fileCoverageFor(path).toSummary()
    return summary.lines.total + summary.branches.total + summary.functions.total > 0
  })
  const traceds = tracedsOf__Kept()
  const tally_Decisions = new _Tally_Paths_()
  for (const traced of traceds) tally_Decisions.seenAll(traced.kept.decisions)
  const conditions = conditionsOf__Paths({
    paths: paths_Running,
    tally: tally_Decisions
  })
  said__Coverage({
    coverages,
    coverage_All,
    conditions,
    paths: paths_Running,
    paths_Loaded,
    isBrowser
  })
  console.log(`\nleft out, ${paths.length - paths_Running.length} files that only declare types or say them again, nothing in them to run`)
  said__Paths({
    traceds
  })
  written__Measured({
    coverage_All,
    coverages,
    conditions,
    paths: paths_Running,
    paths_Loaded,
    traceds
  })
  console.log(`\nthe report: ${relative(
    process.cwd(),
    join(
      dirReport,
      "index.html"
    )
  )}, its lcov.info beside it; everything said, ${relative(
    process.cwd(),
    join(
      dirCoverage,
      "measured.json"
    )
  )}`)
}

if (import.meta.main) {
  const [
    inputs,
    browser
  ] = process.argv.slice(2)
  const isReport = inputs === "report" && browser === undefined
  if (!isReport && (inputs === undefined || !/^[1-9]\d*$/.test(inputs) || (browser !== undefined && browser !== "browser"))) {
    console.log("bun run coverage <inputs> [browser]\nbun run coverage report")
    process.exit(1)
  }
  if (!isReport && inputs !== undefined) {
    await measured({
      inputs,
      isBrowser: browser === "browser"
    })
  }
  reported()
}
