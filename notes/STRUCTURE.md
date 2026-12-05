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
- **given in, never fixed.** Decided 2026-12-04, from the user's: i just
  want to be clear that doctor should have no parsing baked in what so
  ever; asked, given in, not fixed. doctor's core and matcher know no
  syntax, only the tree a module gives; a project names each kind of
  file's module, by its extension, in its `.doctor/config.json`, kept
  with the project as `.doctor/.gitignore` leaves it: one of doctor's own,
  `doctor:<name>`, from `structures/` beside its source, or its own, a path
  from its folder, a file giving `MODULE_STRUCTURE`, its `treeOf`, `isUnit`, `isNamed` and `problemsOf`, so a project tightens
  or loosens what's a unit, or what's broken, as it likes. A kind of file
  with none, every one without a config, is read by its lines and words.
  A Markdown module, whatever finds its blocks and splits its sentences
  and words, is a module like any other, never doctor's core.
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

Decided 2026-12-04, after, from the user's, of broken syntax: i think
syntax errors need to be resolved first at the task level first before
proceeding on to proposals... that maybe too extreme... but i cant think of
a smooth ergonomic seamless blending of proposals and syntax error items in
the ui; and we probably need to tell the agent to fix the syntax issues
first; and, of tagging a kind of file as one that can break: a user or
host has the ability to provide their own interpretation or parser into
the language module, to tighten, or maybe loosen, what broken is, as a
user might have strong preferences on formatting that make it broken.
Measured first: of 4,000 random edits to JavaScript, 3,196 left it broken;
indented again, 3 of those parsed to another tree, tree-sitter recovering
by what a recovery costs, spacing counted; widening spaces inside lines,
none of 3,153; and the tokens never changed, either way. So code that
parses reads as designed, whatever its spacing, and what's broken can't be
read by its structure soundly.

- **modal: problems first, then proposals.** A structure module says what's
  wrong with a text, its problems, each where it is and what it is. Where
  a task's files have problems, they come first, at the task's level: the
  task is fixed before its proposals are reviewed, and a proposal's
  structure is read only where both its sides have none; elsewhere, its
  lines, as now. How the problems are shown beside the proposals is to
  come; for now, first.
- **the agent fixes them first.** A hand-back leaving any file it changed
  with problems is refused, each problem named, file and line, as
  `verify` refuses what else is wrong; a job on a task with problems is
  told to fix them first.
- **what's broken is the module's to say, and the host's.** No kind of
  file is tagged as one that can break: each module checks a text, by
  default its grammar's errors, a tree-sitter grammar's `ERROR` and
  missing nodes, and Markdown's and plain text's nothing, every text of
  theirs read; and a host may give its own check in its place, stricter,
  its formatting rules, or looser.
- so the canonical parse thought of first, a text parsed again from its
  tokens with its spacing made plain, isn't needed: a text with no
  problems parses to one tree whatever its spacing.

## the facts, from the diff to what's drawn

Decided 2026-12-05 with the user, piloting the retry demo, after three of
four bugs hid between the reading and the page: "i thought the whole point
of the determinisit ast stuff was to to make it fact based"; "why isnt the
change box stuff happening in the core... that seems to be beyond ui
itself"; "im not against the host wrapping the ui as a concept... but i am
against it introducing indirectino between core and ui"; "all of this needs
to be resolved and handled seamlessly and ergonomically and robustly before
merging".

Three stages, each one's facts the next one's input, the language's
structure module a hook into the core wherever a language needs its say:

1. **the diff,** deterministic, the core's: the copy as given against the
   copy, read by the file's structure module, units, parts and moves. What
   the agent's told, `holds`, is this, and nothing else.
2. **the agent's judgment,** recorded by the core as it's said: which
   changes make a proposal, a stretch read in steps, a change stated on
   another proposal's words, its own units, rewritten over edited.
3. **what's boxed,** deterministic, the core's, from 1 and 2 at the
   landing: each change's boxes, what was there and what's there now,
   replaced, inserted, removed or moved, the unit each belongs to; a unit's
   part taken out and its part put in at one place one replacement,
   `resolve` and the arrow function put in its place. Stored on the change
   itself, relative to its own texts, so it travels with the change.

What changes a change says what becomes of its boxes, each place that makes
or transforms one, the type requiring it: texts unchanged, shifted or
carried untouched, its boxes go with it; trimmed, settled, they're sliced;
texts changed, an edit of yours inside it or a thread restated, it's unread,
and read again against the text it's stated on by the core's own reading,
the program running it with the project's structure modules as it reads a
landing's proposals now, queued, never on every keystroke inside a command;
what's unread says so till then. A
change in a file of no module, or one that doesn't parse, says so: compared
by its words, explicitly, as a fact like any other, never a reading's
fallback. Steps, each stated on the step before, are read against it; a
change stated on another's words takes its parts from the one diff that
read both, by which change holds them.

The UI only draws: the host hands the editor each change as the core
states it, by its proposal and its number, never looking one up by its
text, pairing parts, or comparing words in its place; the editor turns
boxes into rings, colours and gutter marks, comparing words itself only
for a change the core says is compared. Held at the test boundary: every
change of a file read by its syntax is drawn from its boxes, the world's
pages, the properties' landings and the threaded ones' included.

Replaces: the program's reading of each proposal after it lands,
`readProposals` and `readingOf__Proposal`, a second diff of other texts;
and `Reading_Host.ts`, which found a change's reading by its text, paired
parts and fell back to words, silently. State saved before this loads
through the check: a change without boxes is unread, read as the program
starts.

