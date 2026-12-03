# the agent

The agent part, the third behind the task UI, after the tasks and documents
parts: how what's asked of a task reaches an agent, how what the agent
answers comes back, and how working beside one feels, ergonomic and
seamless, without the system coupled to any one harness, Claude Code or
another. Begun 2026-11-25 as the questions to walk through before it's
built, each with what the prototype did, what the task model here already
settles, and a leaning; walked through 2026-11-26, each now decided, with
what's left open, and what's noted for later, under **open**, at the end.

It starts from the doctor prototype, https://github.com/our-are-why/doctor,
its `source/cli/main.ts`, `source/extension/agent.ts`, `notes/tasks.md` and
`notes/experiments/`, and from `TASKS.md`, whose **who holds what** gives
the agent part its job: what's running, for which task; how an agent's
given its work; whether it's there and working. This project is doctor,
named so 2026-11-26; the earlier one's called the prototype throughout.

## what the prototype did

- **the agent pulls.** The agent ran in the person's own harness, in
  VS Code's terminal, and the prototype never typed into it. Told once to run
  `doctor wait`, it waited for its turn, a long poll answered within 50
  seconds, the command asking again, and was given the task as JSON with
  `next`, the step to take, in prose: "revise proposal p3 as its feedback
  and passages ask, … then `doctor submit`, then `doctor wait`". The
  protocol carried its own instructions, so any agent that could run a
  command could take part.
- **a command over a local endpoint.** `doctor wait`, `task`, `documents`,
  `document`, `propose`, `summarize` and `submit`, everything JSON, a
  refusal `{ "issues": [...] }` and exit 1. The extension ran an HTTP and
  WebSocket server on 127.0.0.1, and every terminal VS Code opened got its
  address and the agent's token, `DOCTOR_ENDPOINT` and `DOCTOR_TOKEN`; the
  person had a token of their own, so who did what was known by who asked.
- **one active task, one turn.** It was the agent's turn while the active
  task was being worked on and it had something to do, requests new since
  it last handed over, or proposals sent back, whether or not others waited
  for review; otherwise the person's, `wait` answering what it was waiting
  on.
- **proposals.** Each one independent change, to one document, against the
  base version it was read at, naming the requests it answered and saying
  why; a revision saying what this round changed, given the feedback, notes
  on words of what it proposed, and, where the person had edited it, their
  edits, to revise from and keep. Summaries of the task and of each
  document, each with a one-line headline, replaced as they changed.
  `submit` handed the task over; it completed once every proposal was
  decided.
- **presence from what the agent did, never guessed:** waiting, with a
  `wait` open; working, handed its turn and heard from lately; quiet, its
  turn but nothing heard for five minutes, thinking or gone, which the
  prototype couldn't tell; away, nothing open and not its turn.
- **tried and set aside:** the prototype hosting the agent's terminal itself,
  a pty through Bun, the agent a TUI in the prototype's page, before VS Code's
  own terminal made it unnecessary.

What generalises: pulling through a command; JSON in and out; the next step
said in words; proposals stated against a version; presence read from
behaviour. What was coupled: one agent and one turn; VS Code's terminals
carrying the address and token; operations made for the prototype's document
tree; the person telling the agent once to start, and the agent keeping to
the loop by its own discipline, each wait's answer costing it context.

## a principle: what a person's own session does

Decided 2026-11-26: build only on what a person's own interactive session
of a harness does, which every provider bills to their subscription, and
not on what providers have tried moving to API rates: running a harness
headless, `claude -p`, `codex exec`, `agy -p`, their SDKs, or tools
driving their official commands, as Anthropic announced for 2026-06-15,
and paused, and as Google's staff say a personal subscription's scoped to
individual human-driven use. So an agent's whoever you open, in its own
harness, as you'd open it to work; it reaches the agent part by running a
command in its own shell, the one tool every harness has always had; and
nothing here needs MCP, whose servers some harnesses' headless modes
don't load or ask approval for, and which providers could price apart.
Launching an agent in the background stays possible, as the protocol
doesn't ask who started one, but only as a choice per harness, its
provider's terms permitting, never something the design leans on.

What it asks of the protocol, since an open session waiting on its own
leans on its harness more than one launched for a single job: every
wait answered well inside a harness's command timeout, as the prototype's were
within 50 seconds, two minutes being Claude Code's default; an answer of
nothing yet as short as it can be, so waiting costs an agent little of
its context; and every answer saying the next step, waiting again among
them, so an agent never falls out of the loop. And of the agent part:
an agent dropping out loses nothing of yours, its job shown gone quiet,
for you to stop and start again, so robustness never rests on an agent
behaving.

**Found by the spike,** 2026-11-26, `spikes/mailbox/`, in git at `1c729e6`,
thrown away 2026-11-27 once the endpoint was built, a mailbox, a wait,
a take, a hand back and a stop, each call logged, tried in real sessions
of Claude Code, 28 minutes, and `agy`, 6, Codex having no subscription
here. Both keep to the loop: waiting, woken mid-wait as a job lands,
taking it in seconds, doing it, handing it back, waiting again, and, a
job stopped, dropping it as told, `agy` leaving nothing half written; no
wait of 50 seconds cut off in either; a nothing-yet answer 90 bytes.
What a harness does round a long command differs, and shaped the
protocol: **`agy` runs a command synchronously for 10 seconds at most,**
then backgrounds it, ends its turn with a word to you, and is woken when
it ends, so every 50-second wait cost a turn and a message, some 70 an
hour, hence a wait held as long as the agent asks, 7; and **an agent
working a long job had no way to learn it was stopped,** `agy` finding
out only by reading the spike's own log, hence the check-in, 9. And
confirmed: **an agent keeps no process running past its command,**
`agy`'s `nohup … &` gone with the call, so all that lives long, the
mailbox and what feeds it, is the host's. Tried then with a wait held a
quarter of an hour, `--for 900`, `agy`'s notification timeout set to
cover it: two turns spent waiting where 50 seconds at a time would have
spent nine, a turn only as a job lands or the wait's up; and found by it,
**a wait cut short by the command's own HTTP timeout,** Bun's `fetch`
letting a connection idle five minutes at most unless told otherwise, so
the command waits as long as it asked, `timeout: false`, and anything
between it and the endpoint, remote one day, must too; and **a job given
to a wait whose caller had gone,** the server answering a connection
already closed with the job, which it then counted taken, no agent having
it: so a wait whose caller's gone is let go, never given a job, which the
spike now does, and a job given out acknowledged before it's counted
taken, 9. Tried a third time with both fixed, and a job offered till its
first check-in took it, `agy` for 22 minutes: four waits, each answered
by a job landing, held 61, 400, 224 and 533 seconds, none cut off, where
50 seconds at a time would have taken 27; every job offered, taken with a
check-in of "starting" within seconds, which `agy` found very clear; the
slow job checked in on after each file it read, its stop found at the
next check-in, 15 seconds on, nothing left half done; four jobs, three
handed back, one cancelled, as scheduled. So the spike's done: the loop
holds in the harness where waiting was hardest. Not yet known: a session left
waiting for hours, how its context holds through hundreds of waits; to
watch in use, as a session dropping out loses nothing. And an open
session looping on its own for hours is nearer human-driven than
anything headless, as the prototype's was, but not the same; its terms
watched.

## a principle: up-to-date awareness

Decided 2026-11-26: what an agent's fed is guided by its being in sync,
up to date, with all it works in: the project, its files, the task, and
the job in hand. Every job tells it how things stand now and what's
changed since the task last looked, as data and in more than one view,
what this system knows told outright, and where it can find out the
rest, pointed to. Never other tasks: tasks are flat, and no task sees
another.

## what's settled here already

From `TASKS.md`, so these aren't walked through again:

- **tasks are flat, and many run at once.** The agent part serves every
  task that's started, by as many agents as that takes, and no task sees
  it. There's no turn: a task that isn't the one shown goes on as it was.
- **starting is explicit, at any scope:** a request, a proposal's revision,
  a frame, a document's requests, or the task's. A request is staged,
  yours till you start it; with the agent, `WITH_AGENT`, once you have,
  whether or not an agent's picked it up; or addressed, by proposals that
  answer it or a note that nothing needed changing. Decided 2026-11-25:
  with the agent, where it was started, `STARTED`, which read as an agent
  at work; a task's own start, begun rather than a draft, keeps the word.
  Decided 2026-11-26: staged, where it was queued, `QUEUED`, so draft's
  left to a task never started and queued to a job in the mailbox; in
  the code, `STAGED`, and in the editor's words, renamed 2026-11-26.
- **a round:** what's started on a proposal, its next version, revised
  one round at a time, never two at once; requests asked meanwhile wait for
  the next. Run again starts a round's requests over on the file as it is.
- **versions and carrying:** a round's written on the document as it was
  when an agent took its job, decided under 5, where it was when it
  started, and lands on the document as it is, carried across every edit
  since by the documents part, what an edit touched stale, a conflict if
  it's the task's own.
- **anyone makes requests,** a person or an agent, each recording who;
  whether an agent's goes straight in is a layer above the model. A task's
  applied only when someone says, never on its own; collection's asked for.
- **your edits in a task are its own,** a change of yours, never a
  proposal, nothing to decide.

## the questions

Sixteen, in seven groups. A group's questions lean on each other both
ways, so they're settled together; the groups are in the order they lean on
each other, each saying what it waits on. Walked through in order.

### what's handed out, and who drives

Settled together, as an agent the host started for each piece of work
needed the piece to stand on its own, and one that pulled could take
pieces smaller, one after another. Decided 2026-11-26: both by what you
already do, pressing Start where you choose. Waits on nothing; everything
below waits on it.

1. **What's handed out: a job, as you made it.** The prototype gave the whole
   task, every time. **Decided 2026-11-26:** the piece of work an agent's
   given is a job, the batch you made by pressing Start where you did,
   on a request, a proposal's revision, a frame, a document's requests or
   the task: the task, the scope and level it was pressed at, and the
   requests it started. Each job is its own, never merged with the one
   after it, nor split, and worked as its own, so a batch and another made
   quickly after are two. The agent's given a job whole, every request
   in it at once, so it can answer them together, holistically; when what
   it proposes lands, as it writes each proposal or all of it together,
   is the agent's to decide. A job's not a round: a round is still a
   proposal's next version, and a job may make several, and new
   proposals. Only what was started is in it: a proposal being revised by
   a round already with an agent is left out of a later job, as the
   task model never revises a proposal twice at once.

