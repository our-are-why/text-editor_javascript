import { join } from "node:path"
import {
  existsSync,
  readFileSync,
  writeFileSync,
  mkdirSync
} from "node:fs"
import {
  readOf__Structure,
  type _Module_Structure_,
  type _Kind_Unit_,
  type _Reading_Structure_
} from "../source/core/documents/index.ts"
import { MODULE_STRUCTURE as moduleTypeScript } from "../structures/typescript.ts"
import { MODULE_STRUCTURE as moduleTsx } from "../structures/tsx.ts"
import { MODULE_STRUCTURE as moduleMarkdown } from "../structures/markdown.ts"
import { MODULE_STRUCTURE as moduleJson } from "../structures/json.ts"
import { issuesOf } from "../tests/held.ts"
import { costOf__Reading } from "../tests/cost.ts"

// doctor's reading by structure measured on this repository's own history:
// every commit's change to a file of a kind doctor has a module for, both
// sides read by that module, held to what any reading must hold, as the
// properties hold theirs, tests/held.ts; and counted, the files read, those
// passed over as a side doesn't parse, the units by kind, the rewritten,
// pairs sharing too little to be edited, and how long each took. What's
// found wanting is listed with its commit and file, to be read again by
// hand. Each reading's cost, tests/cost.ts, kept by its commit and file in
// .coverage/measure-structure.json, and those read before compared, a
// ratchet: what a change to how a reading's matched does to the same
// readings, apart from the history's growing, the dearer named. And, asked,
// each read the other way, after to before, which should be the first's
// mirror, taken out for put in and moved out for moved in; where it isn't,
// a choice decided by which side's which, not by the change, counted and
// named. bun scripts/measureStructure.ts [the newest commits to read, all
// if none, 0] [symmetry]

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
// a reading's mirror, read the other way: its kinds and its parts' roles
const kindsMirrored: { [Kind in _Kind_Unit_]: string } = {
  NEW: "REMOVED",
  REMOVED: "NEW",
  EDITED: "EDITED",
  REWRITTEN: "REWRITTEN",
  MOVED: "MOVED"
}
const rolesMirrored: { [role: string]: string } = {
  TAKEN_OUT: "PUT_IN",
  PUT_IN: "TAKEN_OUT",
  MOVED_OUT: "MOVED_IN",
  MOVED_IN: "MOVED_OUT"
}
const dirRoot = join(import.meta.dir, "..")
const countMost = Number(process.argv[2] ?? "0")
const revisions = (await Bun.$`git -C ${dirRoot} rev-list --no-merges HEAD`.text()).trim().split("\n")
const revisionsRead = countMost > 0 ? revisions.slice(0, countMost) : revisions
const isSymmetry = process.argv[3] === "symmetry"
const pathCosts = join(dirRoot, ".coverage", "measure-structure.json")
const costsKept: { [key: string]: number } = existsSync(pathCosts) ? JSON.parse(readFileSync(pathCosts, "utf8")).costs : {}
const costs: { [key: string]: number } = {}
const asymmetries: Array<_Asymmetry_Measure_> = []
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
      costs[`${revision.slice(0, 7)} ${path}`] = costOf__Reading({
        reading,
        text_Before: textBefore,
        text_After: textAfter
      }).cost
      if (isSymmetry) {
        const count = countOf__Asymmetry({
          reading,
          reading_Reversed: readOf__Structure({
            module_Structure: moduleStructure,
            text_Before: textAfter,
            text_After: textBefore
          })
        })
        if (count > 0) {
          asymmetries.push({
            revision: revision.slice(0, 7),
            path,
            count
          })
        }
      }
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
const keysCompared = Object.keys(costs).filter((key) => key in costsKept)
const deltas = keysCompared.map((key) => ({
  key,
  before: costsKept[key]!,
  now: costs[key]!
})).filter((delta) => delta.now !== delta.before)
mkdirSync(
  join(
    dirRoot,
    ".coverage"
  ),
  {
    recursive: true
  }
)
writeFileSync(
  pathCosts,
  JSON.stringify({
    costs: {
      ...costsKept,
      ...costs
    }
  })
)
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
  found: founds.length,
  cost: {
    total: Object.values(costs).reduce((sum, cost) => sum + cost, 0),
    compared: keysCompared.length,
    before: keysCompared.reduce((sum, key) => sum + costsKept[key]!, 0),
    now: keysCompared.reduce((sum, key) => sum + costs[key]!, 0),
    dearer: deltas.filter((delta) => delta.now > delta.before).length,
    cheaper: deltas.filter((delta) => delta.now < delta.before).length
  },
  ...isSymmetry
    ? {
      asymmetric: asymmetries.length
    }
    : {}
}, null, 2))
for (const found of founds) console.log(`${found.revision} ${found.path}: ${found.issues.join("; ")}`)
for (const delta of deltas.filter((each) => each.now > each.before).toSorted((delta, other) => (other.now - other.before) - (delta.now - delta.before)).slice(0, 10)) console.log(`dearer ${delta.key}: ${delta.before} to ${delta.now}`)
for (const asymmetry of asymmetries.toSorted((asymmetry, other) => other.count - asymmetry.count).slice(0, 10)) console.log(`asymmetric ${asymmetry.revision} ${asymmetry.path}: ${asymmetry.count} units not the other way's mirror`)

interface _Asymmetry_Measure_ {
  revision: string
  path: string
  count: number
}

interface _Api___countOf__Asymmetry_ {
  reading: _Reading_Structure_
  reading_Reversed: _Reading_Structure_
}

// how many units of a reading, and of the reading the other way, aren't
// each other's mirror: the first's sides swapped, taken out for put in,
// moved out for moved in, new for removed
function countOf__Asymmetry({
  reading,
  reading_Reversed
}: _Api___countOf__Asymmetry_): number {
  const mirrors = reading.units.map((unit) => summaryOf__Unit({
    kind: kindsMirrored[unit.kind],
    type: unit.type,
    parts: unit.parts.map((part) => `${part.side === "BEFORE" ? "AFTER" : "BEFORE"} ${rolesMirrored[part.role]} ${part.from} ${part.to}`)
  }))
  const reversed = reading_Reversed.units.map((unit) => summaryOf__Unit({
    kind: unit.kind,
    type: unit.type,
    parts: unit.parts.map((part) => `${part.side} ${part.role} ${part.from} ${part.to}`)
  }))
  const unmatched = [...reversed]
  let count = 0
  for (const mirror of mirrors) {
    const index = unmatched.indexOf(mirror)
    if (index === -1) count += 1
    else unmatched.splice(index, 1)
  }
  return count + unmatched.length
}

interface _Api___summaryOf__Unit_ {
  kind: string
  type: string
  parts: Array<string>
}

function summaryOf__Unit({
  kind,
  type,
  parts
}: _Api___summaryOf__Unit_): string {
  return `${kind} ${type} ${parts.toSorted().join("; ")}`
}