**Built 2026-12-05.** Each replacement carries `boxed`, read with its
boxes, compared, or unread (`_Boxed_Change_`, `_Box_Change_`, the documents'
model). A copy's change is boxed from the one diff where it's made,
`boxedOf__Copy` and `boxedOf__Span`, a unit's part taken out and its part
put in at one place one replaced box, a rewritten change one box whole; a
landed change keeps them where it replaces the text they were made for,
`boxedOf__Placed`, else it's unread; a revision's are its own reading's.
The pieces cut round a move, the agent's own units, steps, an edit of
yours, a change your edit touched, a thread restated, and what an older
doctor saved, land or turn unread, and the program has the core's
`boxedOf__Head` read them, a proposal's unread changes together as it
stands, its moves applied, as a piece round a move alone doesn't parse,
each placed by the pieces of the text applying it; one stated on
another's words read alone in that one's text, together with its outer
the threads work to come. `READ_HEAD` takes the boxes only for the very
changes read. The editor draws a read change's boxes as they are,
`indexedOf__Box_Change`, comparing words only where a change is
compared. Gone: `Reading_Host.ts`, `readProposals`, `readingOf__Proposal`,
a proposal's own `reading`. Held: `tests/boxed.ts` after every planted
hand-back; tests of each in `Copy_Shell`, `Projection_TextEditor`,
`Model_TextEditor`, `Saved` and `Reading_Program`.

A box's kind is by pairing, not by its unit, from the user's, the demo's
`Math.min(` and `, maxDelayMs)` drawn as replaced: "the math.min parts
arent a replacement... those are new... tough i imagine thow will be
wrapps maybe in the future". Replaced only where a part taken out and one
put in share a place; alone, put in is inserted, taken out removed; moved,
moved. Read boxes carry the version of the rule that made them,
`VERSION_BOXES`, and boxes of another load unread, made again by this one,
so a change in the rule reaches what's saved.

## the slot model, to replace runs of tokens (proposed 2026-12-05)

From the user's, after the box kinds were fixed case by case: "im worried
you are just case by case hacking/lasering in handling... we need
systemic/holistic rules for this... im not sure where to draw the line
wehere parent ast node is stable and direct child ast node changes...
maybe thats it". It is. The matching pairs the trees' nodes soundly; what
turns its pairs into what's shown works on runs of tokens inside a
statement and guesses which run taken out goes with which put in by the
text kept before each, a text-level layer on a tree-level diff, which is
why each fix was a case. Proposed in its place, before any code:

**The rule.** A change is a slot: a child's place under the deepest
ancestor that's stable, paired, of the same type and in place. What's in
that slot either side is the change, the slot drawn as one, its kind how
the old content and the new relate:

- unrelated: **replaced**;
- the new holds the old whole as a value it works on, an argument or an
  operand: **wrapped**, a replacement carrying the old over, drawn as one
  change on the slot with what's carried marked kept inside it;
- the old holds the new so: **unwrapped**;
- only new, only old: **inserted**, **removed**;
- paired elsewhere: **moved**;
- the same node, its text another: **replaced**, at that token, a rename.

Carryover only counts where the old stays a value the new operates on,
never where it reappears called, or inside a function's body; content
paired inside a replaced slot otherwise is marked kept where it is, the
rest of the slot replaced. Units stay what a reviewer decides at,
statements and declarations; a unit's changes are its slots. Read the
other way, every kind is its mirror: inserted and removed, wrapped and
unwrapped, the rest themselves.

**Worked, from doctor's own JavaScript module's trees:**

| example | stable parent | slot, before → after | kind |
|---|---|---|---|
| `setTimeout(resolve, ms)` given a callback | `arguments` | `identifier` → `arrow_function` | replaced |
| `return delay + …` made `return Math.min(delay + …, maxDelayMs)` | `return_statement` | `binary_expression` → `call_expression` holding it | wrapped |
| `{ once: true }` given `signal: done.signal` | `object` | none → `pair` | inserted |
| `f(a, b)` made `f(a)` | `arguments` | `identifier` → none | removed |
| `done.abort()` made `listening.abort()` | `member_expression` | `identifier`, its text | replaced, a rename |
| `AggregateError([lastError], m)` made `AggregateError(errors, m)` | `arguments` | `array` → `identifier` | replaced |
| `if (ready) startEngine(…);` given a block and `log();` | `if_statement` | `expression_statement` → `statement_block` holding it | wrapped, `log();` inserted in it |
| the abort handler moved out for `onAbort` | `arguments` | `arrow_function`, paired elsewhere → `identifier` | replaced, its old content moved |

**For the user to settle:** a wrap drawn as one change with what's
carried kept inside it; carryover only as a value operated on; a slot
whose old content moved drawn as replaced, its old side the move's; and
whether a statement most of whose slots changed is one replacement of
the statement, as rewritten is now.

**Settled with the user, 2026-12-05, and built.** Wrapped and unwrapped
are left out of this branch, semantic notions of their own for the wrapped
and unwrapped reading after it: "im not convinced ists sematnically wrapped
here... though maybe we leave those out for this branch and then revisit
it". `Math.min` round the delay is a replacement, the return's value a call
where it was a sum, the delay carried over inside it: "all replacements
have a new components thats what makes them replacements... but they
arent completely new". What carries over stays plain inside the
replacement, styled as carried over once the editor can draw a box within
a box: "we dont have great supporint for embedding / stacking
change-boxes". Taken from tools like difftastic only as far as their macro
shape: "they are rather basic... and dont dont semantic stuff like we
are". As built, `slotsOf__Roles` and `gapsOf__Pair`: a slot is the gap
between two children of the stable ancestor that stayed paired, in order,
of the same type, a word the same word; a gap holding something either
side is one replacement; a gap that only gains or loses is a slot per
child, a mark that only separates going with the child beside it, so two
statements put in together are two things put in and a pair put in with
its comma one. The reading keeps its units for the agent and gains its
`slots` for what's drawn; boxes take their kind and group from the slots,
moves from the units, `VERSION_BOXES` 3. A subtree too small for the
matcher to pair, `delay * 2`, isn't carried, so a slot holding one reads as
replaced whole.