2. **Who drives: agents pull, always.** The prototype's agent pulled, `the
   prototype wait`; the other way would have been the host starting an agent
   for each piece of work itself, through whichever harness can run without a
   person. **Decided 2026-11-26:** agents pull, always, from a mailbox the
   system puts each job into as you make it, in the order you make them;
   the system never reaches into an agent, so it needn't know what one is.
   An agent started in the background, by something that launches one, is
   a puller like any other, told to take a job, do it, and stop; how an
   agent comes to be there, you opening one or something launching it, is
   question 8's. A job in the mailbox no agent's taken is queued, its
   requests drawn as waiting for an agent, question 9's; Stop on one,
   question 10's, cancels it.

### what an agent writes

Two questions, found 2026-11-26 to be two: the text an agent writes, on
its own, as soon as a job's settled; and how what it writes is grouped,
into proposals and into frames, which leans on what it reads, 5, and on
`TASKS.md`'s joining and splitting frames by hand. Waits on 1.

3. **The text an agent writes: a working copy.** Our changes are ranges and
   moves on a version; agents write best by editing files with their own
   tools. **Decided 2026-11-26:** taking a job, the agent's given a working
   copy of the files in its scope, as the task has them, the file with the
   task's accepted changes and your edits applied, and, revising a proposal,
   that proposal's text in place; it edits the copy as it edits any file;
   and a deterministic pipeline here makes what it did into changes,
   comparing the copy with what it was given by the documents part's
   comparison, narrowed to the words that differ, as a conflict's are,
   stated against the version the copy was made from, so the documents part
   carries them across whatever moved the file meanwhile, as any round's.
   The pipeline's dumb, and stays so: it compares texts and nothing more,
   knowing nothing of a file's kind, of moves, or of what an edit meant, so
   it's the same for every file and never guesses; what an edit meant is the
   agent's to say, 4. The agent never writes this system's structures, nor
   quotes what it means to replace. Still to design: a revision's next
   version compared with the file without the proposal, and what this round
   changed compared with its last; where the copy lives, a folder per job or
   something like a worktree per task, for the spike to try. Later, with a
   file edited as something other than how it's stored, as `TASKS.md` notes
   under the documents part: the copy in the form edited, by default, a
   module free to offer the stored form where agents handle it better. A
   request answered with nothing to change says why. Summaries of the task
   and of each document, as the prototype's, the agent's voice in the header
   and the cards. **Built 2026-11-28, the first of it,** Linux only, for a
   git project opened at its repository's root: a copy per task, not per
   job, as a task's jobs run one at a time, a git worktree of the project in
   the user's cache, `~/.cache/doctor/<project>-<hash>/<task>`, outside the
   project so its tools never find it, sharing git's objects so it's quick
   however big the project; made, or refreshed, as a job's taken: the
   project's HEAD checked out, its uncommitted and untracked files written
   over it, **revised 2026-11-29,** each file doctor keeps as its document has
   it, a version doctor's history knows, not as the disk has it, which can lag
   or lead it a moment, and each other file once two reads agree, the watcher
   hearing nothing of it for 150ms between, as the sync reads one, so one
   being written isn't copied cut short, a file that never holds still
   copied as it last stood after a second; the task's
   files as the task has them, recorded in the core with
   the version each was given at, its node_modules linked in, doctor's
   endpoint in it so the command works from inside, all committed as given,
   so the agent's own git diff shows only its changes; taken away as the
   task ends. **Git only, decided 2026-11-28:** doctor opens only a git
   repository's root with a commit, `doctor open` refusing any other folder
   and saying why, a folder outside git, one inside a repository, naming its
   root, or a repository with no commit yet, and VS Code saying so when
   doctor won't start; so every job has its copy, the agent's answer in
   words left only for a job that needs nothing changed, and the project's
   files are git's. The pipeline the core's, the shell's, plain: the copy
   compared with what was given, by the documents part's comparison narrowed
   to the words that differ, a phrase reworded read as one change, **from
   2026-12-01:** a stretch kept between two replacements on one line, no
   longer than either, taken into them, diff-match-patch's semantic cleanup
   kept to replacements on a line, so a word wrapped in asterisks is still
   its two insertions and two lines changed are still two changes; numbered
   across files and stamped; each change
   mapped back through the pieces of the text given onto the file's own
   text, past your edits and accepted changes; a revision's next version the
   file without its proposal compared with the file with the revision's
   changes, as decided. **Nesting as the editor draws it, the same day:** a
   change inside or around another's span on the file lands nested, as the
   editor nests a rename inside a removal: inside an open proposal's span,
   its words the file's in the copy, applying only if it's rejected; inside
   the text a move carries, carried by it; and around your edits and
   accepted changes, taking in all they put in, theirs nested in it. Refused
   by the checker, by the editor's own rules, against the task as it is at
   hand back, so what lands always draws: a change sharing another's span,
   or crossing its edge; and a change in part of the text another put in,
   which the editor has no way to nest either, typing there editing that
   change itself. **Files made or deleted, the same day:** a file made in
   the copy, or deleted, one change, the whole of its text, said made or
   deleted, in a proposal of its own, never a revision, the proposal saying
   what it does to its file, the tasks part's, a change, a new file or a
   deletion, drawn so before its title; a file the project hasn't, opened
   absent and empty, the documents part's documents present or not; a job
   given a task's files as the task has them, a file absent while no
   accepted proposal makes it, or once an accepted one deletes it; and
   applying the task writing a file made, its folders too, and deleting one
   deleted, the project's files listed as they now are, the first a page
   opens one still there, and an editor showing one deleted, nothing
   proposing it, taken back to the file it showed before, its tab closed in
   VS Code. **Renames, decided and built 2026-11-28, and revised the same
   day:** found by doctor's own rule, not the agent's word, which would let a
   forgotten one slip by, nor git's, which only sees the agent's copy: a file
   gone and one made whose text is mostly the same, at least half the larger
   one's lines that aren't blank shared, are one rename, the likest pairs
   first, a file in one pair at most, an empty one never paired, the documents
   part's `renamesOf__Files`; the same rule in the agent's copy and in your
   project. **In the copy,** compared with what it was given through an index
   of its own, so the agent's is left as it was, a rename however it was done
   is one change more, said "renamed to" its new path, the file's edits listed
   under its old path, compared with its old text, a frame on it named either
   way; the rename in a proposal of its own, never with an edit, nor a
   revision; onto a path the project has, refused. Reviewed on the file as it
   is: its edits in frames, as any are, the rename a proposal of its own at
   the file's top, a frame before line 1 whose head says it's the file's, its
   card saying where the file goes, accepted or rejected apart from the edits;
   a proposal's effect the tasks part's, a rename's carrying its new path, and
   nothing on the head. Applied, the file's text at the new path, the
   documents part's move, and the old path absent, deleted from disk, every
   task's work on it following it, as with a rename of your own. **In your
   project,** a watcher of doctor's own, noticing as you change its files, and
   once they're quiet, the project's files listed and compared with those it
   had: a file it keeps, gone, paired with one new by the same rule, as a
   rename by mv, by your editor, or by writing the new and deleting the old,
   is one; the move's the documents part's, the file's text at the new path as
   it's on disk, so one edited as it moved is carried across that edit, never
   written over; and every task's work on it follows it, its heads, proposals,
   requests and summaries, the tasks part's MOVE_FILE, nothing for you to
   accept, as it's your own. Either way the shell keeps each move, and an
   editor showing the file follows it there, never told it's gone. **Kept in
   step with the disk, revised 2026-11-29:** one sync a file, in the program's
   queue, deciding with doctor's copy as it is when it runs; the disk holding
   what doctor last saw there, the change doctor's, and written, the write
   made only if the disk still holds it, looked at again if not; the disk
   changed since, someone else's, read once the file holds still, two reads
   agreeing with the watcher hearing nothing of it for 150ms between, its
   wait the watcher's, never polled, so one
   caught half written isn't, merged with doctor's copy by the documents
   part's three-way merge, each side's changes carried across the other's, the
   disk's winning where both changed the same words, read in, every task's
   proposals carried across it, one written on what changed stale, drawn with
   the forward hatch, then written; a file it keeps gone, and no rename,
   absent, never written again; a deletion doctor makes left undone if the
   disk changed since. The watcher noticing changes once they're quiet for
   150ms, never waiting more than a second, all the disk's waiting its own,
   the project's and each file's, by the one quiet window, watching each
   directory itself, skipping .git, node_modules, .doctor and what git
   ignores, a new one as
   it's made. **Edits stated against what their editor saw:** each from the
   editor naming the version it was typed on, doctor's while it's caught up,
   else an id for its own last edit, doctor keeping, for each id, the version
   it made and the outside steps that editor hasn't seen, so a keystroke typed
   before doctor had the one before it, an outside edit read in meanwhile, is
   carried across what it hadn't seen and lands where it was typed; a file's
   last 64 edits kept for it. **The editor's own undo history and caret
   carried, built 2026-11-29,** across a change to its file from elsewhere,
   worked out as the steps between its text and the new, never reset but for
   another file; an entry that set a source changed underneath, as an agent's
   revision of a proposal you edited, dropped, with all before it, as undo
   can't skip one. **An agent's change to a file beyond its job, built
   2026-11-29,** one it wasn't given, stated against the version its copy was
   made from, as a given file's are, so it's carried across your edits since,
   never refused for them: a file doctor has open found in its history, one it
   hasn't opened opened as the copy had it and what's on disk now read in
   after, your edit a step in its history; refused only if you've deleted the
   file since, or edited it past the edits doctor keeps. Not yet: a change
   made while doctor isn't running, as tasks aren't kept on disk yet; an
   accepted rename in a later job's copy, the file given at its old path till
   the task's applied; the form edited, for files stored otherwise.

4. **How it's grouped: proposals, and frames.** Two groupings, kept apart. A
   proposal is what's decided together, one idea, what you accept, reject or
   revise whole, its places in as many frames as it reaches; a frame is
   what's read together, lines shown together for review. **Decided
   2026-11-26,** for proposals: a dumb diff, the agent saying what it meant,
   and a checker. The agent edits its copy freely, all of it at once, as
   agents do; asks what it changed, and the pipeline answers with the
   changes it found, numbered, ungrouped, belonging to no proposal, each
   where it is, what was there and what's there now; and says what they
   mean: **which go together,** grouped by number into proposals, each its
   title, why, the requests it answers, and, revising, what this round
   changed, a change made to a proposal being revised counting as its next
   version; **which are moves,** a removal and an insertion said to be one
   text moved, edits inside the moved text staying changes of their own,
   grouped with the move or apart, and apart carried wherever it lands; and,
   rarely, **what came between,** for one stretch two ideas changed. So it
   groups seeing all it did, holistically, as a job's given whole. Edits
   apart from each other are changes apart, whatever they're for: a rename
   of `DELAY_MS` and one of `n` in `DELAY_MS * 2 ** (n - 1)` two changes;
   `retry` made `**retries**` in Markdown three, the `**` before, `retry`
   made `retries`, the `**` after, a look being text there, so the agent
   keeps the word and its bold in one proposal or puts them in two. **Two
   ideas on the same characters, first class:** `return delay +
   Math.random() * (delay / 2);` made `return capped + jitterOf(capped);` by
   capping the delay, `delay` named `capped`, and by naming the jitter, its
   expression made `jitterOf(…)`, the `capped` inside `jitterOf(capped)` the
   first's work inside the second's, one changed stretch to any comparison,
   as how it came about isn't in the text. The agent says the text between,
   `Math.random() * (capped / 2)` once the delay's capped, and the
   pipeline's deterministic again: the first proposal's change the text
   before to the text between, the second's the text between to the text
   after, stated on the first's text, so it's drawn nested in it and applies
   only with it; nothing edited again. The editor nests changes already,
   yours in a proposal's words, one carried by a move, a rename inside a
   removal; one proposal's change on another's text is the case to confirm
   when it's built. **The checker:** deterministic feedback the agent asks
   for whenever it likes, not only at the end, as a list of what's wrong: a
   change in no proposal, or in two; a proposal without its title or why, or
   answering a request the task hasn't got; a move whose two sides don't
   match, apart from the edits inside it; a text between that isn't between;
   and, where the file's kind's module offers one, a file no longer valid of
   its kind, JSON that doesn't parse. Handing back runs it, and is refused
   with the same list, as the prototype's refusals were, `{ "issues": [...]
   }`; and a preview shows how the proposals will be drawn before they're
   handed back. **Reported, never refused,** decided 2026-11-26 under 5:
   what reaches beyond the job, a change on lines another proposal changes,
   a file no request in the job is on, a request outside it answered, so the
   agent knows it's gone further, and goes on if it means to; what you
   review decides it, as every change becomes a proposal, so reaching
   further is never fenced off, only seen. So what's meant is the agent's,
   every rule the agent's held to is deterministic, and it never guesses at
   them. **Moves, no hints:** the agent made its moves, so it knows them,
   and says them all, edited or not, every answer of what it changed
   reminding it to. Found and let go 2026-11-26: the diff marking moves
   found whole, which the documents part will find for reading a file
   changed outside anyway, as it would say some moves and not others, and an
   agent, shown the whole ones, would read no mark as no move and miss those
   with edits inside. If ever helped, asked, not hinted: the checker listing
   each removal and insertion sharing much of their text, edited or not, and
   the agent answering each, a move or not. Tried first, and let go:
   proposing as a checkpoint, as a commit is, everything changed since the
   last one a proposal, which merged two ideas edited before a checkpoint,
   and could never regroup them. **Built 2026-11-28, the first of it, for
   proposals:** `doctor changes <job>`, the numbered changes and their
   stamp; proposals grouped by number, as JSON in a file outside the copy,
   each a title, why, its changes and the requests it answers, or a revision
   of a proposal the job revises, `revises` its id; a request needing
   nothing said why under `nothing`; `doctor verify <job> <file>`, the
   checker, as often as the agent likes, and `doctor done <job> "<note>"
   <file>`, handing back, refused with the same list: a stamp not the
   changes', a change in no proposal or two, a request unanswered or that
   isn't, a proposal without its title or why, more than one file in a
   proposal, a file made or deleted in a revision, a file it can't place, a
   change in part of another's text, or across a move's edge, or sharing
   another's span, or crossing its edge; reported, never refused: a request
   outside the job answered, a file no request in the job is on. Each
   proposal landed on the task's head for review, its requests answered by
   it, the file untouched till you decide; done in words, as before, while
   the copy's unchanged, and refused with changes in it, so none's dropped.
   **Moves, the same day:** the agent says each, `"moves": [{"from": 3,
   "to": 7}]`, its two sides a change taking text out and one putting it
   in, in one file, both in one proposal. Each side slid along the file as
   far as the text around it lets it, which changes nothing, as a diff
   turns a moved function by its closing brace and the line after it: the
   nearest pair that's the same text landed as one move, whole lines
   first; or else the pair leaving least at its edges, whose text put in
   starts as the text taken out does and is mostly it, its middle moved,
   what's taken out around the middle and put in after it the move's own
   changes, a line put in before it slid back a character, and each edit in
   the middle a change of its own, numbered after the rest, shown by
   `changes <job> <file>`, in a proposal apart, drawn inside the move, as
   one proposal's changes can't overlap. Refused: a side that isn't only
   text taken out or put in, or no change; a move across files; text put
   in that isn't mostly what's taken out; a change in two moves; a move's
   sides in two proposals, or an edit in it in the move's; a move in a
   revision. Two neighbours much alike, swapped, the diff reads as their
   lines changed, not moved, so there's no move to say. **The preview,
   the same day:** `doctor preview <job> <file>`, the grouping checked as
   `verify` checks it and its issues said, then each file's frames its
   proposals land in, drawn by the editor's own rules, the frame geometry
   moved from the editor's projection into the documents part,
   `Frames_TextEditor.ts`, generic over the change it carries, so both
   draw alike; each frame in the copy's lines, its proposals in it, the
   agent's, the task's and the person's edits, whose each is, what each
   does to its file, and each change in words, what becomes what, what's
   put in or taken out, what moves where and lands from where, and whose
   change it's inside. **The text between two ideas, deferred 2026-11-28:**
   the editor's model nests a change only by where it is on the file, one
   inside another's span on the file's text there, carried through the
   outer change only where it keeps that text; a change stated on another
   change's text, as decided, is a new kind of change, about 260 places in
   the model and the editor reading a change's range as a place on the
   file, applying, carrying, refusals, drawing and typing; for a case the
   decision calls rare, the agent meanwhile keeping two ideas on the same
   characters in one proposal, which works as it is.

   **How, decided 2026-12-02,** from the user's: i want you to work on
   threading, the reading of changes having made it needed, as a line's
   changes are one unit's, so a rename on a line a proposal rewrites can't
   be a proposal of its own. The editor's model made recursive: a
   replacement's new text a text as the document is, with what other
   proposals state on it, `within`, as the document has `proposed`; every
   replacement holds it, most empty, a move none. A text's id, and a
   change's, a path: the document, or a change, its source and index, on
   the text it's stated on, so a change within another is named through the
   change it's within, as an edit inside it, yours, is. **Applied,** a
   replacement gives its new text with what's within it of the sources
   applied, the way the document gives what's proposed on it: a change
   within applies only with the change it's within. A change stated on the
   file inside another's span is carried into its new text where that keeps
   it, as now; where that would overlap a change within, refused.
   **Checked** as the document's are: each source within against the new
   text, across each other, none within its own change or one it's itself
   within. **An edit inside** a replacement's new text carries what's
   within it as an edit of the document carries what's proposed. **A task
   applied:** a change within one applied, its own source not, lifted to
   the file, at the new text's place there; one within a change not
   applied, its own source applied, dropped, said; a proposal left with no
   change gone. **Decided** each on its own, as now, its item saying it
   applies only with the one it's within. **Drawn,** on the lines as
   proposed, inside the change it's within, as one carried through it is;
   on the lines as they are, not, its text not there yet. **The agent
   states it in steps,** a unit's `"steps"` in place of its `"as"`,
   `[{"as": "rewritten", "text": "<its lines between>"}, {"as":
   "edited"}]`, each step a change numbered after doctor's, the first from
   the unit's lines on the file to its text, each next within the one
   before, from its text to the next's, the last to the copy's lines; a
   unit's steps in proposals apart, its order the agent's, what stands
   alone first, as a rename the rewrite needs. **Not now:** a move within
   another's change. **To build, in
   order:** the model, held by a property, any sources applied giving what
   the steps say, an edit inside carrying what's within; the core, a task
   applied lifting and dropping; the landing, steps from the agent; the
   drawing; telling the agent.
   **The model built, the same day:** a replacement's `within`, checked as
   the document's proposed are, `refusalsOf__Model`, a source within its
   own change or one it's within refused, a move within, and a change
   within overlapping one carried into the same text from the file; a
   text's id, an edit's step and a piece applied each saying the text it's
   on, `on`, so every step is applied to the model at its text,
   `modelAt__Text`, an edit inside a replacement's text carrying what's
   within it as an edit of the document carries what's proposed; applied, a
   replacement's text given with what's within it of the sources applied,
   the pieces of a change within saying the text they're on. What was saved
   before reads back with nothing within each replacement, its steps and
   ids on the document. A stale change settled lets go what's within it,
   for now. Held by `threaded`, `tests/Threaded.test.ts`, and hand tests in
   `tests/Model_TextEditor.test.ts`, the cap and the rename stated on its
   text.
   **And the core:** a task applied, or a text worked out with a task's own
   proposals, takes its sources at every depth, `sourcesOf__Proposed`, so a
   proposal wholly within another's change, landed with no change of its
   own on the file, applies with it, and not without it, nothing to lift,
   as the task ends with what it didn't apply; a proposal dismissed, or
   replaced by its revision's next version, taken out at every depth,
   `proposedWithout__Source`; what's saved checked inside the text it's
   stated on. Found building it: a task applied had taken only its
   top-level sources, so a proposal within another's was left out, the
   rename lost; tested in `tests/Copy_Shell.test.ts`, failing without it.
   **And the landing, the same day:** a unit the agent reads in steps,
   `"steps": [{"as": "rewritten", "lines": ["<a line between>", ...]},
   {"as": "edited"}]` in place of its `"as"`, the last step's lines its
   copy's, each step a change numbered after doctor's in order; the first a
   change on the file, each next within the one before it,
   `steppedOf__Unit`, each narrowed to the words at its ends that differ,
   then widened where the step within it reaches further, so it holds it;
   landed, the first in its proposal, carrying the rest within it, each
   step under the proposal it's in, `withinOf__Steps`; a proposal whose
   only changes are steps landed with no change of its own on the file.
   Refused: a unit's steps in one proposal; a step in a revision; a unit in
   steps with no lines one side, as one new or removed is one step; a step
   changing nothing; a proposal threaded with another's revised, for now.
   `changes` lists each step, which of how many, within which change; the
   preview lists a step under its proposal, in the frame of the change it's
   within, whose changes it's inside said. Found building it, fixed: the
   core stripped a proposal's changes within others as it landed it, meant
   for a revision's old version, so a proposal landed after the one its
   step is within lost its step; now a landing strips its proposals' old
   changes within others first, then lands each, tested, failing without
   it. Held by `stepped`, `tests/Stepped.test.ts`.
   **And the drawing, the same day:** a change within drawn on the lines as
   proposed inside the ring of the change it's within, a ring of its own,
   its proposal listed in that change's frame and said to apply only with
   it, EDITOR-COMPONENT.md's threaded places; an edit of a proposal's words
   touching a change within them locked, its edges too. The editor's fuzz
   draws a third proposal threaded through another's now and then, and
   found, each fixed and kept: a change whose words a change within takes
   out whole had no place left to draw a caret in; typing at the point a
   change within sits landed one side of it, the caret the other; a frame a
   move lands in left out what's within the changes it carries; and a
   change framed by its own words, not as drawn with what's within them, a
   line short. **Then telling the agent:** what `changes` says next says
   where one stretch of lines holds two ideas, each a proposal, to read it
   in steps, the first idea alone its text between, each step a proposal
   apart applying only with the one before, what stands alone first; `help`
   that `changes` numbers each step; the pilot's steps the same. Threading
   built, the last of the reading of changes.

   **Threads as a tree, decided 2026-12-02,** from the user's, of revising
   and staleness having been refused for threads: how could it not be...
   thats a first class feature... these are orthongal concepts; then: can
   we stay more generic... outer and inner might be too narrow of a
   concept... it doesnt really look at things in more complex more than 2
   relationships... like one can be interposed; and, of a new proposal's
   words falling inside another open proposal's: yes place it within...
   same rule. Revising and staleness are first-class, threads or not:
   refusing them for threads was a cut, said as if a decision, and it's
   undone. The model's a tree: the document a text, each change stated on a
   text, each change's words a text in turn; every change has a path, the
   text it's on and that text's, down to the document. Every relation is
   read from paths: a change's ancestors, the changes on its path; its
   descendants, those stated on its words at any depth; siblings, on one
   text; interposed, a change with both; and unrelated, on other branches.
   A proposal is a set of changes anywhere in the tree, at any depths,
   interposed in one place, on the file in another. Every operation is a
   change's, against the text it's on and what's stated on its words, so
   they compose for any shape, no case by role. **Revised,** a proposal's
   changes are replaced by its next version; what's stated on their old
   words is carried onto the new, through what changed from old words to
   new, each placed where its words now fall, and marked stale where the
   revision touched them, over the words it was written on; where its words
   are no longer any of the proposal's, gone back to the file's own, it's
   placed on the file, stale. **Stale,** a change is stale against the text
   it's on, whichever that is, its stale entry saying which, and checked
   and settled against it, keep, take, both or run again, at any depth; a
   change settled carries what's stated on its words as a revision does.
   **Landed,** every change an agent hands back is placed where its words
   fall in its copy, on the deepest text holding them: the file's, or a
   change's words at any depth; so a revision of a proposal whose changes
   are stated on others' lands back on their words, and a new proposal's
   change falling in an open proposal's words is stated on them, not
   refused. A job's copy holds, as now, the file with what's accepted, your
   edits and the proposals it revises, and with them every proposal those
   are stated on, at every depth, as a change applies only with what it's
   stated on. Held by properties drawing random trees, depth, branching,
   siblings, interposed changes, proposals across levels, and any revision
   or settle on them.

   **Built, the same day, the core and the landing:** a stale entry says
   the text it's on, `on`, beside its change's index there; restating a
   source's changes on any text, `restatedAt__Text`, places what's stated
   on their old words where those words fall in the new, by what changed
   character by character, `transactionOf__Characters`, stale over the
   old words where touched, dropped and counted where they're gone; a
   settle at any depth through it. A hand back gives each change with the
   text it's on, `{on, change}`; the core lands every proposal's changes,
   text by text, the deepest first, `landedOf__Head`, so what's stated on
   a revised change's words lands on its old words before the restate
   carries it onto the new; a nested change's text found through the tree
   the job was given, as you may have typed since, and carried onto its
   words now, stale where they changed. The copy places each change on the
   deepest text holding its words, `groupsOf__Texts`; a revision keeps its
   old changes it left alone, but those its steps restate; a job's copy
   holds every proposal its sources are stated on,
   `sourcesAround__Sources`. Taken away: the refusals of revising a
   proposal threaded with another's and of a step in a revision; and a
   change inside your edits, or an open proposal's words, refused before,
   is stated on them. A move inside another's words is refused: a move is
   made on the file. Found building it, each fixed and tested, failing
   without: a landing's stale marks pointed at copies the restate replaced,
   so they were lost; and a nested change named what it's on by its place
   in the list, so a new edit of yours before it moved it onto that one.
   Held by `restated`, `tests/Restated.test.ts`.
   **And the editor, the same day:** a stale entry matched by the text
   it's on and its index, where it had been by its index alone, so a
   change stale on another's words had marked its proposal's change of
   that index on the file; a change within marked stale where it's drawn,
   and its pair drawn where the words it's on are, in the proposed lines,
   above its line, EDITOR-COMPONENT.md's; its item saying whose words it was
   written on, a conflict what they changed in its words; settled as any
   stale change is, by its proposal, the core settling at any depth.
   **And held, 2026-12-03:** `grown` grows trees through the doctor
   command and the core, new proposals on the file and in others' words,
   revisions, decisions and settles, each job's copy given back. What it
   found is fixed, FUZZING.md's: a revision's edits inside its own words
   revise them in place, handing the landing the edits, so what's stated
   on them is carried by what was done; a revision takes what's stated on
   its words in whole or leaves it, part of it refused, with a new
   proposal for that; a change taking in an insertion at its edge
   refused, as the text can't say it's inside; equivalent places slid
   inside the words they belong to. Still open, the user's to decide: a
   change around an accepted one picks it up again where its words come
   back. **And carrying, the same day,** from the user's: i see it now and
   agree they both need to be fixed... ill let you fix those bugs: a
   proposal carried onto the file as read since, or as a task applied, by
   what changed character by character, `transactionOf__Characters`,
   where the comparison made for drawing had read an edit on its line as
   the line replaced, made it stale and run its place backwards, the line
   doubled; and a change swallowed by an edit collapses where the edit
   begins, never backwards, `carriedOf__Range`. The walkthrough,
   claude.ai/artifact/JqWmNxveXppxmwQgW5Uokk. **And kept, the same day,**
   walked through, claude.ai/artifact/BpNhhC7v2KwWkGrPFJADTx, from the
   user's: i guess go with b.... though just having the user write a new
   request point out the proposal drifted probably works as well: what a
   change keeps of the words it replaces is recorded when it's made, so an
   accepted change inside it is carried where the agent kept its words,
   never where it wrote the same words anew, EDITOR-COMPONENT.md's.

   **The reading of changes, decided 2026-12-02,** from the user's, test
   driving it in VS Code: we need to fix 2... im wondering if our diff
   pipeline is either a little too ambitious or not ambitous enough... maybe
   the intial diff step needs to be as unassuming as possible and only
   identify changed text... then maybe the agent needs to do a semantic
   sort/grouping step... not just for proposals but also change boxes
   themselves; then: starting with a line first approach seems
   reasonable... macro to micro in this case is sane and logical... we
   still need a robust default handler; and, of a replaced unit drawn with
   its words marked or whole: agent marks it. **Found:** a revision taking
   the branch out of `backoff`, its last line's work moved into a new
   function, `withJitter`, whose body is byte for byte that line,
   `return delay + Math.random() * (delay / 2);`. The comparison keeps the
   most text it can, so it kept that line, and the new function was drawn
   as `backoff`'s old line now inside `withJitter`, not as a function
   that's new; and nothing after could undo it, as the agent groups only
   the changes the pipeline cut, and the editor compares each change's
   before and after afresh, word by word, deciding its boxes again. A
   minimal diff, git's too, reads a restructuring so, as it knows nothing
   of what an edit meant; a heuristic on top, a line kept only where its
   block is, judged by indentation, was offered and let go as shallow. So
   the pipeline stays dumb, as decided, but says less, and the agent says
   what its changes are, not only how they're grouped:

   - **Doctor finds what changed, by lines, and nothing finer.** The copy
     compared with what it was given line by line, a **block** a run of
     changed lines between lines kept, numbered and stamped as changes are
     now; no word-level comparison at this pass, nor the clean-ups on it, a
     stretch kept between two replacements taken into them, a change
     narrowed to the words that differ, which decide meaning by guessing.
     Macro first: what changed, where; the micro, what each word did, is
     drawing's, inside what the agent says, below. This is the robust
     default, the core's, complete for every file with nothing else:
     a block the agent says nothing of is read as one unit.
   - **The agent reads its blocks into units.** Each **unit** a kind:
     **replaced**, **new** or **removed**, with its lines before, in what it
     was given, and after, in its copy; a replaced unit marked by the agent
     **edited**, a few words changed, or **rewritten**, made anew. A unit
     may reach over lines the line pass called kept, reading them as part
     of the change, as `withJitter`'s body, the old line removed with
     `backoff`'s and the function new whole; a block may be read as
     several units, or several neighbours as one. A move is as now, a
     removed unit and a new one said to be one text moved, its edits units
     of their own. Units are what proposals group, as numbered changes are
     now, and what a frame takes in.
   - **The checker holds the reading to the text,** deterministic, as
     every rule the agent's held to: its units in order, none overlapping,
     each's lines before the given's and after the copy's; every line
     outside them the same on both sides, in the same order; so the units
     applied to what was given give the copy, exactly. A reading that
     doesn't is refused, saying where, as `verify` and `done` say what's
     wrong now; the agent can't misstate its work, only say what it meant.
   - **What lands carries its reading:** each unit's change on the file,
     its lines before replaced by its text after, as a change is now, and
     how it's read, edited or rewritten, with it, kept and checked as the
     change is, so the editor draws what the agent said, wherever the
     change goes, carried, nested or revised.
   - **The editor draws the units as read.** A new unit as new lines, a
     removed one as removed, each one box; a replaced one its before and
     its after: **edited,** the words that differ marked inside it, the
     editor's word comparison run only inside the unit, never moving its
     edges, as a rename lights up `DELAY_MS` alone; **rewritten,** one box
     each side, as marking a rewrite's words scatters it into fragments,
     as `backoff`'s frame showed. The editor's own comparison of a change
     is no longer what decides its boxes, only what's marked inside an
     edited one. Its notes, `EDITOR-COMPONENT.md`, say so.

   **Not now:** you correcting a reading on the page, show this as new,
   as no clean way of it is in sight; maybe later. **Later, as help, never
   a decider:** a file kind's module suggesting units in what `changes`
   answers, a whole new function by its grammar, a paragraph rewritten by
   its lines, so the agent confirms a reading more than works it out, to
   ease and speed it; the user isn't convinced it's the way, and the
   default needs none. Where it'd sit: where changes are worked out, the
   core's, given to it for a file's kind by the program, not in the
   editor's readings, `ui/editor/readings/`, which come too late to
   shape a unit. **To build, in order:** the line pass and the reading,
   its checker and its landing with the reading on the change; then the
   editor's drawing of units, edited and rewritten; then telling the
   agent, `changes` and `help` saying how to read its blocks; each held
   by a property: a reading the checker takes, applied, gives the copy;
   what's drawn is the units read; the world's agent reading its own
   changes, now and then otherwise than the default. **Built, the first of
   it, 2026-12-02:** a replacement carries its reading, `reading`, the
   documents part's `_Reading_Change_`, `EDITED` or `REWRITTEN`, kept and
   checked as the change is, one saved before it had one read back edited,
   as every one was drawn then; carried, moved and settled with its change,
   your edits and what's compared from texts edited; the editor's word
   comparison run for an edited one, one changed run for a rewritten one, so
   its reading draws one box each side; the fuzz drawing both. Every change
   an agent hands back lands edited till it reads its own, next. **Then,
   the same day,** a reading itself, the documents part's
   `Reading_Documents.ts`: a unit its lines before and after, 0-based, a
   side with none an empty range at the line it comes before, and its
   reading; the line pass's reading, `unitsOf__Lines`, each run of lines
   the line diff doesn't keep one unit, edited; the check,
   `issuesOf__Units`, its units in bounds, in order and apart either side,
   the lines between them the same either side, each changing something,
   and each run of units with no line kept between them placeable; the
   lines a reading keeps, paired, `keptOf__Units`; two readings composed,
   `composedOf__Units`, a line kept where both keep it, a unit rewritten
   where the second reads it so, for a revision's next version; and each
   unit's change on the text before, `changesOf__Units`, an edited one
   narrowed to the words at its ends that differ, a rewritten one its whole
   lines. A unit taking out or putting in whole lines takes a line break
   from beside it, after it where there's a line after it either side,
   else before it; a run of units with no line kept between them takes
   them all from the same side, as one after and the next before had
   overlapped on the break between them, found fuzzing, kept in the corpus;
   one with no line beside it either side, as a text's only line taken
   out and put back, refused, to be read with the unit next to it.
   Properties: `read`, `read-checked` and `read-composed`, held to what
   the units' changes do applied, worked out apart.
   **Then, the same day, the copy's pipeline on it:** what `changes` lists
   is the line pass's blocks, each with its unit, an edited one narrowed as
   the reading says, and its lines in the copy, `copy`, beside its lines as
   given, a change's lines never counting a line it only reaches at its
   start; a file made or deleted one unit, rewritten, its whole lines. The
   agent's own reading goes at the top of what it hands back, `"units"`,
   each `{"path", "before": [first, last], "after": [first, last], "as":
   "edited", "rewritten", "new" or "removed"}`, 1-based, a side with none
   `[n, n - 1]`, numbered after doctor's changes in the order given, so
   `changes`, given them as it's given moves, numbers them the same. A unit
   reads in it every block of doctor's it meets; where the agent's units
   alone read every change in a file, they read all its blocks, as where
   the line pass and the agent align a file differently, `a` moved down
   where the agent moved `b` up; the file's whole reading checked, every
   rule the check's, before anything lands. Proposals name changes by
   number, or a change and how it reads, `{"change": 3, "as":
   "rewritten"}`; a block read in units, named, is refused, saying which
   units hold it. Moves name changes as read, so a function moved and
   edited at its edge, which the line pass reads into the lines around it,
   the agent reads as its lines removed and new, and moves one to the
   other. A revision's next version is the proposal's old one and the
   revision composed, `composedOf__Units`, the revision's units taken
   alone; where that doesn't hold, the line pass's. What lands carries its
   unit's reading. A line's changes are one unit's: words changed far apart
   on a line are one change, which a proposal can't split till one can be
   threaded through another's, the build's last step. Two changes putting
   text in at one place, as a line put before an empty file's only line and
   one after it, go in one proposal, as which comes first is only known
   with both, found fuzzing. Held by `handed`, its agent reading its
   changes its own way at times, and each change landing read as it read
   it. **Then telling the agent:** what `changes` says next says changes
   are by lines, a line's changes one, how each reads, edited by its number
   alone or `{"change": 3, "as": "rewritten"}`, and, where doctor's changes
   aren't what the agent did, how to read its own units, numbered after
   doctor's, a moved function edited at its edge among them; `help` that
   `changes` is by lines and numbers the agent's units given its file; the
   pilot's steps the same. Next, and last: one proposal threaded through
   another's, a line's changes in more than one.

   **Decided 2026-11-26,** for frames: a task's, built up over its life,
   established rather than final. **Fixed:** a file's lines are divided into
   frames and lines no frame holds, no line in two frames, frames never
   overlapping, and a change never divided between frames, its lines one
   frame's; what proposes where frames begin and end may reach the same
   lines, which then make one frame, but what's drawn never overlaps. **The
   task's:** kept with the task, by document, stated against the head's
   version and carried across edits as changes are, by the documents part,
   and gone with the task, your joins and cuts shaping this task's frames
   and no other's. The next task begins afresh; its agent framing as an
   earlier one did is its own memory of earlier work, a good thing, nothing
   of this system's. **The agent frames what's new:** at a task's first job,
   and whenever a job brings requests or changes to lines no frame holds, it
   proposes their frames, in the copy's lines as it was given, which are the
   head's, from the file's kind's defaults where a module has them, a
   function, a loop, a branch of an if, a declaration at the top level in
   JavaScript, the narrowest holding a change, a paragraph, a list, a code
   block, a table in Markdown, adjusted as it sees fit. **What's established
   carries on:** frames stay as they are from round to round, new changes
   landing in the frame they fall in. **You adjust when you like,** joining
   and splitting, which makes those frames established, with the most
   weight, as yours, not final: the agent may reshape an established frame,
   yours too, where its changes give it reason, and, changing one of yours,
   the checker asks it why, and you're shown it, to put back if you'd
   rather; so yours lead what comes next without binding it. An agent's
   given the frames as they stand when it reads, yours marked as yours. A
   request's words are a soft edge, kept whole by default but cut by a
   split, an underline in two pieces still one request. Frames are mostly
   the editor's and the tasks part's; the agent part carries them, out with
   what an agent reads and back with what it proposes. A frame of only your
   edits takes the same defaults. **Built in this order:** frames kept with
   the task and carried across edits, the agent framing what's new, with the
   agent part, as it needs them from its first job, replacing the frame
   ranges the playground's host writes out by hand; then joining and
   splitting by hand; then the file's kinds' defaults, as the agent's
   starting point, JavaScript's blocks needing more than the playground's
   tokenizer has, nesting at least, Markdown's constructs found by line
   already. **The first built 2026-11-28:** a task's head keeps its frames,
   whole lines in its version, carried across edits through the same steps
   as its changes, typing on a frame's first or last line staying in it, and
   merged where they share lines; a job given each file's frames as the task
   has them, `changes` listing them in the copy's lines as it was given,
   past your edits and accepted changes; the agent saying a frame for each
   change on lines no frame holds, `"frames": [{"path": "retry.js", "first":
   12, "last": 30}]`, in the same lines, its changes' lines, never its copy's
   as its edits have moved them, so said since the pilot, refused till it does, each change's lines said, and
   a frame on a file it wasn't given or on lines not the file's; its frames
   mapped onto the file's lines and landed on the head with its proposals;
   the host giving the editor the head's frames on every update, as
   `ranges_Frame`, the playground's examples seeding theirs as their task's.
   **By hand, rethought 2026-11-28, and being tried:** not joining a frame
   with its neighbour, but its edges moved, a frame taking in lines or
   letting them go, and cut in two; expanding into the next frame joins
   them, so join is no action of its own. An edge never moves past a change,
   every change staying framed, so a frame's never smaller than its first
   change to its last; a cut only between two lines no change crosses, a
   change either side; frames of only your edits joining a proposal's when
   you reach them. Two frames of only your edits on lines next to each other
   drawn as one, as typing down a few lines makes one frame, unless each is
   held by a frame of the task's own, as a cut leaves them, so a cut between
   your edits holds; one held and the next not, as a line typed under a
   framed one, still one. Drawn as a grip at the frame's top, where its bar
   starts, and one at the bottom of its lines as they are, in the gutter's
   numbers alone, never over the text or the bar, which folds the frame
   wherever it's pressed, as a modifier key would hide them: drawn only
   while the pointer's in the frame's gutter, its numbers and markers, its
   bar, or a grip or a cut, never for its text, both in full, a rule in the
   bar's ink across the numbers and on over the bar to its right edge, the
   top one above the frame, its cap, the bottom one, where the bar ends at
   it, as a folded frame's does, its foot, below the frame, and where the
   bar runs on past it, beside the lines as proposed and the list, across
   the edge and the bar, each placed by layout, not a transform, so at any
   zoom its edges fall on the bar's pixels, with no seam. The bar's ink, and
   the rules', the cuts' and the guide's, opaque, the text's mixed into the
   ground, as the bar showed over the ground alone when it was the text's
   over nothing: the same over every part's background, and nothing darker
   where a rule crosses the bar; under the pointer, within half a line
   inside the frame from an edge, so a frame's grip never covers its
   neighbour's, thicker, the cursor the resize arrows; dragged, snapping to
   the line boundaries the pointer nears, the line it'd land on marked, the
   frame drawn again once let go, or moved a line at a time by the arrow
   keys; a cut, nothing drawn till the pointer's on it, then a dashed rule
   across the numbers, flush with the bar, pressed, centred on the gap
   between the two numbers' ink, not on the lines' boundary, as digits sit
   on the baseline with nothing below it, their ink riding above their
   line's middle: the baseline taken from layout, the text's box and the
   font's ascent, as layout rounds them, the digits' ink measured on a
   canvas at a hundred times their size, as at theirs it's rounded to whole
   pixels. Their buttons given the page's font, as the fold control is, so
   their widths in ch are the bar's. A folded frame's edges grabbed open it
   while it's dragged, its lines as they are shown so it can let one go too,
   folded again at its new range, or as both halves once cut. The editor's
   projection saying how far each edge may go and where a frame may be cut,
   the editor asking the host to set its frames as drawn, the host the
   task's through the shell's FRAME, frames sharing a line merged; a file
   with no change left in the task has no frames. **Yours marked yours,
   built 2026-11-28:** a head's frames each saying whose it is, the
   documents part's, proposed, as an agent's are and the task's to begin
   with, yours, the ones you shaped by hand, or reshaped, yours the agent
   reshaped, keeping the lines you set and its why, carried across edits
   with it; frames merged taking the weightiest's, reshaped over yours over
   proposed; the editor's frames ask saying which ranges you shaped, the
   host's FRAME sending them, the shell setting them yours and every other
   frame what the head's frames it holds were. A job's frames listed with
   whose, "by": "PERSON" for yours; an agent's frame reaching past one of
   yours, or a change of its crossing its edge with no frame of its reaching
   past it, refused till it says why, under the frame's "why"; landed, yours
   reshaped. The editor drawing a reshaped frame's own part, under its head,
   before its list: which frame of yours it was, the agent's why, and the
   lines to use, each named, "Use lines 31–32", the lines you set, or "Use
   lines 31–34", the frame's now, yours either way.

### what an agent reads, and what it remembers

Thought to be settled together, as what a session remembers would decide
how much a job gives; found 2026-11-26 to be one question, what it
remembers being the harness's and yours, not this system's. Decided
2026-11-26. Waits on 1 and 2.

5. **What an agent reads: the whole task, its job foremost.** Models thrive
   on context, and harnesses keep improving at managing it, so it's given
   generously, never kept lean, and nothing here stands in its way.
   **Decided 2026-11-26:** taking a job, an agent's given its working copy,
   made then, when it takes it, not when you pressed Start, as a job can
   wait a while and should never begin stale; and the whole task model: the
   task, its name and summary; every request, the job's marked as its, each
   one's words found in the copy; every proposal, in every file, its title,
   state, rationale, what you asked of it, your notes on its words, and why
   a decided one was decided; the frames, yours marked; what the file did
   since a stale round was written; **what's changed since the task last
   looked,** for each file in it, the edits since the version its last job
   was taken on, as a diff, each where it came from when that's known, you
   in No task, another task applied, read from outside, marked as the
   file's, as the editor marks the file's in teal, so a name renamed
   elsewhere in a file isn't news to it; and the next step. Beyond the
   task's files, the project as it's changed the agent finds out for itself,
   by git or as it likes, the manifest saying so. Asks of the documents
   part: keeping, for each open task, the version its last job was taken on
   and the edits since, let go when it takes its next job, or ends. **Built
   2026-11-30:** each edit to a file saying where it came from, `from`,
   you outside any task, the file changed on disk, a task applied, which;
   each task saying what its last job was given, `seen`, the job, when,
   and each file's version, its next job's in its place as it's taken; the
   edits since kept for each open task, however many, where 64 had been;
   the shell working out what's changed, `changedOf__Task`, the edits since
   in runs by where they came from, each the text before and after; and
   the next job's brief saying it, `changed`, each file, since which job,
   a line of who changed it, and each run a diff, as one reads them, two
   lines either side, its offer naming the files and pointing there. What
   the edits since are no longer kept for, it's said changed, no more.
   **The task's own changes too, the same day,** from the user's: the
   task's record of what its last job saw keeping each file as the task had
   it and each proposal's decision; what changed in the task since, your
   edits in it and its proposals decided, one more run, `TASK`, "this
   task", its text then made to stand on the file as it is now, by the
   documents part's merge, and set beside its text now, so what changed
   underneath is never said twice; and what's happened in it since, the
   brief's `happened`, in order: requests asked, questions answered or
   lapsed, proposals landed, each by its stamp, then proposals decided or
   dismissed, set beside what the last job saw. **Decisions timed, the
   same day,** from the user's: a proposal's decision a record of its own,
   open, or accepted, rejected or withdrawn with its stamp, who and when,
   and its dismissal likewise, none or dismissed with its stamp, where they
   were a word and a flag; so what's happened is in the order it happened,
   decisions among the rest, only a proposal decided before the last job
   looked and opened again since, which has no stamp of its own, said by
   what that job saw of it. And the
   same model shown more than one way, as it digests best, redundant on
   purpose: as data, as a digest to read, and each file with its requests
   and proposals marked, every view asked for again whenever it likes.
   **Focused by framing, not fenced:** the manifest and the next step say
   plainly which requests are its job, the rest there to inform it, as you'd
   brief someone; what's truly in scope is hard to say from here, so when it
   reaches further, into other proposals, other requests, or files no
   request names, the checker reports it, never refuses it, and you decide
   it in review, as every change becomes a proposal; perhaps it's for the
   best. The rest of the project it reads as it likes, from disk, as it is;
   a file it means to edit that isn't in its copy is added on asking, as the
   task has it, never refused. For the spike to try too: the copy a whole
   copy of the project as the task has it, something like a worktree, so the
   agent can run its tests and builds, not only the files its job names.
   **The copy a whole copy of the project, decided and built 2026-11-28,**
   under 3, a git worktree per task, so it runs the project's tests and
   tries things as it likes.

6. **A harness's own session: not this system's.** Whether a task's
   jobs go on one conversation or each begins fresh. **Decided
   2026-11-26, out of scope:** sessions are the harness's to manage, its
   compacting of context, and yours to drive, opening, clearing and
   ending one, apart from anything here; the more an agent knows the
   better, its memory of earlier jobs and tasks a gain. All this system
   owes it already holds: each job complete in itself, and an agent
   stopping whenever, losing nothing. Whether one session should take a
   task's next job, to use what it remembers, is 11's.

### how it's carried, and how an agent learns it

Settled together: the protocol's instructions live in what carries it, a
command's `help` and the next step in each answer, so choosing how it's
carried mostly chose how an agent learns it. Decided in part 2026-11-26,
by the principle above. Waits on 2.

7. **How it's carried: a command.** A command over a local endpoint, as
   the prototype's; MCP's tools; plain HTTP; files in a folder an agent
   watches. **Decided 2026-11-26:** an agent runs a command in its own shell,
   and that's all it's given, no MCP; the messages stated apart from how they
   travel, so the command's one carrier among any to come. **Decided
   2026-11-26,** what it talks to: a local endpoint, HTTP on 127.0.0.1, as
   the prototype's, the command a thin interface over it, named `doctor`, as
   the prototype's was, this project being doctor, each subcommand a
   request and its answer printed as JSON, all of the protocol behind the
   endpoint; a wait held open as long as the agent asks, `wait --for
   <seconds>`, as the prototype's took, 50 seconds unless it says, inside any
   harness's command timeout, and far longer, a quarter of an hour or more,
   in a harness that backgrounds a long command and wakes the agent as it
   ends, `agy`, or Claude Code's commands run in the background, so a
   turn's spent only that often, or as a job lands, which answers it at
   once, found by the spike; a wait answered closed when the endpoint
   stops, so none hangs; the endpoint the shell's to host, the playground's
   server for the spike, and able to serve the editor and the board too, as
   the prototype's served its webviews. Where the prototype's command found it
   by what VS Code put in the terminals it opened, so an agent in any other
   couldn't, *leaning:* the endpoint writes its address and a token to a file
   in `.doctor/`, the project's folder, which the command reads, so an agent
   opened in any terminal in the project reaches it; the token saying an
   agent's calling, which 14 builds on. And Claude Code's channels, an MCP
   server pushing into an open session so it's told of a job rather than
   waiting, at most a nicety for one harness later, as they're MCP and a
   preview.

8. **How an agent learns the protocol, and comes to be there.** The
   prototype's prose `next`, written for whoever reads it; an instructions
   file each harness reads, `AGENTS.md`, `CLAUDE.md`; tool descriptions,
   MCP's; a `help`. And how an agent's there to pull, as every agent pulls:
   you opening one and pointing it at the mailbox, once, as the prototype's
   person did, or something launching one in the background when a job's
   waiting, told to take it, do it, and stop. **Decided 2026-11-26:** you
   open it, by the principle above; launching one is a choice per harness,
   never the design's. *Leaning:* the protocol says the next step in
   every answer, as the prototype's did, so no harness needs teaching beyond
   being pointed at it, once.

### a job's lifecycle

What pressing Start makes is a job, named so 2026-11-26, where it had been
called a start, as Start's the button; and this group is its lifecycle,
from the mailbox to done, and what ends it early. Thought first to be
about who owns a job; found 2026-11-26 not to need an owner kept, only
that a job's being worked on, and when it was last heard of. Settled
together. Decided 2026-11-26. Waits on 1 and 2.

9. **A job's states.** With the agent isn't an agent at work: a job can
   wait, no agent pulling, none free, and the editor draws every request
   with the agent as running now, shimmering, which a real agent part makes
   untrue till one has it. **Decided 2026-11-26:** a job is **queued,** in
   the mailbox; **being worked on,** an agent having picked it up from
   there, the only place an agent looks for work; **done,** handed back, the
   checker holding it to its rules; or **cancelled,** stopped, at either
   stage. Being worked on, a job may be **waiting on you,** its agent having
   asked a question it can't go on without, 12, its session alive and its
   context kept, waiting for your answer, which isn't paused, nothing saved
   to be taken up later. No paused: a job can't be continued, which no
   harness offers and nothing here builds, so a job stopped and started
   again is a new one, done from scratch. No owner kept: every call an agent
   makes about its job carries the job's id, so the job knows it's being
   worked on, and when it was last heard of, taking it, asking what it
   changed, checking, asking for a view, adding a file; who did it is
   authorship, 14, kept with what it hands back. A wait isn't blind polling:
   held open, it's answered the moment a job lands in the mailbox, or,
   nothing in time, with nothing yet, and the agent waits again, so it's
   told work's come as it comes. The tasks part keeps a request with the
   agent; the shell keeps the job; and the editor draws a request whose
   job's queued as waiting for an agent, still, not shimmering, a fourth
   status between staged and running, and one whose job's being worked on as
   running. **A job gone quiet,** its agent slow, or gone, a session closed,
   which nothing tells this system: heard of by nothing for a while, five
   minutes, chosen 2026-11-27, its requests stop shimmering and say so,
   muted, "quiet · 14 min", counted in the footer and on the board, for you
   to stop if you think it's gone, never stopped on its own, as an agent
   deep in a run of its tests is quiet too. Its agent coming back to it
   after all carries on, if it hasn't been stopped; if it has, its calls are
   answered that it's stopped, and what it hands back refused, so there's
   never work landed for a job no longer wanted. Tried and let go: putting a
   quiet job back in the mailbox for another agent, its batch kept, too much
   for now, as Stop and Start again do it. **A check-in,** decided
   2026-11-26, as the spike found an agent deep in a long job can't
   otherwise learn it's been stopped: `check <job>`, with a line on what
   it's doing if it likes, "reading the editor's files", answered with the
   job's state, stopped or not, any answer to a question it asked, and
   what's changed in its files since; so it learns it's stopped between
   steps, not at the end, the job's heard of, never quiet while it checks
   in, and its line shown as the job's latest, what an agent's doing; the
   answer to a job taken suggesting it check in between big steps. **A job
   given out is acknowledged,** found by the spike, a job answered to a wait
   whose caller had gone counted taken with no agent on it: **decided
   2026-11-26:** a job a wait answers with is offered, not yet taken, till
   the agent's first check-in, "starting", which the answer asks for first;
   one not acknowledged within a minute queued again, at the front, so a
   job's never lost between the endpoint and an agent that's gone, and a
   wait whose caller's gone is never given one at all. Asking an agent how
   it's going stays where you'd ask it now, its terminal. **Revised
   2026-11-30, state by six rules,** `SHELL.md` says under state, its six
   rules, and their weaknesses: one source for each fact, worked out not
   kept, read by whoever acts on it, a read the whole of what's so, changed
   by what happens never by the clock, in its own layer. So a job queued keeps when it was last
   offered, its `offer`, the offer held a minute from then, worked out as
   it's read, where the adapter kept it apart; a job being worked on keeps
   the waits open on it, `waits`, an agent waiting on your answer, each
   opening and closing hearing of it, never quiet while one's open (**moved
   the same day** to the program's mailbox, `waits_Job`, a connection's
   fact, by the sixth rule, the job keeping only that it was heard of,
   `SHELL.md` says under how the state's held), where
   the program kept them apart and heard of the job each minute to keep it
   from going quiet, its page told them as a list of its own; and a task's
   working copy is there while the task's open, taken away as it stops
   being open, any left by an earlier run swept away as doctor opens, where
   the program kept which it had made. The same of a proposal, built the
   same day: its being dismissed, `isDismissed`, and its round,
   `round`, numbered from one, the file's version it's asked against and
   what it's asked, kept on the proposal, where the shell kept a map of
   each; Run again asking the round's requests again by ids from its
   round, `<proposal>-again-<round>-<n>`, and a job's id one past the
   jobs there are, where the shell kept counters of its own. Whether an
   agent's listening, the same day: a connection's fact, the program's, by
   the sixth rule, never the core's, `mailbox`, the waits open for a job
   and when an agent last called, said to each page in its state and, as
   it changes, in a message of its own, `MAILBOX`, small, so an agent's
   every call never sends a page the whole state; listening worked out
   from it as it's read, a wait open or a call within the minute, each
   page measuring the minute by the program's clock as it does a job's
   quiet, where the program told each page a listening a timer of its own
   turned off. Put in the core first, the same day, and moved out.

10. **Stop, and what comes in while a job's being worked on.** **Decided
    2026-11-26:** Stop cancels a job, queued or being worked on; its agent
    learns it the next time it calls about it, told to drop it and go back
    to the mailbox; what it handed back already stays, in front of you as
    proposals; and its other requests are staged again, yours, to edit,
    remove or start again as a new job. New requests started while a job's
    being worked on are a new job, queued behind it, never added to it, a
    request on a proposal it's revising waiting for the next, as a
    proposal's revised one round at a time. The file changing under a job
    being worked on, by you or another task applied, is told its agent the
    next time it calls, as up-to-date awareness asks, its work landing
    carried across as any round's, stale where it was touched. Removing a
    staged request is built already: Remove among its actions, the tasks
    part's `REMOVE`; one with the agent is stopped first. **A stopped job
    needs no cleaning up,** an agent's asked in the spike what leaving
    nothing half done meant: it works in its copy, 3, and a stopped job's
    copy is let go, nothing reaching a file but what's handed back and
    checked, so stopping's never the agent's to undo.

11. **Many agents, and the order of jobs.** **Decided 2026-11-26:** one
    job at a time within a task, in the order you made them, the next not
    taken till the one before's done or cancelled, as a later one may
    build on what an earlier one changes; at once across tasks, as tasks
    are flat, by as many agents as are waiting; an agent taking the
    oldest queued job of any task, or, pointed at one, `wait --task`,
    only that task's; and told what's queued behind it in its task, to
    know, never to take on, its job its own. Two agents on the same lines,
    of different tasks, their proposals meet as the documents part already
    carries them.

### the agent talking back, and where its work shows

In order: what an agent can say back first, then where that and its work
are drawn. Decided 2026-11-26, the question the one thing new here, two
kinds of it, most else answered already by what's decided above.

12. **The agent talking back.** **Decided 2026-11-26:** two kinds of
    question. **Mid-job, urgent:** an agent needing your word to go on asks
    within its job, keeping what it's built up of it, what it's read, what
    it's half edited in its copy, how it's understood the batch, all lost
    were it to end the job to ask. Asking returns at once, so it goes on
    with what doesn't wait on the answer; your answer comes with whatever
    the endpoint next tells it; and when it can't go further without it, it
    waits for it as it waits on the mailbox, held open, answered in time
    with no answer yet, and waiting again, at little cost to its context.
    Its job's being worked on, waiting on you, 9, the question on its
    request, counted as needing you. Unanswered a long while, nothing times
    out here; but an agent may not last as long, its session closed,
    compacted, timed out, which shows, as it's known whether a wait for
    that job's open, a job no longer waited on and not heard of shown quiet
    as any; and answering one no agent's waiting on any more, you're told,
    and offered to stop it and start it again, the question and your answer
    kept with the request for the new job, its context lost but not your
    answer. **Post-job, curious:** asked as it hands back, nothing waiting:
    a request it couldn't do without your word, staged again with the
    question, for you to answer, **Answer** keeping it staged, **Answer and
    start** sending it straight back, as a form's Add and Start do, a new
    job given the question and your answer; or a question on work it did,
    "I capped it at 30 seconds; should it be an option?", on the proposal
    or request, answered by a request of yours, revising the proposal, or
    left be. An agent may choose post-job over mid-job, handing a request
    back with its question rather than waiting, where the answer can wait,
    or its harness can't. **What a question's on:** one or more of the
    job's requests, sharing one asked of them all, and, if it says, words
    of the file, underlined where they are, as a request's are. **Shown**
    on its request, under your notes, in the agent's voice, apart from
    yours, its status word question; **kept** on the request, every
    question and answer in order, all given to each later job with it, the
    latest shown and the rest folded, as long as the request's kept. **Not
    blocking other work:** within a task a job queued behind a question
    waits, as jobs run in order, and says so, "1 queued behind a question";
    across tasks, other agents take other jobs, while an agent waiting on
    you takes none, its session given to its job. What helps from here: an
    agent waiting is told what's queued meanwhile, to judge whether to hand
    back its question post-job and be free; and you're told, the footer
    counting agents waiting for work apart from agents waiting on you, so
    jobs queued with no agent free say to answer, or open another.
    **Declining** needs nothing new: a request addressed with a note that
    nothing needed changing, the note saying why, I don't think this should
    be done, because; or, needing your word, a question. **Summaries,** as
    the prototype's: the task's and each file's, updated by the agent as it
    hands back, its voice in the header and the cards. **Going further,**
    proposing past what it was asked, is decided under 5, reported and
    never refused. **Not yet, noted as possible: an agent's own requests,**
    "I found two more places", the model allowing them, anyone making
    requests. Not supported for now: an agent should do what it finds,
    beyond its job if it must, reported so, and you answer with a request
    of your own, as a request of its own would let it put off doing what it
    ought to; the one case it might serve, work in the task's scope but
    apart from what's asked, waits till it's needed.
    **Revised 2026-11-29,** drawn on the canvas "The agent talking back",
    https://claude.ai/artifact/CKcWS9kxKiBvyVp3znkLrr: **a question only
    within a job that's live,** one thread with what it's on, the job open
    till it's handed back, so post-job's let go: the spike found both
    harnesses hold a wait as long as they're asked, which is what it was
    for, and the checker already refuses a hand-back leaving a request
    unanswered. Whether the agent's waiting on your answer is its state,
    not a kind of question, shown while its wait for the answer's open; an
    agent gone while it waits leaves its job quiet, its question kept, and
    answering then says no agent's listening, and offers to stop the job
    and start it again, the question and your answer going with the
    request to the next. **What a question's on:** one request, or a
    level, a proposal, the file or the task, as they're the only levels
    there are; never several requests sharing one. **The agent's words on
    each request** as it hands back: a note to every request in the job,
    a proposal's and a nothing's alike, required, the checker refusing a
    hand-back without one; `doctor done` keeping no note of its own, as
    nothing's left to show it. **The command:** `doctor ask <job>
    "<question>"`, on `--request <id>`, `--proposal <id>`, `--file
    <path>` or `--task`, or on the job's one request if it has only one,
    else told to say which, answered at once; your answer in whatever the
    endpoint next tells it of that job, a check, its changes, a verify or
    a preview; and `doctor wait <job>`, held open till you've answered or
    the job's stopped, the question shimmering while it's open. **The
    agent's words on each request built 2026-11-29:** the hand back's file
    saying them under "notes", `{"request": "<id>", "note": "..."}`, one to
    each request a proposal answers, a nothing's why its note; the checker
    refusing a request a proposal answers with no note, a note on one that
    needs nothing, on one no proposal answers, or two to one request;
    `doctor done <job> <file>`, its note gone, done with no file refused,
    told to ask what it changed, which says how to say why nothing needs to
    change; each note kept on its request as the agent's, a turn of its
    `turns`, the tasks part's, after anything said on it before.
    **Questions on a request built the same day:** `doctor ask <job>
    "<question>" [--request <id>]`, on the job's one request or the one it
    says, refused blank, on a request not the job's, or unsaid among
    several; the question a turn of its request's, the agent's, its job
    heard of; your answer, through the editor, a turn after it, yours, told
    the agent once, under "answers", with whatever's next said of the job,
    the adapter keeping which it's told, those of earlier jobs in their
    brief; `doctor wait <job>` held till you've answered, answered
    ANSWERED, nothing yet in time, or stopped, the page told the job's
    awaited while it's held, `ids_Job_Awaited`, beside whether an agent's
    listening. Till the counts are done, a question's counted as running,
    its agent at work on the job. **A level's questions built the same
    day:** `doctor ask <job> "<question>"` on `--proposal <id>`, `--file
    <path>` or `--task <id>`, the task's id, as `--task` already names a
    task for `wait` and `take`; refused on a proposal or a file not the
    task's, a task not the job's, or on more than one thing; each a thread
    of the task's, `threads`, `q-1` on, its level and its turns, a
    question asked again on the same level in the same job a follow-up in
    the same thread, the job keeping which it's asked on, `ids_Thread`;
    your answer told the agent as a request's is, each answer saying what
    it was on, `"on": "request r-1"`, `"file README.md"`, `"proposal
    p-2"` or `"the task"`; the brief giving the task's threads, those of
    earlier jobs too. A thread whose job's over unanswered is unanswered.
    **Revised again the same day, only questions that block:** a question
    is the agent's only while it waits on it, mid-job, its job alive; an
    agent gone while it waits leaves its job quiet, as any, its question
    kept on the request, said quiet, never a question, nor counted as
    needing you, nor answerable, and nothing offered for it, as the
    "answer, told no agent's listening, offered to stop and start again"
    above is dropped: you stop it and start it again as any quiet job, what
    was said kept with the request for the next. Heard of again, it's a
    question again. A wait held on your answer hears of its job each minute
    and as it ends, so an agent waiting on you never goes quiet.
    **Revised 2026-11-30, questions as records, nothing implied or
    private:** what was built above kept state no one could read, the
    answers the agent had been told, held in the program's memory, lost
    as it restarts or as the agent forgets; flipped a question to quiet
    and back by the clock, telling no one; grouped follow-ups into a
    thread by job and level, unsaid; and sent an answer to whichever
    question was latest, so a second asked in a row hid the first. Now
    every question is a record of the task's, `questions`, its id, `q-1`
    on, what it's on, a request, a proposal, a file or the task, its text,
    and its state, **open**, **answered** with your answer, or **lapsed**,
    changed only by what happens: asked, answered, or its job ending
    unanswered, handed back or stopped. `doctor ask` gives back its id;
    a request has one open question at most, asking another on it refused
    till it's answered; every call on a job gives all of its questions as
    they stand, `"questions"`, read as often as the agent likes, nothing
    told once; `doctor wait <job> [<question>]` holds till that question,
    or every open one of the job, isn't open. A quiet agent is said beside
    its open question, "question · agent quiet 14 min", the question still
    open and answerable, as it may come back; a lapsed one is drawn struck
    through, said unanswered. A job's own questions it keeps by id,
    `ids_Question`; a later job's brief gives the task's questions as
    they stand, lapsed ones said so. A level's questions are each an item
    of their own, no follow-ups grouped. What a question's on is always
    said, `--request`, `--proposal`, `--file` or `--task`, never taken
    to be the job's one request when it has one.

