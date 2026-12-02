import {
  existsSync,
  mkdirSync,
  readdirSync,
  readFileSync,
  writeFileSync
} from "node:fs"
import { join } from "node:path"

export {
  filesOf__Properties,
  examplesBrowser
}

// doctor fuzzed at length, as FUZZING.md's fifth layer: for as many minutes as
// it's given, round after round, every property the suite fuzzes runs with far
// more inputs than the suite's budget, from a fresh seed each round, said, so
// a round runs again by FUZZ_SEED, what's kept not tried, so each round looks
// somewhere new, where the suite runs from fixed seeds; each failure, shrunk,
// kept in tests/corpus/ where none of its shape is, so the suite tries it from
// then on. With browser, each round also runs the browser's fuzz once on each
// example, from a fresh seed, shrunk, each finding kept in
// tests/corpus/browser/ where none of its kind and shape is, to run again by
// `bun tests/browser/fuzz.ts <example> replay <file>`. At the end, what was
// found, by property, each shape once, and how many times.
//
// bun run fuzz <minutes> [browser]

interface _Found_Fuzz_ {
  name: string
  message: string
}

interface _Finding_Browser_ {
  seed: number
  width: number
  kind: string
  detail: string
  steps: Array<string>
  actions: string
}

const dirProject = join(
  import.meta.dir,
  ".."
)

const dirCorpus = join(
  dirProject,
  "tests",
  "corpus"
)