**Judged by the user on doctor's own drawings, round 1, 2026-12-05, and
built.** Sixteen changes, each landed through the core as an agent's
hand-back and drawn by doctor's page, cut to what was there and what's
there now, the user marking each yay, kinda or nay
(`.claude-session/artifacts/boxes-round1`; drawn by the scratch
`frames/render.ts`). Ten yay: the callback in place of resolve, an option
put in, an argument taken out, a rename, an array made a name, two
statements put in, a condition turned round, a loop made a reduce ("assuming
let maps to const and 0 maps to that assiment expression"), several edits
in one call, a template's part. The rest gave four rules, which replace the
slot per child above:

- **A replacement is whole**, what the slot held and what it holds, one
  box either side, what's carried over plain inside it, styled later:
  `Math.min` round the sum "should probably be the whole expression...
  all replacements have a corresponding thing that was replaced which would
  make the orignal binary expression have a change box", and its mirror.
- **A statement is never swallowed**: where a replaced slot keeps a
  statement it held, each statement new in it is its own box, and the rest,
  braces given to an `if`, its own again, the kept statement plain: "the
  log statement/expression should be new as one... and then i guess the
  braces as like a wrapping in the future... and probably new as now... but
  separate from the log new". An edit inside the kept statement is a
  replacement of its own, its two sides one box.
- **Runs fuse**: a slot that only gains or loses is one box for all that
  isn't a statement, separators with it, a box per statement: "all three of
  those actually as one unified change box in that case is probably
  better", "runs of inserts can be unified".
- **A move inside a change is drawn as that change**, a move only where it
  stands alone: the handler moved out to `onAbort` is the new declaration
  put in whole and the argument's slot, the handler, replaced by `onAbort`:
  "that is probably the easiest least wrong way that is correc... though
  that interpretation loses the move/carry-over of the arrow function from
  raw inline argument to assignment expression... hmmm". An extraction draws
  the same way: the statements moved out replaced by the call. A move that
  stands alone, its old place only losing it, is still a move, the agent
  told of it whole, what's put in round it landing as its own pieces.

As built: `slotsOf__Gap`, a gap's slots either side by the rules,
`spanOf__Members` the whole of a side, `runsOf__Members` the runs,
`unitsOf__Kept` a side that keeps a statement, given only the leaves
whose nearest stable ancestor is the gap's, its inner edits keyed by the
statement's id before; `boxedOf__Span` drops a move a slot covers. The
cut follows the slots, `joinedOf__Slots`: a slot replaced whole either
side is one change, every change it touches joined, grown into the kept
text round them as far as the slot reaches, as far both sides, so the
changes still rebuild what's proposed, and only where what's kept between
them is in the slot, a statement moved past a log and wrapped in
`queueMicrotask` left three changes where joining had taken the log in.
The editor marks a line put in by its ink, its indent no part of it, so a
statement put in alone on its line is `+`, where it had been `~`.
`VERSION_BOXES` 4. The agent's told an extraction's or a handler's move
inside the change that replaces it, in its holds, but not as a whole move.

**Rounds 2 to 5, judged before building, 2026-12-05, and built.** From
round 2 on, at the user's word, each round showed my reading of the rules
before any code: "we shouldnt have done round 2 before you actually
implemented the new rules... continue giving me different cases to
judge"; rounds 3 to 5 were sketched by hand in the editor's style, with
JSON, TypeScript and Markdown beside JavaScript "to help pull apart what
is content specific vs universal" (`.claude-session/artifacts/boxes-round2`
to `-round5`). What they settled, beside round 1's four:

- **An edit taking in what moved, taken out and put in whole, for now**: a
  call moved past two statements and wrapped in `queueMicrotask`, the old
  statement taken out and the new put in, `slotsOf__Moves`; "B honestly is
  fine as well and may actually be preferable to start for now". A move
  and a replacement, each its own proposal, is the aim. An edit beside
  what moved, a number in a function moved, keeps the move, the edit inside
  it, as a move's parts are cut round it.
- **What's wholly new one box; a wrap a replacement, whole, for this
  branch.** A wrap is a lowering, something kept now inside a new construct
  where it stood, that means something; an unwrap its lifting: "a semantic
  lift or lowering makes it a wrap or unwrap... though that still requires
  some per language / kind coordination". So a try round statements, an if
  round a statement, `Math.min` round a sum, `String(value)`, a value made
  a list, Markdown's emphasis, code span and link round words: each a
  replacement whole, `isLowered__Carried` and `addedOf__Carried`; "those
  are whole replacements for now.. as long as we note and address and add
  the new semantic change kinds after the branch". New neighbours in a list
  are no wrap, sentences round a kept sentence; nor is syntax that means
  nothing, braces given to an if's body, which each module names,
  `isTransparent`, the core's hook beside `isUnit` and `isNamed`:
  JavaScript's and TypeScript's blocks and parentheses, TypeScript's
  parenthesised types, none of JSON's or Markdown's.
- **What's carried into a new statement makes that statement its
  replacement**: an arrow's value made a block that logs and returns it,
  `return x * 2;` replacing `x * 2`, the braces and `log(x);` put in, and
  the mirror, `statementedOf__Carried`.
- **A reordered item is a move of just the item**, however short, if it's a
  construct untouched, a property moved to the front, `unmatchedOf__Moves_Short`
  letting it be; a word alone paired with a twin out of order still isn't.
  Its commas, changed round it, are boxes of their own, as the user chose
  for a separator in 28, where sketched unboxed, since a change of a comma
  alone must be drawn.
