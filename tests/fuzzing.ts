import {
  existsSync,
  mkdirSync,
  readdirSync,
  readFileSync,
  writeFileSync
} from "node:fs"
import { join } from "node:path"
import fc from "fast-check"
import type { _Tracer_Paths_ } from "../scripts/tracePaths.ts"

export {
  checkedFuzz,
  type _Api___checkedFuzz_,
  type _Kept_Fuzz_,
  dirCorpus
}

// a property fuzzed: what's kept of every failure found before, the corpus,
// tests/corpus/ and the property's name, tried first, every time; then, beside
// them, as many inputs drawn at random as its budget says, the suite's, or
// what FUZZ_RUNS says, as `bun run fuzz` runs it at length; from the
// property's own seed, its name's, so the suite draws the same inputs every
// run and fails only where the code has changed, or FUZZ_SEED's, as `bun run
// fuzz` gives each round a fresh one and says it, to run again. A failure's
// input, shrunk, is kept in the corpus where FUZZ_KEEP says so, as `bun run
// fuzz` keeps them, so it's tried in the suite from then on, failing till it's
// fixed and holding after; but one of a shape kept already, its message the
// same but for its words and numbers, isn't kept again, so a failure found a
// hundred times is kept once. Where FUZZ_CORPUS is 0, as `bun run fuzz` runs,
// what's kept isn't tried, so a property failing on what's kept still looks
// somewhere new. Under `bun run coverage`, each input's run traced as one of
// the property's, for how many of its paths it reaches

const dirCorpus = join(
  import.meta.dir,
  "corpus"
)

interface _Api___checkedFuzz_<Input> {
  name: string
  arbitrary: fc.Arbitrary<Input>
  predicate: (input: Input) => boolean | void
  numRuns: number
}

// a failure kept: what it said, and its input
interface _Kept_Fuzz_<Input> {
  message: string
  input: Input
}

function checkedFuzz<Input>({
  name,
  arbitrary,
  predicate,
  numRuns
}: _Api___checkedFuzz_<Input>): void {
  const dir_Kept = join(
    dirCorpus,
    name
  )
  const kepts = existsSync(dir_Kept)
    ? readdirSync(dir_Kept).filter((file) => file.endsWith(".json")).toSorted().map((file) => JSON.parse(readFileSync(
      join(
        dir_Kept,
        file
      ),
      "utf8"
    )) as _Kept_Fuzz_<Input>)
    : []
  const inputs_Kept = process.env["FUZZ_CORPUS"] === "0" ? [] : kepts.map((kept) => kept.input)
  const seed = Number(process.env["FUZZ_SEED"] ?? Bun.hash.crc32(name))
  const details = fc.check(
    fc.property(
      arbitrary,
      tracedOf__Predicate({
        name,
        predicate
      })
    ),
    {
      numRuns: inputs_Kept.length + Number(process.env["FUZZ_RUNS"] ?? numRuns),
      examples: inputs_Kept.map((input) => [
        input
      ]),
      includeErrorInReport: true,
      seed
    }
  )
  if (!details.failed) return
  const message = fc.defaultReportMessage(details) ?? "failed"
  const input = details.counterexample?.[0]
  const message_Kept = String(details.errorInstance instanceof Error ? details.errorInstance.message : details.errorInstance).slice(
    0,
    2000
  )
  if (process.env["FUZZ_KEEP"] === "1" && input !== undefined && !kepts.some((kept) => shapeOf__Message(kept.message) === shapeOf__Message(message_Kept))) {
    const text_Input = JSON.stringify(input)
    mkdirSync(
      dir_Kept,
      {
        recursive: true
      }
    )
    writeFileSync(
      join(
        dir_Kept,
        `${Bun.hash(text_Input).toString(16)}.json`
      ),
      `${JSON.stringify(
        {
          message: message_Kept,
          input
        },
        null,
        1
      )}\n`
    )
  }
  throw new Error(message)
}

// a message's shape: its words in quotes and its numbers left out, so one
// failure found again, on other text, at another step, is said the same
interface _Api___tracedOf__Predicate_<Input> {
  name: string
  predicate: (input: Input) => boolean | void
}

// the predicate, each input it's run on traced as one of the property's,
// where the tracer's on globalThis, as scripts/preloadPaths.ts puts it there;
// elsewhere, the predicate as it's given
function tracedOf__Predicate<Input>({
  name,
  predicate
}: _Api___tracedOf__Predicate_<Input>): (input: Input) => boolean | void {
  const tracer = (globalThis as _Global_Fuzz_).__paths__
  if (tracer === undefined) return predicate
  return (input) => {
    tracer.started({
      name
    })
    try {
      return predicate(input)
    } finally {
      tracer.ended()
    }
  }
}

interface _Global_Fuzz_ {
  __paths__?: _Tracer_Paths_
}

function shapeOf__Message(
  message: string
): string {
  return message.replace(
    /"[^"]*"/g,
    "\"…\""
  ).replace(
    /\d+/g,
    "#"
  )
}
