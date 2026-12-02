import fc from "fast-check"

// the suite run deterministically: every property fast-check checks drawn
// from one seed, FUZZ_SEED's where it's given, so a property fails the suite
// only where the code it checks has changed, never because this run drew
// differently from the last; and checkedFuzz's from its own name's, as
// fuzzing.ts says. Fresh seeds are `bun run fuzz`'s, each round's said, off
// the suite's path, as FUZZING.md says. bunfig.toml preloads it

fc.configureGlobal({
  seed: Number(process.env["FUZZ_SEED"] ?? seedSuite())
})

// the day the suite was fixed to a seed
function seedSuite(): number {
  return 20261202
}