- **A separator on another line from what it joins is its own box**: the
  comma after a kept value, the key put in on the next line its own;
  `runsOf__Members`.
- **Text by its words**: a string's text, as a comment's, so `was` put in a
  message is put in, `isProse`; but text with no space and a mark inside,
  a version, a path, is one token, `isToken__Prose`, where `1.0.0` made
  `1.1.0` had read by its dots.
- **What's added on one side of what's kept is put in**: `.map(format)`,
  `await`, `!`, `new`, `...`, `as Config`, `<void>`, `?: AbortSignal`,
  `= 1000`; round both sides it's a wrap, above. Read by the words carried,
  in order, `addedOf__Carried`.

Built with them, in the matcher: **what's wrapped where it stood is in
place**, `isInPlace__Pair`, the nearest matched ancestors through what's new
paired, so a pair whose parent's new isn't moved nor a stray; and **found
inside the new node**, `wrappedOf__Children`, by its shape or its words in
order, only where it stood among its siblings and, a value, never through
a statement, so `resolve` passed isn't carried into the callback that calls
it. In the cut: a joined change's guard judges what's kept between by its
content, the line break after a statement an if's put round aside; and a
slot inside another's whole replacement is dropped, no box inside a box in
one change: "just dont shoehorn that part when you reffactor". Markdown's
module gives emphasis, strong, struck, code spans and links nodes, so its
wraps are seen. Every judged case is a hand test, `tests/Judged.test.ts`,
its drawing in `tests/judged.ts`, read and written by `tests/drawn.ts`.

