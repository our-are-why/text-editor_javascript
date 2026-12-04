# Confidence in the tests

How far the tests can be trusted, measured now and then, not on every
commit. Decided 2026-12-04, from the user's: not only does it catch bugs
but also does it not report false bugs; i wouldnt want the non terminal
fuzzer layers to stay but i would want to be able to reproduce them to some
degree and document our strategy, to run every once in a while to measure
confidence in tests and solidify.

## The layers

- **Level 0, doctor.** `source/`, `structures/`.
- **Level 1, the tests.** `bun test`: hand tests, properties, the world.
  They stay, and run on every commit, `.claude/rules/testing.md`.
- **Level 2, the tests of the tests.** Campaigns, scripts run by hand, never
  in `bun test`: they measure level 1 and find where it's blind or cries
  wolf. What they find becomes level 1, a test or a check made stronger, a
  figure written here; they themselves stay scripts, reproducible by seed
  and by name.
- **Level 3, the campaigns' own checks.** Built into each campaign, so a
  campaign that can't see, or sees what isn't there, is never believed: a
  baseline that must pass, a canary that must be caught, a control that
  changes nothing that must not be, a check weakened on purpose that must
  be seen.
  Past this nothing's automated: a mutant that survives may change nothing,
  which only reading it can tell, so a person reads the survivors, and the
  kills no test names, and that's where it stops. No level 4: each level's
  smaller than the one it checks, and level 3 is a few fixed checks, each
  shown to fail when it should, read whole, not drawn, so nothing's left
  for a fourth to draw.

Each campaign measures both ways:

- **Blind:** something's wrong and no test says so.
- **Crying wolf:** nothing's wrong and a test says it is.

## The campaigns

### Mutants: are the tests blind to a change in doctor?

`bun scripts/mutants.ts <file> [count] [seed] [test files…]`

The file changed a little at a time, each change a mutant, found by its
syntax so never in a string, a comment or a type: a comparison or equality
flipped, `&&` and `||` swapped, `+` and `-` swapped, a number nudged, a
boolean flipped, a `!` dropped, an `if`'s condition made false, a call
standing as a statement taken out. Each is run against the tests given, the
matcher's by default, in a copy of the committed tree outside the
repository, so nothing running from the repository, doctor's own program,
an agent's wait, ever loads one. Killed if a test fails or it runs past its
time; survived if every test passes.

- **Its own checks,** both ways, as the campaign measures the tests: the
  tree as it is must pass; a canary, the file's first function made to
  throw, must be killed, or it's blind, the tests not running the file; and
  a control, a statement doing nothing put first in that function, must
  survive, or it cries wolf, the tests failing on what changes nothing, a
  test of the file's text rather than what it does, or what earlier runs
  left in the copy failing later ones. Both before the mutants and after
  them, at their budget, `again`'s too; otherwise it stops. Tried: a test
  of the matcher's text given, the control killed, the campaign stopped
  before its first mutant.
- **Each kill says how:** the tests that failed, by name, from what `bun
  test` says; past its time; or failing with no test named, its file not
  loading. The report counts them, `killedHow`, and lists the kills no
  test names, `killed_Unnamed`, to be read as a survivor is: one past its
  time run again alone, `only`, as the machine may have been slow, one
  failing with none named its error read. So a kill's believed only where a
  test says it.
- **A branch's own lines:** `MUTANTS_SINCE=<commit>` draws only from the
  lines changed since that commit, every line of a file new since, so a
  branch's pass tests what it wrote, not what it came with. Each file's
  tests, which of them run its lines, measured by Bun's coverage one test
  file at a time, those running at least a fifth as many of its lines as
  the most, Chromium's left out.
- **Its time:** ten times the tree's own run, or half a minute, whichever's
  longer, so a file whose tests take fifteen seconds doesn't count a
  mutant only slower killed.
- **Only the tests that run its line:** each test file's lines of the file
  found first by Bun's coverage, run alone in the copy, each test file's
  run kept in `.coverage/mutants/`, its lines of every file, for its commit
  and tests, so another file's campaign takes it as it is, never running
  it again; a mutant's run only
  against those that run its line, its time ten times theirs; one no test
  file reaches survives unrun, said so. The suite's deterministic, so a
  test file that never runs the line runs the same with the mutant in and
  can't kill it. Checked: `structures/markdown.ts`'s 30 both ways, every
  verdict the same and every kill failing as many tests, 413s to 111s. A
  run never stops at its first failure, `--bail`, though a kill's any: how
  many tests fail is how broadly a mutant's caught, one caught by one test
  the suite's thin there, the user's point. Give every test file that runs
  the file at all: trimming them to those running the most of it, as a
  first try did, dropped tests that kill, `Changed.test.ts` the protocol's
  problems sentence, its two mutants read as survivors.
