# tasks

The task model for the system this repo grows into around the editor: what a
task is, which one you're in, where your edits and requests go, how a task
moves from one state to the next, and which part of the system holds what. A
draft, begun 2026-11-21, to settle before the task UI is drawn, so the UI draws
a model that won't shift under it, and the subsystems built after it have it
as their spec.

It starts from the doctor prototype's design, `notes/tasks.md` in
https://github.com/our-are-why/doctor, and from what the editor already does.
This project is doctor, named so 2026-11-26, the editor and the system round
it that the prototype was reaching for; the earlier one's called the
prototype throughout. Where it keeps the prototype's, it says so; where it
departs, it says why. What's still to decide is under **open**, at the end,
each with a recommendation.

## words

- **document:** a file, as it's stored. Its stored text is the **trunk**.
- **task:** a branch off the trunk, across any number of documents: its
  requests, the proposals that answer them, and your edits made in it.
- **version:** a document's content at a moment, known by its hash.
- **head:** a task's version of a document: the trunk's current version
  with what's accepted into the task and what you edited in it applied.
  Never kept as text.
- **request:** something asked of the agent, aimed at the task, a document,
  some words, or a proposal (a revision).
- **run:** the agent working on requests. A request is staged, yours till
  you start it; with the agent, once you have, an agent on it or not yet;
  or addressed. Staged where it was queued, decided 2026-11-26, so draft's
  a task's word and queued a job's, waiting in the mailbox, as
  `AGENT.md` has it; the code and the editor's words renamed
  2026-11-26.
- **mode:** what an editor's in, always one: manual, or a task, then its
  **active task**. Each editor has its own.
- **manual:** the mode for editing the trunk itself. A mode in its own
  right, not the absence of a task.

Decided 2026-11-23: Apply, where it was Complete, which says what it
does, what's accepted in a task and your edits in it applied to every file
it touches, and doesn't sit beside the proposals' Accept all meaning
something else; a task applied shown as applied, and one with nothing left
as applicable, where ready to complete was too long. A draft's Discard is
shown as Cancel, as every task's is, and it ends as discarded. Manual is
shown as No task, in the header and the switcher, saying what's selected,
as a task's name does, not what mode the editor's in, which it never says
of a task. Decided 2026-11-24: the code and these notes say apply too,
`APPLY` and `APPLIED`, complete gone from both; they keep discard and
manual, as they keep document where what's shown says file.

## a task is a branch

Kept from the prototype. The file holds the trunk until a task's applied; a
task's head is kept apart from it, so anything reading the files, git
included, only ever sees finished work. Accepting a proposal applies it to the
head, not the file, which is what the editor's "accepted, not yet applied"
already draws; applying the task merges the head into the trunk. Git is the
history: only what open work needs is kept, under **what's kept, and for how
long**.

## the mode: manual, or a task

Each editor is always in one mode: manual, or a task, one task at a time;
editors side by side each in their own, under **several editors**, below.
Manual is named as a mode, `MANUAL`, beside `TASK` with its task's id, never
stood for by a task left out, `null` or none. The mode says two things only:

- **what you see:** in manual, each document's trunk; in a task, its head,
  with the lines the task has changed marked, as the prototype's design had
  it, a neutral mark in the gutter, the file's once the task's applied;
- **where your edits go:** in manual, to the trunk, written to the file as
  now; in a task, into its head.

It doesn't say whether work happens. **A departure from the prototype:**
there, making another task active parked the one before, `parked`, and only
the active task got the agent's turn. Here, a task that isn't active goes on
as it was: what's running keeps running, and its proposals wait for you.
Switching is only changing what you're looking at and editing. So there's no
parked state: the mode is where you are, not a state of any task.

**Tasks are flat,** settled 2026-11-22: each stands on the documents
alone, never on another task, and none waits on another. A task started
is worked on, whatever other tasks are doing: the agent part serves every
task that's started, by as many agents as that takes, and no task sees it.

Switching, in an editor, to another task or to manual, redraws that
editor's document as the mode now has it, the task's head or the trunk, and
no other editor's. Nothing is lost by switching.

## a task's states

Open, as the editor already has them, `_State_Task_`, and resolved, each
a way a task ends:

| state | means |
|---|---|
| `DRAFT` | made, nothing started yet |
| `WORKING` | something of it is running |
| `YOUR_TURN` | started before, nothing running now |
| `APPLIED` | resolved: its head made the document's |
| `CANCELED` | resolved: its head let go, your edits in it too |
| `DISCARDED` | resolved: a draft let go, never started |

`DRAFT`, `WORKING` and `YOUR_TURN` are worked out from its requests' runs,
never stored: `WORKING` while any request of it is running, `DRAFT`
while none has ever been started, `YOUR_TURN` otherwise. The resolved states are stored, as they're decisions, each with
when it was made and who made it, and a resolved task's kept, with all it
held, till it's collected, under **where it's kept, and collection**. The
editor's `DONE` becomes `APPLIED`, and `DISCARDED` is new.

How it moves:

| what happens | from | to |
|---|---|---|
| a start, at any scope: a request, a proposal's revision, a frame, a document, the task | `DRAFT`, `YOUR_TURN` | `WORKING` |
| the last run ends, or Stop | `WORKING` | `YOUR_TURN` |
| Apply, once nothing's running | `DRAFT`, `YOUR_TURN` | `APPLIED` |
| Cancel | `WORKING`, `YOUR_TURN` | `CANCELED` |
| Discard | `DRAFT` | `DISCARDED` |

Decided 2026-11-22: `WORKING` and `YOUR_TURN` say too little, as part of a
task can be the agent's while part waits on you: a round revising one
proposal while others are ready to decide. So a task has one lifecycle,
draft, open, then applied, canceled or discarded, and, while it's open,
two parts side by side, worked out from its runs and proposals, never
stored, shown together wherever a task's standing is: **yours**, a
conflict, what's to decide, requests staged and not started, or, with
nothing left on either side, that it's applicable; and **the
agent's**, what's running. Each says its most pressing, yours in the
proposals' indigo, a conflict in the file's teal, requests staged, as
the editor says them, "2 staged", in the revision's plum, still, though
they're yours till you start them, the agent's in the revision's plum.
A task's menu offers Start all for what's staged, Stop while anything's
running, and Apply only once nothing's left on either side. A task with anything of yours needs you, even while the
agent works on the rest; it's with the agent only when nothing of it
waits on you. Counted, a task counts under each part it has. The
editor's still told `_State_Task_`, `WORKING` meaning something's running,
as the header's name shimmers by, and the parts come from its counts.

## abilities, and what decides them

Settled 2026-11-22. The model gives abilities; who uses one, and when, is a
layer over it, never the model's to say:

- **anyone makes requests,** you or an agent: a request records who made
  it, and whether an agent's may go straight into a task, or waits for you
  to take it, is decided above the model;
- **someone applies a task,** you, or an agent you let: never the model
  on its own. Applying on its own, under conditions, is a layer to build
  over Apply, not part of it;
- **collection's asked for,** by you, or by an agent judging what's done
  with: under **where it's kept, and collection**.

Starting at any scope is the editor's staging, kept: a request is staged till
something starts it, a single request, a proposal's revision, a frame, a
document's or the task's. The prototype started a task whole, and gave the
agent its turn by `doctor wait`; that's how the agent's told, which belongs to
the agent subsystem, below, not to the task's states. The prototype's
`submitted`, the agent handing the task over, is a request addressed here, one
by one, with what it came to.

## drafting

Drafting is composing a task before starting it. It isn't a mode of its own,
as it was in the prototype: a draft is a task in `DRAFT`, and you draft it by
making it active.

- A draft's made with its first request, as the prototype's was, so a task is
  never without one: a request sent from manual, not started, or Draft task,
  which opens the request form, the task made as it's sent.
- Requests made in an editor go to its active task, staged, so in an editor
  drafting they go to the draft, in whatever document it shows, marked as
  requests are now.
- Your edits while a draft is active go into its head, so you can prepare
  changes before starting it. That answers one of the prototype's open
  questions.
- To compose the next task while the agent works on this one, draft it in
  another editor, or in this one, the one being worked on going on as it
  was. That answers another.
- Start, in the draft's header, starts its requests; the draft becomes
  `WORKING`.

## making a request

- **In a task:** it goes to the editor's active task, staged, or started at
  once. The editor's form already offers both, `isStarting`.