**Round 6, doctor's own drawings of the rules built, 2026-12-05.** Twenty
yay. Kinda, valid for now: the call moved and wrapped, "its impossible to
tell what moved... like they swapped really"; the reordered property and
keys, their commas boxed, "maybe another interpretation would be the commas
a separate move". Nay, and built: terms grouped round a new clause, "just a
replacement/wrap for (((parent.kind ... parent))", the term before them
kept, so JavaScript's and TypeScript's modules give a chain of one
operator its terms as siblings, `isChain`, `a && b && c` parsed as `(a && b)
&& c` no more; two statements merged into one call, "const documents
statement is replace with const opened statement and documents.handle is
removed", a change touching a slot only by what it holds, its point alone
never, `joinedOf__Slots`. Nay, and already so once the move's said: a
function moved and edited, "the move change box around the whole function
block.. .with the replacement nested embedded within it", the landing
making the edit inside the move a proposal of its own, drawn inside it;
the round's frame had said no move, so the frames now say moves as an
agent would. Rounds are now a rule of their own, `.claude/rules/judging.md`,
yay, kinda, nay and maybe.

**Piloting the demo in VS Code, 2026-12-05 evening, and built.** Three
hand-backs, an agent's extravagant set among them, found what the judged
cases hadn't. Gaps were bounded by what came first in reading order, so a
function moved past one edited in place was kept and the one edited read as
replaced by what was put in after the move; now a child whose words all
moved, under a parent that kept words, is no bound, `gapsOf__Pair`. A
function moved with an edit inside it didn't count as moving, so its
comment was taken out a change apart and no move offered; now any unit with
moved-in parts moves, `landingOf` in the cut. The move was drawn as pieces
cut round each edit, "what happened to all of our styling where separate
changes are embedded inside a move"; now doctor's own reading draws what
moves as one box round all of it, its edits boxed inside, whether an agent
says the move or not, `boxedOf__Span`; where it's said, the landing threads
the edits as a proposal inside the move, as before. New nodes with no kept
node between them are one box, statements too, "when there isnt any
established ast node between new ast nodes... those new ast change boxes
should unify/fuse into a singular one", `runsOf__Members` and
`unitsOf__Kept`; 09 and 38 flipped to one box; braces round a kept statement
stay apart. `VERSION_BOXES` 5, so proposals saved with the older rules'
boxes are drawn again by these. Tried and taken back: keeping a moved
arrival apart from what's new beside it at one point, which broke the
cut's "none two at one point". As the agent, I'd left a move unsaid against
doctor's own guidance; the frames now say every move doctor offers.

**To come after the branch, soon:** wrapped and unwrapped as change kinds of
their own, a colour of their own that overloads none of the eight, burgundy
the user's thought, the box whole as a replacement's, "not the edges
only", the added pieces maybe marked inside once a box inside a box in one
change is designed: "the thing that should maybe styled differently are
the wrapped boxes since the need a matching pair". And the move and
replacement for an edit taking in what moved, each its own proposal: "it
could be a move for one proposal.. .and a wrap/lower for another
proposal". And **swapped**, two places trading what they hold, a special
case of a move as a wrap is of a replacement: "maybe we need to add a swap
semantic change concept... which is a special case of move... kind like
how wrap/unwrap is special case of replacment"; and a reordered item's
commas maybe a move of their own.

**How it's judged, beyond the tests:** the planted properties, which know
the truth; the history measure's cost on its 2,653 real changes and its
symmetry, wrapped and unwrapped mirroring, the 487 asymmetric readings to
fall; and a page of a sample of real changes read the old way and the new,
for the user to look through.

## the pieces

1. **a structure module**, per kind of file, given in: a text's tree,
   every node's type, its span and its children, punctuation included;
   which types are units, a statement's, a declaration's, a member's; and
   a text's problems, the host's to tighten or loosen. Plain data the core
   reads; the core never knows tree-sitter.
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
   each other. What's put in or taken out whole is one part, the units in
   it with it: a new unit's those inside it; and where what's whole isn't
   a unit, a callback for a call's argument, an object passed in, it's
   the unit's around it, so the argument reads as replaced. Decided
   2026-12-04 from the user's, piloting the retry demo, of the timer's
   callback read as braces in the timer and two new statements of their
   own: "maybe what should have happened at the very least was the
   uninvoked resolver argument was replaced with that arrow function".
   Over the history it read 342 of 2,653 readings cheaper, none dearer,
   each a construct put in or taken out whole that had been its braces
   and its members apart.
   A revision's next version is cut the same way, against the file without
   the proposal it revises, as a first hand-back is: a copy carries the
   project's structure modules, not readings made beforehand, so the core
   reads the texts it restates. Decided 2026-12-04 from the user's, the
   redone sleep shown as one change of five whole lines: "that is too
   broad of a replacement... i though we resolved all of this with
   semantic ast correlation". A revision inside its proposal's own words
   is read so too, unless another proposal's stated on them, which only
   its words carry; so one stored by lines is cut by construct when it's
   next revised. A proposal holding a move is read: each replacement
   placed where it lands in the text applying it leaves, by that text's
   pieces, past a move as much as before one; the move drawn as one, as
   it was, where any move had left the whole proposal unread, drawn by its
   words, as the demo's first sleep was. Still unread: a proposal with
   another's changes stated within its own.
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
  new, the arrow function moved into it from the call; the timer edited,
  `resolve` out and the new arrow function in its place, whole; the call
  edited, the arrow function out and `onAbort` in its place;
- what's put in or taken out whole is one part, whatever it holds;
- unrelated text added the same to both sides changes no other unit's
  reading, a property of `structured` and `structured-markdown`;
- no unit's reading is dearer than the history measure last kept it,
  `bun scripts/measureStructure.ts 0`, its costs kept in
  `.coverage/measure-structure.json`.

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
2. problems: each module's check, the grammar's errors by default; a
   hand-back refused while a file it changed has any, the agent told to
   fix them first. **Built 2026-12-04:** a module's `problemsOf`, a
   grammar's by default, each `ERROR` node where it doesn't parse and each
   missing token, where it would be; the program's modules by extension,
   `structuresOf__Program`, JavaScript's, TypeScript's and TSX's, JSON's,
   loaded once; an agent's copy's `problems`, each changed file's by its
   module, `problemsOf__Copy`, by file and line, none for a kind with no
   module, as Markdown's for now; `doctor changes` naming them first among
   its issues, and `verify` and `done` refusing while any's left,
   `issueOf__Problem`, so the agent fixes them before it hands back.
   Still to come: a job on a task whose files have problems told so as
   it's offered, and a host's own check in a module's place.
3. `doctor changes` offering structural units, a file with a structure
   module and no problems either side read by it, any other by lines as
   now. **Built 2026-12-04:** the program reads each changed file with a
   module and no problems either side, `readingsOf__Copy`, an agent's copy
   carrying its readings as it carries its problems, plain data; a file with
   one has its changes, the ones an agent groups into proposals, cut by it,
   `changesOf__Reading`, the core's: between tokens kept, each run that
   differs, its spacing either side aside, then cut again where no unit
   crosses the cut and the file's text moves on, so a statement or a
   declaration is a change of its own where it can be; what's put in at
   one point one change, as one source's changes can't both be at one
   point, the units inside it the reading's, to draw. `sleep`'s four: the
   guard and `const onAbort` put in at one point; `resolve` made the new
   callback; the arrow function taken out, a change of its own; `onAbort`
   put in where it was; where the line comparison had given two rewritten
   runs of lines. The changes rebuild the copy exactly, in order, never
   two at one point, held by `structured`, 2,000 runs on seed 20261205; a
   reading that can't be cut, what's outside its parts differing either
   side, falls back to lines. Not yet: a move offered as one, the arrow
   function's taken out and put in inside a run that holds more, so said
   as text taken out and text put in for now; what each change holds told
   the agent, its units; their drawing, step 4. **Told the agent, built
   2026-12-04,** from the user's: continue. `doctor changes` says what
   each change holds, `holds`, by its file's reading, `holdsOf__Changes`:
   each unit with a part inside it, in the order they come, its kind and
   type, `new if statement`, `moved and edited function declaration`, each
   of its parts there quoted with what's done with it, taken out, put in,
   moved out or in, and the change a moved part goes to or comes from; a
   file's changes placed on both its texts in order, each after where the
   ones before leave the copy, a file whose changes don't rebuild it so
   holding nothing said. And the moves it found, `moves`, `movesOf__Holds`,
   as the agent says one, `{"from": 3, "to": 1}`, each a change a part's
   moved out of and the one it's moved into, kept where `movedOf__Changes`
   takes it, so only one a move can be reviewed as is offered: `sleep`'s
   arrow function among them, though it lands among new text, the guard
   and `const onAbort =` put in around it, its edges, which the move's
   shaping takes, where it had seemed it couldn't be; said so, it verifies
   clean and previews as moved from lines 4–7 to line 3. The agent's told
   to say them under `moves` too, if it means them.
4. the editor drawing a unit's parts, lit together; a task's problems
   shown first. **Its reading, built 2026-12-04:** a reading module sees a
   change's own texts alone, no file round them, so it can't read a
   fragment's syntax, nor tie a move across two changes; so a proposal's
   read once it's landed, its changes on the text they're stated on, the
   two sides its frames show, `readingOf__Proposal`,
   `source/core/shell/Reading_Shell.ts`, given the module as plain data,
   and kept with it in the tasks model, `_Reading_Proposal_`: `UNREAD`,
   as a proposal's made and once it's revised; `READ`, each change's
   texts as they were read and its parts, a unit's index, its kind, the
   part's side and role, its span in the change's text; or `UNREADABLE`,
   a file with no module or with problems, a proposal with a move or in
   another's words, for now. The program reads every unread proposal as
   the shell changes, on the document's version its head is on, and keeps
   it, `READ_PROPOSAL`, so a proposal made before reads once doctor's
   started; one saved before reads unread, as the check fills it in, as
   it does a replacement's kept words. `sleep`'s two proposals read as
   the notes say, the arrow function one unit in the change taking it out
   and the one putting it in. **Drawn, built 2026-12-04:** the host's
   reading, `moduleOf__Reading_Host`, `source/ui/host/Reading_Host.ts`,
   a reading module that knows the proposals' readings, the page wrapping
   each perspective's in it: a change whose texts are a read change's, as
   they were read, boxed by its parts, each a box on its side, the other a
   point, worded by what became of its unit, a new unit's inserted, a
   removed one's removed, an edited or rewritten one's replaced, a moved
   part moved; any other change, one edited since or never read, as the
   reading it wraps reads it. A change cut by lines, as every one was
   before, reads with no parts where its parts don't hold all its words,
   as it takes out and puts back tokens its reading keeps, so it's drawn
   as before. The program reads what's unread as it starts, too. Seen on
   `sleep` in a folder of its own: the guard, `const onAbort =` and its
   `;` green, `resolve` and the timer's new arrow function's ends amber,
   its two statements green, `onAbort` in the call amber, the arrow
   function moved either side. **Lit together, built 2026-12-04:** a
   reading's box says its group, `_Group_Box_`, its own place, `OWN`,
   as the text and Markdown readings' every box, or a unit's, `UNIT` and
   its key, as the host's each part's; carried to its runs, so the places
   of a proposal's own changes give a unit's runs one place, and pointing
   at any of its rings lights every one, either side, across changes:
   `sleep`'s arrow function pointed at where it was lights where it went.
   A proposal's places counted, not its runs, so a frame holding all of a
   unit says nothing of changes elsewhere. **Moved in the gutter, built
   2026-12-04:** a run whose box is worded as its reading's move is moved,
   `isMoved`, its kind kept, so a part put in is still nothing on the
   lines as they are and one taken out nothing as proposed; its ranges, as
   the gutter reads them, moved, so a line all of a moved part is marked
   moved either side, `sleep`'s arrow function's body, where it had been
   marked taken out and put in. **A task's problems first, decided
   2026-12-04, from the user's:** block accepting until fixed, and yes to
   squiggles, though im not sure if the squiggles should use red or maybe
   orange since we arent using orange yet; asked, orange, as red is only
   ever taken out, a meaning of its own, problem. **Its core, built
   2026-12-04:** a task's problems, `problemsOf__Task`, what applying it
   now would leave in each file it has a head on, the file with every
   source of the task's own, your edits and what's accepted, by the
   file's module's check, each by its line and range in that text; the
   program says them, `PROBLEMS`, as the shell changes and as it starts,
   the shell keeping them unsaved, as they're worked out again from the
   texts, the same said again changing nothing, so the program's told
   nothing; sent to pages in the core's state; and while a task has any,
   a proposal of it isn't accepted, nor every one at once, nor the task
   applied, `REASON_PROBLEMS`, a rejection taken as ever. **Shown,
   built 2026-12-04:** the host gives the editor a task's problems, each
   by its file, line and range, `_Problem_Host_`, and offers no Accept,
   on a proposal, nor Accept all, a file's or the task's, while there are
   any; the editor counts them as left to do, so Apply isn't offered
   either; the task's card shows them first, Problems, before its
   proposals, each where it is, muted, in the editor's font, and what it
   is in the problem's orange, `--accent_problem_htmlView`, an eighth
   meaning in the palette, redder than the amber that's changed, more
   vivid than the brown that's moved; then a note, fixed first, nothing
   in the task's accepted or applied till they are; now a fix is, below. An open proposal's
   first action filled only where it's Accept, so with Accept withheld
   Reject isn't filled as if it were what to press, and, as ever, nothing
   is where revisions staged or under way come first. In VS Code the
   eighth a theme colour of its own, `doctor.problem`, described as the
   others are. Seen on `sleep` with an edit
   of yours taking out a `)`. **Squiggled, built 2026-12-04:** a problem's
   range is in what applying the task would leave, so the projection walks
   it through that text's pieces, `piecesOf__Problems`, each a stretch of
   the document's or of a change's, the task's own sources being yours and
   what's accepted, into a range in each text it crosses; a token missing,
   with no width, given the character before it; and each run's lines
   squiggled where they draw those texts, `squiggledIn__Blocks`, as words
   asked about are underlined, by origin, either side: a `SQUIGGLE`
   underlay, measured as a wave along the rows an underline takes, in the
   problem's orange. Seen on `sleep`: the `l` before the `)` your edit
   took out, squiggled where your edit's drawn. **Fixes accepted, and a
   job told first, built 2026-12-04:** found on the way, a deadlock: a
   job's copy holds the task's own sources, so a problem of your edit's is
   in it, and its fix comes back a proposal, which the gate refused as it
   refused every accept, so only your own hand could fix it. Now, while a
   task has problems, the only proposals accepted are fixes: the program
   works out, beside the problems, each undecided proposal on a file with
   problems that, accepted alone, leaves it parsing, `ids_Fixing`, and
   each such file that everything waiting in it, accepted at once, leaves
   parsing, `paths_Fixing`; DECIDE accepts only the first, ACCEPT only
   where every file it'd accept in is the second, END APPLY still nothing.
   A fix accepted clears its files' problems at once, `problemsFixed`,
   as what accepting it would leave was worked out, so the state a page
   hears next agrees with the decision, and the program says the same
   once it works them out again; a host doesn't apply a task by itself
   while it has problems, where rejecting the last proposal with one
   standing had raised its toast and sent an apply the core refused. The
   host offers Accept on a fix, Accept all where it's one; the card's
   note says a fix is still accepted. A job offered on a task with
   problems is told them first, its brief's `problems` by file and line,
   its offer saying to fix them before anything else it asks.
   **Given in, built 2026-12-04:** the tree-sitter adapter,
   `structureOf__Grammar`, and which nodes are units, `isUnit__JavaScript`
   and the rest, moved out of the program into `structures/`, with a
   module's file for each, `javascript`, `typescript`, `tsx`, `json`, each
   giving `MODULE_STRUCTURE`; the program loads what a project's config
   names as it starts, `structuresOf__Project`, its config checked,
   `CHECK_CONFIG`, a module's file loaded once for every kind it's named
   for, what it can't use said and passed over, and no config no modules.
   The `retry` sample names `doctor:javascript` and `doctor:json`, so a
   demo made from it reads them by syntax. Read again only as the program
   starts: a config changed while it runs isn't heard.
5. TypeScript, JSON; Markdown, a module of its own, its parser chosen; a
   tree of brackets and indents for the rest. **Markdown, built
   2026-12-04,** from the user's: micromark, asked, after: i just want to
   be clear that doctor should have no parsing baked in what so ever.
   `structures/markdown.ts`, `doctor:markdown`, a module like any other:
   its blocks as micromark finds them, `mdast-util-from-markdown` with
   GitHub's tables and task lists, `micromark-extension-gfm` and
   `mdast-util-gfm`; a paragraph's sentences, by JavaScript's sentence
   segmenter in English, fixed, so every machine reads the same; a code
   block's lines, or HTML's; and the words of each, a run of letters and
   digits a word, an apostrophe inside it kept, every other mark one of its
   own, a block's own marks too, a list item's marker, a table's pipes, a
   fence's backticks, so every character but spacing is in exactly one
   and a change to any is seen. Its units, a sentence, a heading, a list
   item, a table's row, a code block's line, and a block put in or taken
   out whole, a paragraph, a list, a quote, a table, a code block, as one.
   No problems: Markdown always parses. Found on the way, the matcher's
   recovery, for any kind of file: weighing two unmatched children of
   matched parents, it counted only their unmatched words, so a paragraph
   keeping one sentence of two, rewritten in the other, scored as nothing
   shared and was read as taken out and another put in; it counts the
   words matched inside the pair too now, words matched elsewhere still
   left out. And a child rewritten in its place, the only unmatched one
   of its type between the same matched siblings, or an end, either side,
   is paired however little it keeps, `pairsOf__Slots`, one unit
   rewritten, its rings lit together, where it had been one taken out and
   another put in; two put in where one was, nothing's guessed. The
   `retry` sample names it for `.md`. **TypeScript, TSX and JSON, tested
   2026-12-04:** an interface's member put in, new on its own; a return
   type edited in its function; an enum's member edited; a component's prop
   and an element put in; a JSON value edited in its pair, a pair put in
   and one taken out. Found on the way, for any kind of file: a separator
   put in beside what's new, a comma before a pair put in, belonged to
   what holds both, so read as an edit of it, a ring of its own round the
   comma; now a unit edited only by marks, nothing of a word in them, each
   beside a part of a unit new or removed on its side, with only spacing
   between, gives them to that unit, `joinedOf__Separators`, a comma read
   with the pair it's put in or taken out with.
6. measured on this project's own history, every commit's change to a
   TypeScript or Markdown file read, where a unit spans two constructs
   and where a pair shares too little counted, and properties holding
   what must. **Measured, 2026-12-04,** `bun scripts/measureStructure.ts
   [commits]`: every commit's change to a `.ts`, `.tsx`, `.md` or `.json`
   file, both sides read by doctor's own module, held to what any reading
   must hold, `tests/held.ts`, shared with the properties, and counted.
   263 commits, 2,546 files read, none passed over, none found wanting;
   reading 15 ms at the median, 160 at the 95th, 1.2 s at most, a 200 KB
   test file. But at first 11,071 of 49,628 units were moves, 22%, nearly
   all noise, three faults of the matcher's, fixed: a parent's children
   with identical subtrees each paired with the first like it, so a name
   put in at the head of a list paired every comma after it with the one
   before, out of order, each a move; now paired in order, as a patience
   diff pairs lines, anchored on the siblings matched already and those
   unique either side, `pairsOf__Keys`. Subtrees with copies either side,
   a test's runs of near-identical lines, paired in the top-down pass by
   how near they sat, nearest first, so copies shifted unevenly crossed;
   now left to recovery, which pairs copies in order under parents matched
   by what's unique in them. And a move too short to be one, a comma, a
   bracket, a word swapped in its sentence, a move of its own; now, from a
   moved leaf up while its parent keeps none of its words where they were,
   what's moved there under `COUNT_LEAST__MOVE` is unmatched, as a stray
   is, read as taken out and put in, in what holds it,
   `unmatchedOf__Moves_Short`; a function moved and edited still a move.
   After: 1,147 of 38,993 units moves, 3%, a block moved, a function, a
   test's tail, a sentence. **Then, from the user's:** are you saying the
   edge left open is the case where something was moved plus some
   edits/changes embedded within it doesnt work; asked, no, moved and
   edited works, but statements moved out of one callback into another
   read wrong, the longer kept and what they passed, the other
   callback's statement and its call, read as moved and rewritten; then:
   continue. What stays in its parent is kept before what's moved to
   another, whatever their lengths, `movedAwayOf__Nodes`, `WEIGHT_IN_PLACE`;
   a move's root is where it left its parent, so all of it moved is one
   move, its edits inside it, where a chain moved into a new function, a
   parameter renamed in it, had been four. A declaration's paired with the
   one of its name, of a type the module says is named, `isNamed` beside
   `isUnit` in every module, a function's, a class's, a pair's, its name
   its first word that's a name, one of a type and name either side,
   `matchedByName__Trees`, and what's inside it recovered under it at
   once, so a function most of whose body went into a new one is still
   itself, where it had been paired with the new one and read as new, its
   own return as moved; seen in this history, a function split in two, its
   second half read as moved into the new one. And recovery's slot pairing
   passes over a child matched elsewhere, where it had paired it again in
   its old place and left its match half undone. After: 1,050 of 39,223
   units moves, under 3%, nothing found wanting. **Planted, 2026-12-04,**
   from the user's: yes build the planted ideas property; `planted`,
   FUZZING.md, readings held to ideas planted in a file, known for what
   they touched. What it found, the matcher's, fixed so: a container kept
   in its place, not where most of what it held went, `keptInPlace__Containers`,
   one matched where its parent's counterpart doesn't hold it moved back to
   that counterpart's child of its type that holds some of what it held, or,
   a holder of units, a body, or one through its body, an arrow function,
   the one of its type either side, to its owner's, taken from one out of
   place holding it, again till none moves, its parts let go with it,
   `released__Pair`, its brackets, parameters and body, the units it held
   left where they went, and the places freed recovered under their
   parents' pairs; a unit paired by its own words, `matchedByWords__Units`,
   those not inside a unit in it, each found once either side a vote, two
   units each other's most voted for paired, a callback known by its label;
   names and words paired before anything's recovered under them, so no
   slot's filled before an anchor; a part of its parent, not a unit, the one
   of its type either side, paired with its counterpart's, its place taken
   from one out of place; recovery's share weighing words found once either
   side ten times; and the move floor measuring all a move's region, edits
   and all. **Grouped, 2026-12-04,** `planted-grouped`, a stand-in agent
   handing ideas back through the protocol: statements moved together,
   taken out side by side, each a move landing side by side in the same
   order, are one change taken out, `changesOf__Reading`'s cut, so one
   move's said of them, where an extraction's statements had each been a
   change of their own, into the one change their new function's put in
   by, and two moves were offered that couldn't both be said.
   **Threaded, 2026-12-04,** `planted-threaded`, ideas sharing lines read
   in steps through the protocol: a change's side with nothing, at a line's
   start, across from whole lines taken out or put in, is before that line,
   no line of its own, `changesOf__Reading`'s lines, as a change read by
   lines says it, where it had been given the next line, unchanged, the
   copy's lines of a line taken out said to be the one after; and a step of
   a unit read in steps with no lines refused, saying to take in a kept
   line, as a unit's text is its lines and not the break after, so none
   had left an empty line where the step meant none. **Triaged,
   2026-12-04,** the mutation survivors read against real changes, two of
   their findings fixed, the user's go: a word found once either side is a
   word, never a mark of its text, `isWord__Node`, in the vote and in
   recovery's weights as in the counts, where a template's `:` between two
   substitutions, a word found once either side, had made every pair's
   colon vote for the last pair after, an untouched pair read as taken out
   and put in again; and no change is the same either side,
   `cutOf__Region` passing over a group that reads the same, where a unit
   taking a separator out and putting the same back where it stood had been
   cut as a change of its own, a comma for a comma, in 15 files of the
   history. **Comments, 2026-12-04,** the user's go: a comment's prose, read
   by its words as Markdown's is, `isProse` in the grammar modules, its
   words shared with Markdown's, `structures/Words_Structures.ts`; so a
   comment edited is read edited, only its words changed marked, where its
   one leaf, its whole text, had shared nothing with itself edited, read
   as removed and another put in, about a thousand of the history's; a
   word in a comment never a declaration's name; and a comment's place
   yields to the code's, its words never weighing as kept in place in the
   order kept, so where a comment gone with a function's body into a new
   one crossed the function left where it was, the comment's the move,
   where the function had read as moved in pieces. **Runs, 2026-12-04,**
   triaging the cut's survivors: no run of changes side by side is the
   same either side together, held to it by `tests/held.ts`, which found
   at once, `structured-markdown`, a quote's last line made a quote of its
   own, its sentence too short to be a move, read as taken out of the one
   and put in the other, so cut as that line taken out and the same put
   back at the same point; now the cut passes over each shortest run of
   its groups that reads the same either side together, `sameOf__Spans`,
   one group alone among them, and the pass over a whole region that
   reads the same, which it does the work of, is gone. **Weighed,
   2026-12-04,** the user's go: a container's no longer taken back to
   whichever of its parent's counterpart's children of its type held most
   of what it had, by weight, as without it 36 of the 37 real changes it
   touched read the cheaper, a condition put after an if's no longer the
   if rewritten, an expression wrapped in a call no longer its words taken
   out and put back; only a holder of units, a body, the one of its type
   either side, is kept its owner's, which did the work the weighing was
   for, a callback most of whose body went into a new function itself
   where it is. The history after: 1,199 moves from 1,365, 3,813 rewritten
   from 4,046, none found wanting. **Origin, 2026-12-04,** the user's,
   a move is something that left its place for another: a named construct
   matched away from its parent's counterpart, where that counterpart
   still holds an unmatched one of its type and name holding a copy of it,
   or of a part of it of some height, never left, only wrapped or edited
   where it is, so it's paired there, `keptAtOrigin__Moves`, and what it
   had been matched to, a copy put in elsewhere, reads as new; where a
   pair wrapped in place, an exact copy put in elsewhere, had been read as
   moved to the copy, the wrapped one new. One there holding none of it, a
   declaration of its name only, is another, so a declaration taken into
   a new function still reads as moved there. Over the last sixty
   commits, 2 readings changed, both the better, a pair edited in place
   and an interface's member no longer moved to its copy; a wrap is a
   move along the depth, which doctor doesn't name yet, wrapped and
   unwrapped to come. Open: what's left of
   short moves inside a block moved but not whole, its brackets read as
   edits of what held them, round the block's move.