13. **Where the agent's work shows.** **Decided 2026-11-26:** beside what's
    drawn already, a request staged, running, shimmering, and addressed, the
    board's columns and the footer's counts: a request whose job's queued,
    waiting for an agent, still, not shimmering; a job gone quiet, marked,
    "quiet · 14 min", counted in the footer and on the board; a question
    waiting, on its request, counted as needing you; and whether any agent's
    listening, the footer counting the waits open, agents waiting for work
    apart from agents waiting on you, "2 agents waiting", and saying none's
    free while jobs are queued, so a Start pressed with no agent open, or
    every one waiting on you, says why nothing's happening: answer, or open
    one. Who's on a job isn't shown, as no owner's kept; what it's doing,
    later, with progress reports. **Built 2026-11-27, the first of it,**
    from the core's jobs, as the host works out what it draws: a request
    whose job's queued drawn waiting, its word "waiting", still, never
    shimmering, a fourth status between staged and running, a proposal under
    revision still revising; the task and the file Waiting, their word shown
    after their name in the header, faded, as nothing's at work to shimmer,
    their mark the spinner's arc, still and fainter, the work about to
    begin; counted apart, "1 waiting", in the header, the switcher, the
    footer and on the board, in the agent's column, whose spinner turns only
    while a task in it's being worked on; Stop, and its count, taking in
    what's waiting too, its title saying with the agent. Whether an agent's
    listening said in the footer whenever there are tasks, chosen so you
    always know, "Agent listening", its dot filled, or "No agent listening",
    a ring: an agent with a wait open, or having called within the minute,
    as agents aren't told apart, 14, and one's between waits for seconds
    while it reads each answer, so no count of them. The playground's
    stand-in an agent, listening or not as each example says, taking each
    job the moment it may, one at a time within a task, so a job started
    behind another of its task's waits its turn there too; a seed's requests
    waiting given a job queued behind its task's running ones, each a job
    being worked on, never done. The examples show it: the JavaScript
    example's agent always listening, Log each retry with one request at
    work and one waiting behind it, taken, and done with, once the one at
    work's stopped; the Markdown example's with no agent listening, its
    tasks Waiting, a revision waiting, and whatever's started there waiting
    too. **A job gone quiet built the same day:** one being worked on heard
    of by nothing for five minutes quiet, worked out by the host from when
    it was last checked in on, by the program's clock, which every state it
    tells a page carries, so a page anywhere measures by it, and looked for
    again the moment it changes as time passes with nothing changing, five
    minutes on and each whole minute after, the host's own timer set for the
    soonest, **revised 2026-11-29** from looking every 15 seconds; its
    requests said quiet, their minutes after them, "quiet · 14 min", muted,
    still, the minutes counting on; the task and the file Quiet, said after
    their name, their mark the arc, still, in grey; counted apart, "1
    quiet", in the figures, the switcher, the footer and on the board, the
    agent's work said running, quiet, then waiting, what's at work before
    what's yet to begin; Stop taking it in; a check-in bringing it back to
    running at once; never stopped on its own. The Markdown example's Tidy
    the retry loop shows it, its agent quiet for 14 minutes, its other
    requests waiting behind it, a seed's request quiet a job being worked on
    last heard of that long ago. **Questions, decided 2026-11-29:** a
    question waiting counted as needing you, in the figures, the header's,
    the switcher's and the footer's, and on the board, its task in Needs
    you; agents waiting on you counted apart from agents waiting for work,
    "Agent listening · 1 waiting on you", so no agent listening can't hide
    one stuck on your answer; a job queued behind a question in its task
    said so on its requests, "waiting · behind a question". How it's all
    drawn, in `EDITOR-COMPONENT.md`, under **the agent's words, and its
    questions**. **Built the same day:** the host counting each task's
    questions, its requests' and its levels', `count_Questions`, its task
    your turn while nothing else of it's at work; its part "2 questions",
    needing you, after its conflicts and before what's to decide, so the
    switcher, the footer and the board count it as needing you, the board
    in Needs you; the file's figure and the task's, "1 question · 1
    staged", its requests' alone, as Stop all stops only requests, the
    file your turn on one; a request queued behind one "waiting · behind a
    question", `isBehind_Question`; and the footer "Agent listening · 1
    waiting on you", each task's `count_Awaited`, its jobs whose agents
    wait on your answer. The JavaScript example's Name the retry options
    asks you something, its stand-in waiting on your answer, a seed's
    request asking given a job being worked on, so Log each retry stays
    the agent at work.