- **In manual:** it makes a new task with that one request, and makes it
  that editor's mode: a draft if it's only sent, working if it's started.
  The prototype's quick task is this, started. The editor's in the new task
  from then on, its head the trunk until something's accepted or edited.
- **Aims** are the editor's, `_Aim_Request_`: the task, a document, some
  words, or a proposal, which is a revision. The prototype's node target, a
  block, is some words of it here. A request with the task as its aim reaches
  every document the task's in, or the project, narrowed by its own words, as
  the prototype's untargeted ones did.

## your edits

- **In manual:** to the trunk.
- **In a task:** into its head, wherever it's typed, never the file: in a
  frame, on a proposal's words, the proposal's next round, yours; anywhere
  else, a line shown once too, a change of yours, a source the host names,
  `source_Yours`, described as any proposal is, "Your edits" in the
  playground, kept in the task's head as yours, applied with the task and
  let go with it. Decided 2026-11-25, tried in the playground first: all
  lines the same, in a frame or not, frames deciding only how it's shown.
  **The proposal's next round kept by the shell, 2026-12-01.** Until then
  the shell had kept only yours. So a proposal's words typed over came
  back the next time the editor was shown, after an Accept elsewhere or a
  frame cut, and the editor dropped its undo history with them. The input's
  fuzz found it, as `EDITOR-COMPONENT.md` says.

**How your edits are shown,** decided 2026-11-25. Typed on a line shown once,
a frame of your edits opens round it, as every change is shown twice, the
line as the file has it above, hatched, read only, and as yours below; a
frame of only yours small, its lines and nothing else, no head or list, as
there's nothing in it to decide; frames of only yours on lines next to each
other one frame, a line put in between too, never joined to a proposal's
frame beside them, which stays the proposal's. The line you're typing on
held where it was as the frame opens, what's above moving up, not what's
under the caret, while an edit keeps to its line; Enter, or a line joined,
moves the caret as it would. Each edit of yours its own, pointed at alone:
a proposal's changes belong together, one idea of the agent's, so pointing
at one lights them all; yours share a source only because they're yours,
so pointing at one lights it, and only your edits' item, where a frame has
one, lights them all. Your edits' rings waved, decided 2026-11-25, drawn on the
canvas at three lengths, then in the editor, gentle chosen: a wave 13px long,
1px high, so a
frame holding a proposal's changes and yours tells them apart at a glance,
the proposal's straight; fitted to the ring as dashes are, every corner at
the wave's outermost, bent round, mirrored across its two sides, each side a
whole number of half waves as near 13px as fits, a side too short for a wave
a single dip, so a single letter's ring waves as a line's does; rows on lines
next to each other one shape only where they share columns, as every ring
is, and where a line break cuts a ring, its seam straight and dashed, the
wave meeting it midway.

Designed 2026-11-26, in `AGENT.md` under how it's grouped, and still to
build: **frames, a task's, and joining and splitting them by hand.** A
file's lines divided into frames, never overlapping, a change never
divided between them, as a ring is one shape, a request's words a soft
edge, kept whole by default but cut by a split you make. Kept with the
task, by document, beside its head, carried across edits as changes are,
and gone with it, so your joins and cuts shape this task's frames and no
other's. The agent frames what's new, at a task's first start and
wherever a start reaches lines no frame holds; what's established
carries on; and yours are established, with the most weight, not final,
the agent able to reshape one where its changes give it reason, saying
why, and you shown it. Built after frames kept with the task and the
agent framing what's new, which come with the agent part.

This keeps the editor's frames decision of 2026-11-18: there's no suggesting
mode turning every edit into a proposal. In a task, your edits are the task's,
as the prototype decided, as plain edits to its head.

## versions, and conflicts

Settled 2026-11-22, as the foundation the rest stands on.

**A version** is a document's content at a moment, known by its hash.
Every change to a document makes a new version, recorded as the edits that
made it: these words put in here, those taken out there. Nothing older
than the current version is kept, and there's no history: git is that.

**The only text that's whole is a document's own:** the file, and one copy
of its current version, kept by the documents part while an open task is on
it, to tell what changed when it's changed from outside. Everything else is
a change or a range, stated against one layer:

- a task's changes, against the document's current version;
- a task's proposals, against its head: the document with the task's
  changes applied;
- requests on words, against whatever their words are in.

Each names its layer's version by its hash. A position is exact within its
layer, characters 120 to 135 of that version, found by building its layer
and reading there, never by working through deltas on deltas. Relative
across layers, never across time: when a layer changes, all that's stated
against it is restated against its new version at once, and the old one's
let go. Nothing accumulates.

**What moves a document:** typing in manual, a task applied, or an edit
made outside the system. One rule then, at every layer: what's stated
against a version that's moved is carried across it, cleanly where nothing
it touched changed, **conflicted** where something did. Nothing's guessed
at, nothing's lost, and what lands first stays as it landed: what's
carried across it adapts.

**Not relying on edits arriving through the system.** An edit made in an
editor is recorded as it's made, exactly. A document whose content doesn't
hash to its current version, changed by a `git checkout`, by another
program, or while the app was closed, is compared with the copy kept of
that version, by the editor's `comparisonOf__Texts`, and the difference
turned into edits, once, the same edits for every task; from there it's
carried across as any edit is. Only there, the edits worked out from
content, can text repeated exactly leave it unclear which copy changed,
and then nothing's guessed: each change knows how many places held its
exact text and which was its own, and if that count's changed, it's a
conflict, for you to decide.

The editor carries a round that lands after your edits now,
`rebasedOf__Changes`, its stale rounds dashed, "written before your edits":
the same carrying, at one layer.

### tasks on one document at once

Tasks are branches, apart: none sees another's changes, proposals or runs
until it's applied. When one is, its head becomes the document, and
every other open task on that document is carried across it at once. So
every task always stands on the document as it is now, and applying one
never meets a conflict: its conflicts were shown and settled while it was
open, and applying just makes its head the document's. That also answers
the prototype's question, replaying whenever the trunk moves or only when a
task's next active: whenever, so the prototype's **behind** never arises.

What happens to a task when a document it's on moves under it:

| what it holds | untouched by the move | touched by it |
|---|---|---|
| its changes, accepted proposals and your edits | carried across, nothing said | conflicted: in its frame, the lines it was written on above the file's, decided on its item, yours kept, the file's taken, both, or run again |
| its open proposals | carried across | stale, said so on its item, its lines drawn as a conflict's are: accepted anyway, over what moved, rejected, or sent back, to be written against the text as it is |
| its requests on words | carried across | detached: kept with the words they were on; the agent reads them against the text as it is, and you aim them again or drop them |
| a round still being written | lands, and is carried across | lands, what the move touched stale, as when you edit during a run |

In its editor, what moved in comes as the document's own text, unmarked,
as it's the document's now, but shown coming in, briefly, so text never
changes under you unseen; conflicts come as frames, counted in its header
and in the switcher. Nothing stops but its Apply, while it has
conflicts. Tasks on other documents aren't touched.

What's hard, done first and tested hardest, by properties over random
edits, before anything leans on it:

- **moves:** a change carried through a move, and a move through edits; a
  move that collapses is dropped now. A block whose hash leaves one place
  and turns up at another has moved, and what's in it follows it;
- **deleted under an edit:** a task's edit to a paragraph the document's
  lost, or the other way round: a conflict of the paragraph against
  nothing;
- **the same edit on both sides,** a conflict at first, which could later
  carry across as one.

### a conflict, and stale, in the editor

Decided 2026-11-24, drawn on the canvas "Conflicts and out of date".

**Where it's written on, and what the file did.** A change the file moved
under, stale, is drawn in its frame as pairs of lines: the line it was
written on, numbered, in the frame's back hatch, the change ringed whole
there, at the extent it was written; and right under it, the line as the
file has it now, unnumbered, so the pair reads as one line, hatched forward
in a light teal, the file's colour, at half the strength first drawn, so
what's on it stays clear. The file's line is ringed for what the file did to
the line above, in the editor's own colours: put in green, replaced yellow,
taken out a red notch where it was. Everything on the teal line is the
file's; the change's own rings are on the line above. Always shown, nothing
to unfold.

**The file's words in the proposal.** In the proposed lines, words that are
the file's since the change was written are ringed teal, and where the file
took words out, a teal notch: teal is the file's, only, so a line made of
both reads as both, the proposal's yellow beside the file's teal, where
`const errors = []failures;` would read as broken. The same words can be
marked twice, green on the file's line, what the file did, and teal in the
proposal, whose they are.

