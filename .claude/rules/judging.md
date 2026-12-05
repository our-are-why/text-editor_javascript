# Judging by rounds

How the user and Claude tune what doctor reads and draws, its semantics
and its UI: rounds of concrete cases, each judged by the user before
anything's built. Set up with the user on 2026-12-05, over six rounds of
change boxes; the cases and their verdicts are `tests/judged.ts`, the rules
they gave `notes/STRUCTURE.md`.

## A round

- A page, published as an artifact, private to the user: each case in a
  frame of its own, a small real file in JavaScript, TypeScript, JSON or
  Markdown, what changed said in a line.
- **Drawn** where the rule's built: doctor's own drawing, the case landed
  through the core as an agent's hand-back, moves said as an agent would
  from the moves doctor offers, shown on doctor's page in Chromium, cut to
  the original text and the proposed text, nothing else. **Sketched** where
  it isn't: drawn by hand in the editor's style, boxes outlined as the
  editor outlines them, said to be a sketch.
- Each frame says the rule Claude would apply, its prediction written
  before seeing the drawing, and, drawn, whether the drawing matched. Where
  Claude departed from what the user chose, or the reading changed its
  mind, the frame says so, apart from the rest.
- Where readings compete, sketches A, B, C side by side, the user picking
  one beside the verdict.
- The user marks each **yay**, **kinda**, **nay** or **maybe**, with a note,
  and copies the feedback back. Yay: right. Kinda: acceptable, close, could
  be better. Nay: wrong. Maybe: undecided, could go either way; kinda and
  maybe aren't the same.

## Between rounds

- Verdicts in, Claude states the rules they give back, plainly, each with
  the user's words; where verdicts contradict, it asks with the cases side
  by side, never picks silently.
- Nothing's built mid-round, nor before the round that tests a rule is
  judged: "continue giving me different cases to judge... where each round
  is built on your hopefully improved understanding". Each round tests the
  last round's rules and probes where they'd break.
- Mix kinds of file, to pull apart what's universal from what a language's
  module decides: "file kind semantics kind of matter".
- What's to come after a branch, a concept the rounds found, wrapped,
  swapped, is noted in `notes/STRUCTURE.md`, not built.

## Building

- Every judged case becomes a hand test, `tests/judged.ts`, the drawing the
  user chose, held by `tests/Judged.test.ts`; a case judged again is
  changed there first.
- Then the rules are built until every case holds and the suite's green; a
  test pinning a drawing the user's since judged otherwise yields to it.
- A round drawn by doctor follows the build, so the user sees the rules as
  built, the departures flagged.

## The tools

In `.claude-session/frames/`, which outlives a restart:

- `render.ts`: draws a round's examples through doctor's real program in a
  git project of its own and screenshots each, `EXAMPLES=<file>
  OUT=<folder> [MOVES=1]`; a heavy job, run through `testrun.sh`, `pgrep -c
  chromium` 0 after.
- `markup.ts`, `dump.ts`, `judged-check.ts`: a drawing as markup, ⟪K: … ⟫,
  doctor's drawing of a case written the same way, every judged case
  checked against doctor's drawing as it stands.
- `page3.ts` with `sketch-template.html`: a sketched round's page;
  `page6.ts` with `drawn-template.html`: a drawn round's; `shot.ts` and
  `shot-frames.ts` look at a page at two widths and at single frames.
- Each round's cases: `examples*.ts`, drawn, `sketches*.ts`, sketched; the
  pages in `.claude-session/artifacts/boxes-round<n>/`.