### identity, what's kept, and faking it

Last, each leaning partly elsewhere, and smaller for all that's settled
before them. Decided 2026-11-26.

14. **Identity and trust.** **Decided 2026-11-26:** **content over
    author:** nothing shows which agent, harness, model or session did
    the work, so whoever reads it judges the work, not who did it, and
    nothing here depends on knowing, a job's id carrying all its calls
    need. **A token,** as a localhost endpoint can be reached by any page
    in a browser, which a token kept in a file of the project, read by no
    page, shuts out: one an agent's calls need, written to `.doctor/`,
    another for the editor and the board once they call it, kept
    out of git. Local first, never assumed: the editor, the agent and its
    working copy may be remote from each other one day, so the endpoint's
    plain HTTP with tokens from the start, and its address never more
    than where to find it. **What an agent may do:** an agent does what
    it does; nothing's enforced beyond the protocol's own rules, the
    checker's among them, and the command, a face over the endpoint, the
    endpoint the protocol, says how it's meant to be used, its `help` and
    the next step in every answer, applying, deciding and collecting left
    yours, as nothing in it offers them.

15. **What's kept, and where: who holds what.** Where each thing lives, and
    which is the truth of it. **Decided 2026-11-26:** **the project's
    folder,** `.doctor/`, which `TASKS.md` keeps tasks and documents in, the
    truth of everything that's a task's: its requests and where they stand,
    the questions asked of them and your answers, its proposals and rounds,
    its heads, its frames, and, the documents part's, the version its last
    job was taken on; **the agent server,** ephemeral, the agent part's own:
    the waits open, the offers made, the address and its tokens, and the
    working copies; **the core,** ephemeral too, the shell's: the mailbox
    and its jobs, queued, being worked on, waiting on you, when each was
    last heard of, moved there 2026-11-27, as the parts were found to be in
    layers and a person's UI shows them too; **the editor's host,** its
    setup, the modules for language, reading and framing, and the view's own
    state; and **the agent,** its session, the harness's. The agent server
    holds nothing of a task's, naming requests and proposals by their ids,
    the task's file holding them, so a restart of it loses only its jobs and
    copies: starting, it finds requests the task says are with the agent
    with no job, and stages them again, saying why, for you to start again,
    their batches gone. **Later, noted as wanted: jobs surviving a
    restart,** queued jobs and their batches written to the project's
    folder, so a restart loses none, and, if it can be had, one being worked
    on picked up again. **Done 2026-11-30,** with the rest of the core's
    state, `SHELL.md` says under how the state's held: a job queued or
    being worked on read back as it was, its working copy kept, its agent's
    next call answered as if doctor had never stopped, its waits gone with
    the connections that held them.