**Stale,** an open proposal the file moved under: under its title, "Stale"
in the file's teal, "written before your edits" in the muted grey, and Run
again in the revision's plum. Its rings no longer dashed, as dashes say
restyled, and a ring's seams. Said "out of date", in orange, till
2026-11-25, when stale and conflict both took the file's teal.

**A conflict,** a change of the task's own the file moved under, an accepted
proposal's or yours: "Conflict" in the file's teal, what the file did in the
muted grey, "the file put “// why” in line 38", and on its item the ways
out, Keep yours and Take the file's in the proposals' indigo, Both, Run
again in plum. Both words the file's teal, decided 2026-11-25: the word the
colour of what it's about, the file's hatched lines and its words in the
proposal, so a note's teal is found in the text, and red, overloaded, left
to taken out alone; a conflict counted in teal too, the switcher, the
footer, the board, where it was red. The teal made bluer the same day,
`#0e7490`, `#3eb6dc` in the dark, from `#0b7a85` and `#3fc1c9`, further
from the green of put in, which it sat beside on the file's line, and no
further, short of the syntax's blue for numbers and strings.

- **Keep yours:** the change as written, over what the file did there: the
  lines it was written on, the change made on them, in place of the file's,
  narrowed to the words that differ, so another proposal's change on those
  lines isn't covered; nothing left to change, the change let go. Not
  offered for a move: kept so, it would read as a replacement.
- **Take the file's:** the change let go, the file's lines kept.
- **Both:** the change as it's carried, the file's edit in it; offered only
  where neither took the other's characters, a move, or words put in. A
  replacement the file edited inside can't be both: its words are the ones
  the file changed.
- **Run again:** the proposal sent back, to be written against the text as
  it is.

The documents part keeps, with each stale change, the lines it was written
on and the change as it was on them, found as it's found stale, as the
edits that found it are let go.

## what a task holds

The least it needs, each stated against its layer:

- **what it is:** its id; its name, its first request's or one you gave
  it; when it was made; the agent's summary of it, and of each document it
  changes. Resolved, how, when and by whom, as it ends; `DRAFT`, `WORKING`
  and `YOUR_TURN` worked out, never stored.
- **its requests:** each its text; who made it, you or an agent; its aim,
  the task, a document, words of
  a document, or a proposal or words of it, a range in what they're in;
  whether it's waiting to be started, or with the agent, whether an agent's
  on it being the agent part's to say; once addressed, the proposals that answer it, or that
  nothing needed changing; in the order they were said, what the agent's
  said on it and you've answered, its note to it as it hands back, its
  questions, and your answers, revised 2026-11-29, as `AGENT.md` decided
  under 12; and, detached, the words it was on.
- **its levels' questions,** decided 2026-11-29: the task's, each
  document's and each proposal's, each a thread, the agent's questions and
  your answers in order, apart from any request's. Built the same day:
  `threads`, each its id, its level, `TASK`, `DOCUMENT` with its path
  or `PROPOSAL` with its id, and its turns; `ASK_LEVEL` taking a question
  on a level that's the task's, `ANSWER_LEVEL` an answer while one waits;
  a file moved, its threads with it. **Revised 2026-11-30, as `AGENT.md`
  revised 12:** every question the agent asks, on a request or a level, a
  record of the task's, `questions`, its id, what it's on, its text, who
  asked and when, and its state, open, answered with your answer and its
  stamp, or lapsed and when; `ASK` taking one on something of the task's,
  a request with the agent and no question open on it, `ANSWER` an
  answer to an open one by its id, `LAPSE` those of a job that ended;
  a request's own turns its notes alone.
- **for each document it's on:** the version its positions are stated
  against, by hash, always the document's current one; that's how, the app
  opened again, a task tells the document changed while it was closed.
- **its changes, its head:** in order, each a range in the document's
  version and the text it puts in, the text it replaces being the
  document's, there; whose it is, a proposal's, kept apart so that
  reopening the proposal takes it back out, or yours; and, conflicted, the
  text it was written over, as the document has other text there now.
- **its proposals,** open or decided: the document, the state, the
  requests it answers; its last round, its change against the head, why,
  and what the round changed; the round before's text, only to mark what
  the last one changed, no older round kept; what was asked of it when it
  was sent back; and, stale, the text it was written against.
  Decided ones keep their last round till the task ends, to be reopened.
  **Built 2026-11-30, on the proposal:** whether it's been dismissed from
  the editor, `isDismissed`, and the round asked of it, `round`, its
  number, the file's version it's asked against and the requests it's
  asked, `BEGIN_ROUND` as a job sets it going, Run again asking them again.

Stale, conflicted and detached are found as things are carried
across, and the edits that found them are let go straight after, so each
is stored as it's found, with the text it needs. Whole text is kept only
there, where what it would be relative to is gone.

What a task never holds: a document's text, kept once by the documents
part; its head as text, which is the document with its changes applied;
any history, the edits between versions, or undo; which editors show it,
the shell's; what's running, the agent's.

## what's kept, and for how long

Kept while something open needs it, and, once nothing does, till it's
collected:

| what | needed while | then |
|---|---|---|
| a document's copy, its current version | an open task's on it | kept till collected |
| the edits between a document's versions | an open task's not yet carried across them | let go as soon as it is, at once, as they're the carrying's own, never kept |
| a task, with all it holds | it's open, carried across as its documents move | resolved, it's carried across nothing, and kept as it was resolved, till collected |
| undo | the editor's open | let go as it closes; never stored |

So there's at most one copy of a document an open task needs. A resolved
task isn't carried: what it holds stays stated against the versions it was
resolved on, which is why a canceled task's changes keep the text they
replaced, under **finishing**.

## where it's kept, and collection

Settled 2026-11-22. All the system keeps of tasks and documents, apart from
the documents' own content, is kept in a folder of its own at the project's
root, `.doctor/`, as the prototype's was, named so 2026-11-26, this project
being doctor:

- **one file per task,** open or resolved, as the prototype's were, holding
  all of it, the questions asked of its requests and your answers and its
  frames among it, and the version its last job was taken on, as
  `AGENT.md` has it under what's kept; never jobs, the agent server's,
  ephemeral, which surviving a restart is a later want;
- **documents' copies,** each by its hash, as the prototype's `objects/` were;
- **each document's current version,** its hash.

The prototype's `history/`, a log of every change, isn't kept: git is the
history.

Nothing's removed from it but by **collection**, asked for by you or by an
agent judging what's done with, as a command: the resolved tasks it's told
to remove, and the copies no open task needs. Which it removes, and when,
is a layer over it, under **abilities, and what decides them**.

## finishing

- **Apply** makes the head the document's, every document's: what's
  accepted, and your edits. Only when someone says, you, or an agent you
  let, never on its own; offered when nothing's running and every proposal
  is decided.
- **Cancel** lets the head go, your edits in it with its accepted
  proposals; what's running is stopped. Its changes stay with the canceled
  task, each with the text it replaced, so they stand on their own as the
  document moves on. A new task made from parts of another isn't the
  model's to offer; this only keeps it from being ruled out.
- **Discard** a draft: its requests, and any edits prepared in it, let go,
  the draft kept as `DISCARDED` till it's collected.

Every editor in a task that's applied, canceled or discarded goes to
manual, and says why.

## several editors

Editors open side by side share everything but what each shows. Each shows
one document in one mode, its own, and the two together pick one version
of it: the trunk, in manual, or a task's head. Walked through, two editors:

1. **Two tasks, two files.** Each editor's edits go into its own task's
   head, its requests to its own task. Nothing passes between them until
   one task's applied.
2. **Two tasks, one file.** Two versions of one file side by side, as two
   branches checked out side by side. Each edit goes into its own task's
   head. When one task's applied, the other's replayed at once, its editor
   redrawn on the trunk as it now is, any change of it that hit what the
   first changed shown there as a conflict.
3. **One version in both:** the same task and file, or manual and the same
   file. One version shown twice, as a split view is: an edit in either is
   in the other as it's made. Each editor keeps its own caret, selection
   and folds, carried across the other's edits.
4. **Manual beside a task, one file.** Typing in manual moves the trunk,
   and the task's replayed as you type: its editor shows your words come
   in, its changes carried across them. Type into text an open task
   changes, and that change is conflicted as you type; so in manual, the
   lines open tasks change are marked, quietly, in the gutter, to be seen
   before you type there.
5. **Requests.** Each editor's go to its own task. One made in an editor in
   manual makes a new task, that editor's mode, the other editor as it was.
   So composing the next task while the agent works on this one is two
   editors, nothing switched.
