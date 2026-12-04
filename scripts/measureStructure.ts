import { join } from "node:path"
import {
  readOf__Structure,
  type _Module_Structure_,
  type _Kind_Unit_
} from "../source/core/documents/index.ts"
import { MODULE_STRUCTURE as moduleTypeScript } from "../structures/typescript.ts"
import { MODULE_STRUCTURE as moduleTsx } from "../structures/tsx.ts"
import { MODULE_STRUCTURE as moduleMarkdown } from "../structures/markdown.ts"
import { MODULE_STRUCTURE as moduleJson } from "../structures/json.ts"
import { issuesOf } from "../tests/held.ts"

// doctor's reading by structure measured on this repository's own history:
// every commit's change to a file of a kind doctor has a module for, both
// sides read by that module, held to what any reading must hold, as the
// properties hold theirs, tests/held.ts; and counted, the files read, those
// passed over as a side doesn't parse, the units by kind, the rewritten,
// pairs sharing too little to be edited, and how long each took. What's
// found wanting is listed with its commit and file, to be read again by
// hand. bun scripts/measureStructure.ts [the newest commits to read, all
// if none]

interface _Found_Measure_ {
  revision: string
  path: string
  issues: Array<string>
}

const modulesByExtension: { [extension: string]: _Module_Structure_ } = {
  ts: moduleTypeScript,
  tsx: moduleTsx,
  md: moduleMarkdown,
  json: moduleJson
}
const dirRoot = join(import.meta.dir, "..")
const countMost = Number(process.argv[2] ?? "0")
const revisions = (await Bun.$`git -C ${dirRoot} rev-list --no-merges HEAD`.text()).trim().split("\n")
const revisionsRead = countMost > 0 ? revisions.slice(0, countMost) : revisions
const counts = {
  read: 0,
  passedOver: 0,
  same: 0,
  units: 0
}
const countsByKind: { [Kind in _Kind_Unit_]: number } = {
  NEW: 0,
  REMOVED: 0,
  EDITED: 0,
  REWRITTEN: 0,
  MOVED: 0
}
const timesMs: Array<number> = []
const founds: Array<_Found_Measure_> = []
const slowest = {
  ms: 0,
  revision: "",
  path: ""
}
const started = performance.now()
for (const revision of revisionsRead) {
  const parents = (await Bun.$`git -C ${dirRoot} rev-list --parents -n 1 ${revision}`.text()).trim().split(" ")
  if (parents.length < 2) continue
  const changed = (await Bun.$`git -C ${dirRoot} diff-tree --no-commit-id -r --name-status ${revision}`.text()).trim().split("\n")
  for (const line of changed) {
    const [
      status,
      path
    ] = line.split("\t")
    if (status !== "M" || path === undefined) continue
    const moduleStructure = modulesByExtension[path.slice(path.lastIndexOf(".") + 1)]
    if (moduleStructure === undefined) continue
    const textBefore = await Bun.$`git -C ${dirRoot} show ${`${revision}~1:${path}`}`.text()
    const textAfter = await Bun.$`git -C ${dirRoot} show ${`${revision}:${path}`}`.text()
    if (textBefore === textAfter) {
      counts.same += 1
      continue
    }
    if (moduleStructure.problemsOf(textBefore).length > 0 || moduleStructure.problemsOf(textAfter).length > 0) {
      counts.passedOver += 1
      continue
    }
    const startedRead = performance.now()
    let issues: Array<string>
    try {
      const reading = readOf__Structure({
        module_Structure: moduleStructure,
        text_Before: textBefore,
        text_After: textAfter
      })
      const ms = performance.now() - startedRead
      timesMs.push(ms)
      if (ms > slowest.ms) {
        slowest.ms = ms
        slowest.revision = revision
        slowest.path = path
      }
      counts.units += reading.units.length
      for (const unit of reading.units) countsByKind[unit.kind] += 1
      issues = [
        ...reading.units.some((unit) => unit.parts.length === 0) ? ["a unit with no parts"] : [],
        ...issuesOf(
          textBefore,
          textAfter,
          reading
        )
      ]
    }
    catch (error) {
      issues = [`it threw: ${error instanceof Error ? error.message : String(error)}`]
    }
    counts.read += 1
    if (issues.length > 0) {
      founds.push({
        revision: revision.slice(0, 7),
        path,
        issues
      })
    }
  }
}
const timesSorted = timesMs.toSorted((
  time,
  timeOther
) => time - timeOther)
const percentileOf = (share: number) => Math.round(timesSorted[Math.min(timesSorted.length - 1, Math.floor(share * timesSorted.length))] ?? 0)
console.log(JSON.stringify({
  commits: revisionsRead.length,
  files: counts,
  units: countsByKind,
  msRead: {
    p50: percentileOf(0.5),
    p95: percentileOf(0.95),
    most: Math.round(slowest.ms),
    mostAt: `${slowest.revision.slice(0, 7)} ${slowest.path}`
  },
  seconds: Math.round((performance.now() - started) / 1000),
  found: founds.length
}, null, 2))
for (const found of founds) console.log(`${found.revision} ${found.path}: ${found.issues.join("; ")}`)