16. **Faking it, and testing it.** The playground's host fakes the agent
    now, inside itself, a round landing a moment later as its proposal's
    own changes, nothing of a real agent's way through it tried.
    **Decided 2026-11-26:** the fake an agent like any other, a client of
    the protocol, a small script taking a job from the mailbox, writing
    its changes into its copy, grouping them through the checker, asking
    and answering as a test needs, and handing back, the playground's
    host no longer faking rounds itself; so the playground and the tests
    run the real agent part, the mailbox, jobs, copies, the diff, the
    checker, questions, with no model in it, every time the tests run.
    Real harnesses, Claude Code, `agy` and Codex, tried by hand in the
    spike, against the same protocol. **Revised 2026-11-27,** the jobs
    the core's: the fake takes each job from the core and hands it back,
    as an agent's adapter does, with no server, the protocol tested by
    the endpoint's own tests; the rest as decided, once copies and the
    checker are built. **Piloted 2026-12-01,** from the user's: yes start
    with a, the first real model through the built loop since the spike:
    Claude, in the session the user drives, as the agent, by the `doctor`
    command from its own shell, never `claude -p`, and as the person,
    through doctor's page in a headless Chromium, `scripts/drivePage.ts`;
    a retry demo, a request on the whole task, a question asked and
    answered, three proposals handed back, two accepted, one revised and
    its revision accepted, the task applied, the project's files exactly
    as reviewed; then again, briefly, checking the checklist. Its steps
    kept as `.claude/skills/pilot/SKILL.md`, `/pilot`, to run again;
    its weakness that Claude knows doctor's insides, so it acts only on
    what `doctor` prints. Found: frames said to be in "your copy's
    lines", checked, as meant, in the lines as the copy was given, so a
    frame of the copy as it stands, after a line put in above, is refused;
    reworded text drawn as a scatter of word swaps, hard to review; a
    request on the whole task reported as leaving a file "in no request of
    this job"; and the card head's ellipsis lying over Cancel, unconfirmed,
    the first-click hazard at its most costly, every fold's ellipsis, 16 of
    16 in the JavaScript example, landing on an action as it opens. **The
    first three fixed the same day,** from the user's: we definetly need to
    adderss 2, 3, and i guess 4 as welll: frames said to be in the lines as
    given, the lines the changes are said to be on; a phrase reworded one
    change, the pilot's rewrapped comment 10 changes where it was 20; a
    request on the whole task reaching every file of the project; the
    ellipsis over Cancel left for the user to decide: actions opening
    beside the ellipsis tried the same day and taken back, the first-click
    hazard allowed for now, as `EDITOR-COMPONENT.md` says.

