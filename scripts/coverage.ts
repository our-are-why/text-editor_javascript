import {
  mkdirSync,
  readdirSync,
  readFileSync,
  rmSync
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
  type _Where_Coverage_,
  instrumenterOf__Path
} from "./instrumentCoverage.ts"
import {
  filesOf__Properties,
  examplesBrowser
} from "./fuzz.ts"

// how much of doctor its fuzz reaches, measured, as FUZZING.md's corners are:
// every property the suite fuzzes, run with as many inputs as it's given, in
// Bun, doctor's source counted as it's loaded, preloadCoverage.ts; and with
// browser, the browser's fuzz on each example as a sweep runs it, eight runs
// of 150 steps from a fresh seed, the playground's bundle counted in Chromium.
// Both counted by istanbul, the same way: a line's reached where a statement
// on it ran; a branch is each way an if, a ternary, an && or ||, a ?? or a
// switch can go, reached where it went that way, which a line reached can't
// say, as both ways of a ternary are on one line; a function, where it was
// called. Said for each file under source/ and vscode/, what anything reached
// of it, and with browser, the branches each reached, Bun and Chromium; for
// each part, together; and the files nothing loaded, those with nothing to run
// left out, as a file that only declares types. Put together in
// .coverage/report/: istanbul's report, index.html, each file's lines marked
// by how often they ran and each branch never taken; and lcov.info, which an
// editor's coverage gutters read.
//
// bun run coverage <inputs> [browser]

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
}

// every property, with as many inputs as it's given, what's kept tried too,
// as the suite tries it
async function ranOf__Properties({
  inputs
}: _Api___ranOf__Properties_): Promise<void> {
  const files_Properties = filesOf__Properties()
  const process_Test = Bun.spawn(
    [
      "bun",
      "test",
      "--preload",
      "./scripts/preloadCoverage.ts",
      ...files_Properties
    ],
    {
      cwd: dirProject,
      env: {
        ...process.env,
        FUZZ_RUNS: inputs,
        COVERAGE_DIR: dirKept
      },
      stdout: "pipe",
      stderr: "pipe"
    }
  )
  const output = `${await new Response(process_Test.stdout).text()}${await new Response(process_Test.stderr).text()}`
  const code = await process_Test.exited
  const failed = output.split("\n").filter((line) => line.startsWith("(fail)"))
  const count_Held = Number(output.match(/^ *(\d+) pass$/m)?.[1] ?? "0")
  console.log(`in Bun: ${files_Properties.length} files of properties, ${inputs} inputs each property, ${count_Held} held${failed.length === 0 ? "" : `, ${failed.length} failed`}${code !== 0 && failed.length === 0 ? `, the tests stopped, exit code ${code}` : ""}`)
  for (const line of failed) console.log(`  ${line.slice(
    0,
    160
  )}`)
}

interface _Api___ranOf__Browser_ {
  example: string
}

// the browser's fuzz on an example, from a fresh seed, as a sweep runs it,
// what it finds said, to run again by its seed, but not kept, as `bun run
// fuzz browser` keeps it
async function ranOf__Browser({
  example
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
        COVERAGE_DIR: dirKept
      },
      stdout: "pipe",
      stderr: "pipe"
    }
  )
  const output = await new Response(process_Fuzz.stdout).text()
  await process_Fuzz.exited
  const count_Held = output.split("\n").filter((line) => line.startsWith("{\"seed\"") && line.includes("\"held\":true")).length
  console.log(`in Chromium, ${example}, from seed ${seed}: ${count_Held} of ${seedsBrowser} runs held`)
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
    const where = wheresCoverage.find((where_Each) => file.startsWith(`${where_Each}-`))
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

interface _Api___said__Coverage_ {
  coverages: _Coverages_Where_
  coverage_All: CoverageMap
  paths: Array<string>
  paths_Loaded: Set<string>
  isBrowser: boolean
}

