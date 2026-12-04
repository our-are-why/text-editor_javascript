# reading changes by their structure

How a change is cut into units, each unit's boxes found, and each unit
matched to its counterpart across a frame's sections, by what the text is,
its syntax, not by its lines. Begun 2026-12-04, on the branch
`semantic-units`, from the user's, piloting: we need to revisit, be more
critical and improve semantic change box grouping... look at the sleep
example in the demo... if signal aborted needs to be new... the replacement
change box grouping is disorienting... this is definitely probably one of
the hardest problems of this whole tool and probably the most important to
get as good and robust as possible.

## the problem

A proposal's change is drawn as boxes, a ring round what's taken out on the
lines as they are and round what's put in as proposed, each ring lit with
its counterpart as either's pointed at. Which text makes one box, and which
box answers to which, is the whole of what a reviewer reads; get it wrong
and a right change reads as a wrong one.

Lines decide it now, at three places:

- **finding units.** `unitsOf__Lines`, `Reading_Documents.ts`, makes every
  run of lines a line comparison didn't keep one unit, pairing what's
  taken out with what's put in by where they sit. It never finds a move,
  and never parts a run that holds more than one statement. An agent may
  say its units itself, but it starts from these.
- **a unit one ring.** A unit over two statements is one ring, one thing
  to point at; the rings joined across lines since, a comma and the lines
  after it, a ring bridged over an indent, went the same way.
- **inside a unit.** An edited unit's boxes come from comparing its words,
  a rewritten one is one box each side.

`sleep`, in the retry demo, proposal j-1.5, shows all three:

```
current                                   proposed
const timer = setTimeout(resolve, ms);    if (signal?.aborted) return reject(signal.reason);
signal?.addEventListener("abort", () => { const onAbort = () => {
  clearTimeout(timer);                      clearTimeout(timer);
  reject(signal.reason);                    reject(signal.reason);
}, { once: true });                       };
                                          const timer = setTimeout(() => {
                                            signal?.removeEventListener("abort", onAbort);
                                            resolve();
                                          }, ms);
                                          signal?.addEventListener("abort", onAbort, { once: true });
```

The line comparison keeps the two lines of the listener's body and pairs
what's round them by place: the timer and the listener's first line with
the guard and `const onAbort = () => {`, one rewritten ring, so the guard
reads as what became of the timer; and `}, { once: true });` with six
lines, the timer and the listener's call again among them. A statement
sits in different rings either side, and pointing at one lights the wrong
counterpart.

What happened, read by the syntax of both sides, their trees matched:

- the guard, an `if_statement`, is **new**;
- the listener's arrow function **moved**, whole, out of the call's
  arguments into a **new** declaration, `const onAbort = …;`;
- the timer's declaration kept its place, **edited**: `resolve`, its
  callback, now an arrow function that lets the listener go, then calls
  `resolve()`;
- the call kept its place, **edited**: its second argument the arrow
  function before, `onAbort` now.

The timer and the call keep their order, both before and after; only the
arrow function changed parents. That's what a reviewer should see: four
units, each its own ring or rings, each lit with its own counterpart.

## decided

Decided 2026-12-04, from the user's, and asked:

- **structure drives, lines only lay it out.** Syntax constructs, not
  lines, decide a change's units and their counterparts: in code, its
  declarations, statements and members; in Markdown, its blocks made of
  list items, table rows and sentences, then words; in JSON, its members;
  in prose, paragraphs and sentences. A file with no structure module
  falls back to a tree of its brackets and indents, and only then to lines.
- **deterministic per kind of file, one engine.** A structure module per
  kind of file, given in as a language module is, from a tree-sitter
  grammar: one engine, many grammars, tolerant of a half-written file, as
  difftastic, GitHub and Zed use it. `web-tree-sitter` and the grammars'
  own `.wasm`, JavaScript, TypeScript and TSX, JSON, to begin with; their
  native builds never run, `trustedDependencies` empty in `package.json`.
  Markdown's grammar ships no `.wasm`: its parser's chosen when it's built.
- **units at the level a reviewer decides at:** statements and sentences,
  each new, removed, edited, rewritten, moved, or moved and edited; never
  fused with a neighbour, so each answers to one counterpart, one to one,
  as rings already do (2026-12-03, Keep 1:1), at a finer grain. Joins
  across lines only inside one construct.