## open

Walked through 2026-11-26, all sixteen, and the spike run three times, its
findings under the first principle: both harnesses keep to the loop; a
wait's held as long as the agent asks, `wait --for`; a job's offered till a
first check-in takes it, and checked in on between steps, which finds a
stop. Begun 2026-11-26, `source/agent/`, its model first, jobs and their
states, the mailbox's order, as `TASKS.md` says under who holds what; then,
2026-11-27, the endpoint and the command, built with the shell's core,
`SHELL.md`, as they need a real project and a real host beside them, not
the playground, a job handed back in words for now; the jobs moved into the
core the same day, the shell's, the parts found to be in layers, the agent
part left the agent's adapter; next, working copies and the checker, then
the editor drawing it, questions, and frames kept with the task; the spike
thrown away, its work the endpoint's now, kept in git at `1c729e6`. Details
still open inside what's decided: how a revision's compared, 3; where a
working copy lives, a folder per job or a whole worktree-like copy, 3 and
5; the file's kinds' defaults, frames kept with the task, joining and
splitting them by hand and yours marked yours built, 4; a session left waiting
for hours, to watch in use. Later, noted as wanted or possible: an agent's own
requests, 12; jobs surviving a restart, 15; Claude Code's channels, 7; moves
asked about, never hinted, 4; and a file edited as something other than how
it's stored, under the documents part in `TASKS.md`.