export {
  _Tracer_Paths_,
  type _Input_Tracer_,
  type _Frame_Tracer_,
  type _Opened_Decision_,
  _Tally_Paths_,
  type _Kind_Paths_,
  kindsPaths,
  type _Keys_Kind_,
  type _Kept_Paths_,
  type _Property_Paths_,
  type _Species_Paths_,
  type _Decision_Paths_,
  type _Page_Paths_,
  tracerOf__Global
}

// what each input of a property does, traced, for `bun run coverage`: doctor's
// source, as instrumentPaths.ts gives it back, calls this on entering and
// leaving each function, on each way each branch goes, and on each part of
// each decision, an && or || of conditions. It keeps a call stack of its
// own, each call's context the stack that made it, a recursion said once; and,
// while an input's open, as checkedFuzz opens one around each input it runs,
// or a page for its whole life, what the input reached, of six kinds: the
// branches it took; the combinations of conditions its decisions went by;
// the pairs of branches taken one after the other in a call; each branch in
// the context it was taken in; each call's path, its function, its context,
// the branches it took and roughly how often each, as a fuzzer buckets them;
// and the input's own path, every call's together. Each kind counted by how
// many inputs reached each of its own, so how many were reached once and
// twice estimates how many more there are to reach. And, whatever's open,
// each decision's combinations seen, for its conditions' coverage. In Bun
// and in a page alike, so nothing of either's own is used

// the tracer's methods take what the generated code gives them, each call an
// options object as any function's are
class _Tracer_Paths_ {
  tally: _Tally_Paths_
  input: _Input_Tracer_
  frames: Array<_Frame_Tracer_>
  openeds: Array<_Opened_Decision_>
  hashes_Function: Map<string, Array<number>>

  constructor() {
    this.tally = new _Tally_Paths_()
    this.input = {
      kind: "NONE"
    }
    this.frames = []
    this.openeds = []
    this.hashes_Function = new Map()
    const name_Page = (globalThis as _Global_Tracer_).__paths_input__
    if (name_Page !== undefined) {
      this.started({
        name: name_Page
      })
    }
  }

  started({
    name
  }: _Api___started__Tracer_Paths_): void {
    this.ended()
    this.openeds = []
    this.input = {
      kind: "OPEN",
      name,
      keys: keysOf__Nothing()
    }
  }

  ended(): void {
    const input = this.input
    if (input.kind === "NONE") return
    input.keys.INPUTS.add(hashOf__Text([...input.keys.CALLS].sort().join("\n")))
    this.tally.counted({
      name: input.name,
      keys: input.keys
    })
    this.input = {
      kind: "NONE"
    }
    this.openeds = []
  }

  enter({
    fn
  }: _Api___enter__Tracer_Paths_): number {
    const depth = this.frames.length
    const frame_Parent = this.frames[depth - 1]
    const hashes = frame_Parent === undefined
      ? hashesOf__Seed()
      : frame_Parent.fn === fn
        ? frame_Parent.hashes
        : mixedOf__Hashes({
          hashes: frame_Parent.hashes,
          hashes_Other: this.hashesOf(fn)
        })
    this.frames.push({
      fn,
      hashes,
      context: `${hashes[0]?.toString(36)}.${hashes[1]?.toString(36)}`,
      counts: new Map(),
      last: "^"
    })
    return depth
  }

  leave({
    depth
  }: _Api___leave__Tracer_Paths_): void {
    while (this.frames.length > depth) {
      const frame = this.frames.pop()
      if (frame !== undefined) this.finished(frame)
    }
  }

  arm({
    fn,
    id
  }: _Api___arm__Tracer_Paths_): void {
    if (this.input.kind === "OPEN") this.input.keys.BRANCHES.add(id)
    this.reached({
      fn,
      element: id
    })
  }

  nullish({
    fn,
    id,
    value
  }: _Api___nullish__Tracer_Paths_): unknown {
    this.arm({
      fn,
      id: `${id}:${value === null || value === undefined ? "R" : "L"}`
    })
    return value
  }

  open({
    decision,
    leaves
  }: _Api___open__Tracer_Paths_): void {
    this.openeds.push({
      decision,
      vector: Array.from(
        {
          length: leaves
        },
        () => "-"
      )
    })
  }