6. **A task ending.** Applied, canceled or discarded in either editor,
   every editor in that task goes to manual, showing the trunk, the merge
   in it, and saying why it's now in manual.
7. **Switching** in one editor changes that editor only; from the board,
   below, every open editor in the project. Each editor shows what it
   was last switched to, from either, with no following to keep track of.
8. **The agent's rounds** land in every editor showing that task, whatever
   file each shows.
9. **Undo.** Each editor undoes its own edits, carried across the others',
   as an editor shared by several people does: never, in one editor, what
   was typed in the other. One history per version would undo there what
   you can't see being undone.
10. **Reloads.** Each editor comes back in its mode, as the prototype's focus
    did.

What it asks of the editor:

- **an edit from outside,** another editor's, a replay's or a merge's,
  applied to what it shows, carrying its caret, selection, folds and undo
  history across it. Today `update` replaces its model and empties its
  history, `HISTORY_EMPTY`, unless it's given the model it has (2026-11-24),
  which two editors showing one version can't live with;
- **its mode,** told it, manual or a task, not a task or `null`.

## who holds what

Each part has its own interface, as the editor has: given what it needs,
telling what happened. Each is a folder of `source/`, its `index.ts` its
public API, nothing else of it imported from outside, as
`.claude/rules/typescript-style.md` says under **Parts**: `editor/`,
`board/` and `jsx/`, the runtime they draw with; `tasks/` and
`documents/`, built 2026-11-24, the first of each; `agent/`, begun
2026-11-26; and `shell/`, begun the same day, in `SHELL.md` and then in
code, as the agent part's endpoint needs it.
The prototype had all four, in its extension and its webviews; the
playground's host, `playground/host.ts`, plays all four for now, faked.

- **the editor:** nothing of tasks but what it's told. It's given the mode:
  in manual, its document's trunk; in a task, the task's head of its
  document, the task, its requests and proposals. It draws them, keeps
  only its view's state, and sends commands for the rest. It's told the
  mode, `mode`, `_Mode_Host_`, `MANUAL` or `TASK` with its task, since
  2026-11-22, where it was given `task`, `_Task_Host_ | null`, manual
  told as `null`.
- **tasks:** tasks, their requests, proposals, rounds and decisions; the
  moves between states. **Built 2026-11-24, the first of it,** in
  `source/tasks/`, plain data and functions, no DOM: a task open, never
  started or started, when first, or resolved, how, when and by whom; its
  requests, each with who made it and when, its aim, the task, a file or a
  proposal, its words all of it or quoted, and its status, staged, with the
  agent or addressed, with the proposals that answer it or a note that nothing
  needed changing; its proposals, each its file, what it does to it,
  changes it, makes it or deletes it, its title, why and decision;
  the moves as commands, each a pure function, `modelAfter__Command`, by a
  map of them, `HANDLERMAP__TASKS`: draft, with the first request; request,
  edit and remove, a request's only while it's staged; start and stop, at
  any scope, the task, a file, some proposals, some requests, a proposal
  never revised by two rounds at once; propose, a proposal or its next
  round, open again; address; decide, what was asked of a proposal and not
  started let go as it's decided; rename and summarize; apply, once
  nothing's running, a draft too, as its header offers Apply once nothing's
  left; cancel, a started task's, what's running stopped; discard, a
  draft's; and collect, only what's resolved; a move that changes nothing
  giving back the same model, so nothing's told. Worked out, never stored:
  a task's state, its counts and the files it touches. `_Tasks_` holds
  them, taking each command, telling its observers what changed. With the
  agent, `WITH_AGENT`, called started till 2026-11-25, which read as an
  agent at work, is drawn as running till the agent part says which of
  what's with it an agent has. A task's changes, its heads, came with the documents part,
  below. Not yet: a proposal's rounds' text, each round as it landed; and
  a request's words are kept by their text alone, the editor's own of
  them, where they're drawn, kept by its host. **The playground on it, 2026-11-24:** its host holds
  the project's tasks in a `_Tasks_`, made from what the example says of
  them, `playground/tasks.ts`, the editor and the board told what they
  show from it, every count the tasks part's; the host keeping only what's
  the editor's, the words requests were sent on, and, of the task the
  playground's on, its proposals' attributes, its changes its head there
  since the documents part, below. Every other task of
  the example has only requests on the file shown, real ones, on the words
  they were sent on, found in the file's card once the editor's in it,
  where at first they had only counts, made into requests and proposals
  with nothing to show, which counted what couldn't be found; none of them
  proposes anything here, as proposals with changes of their own, carried
  across edits, are the documents part's, and answers the agent's, and
  nothing here should stand in for them. What a task has on files not
  shown, as README.md, still only counted, made into as many proposals and
  requests. The agent still faked, the same for every task: a round on a
  proposal landing a moment later, a request on no proposal answered with
  nothing to change. No conflicts but those the documents part finds: the
  example's two, the file having moved under two of the task's accepted
  changes since their rounds were written, carried as it opens, from
  2026-11-25, where its one made by hand had been dropped, as nothing
  could show it. README.md's revision,
  running, is a request, stopped and started with the rest, its round
  landing; a request sent with no task drafts a new one, named for it, the
  editor in it; your edits aren't a proposal of the task, so never one to
  decide; resolved tasks are on the board in the order they were resolved.
- **documents:** each document's current version, its hash, and one copy
  of it while an open task's on it; the edits that make each new version,
  recorded as they're made, or, the document changed from outside, worked
  out by comparing it with that copy; carrying every open task across them;
  making an applied task's head the document.
  **Built 2026-11-24, the first of it,** in `source/documents/`, plain data
  and functions, no DOM: each document kept by its path, its version the
  SHA-256 of its text, worked out there so it runs anywhere, the copy of
  that version, and the edits since the oldest version anything's still
  stated against; the moves as commands, by a map of them,
  `HANDLERMAP__DOCUMENTS`: open, a document kept as it is, or, kept already
  and changed since, read; edit, an edit made in an editor, on the document
  as it is, recorded as it's made, only its own steps, a proposal's text and
  changes not the document's; read, the document as it now is outside,
  compared with the copy by the editor's `comparisonOf__Texts`, the
  difference made into edits, once; apply, a head made the document, the
  sources it's told to, a task's own changes and what's accepted, the rest
  not, worked out the same way; release, the edits nothing's stated against
  let go; and collect, the copies no open task needs; an edit leaving the
  text as it was no new version. A head, `_Head_Document_`, a task's changes
  on a document stated against its version, carried across what moved it
  since, `carriedOf__Head`, each change by `rebasedOf__Changes`, one an edit
  touched stale, a move with nothing left of it dropped and counted; a stale
  change keeping the version it was written on and the text it was written
  over, the stretch it covers, an insertion's line, a move's from its words
  to where they land, and clean again once the document's back at that
  version, by undo or by hand, or, a change of text, once its stretch,
  whole, holds that text again, an insertion's line alone saying nothing, as
  a blank line's like any other; the editor's own task, whose changes it
  carries itself, rechecked the same way, `checkedOf__Head`; tested by
  properties over random texts and edits, an untouched change still
  replacing the text it did, the document's edit and the change landing
  together, one cut into, replaced, deleted under or made the same as it,
  stale. The editor's model moved here with it, `Model_TextEditor.ts`, the
  editor drawing it, its index no longer handing it out. The tasks part
  holds each task's heads, restated with `RESTATE`; a conflict is a stale
  change of the task's own, yours or accepted, counted, Apply held while
  there's any; a proposal still open that's stale is only stale, not a
  conflict, drawn as written before your edits. **The playground on it:** the document kept
  by a `_Documents_`, every edit recorded and every other open task's head
  carried across it, a round landing carried from the version it was written
  on, those edits kept till nothing's running on an older one; Apply making
  the task's head the document, every other open task carried across it; a
  conflict typed in No task said at once in the switcher, the footer and on
  the board, the editor told its tasks keeping its undo history; and the
  examples opening with what moved their files since their rounds were
  written, each edit replayed through the documents part as a host would,
  `carriedOf__Model`, so their stale rounds and conflicts are found, not
  written by hand, 2026-11-25. Built since: conflicts drawn, each change in
  its frame as it was written on, above the file's lines, its ways out on
  its item, and your edits in a task going into its head, both 2026-11-25,
  under a conflict, and stale, and under your edits. Not yet: moves found
  in what's read from outside, a block's hash turning up elsewhere; text
  repeated exactly, counted, so a change of what's read can't land on the
  wrong copy. Built 2026-11-30: for each open task, the version its last
  job was taken on and the edits since, kept so its agent's told what's
  changed since it last looked, as `AGENT.md` asks under what an agent
  reads; and storage, the shell's, under how the state's held in
  `SHELL.md`. Later, noted 2026-11-26 and kept
  out of the first version's way: a file edited as something other than
  how it's stored, as the prototype's `.doctor.json` was edited in its own
  syntax of lines, by a converter a host or a module gives, never the
  editor's own, at the edge where files are read and written, the stored
  form made into the text edited and back, keeping what identity the
  format has, as the prototype's reconcile kept each node's id; everything
  between, versions, heads, changes, proposals, frames, the editor and an
  agent's working copy, working on the text edited; the stored form seen
  by the same file opened through the converter that changes nothing.