- **Reproducible:** a mutant's id is its kind, line and column, the same
  each run of the same commit; a sample's drawn by seed. Run one again, its
  tests' output shown: `bun scripts/mutants.ts <file> only <id>`.
- **Survivors at depth:** `bun scripts/mutants.ts <file> again <report>
  [runs]`, a report's survivors run again, each property drawing `runs`,
  a thousand by default: one killed then is seen by a property, the
  suite's budget too small for it; one that survives still, by none, its
  gap in what's checked, not how much is tried.
- **Survivors' effect:** `bun scripts/mutants.ts <file> effect <report>
  [commits]`, what each survivor does to doctor's readings, their changes
  cut and their changes by lines, of the last commits' real changes to this
  repository, sixty by default, read from git once into the copy: none
  changed, a mutant that changes nothing there, or a mechanism another
  does the work of; some changed, a blind spot, the first shown, a real
  change to make a test of, its reading as it is checked first. `bun
  scripts/mutants.ts <file> show <id>[,<id>…] [commits]` shows each one's
  smallest three of them, what each reading says that the other doesn't.
  Where neither reading's plainly right, a tangled rewrite, each reading's
  cost says which explains the change the more cheaply: its characters
  taken out or put in, spacing aside, and that with 5 a unit said and 10 a
  move; `effect` gives, for each survivor, how many of its readings it
  makes cheaper and dearer, and by how much in all, by both, so a verdict
  hanging on the weights is seen. A report's ids are its commit's: one
  from a commit where the file's since changed is refused, and a report
  can be written by hand, its commit this one, to score mutants by id.
- **Stopped and taken up:** a sample, `again` and `effect` keep each
  mutant's result as it's had, in `.coverage/mutants/`, a
  `.progress.jsonl` beside the reports, its first line what makes it the
  same run, the commit, the tests' texts, the report, the budget; run again
  the same way, it takes up where it left off. A run of the tests killed
  from outside, by the memory guard or the kernel, stops the campaign
  rather than count its mutant killed. One campaign at a time, each through
  `.claude-session/watch/testrun.sh`, as `.claude/rules/testing.md` says:
  `effect` holds about a gigabyte and a half, and takes about a minute a
  survivor, reading 524 real changes each time. A campaign's own text is
  in its key, so one changed starts again.
- **Reading survivors:** the report's in `.coverage/mutants/`. Each
  survivor is one of: a blind spot, so a test that would kill it is written,
  in the part's test file, proved to fail with the mutant in; dead or
  redundant code, so it's taken out, or a note says why it stays; or a
  change that changes nothing, an equivalent mutant, noted and passed over.
- **Cost:** about two seconds a mutant for the matcher's tests, but a
  mutant that sends the matcher into a loop runs to its cap, thirty
  seconds, as a run of the tests takes seconds, so one past half a minute
  has hung or slowed ten times over, killed as surely as one that fails;
  the matcher has about 870 sites. A run stopped midway leaves its copy of
  the tree in the system's temporary folder, `doctor-mutants-*`, its
  `node_modules` only a link: remove it.

### Oracles: are the planted checks blind, or crying wolf?

`bun scripts/oracles.ts [count] [seed]`

For planted files drawn by seed, `tests/planted.ts`:

- **Crying wolf:** the reading the truth itself makes, statement by
  statement, must pass every check, `issuesOf__Reading_Planted`, and what
  any reading must hold, `tests/held.ts`.
- **Blind:** that reading corrupted, an untouched statement marked, a move
  read as taken out and put in, a statement only wrapped read as replaced,
  a part dropped, must each be said.
- **Harmless rewrites:** doctor's own reading of the file with its words
  renamed throughout, and with its indents doubled, mustn't change any
  check's verdict.
- **Its own check:** a check weakened on purpose must show as blind; done
  by hand when the campaign's changed, below.
- **Cost:** 300 files in under a minute.

### To come

- **The hand tests' neighbourhoods.** A hand test's one input varied around
  itself, `sleep`'s names renamed, an unrelated function put in, its
  answer changing only as it should: whether it asserts what's incidental,
  or doctor only works for that input.
- **The measure,** `bun run coverage`, already level 2 in kind: what the
  properties reach, and Chao's and Good–Turing's estimates of what they
  haven't. Run for the planted properties after they're widened.

## When

- After changing how a reading's matched or cut: mutants on the file
  changed, oracles if the planted checks changed.
- After adding or changing a property's checks: oracles, or a campaign of
  its own for that property's checks.
- Every so often regardless, between pieces of work, as fuzz campaigns are.

## Confidence

What's said here, and what to aim for:

- **The mutation score,** killed over drawn, by file: aim to raise it, and
  to account for every survivor, a test, a cut, or a note.
- **The oracles' false alarms and blind corruptions:** none.
- **The coverage estimates:** new paths per next input falling toward none.

Confident enough when the score stops rising as tests are added, every
survivor's accounted for, and the oracles find nothing on a fresh seed.

## Runs

- **2026-12-04, oracles, 200 files, seed 1:** the truth's reading taken by
  every check, 199 of 199; corruptions all said, an untouched statement
  marked 192 of 192, a move read as replaced 114 of 114, a part dropped
  192 of 192, a wrapped statement replaced 44 of 44; renamed words and
  doubled indents, no verdict changed, 199 and 199. Its own check: the
  untouched-line check switched off, all 96 such corruptions shown blind.
- **2026-12-04, mutants, the baseline, seed 1, the suite's budgets:** the
  matcher, `Structure_Documents.ts`, 150 of 873 sites drawn, 88 killed,
  58.7%, 554s; the cut, `Reading_Documents.ts`, 80 of 424, 59 killed, 73.8%,
  212s, its own tests added, `tests/Reading_Documents.test.ts`. The matcher's
  survivors by where they are: the bottom-up pass's similarity,
  `diceOf__Nodes`, 10; the alignment of copies, `pairsOf__Keys`, 8, its
  whole unique-key anchoring taken out among them; units' owners,
  `unitsOf__Roles`, 7; keeping containers in place, 6, its weighing and its
  going again till none moves among them; two or three each in recovery,
  its share and weights, the move floor, roles, the top-down pass, the
  separators, names and words. Some change nothing, `-1` to `-0` where it's
  never read; most are thresholds and edges no test sits at, or a
  mechanism another does the work of.
- **2026-12-04, mutants at depth:** the 62 and the 21 survivors again, a
  thousand runs a property: none killed, 0 of 62 and 0 of 21. So the gaps
  are in what's checked, not in how much is tried: more fuzzing won't close
  them, sharper checks, or less code, will.
- **2026-12-04, the survivors' effect and the triage begun:** the 62 and
  the 21 against the last sixty commits' 525 real changes: the matcher's
  26 change some reading, 36 none; the cut's 7 change some, 14 none, one
  of them 430 of the 525, a change within a line given no line its empty
  side. Each that changes some, its smallest real change minimized, both
  readings read, the right one judged: where it's doctor's, a test that
  fails with the mutant in, ten killed so far, the unique words, the name
  pairing, the separator, a change's lines within a line, a region's
  units cut apart, a Markdown sentence run on, and no change the same
  either side, now a check every reading's held to, `tests/held.ts`.
  Where it's the mutant's, a finding, in `notes/FUZZING.md`'s `## open`:
  a mark taken for a word of its text, and a small expression anchored
  across unrelated statements; and the new check found a third in the
  history, a change that changes nothing, in 15 files. Where neither
  reading's the better, the bottom-up pass's dice, keeping a container in
  place by weight, mechanisms whose work others do but in tangled
  rewrites, none pinned: their readings there aren't right or wrong, so a
  test would cry wolf when they improve. Of those that change nothing,
  guards that can't fire as they're called, to be taken out rather than
  tested, and a loop's second round that never mattered.
