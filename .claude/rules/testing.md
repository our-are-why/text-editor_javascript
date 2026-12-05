# Testing

How doctor is tested, decided with the user on 2026-12-02. Follow it in every
session. `notes/FUZZING.md` holds the detail, the history, the measured
figures, the ranked plan for widening the fuzz's reach (`## reach, by
priority`) and the open findings (`## open`): read it before changing a test
layer, starting a fuzz run or picking the next area to reach.

## The layers

- **Hand tests**, `tests/*.test.ts`: each named for what must hold. A fix's
  test also says what had gone wrong: "…, where X had done Y".
- **Properties**, through `checkedFuzz` (`tests/fuzzing.ts`): a name, an
  arbitrary, a predicate, a budget. Each first replays every input kept in
  `tests/corpus/<name>/`, then draws its budget. They are `drawn`, `typed`,
  `world`, `merged`, `handed`, `corrupted`, `highlighted`, `diffed`,
  `jsonc`, `read`, `read-checked`, `read-composed`, `threaded`, `stepped`, `restated`, `grown`, `structured`, `structured-markdown`, `planted`, `planted-grouped`, `planted-threaded`, and those that await, through `checkedFuzz_Async`: `served`,
  `paged` and `adapted`. Shared generators: the editor's steps in
  `tests/steps.ts`, the world's events in `tests/events.ts`, models in
  `tests/arbitraries.ts`, JSON with comments in `tests/jsonc.ts`, an agent's
  readings of the line pass's units in `tests/units.ts`.
- **What's drawn is the core's facts**, `tests/boxed.ts`: a landing's head
  read as the program reads it, by the core's own reading, leaves no change
  unread, and each change read has boxes within its texts holding every word
  of it, so the editor draws it from them alone; held after every hand-back
  of `planted`, `planted-grouped` and `planted-threaded`.
- **What the user judged**, `tests/Judged.test.ts`: every change the user
  marked yay, kinda or nay on doctor's own drawings, rounds 1 to 5 on
  2026-12-05, drawn as the verdicts settled it, `tests/judged.ts`, in the
  markup `tests/drawn.ts` reads and writes, ⟪K: … ⟫ round each box, the
  core's own reading cut and boxed and held to it, nothing unread. A case
  the user judges again is changed here first, as the drawing they chose.
  Tuning how changes are drawn goes by rounds the user judges before
  anything's built, mixing languages: `.claude/rules/judging.md`.
- **The world**, `tests/world.ts`: the real core, the program's real side of
  its pages' sockets (`_Pages_Program_`), pages each a real host and the
  editor without a DOM, an agent through the real endpoint (`_Agent_`), the
  disk, a clock, restarts. Run deterministically by `tests/World.test.ts`
  and `tests/Corrupted.test.ts`.
- **The world through the real program**, `tests/served.ts`: the same runs
  through doctor's real program in a git project of its own, its endpoint
  over HTTP, its pages' sockets, the agent's git worktree, the disk and its
  watcher, restarts on the same port, and an agent's calls gone wrong;
  `served` (`tests/Served.test.ts`), and `paged` (`tests/Paged.test.ts`),
  Chromium on the program's own page beside the world's pages. Its inputs
  are fixed, but the clock and the watcher are real, so a failure may not
  replay exactly: note it, don't chase it.
- **VS Code's adapter**, `adapted` (`tests/Adapted.test.ts`): the page's
  asks answered through the stand-in, `tests/StandIn_VsCode.ts`, from
  extensions and settings drawn at random. Bun runs every test file in one
  process, so the stand-in's shared: a test that changes it puts it back,
  `keptOf__StandIn` and `restored__StandIn`.
- **The browser's fuzz**, `tests/browser/fuzz.ts`: real Chromium on the
  playground's javascript and markdown examples, its own generator and
  delta debugging. Not part of `bun test`.
- **The stylesheets as built**, `scripts/checkStylesheets.ts`, in `bun run
  check`: every property a stylesheet sets still set once the page and the
  playground are built, each rule held to itself built alone, as Bun's
  build drops an earlier rule of a selector written twice where a later
  one sets custom properties of its own; tested in
  `tests/Stylesheets.test.ts`.