- **the agent:** runs, which requests are running for which task; how the
  agent's given its work, the prototype's `doctor wait` or otherwise; whether
  it's there and working. Begun 2026-11-25 in `AGENT.md`, as the questions to
  walk through before it's designed, without coupling to any one harness;
  designed there, and tried in a spike, 2026-11-26. **Built 2026-11-26, the
  first of it,** in `source/agent/`, plain data and functions, no DOM: each
  job, what pressing Start makes, its task, the scope it was started at,
  the requests it started and when it was queued; its state, queued,
  offered, being worked on, with when it was taken, last heard of and its
  latest note, done or cancelled; the moves as commands, by a map of them,
  `HANDLERMAP__AGENT`: queue, a start made; offer, a wait answered; check,
  the first taking an offer, the rest keeping it heard of; hand back;
  cancel, Stop; and lapse, an offer not taken within a minute queued again,
  keeping its place; worked out, never stored: the next job a wait's given,
  `nextOf__Mailbox`, the oldest queued of any task or of one, one job at a
  time within a task, in the order they were made, at once across tasks,
  and the latest job a request's in, `jobOf__Request`; `_Agent_` holding
  them; tested by examples, and by a property over any sequence of moves.
  The endpoint and the command, `doctor wait|take|check|done`, built
  2026-11-27 with the shell's core, in `SHELL.md`. Not yet: questions;
  working copies and the checker begun 2026-11-28, their first slice,
  under 3 and 4 in `AGENT.md`; what's waiting for an agent and a job gone
  quiet drawn since, under 13. **Its jobs
  moved into the core 2026-11-27,** the shell's,
  as the parts were found to be in layers, in `SHELL.md`: the agent part
  left the agent's adapter, the offers it's made and their lapse, the
  answers it gives, and the brief.
- **the shell:** puts them together, doctor's core, knowing nothing of any
  view, as decided 2026-11-27: takes commands in the parts' terms and tells
  what changed; each editor's document and mode, across reloads too, what
  each open editor should now show, and its commands made from what it's
  asked, the UI's, the host part's, `source/host/`, in each page. Begun
  2026-11-26 in `SHELL.md`, early, as the agent part's endpoint needs a
  real project and a real host beside it: the program that opens a
  project, its `.doctor/`, serving the editor and answering agents; end to
  end tried on sample projects, `samples/`, copied into demos to work in.
  **Its first step built 2026-11-26,** in `source/shell/`: the playground's
  host's real work moved into it, `_Shell_` holding the tasks and documents
  parts and the editor's session, taking each edit and everything the
  editor and the board ask, by maps of their kinds, telling them what to
  show, and telling of each round it starts and each stop; the playground's
  host left with its seed, its stand-in for the agent, its log and the
  board's showing, its browser tests passing as they did. **Its second
  the same day:** `doctor open`, `source/program/`, on a project's
  folder, serving the page, `source/page/`, the editor and the board
  talking to the shell over a socket; `bun run demo retry` opening it on a
  demo. **Its third 2026-11-27:** the agent endpoint and
  `doctor wait|take|check|done`, a Start in the page a job an agent in the
  demo takes. **Split 2026-11-27,** the core made UI-agnostic, what's the
  UI's moved into `source/host/`, in `SHELL.md`; the jobs a Start sets
  going moved into it the same day.

## what the editor draws for it

What the task UI needs, each from what it's told, the playground's host
faking the moves, so it can all be drawn before the parts above are built:

- **built 2026-11-22: what the editor's in, and switching.** The editor's
  told its mode, `MANUAL` or `TASK` with its task, and the project's open
  tasks, each with where it stands. Manual's "No task", muted, at the
  header's start, where a task's name is, neither with a mark, saying
  what's selected, as a task's name does, never naming the mode, where
  "Manual" had, as no task's mode is named. After the mode's name,
  a hairline, then two arrows open the switcher, a card of its own beside
  the task's, never open with it, the one pointed at shown: the tasks, the
  editor's first, then those on its document, then the rest, then No
  task, each its mark, its name, and its parts, yours then the agent's,
  coloured as the board's columns are, or a draft's requests, said staged,
  in plum, as an open task's are, its name leaning, as in the header, its
  dotted mark saying it's a draft, where the word draft was said too; its
  order kept while it's open, a task switched to while it's open, from the
  board, say, marked as the one the editor's in where it is, so nothing
  moves under the pointer, and sorted again only once it's shut, the view
  holding the order it shows through each redraw while its card's open,
  and putting the view model's back once the card's closed; one pressed
  asks the host to switch, `SWITCH`, and shuts the card at once, though
  the pointer's still on it, as a menu shuts on a choice, sorted then,
  shown again only once the pointer's left it and come back, or its
  chevron's focused.
  **Built 2026-12-01: Draft task and All tasks…,** under its tasks, or
  alone where there are none, the switcher drawn always so there's always
  a way to start one: Draft task, in the revision's plum, as Add a request
  is, opening a new task's form in its card, as Add a request opens the
  task's in its card, the card held open while it's there, shut or not;
  sent, its first request the task's own, not the file's, a draft,
  `DRAFT_TASK`, made as a request sent with no task is, the editor moved
  into it once it's heard, and the card shut as on a choice, the keyboard
  in the text; Cancel putting the keyboard back on Draft task. All
  tasks…, neutral, the board every task's, showing the board,
  `SHOW_BOARD`, pressed again still showing it, where the footer's
  figures toggle it, `TOGGLE_BOARD`, as `SHOW_BOARD` had;
  **Decided 2026-12-03, from the user's,** of the switcher with no tasks,
  of All tasks… and of the stopped page's banner: view board will work;
  the footer thing needs to be more concise than whats in header... like
  doctor off or agent off; maybe there needs to be something in the
  footer that says no tasks where the stats normally are... that i can
  toggle to see the board; and footer task stats shouldnt that have an
  expand and close arrow thing like revise. All tasks… is View board;
  with no tasks, none to switch to, the switcher says so, No tasks yet,
  muted, Draft task under it, and no View board, `label_None`, its
  `label_Board` empty. The footer's tasks always there, No tasks where
  there are none, pressed showing the board or putting it away, and after
  them a chevron, as Revise has, down while the board's shut, as it opens
  under them, up while it's open, `aria-expanded`; the host holding
  whether it's shown, `isShown_Board`, `SHOW_BOARD` and `TOGGLE_BOARD`
  setting it, the page and the playground showing their board as its
  update says, where the page had held it alone and the footer said
  nothing of it. doctor stopped under the page is said in the footer,
  short, doctor off, where the agent's status is, why in its title, the
  host told, `stopped`, `state_Program`, where a banner over the header
  had said it in full; a page that couldn't open at all, no footer drawn,
  still says so at its top;
  **Decided 2026-12-03, after, from the user's:** i want to normalize all
  empty copy to just none so none yet -> none and nothing staged -> none;
  also improve the footer task stats arrow spacing and alignment harmony;
  also in the task card when i select another file within that task card
  it should stay within that tab and that task; im still undecided on the
  semantics of the file picker though so leave those as they are. Every
  empty state says None: the switcher's, a card's proposals, its
  revisions staged, as the board's columns did; the footer's No tasks
  kept, as there's nothing beside it to say what's none, and No task, the
  manual mode's name, no empty state. The footer's chevron, measured by
  ink: after the counts, as far from the last as each is from the one
  before, 13px at 13px, on their marks' middle, so it reads as all of
  theirs, where it sat a mark's distance from the last count, 6px, and a
  pixel high; after words, as Revise's, 5.25px after them and a quarter
  pixel over the letters' middle, where it sat over a pixel higher. A
  task's file pressed in its card opens here, in this editor, in its
  mode, the task, `where`, `HERE`, the page in VS Code keeping it in its
  tab, whose label VS Code keeps the first file's; the picker's as it was,
  `HOST`, where the host decides, VS Code a tab of its own;
  **Decided 2026-12-03, after, from the user's:** the footer task stats
  arrow looks good with stats but not with No tasks. With nothing to count,
  the tasks' button is muted, its words and its chevron in one ink, as
  Revise's chevron is its word's, where the chevron had kept the footer's
  darker ink beside the muted words;
  **Decided 2026-12-03, after, from the user's:** im thinking we should
  normalize the none styling everywhere even more so that they are all
  like the boards nones... italicized with the same spacing below their
  respective header... this means the proposals none shouldnt be in a
  pill. Every None drawn as the board's columns draw theirs, `none_htmlView`:
  muted, 0.92em, leaning, a note under its heading, never in a figure's
  chip; its baseline as far under its heading's as the board's is under
  its column's label's, 25.34px at 13px, measured by baselines so the
  space between them's the same whatever the heading's letters hang down
  to: the switcher's, 0.28em further down, and a card's proposals and its
  revisions staged, their line 0.49em further down, where the switcher's
  had been upright 22px under its label, a card's proposals in a chip and
  its revisions staged upright in the text's ink, 24.6px under theirs;
  **Decided 2026-12-03, after, from the user's:** im wondering if No task
  should get a task card with just the Level revisions section; asked,
  yes. No task opens a card as a task's name does, of the task's level
  alone, as there's no task to have proposals or revisions under way:
  its Level Revisions, Add a request, whose form says Draft a new task,
  sent drafting a new task with the request the task's own, as Draft task
  does, the editor moved into it, as the file's card's Add a request in
  No task already drafts one with the file's; manual's header the task's
  classes, so it opens and shuts as a task's name's card does, Escape and
  the switcher's turn included, where it had opened no card of its own.
  The switcher's Draft task kept, the way to start a task from another;
  **Decided 2026-12-03, after, from the user's:** maybe the Nones need a
  slightly different color maybe white or maybe inbetween white and what
  they are now so they dont collide with their headers. Every None in the
  rationale's ink, `--view-rationale-ink`, between the muted ink of the
  headings over them and the text's, the board's too, so a None never runs
  into a muted heading, where they'd had the heading's own muted ink; white
  being dark's alone, the neutral between is light's and dark's alike;
  **Decided 2026-12-03, after, from the user's:** i think we need to work
  on header card subsection spacing for nones only. In a header's cards,
  the switcher's and a task's, a file's and No task's, a None sits where
  its heading's content would, a card's sections spaced as with content,
  its line as tall as content's, its parent's line height, 1lh, so its
  smaller letters don't pull it up: under a section's label where its
  figure would be; then, from the user's, i dont think the switcher none
  was updated, under Switch task as a section's None is under its label,
  the card's gap between them taken back to a section's, 0.2rem, where it
  had sat where a first task's name would be, a row's padding down, again
  midway between its label and Draft task. Held
  as far under its heading as the board's, 25.34px, it had sat between its
  heading and the next, as if neither's; the board's own as it was;
  **Decided 2026-12-03, after, from the user's:** should the level
  revisions request button get better spacing; asked, yes. Level
  Revisions' Add request, there while it has no requests, as far under
  its label, from the label's baseline to its letters' tops, as a None is
  under its, 11.55px and 11.75px measured by ink, its line 0.09em further
  down, a step of the button's, placed on whole pixels; its letters the
  action's, larger, had reached 1.2px closer to the label, the section
  looking cramped; the task's card, a file's and No task's alike;
  **Decided 2026-12-03, after, from the user's:** add a request should
  just be add request; and when that form is expanded and I click out of
  the card it shouldn't close the form then close the card, it should do
  it all in one go. The button's Add request, wherever it's shown, its
  forms saying what they're for as they did. A card's empty form, left as
  a click out of the card takes the keyboard from it, put away and the
  header's cards shut with it, at once, in the next frame, where the form
  went and its card, held open no longer, shrank and faded 0.15s after,
  two steps; one pointed at or focused as it's left opening as it would;
  shown again once the pointer's back on the header or the keyboard's in
  it, as the switcher's card is once a task's chosen in it; the form at a
  point in the text as it was;
  **Decided 2026-12-03, after, from the user's:** draft has seemingly
  hijacked the plum, and Add in No task makes the task active, which
  doesn't seem like a draft; if a task is truly in draft but focused, its
  label in the header should show it better; shown five ways on a copy of
  the demo, a dotted underline, then: make No task italic as well. A
  draft's name in the header, leaning in the name's ink, underlined by a
  dotted line in the grey of its dotted ring in the switcher and on the
  board, the draft's shape wherever it's shown, where leaning alone
  hardly said it; No task muted and leaning, as every None is, it being
  the task's, where it stood upright. **Proposed, not yet decided:**
  Draft, Add and Start pulled apart, each one act wherever it's offered:
  Draft, the request a new task's, set aside, the editor staying where it
  is; Add, the request the task's this editor's in, or, in No task, a new
  task's, the editor moved into it, not started; Start, as Add, and sent
  to the agent; in No task all three, in a task Add and Start, a Draft
  there, splitting a request off, left till it's settled where; the
  switcher's and the board's Draft task then New task, its form offering
  all three; Draft neutral, as the state it leads to is, Add and Start
  plum; orange not free, between the changed amber and the moved brown;
  **Decided 2026-12-03, after, from the user's:** yes to both, New task
  and No task's three. Draft, Add and Start, each one act: Draft, the
  request a new task's, set aside, the editor staying where it is, in the
  rationale's neutral ink, as Cancel is, as the state it leads to is; Add,
  the task's this editor's in, or, in no task, a new task's, the editor
  moved into it, not started, filled in the plum, the main one, as before;
  Start, as Add, and sent to the agent. A form offers Draft where what's
  sent is a new task's whatever's pressed, `isDraftable`: no task's forms,
  its card's, a file's card's and one at a point in the text, and New
  task's; never a task's own, nor one on a proposal; in a form, Add,
  Start, Draft, Cancel, Add first as the main one, what the keyboard's
  Enter sends; one not offered there sent as Add. The switcher's and the
  board's Draft task New task, in the plum, as it opens a request's form,
  its form headed New task, offering all three, where Draft task's form,
  headed Draft a new task, had moved the editor into the draft whichever
  was pressed; No task's own headed New task too. The editor's ask carries
  the way, `_Way_Request_`, the host making the new task's draft, started
  for Start, and moving the editor into it for Add and Start;
  **Decided 2026-12-03, after, from the user's:** new task and view board
  should be expandable actions in the switch task header; view board
  should always be a thing, and if it's open it should be close board;
  asked, yes. Beside Switch task, folded as a task card's ends are behind
  its heading's ellipsis, New task and View board, where they sat under
  the tasks; View board there whether there are tasks or not, the board
  saying None in each column, where it was gone with none, as asked
  2026-12-02; Close board while the board's shown, pressed hiding it, as
  the footer's tasks toggle it, `TOGGLE_BOARD`, where pressed again it
  had still shown it, `SHOW_BOARD`, now gone; the heading as tall as
  Switch task alone, its actions reaching past it, so its None and its
  tasks sit under it as a section's do under its label; the keyboard
  reaching New task and the board's before the tasks, the heading's
  actions first, as a task card's are;
  **Decided 2026-12-03, after, from the user's:** can we have the switch
  task header actions hug the label. The fold right after Switch task,
  the heading's gap between, opening from its ellipsis, as a group of
  requests' does from its label, where it sat at the card's right edge,
  opening back from it, far from what it's of;
  **Decided 2026-12-03, after, from the user's:** the alignment is off
  relative to the header label. A card's fold, on its heading or a line,
  its ellipsis and its actions on one baseline, the line's, so the
  actions' words sit on the words beside them, measured at 4x on a copy
  of the demo, 12.00px under the heading's top as Switch task's is, where,
  centred on the ellipsis, their larger letters, 11.96px to the label's
  11.05px, had sat 0.73px under; a task card's Cancel under its id the
  same, fixed with it;
  **Decided 2026-12-03, after, from the user's:** the menu action icon
  still isn't aligned with the header label. A card heading's ellipsis
  on its words' middle, as an icon beside words is, its actions still on
  their baseline: centred in its fold, a task card's 9.66px under its
  heading's top as its id's middle is; the switcher's lifted 0.06em more,
  its fold's actions the action's size, their middle a touch lower than
  the smaller label's, 8.02px to Switch task's 8.01px, where, on the
  baseline by its dots, its ring had hung 1.38px under;
  **Decided 2026-12-03, after, from the user's:** if a request form is
  expanded in a card and I leave the card and it no longer shows, the
  form should go as well; then: I push New task in the switcher, then
  hover or focus the task card, and going back to the switcher the form
  is still expanded. Another of the header's cards pointed at leaves a
  card's empty form, as clicking out of it or the keyboard going to
  another does, `LEAVE_REQUEST`: the form put away and its card shut at
  once, the one pointed at shown, where the form had stayed, its card
  open under the one pointed at, there still coming back; one written in
  kept, its words with it, its card waiting under the one pointed at;
  **Decided 2026-12-03, after, from the user's:** click one of the header
  labels or actions and its card's more persistent, not closing as the
  mouse leaves, which is okay; but the instant I view another header
  card, any persisted header card can no longer be persistent. A card
  held open by the keyboard alone, its name or an action clicked, gives
  it up as another of the header's cards is pointed at, the keyboard
  taken out of it and the card shut at once, so it stays shut once the
  pointer's left the other, where it hid while the other was pointed at
  and came back after, still held; a card whose form the keyboard's in
  kept, the keys not going into a form out of sight, as decided just
  before for a form written in;
  **Decided 2026-12-03, after, from the user's:** have the task card's
  expandable actions hug the status, so apply and cancel. Every card
  heading's fold hugs what's before it, the heading's gap after it,
  opening from its ellipsis: a task card's after where it stands, Apply,
  Cancel and the like opening from it, as the switcher's did after Switch
  task, where they sat at the card's right edge, opening back from it;
  **Decided 2026-12-03, after, from the user's:** is the menu icon
  aligned relative to the label properly; measured, the switcher's on
  Switch task's middle, a task card's 1.13px under its state's, and both
  apart in another font; asked, yes, set it by the font. A card heading's
  ellipsis on the middle of the capitals of the words before it, in
  whatever font: its baseline its own middle, on the heading's baseline,
  then lifted half the words' cap height, `cap`, the words' size against
  its own; 0px from it in Liberation Sans and in Liberation Serif, for
  the switcher's and a task card's, where the switcher's measured lift,
  0.06em, held only in the font it was measured in;
  **Decided 2026-12-03, after, from the user's:** automatic apply when
  all proposals have been resolved with either accept or reject, solely
  in the client, not in the core, manual Apply still a thing, an
  automated layer composed on top of it; asked, always on for now, a
  setting to come with a settings view; and ephemeral short-lived
  notifications popped up above the footer. In the host, client side,
  `Automatic_Host.ts`: the decisions this window sends, a proposal
  accepted or rejected or every open one on files accepted at once, kept
  pending till the core's state is heard with all of a task's in it, then
  the task applied, the same END APPLY Apply sends, where its Apply is on
  offer as the board offers it, nothing undecided, staged, with the agent
  or in conflict; checked once per landing, so not later by itself once
  something else left is gone, not on a task opened already decided, not
  on another window's decisions, two windows never both applying; pending
  ones dropped when the core declines a command. Toasts, the host's, a
  kind and when it was raised, up for 6s, whether it's up worked out as
  it's read, the host redrawing the moment one's past as it does a job
  going quiet: over the footer's right end, stacked upward, on the cards'
  ground and edge, square, a live region; Applied, the task's mark and
  the word in the proposals' indigo, its name, why muted, everything
  decided; the footer's notice of a declined command as it was, kept till
  dismissed or the next thing done, never on a timer;
  **Decided 2026-12-03, after, from the user's:** make the scope
  revisions menu actions hug the stats; then: or rather the sub-section
  header label; asked, beside the label, yes. A section's own actions
  beside its label, a heading as a card's is, folded behind its ellipsis
  in its meaning's ink: Scope Revisions' Start all and Stop, Proposals'
  Accept all where it lists no files, a file's row keeping its own and
  all (*) its own where it lists them; the ellipsis the heading's gap
  after the label, its actions on the label's baseline and the ring on
  its capitals' middle, the heading as tall as the label alone, so what's
  under it, where the section stands, as it was; where they sat after the
  figure, at the line's right edge, opening back from it;
  **Decided 2026-12-03, after, from the user's:** make the proposals menu
  actions hug the label too. Proposals' Accept all, every file's, beside
  its label wherever it's drawn, a task's card listing its files too,
  where it had sat on the all (*) row, by its figure, at the row's right
  edge; each file's row keeping its own, for that file;
  **Decided 2026-12-03, after, from the user's:** something happened to
  the requests group header actions' alignment, it's drifted. Measured on
  builds of each commit on a copy of the demo: aligned to 45b376d, from
  61ce4f5 a task card's group's actions 0.5px under its label, the same
  styles computed, Add's baseline a pixel lower in its box than Start's,
  the label and the fold centred on each other so the fold's height, a
  pixel more, set them apart. A group of requests' heading now as a
  card's: its label, its ellipsis and every action on one baseline, the
  ring on the label's capitals' middle by the font, the heading as tall as
  the label, so where an action's baseline sits in its box no longer
  moves it; 0px in Liberation Sans and Serif, the heading 15.44px as it
  was; tests holding every action to the label's baseline, where they'd
  held only the first;
  **Decided 2026-12-03, after, from the user's:** its horizontal spacing
  seems a touch more than other header menu icon spacings; also I want
  scope revisions' action inline, hugging the content rather than the
  header. A group of requests' ellipsis a heading's gap, 0.45rem, after
  its label, as every heading's is, 7.7px from the label's last letter's
  ink to the ring's, where 0.6rem had set it 9.97px off, the switcher's
  7.63px; Scope Revisions' Start all and Stop back on its figure's line,
  hugging the figure, a heading's gap after it, opening from the
  ellipsis, the ring on the figure's capitals' middle, where they'd sat
  beside its label, and before that at the line's right edge; Proposals'
  kept beside its label;
  **Decided 2026-12-03, after, from the user's:** the proposals' action
  menu in the header should go down to the total, the all line; the all
  line the top item, a hairline distinguishing it from the others; the
  proposal items' menus not hugging, but hidden until their item's
  hovered or focused, as request items' are; asked, the file card's one
  line as its all line, yes. Proposals' Accept all back on all (*), and
  all (*) the first of the documents' rows, a hairline under it, the
  cards' edge, as far from the row over it as from the one under, where
  it had been their last and the actions beside the Proposals label; a
  file card's one line, listing no documents, its actions at its right
  edge as a row's are; every row's ellipsis, a document's, all (*), or
  that line's, shown only while its row's pointed at or the keyboard's
  in it, its room kept, as a request's is, and always where nothing can
  point;
  **Decided 2026-12-03, after, from the user's:** something for proposals
  like we have for requests, same structure and styling but in the indigo,
  no more all line; mocked as a design canvas, two ways, a file's figure
  inline or under its name: I like B, under. A task's Proposals, listing
  its files: its figure, then its files as a group, as its requests are,
  in the proposals' indigo, "Files" over them, its own Accept all for
  every file folded beside it, the group's rule beside them, each file
  bulleted, its path in the editor's font, the open one first and bold,
  its own Accept all on its line's right, its ellipsis shown only while
  it's pointed at, the rule thicker beside it then; where all (*) had
  stood over them, a row of its own, the open one on a band. Built with
  each figure under its path, as a request's status is; then, from the
  user's: inline with stats, wrap or something, that scales better for n
  files. Each file one line, its figure after its path, muted, a
  status's size, under it only where the line's too narrow for both, a
  long folder cut from its start first to leave it room. Past six or so
  the list scrolls in itself, as the rows did, its box out to the rule
  so its bullets and bar aren't cut off. Then, from the user's: tighter
  spacing between file name and stats, not crazy, the same as header
  labels and their menu icons; and the open file carrying over its
  styling, a highlight distinct from hover's and focus's. A heading's gap,
  0.45rem, between a file's name and its figure, where 0.6rem, and a
  sliver kept for a folder it didn't have, had set them 17.5px apart;
  the open file on a faint wash of the indigo again, its name bold, the
  file pointed at marked on the rule, the open one pointed at both; in
  more contrast, an edge in the indigo. Built from halfway between the
  rule and its bullet; then, from the user's: extend all the way flush
  to the bar. From the rule, flush against it, its wash meeting the
  rule's last pixel at 4× in dark and light. Then, from the user's: the
  action menu icon has no spacing on its right within the highlight;
  either the highlight extends right, or every item's icon shifts left.
  Extended first, the wash past the disc by as much as it leaves before
  the bullet's dot; then, from the user's: go with the alternative, the
  extension's awkward for the spacing between the highlight's edge and
  the card's. The wash to the line's end, and every item's ellipsis in a
  card, a file's and a request's, in from it, one column, by as much as
  a file's bullet's dot is in from the rule, 8px each side at 4×, a
  request's status line ending that much shorter with it; drawn as a box
  of its own behind the line's words, so in more contrast its edge goes
  as far out as the wash. A file's card, one file, its
  figure alone, its Accept all hugging it as Scope Revisions' does;