// every file of the suite's that fuzzes a property, checkedFuzz's, so a
// property added is fuzzed at length as soon as it's in the suite
function filesOf__Properties(): Array<string> {
  return readdirSync(join(
    dirProject,
    "tests"
  )).filter((file) => file.endsWith(".test.ts") && readFileSync(
    join(
      dirProject,
      "tests",
      file
    ),
    "utf8"
  ).match(/checkedFuzz(_Async)?\(/) !== null).map((file) => `tests/${file}`)
}

const examplesBrowser = [
  "javascript",
  "markdown"
]

const runsRound = 2000

// every file kept, by its path under the corpus
function keptOf__Corpus(): Set<string> {
  if (!existsSync(dirCorpus)) return new Set()
  return new Set(readdirSync(
    dirCorpus,
    {
      recursive: true
    }
  ).map((path) => String(path)).filter((path) => path.endsWith(".json")))
}

interface _Api___roundOf__Properties_ {
  count_Round: number
}

// a round of every property, at length, from a fresh seed; whether every
// one held
async function roundOf__Properties({
  count_Round
}: _Api___roundOf__Properties_): Promise<boolean> {
  const files_Properties = filesOf__Properties()
  const seed = Math.floor(Math.random() * 2_147_483_647)
  const process_Test = Bun.spawn(
    [
      "bun",
      "test",
      ...files_Properties
    ],
    {
      cwd: dirProject,
      env: {
        ...process.env,
        FUZZ_RUNS: `${runsRound}`,
        FUZZ_SEED: `${seed}`,
        FUZZ_KEEP: "1",
        FUZZ_CORPUS: "0"
      },
      stdout: "pipe",
      stderr: "pipe"
    }
  )
  const output = `${await new Response(process_Test.stdout).text()}${await new Response(process_Test.stderr).text()}`
  const code = await process_Test.exited
  const failed = output.split("\n").filter((line) => line.startsWith("(fail)"))
  console.log(`round ${count_Round}, seed ${seed}: ${files_Properties.length} files, ${runsRound} runs each property, ${failed.length === 0 ? "every one held" : `${failed.length} failed`}`)
  for (const line of failed) console.log(`  ${line.slice(0, 160)}`)
  return code === 0
}

interface _Api___roundOf__Browser_ {
  example: string
}

// the browser's fuzz once on an example, from a fresh seed, shrunk; its
// finding kept where none of its kind and shape is
async function roundOf__Browser({
  example
}: _Api___roundOf__Browser_): Promise<void> {
  const seed = Math.floor(Math.random() * 1_000_000)
  const process_Fuzz = Bun.spawn(
    [
      "bun",
      "tests/browser/fuzz.ts",
      example,
      `${seed}`,
      "1",
      "150",
      "shrink"
    ],
    {
      cwd: dirProject,
      stdout: "pipe",
      stderr: "pipe"
    }
  )
  const output = await new Response(process_Fuzz.stdout).text()
  await process_Fuzz.exited
  const findings = [...output.matchAll(/\{\n "seed"[\s\S]*?\n\}/g)].map((match) => JSON.parse(match[0]) as _Finding_Browser_)
  if (findings.length === 0) {
    console.log(`  browser, ${example}, seed ${seed}: held`)
    return
  }
  const dir_Browser = join(
    dirCorpus,
    "browser"
  )
  mkdirSync(
    dir_Browser,
    {
      recursive: true
    }
  )
  const shapes_Kept = readdirSync(dir_Browser).filter((file) => file.endsWith(".json")).map((file) => {
    const kept = JSON.parse(readFileSync(
      join(
        dir_Browser,
        file
      ),
      "utf8"
    )) as _Finding_Browser_
    return shapeOf__Finding(kept)
  })
  for (const finding of findings) {
    console.log(`  browser, ${example}, seed ${seed}: ${finding.kind}, ${finding.detail.slice(
      0,
      120
    )}`)
    if (shapes_Kept.includes(shapeOf__Finding(finding))) continue
    writeFileSync(
      join(
        dir_Browser,
        `${example}-${finding.seed}.json`
      ),
      `${JSON.stringify(
        {
          ...finding,
          example,
          actions: JSON.parse(finding.actions)
        },
        null,
        1
      )}\n`
    )
  }
}

// a browser finding's shape: its kind, and its detail with its words in
// quotes and its numbers left out
function shapeOf__Finding(
  finding: _Finding_Browser_
): string {
  return `${finding.kind} ${finding.detail.replace(
    /"[^"]*"/g,
    "\"…\""
  ).replace(
    /\d+/g,
    "#"
  )}`
}

interface _Api___foundOf__Kept_ {
  paths: Array<string>
}

// what was kept, said
function foundOf__Kept({
  paths
}: _Api___foundOf__Kept_): Array<_Found_Fuzz_> {
  return paths.map((path) => {
    const kept = JSON.parse(readFileSync(
      join(
        dirCorpus,
        path
      ),
      "utf8"
    )) as {
      message?: string
      kind?: string
      detail?: string
    }
    return {
      name: path,
      message: (kept.message ?? `${kept.kind}: ${kept.detail}`).split("\n")[0]?.slice(
        0,
        240
      ) ?? ""
    }
  })
}

if (import.meta.main) {
  const [
    minutes,
    browser
  ] = process.argv.slice(2)
  if (minutes === undefined || Number.isNaN(Number(minutes)) || (browser !== undefined && browser !== "browser")) {
    console.log("bun run fuzz <minutes> [browser]")
    process.exit(1)
  }
  const at_End = Date.now() + Number(minutes) * 60_000
  const kept_Before = keptOf__Corpus()
  let count_Round = 0
  while (Date.now() < at_End) {
    count_Round = count_Round + 1
    await roundOf__Properties({
      count_Round
    })
    if (browser === "browser") {
      for (const example of examplesBrowser) {
        if (Date.now() >= at_End) break
        await roundOf__Browser({
          example
        })
      }
    }
  }
  const kept_New = [...keptOf__Corpus()].filter((path) => !kept_Before.has(path))
  console.log(`${count_Round} rounds in ${minutes} minutes; ${kept_New.length === 0 ? "nothing new kept" : `${kept_New.length} new, kept in tests/corpus/, failing the suite till they're fixed:`}`)
  for (const found of foundOf__Kept({
    paths: kept_New
  })) console.log(`  ${found.name}: ${found.message}`)
}