- **The history's measure**, `bun scripts/measureStructure.ts [commits]`:
  every commit's change to a kind of file doctor has a module for, read by
  its structure and held to `tests/held.ts`, as the properties' readings
  are, then counted; its findings listed by commit and file. Each
  reading's cost, `tests/cost.ts`, is kept in
  `.coverage/measure-structure.json` and the next run's compared with it,
  every reading made dearer named: a ratchet, so a change to the matcher
  says what it made worse. With `symmetry`, `bun
  scripts/measureStructure.ts 0 symmetry`, each change is read the other
  way too, and the readings not each other's mirror counted. Not part of
  `bun test`: run it after changing how a reading's matched or its units
  made. The hand tests' readers hold every reading they read to
  `tests/held.ts` too, and `structured` and `structured-markdown` hold
  that unrelated text added to both sides changes no other unit.
- **Confidence in the tests**, `notes/CONFIDENCE.md`: campaigns that test
  the tests both ways, blind to what's wrong or crying wolf, never in `bun
  test`, reproducible by seed and by name: `bun scripts/mutants.ts <file>`,
  doctor's code changed a little at a time against its tests, in a copy of
  the committed tree; `bun scripts/oracles.ts`, the planted checks against
  the truth's own reading and that reading corrupted. Run after changing
  how a reading's matched or cut, or a property's checks, and now and then;
  each survivor accounted for, and each kill no test names, the figures
  written there; each campaign checks itself both ways, a canary it must
  kill and a control it mustn't.
- **The measure**, `bun run coverage`: what the properties and the browser
  reach. It isn't a check.

## The suite is deterministic

- Every property draws from a fixed seed: `checkedFuzz` from its name, any
  other fast-check use from `tests/seeded.ts`, which `bunfig.toml` preloads.
  Never let `bun test` draw from a fresh seed, the clock or `Math.random`.
- A red suite means the change broke something. Fix it; never rerun to see
  whether it passes.

## What a commit needs

- `bun run check` and the whole suite,
  `bash .claude-session/watch/testrun.sh <name> 4500 bun test`, which records
  the peak memory. The commit message gives the pass count, the time and
  the peak memory, GiB as MiB / 1024.
- Nothing more by default: no campaign, no browser sweep. A browser sweep
  follows a change to what's drawn or how input is handled; a targeted run
  at length follows a change to what a property fuzzes.

## Fuzzing on a budget

- Campaigns: `bun run fuzz <minutes> [browser]`, 10 to 30 minutes, between
  pieces of work or when the user asks. Each round's seed is printed, and
  failures are kept in the corpus.
- One property at length, while building or widening it:
  `FUZZ_RUNS=2000 FUZZ_SEED=<n> FUZZ_KEEP=1 FUZZ_CORPUS=0 bun test tests/X.test.ts`.
  One that awaits runs FUZZ_RUNS divided by its `cost_Run`: `served` at
  2000 runs 20, about half a minute; `paged` 7; `adapted` 400.
- Browser sweeps: `bun tests/browser/fuzz.ts <example> <first seed> <runs> <steps> keep|shrink`;
  a finding is rerun by `bun tests/browser/fuzz.ts <example> replay <file>`.
- Say what a long run costs before starting it, and stop what it started:
  `pgrep -c chromium` is 0 after.

## One heavy job at a time

The container has 6 GiB and no swap, VS Code and Claude holding about 2.5
of it, and its cgroup's limit is above the RAM, so nothing stops a job
running it out but the kernel, too late: the machine freezes and the
container's restarted, `/tmp` lost with it. On 2026-12-04, three campaigns
at once.

- One heavy job at a time: the suite, a campaign, a measure, a property at
  length, a browser sweep. A quick test file beside one is fine; a second
  heavy job isn't.
- Each through `bash .claude-session/watch/testrun.sh <name> <MiB>
  <command…>`, which kills it past the MiB given, 4500 as the suite's, and
  keeps its output beside its memory log, in `.claude-session/watch/`,
  which outlives a restart.
- The watcher's guard, `.claude-session/watch/guard.sh`, kills the biggest
  job past 4.75 GiB, whoever started it, and logs it in `guard-<date>.log`
  there. A run stopped "killed from outside" was its doing: read the log,
  and run one job at a time.
- A campaign keeps each result as it has it: `scripts/mutants.ts` in
  `.coverage/mutants/`, taken up where it left off when it's run again the
  same way.

## Findings

- In what's being changed: it blocks, and is fixed now.
- Anywhere else: add it to `## open` in `notes/FUZZING.md` with its repro, a
  corpus file or a seed's command. The user decides when it's fixed.