- **built 2026-11-22: the file, and opening another.** An editor shows a
  file in a mode, so switching one keeps the other. The file's at the
  header's end: its name, with no mark, a hairline, then an icon of files
  opening the picker, a card of its own beside the
  document's: the files in this editor's task, how far each has got, then
  the project's others, or, in manual, the project's files. A task's card
  opens its files too, each its path pressed. Either asks the host to open
  the file, `OPEN_FILE`, as VS Code's own picker would, the host deciding
  where; the editor never opens one itself. The editor's language is its
  setup's, so a host showing another file with another language makes
  another editor. Finding a file by typing is still to come;
- **built 2026-11-22: the project's tasks in the footer,** one small item at
  its right, the rest of it left for what else a footer holds: the tasks
  counted by part, a task under each it has, each count after its mark in its
  ink, needing you, conflicts, at work, drafts, `● 2 ⚠ 1 ◠ 1 ◌ 1`, the
  words its title; pressed, it asks the host to show the board,
  `SHOW_BOARD`, revealing the view in VS Code, under the editor in the
  playground, which hides it when it's pressed again;
- **built 2026-11-22: the board:** every task, a component of its own,
  `_Board_`, beside the editor, not in it, as it may well be a VS Code view
  of its own, in its panel or its sidebar, where switching moves every
  editor in the project. It's told the project's tasks, `_Task_Board_`, each
  where it stands, the files it touches, its figures, and how many editors
  show it. Its columns are who each task is waiting on, Needs you, anything
  of it yours, With agent, only the agent's, Drafts, Resolved, not its
  state, each heading with the footer's mark for it before how many, `● 3`,
  With agent's turning while it holds anything, side by side where it's
  wide and one under another where it's narrow, by its own width, never
  scrolling as a whole, its head staying, each column's tasks scrolling on
  their own side by side, the columns together stacked, a tile's ⋮ menu
  anchored to it, so a column's edge never cuts it; no dragging between
  them, as most states come from what's running, so each tile's actions say
  it. A tile, as the board's tasks are called in code, apart from the
  header's cards, has no mark, as its column says where it stands: its name,
  on a line of its own, and under it the one figure that puts it in its
  column, a conflict over the rest, in teal, the agent's shimmering while it
  runs, in step with the editor's, and in file, in words, muted, if it
  touches the file an editor's showing, the only one of its files that
  matters there, never named, tried as its name, as in view, as a page icon,
  too vague, and as touches file and touches here, the board told which
  documents editors show, `paths_Shown`; no id; no box round it; and, while
  an editor shows it, a bar down its edge, not words; its text flush with
  its column's heading; pressed, it asks the host to switch every editor to
  it, `SWITCH`; its ⋮, three dots standing, as a menu's are, shown while the
  task's pointed at or the keyboard's in it, as a request's ellipsis is, its
  room kept so nothing moves, holds Start all for what's staged, a
  draft's too, as starting anything of it starts it, Stop while anything's
  running, Apply once nothing's left on either side, and Cancel, a draft's
  discarding it, where a draft's menu had Start and Discard: the editor's
  menu, on the proposals' band, its choices rows across it, each in the
  ink of whose move it is, Start and Stop the agent's plum, Start bold,
  Apply your indigo, Cancel, ending the task, plain, last, the words set
  to the right; under the ⋮, the ⋮ gone, while it's open, once the pointer's left
  it; an open menu over every other task's ⋮; opened by pointing at the ⋮,
  kept open while the pointer's on the menu or on an unseen strip, the ⋮'s
  own line across the menu's width, between the two whichever way the menu
  opens, none past its far edge, and only on the way from the ⋮, never on
  the way out of the menu, which shuts at whichever edge it's left by, so
  the way from the ⋮ to a choice never shuts it, however the pointer goes; a
  press on the ⋮ with the pointer not keeping it open; shown and put away as
  the header's cards are, at once and faded in, and, once the pointer's left
  it, held a moment, then faded out, so it goes as the pointer leaves it, as
  theirs do; a menu button's keys, Tab onto the ⋮ without opening it, ↓,
  Enter or Space opening it on its first choice, ↑ on its last, ↑, ↓, Home
  and End through it, Esc back to the ⋮, Tab out of it. Square, as all the
  board draws is. Tried: each task a box, everything on it, which took too
  much room; its line alone, opened as a card over the tasks under it when
  pointed at, which shifted its line and read as a box apart; opened in
  place, which was compact enough to always be; and every file it touches,
  its id, its other figures and how many editors show it, always, which said
  more than the board needs. Resolved tasks as quiet rows, each saying how
  it ended, in a word, as the column holds every way a task ends, no id, and
  Delete, in its heading, right after its count, folded behind the editor's
  ellipsis till it's pointed at, for them all, for good, `COLLECT`, with
  their ids. Draft task, `NEW_TASK`, at its head, named for what it starts,
  drafting one, which stays in Drafts till it's started, where New task said
  less: a new task's made with its first request, as a draft is from an
  editor's request sent with no task, built 2026-11-23, and the board has
  nowhere to write one, so, built 2026-12-01, it opens the editor's, the
  switcher's form, whoever shows them both, the page or the playground,
  asking the editor for it, `asked_NewTask`, whatever the pointer's done;