  cond({
    decision,
    index,
    value
  }: _Api___cond__Tracer_Paths_): unknown {
    const opened = this.openeds.findLast((opened_Each) => opened_Each.decision === decision)
    if (opened !== undefined) opened.vector[index] = value ? "T" : "F"
    return value
  }

  decided({
    fn,
    decision,
    value
  }: _Api___decided__Tracer_Paths_): unknown {
    const index = this.openeds.findLastIndex((opened_Each) => opened_Each.decision === decision)
    if (index < 0) return value
    const opened = this.openeds[index]
    this.openeds.splice(
      index,
      1
    )
    if (opened === undefined) return value
    const combination = `${opened.vector.join("")}:${value ? "T" : "F"}`
    this.tally.seen({
      decision,
      leaves: opened.vector.length,
      combination
    })
    const element = `${decision}=${combination}`
    if (this.input.kind === "OPEN") this.input.keys.CONDITIONS.add(element)
    this.reached({
      fn,
      element
    })
    return value
  }

  // what a page traced, its one input ended, for the browser tests' harness
  // to count with its other runs
  endedOf__Page(): _Page_Paths_ {
    const input = this.input
    const name = input.kind === "OPEN" ? input.name : ""
    const keys = input.kind === "OPEN" ? input.keys : keysOf__Nothing()
    this.ended()
    return {
      name,
      keys: arraysOf__Keys(keys),
      decisions: this.tally.kept().decisions
    }
  }

  hashesOf(
    fn: string
  ): Array<number> {
    const hashes_Known = this.hashes_Function.get(fn)
    if (hashes_Known !== undefined) return hashes_Known
    const hashes = hashesOf__Text(fn)
    this.hashes_Function.set(
      fn,
      hashes
    )
    return hashes
  }

  // what a branch or a decision's combination reached in the call it's in,
  // the nearest of its own function's on the stack, as an async function's
  // calls interleave; where there's none, as at a module's top, in no call
  reached({
    fn,
    element
  }: _Api___reached__Tracer_Paths_): void {
    const frame = this.frames.findLast((frame_Each) => frame_Each.fn === fn)
    if (frame === undefined) return
    frame.counts.set(
      element,
      (frame.counts.get(element) ?? 0) + 1
    )
    if (this.input.kind === "OPEN") {
      this.input.keys.PAIRS.add(`${frame.last}>${element}`)
      this.input.keys.CONTEXTS.add(`${element}@${frame.context}`)
    }
    frame.last = element
  }

  finished(
    frame: _Frame_Tracer_
  ): void {
    if (this.input.kind === "NONE") return
    const elements = [...frame.counts].map(([
      element,
      count
    ]) => `${element}:${bucketOf__Count(count)}`).sort()
    this.input.keys.CALLS.add(hashOf__Text(`${frame.fn}@${frame.context}|${elements.join(",")}`))
  }
}

// an input open, its name, its property's, and what it's reached; or none
type _Input_Tracer_ = _NONE_Input_Tracer_ | _OPEN_Input_Tracer_

interface _NONE_Input_Tracer_ {
  kind: "NONE"
}

interface _OPEN_Input_Tracer_ {
  kind: "OPEN"
  name: string
  keys: _Sets_Kind_
}

// a call on the stack: its function, the hashes of its context, said as
// text, what it's reached and how often, and the last thing it reached
interface _Frame_Tracer_ {
  fn: string
  hashes: Array<number>
  context: string
  counts: Map<string, number>
  last: string
}

// a decision being made, its conditions' values as they're found, - for one
// never evaluated, as && and || stop as soon as they know
interface _Opened_Decision_ {
  decision: string
  vector: Array<string>
}

interface _Global_Tracer_ {
  __paths__?: _Tracer_Paths_
  __paths_input__?: string
}

interface _Api___started__Tracer_Paths_ {
  name: string
}

interface _Api___enter__Tracer_Paths_ {
  fn: string
}

interface _Api___leave__Tracer_Paths_ {
  depth: number
}

interface _Api___arm__Tracer_Paths_ {
  fn: string
  id: string
}

interface _Api___nullish__Tracer_Paths_ {
  fn: string
  id: string
  value: unknown
}

interface _Api___open__Tracer_Paths_ {
  decision: string
  leaves: number
}

interface _Api___cond__Tracer_Paths_ {
  decision: string
  index: number
  value: unknown
}

