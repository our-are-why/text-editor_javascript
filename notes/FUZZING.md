# Fuzzing

How doctor is fuzzed, so it stays robust as it grows: what's drawn at
random at every layer, what must hold of what comes out, and how a failure
becomes a fix and a test kept for good. Decided 2026-12-02, from the user's:
we need a healthy amount of scope/contained indeterminism layered throughout
all the possible user interatction paths... take it to the next level to set
us up to have robust healthy app/tool.

## how much, and when

Decided 2026-12-02, from the user's: i want to be cognisant of resources...
im wondering if the estabilshed industrial apporach to this is to fuzz and
when the tfuzz finds a bug then have it add a test to our more determinisitc
test suite, and, of what was recommended: we should do that. As OSS-Fuzz,
Hypothesis and FoundationDB keep it: exploring off the critical path, and
what it finds made a test that replays exactly, only that gating.

- **The suite's deterministic.** Every property drawn from a fixed seed, a
  property of `checkedFuzz`'s from its name's, every other fast-check's
  from `tests/seeded.ts`'s, which `bunfig.toml` preloads, beside the
  corpus, at the suite's budget; so the suite fails only where the code it
  checks has changed. Fresh seeds are `bun run fuzz`'s, each round's said,
  to run again by FUZZ_SEED.
