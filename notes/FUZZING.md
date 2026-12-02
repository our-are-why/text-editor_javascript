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
   deciding one proposal at once. Not yet: faults, a socket dropped and a
   page coming back, the program restarting from what doctor kept; a page
   on another file, or by hand; and what's typed lost where two pages type
   in one word at once, one page's kept, which isn't checked, the core's
   merge deciding.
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