interface _Api___decided__Tracer_Paths_ {
  fn: string
  decision: string
  value: unknown
}

interface _Api___reached__Tracer_Paths_ {
  fn: string
  element: string
}

// what's counted for each property: how many inputs reached each of each
// kind, how many of each kind had been reached after each input; and each
// decision's combinations seen, whatever ran them
class _Tally_Paths_ {
  properties: Map<string, _Counted_Property_>
  decisions: Map<string, _Seen_Decision_>

  constructor() {
    this.properties = new Map()
    this.decisions = new Map()
  }

  counted({
    name,
    keys
  }: _Api___counted__Tally_Paths_): void {
    const property = this.properties.get(name) ?? propertyOf__Nothing()
    this.properties.set(
      name,
      property
    )
    property.inputs = property.inputs + 1
    for (const kind of kindsPaths) {
      const incidences = property.incidences[kind]
      for (const key of keys[kind]) {
        incidences.set(
          key,
          (incidences.get(key) ?? 0) + 1
        )
      }
      property.curves[kind].push(incidences.size)
    }
  }

  seen({
    decision,
    leaves,
    combination
  }: _Api___seen__Tally_Paths_): void {
    const seen = this.decisions.get(decision) ?? {
      leaves,
      combinations: new Set()
    }
    this.decisions.set(
      decision,
      seen
    )
    seen.combinations.add(combination)
  }

  seenAll(
    decisions: Array<_Decision_Paths_>
  ): void {
    for (const decision of decisions) {
      for (const combination of decision.combinations) {
        this.seen({
          decision: decision.id,
          leaves: decision.leaves,
          combination
        })
      }
    }
  }

  kept(): _Kept_Paths_ {
    return {
      properties: [...this.properties].map(([
        name,
        property
      ]) => ({
        name,
        inputs: property.inputs,
        species: speciesOf__Property(property)
      })),
      decisions: [...this.decisions].map(([
        id,
        seen
      ]) => ({
        id,
        leaves: seen.leaves,
        combinations: [...seen.combinations]
      }))
    }
  }
}

// what's traced, kind by kind
type _Kind_Paths_ = "BRANCHES" | "CONDITIONS" | "PAIRS" | "CONTEXTS" | "CALLS" | "INPUTS"

const kindsPaths: Array<_Kind_Paths_> = [
  "BRANCHES",
  "CONDITIONS",
  "PAIRS",
  "CONTEXTS",
  "CALLS",
  "INPUTS"
]

type _Sets_Kind_ = {
  [Kind in _Kind_Paths_]: Set<string>
}

type _Keys_Kind_ = {
  [Kind in _Kind_Paths_]: Array<string> | Set<string>
}

interface _Counted_Property_ {
  inputs: number
  incidences: _Incidences_Kind_
  curves: _Curves_Kind_
}

type _Incidences_Kind_ = {
  [Kind in _Kind_Paths_]: Map<string, number>
}

type _Curves_Kind_ = {
  [Kind in _Kind_Paths_]: Array<number>
}

interface _Seen_Decision_ {
  leaves: number
  combinations: Set<string>
}

interface _Api___counted__Tally_Paths_ {
  name: string
  keys: _Keys_Kind_
}

interface _Api___seen__Tally_Paths_ {
  decision: string
  leaves: number
  combination: string
}

// what's kept of a tally: each property's species, kind by kind, and each
// decision's combinations
interface _Kept_Paths_ {
  properties: Array<_Property_Paths_>
  decisions: Array<_Decision_Paths_>
}

interface _Property_Paths_ {
  name: string
  inputs: number
  species: _Species_Kind_
}

type _Species_Kind_ = {
  [Kind in _Kind_Paths_]: _Species_Paths_
}

// of one kind: how many were reached, how many by one input only, by two,
// and how many had been after each input
interface _Species_Paths_ {
  seen: number
  once: number
  twice: number
  curve: Array<number>
}

// a decision: its id, how many conditions it's made of, and each
// combination seen, its conditions' values, T, F or -, then its outcome
interface _Decision_Paths_ {
  id: string
  leaves: number
  combinations: Array<string>
}

// what a page traced in its one input, as its harness takes it
interface _Page_Paths_ {
  name: string
  keys: _Arrays_Kind_
  decisions: Array<_Decision_Paths_>
}