- One that doesn't happen again on its own, as timing's: note it there,
  don't chase it.
- A check that cries wolf is fixed before its findings: what can't happen
  isn't drawn, and the generator is held to what can.

## A fix keeps two tests

- The failing input in `tests/corpus/<property>/` (`FUZZ_KEEP=1` keeps it,
  shrunk), replayed by the suite for good.
- A named deterministic test in the part's test file. Prove it fails without
  the fix: put the fix aside, run the test, put the fix back.

## Widening the fuzz's reach

- Read a gap before acting on it: unreached while its property has stopped
  finding new paths means the generator can't say it, so add steps or
  events; still finding means more runs; branches taken but conditions only
  ever one way means skew, so steer it or inject faults; never loaded means
  a harness of its own.
- Rank by the harm of a bug there, the chance of one, how blind the fuzz is
  there, and the cost of reaching it. Keep the ranked list and each area's
  status in `## reach, by priority`.
- For each area: say what must hold first; draw from the code's real inputs
  and commands; measure the area before and after with
  `bun run coverage <inputs>` and write the figures into the notes; it's done
  when its property stops finding new paths and the area's branches and
  conditions have moved.
- New properties go through `checkedFuzz`, or `checkedFuzz_Async` where
  the predicate awaits, given a `cost_Run`, how many of a quick property's
  runs one of its costs, so campaigns, the corpus and the measure take them
  in: `scripts/fuzz.ts` finds every test file that calls either.

## Measuring

- `bun run coverage <inputs> [browser]` runs every property counted by
  istanbul and traced by `scripts/tracePaths.ts`, and with browser the
  browser's fuzz both ways: lines, branches, functions, conditions both ways
  and MC/DC by file; each property's paths with Chao's estimate of what's
  reachable and Good–Turing's new per next input; the report in
  `.coverage/report/`. `bun run coverage report` says again what was last
  kept, running nothing.
- Tracing runs about 15 times slower in Bun and 3 in Chromium: 500 inputs
  without the browser is a couple of minutes, 2000 with it about half an
  hour. Run it after widening an area, or to choose where a campaign goes.

## Gotchas

- `pgrep -f` and `pkill -f` match the shell that runs them when the
  pattern's in its own command line: a wait never ends, a kill kills its
  own shell. Match the start, `^bun tests/browser`, or find the pid first.
- A world that hangs can't be stopped from inside: find it by writing each
  run's index, then each event, to a file before running it; find the loop
  with the tracer's instrumentation and a stand-in that counts calls and
  throws with the stack.
- Don't install packages while a measure is running: `node_modules` moves
  under it.
- Counters and the tracer slow a property past `bun test`'s 5 seconds; the
  measure lifts the limit, a hand-run one needs `--timeout`.
- The served world waits for the program's watcher to hear what it changes
  on disk, by either name for a rename, as Linux's watcher may report only
  the new one; a change that changes nothing isn't waited for.
- The page `paged` drives runs in Chromium as the program builds it, so
  `bun run coverage` counts the program around it but not the page itself.
- In the world a page is behind the core: what it sends may name a file
  renamed since, or rest on an edit still on its way. The core takes that,
  and the world holds each page to the core on its own file and mode. A
  page's message the core throws on fails the world: the program's side
  says it to `failed`, never only to the log.