- **2026-12-04, two findings fixed,** the user's go: a mark's never a word,
  though a word has its text, `isWord__Node`, so a template's colon no
  longer makes every pair's colon a word found once either side; and no
  change is the same either side, the cut passing over a group that reads
  the same. Each with a test failing before its fix. The history after,
  271 commits, 2,593 files: none found wanting, from 15, and 200 fewer
  units though a commit more, 1,352 moves from 1,405, fewer taken out and
  put in again. The small expression anchored across statements stays
  open, a design question.
- **2026-12-04, the campaign checked both ways, and each kill's how,** the
  user's: do we need to fuzz the fuzzers' fuzzers, as the fuzzers' fuzzer
  could be flawed. No level 4, but level 3 had been one way only, a canary
  for blind and nothing for crying wolf, and a kill was believed for any
  run that failed, unread. Now a control that changes nothing must survive,
  before the mutants and after; shown to work, a test of the matcher's text
  given, the control killed, the campaign stopped. And each kill says how.
  The samples again on aca4d23, seed 1, the suite's budgets: the matcher,
  107 of 150 killed, 71.3%, of 878 sites, 581s, 97 by a test named, 10 past
  their time, none failing with none named, from 58.7% on a5c5146, the
  tests since and its sites moved; the cut, 63 of 80, 78.8%, of 426, 233s,
  60 named, 3 past their time, from 73.8%. The 13 past their time read:
  11 loops that can't end by reading, a step of `+= 0`, a flag set again
  inside its own `while`, a `break` that can't be reached, a bound one past
  the end; one, the matcher's unique-key filter at `=== 0`, past its time
  run again alone; and two of the matcher's keeping-in-place guard, run
  again alone, failing named tests before they hung, so a named failure
  now says the kill before the time's up does. None a kill no test can see.