- **threading untouched.** Everything's still stated as spans of text, on
  the document or on another change's text, as `within` needs; structure
  only decides where a span starts and ends, and what pairs with what.
  Which units make one idea, a proposal, and which proposal threads
  through another, stay the agent's, which is a model already: the harness
  offers units, the agent groups them, and may still say its own.
- **a fast model, later, opt in.** A person may turn on an adviser, a fast
  model given the harness's units, that may only regroup or relabel them,
  as an extraction's a move and a new declaration; checked as an agent's
  hand-back is, so it can't change what's applied. Off by default, and
  only once the harness stands on its own.

## the pieces

1. **a structure module**, per kind of file, given in: a text's tree,
   every node's type, its span and its children, punctuation included,
   and which types are units, a statement's, a declaration's, a member's.
   Plain data the core reads; the core never knows tree-sitter.
2. **matching**, the core's, as GumTree does it: identical subtrees first,
   the tallest, each where it's the only one of its kind either side;
   then each node by how much of what's under it's matched, by its type;
   then, inside each matched pair, its children left over, the same text,
   then the same type, in order. Each match an identity either side.
3. **in place or moved.** A matched token's in place where it's in the
   longest run of matched tokens in the same order either side, by length;
   the others moved. In place tokens are the anchors: between two, what
   differs either side is what changes, and rebuilds the copy exactly.
4. **units and their parts.** Each unit a construct, matched or not, its
   parts the runs of its own tokens taken out, put in, moved out or moved
   in, by the side they're on, a part's owner its innermost unit. A unit
   matched either side with parts is edited, or rewritten where too little
   is shared; unmatched, new or removed; a moved subtree's parts answer to
   each other.
5. **reading and drawing.** A unit's parts are its boxes, lit together
   with their counterparts; inside, the boxes its matching gives, not a
   word comparison. To come once the core reads it right.
6. **the agent.** `doctor changes` numbers units, not runs of lines, moves
   found and said, the agent grouping them as now.

## what must hold

- the units' parts tile every change, and applying them gives the copy
  exactly, whatever's matched;
- what's only spacing never changes what's matched;
- a construct moved whole, the same text, is a move, not a removal and a
  new one;
- a construct the same either side, in place, is in no unit;
- `sleep` reads as above: the guard new; `const onAbort = ` and its `;`
  new, the arrow function moved into it from the call; the timer edited
  round `resolve`; the call edited, the arrow function out and `onAbort`
  in its place.

## the plan

1. the matching and the units in the core, JavaScript's structure module
   from its grammar, `sleep` its first test. **Built 2026-12-04:**
   `readOf__Structure`, `source/core/documents/Structure_Documents.ts`,
   given a structure module, `_Module_Structure_`, a text's tree and which
   types are units, plain data; the program's, `structureOf__Grammar`,
   `source/program/Structures_Program.ts`, from a grammar's `.wasm`, its
   UTF-16 indices made code points, JavaScript's units its statements,
   declarations, class members, object properties and comments. Matching:
   identical subtrees at least two high, the tallest first, one of a kind
   either side, several by how alike their parents are, then by where they
   sit among the tokens; each node by how much of what's under it's
   matched there, what's matched elsewhere, moved away or in, left out of
   the count, at least half; inside each matched pair, its children the
   same, then of a type by how much of their tokens' text they share, at
   least 0.3; a subtree matched away from its parent's counterpart that's
   under twelve characters let go, so a short expression's never a move.
   Kept, the longest run of tokens the same in order either side, by
   length; a unit's parts each run of its own tokens otherwise, taken out,
   put in, moved out or moved in, a token's unit its innermost, a new or
   removed one's the outermost new or removed round it, a move's the
   tallest subtree moved whole either side. `tests/Structure.test.ts`:
   `sleep` as above, nothing for the same text, nothing for spacing alone,
   a function moved past another one move; and `structured`, a property,
   `FUZZING.md`. Found by it: tree-sitter recovers from broken syntax by
   cost, spacing counted, so a broken text spaced otherwise can be another
   tree; what's matched answers to the trees, and for a text that parses
   spacing never changes it.
2. `doctor changes` offering them, a file with a structure module read
   by it, any other by lines as now;
3. the editor drawing a unit's parts, lit together;
4. TypeScript, JSON; Markdown, its parser chosen; a tree of brackets and
   indents for the rest;
5. measured on this project's own history, every commit's change to a
   TypeScript or Markdown file read, where a unit spans two constructs
   and where a pair shares too little counted, and properties holding
   what must.