- **built 2026-11-23: the ways a task ends, in its header,** at the end
  of its card's heading, `T-12 · Working`, folded behind an ellipsis in
  the muted ink its id's in, as a card's line's actions are, and as the
  board's ⋮ is, only ever Apply and Cancel: Apply, in the proposals'
  indigo, once nothing's left on either side, nothing to decide, being
  revised, staged or running, and Cancel, neutral, as every Cancel is, a
  draft's discarding it. A draft's starts are where every task's are, its
  Start all in its card's Scope Revisions, its requests' own Starts, as
  starting anything of it starts it; tried, a draft's Start and Discard in
  its heading. Each asked of the host, `END`, `APPLY`, `CANCEL` or
  `DISCARD`, of the task the editor's in, which it resolves, the editor
  going to manual. The playground's host tells the editor where a task
  switched to stands, as the example says, counted on the first file it
  touches, so its card's figures and actions are right, and starts and
  stops it from its card as from the board;
- lines changed in the task, marked in the gutter;
- in manual, the lines open tasks change, marked quietly in the gutter;
- **built 2026-11-25: stale and conflicted,** where they apply, as a
  conflict, and stale, in the editor, above, says.

## open

Nothing open for now.

Settled, of the questions this note began with:

- **the folder's name,** `.doctor/`, this project being doctor
  (2026-11-26);
- **work goes on in a task that isn't active,** its conflicts met anyway,
  by switching and manual (2026-11-21);
- **a mode per editor,** where the prototype had one for everything, so
  editors side by side can each be in their own task (2026-11-21);
- **Apply when someone says,** never on its own; applying on its own,
  under conditions, a layer to build over it (2026-11-22);
- **Cancel lets your edits in the task go** with the rest of its head, its
  changes kept with it, to pick from later (2026-11-22);
- **who makes requests isn't the model's question:** anyone can, and who
  may is a layer over it (2026-11-22);
- **resolved tasks are kept,** `APPLIED`, `CANCELED` or `DISCARDED`,
  in the system's own folder, till collected, by you or an agent
  (2026-11-22).
- **a request made in manual makes a new task,** that editor's mode, for
  now (2026-11-22);
- **your edits in a task go into its head wherever they're typed,** a
  proposal's next round on its words, a change of yours anywhere else, a
  line shown once too, a frame of yours opening round it (2026-11-25);
- **tasks are flat:** none stands on or waits on another, so a request's
  either waiting to be started, or with the agent, never waiting on another
  task (2026-11-22); whether an agent's picked it up yet is the agent
  part's, in `AGENT.md`;
- **a new task from parts of another** isn't the model's to offer, only
  not ruled out, a canceled task's changes kept as they stood (2026-11-22).