// each part, together, and each of its files: the share of its lines, its
// branches and its functions reached, and with browser, of its branches
// where each reached them; everything together; and the files nothing
// loaded
function said__Coverage({
  coverages,
  coverage_All,
  paths,
  paths_Loaded,
  isBrowser
}: _Api___said__Coverage_): void {
  const width_Name = Math.max(...paths.map((path) => relative(
    dirProject,
    path
  ).length)) + 2
  const header_Where = isBrowser
    ? `  ${"Bun".padStart(8)}  ${"Chromium".padStart(8)}`
    : ""
  console.log(`\n${"".padEnd(width_Name)}${"lines".padStart(8)}${"branches".padStart(10)}${"functions".padStart(11)}${isBrowser ? "   branches in" : ""}`)
  if (isBrowser) console.log(`${"".padEnd(width_Name + 29)}${header_Where}`)
  const parts = [...new Set(paths.map((path) => dirname(path)))]
  for (const part of parts) {
    const paths_Part = paths.filter((path) => dirname(path) === part)
    console.log(rowOf__Summaries({
      name: relative(
        dirProject,
        part
      ),
      width_Name,
      summary_All: summaryOf__Paths({
        coverage: coverage_All,
        paths: paths_Part
      }),
      summaries_Where: isBrowser
        ? wheresCoverage.map((where) => summaryOf__Paths({
          coverage: coverages[where],
          paths: paths_Part
        }))
        : []
    }))
    for (const path of paths_Part) {
      console.log(rowOf__Summaries({
        name: `  ${relative(
          part,
          path
        )}`,
        width_Name,
        summary_All: coverage_All.fileCoverageFor(path).toSummary(),
        summaries_Where: isBrowser
          ? wheresCoverage.map((where) => coverages[where].fileCoverageFor(path).toSummary())
          : []
      }))
    }
  }
  console.log(rowOf__Summaries({
    name: "everything",
    width_Name,
    summary_All: summaryOf__Paths({
      coverage: coverage_All,
      paths
    }),
    summaries_Where: isBrowser
      ? wheresCoverage.map((where) => summaryOf__Paths({
        coverage: coverages[where],
        paths
      }))
      : []
  }))
  const paths_Unloaded = paths.filter((path) => !paths_Loaded.has(path))
  console.log(`\nloaded by nothing, ${paths_Unloaded.length} files:`)
  for (const path of paths_Unloaded) console.log(`  ${relative(
    dirProject,
    path
  )}`)
}

interface _Api___rowOf__Summaries_ {
  name: string
  width_Name: number
  summary_All: CoverageSummary
  summaries_Where: Array<CoverageSummary>
}

function rowOf__Summaries({
  name,
  width_Name,
  summary_All,
  summaries_Where
}: _Api___rowOf__Summaries_): string {
  return [
    name.padEnd(width_Name),
    shareOf__Totals(summary_All.lines).padStart(8),
    shareOf__Totals(summary_All.branches).padStart(10),
    shareOf__Totals(summary_All.functions).padStart(11),
    ...summaries_Where.map((summary_Where) => `  ${shareOf__Totals(summary_Where.branches).padStart(8)}`)
  ].join("")
}

// the share reached, rounded down, so only all of it says 100%; a dash where
// there's nothing to reach
function shareOf__Totals(
  totals: Totals
): string {
  return totals.total === 0
    ? "—"
    : `${Math.floor(100 * totals.covered / totals.total)}%`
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

if (import.meta.main) {
  const [
    inputs,
    browser
  ] = process.argv.slice(2)
  if (inputs === undefined || !/^[1-9]\d*$/.test(inputs) || (browser !== undefined && browser !== "browser")) {
    console.log("bun run coverage <inputs> [browser]")
    process.exit(1)
  }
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
      inputs
    }),
    ...(browser === "browser"
      ? examplesBrowser.map((example) => ranOf__Browser({
        example
      }))
      : [])
  ])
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
  said__Coverage({
    coverages,
    coverage_All,
    paths: paths_Running,
    paths_Loaded,
    isBrowser: browser === "browser"
  })
  console.log(`\nleft out, ${paths.length - paths_Running.length} files that only declare types or say them again, nothing in them to run`)
  console.log(`\nthe report: ${relative(
    process.cwd(),
    join(
      dirReport,
      "index.html"
    )
  )}, and its lcov.info beside it`)
}