- **Fuzzing's budgeted, off the critical path:** a campaign, `bun run
  fuzz`, ten to thirty minutes between pieces of work or when asked; the
  browser's sweeps only after a change to what's drawn or how it's
  handled; neither part of an ordinary commit, which needs `bun run check`
  and the suite.
- **What's found:** in what's being changed, it blocks, and it's fixed;
  anywhere else, it's put in **open**, at the end, its repro kept, the user
  deciding when they're fixed; one that doesn't happen again, as timing's
  can't, said there and not chased.
- **A fix keeps two tests:** the failing input in the corpus, replayed
  exactly, and a test of its own, by name, failing without the fix, where
  what was wrong says something of the design.
- **Where fuzzing's time goes** is `bun run coverage`'s to say, run now and
  then, not with every commit: a property whose next input's expected to
  find nothing new has found what it finds, so more of it is wasted; a
  better generator toward what's unreached, or nothing, is worth more.

## reach, by priority

From the user's, 2026-12-02: we havent talked about tackling and enabling the
reach of the fuzzer and the prioritization of different areas of the
codebase, then: ill let you continue on as you see fit, and: continue on as
you see best fit for the operation of this tool. Running more inputs only
explores what the generators can say; reaching more is new steps, new
harnesses, new things checked. Each area ranked by what a bug there costs,
how likely one is, how blind the fuzz is there and what reaching it takes;
its state kept here, the figures in the corners below.
`.claude/rules/testing.md` says how an area's taken on.

1. **What doctor saved, read back on a restart.** Done, `7232ef3`,
   `tests/Corrupted.test.ts`; its checks widened since, a task's doubled
   entries `993eee6`, every version carried from `1fccc86`.
2. **A task's whole course** in the world: people starting, stopping,
   ending, switching, rerunning, settling, answering; the disk. Done,
   `993eee6`. More than one task and file at once since: a second file kept
   and a third read in when a page opens it, a person opening any file, a
   third of runs steered to a new task's request from another file and the
   agent working both jobs, taken, previewed, verified, handed back. Still:
   a file deleted and back, the program's pairing of renames by their text.
3. **Time:** offers lapsing, an agent falling quiet. Mostly done,
   `1fccc86`. Still: a wait for an answer timing out.
4. **The agent's own path** through `doctor`'s endpoint. Partly, `dde284f`
   (`tests/Handed.test.ts`) and `1fccc86` (the world's agent). The brief's
   diffs held to what a unified diff means, `tests/Diffed.test.ts`: headers
   counting their lines, lines where they say, applied giving the file
   after; fifteen thousand inputs holding. And in the world's steered runs,
   an agent back at a task after its file changed on disk, its brief saying
   how, and revising a proposal of its own a person reran: the brief from
   20% of its branches to 70%, `Changed_Shell` from 7% to 59%, the preview
   28% to 77% and its conditions none to 93%. And files the agent makes,
   removes or renames in its copy, as the program reads them from its
   worktree, a job revising a proposal changing only lines, as the endpoint
   asks: each landing in a third of steered runs. Found, fixed, each kept
   with a test failing without it: a task started from a page on another of
   its files, a proposal's rerun waiting, started the rerun on the page's
   file, its round stated against that file's version, and the core threw
   letting go of edits; now a start makes a job for each file its work is
   on, a rerun on its proposal's own. A frame the host gave past the end of
   its editor's text, as the core's newer state and an editor ahead with an
   older text can, grew a line past the end every time round, without end,
   and the page froze; now a frame grows only as far as the text's last
   line. And the world couldn't see either: the program's side of a page's
   socket caught what the core threw on a page's message and logged it, so
   nothing failed; now it tells whoever made it, `failed`, the program
   logging it as before, the world failing on it. Still: a wait for an
   answer.
5. **Two things that should agree, held to each other.** Highlighting kept
   edit by edit and worked out afresh, done, `7bb9118`. The agent's preview
   and the editor's framing, known to differ at some edges: the preview runs
   in the world now. Compared, 2026-12-02, on 3,000 models of the editor's
   own fuzz: 10 differ, every one the same way, the editor's frame a line
   wider, as the editor grows a frame to take in a line a change's text runs
   onto, `grownOf__Frames`, and the preview doesn't, its `ranges_Grown`
   empty. Done, from the user's: yes move the growing into the core,
   2026-12-02: the growing is the core's now, `grownOf__Frames` in
   `core/documents/Frames_TextEditor.ts`, with what it needs, the text a
   frame proposes and the sources it shows, and the preview and the editor
   both frame by it, a proposal counted applied by each alike, open or
   accepted and not rejected or withdrawn; the editor draws each frame once,
   where it drew every frame again each time round the growing. The editor
   draws just what it drew before on 6,000 of its fuzz's models, frames
   from its host among them; and tests/Copy_Shell.test.ts holds a preview
   to the editor on a proposal taking out a line's break and changing the
   line after, which framed a line short before.
6. **What nothing loads,** each needing a harness of its own: VS Code's
   adapter, `vscode/`, with a stand-in for VS Code's API; the program's
   agent endpoint over HTTP; the real page's socket, `ui/page`. Done, from
   the user's: do the new fuzz harnesses now, 2026-12-02, three properties
   that await, through `checkedFuzz_Async`, each saying what a run costs:
   - **`served`,** `tests/served.ts`: the world's own runs, `runsWorld`,
     through doctor's real program, opened as `doctor open` opens it in a
     git project of its own: its pages' real sockets, each page the world's
     host and editor, what it sends and is sent held till the run delivers
     it; the agent over HTTP, its working copy the program's git worktree,
     changed in its folder; the world's file changed, renamed or deleted on
     disk, the program's watcher hearing it; a page reloaded; the program
     stopped and opened again on the same port; and up to three of an
     agent's calls gone wrong, a token not the project's, a route or a job
     there isn't, a body that isn't JSON, a wait given up on, a socket asked
     for with the page's token wrong. What must hold, at every quiet
     moment: every page agreeing with the core, as in the world; every file
     doctor keeps there on disk as it keeps it, and doctor listing just the
     project's files; nothing logged as gone wrong; every answer to the
     agent the endpoint's, said with its status. About a second a run; 40
     runs, the agent's whole path walked, 59 hand backs, previews and
     verifies; nothing found in the program, the one failure the harness's
     own, a watcher hearing a rename by its new name only.
   - **`paged`,** `tests/Paged.test.ts`: the same runs, with Chromium on the
     program's own page beside the world's pages, a person on it clicking,
     typing and pressing keys among the world's events, the page opened
     again at the program's new token after a restart. What must hold
     besides: nothing thrown on the page; in manual, its editor drawing
     just the text the core keeps. Ten runs, 36 comparisons, holding.
   - **`adapted`,** `tests/Adapted.test.ts`: VS Code's adapter answering
     the page's asks, its theme, a file's language and a grammar, through
     `tests/StandIn_VsCode.ts`, from extensions drawn at random, folders of
     their own, themes by id or label in JSON with comments, one including
     another, grammars for a language or none, contributions VS Code
     wouldn't read; your theme setting by id, old id, label or one none
     has, followed as light or dark or not; and your customizations, or any
     JSON at all. Every ask answered once, as asked, in two seconds; the
     theme named told with its own colours; your customizations after its
     rules; a language its first grammar; a grammar its file. Four hundred
     runs, 970 asks, holding. Found building it: a theme including itself,
     or one including it back, read without end, an endless loop in VS
     Code's extension host and the page never told its theme; and a theme
     whose include, or whose own file, wasn't there or wasn't JSON, which
     threw, so the page's ask was never answered. Fixed, from the user's:
     yes fix both theme issues: each file read once, an include back passed
     over, and what doesn't read read as nothing, the rest of the theme
     kept, so the page's always told one; drawn since, includes of any file
     of the extension's or one not there, files not JSON and themes whose
     file isn't there, each failure kept in `tests/corpus/adapted/`, tested
     in `tests/Languages_VsCode.test.ts`; two thousand runs after, holding.
   - **`jsonc`,** what had been fast-check's own in
     `tests/Languages_VsCode.test.ts`, now `checkedFuzz`'s: any JSON written
     with space, line and block comments between any two tokens, and
     commas left before closing brackets, read back the same; twenty
     thousand, holding.

Next: campaigns on `served` and `paged`, still finding new paths at ten
runs; the adapter's opening a file, `resolved`, which needs the stand-in
to hold workspace folders, trust and VS Code's commands; the page's own
source counted in Chromium, the program's page built with the measure's
plugin; and the open list.

## the engine, and what's borrowed

fast-check, already the tests' for properties of single functions, does the
work: arbitraries, a seed and a path for every run so a failure replays
exactly, shrinking to the least failing case, sequences of commands checked
against a model, `fc.commands`, and a scheduler deciding the order async work
lands in, `fc.scheduler`, contained indeterminism. Nothing new is needed.
What fuzzers elsewhere do and it doesn't, doctor's own, small:

- **swarm testing,** each run leaving out a random few kinds of step, so a
  long run of one kind, many Enters, many deletes, happens at all;
- **deterministic simulation,** as FoundationDB's: the page, the program and
  an agent run under one seeded scheduler that owns delivery, timers and
  restarts, so an interleaving that fails fails again;
- **a corpus and buckets,** as ClusterFuzz's: every failure found kept, run
  in the suite for good, failures grouped by kind and shape so ten runs of
  one bug read as one;
- **steering toward what's rare,** as Hypothesis's targeted testing does,
  toward the shapes a uniform draw seldom makes.

## the layers

Each draws what it needs at random, small and tricky, and checks what must
hold, never one hand-picked case: in the suite with a small fixed budget, a
fresh seed every run, so the suite looks somewhere new each time; and at
length by hand, `bun run fuzz`, its failures grouped and kept.

1. **What's drawn of any model,** `tests/Drawn.test.ts`, over
   `tests/arbitraries.ts`'s models: a few short lines, empty ones among
   them, an accent and an emoji of two code points; over them up to two
   proposals in any decision and yours, replacements anywhere, across line
   breaks, of nothing, and whole lines moved; only what the editor can come
   to hold, two sources' replacements never overlapping but inside what a
   move carries, a change of nothing only yours, yours only replacements,
   and yours listed first, as a host lists it in a task. Holding: the
   lines drawn as proposed are the text with the applied proposals'
   changes, line for line; every place in an applied change's words is
   drawn; a click on any place drawn puts the caret just there. No
   browser, 1,100 models a run in 130ms. **Built 2026-12-02,** and on its
   first runs every property failed within a hundred models: the frame
   boundary bugs in `EDITOR-COMPONENT.md`, fixed, after which 25 seeds of
   500 models each hold.
2. **The editor's own logic,** without a browser, `tests/Typed.test.ts`
   over `tests/simulated.ts`, the editor's model, history and proposals
   held as the editor holds them and its viewer's own handlers lowering
   each command on a layout faked as a grid: a model drawn at random, in a
   task or by hand, and up to thirty steps, moves and extends, typing, a
   line break, a paste, deletes, undo and redo, clicks, compositions as the
   EditContext sends them, each run drawing from a few kinds only, a swarm.
   Holding after every step: what's drawn is the text as proposed; a
   selection is drawn; a task's document doesn't change; what's typed is
   just where the caret was, the caret just after it, or nothing changes
   only where typing's refused, and said why; a move by a character moves;
   a delete takes out a stretch beside the caret, a character's by a
   character; and at the end, all undone gives back the start, all redone
   the end. 300 runs in 200ms. **Built 2026-12-02;** what it found, in
   `EDITOR-COMPONENT.md`, fixed, after which a hundred seeds of 500 runs
   each hold; what's refused by the model's same span, noted there, left
   refused.
3. **The program behind the page,** as a deterministic simulation,
   `tests/World.test.ts` over `tests/world.ts`: the core, a shell over a
   file, as the program holds it; two pages in its task, each a real host
   and the editor without a page, wired as a page wires them, through the
   editor's own seams, `appliedOf__Edited` and `carriedOf__Update`, which
   `TextEditor` uses too; each page's socket two queues, delivered in
   order, one message at a time, the sockets in any order; the program's
   side as the program does it, an edit counted, a result sent back only
   where it isn't done, every state sent to every page with its count; and
   an agent taking a job and handing back a round against the file as it
   is, its first maybe landed before anything else. Drawn at random, in
   swarm: deliveries either way, a page's steps, `tests/steps.ts`'s, the
   agent's moves, a page's action on a proposal it's shown, and quiet
   moments, everything in flight delivered. Holding: nothing throws, and at
   every quiet moment and at the end every page's editor and host hold
   just what the core holds of the file and the task's changes on it, its
   text drawn as proposed. 150 runs in 120ms. **Built 2026-12-02;** on its
   first runs every one failed, a page that acknowledged its own edit
   keeping its model whatever the core held, `SHELL.md`, fixed, after
   which twenty seeds of 300 runs each hold, the only declines two pages
   deciding one proposal at once. **Its program and faults, 2026-12-02:**
   the program's side of a page's socket is its own part now,
   `source/program/Pages_Program.ts`, `_Pages_Program_`, the program
   giving it Bun's sockets and the world its own, so the world runs the
   program's handling, not a copy of it; and a page hears what it's sent by
   the page's own `heard__Message_Shell`. Two faults among what happens: a
   page's socket dropped, what was on its way either way lost, the page
   reloaded, as a page whose socket closes says doctor's stopped and is
   reloaded; and the program restarted from what it saved, read back by
   `modelOf__Saved_Shell` as the program reads it, which must read back,
   saved again giving what was saved but for the order of an object's keys,
   every page reloaded. Eighteen thousand runs, every one holding. Not yet:
   a page on another file, or by hand; and what's typed lost where two pages
   type in one word at once, one page's kept, which isn't checked, the
   core's merge deciding.
4. **The browser,** `tests/browser/fuzz.ts`, trusted input in Chromium on
   the playground's examples, its steps drawn from a seed by its own
   generator and shrunk by its own delta debugging, kept rather than moved
   onto fast-check, whose shrinking would open the page far more often for
   what it gains. **Widened 2026-12-02:** each run draws, from its seed, the
   few families of steps it draws from, a swarm; the page's width, a
   laptop's, a smaller window's, or a narrow one's, 640 wide; and among its
   steps bursts of keys pressed with the page's frames held, so none is
   drawn between them, and Tab and Escape, a link's click not followed
   while a run's steps go, as Tab can reach the playground's links. A
   finding kept is run again by `bun tests/browser/fuzz.ts <example> replay
   <file>`. Not yet: the buttons and cards, manual mode, a scale of 2.
   **Widened 2026-12-03,** from the user's, of two drawing bugs found
   piloting, are you adding regression test as we find mistakes: after
   each step, no two changes' rings in a run nearer than twice the block
   inset, or than the nest for one inside another's stretch, measured
   between their fills, the straight shapes dashes and waves are fitted
   to; and no solid ring left open where no wrap cuts it,
   `ringsBrokenOf__Page`. With the drawing from before the fix to a
   ring's steps, e30da32, four of eight runs of the sweep found rings
   meeting, a step 0.93px under a neighbour's ring and a nested ring's
   step on its container's; with it, none.
5. **Around them,** `tests/fuzzing.ts` and `scripts/fuzz.ts`, **built
   2026-12-02:** every property the suite fuzzes goes through
   `checkedFuzz`, with its budget in the suite, a fresh seed each run, or
   `FUZZ_RUNS` and `FUZZ_SEED`; what's kept of every failure found
   before, `tests/corpus/` and the property's name, tried first every
   time, on top of the budget, so a failure once found fails the suite
   till it's fixed and holds for good after. `bun run fuzz <minutes>
   [browser]` runs every property round after round, 2000 inputs a
   property a round, what's kept not tried so each round looks somewhere
   new, each failure shrunk and kept where none of its shape is, its
   message the same but for its quoted words and numbers, so a failure
   found a hundred times is kept once; with `browser`, the browser's fuzz
   once on each example a round, its findings kept in
   `tests/corpus/browser/`; and at the end what was found, each once.

**Found by the first campaigns, 2026-12-02, and fixed,** each kept in the
corpus: two pages typing at one point at once, one deleting the character
after it and the other pressing Enter, merged by the core into a change
of yours that took out " = 1", what neither did, both edits lost, and then
an undo on the second page throwing, "a step at 0:0 to 1:0 isn't inside
the text yours proposes": the core's merge diffed each side by words, so
"abc" to "aXbc" was the whole word replaced and any two edits in one word
overlapped, now by characters, `stepsOf__Characters`, Myers' diff after
what both share at either end, a thousand edits at most, else the middle
replaced whole; and a stretch carried over another step shrinks at its
edges, `carriedOf__Step`, never growing over what the other put in just
there, where a deletion had swallowed text put in at its end; held by
`tests/Merged.test.ts`, two edits of a text made apart merging to the
text with both, failing on either half of the change taken back; an undo
or a redo whose step no longer fits what's there, as after a merge from
another page, skipped and dropped, the one before it undone, never thrown;
and two proposals putting words in at one point of an empty line, one
ending with a line break, one starting with one, drawn in two frames, the
line between them, in the other order from the text's, now one frame,
point frames meeting at one place merged.

**Found by the second campaigns, 2026-12-02, and fixed:** a page whose
edit changed nothing in the core, taking back what another page's undo had
taken back already, never told it was handled, as the program sent a state
only where the core changed, left thinking it was ahead, keeping its own
model, for good, now every edit acknowledged, the state sent the page
whose edit changed nothing, the program's and the world's alike, tested in
`tests/Program.test.ts`; and undo after the editor moved from a task to
manual, Tab taking the focus to a button and a space pressing it, re-doing
a change of yours with no proposal of yours to draw it, which threw, now
an editor's history starting afresh wherever its file, mode or task
changes, as a file's did, `idOf__Mode`, tested in
`tests/browser/switched.test.ts`; the browser's fuzz now rewinding to the
text as it was when the editor last moved.

**Where moves meet changes of yours, found by the campaigns, 2026-12-02,
and fixed,** from the user's: yes fix the move ones too, each kept in the
corpus. A change of yours widened, onto either side, as where it'd have
another's very span, stays on the side of every applied move its place was
on, carried or not, `isCarried`, where Enter on an empty line had gone
after the lines moved from before it; nor hides inside another applied
change it wasn't inside, `isHidden`, where a composition at the end of a
line an open proposal takes out had gone inside it, no caret drawn; a
change of yours of nothing, where a caret was, lying where an edit of
yours starts or ends or within it, is dropped, as the model can't hold the
edit beside it, where a composition at a moved empty line's start was
refused; a place drawn only empty in more than one spot is drawn at the
last no text starts at, `positionIn__Run`, as a document's place where a
move lands belongs after what lands, not with the end of the line before,
where a click on a document's last empty line after a move landing there
had put the caret two lines up; and a frame is open at its start as at its
end, `isOpen_Start`, what's put in or lands just there left to the frame
that owns it, where a move landing at a line another proposal changes had
been drawn by both frames, its lines twice. And the editor's fuzz now
counts a move's own characters outside every change inside it, applied or
not, where a keystroke at its start can't be told from it, the same span
refused, as with a withdrawn proposal's change on a moved line's first
character. A hundred rounds of 2000 inputs each property, every one
holding; nothing open.

**The browser's two, the harness's, not doctor's:** every edit undone
after a long run of compositions leaving what was composed, shrunk to a
click, Shift+Tab to a button, a composition: Chromium's input method
events put the words in the editor though a button had the focus, and left
it composing, every key after ignored, which no input method does, so a
composition, and words put in whole, now go only where the editor has the
focus; and, 640 wide, a click on a line's text leaving the editor
unfocused, which no longer happens once the wheel turns only where the
editor can scroll, the page's own scroll having moved what was clicked.

## what's reached, measured

`bun run coverage <inputs> [browser]`, `scripts/coverage.ts`, from the
user's: how are you measuring these percentages, and then: yes add branch
coverage and chromium coverage too. The corners below were first mapped by
Bun's own coverage, which says lines and functions only, a line reached
where anything on it ran, so both ways of a ternary on one line count as
one; and which can't see the browser, whose bundle the playground serves
minified, with no map back to the source. Now istanbul counts both, the same
way: each file under `source/` given its counters as it's loaded,
`scripts/instrumentCoverage.ts`, parsed as the TypeScript it is, so what's
counted is at its own lines; in Bun through the tests' preload,
`scripts/preloadCoverage.ts`; in Chromium through the playground bundled
with the same plugin and served covering, each page's counts collected
before it's reloaded and as it's closed. A line's reached where a statement
on it ran; a branch is each way an if, a ternary, an `&&` or `||`, a `??`
or a switch can go, reached where it went that way; a function, where it
was called. It runs every property the suite fuzzes, `checkedFuzz`'s, with
as many inputs as it's given, and with browser the browser's fuzz on each
example, eight runs of 150 steps; and says each file's lines, branches and
functions, the branches the model's layers and the browser each reach, and
the files nothing loads, those that only declare types left out; istanbul's
report in `.coverage/report/`, each branch never taken marked, and its
`lcov.info`. What it isn't: a check. A branch reached ran once; whether
what it did was right is what the properties say.

Measured 2026-12-02, 2000 inputs each property, and the browser's: 65% of
the lines, 58% of the branches, 66% of the functions; the model's layers
36% of the branches, the browser 47%, as only the browser draws. Well
reached: the frames, `Frames_TextEditor`, 100% of their lines, 92% of their
branches; the projection 98 and 86; editing 92 and 87; the viewer 83 and
79, the model's layers 61% of its branches, the browser 58%; the view, the
controls, the board's view and the keyboard's and mouse's modules only by
the browser. Where lines say more than branches: what doctor saved, read
back, `Saved_Shell`, 96% of its lines, 55% of its branches, and the checks,
`Check`, 82 and 50, as nothing reads back something broken; the host, 64
and 57. And highlighting, `ui/languages`, at none of its branches, even in
the browser: only the playground's grammar example draws with it, and the
browser's fuzz sweeps the javascript and markdown examples, which colour by
the playground's own syntax.

What the measuring's browser runs found is in **open**, at the end.

## paths and conditions, measured

From the user's: what about percentage by possible path/flow like the
percentage of different possible valid combonations of branches across
function stacks, and: i think i want all of those plus the condition
coverage. No share of a program's paths can be said exactly: they multiply,
2 to the n for n ifs one after another, without end where there's a loop,
again across every call; and which can happen, as one condition known
settles a later one, can't be decided in general. So two things are
measured instead, by a second pass of `bun run coverage`: each file under
`source/` given the tracer's calls, `scripts/instrumentPaths.ts`, Babel
giving back the TypeScript at its own lines, and `scripts/tracePaths.ts`,
the tracer, in Bun and in a page alike, keeping a call stack of its own, a
recursion said once.

What each input reaches, as `checkedFuzz` opens an input around each it
runs, and a page around its whole life: the branches it takes, an if's
either way, a ternary's, a switch's cases, a `??`'s, a loop's body run; the
combinations of conditions its decisions go by; the pairs of branches taken
one after another in a call; each branch by the call stack it's taken in;
each call's path, its function, its stack, what it took and roughly how
often, as AFL buckets it; and the input's own path, every call's together.
How many inputs reached each says how many there are still to reach, as
species unseen are estimated from how many were seen once and twice: Chao's
estimator, for what's reachable, and Good and Turing's, for how many new
the next input's expected to find, as STADS reads a fuzzer's campaign. What
it estimates is what this generator reaches, not what the code could: what
no generator draws stays unseen, which the corners say.

And of each decision, an `&&` or `||` of conditions, its conditions seen
both true and false, and seen to decide its outcome alone, MC/DC, as
aviation's software is held to, a condition never evaluated, as `&&` and
`||` stop as soon as they know, deciding nothing; of every decision written
in a file, run or not.

Measured 2026-12-02, 2000 inputs each property and the browser's eight runs
on each example: of the conditions, 39% seen both ways, 37% seen to decide
alone, where 58% of the branches are reached, as a decision taken both ways
can still have each condition only ever one way. Where it's least: what
doctor saved, read back, `Saved_Shell`, 96% of its lines and none of its
conditions, its one decision only ever true, nothing read back broken; the
checks none; `Copy_Shell` 12%; the agent's protocol 1%; the mailbox half,
an agent never listening. Best, the editor's: editing 77% and 74%, the
frames 77% and 73%, the projection 68% and 66%.

The paths, each property's: its branches all but reached, 92% to 100% of
what it's estimated to reach, its next input expected to find none new,
but drawing a model, `drawn-text`, at 84%; by call stack, the editor's and
the world's still finding some, `typed` 10,083 of an estimated 10,609, 0.39
new each input, `world` 12,153 of 14,764, 0.64, `drawn-text` 2,006 of
7,871; and every input's own path near enough its own, 4% to 21% of what's
estimated, as a path through everything a run does seldom happens twice,
which isn't a share to aim at. The browser's, eight runs, still finding a
dozen branches new each run, and hundreds by call stack. So more of
`merged`, `drawn-places`, `drawn-click` and `handed` finds nothing; time's
worth spending on the browser, the editor's and the world's stacks, and
generators for what's unreached.

Tracing slows Bun fifteen times over, Chromium three, so `bun run
coverage` lifts the suite's five seconds a test; at 2000 inputs and the
browser, half an hour; `bun run coverage report` says again what was last
kept, nothing run.

## the corners it can't reach

Mapped 2026-12-02, from the user's: what corners exist in source and vscode
that we cant react with our fuzz coverage. The model's layers run under
Bun's coverage at 3000 inputs each property reach the projection, editing
and the core's merge well, frames at 98% of their lines, editing at 92%;
the browser's reaches the playground, which runs the real core, host,
editor and board. What none of them reaches, roughly by risk, the figures
Bun's lines where they're not said otherwise; measured since by istanbul,
lines and branches, above:

- **the program itself,** `source/program/`, 3,300 lines: its sockets, the
  agent's endpoint, saving, the watcher, the lock, the working copies;
  never loaded, the world playing the program's side of a page's socket by
  a copy of it, so a fix there is made twice, as acknowledging every edit
  was. **Reached, 2026-12-02,** its pages' sockets, `_Pages_Program_`,
  the world's own; and since, by `served`, the program itself, its
  endpoint, its watcher, its working copies and its restarts: `Program`
  from 2% of its lines to 61%, none of its branches to 38%; the working
  copies, `Copy_Program`, from none to 68% and 52%; the watcher from 3% to
  82% and 61%, and at a thousand inputs, the port kept on a restart, the
  program 70% and 50%, the copies 68% and 58%, the watcher 85% and 76%;
  still not `doctor.ts`, the command, run as a process;
- **coming back from what doctor kept,** `Saved_Shell`, `core/check`,
  `Check_Documents`, `Check_Tasks`, at 0 to 3%: nothing restarts, nothing
  reads back what was saved, nothing hands the checks what's broken.
  **Reached, 2026-12-02,** the world restarting from what it saved, read
  back through the checks, which found only the order of a request's aim's
  keys changed; still nothing hands the checks what's broken. **Reached,
  2026-12-02, what's broken too,** `tests/Corrupted.test.ts`: a state the
  core came to in a world run, saved as the program saves it, then changed
  in a few places as a file on disk can be, a field taken out, a value of
  another kind in its place, a part copied over another, an item doubled or
  two swapped, a number or a text changed, or the whole of it JSON that's no
  record; never its format, which hides every other check; read back never
  throwing, refused with each issue at its place, or run on as a restarted
  doctor runs, every file opened again as it was and as changed on disk,
  every job waiting taken, every open task's changes accepted and ended, and
  what it saves then reads back. The world's runs in `tests/events.ts` now,
  shared by both properties. Fifteen thousand runs found nothing: reading
  back holds. The checks' branches from 50% to 68%, their conditions from
  none to 35%, what's saved from 55% to 65%; the world still gives one task
  and one job, so a task's other kinds, ended, applied, aren't checked yet;
- **the agent's own path,** `agent/protocol`, the `doctor` command, its
  diffs and its brief, and `Copy_Shell`, what an agent changes in its
  working copy made proposals: the world's agent hands the core proposals
  already made, so none of it runs. **Reached, 2026-12-02,**
  `tests/Threaded.test.ts`, `threaded`, 2026-12-02, the editor's model made
  recursive, a change stated on another's text: a document of a few short
  lines and the replacements proposed on it, apart, each replacement's text
  with replacements stated on it in turn by sources other than its own and
  those it's within, two deep; about half the models drawn hold a change
  within another, three in ten two deep. Holding that the check takes it;
  that any sources applied give the text worked out apart, each replacement
  its text with what's within it of those sources applied; and that an edit
  inside any replacement's text, at any depth, undone gives back the model,
  and, apart from every change within that text, leaves a model the check
  takes, what's within replacing the same text as before. Its first runs
  found edits cutting into a change within, which the editor keeps from
  happening as it does on the document, its lock, the property's to hold
  to, not the model's; held so, 300,000 runs on three seeds after, holding.
  **The editor's fuzz widened with it,** `tests/arbitraries.ts`: now and
  then a third proposal threaded through one of the others', a change
  stated on the text a replacement puts in, in any decision, so `drawn`,
  `drawn-places`, `typed` and `drawn-click` draw and type into threaded
  text. Their oracles first held to it, as they'd only known the document's
  proposals: the text as proposed takes in sources at every depth; a place
  in a change's words under what an applied change within takes out isn't
  drawn, as one inside a removal isn't. Then found, fixed: a change whose
  words a change within takes out whole had no place left to draw a caret
  in, now an empty piece of its words kept at an edge a change within
  takes; typing at the point a change within sits landed one side of it
  while the caret was drawn the other, now its edges locked in the words
  it's on; a frame a move lands in left out what's within the changes it
  carries, now taken in; and a change was framed by its own words, where
  with a change within them they end in a line break, so its frame was a
  line short, now framed by its words as drawn. Kept:
  `tests/corpus/typed/78f5b8f2432561aa.json` and `cc40dabf26dcc7a9.json`,
  the second written by hand, its message's shape kept already, and in
  `drawn-text/` and `drawn-places/`. `typed` at 3,000 runs on nine seeds
  after, `drawn` on four, holding.

  `tests/Stepped.test.ts`, `stepped`, 2026-12-02, threading as an agent
  hands it back: a file of a few short lines, a stretch of them rewritten
  in two steps, each changing something and the two together, lines kept
  around it, each step read edited or rewritten, each its own proposal;
  `doctor changes` asked with the unit read in steps, `doctor done` with
  the proposals, through the protocol's own answers, the core taking every
  command. Holding that both applied give the copy, the first alone the
  text between, the second alone nothing. Its first runs drew a stretch
  whose steps undo each other, which an agent can't read, as nothing
  changed there; held to what can, 15,000 runs on three seeds after,
  holding.

  `tests/Restated.test.ts`, `restated`, 2026-12-02, threads as a tree: a
  source's changes on one text replaced, as a revision's next version or a
  settle replaces them, `restatedAt__Text`; drawn at random, a document
  and replacements on it and on their words, three deep, any text in it,
  any source with changes there, those changes kept, their words edited,
  or dropped. Holding that every change stated on the old changes' words
  is placed where its words now fall, whole, or counted dropped; one the
  edit didn't touch on the same words, not stale; one it touched stale,
  over the words it was written on; and the check takes the tree as it
  took the one before. 60,000 runs on three seeds building it; carrying
  made by characters after, `transactionOf__Characters`, 20,000 runs on
  three seeds, holding. Since 2026-12-03, every other input hands the
  restate the edits themselves, as a revision of a proposal's own words
  does, so both ways of carrying are held.

  `tests/Grown.test.ts`, `grown`, 2026-12-03, threads as a tree grown
  through the doctor command's own answers and the core's commands,
  `tests/grown.ts`: a file of a few short lines, then a few steps, each a
  job on the file handed back as a new proposal, a job on an open
  proposal handed back as a new proposal inside its words or as its
  revision, a proposal accepted or rejected, or a stale one settled.
  Holding that the core takes every command but a decision or a settle it
  says why it declines; a job handed back gives its copy, with what it was
  given and handed back applied; the tree's check takes it; every stale
  entry names a change; and what's kept across a restart reads back. An
  agent told what to change, a clash, a change in part of another's text,
  a revision changing nothing, hands back nothing, as it would. Its
  findings, each fixed and kept in `tests/corpus/grown/`, each a named
  test in `tests/Copy_Shell.test.ts` failing without its fix: the clash
  check looked only at the file, so two new proposals over one span inside
  a third's words both landed, the tree refused; a revision's lines
  compared afresh put its change beside an accepted insertion and refused
  it, now a revision's edits inside its own words revise them in place,
  `revisedIn__Words`, handing the landing the edits themselves, so what's
  stated on its words is carried by what it did, not by the words compared
  afresh, which had kept an accepted proposal whose words it took in whole;
  a revision putting back words its proposal took out was put on the file
  and lost, now an insertion touching the revised proposal's words goes on
  them; a deletion at a proposal's edge read with the space after it, and
  an insertion in a revision read at the line's end, slid to the
  equivalent place inside the words, `slidOf__Change_Copy`; a change
  taking in an accepted insertion at its edge, on the file or in a revised
  proposal's words, landed without it, now refused, as the text can't say
  it's inside; a revision taking in what's stated on its words whole was
  put inside it, within itself, now on its own words, and one changing part
  of it refused, `issuesOf__Descendants`. 2,000 runs on eleven seeds,
  holding.

  `tests/Structure.test.ts`, `structured`, 2026-12-04, a change read by
  its syntax, `readOf__Structure`, `STRUCTURE.md`: a JavaScript text,
  one of four, edited at random by its lines as an agent's change is,
  lines taken out, copied, moved, swapped, statements put in, names
  changed, much of it broken syntax. Holding that what's outside every
  part reads the same either side, spacing aside, so the parts hold every
  change, whatever's matched; and that the proposed side indented again
  reads the same where its tree's the same. Its first finding, at its
  131st run: indented again, a broken text's tree wasn't the same, as
  tree-sitter recovers from broken syntax by what it costs, spacing
  counted, so the check is held to the trees, which are all the matching
  answers to; for a text that parses, spacing never changes its tree.
  2,000 runs on seed 20261204, holding.

  `tests/Structure.test.ts`, `structured-markdown`, 2026-12-04, the same
  for Markdown, `doctor:markdown`: a Markdown text, one of two, headings,
  sentences, lists nested, task lists, a table, a fence, quotes, a
  definition, edited at random by its lines, lines taken out, copied,
  moved, swapped, lines put in, a fence's half among them, words changed.
  Holding that every character but spacing is in exactly one of its tree's
  words, in order, either side, so a change to any mark is seen; and what
  any reading must hold, `expectHeld`, shared with `structured` now: the
  parts holding every change, and its changes, cut by its reading, in
  order, none two at one point, rebuilding what's proposed. Not indented
  again, as indenting changes what Markdown means. 2,000 runs on seeds 7
  and 8, holding, `structured` too after the matcher's recovery changed.

  `structured`, 2026-12-04, after the matcher's pairing of copies changed,
  found at seed 12 a check crying wolf: the proposed side indented again
  read the same units, but its summaries, sorted with their spacing, came
  in another order, and were compared without it; now sorted after the
  spacing's taken out. Its input kept, `tests/corpus/structured/`. Both
  properties 2,000 runs on seeds 11, 12 and 13, holding.

  `tests/Planted.test.ts`, `planted`, 2026-12-04, from the user's: yes
  build the planted ideas property. Readings held to the truth, not only
  to what any reading must hold: ideas planted in a JavaScript file,
  `tests/planted.ts`, named functions and unnamed `register("…", () => {})`
  callbacks, each a list of statements, every statement's text its own;
  then up to four ideas, a statement put in, taken out, moved into another
  block, its number edited, a name renamed through the file, a statement
  wrapped in an if, a run taken out into a new function, its call put in
  their place, each known for what it touched. Holding that the reading
  holds what any must, `tests/held.ts`; that nothing on a line no idea
  touched is marked; that a statement moved into another block reads as
  moved, never taken out and put in, nor kept while what it passed moves;
  and that a statement wrapped is neither taken out nor put in, its if put
  in. Within a block a statement was moved round in, either side of the
  swap is fair, the rest allowed to read as moved. Its findings, every one
  the matcher's, each kept in `tests/corpus/planted/`: a wrapped statement's
  function's braces marked, its body taken for the if's; a function's one
  statement extracted, the function read as new; callbacks paired
  crosswise as a statement moved between them; bodies swapped; an extracted
  statement edited paired with the call in its place; a moved statement's
  edits outweighing its move; renamed parameters and a replaced statement
  leaving the function's parts unmatched; a callback's function taken for
  another's. Fixed as STRUCTURE.md says, then 2,000 runs on seeds 1 to 8,
  holding; `structured` and `structured-markdown` on 18 to 23, holding.
  `planted-grouped`, the same file, 2026-12-04, from the user's: okay go
  ahead with stage 2; asked first, are you saying a real llm or whatever
  is going to do that work, and answered, no, test code that knows what
  it planted. Ideas planted apart, each in blocks no other touches, a move
  two, an extraction its new function too, no rename; handed back by a
  stand-in agent that knows them, through doctor's own protocol in memory,
  a shell and the agent's endpoint as tests/Agent.test.ts wires them, the
  copy's readings the real modules': `doctor changes`, each change known
  by the blocks of the words it takes out and puts in, so by its idea; a
  proposal for each idea, the moves found between its own changes, a frame
  over the file; `doctor verify`, `doctor done`. Holding that no change
  holds two ideas' words, nor a block's no idea touched; that the grouping's
  taken; that each idea's proposal applied alone gives the file with that
  idea alone; and that all of them give the copy. Its findings: the
  stand-in's own frame stopping short of an insertion at the file's very
  end, the frame now over every line given; and, doctor's, two moves
  offered that couldn't both be said, an extraction's two statements a
  change each, into the one change their new function's put in by, fixed
  in the cut, STRUCTURE.md, its input kept. Then 2,000 runs on seeds 1, 2
  and 3, holding; `planted` on 9 and 10, `structured` and
  `structured-markdown` on 24 and 25, holding.

  `planted-threaded`, the same file, 2026-12-04, from the user's: go ahead
  with stage 3. Ideas planted anywhere, a rename through them all, sharing
  lines; handed back by the stand-in through the protocol: doctor's
  changes gathered into regions by their lines, each bounded by kept lines
  found in every version of the file by their keys, what each line is
  across versions, so each region's text after each idea known, and the
  ideas that changed it, in order; a region one idea changed that idea's,
  one more changed read in steps, a step each, stated one on another, a
  stepped region with no lines a side or a step taking in a kept line
  beside it; every region a unit once any's stepped, as a file with units
  is read by them alone. Holding that the grouping's taken and that the
  ideas so far, their proposals applied, give the file with every region
  as they left it, a later idea's step applying only with the earlier's.
  Runs whose truth can't be followed, a boundary line moved away and back,
  passed over, about one in twenty-five, `why_PassedOver` saying why. Its
  findings, doctor's: an empty side across from whole lines taken out or
  put in given the next line, unchanged, as its own, the copy's lines of a
  line taken out said to be the line after it, which had passed over
  nearly half the runs; and a step with no lines taken, its lines left as
  an empty line, the text applied not the text meant, now refused, saying
  to take in a kept line; both fixed as STRUCTURE.md says, their inputs
  kept. Also found, the stand-in's own: units said for stepped regions
  only, where once any's said every changed line needs one. Then 2,000
  runs on seeds 1, 2 and 3, holding; `planted` on 11, `planted-grouped`
  on 4, `structured` and `structured-markdown` on 26, holding.

  Fixed from what was open, 2026-12-03, the user's to decide: a proposal
  carried across an edit of its line, not its words, made stale and its
  line doubled, `carriedOf__Head` comparing the file's versions as drawing
  does. Carried by characters now, a file read, a task applied, a file
  deleted and the editor's history alike, `transactionOf__Characters`, and
  a change an edit swallows collapsed where the edit begins, never
  backwards, `carriedOf__Range`; each case of the walkthrough a line of a
  named test in `tests/Model_Documents.test.ts`, failing without each fix.

  Fixed from what was open, 2026-12-03, walked through in an artifact and
  decided by the user, B: a change around an accepted one picked it up
  again where its words came back in a revision, as carrying into a
  change's words compared them afresh. What a change keeps of the words it
  replaces is recorded when it's made now, `kept`, carried by edits, so
  words written anew are never kept; `grown` holds every shape to the copy
  since, its corpus's `bb 👍🏽` among them; a named test in
  `tests/Copy_Shell.test.ts` failing without it. The corpus's replacements
  written before were given `COMPARED`, as what's saved is read.

  `tests/Handed.test.ts`: a file and an agent's edits of it in its copy,
  words, lines put in or taken out, joined, broken, moved; `doctor
  changes` asked through the protocol's own answers, every line taken out
  and put in again said a move, and asked again; the file the agent writes,
  each change framed by its own lines, the changes grouped any way into
  proposals, a move's two in one; `doctor done` with it, its commands
  handed to the core; holding that it's handed back, every proposal applied
  gives the copy's text, and, nothing moved, each alone just its own
  changes. A third of its runs steered toward moves, lines each their own,
  edits mostly moves, as a moved line seldom reads as one taken out and put
  in among lines that repeat. It found, fixed, a file's last line, with no
  line break after it, moved up: the protocol landed its line break first
  at a line's start, which the core lands rotated, the line put before the
  one it was meant to follow; now `shapeOf__Move` matches what the core
  lands, `landedOf`, the core's rotation, not the text put in as it was.
  **Widened, 2026-12-02,** with the reading of changes: in half its runs
  the agent reads its changes its own way, doctor's blocks joined over the
  lines kept between them, each read edited or rewritten, new or removed,
  said as `"units"`, its moves found among the changes as read; and it
  holds too that each change lands read as the agent read it. It found,
  fixed, two changes putting text in at one place, a line put before an
  empty file's only line and one after it, in two proposals: accepted both,
  they went in the wrong way round; now refused, so they go in one. Its own
  oracle had applied such two in the wrong order, fixed; both inputs kept.
  150,000 runs on six seeds after, holding.
  `Protocol_Agent` at 42% of its lines, `Copy_Shell` at 63%, twenty-four
  thousand runs holding. Still not: the brief, `Brief_Agent` and
  `Diff_Agent`, a file made, deleted or renamed, more than one file, a
  revision, a frame the person set. **Reached, 2026-12-02, in the world,**
  an agent as `doctor`'s endpoint answers it, `_Agent_`, the program's own:
  waiting and offered a job, its brief made; calling on it to take it or
  check in, to preview, verify or hand back what it changed in its copy,
  the job's given files with a line changed, what changed asked first, or
  to ask; its calls kept in the mailbox, so the pages say whether it's
  listening. `Agent.ts` from none of its branches to 50%, the protocol 38%
  to 44%, the preview, `Preview_Shell`, from never run to 74% of its lines,
  the brief 20%. Found, through the corrupted state's property on the
  worlds it makes: a head stated against no version its file had read back,
  and ending the task threw; now every version the core carries something
  from, an open task's heads', the files it's seen, a job's and its given
  files', a round being worked on, must be one its file has been and still
  keeps the edits from, `issuesOf__Versions`, tested in
  `tests/Saved.test.ts`. Still not: `Diff_Agent`, as the world's file
  hasn't changed since the agent last saw it, a revision, files made or
  removed by the agent, more than one file;
- **a task beyond its plainest course:** questions and answers, a stop, a
  rerun, a task ended, applied or discarded, more than one task or file, a
  file renamed or deleted, `Model_Tasks` at 41%, `Jobs_Shell` at 47%,
  `Changed_Shell` at 11%, `Renames_Documents` at 0%, by istanbul 48% of
  `Model_Tasks`' lines and 35% of its branches, `Jobs_Shell`'s 68 and 47,
  `Changed_Shell`'s 10 and 5, `Renames_Documents`' 4 and none; requests
  sent and decisions made through the editor's own commands reach the core
  in the world now, the rest of it still not. **Reached, 2026-12-02, most
  of it,** the world's events, `tests/events.ts`, widened: a person asking
  a page to start or stop the task, end it, applied, cancelled or
  discarded, show another task or none, rerun or settle a proposal, answer
  the agent's question; the agent asking, checking in, finding nothing,
  noting; the file changed on disk and read in, renamed, deleted; each page
  held to the core on its own file, in the task it shows, that task one the
  core holds. Found, fixed, each kept in the corpus with a test of its own,
  failing without it: a file read in changed and then renamed lost its
  history, its new path opened afresh, so a version from before wasn't
  found and the core threw letting go of edits, now a rename keeps the
  file's version and edits, `tests/Model_Documents.test.ts`; a page's edit
  in a task still on its way when it switched to editing by hand kept the
  page's own model, the task's change of yours in it, which by hand
  couldn't be drawn, and threw, now the host keeps its editor's model only
  in the mode it was made in, `target_Editor`; a proposal rerun by a page
  that hadn't heard its file was renamed started the work on the file gone,
  and taking it threw, now the core follows a page's path through the
  renames to where the file went, `pathNow`; a page's two edits in a task
  on their way, the file changed on disk before they arrived, the second
  taken as stated against the text after the disk's change, its change on
  the wrong line, or past a deleted file's end, which what's saved then
  fails reading back, now an edit that changes no text keeps its own base
  for the edit after it; and, through `tests/Corrupted.test.ts` on the
  richer worlds, a saved task with a head doubled read back and ending it
  threw, now a task's two heads on one file, or two requests, questions or
  proposals of one id, are refused at their places, `issuesWithin__Task`,
  the checks' `issuesOf__Twice` shared. Measured at 500 inputs, Bun alone:
  `Model_Tasks` from 32% of its branches to 62%, its conditions 12% to 26%;
  the core's `Shell.ts` 42% to 59%, 16% to 37%; the host 47% to 69%, 25% to
  50%; jobs 39% to 55%; the documents 46% to 64%. Still not: more than one
  task or file at once, a file deleted and back again, `Renames_Documents`,
  the program's pairing of a file gone with one made by its text, as the
  world says a rename outright, and `Changed_Shell`, the agent's copy's.
  **More than one task and file, 2026-12-02,** as above, five hundred of
  fifteen hundred worlds with two tasks and proposals on two files. Found,
  fixed, kept in the corpus with a test failing without it: a file renamed
  back onto its old path, where a task still had changes stated against the
  file gone from there, left them against the gone file's version, and
  applying the task threw; now a rename carries the changes already on the
  path it lands on, the source's arriving at its own version, its text's.
  Measured at 500 inputs: the host's conditions from 50% to 67%, the jobs'
  37% to 50%, the preview reached every time, not by luck; the tasks'
  branches 62% to 56%, as a third fewer runs are drawn evenly;
- **time:** a job gone quiet, a wait timed out, a job given out and never
  acknowledged queued again; the world's clock moves, but no timer fires.
  **Reached, 2026-12-02, the most of it,** with the agent's endpoint in the
  world, below: the clock moved on by seconds or minutes about the minute
  an offer lasts and an agent's counted listening, so offers lapse and are
  made again, a call on a lapsed offer's answered so, and an agent falls
  quiet, the mailbox's conditions from none to half; still no wait that
  times out, as the world's agent never waits on an answer;
- **the editor beyond typing:** of the viewer's 62 commands the editor's
  fuzz sends 9, typing, moves, clicks, deletes, undo and redo; the
  browser's clicks only on lines, reaching the cards, buttons and menus
  only by Tab and a space; never a frame cut, nudged or restored, a fold,
  a menu, a request written or a quote dropped, an answer, accept all.
  **Reached, 2026-12-02,** `tests/steps.ts`'s commands, each made from
  what the editor shows as it's done: a frame folded, its edges grabbed and
  dragged, nudged, cut, restored or kept, all of it accepted; an action on
  a proposal's card, a confirmation, a request on it edited, removed or
  dismissed; the menu opened, stepped through, an item chosen, opened
  first where it isn't; the request form opened on the document, the task
  or a new one, its quote dropped, sent, opened first where it isn't,
  closed, left; a copy, a cut, a scroll, a notice dismissed. The editor
  without a page now asks its host as the editor does, in the world the
  page's real host, so what the editor asks reaches the core there, and it
  projects from the host's last update, a task's header and frames and
  all. The viewer at 66% of its lines, from 39; what doctor saves at 91%,
  the checks at 75%. They found, fixed, each kept in the corpus: a cut at a
  frame's first line asked for a frame of no lines, lines 1 to 0, which the
  core set, 0 to -1, and what doctor saved then failed its reading back, so
  it would have stopped saving its state, now the viewer cuts only between
  a frame's lines and the core declines a frame of no lines or past the
  file's end, saying why, tested in `tests/Host.test.ts`; and a frame
  folded over the caret, the caret in its lines as they are, left the
  selection drawn nowhere, now moved to the folded block's start;
- **VS Code,** `vscode/`, 1,700 lines: the adapter keeping VS Code's own
  copy of a file and doctor's in step, another writer racing the pages and
  the agent, as the world races them; never loaded. **Reached, 2026-12-02,**
  by `adapted`: the languages and themes, `Languages_VsCode`, 100% of their
  lines and 94% of their branches; the adapter, `Adapter.ts`, 16% and 9%,
  its answers to the page, not yet its opening a file; `bun run coverage`
  had counted only `source/`, so `vscode/` read as never loaded whatever
  ran it, and counts it too since;
- **the real page and the board,** `ui/page`, its socket and VS Code's
  webview messages, and `ui/board`: the browser runs the playground's page;
- **highlighting,** `ui/languages`: run in the browser, its output never
  checked, where what's highlighted again after an edit should be what's
  highlighted from nothing; measured, not even run, as the browser's fuzz
  never opens the grammar example, the only one that draws with it. Had
  all along, 2026-12-02, in `tests/Languages_Grammar.test.ts`: each line's
  work kept, edit after edit, the same as working the whole text out afresh,
  every stretch and state, by the real grammars; missed by the map, as `bun
  run coverage` and `bun run fuzz` run only what `checkedFuzz` fuzzes, and
  it was fast-check's own; now `checkedFuzz`'s, `highlighted`, so both run
  it, a failure kept. The grammar example draws views to read, not an
  editor, so the browser's fuzz has nothing to type in there;
- **the agent's preview,** `Preview_Shell`, at 0%, known to frame some
  edges otherwise than the editor does; run since 2026-12-02 by the world's
  agent, 74% of its lines; framed by the editor's own growing since
  2026-12-02, moved to the core for both, so the two can't drift apart.

**To be reached, from the user's: yes do all three in that order,**
2026-12-02: the program's handling of a page's socket run by the world
itself, not a copy, with faults, a page's socket dropped and the page
coming back, and the program restarting from what it saved, read back
through the checks; the agent's own path, what it changes in its working
copy made proposals that, applied, give back the copy's text; and the
editor's fuzz sending frames, folds, menus, cards and requests too. After
them, VS Code's adapter a writer in the world, a clock that fires timers,
and highlighting's property.

## what makes a check worth having

What's checked is what a person would notice wrong, said as what must hold
whatever's drawn: text as shown equal to the text, a caret where it was put,
nothing lost, nothing thrown. A check that cries wolf is fixed before its
findings are, as the browser fuzz's first were: an undo compared against
what folding had changed, a caret out of view after a copy that moved
nothing. And what can't happen isn't drawn: a generator that makes models
the editor can't hold finds bugs no one will meet, so it's held to what the
editor can come to hold, and said so beside it.

## open

What's been found outside what was being changed, kept to be fixed when the
user says, each with its repro:

- **a click on the row above,** markdown, 1024 wide: after a drag and the
  wheel, a click on a line's text put the caret on the row above, every
  time it's run again; found measuring, 2026-12-02, shrunk to ten steps,
  `bun tests/browser/fuzz.ts markdown replay
  tests/corpus/browser/markdown-61325.json`;
- **a click leaving the editor unfocused,** markdown, 640 wide: a click on a
  line's text left the editor without the focus, a caret drawn; found
  measuring, 2026-12-02, its counters on, not yet run again, `bun
  tests/browser/fuzz.ts markdown 422775 1 150 shrink`;
- **the EditContext's caret a character past the drawn one,** javascript,
  after a composition put away, a click and an é typed: once in a sweep
  under coverage, 2026-12-02, seed 935783, never again on its own, so
  noted, not chased;
- **waves meeting,** javascript, as it opens: a change of yours is waved a
  pixel either side of its straight ring, so two of yours on lines one
  over another, 5 and 100 on lines 4 and 5, their straight rings twice the
  block inset apart, 1.86px, touch where their waves bulge toward each
  other; seen 2026-12-03 building the browser fuzz's rings check, which
  measures a wave by its straight ring, its fill, so doesn't find it. The
  user's to decide: a wave inset by its amplitude, or rings of yours kept
  further apart.
- **a disk change that changes nothing, waited for,** served: one page on
  `let n = 1`, the file changed on disk twice by the same pick, the
  second writing what's there already, so the watcher hears nothing, and
  the served world waits on it and fails, "never: the program heard
  world.txt change on disk", every time it's replayed, and on the commit
  before the change it was found under, 69bd72b, so not that change's;
  the generator, or the wait, to hold to a change that changes something;
  found 2026-12-03 at length, `FUZZ_RUNS=2000 FUZZ_SEED=20261204
  FUZZ_KEEP=1 FUZZ_CORPUS=0 bun test tests/Served.test.ts --timeout
  900000`, the input, kept out of the corpus till it's fixed so the
  suite stays green, `[{"run":["let n = 1\n",[0,0],null,[{"kind":"DISK",
  "how":"CHANGED","pick":0},{"kind":"DISK","how":"CHANGED","pick":0}]],
  "faults":[]}]`.
- **a small expression anchored across unrelated statements,** the
  matcher's top-down pass, `HEIGHT_LEAST__TOP`: an expression of height
  two, `planted.lines_Before`, found in a statement taken out and in a new
  one, is paired top-down, so it's cut out of both, the removed statement
  and the new one each with a hole, said of neither as moved. Found
  2026-12-04 triaging the mutation survivors, `operator@738:41`, `>=` to
  `>`, reading d7a6e4e's `tests/planted.ts` better, and 34 of 525 real
  changes otherwise. A design question, not a slip: the least height
  raised, or a small anchor's pair kept only under parents paired, to be
  measured on the history first.
  Seen again on aca4d23, `operator@750:41`, 29 of 474.
- **a construct kept in place by weight, where it was only added to,** the
  matcher's `keptInPlace__Container`: a container matched where its
  parent's counterpart doesn't hold it is moved back to that counterpart's
  child of its type holding the most of what it held, by weight, and where
  a construct was only added to that undoes a better pairing. Found
  2026-12-04 triaging the mutation survivors, `if@629:8`, the weighing
  never taking a container, read better in each of its three smallest of
  40 real changes. Repro, as TypeScript: before `if (task === undefined ||
  task.kind !== "OPEN") return`, after with `|| state.problems.some((p) =>
  p.id === task.id)` added, read as the whole if rewritten, both terms
  taken out and put in again, where without the weighing only the term put
  in; and `const threads = sources.flatMap(…)` wrapped as `threadedOf({
  proposed: sources.flatMap(…), thread })`, read as its words taken out
  and put back, where without it only the wrapping put in. The weighing's
  for a function whose one statement was taken out into a new one: to be
  measured on the history, the readings with and without, before choosing.
- **a comment edited read as removed and new,** the matcher's recovery,
  `weightsOf__Leaves` in `shareOf__Leaves`: a comment's one leaf, its
  whole text, shares no word with its edited self, so its share's none,
  and it's read as taken out and another put in, where with no weights at
  all, a leaf's share a half, it's paired in place, edited. Found
  2026-12-04 triaging the mutation survivors, `call@1342:5`, the weights
  left empty, read better in its smallest of 72 real changes, each a
  comment, and otherwise elsewhere. Repro, as TypeScript: `// doctor's
  palette in VS Code: its seven points read from its styles` with
  `eight` for `seven`, the line after untouched. A comment's words, its
  text split as Markdown's sentences are, would give it a share.
- **a construct wrapped in place read as moved to an exact copy put in
  elsewhere,** the matcher's top-down pass: `hand({ changes: [{ … }] })`
  wrapped as `hand({ changes: onFile([{ … }]) })`, with `const typed = {
  changes: [{ … }] }` put in after, reads the pair `changes: [{ … }]` as
  moved into `typed` and the wrapped one as new, as the copy's the one
  identical; where the wrapping in place and a copy new would be closer to
  what was done. Found 2026-12-04 writing the test of the top-down pass's
  height, `tests/Structure.test.ts`, which holds only that nothing's taken
  out and put back unchanged. Minor: neither reading's wrong.