- **2026-12-04, the matcher's survivors on aca4d23 triaged:** the 43 of
  its seed-1 sample against the last sixty commits' 474 real changes, 19
  changing some reading, 24 none. Where doctor's is right, a test in
  `tests/Structure.test.ts`, each failing with its mutants in, eight
  killed: a function whose body was taken out into a new one still
  itself, by its name, four mutants that turned the name pairing off; the
  tallest of what's the same matched first, from the whole file's height,
  nothing taken out and put back unchanged; a term moved with its operator
  one move; and an argument taken out with its comma, the list's copies
  anchored by what's found once either side, two. Where the mutant's is
  the better, findings in `notes/FUZZING.md`'s `## open`: a construct kept
  in place by weight where it was only added to, three mutants, and a
  comment edited read as removed and new, two; and, writing a test, a
  construct wrapped in place read as moved to an exact copy. Where neither
  reading's the better, tangled rewrites: a weight nudged, the words
  pass's ties, the dice's bounds, five, none pinned. The least height
  raised, the open finding's, left for it.
- **2026-12-04, the cut's survivors on aca4d23 triaged:** the 17 of its
  seed-1 sample against 455 real changes, 14 changing none, 3 some. The
  region's end trimmed by the character past it, `number@613:206`, an item
  put in at a list's end cut as two, the last line's break taken out: a
  test, `tests/Structure.test.ts`. The pass over a whole region the same
  either side, `if@617:8` and `operator@617:19`, one real change each,
  a declaration taken out round a pair that stays and a new object put in
  round it, its end taken out by one unit and put back by another: so
  `tests/held.ts` holds that no run of changes side by side is the same
  either side together, which found at once a case the region's pass
  missed, in `structured-markdown`; the cut now passes over every such
  run, and the region's pass, its work done so, is taken out, its two
  survivors with it. The history after: none found wanting.
- **2026-12-04, the tangled survivors scored by cost:** the ten not
  pinned, the open findings' seven, on adccb53, against 455 real changes;
  both measures, characters alone and with units and moves, agreeing on
  every one. Doctor's the cheaper: the bottom-up pass's dice, four
  mutants, the mutant dearer in 28 of 31, +1,875; recovery's weights, two,
  dearer in 49 of 55, +3,657; a dice count, 2 of 2; and the top-down
  pass's least height raised, dearer in 23 of 26, +941, so raising it
  isn't the open finding's fix. The mutant's the cheaper: keeping a
  container in place by weight, four, cheaper in 36 of 37, −6,767, the
  open finding borne out. Noise: a weight's start, the words pass's ties,
  a dice bound, a handful of readings each, a few characters either way.
- **2026-12-04, keeping in place by weight taken out,** the user's go,
  the cost having borne the finding out: first a test of what it was for,
  a callback most of whose body went into a new function itself where it
  is, which holds without it, the holder's rule doing that work; then a
  test of what it did wrong, failing with it in. Its four survivors gone
  with it.
- **2026-12-04, the tangled ones pinned by cost:** the mechanisms that pay
  their way, scored again on ef304e2 against 436 real changes, the dice
  dearer without in 26 of 27, recovery's weights in 44 of 48, the least
  height in 21 of 23, a dice count in its one; for each, the smallest real
  change its mutant reads dearer, shrunk while it still does, held by a
  test to cost no more than it does now, `tests/Structure.test.ts`, the
  cost `tests/cost.ts`, shared with the campaign; so it fails only if the
  reading gets dearer, never when it gets better. Eight mutants killed, the
  dice's four, its count, the least height, the weights' two, each run
  alone. Three of the four an expression wrapped in a conditional, the
  call it was its else branch; the fourth an import's list given a name
  and a type. One more, a dice bound, cheaper in 14 and dearer in 13,
  noise.
