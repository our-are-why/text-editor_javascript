import type { BunPlugin } from "bun"
import { randomUUID } from "node:crypto"
import { join } from "node:path"
import {
  createInstrumenter,
  type Instrumenter
} from "istanbul-lib-instrument"
import type { CoverageMapData } from "istanbul-lib-coverage"

export {
  dirProject,
  regexpSource,
  pluginCoverage,
  instrumenterOf__Path,
  type _Where_Coverage_,
  type _Kind_Coverage_,
  coverageOf__Global,
  kept__Coverage
}

// doctor's source counted as it runs, for `bun run coverage`: each file under
// source/, and VS Code's adapter's under vscode/, as it's loaded, given
// istanbul's counters, for its statements, its branches, each way of each,
// and its functions; parsed by Babel's TypeScript parser, so what's counted
// is the TypeScript as written, at its own lines and columns, Bun transpiling
// what's given back as it would the file. In Bun, through the tests' preload,
// preloadCoverage.ts; in Chromium, through the playground's bundle, as
// servePlayground serves it covering. What's counted is in
// globalThis.__coverage__, which each writer keeps in a file of its own in
// COVERAGE_DIR, for scripts/coverage.ts to put together, as what
// instrumentPaths.ts traces is kept beside it

const dirProject = join(
  import.meta.dir,
  ".."
)

const dirSource = join(
  dirProject,
  "source"
)

const dirVsCode = join(
  dirProject,
  "vscode"
)

// a file of doctor's own, under source/ or vscode/, as pathsOf__Doctor in
// scripts/coverage.ts lists them
const regexpSource = new RegExp(`^(${[
  dirSource,
  dirVsCode
].map((dir) => dir.replace(
  /[.*+?^${}()|[\]\\]/g,
  "\\$&"
)).join("|")})/.*\\.tsx?$`)

const pluginCoverage: BunPlugin = {
  name: "coverage",
  setup(build) {
    build.onLoad(
      {
        filter: regexpSource
      },
      async ({
        path
      }) => ({
        contents: instrumenterOf__Path(path).instrumentSync(
          await Bun.file(path).text(),
          path
        ),
        loader: path.endsWith(".tsx") ? "tsx" : "ts"
      })
    )
  }
}

// the counters kept on globalThis, found there without a function made from
// a string, so a page's content security can't refuse them
const optionsInstrumenter = {
  esModules: true,
  coverageVariable: "__coverage__",
  coverageGlobalScope: "globalThis",
  coverageGlobalScopeFunc: false
}

const instrumenterTs = createInstrumenter({
  ...optionsInstrumenter,
  parserPlugins: [
    "typescript"
  ]
})

const instrumenterTsx = createInstrumenter({
  ...optionsInstrumenter,
  parserPlugins: [
    "typescript",
    "jsx"
  ]
})

// a file's instrumenter: JSX parsed only where there's JSX, as a .ts file's
// casts, `<Type>value`, read as JSX would fail
function instrumenterOf__Path(
  path: string
): Instrumenter {
  return path.endsWith(".tsx")
    ? instrumenterTsx
    : instrumenterTs
}

// where it was counted: the tests, in Bun, or the playground, in Chromium
type _Where_Coverage_ = "BUN" | "CHROMIUM"

// what was counted: istanbul's counters, lines, branches and functions; or
// what each input traced, tracePaths.ts's, paths and conditions
type _Kind_Coverage_ = "COUNTED" | "TRACED"

interface _Global_Coverage_ {
  __coverage__?: CoverageMapData
}

// what's been counted in this process so far, nothing where nothing's been
// loaded instrumented
function coverageOf__Global(): CoverageMapData {
  return (globalThis as _Global_Coverage_).__coverage__ ?? {}
}

interface _Api___kept__Coverage_ {
  kind: _Kind_Coverage_
  where: _Where_Coverage_
  kept: object
}

// what was counted or traced, kept in COVERAGE_DIR in a file of its own,
// named by what it is and where it was; nothing kept where nothing's being
async function kept__Coverage({
  kind,
  where,
  kept
}: _Api___kept__Coverage_): Promise<void> {
  const dir_Coverage = process.env["COVERAGE_DIR"]
  if (dir_Coverage === undefined) return
  await Bun.write(
    join(
      dir_Coverage,
      `${kind}-${where}-${randomUUID()}.json`
    ),
    JSON.stringify(kept)
  )
}
