# Fuzzing

How doctor is fuzzed, so it stays robust as it grows: what's drawn at
random at every layer, what must hold of what comes out, and how a failure
becomes a fix and a test kept for good. Decided 2026-12-02, from the user's:
we need a healthy amount of scope/contained indeterminism layered throughout
all the possible user interatction paths... take it to the next level to set
us up to have robust healthy app/tool.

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
   move carries, a change of nothing only yours. Holding: the lines drawn
   as proposed are the text with the applied proposals' changes, line for
   line; every place in an applied change's words is drawn; a click on any
   place drawn puts the caret just there. No browser, 1,100 models a run in
   130ms. **Built 2026-12-02,** and on its first runs every property failed
   within a hundred models: the frame boundary bugs in
   `EDITOR-COMPONENT.md`, fixed, after which 25 seeds of 500 models each
   hold.
2. **The editor's own logic,** without a browser: the viewer's commands
   lowered over a layout faked as a grid, moves, extends, typing,
   compositions, deletes, undo and redo, at random, in swarm, against a
   plain string of what the text should be; the caret drawn after every
   edit, the EditContext told the lines it's on, what's typed where the
   caret was, and undoing all of it giving back the start. Not built yet.
3. **The program behind the page,** as a deterministic simulation: edits
   from pages, decisions, starts, an agent's rounds, frame cuts, delivered
   in an order the scheduler draws, faults among them, an ack delayed, a
   restart; the page and the program agreeing once all's delivered, no edit
   lost, a proposal's round kept, nothing thrown. Not built yet.
4. **The browser,** `tests/browser/fuzz.ts`, trusted input in Chromium on
   the playground's examples, its steps today drawn by its own generator
   and shrunk by its own delta debugging; to move onto `fc.commands`, swarm
   its kinds of step, add timing, keys sent with frames held as well as
   settled, and the surfaces it doesn't reach: Tab and Escape, the buttons
   and cards, manual mode, a narrow editor.
5. **Around them:** the corpus of failures kept and replayed, a budget for
   each layer in the suite, `bun run fuzz` running them at length,
   time-boxed, grouping what fails.

## what makes a check worth having

What's checked is what a person would notice wrong, said as what must hold
whatever's drawn: text as shown equal to the text, a caret where it was put,
nothing lost, nothing thrown. A check that cries wolf is fixed before its
findings are, as the browser fuzz's first were: an undo compared against
what folding had changed, a caret out of view after a copy that moved
nothing. And what can't happen isn't drawn: a generator that makes models
the editor can't hold finds bugs no one will meet, so it's held to what the
editor can come to hold, and said so beside it.