type _Arrays_Kind_ = {
  [Kind in _Kind_Paths_]: Array<string>
}

function keysOf__Nothing(): _Sets_Kind_ {
  return {
    BRANCHES: new Set(),
    CONDITIONS: new Set(),
    PAIRS: new Set(),
    CONTEXTS: new Set(),
    CALLS: new Set(),
    INPUTS: new Set()
  }
}

function arraysOf__Keys(
  keys: _Sets_Kind_
): _Arrays_Kind_ {
  return {
    BRANCHES: [...keys.BRANCHES],
    CONDITIONS: [...keys.CONDITIONS],
    PAIRS: [...keys.PAIRS],
    CONTEXTS: [...keys.CONTEXTS],
    CALLS: [...keys.CALLS],
    INPUTS: [...keys.INPUTS]
  }
}

function propertyOf__Nothing(): _Counted_Property_ {
  return {
    inputs: 0,
    incidences: {
      BRANCHES: new Map(),
      CONDITIONS: new Map(),
      PAIRS: new Map(),
      CONTEXTS: new Map(),
      CALLS: new Map(),
      INPUTS: new Map()
    },
    curves: {
      BRANCHES: [],
      CONDITIONS: [],
      PAIRS: [],
      CONTEXTS: [],
      CALLS: [],
      INPUTS: []
    }
  }
}

function speciesOf__Property(
  property: _Counted_Property_
): _Species_Kind_ {
  const speciesOf = (kind: _Kind_Paths_): _Species_Paths_ => {
    const counts = [...property.incidences[kind].values()]
    return {
      seen: counts.length,
      once: counts.filter((count) => count === 1).length,
      twice: counts.filter((count) => count === 2).length,
      curve: property.curves[kind]
    }
  }
  return {
    BRANCHES: speciesOf("BRANCHES"),
    CONDITIONS: speciesOf("CONDITIONS"),
    PAIRS: speciesOf("PAIRS"),
    CONTEXTS: speciesOf("CONTEXTS"),
    CALLS: speciesOf("CALLS"),
    INPUTS: speciesOf("INPUTS")
  }
}

// a context's two hashes, FNV's offset basis and another, so a collision of
// one is told apart by the other
function hashesOf__Seed(): Array<number> {
  return [
    0x811c9dc5,
    0x01000193
  ]
}

interface _Api___mixedOf__Hashes_ {
  hashes: Array<number>
  hashes_Other: Array<number>
}

// a context's hashes and a function's, mixed in order, so a stack's hashes
// say its functions in the order they were called
function mixedOf__Hashes({
  hashes,
  hashes_Other
}: _Api___mixedOf__Hashes_): Array<number> {
  return hashes.map((hash, index) => Math.imul(
    ((hash << 5) | (hash >>> 27)) ^ (hashes_Other[index] ?? 0),
    0x9e3779b1
  ) >>> 0)
}

// FNV-1a over a text's characters, twice from two bases
function hashesOf__Text(
  text: string
): Array<number> {
  let hash_First = 0x811c9dc5
  let hash_Second = 0x050c5d1f
  for (let index = 0; index < text.length; index = index + 1) {
    const code = text.charCodeAt(index)
    hash_First = Math.imul(
      hash_First ^ code,
      0x01000193
    ) >>> 0
    hash_Second = Math.imul(
      hash_Second ^ code,
      0x01000193
    ) >>> 0
  }
  return [
    hash_First,
    hash_Second
  ]
}

function hashOf__Text(
  text: string
): string {
  return hashesOf__Text(text).map((hash) => hash.toString(36)).join(".")
}

// how often a call reached something, bucketed as AFL buckets it: once,
// twice, three times, then 4 to 7, 8 to 15, 16 to 31, 32 to 127, more
function bucketOf__Count(
  count: number
): number {
  return count <= 3
    ? count
    : count < 8
      ? 4
      : count < 16
        ? 5
        : count < 32
          ? 6
          : count < 128
            ? 7
            : 8
}

// the tracer on globalThis, made by the first module traced that loads
function tracerOf__Global(): _Tracer_Paths_ {
  const global = globalThis as _Global_Tracer_
  global.__paths__ = global.__paths__ ?? new _Tracer_Paths_()
  return global.__paths__
}

tracerOf__Global()
