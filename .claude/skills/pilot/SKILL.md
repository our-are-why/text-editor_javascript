---
name: pilot
description: Pilot doctor end to end with Claude as the agent - a demo project, doctor's page driven as the person, and doctor's agent loop worked by hand from this session - to find what the stand-in agent's tests can't. Use when asked to pilot doctor, try it with a real agent, or check the whole loop before calling something done.
---

# Pilot doctor, Claude as the agent

You play both parts: the **person**, through doctor's page in a headless
Chromium, `scripts/drivePage.ts`; and the **agent**, through the `doctor`
command, from your own shell, as an agent in VS Code's terminal would. Run
from this session, never by launching `claude -p`, `agy -p` or an SDK: doctor
builds only on a person's own interactive session (`notes/AGENT.md`, "a
principle: what a person's own session does"). You know doctor's insides, so
act **only on what `doctor` prints**: where its words leave you unsure, that's
a finding, not something to look up.

Keep a scratch folder for the run, `$P` below, and note each finding as it
happens: what you did, what doctor said, what you expected.

## 1. Before

- [ ] Nothing of doctor running: `pgrep -fa 'doctor.ts (open|wait)'` prints
      nothing.
- [ ] `bun run demo retry`, in the background. Its output gives the demo's
      folder, `$D`, and two addresses: use the one *inside the container*,
      `http://127.0.0.1:<port>/?token=…`, `$A`.
- [ ] The person's driver works: `bun scripts/drivePage.ts $P $A LOOK`. Each
      step shoots the page into `$P/<STEP>.png`: look at the shots, they're
      what the person sees. The browser profile in `$P/profile` keeps the
      editor's file and task between steps; a fresh one opens on no task.

The shell's folder resets after each command outside the project: begin
every agent command with `cd $D &&`, and write the command out, `bun
<this repo>/source/program/doctor.ts …`, as doctor prints it: zsh doesn't
split a variable holding it into words.

## 2. The request

- [ ] As the person, draft a task and start it, from the switcher:
      `drivePage.ts $P $A DRAFT START "<request>"`. Pick a request that
      touches two files and leaves one real choice open, so a question's
      worth asking, as "Cap the backoff's delay with a maxDelayMs option, 5
      seconds unless it's given, and say so where the README lists the
      options" did: does the cap include the random extra?
- [ ] `LOOK`: the footer says the task's waiting, no agent listening.

## 3. The job

- [ ] As the agent: `doctor help`, as doctor's own start-up line tells an
      agent to, then `doctor wait`. Read the brief and `next` cold.
- [ ] Take it at once, `doctor check <job> "starting"`: it's offered for a
      minute. Work only in the copy it gives you.
- [ ] A real choice open? `doctor ask <job> "<question>" --request <id>`.
      As the person: `SWITCH <task>`, `CARD` (the question under its
      request, the task Your turn), `ANSWER <request> "<answer>"`. As the
      agent, `doctor check <job> "<note>"`: the answer's under
      `"questions"`.
- [ ] Do the work in the copy, and try it (Bun runs JavaScript; there's no
      node).
- [ ] `doctor changes <job>`. Write the proposals file **outside the copy**,
      in `$P`. Frames are in the lines **as you were given them**, the lines
      `changes` says its changes are on, not your copy as it stands, as
      `changes` itself now says. A line you put in is anchored at a line
      beside it, the one `changes` says it's on, so its frame holds that
      line. Changes are by lines, each a run of lines changed between lines
      kept: say a rewrite `{"change": n, "as": "rewritten"}`, and where
      doctor's blocks aren't what you did, a new function's body matched
      to a line you took out, read your own `"units"`, as `changes` says;
      where one stretch holds two ideas, each a proposal, read it in
      `"steps"`, what stands alone first.
- [ ] `doctor verify <job> $P/<file>` till it's clean; read its reports too.
      Every request of the job is answered by a proposal, with a note to it,
      or said under `"nothing"`, a revision's own request included; `done`
      refuses otherwise, and the job stays the agent's.
- [ ] `doctor preview <job> $P/<file>`: read it as the reviewer will. A
      change is drawn as you read it, an edited one its words marked inside
      it, a rewritten one whole each side; one that still reads wrong after
      that is a finding.
- [ ] `doctor done <job> $P/<file>`, then `doctor wait --for 900` **in the
      background**, as an agent waits between jobs.

## 4. The review

- [ ] As the person, `PROPOSALS` in each file (`OPEN <path>` between), and
      `SHOW "<title>"` for each frame: look at the shots.
- [ ] `DECIDE Accept "<title>"` on some; `REVISE START "<title>" "<what
      should change>"` on one, so a revision round's tried.
- [ ] As the agent, as soon as the background wait comes back with the
      revision job: take it, change the copy, and hand back with
      `"revises": "<proposal id>"` in place of a title, as `changes` says.
      Its brief's `"changed"` and `"happened"` tell you what moved since.
- [ ] As the person, the revision's shown with its new why; accept it.
- [ ] `CARD`: everything decided, the agent's note on its request.
- [ ] `END APPLY`, offered only once nothing of the task is with the
      agent. In `$D`: `git diff` is exactly what was accepted;
      `git status` shows only `.doctor/`, its own `.gitignore` keeping the
      rest out; the agent's copy, under `~/.cache/doctor/`, gone.

## 5. After

- [ ] Stop the background wait and the demo's doctor; `pgrep` again:
      nothing left.
- [ ] Each finding confirmed in the code before it's reported: the words an
      agent read, the line in `source/` that says them, and what the notes
      meant.
- [ ] Tell the user the findings, most costly first, each with what it
      would take to fix; add the run to `notes/AGENT.md` under 16, faking it
      and testing it; and journal it.

## Findings so far

The first pilot, 2026-12-01, the whole loop, a question and a revision
round included, applied as reviewed. The first three fixed the same day;
check they stay fixed, and whether the fourth still holds:

1. **Frames' lines, fixed.** `changes`, `verify` and `preview` say frames are "in
   your copy's lines"; they're checked in the lines as the copy was given,
   as `notes/AGENT.md` means, so an agent framing the copy it sees, after a
   line it put in above, is refused, told a change is on lines no frame
   holds. `source/agent/protocol/Protocol_Agent.ts`,
   `source/core/shell/Copy_Shell.ts`.
2. **Reworded text drawn as word swaps, fixed:** a stretch kept between
   two replacements on one line, no longer than either, taken into them. A rewrapped comment showed as
   eight swaps, "and" becoming "doubling", "half" becoming "maxDelayMs,";
   a reworded phrase as seven, around a shared "the". Hard to review.
3. **"retry.js is in no request of this job", fixed:** for a request on the whole
   task, which covers every file: noise an agent may stop on.
4. **The card head's "…" lies over Cancel, open, allowed for now:**
   recorded as the artifact "Ellipsis over Cancel", every fold's ellipsis,
   16 of 16 in the JavaScript example, landing on an action. Its actions
   open back from the line's end, Cancel last, so the pointer on the
   ellipsis is on Cancel, unseen, and Cancel ends the task with no
   confirming: the first-click hazard at its most costly. Actions opening
   beside the ellipsis were tried the same day and taken back, the user
   not liking them; `notes/EDITOR-COMPONENT.md` keeps it open for them to
   decide. Don't report it again as new.