- **2026-12-04, oracles again, 200 files, seed 1,** after `tests/held.ts`
  took two checks more, no change the same either side and no run of them
  side by side: the truth's reading taken by every check, 199 of 199; every
  corruption said; renamed words and doubled indents, no verdict changed.
- **2026-12-04, the branch's pass,** the user's: only fuzz fuzzers and
  tests related to this branch for now: its 14 other files changed since
  development, 30 mutants each from its own lines, `MUTANTS_SINCE`. A first
  pass on test files trimmed to those running the most of each file, which
  dropped killers; then again with every test file that runs each, and the
  tests its survivors had shown wanting, on 6110564. Again, against first:
  Shell.ts 30 of 30 from 26, Check_Tasks.ts 7 of 7, Units_Structures.ts
  10 of 10 from 8, the protocol 16 of 17, Copy_Shell.ts 28 of 30 from 26,
  Reading_Shell.ts 27 from 23, Structures_Program.ts 27 from 24,
  Reading_Host.ts 26 from 18, Projection_TextEditor.ts 26 from 15,
  Program.ts 21 from 2, Grammar_Structures.ts 16 of 27 from 12,
  Words_Structures.ts 6 of 8, markdown.ts 18, Model_Tasks.ts none on its
  lines. Its findings: the program's reading of proposals and telling the
  core each task's problems untested, now `tests/Reading_Program.test.ts`;
  a task's problems squiggled in a text missing an edit at the document's
  very start or end, fixed. What survives: fallbacks that can't be reached,
  `?? 0` where the index is always there, the parser's null, a tree's
  memory freed, a shortcut, a cache, a log; the program's guard against a
  head behind its document, which never fires, as the core brings a head
  to its document's version as the file's read, so a guard to take out;
  its queue's flag and its open tasks only, work saved, not what's said.
  The projection's move run marked moved, as its run's kind says so
  already, and a problem ending where the next stretch starts, as a
  squiggle of no width is dropped before it's drawn, the same either way.
  To come: the program reading at its start what a restart left unread,
  and the projection's places, a unit's boxes sharing one.
- **2026-12-04, Markdown's survivors by their effect:** of its 12 on
  a7f8713 against 396 real changes, 11 change none, the ends of a sentence
  and a code block's line among them, as no reading uses a block's own
  span, only its words', dead work to take out; and its blocks named, the
  module's isNamed true, changes 9, 6 the dearer, +201, so pinned by cost
  on a real change shrunk, a sentence split, `tests/Structure.test.ts`.
  Proved alone: it, the protocol's six step labels, the reading panel's
  order; its other order mutant equivalent, a stable sort.
- **2026-12-04, the reading rules after the triage:** every hand test's
  reader, `readOf`, `readIn`, `changesOf` and `readOf__Markdown`, holds
  what it reads to `tests/held.ts`, 51 tests, none found wanting; unrelated
  text, a function or a paragraph none of the input's words are in, added
  the same to both sides, changes no other unit, held in `structured`
  where both sides parse, about 690 of 2,000 inputs, prepended and
  appended, and in `structured-markdown` prepended only, as an unclosed
  fence takes in what's appended, 2,000 runs each, seed 20261205. The
  history measure keeps each reading's cost and names any made dearer
  next time: its baseline on 4a8cbc7, 2,653 readings, 4,111,437; with
  `symmetry`, 487 of them aren't the mirror of the change read the other
  way, how much a tie decides by which side is which, a figure to bring
  down after the merge, not a finding.
- **2026-12-04, the ratchet's first use, a construct put in whole:** the
  user, piloting the retry demo, saw the timer's new callback read as its
  braces in the timer and its two statements new of their own. Owned
  whole by the unit around it now, `wholeOf__Unmatched`: 342 of 2,653
  readings cheaper, none dearer, 4,100,932; the symmetry count the same,
  487. Fewer units cost less by the measure's own terms, so a sample of
  the cheaper read by hand: an argument replaced by an object, an object
  put in an array whole, a destructuring taken out whole, each read
  before as braces and members apart; TypeScript's only, no Markdown or
  JSON reading moved.
