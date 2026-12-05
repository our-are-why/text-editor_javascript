# the shell

The shell, the last of the parts behind the task UI, begun early as the
agent part needs it: the program that opens a project, puts the parts
together, keeps the project's `.doctor/`, serves the editor, and answers
agents. Begun 2026-11-26, when the agent part's endpoint was found to need
a real project and a real host beside it, not the playground, whose host
fakes everything inside a page. A draft of what it is and what's to
decide, before its core's built, as `TASKS.md` and `AGENT.md` were.

It starts from `TASKS.md`'s **who holds what**, and from `AGENT.md`'s
**what's kept, and where**, which says what's the shell's: the project's
folder, the truth of everything a task's, and the agent server. **Doctor's
core is UI-agnostic,** decided 2026-11-27: the shell puts the parts
together in their own terms and knows nothing of any view, editor, board or
page; what each editor shows, its file and its mode, across reloads too,
and how the editor's and the board's asks become the core's commands, are
the UI's, the host part's, `source/host/`, each page keeping its own.

**In layers,** decided the same day: the core, the tasks part, the
documents part and the shell, what everyone works on, knowing nothing of
who, nor how they reach it; each kind of actor its adapter over the core
and its transport, a person's the host part, over the page's socket, an
agent's the agent part, over the agent's endpoint, the `doctor` command
its face; and the program putting them together, the core, both transports
and the project's folder, no part of the core. Whether a server's the
core's is told by reaching doctor another way, an MCP server, an agent
doctor runs itself, the playground's stand-in: what stays the same is the
core. So the jobs themselves are the core's, what a Start set going and
where it stands whoever does it, a person's UI showing it too, moved into
the shell the same day, one with its rounds; the agent part keeps how an
agent's answered, an offer and its lapse, a wait, the answers and their
next steps, and the brief it's given. The folders follow the layers since,
the same day: `source/core/`, `source/ui/` and `source/agent/`, each
holding its parts, and `source/program/`; the notes before then name the
parts' old folders, `source/tasks/` for `source/core/tasks/`,
`source/agent/` for `source/agent/protocol/`, and so on; `vscode/`, beside
`source/`, a deployment target, the program composed with what VS Code
needs.

## what's settled already

- **a project's a folder,** its files the documents, and **`.doctor/`** at
  its root, where the system keeps what it keeps, `TASKS.md`'s **where
  it's kept**: one file per task, the documents' copies by hash, each
  document's current version; and, from `AGENT.md`, the endpoint's address
  and tokens, and the working copies, wherever they turn out to live.
- **the parts it holds:** the tasks part, the documents part and the agent
  part, each its class holding its model, the shell the one place they're
  put together; never in a view, which keeps its own state and draws what
  the parts' state gives it.
- **agents reach it** by the `doctor` command, a thin face over a local HTTP
  endpoint the shell serves, as `AGENT.md` decided, its address and an
  agent's token in `.doctor/`.
- **the playground stays** a gallery of the editor and the board, its hosts
  faking what's behind them; end to end is a sample project.

## samples, and demos

`samples/<name>/` holds small real projects, the first `samples/retry/`, the
module and README the playground's examples draw. `bun run demo <name>`
copies one to a folder of its own in the system's temporary folder, outside
this repository, so an agent opened there works in a project of its own,
not inside doctor's, its rules and its git; makes it a git repository with
one commit; and opens doctor on it, `doctor open`, its page's address
printed, and, run in code-server's terminal, the address through its
proxy, as `VSCODE_PROXY_URI` gives it. A demo's thrown away as the
folder's cleared, and made again whenever wanted, as the
prototype's `samples/` were copied into a `playground/` to play in.

## VS Code

Noted 2026-11-26: a thin adapter, later, so doctor's used in VS Code, the
web's included, as code-server serves it, on the sample projects and
elsewhere: doing only what VS Code needs, never altering the core, a hook
in it only if one can't be avoided. The prototype found, in its
`notes/experiments/vscode-extension.md`, that under code-server the
extension host runs on the server, in Node, so it can start a process and
open a socket, and that a webview reaches a server's port through
code-server's proxy, `asExternalUri`, a fetch and a WebSocket both. So the
adapter: starting `doctor open` on the workspace's folder, or finding one
running by `.doctor/`; showing the shell's page in a webview, loaded
through the proxy, the page and its socket as in a browser's tab; and a
command or two, Open in doctor on a file; agents in VS Code's terminal
finding the endpoint by `.doctor/` as in any other. What it asks of the
shell from the start, none of it the adapter's alone: **the page served
under a path's prefix,** a proxy's `/proxy/4004/`, its assets and its
socket reached by relative addresses; **its token given it,** in its
address, never assumed of its origin; **the shell started on a folder and a
free port,** saying where it is in `.doctor/`; **its colours a host's,**
the editor's `--view-*` variables, VS Code's theme mapped onto them; and,
the one hook likely, **a file opened from outside,** which the page's own
picker needs anyway.

**Built 2026-11-27,** asked for as the demo's to be driven from VS Code
too: `vscode/`, a host beside the playground, run in VS Code's Node
extension host, code-server's, altering nothing of the core, its tabs
each a page of its own. **doctor's VS Code's editor for a doctor
project's files,** a custom editor, `doctor.file`, the default in a
folder with `.doctor/`, by `workbench.editorAssociations`, and
**breadcrumbs off** there, `breadcrumbs.enabled`, both set for the
workspace, a single folder's `.vscode/settings.json`, as VS Code takes
the association at no narrower scope, neither set if the workspace has
it already; so VS Code opens doctor itself, from the Explorer, Quick
Open, wherever, a file open already only brought forward, and doctor's
header the one bar under a tab. Each tab its file's, as many open as you
like, doctor's page framed in it through `asExternalUri`, code-server's
proxy, as in a browser's tab, each its own editor, `file:` and its path,
the page remembering its file and mode under it, so it comes back after
a reload as it was; a file doctor doesn't list, binary, ignored or its
own, reopened in VS Code's text editor, as the program's `GET
/page/files`, behind the page's token, lists them; a file picked in
doctor's editor opened in its tab, the page asking its host, as being
framed tells it to, `frame=answers` since, where it had been
`host=vscode`, the page naming no host. Found the way there the same
day: one tab for the whole project, which read as a project's, not a
file's; the custom editor, which read as doctor nested in VS Code's file
view, VS Code's breadcrumbs over doctor's header; VS Code's status bar
tried for the task and the counts, the editor's header and footer left
out by the component map, a setting choosing, and dropped as awful,
doctor's chrome its own, and no setting for it; then tabs of doctor's
own, webview panels, a file opened in VS Code's text editor moved over
to one, which flickered, and opened a tab and closed it again even for a
file open already, as VS Code opens its own editor before any extension
hears of it; so the custom editor again, breadcrumbs off. **doctor: Open
This File,** from the palette, the Explorer's and a file's tab's menus,
**Open in Text Editor,** the way back to VS Code's for a file, **Open,**
and **Stop.** doctor found on a folder by `.doctor/endpoint.json`, if it
answers, or started, `doctor open --json`, apart from the window, so a
reload loses nothing, and, **built 2026-11-29,** its one line read for
how it went the moment it knows: open, or held by one already open,
either with its endpoint, or refused, in doctor's own words, in place of
polling for the endpoint for 15 seconds and guessing why it stopped.
None of it in a folder you've not trusted, a new one's Restricted Mode,
which turned the adapter off till it said it works there in part, files
opening in VS Code's text editor, its commands saying to trust it first.
Agents in VS Code's terminals find doctor by `.doctor/`, as in any. `bun
run vscode` builds it, `scripts/buildExtension.ts`, the program's path
baked in, packs a `.vsix` into `build/`, and installs it into the
code-server running here, as the prototype's scripts did. **Built
2026-12-01: a file's language, in VS Code's theme's inks,** as VS Code
colours its own editor: the panel's address telling the page it answers
it, `frame=answers`, the page asks it, over the messages the panel
relays both ways, its theme, its file's language and each grammar as
one's needed, `_Asked_Frame_`, the page's, and the adapter answers,
`_Told_Frame_`, from the extensions installed, VS Code's own among them,
`vscode/Languages_VsCode.ts`: the file's language as VS Code knows it,
`openTextDocument`'s `languageId`, made the scope name of the grammar
contributed for it; a grammar's file by its scope name; and the theme VS
Code's set to, `workbench.colorTheme`, or the one it prefers for the
window's light or dark where it follows the system's, found as VS Code
finds it, by its settings id, an id VS Code has renamed taken as its new
one, `Default Dark Modern` as `Dark Modern`, and one none installed has
VS Code's own of the kind it's drawing, light or dark, as VS Code falls
back to it, the default of the setting naming the theme it prefers for
that kind, read as VS Code reads it, JSON with comments, its includes
followed, token colours a `.tmTheme`'s where it names one, and your
`editor.tokenColorCustomizations` after its own rules, as VS Code
applies them, each shorthand, `comments` and the rest, the scopes VS
Code makes it, and `textMateRules`, those for every theme, then those
for it, a `[Theme]` key naming it by its settings id, a `*` at either
end standing for the rest; told again as the theme changes, or the
customizations do, the editor made again in it. Not yet: the setting
changed, while VS Code runs, to a theme none installed, which VS Code
doesn't fall back from, drawing the one it drew till it reloads, which
no extension can ask it: a page opened then is drawn in the default. The
engine one of the page's files, the program's to serve. The adapter's
messages from the page, once its own two, the page's protocol, imported
from its index. **Built the same day: the page in VS Code's theme's
colours,** doctor's palette's seven points VS Code's theme colours,
`doctor.proposals` and the rest, each described, its defaults the
palette's own, light and dark, high contrast taking the same, written
into the manifest from the palette's stylesheet as the extension's
built, `vscode/Palette_VsCode.ts`, the extension reading them back from
its own manifest as it runs, the stylesheet never in it; so a theme, or
`workbench.colorCustomizations`, colours doctor as it colours VS Code;
and the page's scheme, `SCHEME`, asked of the panel and answered by it,
never the extension, as VS Code gives its colours to the panel alone, a
webview's `--vscode-*` variables, and its theme's kind on its body: its
neutrals, the editor's ground, ink, numbers, caret, selections and the
selected words' ink, `editor.selectionForeground`, high contrast's black
words on its white selection, which the editor draws by the browser's
highlight of them, menus, inputs and grey buttons, and its fonts, the
keyboard's ring left doctor's own ink, a neutral never taking the place
of a colour that says something, as VS Code's button ink had taken an
action's, and the palette's seven, each a `--view-*` variable, with its
colour scheme and the contrast the page asks of its views, in CSS's own
words, light or dark and more contrast or none, the panel working them
out from its theme's kind, `SCHEMEMAP__KIND_WEBVIEW`, so the page knows
nothing of VS Code's kinds, the page setting them, and its own colours
taking their shade by the scheme, not the system's, those set before and
left out now taken away; told again as VS Code changes them, the panel
watching its own document. Checked in the code-server running here, the
extension installed, a demo opened in it, its file drawn in Dark Modern,
in Light Modern with `doctor.proposals` customised, and in Default High
Contrast, which found the palette's text unread in the bundled
extension, a stylesheet imported both as itself and as text, and high
contrast's selection washing its words out, both fixed, the selection
then by doctor's own, and since by VS Code's own, its words in its ink.
Since, high contrast drawn doctor's way, VS Code's high contrast themes
telling the page to ask its views for more contrast, and a page nothing
frames asking as the system asks, `contrastedBy__System`. Not yet: the
board in a tab of its own, each file's tab showing it under its editor
for now. **Built 2026-12-01: the `doctor` command on the terminals'
path:** the extension writing a script named `doctor` where it keeps its
own files, Bun running doctor's program with every word it's given, and
putting its folder first on the path of VS Code's terminals, every one,
as VS Code puts `code` there, by its `environmentVariableCollection`,
`vscode/Command_VsCode.ts`; and starting doctor's program with that
path, so it finds `doctor` there and names it so in what it tells an
agent, `doctor wait` where it had said `bun` and the program's path.
Not on Windows, which runs no shell script, nor is it a goal; where the
script can't be written, said so, doctor working on without it. Checked
in the code-server running here: doctor opened on a demo by its command,
a terminal opened, `command -v doctor` finding the script, and `doctor
wait` answering `` Nothing yet. Run `doctor wait --for 1` again. ``

## what's to decide

1. **What runs, and where.** **Decided 2026-11-26,** as leaned, VS Code's
   adapter asking no more of it than starting it on a folder and a free port,
   and finding it by `.doctor/`: one Bun program, `doctor`, run in a project's
   folder, `doctor open`, holding the three parts, serving the editor's page
   and the agent endpoint on 127.0.0.1, and writing `.doctor/`'s address and
   tokens as it starts; the same command, given `wait`, `take`, `check`,
   `done`, an agent's face over the endpoint. **One to a project, built
   2026-11-29:** `.doctor/lock`, made only if there's none, holding the
   program's process and the port it listens on while it holds it; a second
   `doctor open` told it's held, by which process, and where the open one's
   page is, waiting for one still opening on that port, told the moment it's
   open, or by the connection closing as it dies that it's died, then taking
   the project over, no time guessed, **revised the same day** from watching
   `.doctor/` and checking once a second that it's alive; then exiting with
   3; a lock whose process is gone, or is alive but listens for no claim, as
   when its id's been given to another, taken over, removed only while it's
   still the one judged dead; the lock kept out of git, and removed as doctor
   stops.
2. **How the page talks to it.** **Decided 2026-11-26,** as leaned, the
   socket's address relative and the page's token given it in its own, so a
   tab and a webview behind code-server's proxy are alike: a WebSocket the
   page opens when it loads, with the page's own token. **Revised
   2026-11-27,** the core knowing nothing of views: up it, the core's
   commands, in the parts' terms, made by the page's host from what the
   editor and the board ask, and a file to open; down it, the core's
   state, the tasks and the documents open, with the project's files and
   how many of that page's edits are in, each page working out what it
   shows. The editor and the board unchanged: what's built against a
   host's API is given one, `source/host/`, in the page. **An echo, built
   2026-11-29:** the page asking the program to echo, ECHO, answered,
   ECHOED, once everything it's sent before is sent and any file the page
   asked for before is open, so, the socket keeping its order, once it's
   heard the answer it's heard every message before it; the page's
   `settled`, on `window` for its browser tests, an echo between its
   editor settling and its transitions ending, so a test waits on what's
   on its way however slow the link, not a guess at how long it takes.
3. **Where the host's work lives.** **Decided 2026-11-26,** as leaned, and
   the first thing built: one implementation, run by the program and by the
   playground's host alike, its browser tests testing it still. The
   playground's host, `playground/host.ts`, does a host's real work,
   carrying every open task's head across an edit, a round landing on
   what's moved since, applying a task, settling a conflict, starting at
   any scope, beside what it fakes, the agent above all. That real work's
   moved into the shell part, plain functions over the parts, no Bun, no
   DOM, so the shell's program runs it and the playground's host does too,
   in the page, with its fake agent, nothing written twice. **Revised
   2026-11-27,** as the core must know nothing of any view: the shell part
   keeps only the core's work, in the parts' terms; what's the UI's, the
   editor's and the board's asks made into commands, what they draw, each
   editor's file and mode, moved into the host part, `source/host/`, which
   the page and the playground's host both run, nothing written twice
   still.
4. **What's kept across a restart.** `.doctor/`'s tasks and copies,
   `TASKS.md` says; but when, and in what form. *Leaning:* not in the core;
   it starts from the folder's files and nothing else, and keeping follows
   once the core's working, so the core's never shaped round a format
   chosen early. Jobs surviving a restart are `AGENT.md`'s later want.
   **Decided 2026-11-30,** once the core's state was one value: kept
   whole, under how the state's held, its fifth step.
5. **Files changed from outside.** An editor of another kind, git, a
   formatter: the documents part reads a file changed outside and makes the
   difference edits. *Leaning:* the shell watching the project's files and
   reading what changes; not in the core.
6. **Several editors, and pages.** One page, one editor, to begin with;
   `TASKS.md`'s several editors after. **Settled 2026-11-27,** as VS Code's
   tabs asked, first by the shell holding each editor's file and mode, till
   the core was found to have to know nothing of views: the core holds no
   editor; each page keeps its own, through the host part, remembered
   across a reload by the page itself, under its editor's id, a tab's its
   file's, a browser's `page`; so several tabs, or pages, ask nothing of
   the core, each told its state; applying a task applies its head on every
   file. Not yet: the board's switch moving every editor, as `TASKS.md` has
   it, each page's moving its own; the board counting a task's editors,
   each page counting its own; one file in two pages, each taking the
   other's text as it changes, its undo history lost; and a job's round
   written on the one file it was started from.
7. **Which files.** **Decided 2026-11-26,** as leaned, and built with the
   core's second step: a project's files the documents part opens as
   they're asked for, the editor's picker listing the folder's text files,
   git's own and those it doesn't ignore, never `.doctor/`'s, nor one with
   a NUL in its first 8,000 bytes; listed once, as doctor's opened.

## the core, in order

What's built first, each a step that works on its own:

1. the shell part's plain work, moved from the playground's host, the
   playground's host running it, its tests as they are. **Built
   2026-11-26:** `_Shell_`, holding the tasks and documents parts and the
   editor's session, its mode, the words each request was sent on, what's
   only the editor's of each task's proposals, and each round's base,
   **moved 2026-11-30** onto the proposal, the tasks part's, as each fact
   now lives on what it's about, `AGENT.md` says under 9;
   taking each edit, `edited`, and what the editor and the board ask,
   `asked` and `askedBoard`, by maps of their kinds; telling its observers
   what the editor and the board should now show, each round it starts,
   what it set going written on which version, and each stop, what it put
   back; and taking a round's work back, `landed`, carried across every
   edit since, a round stopped first landing nothing. What it tells the
   editor and the board, and the actions it offers on a proposal, in
   `Projection_Shell.ts`. The playground's host left with its seed, its
   stand-in for the agent, answering a round with the changes it was
   given, its log and the board's showing. It reads the editor's and the
   board's types through their indexes, so its `tsconfig.json` has the
   DOM's types, as the board's has, though it uses nothing of the DOM;
   and a round's what the agent part's job becomes, at step 3. **Split
   2026-11-27,** the core UI-agnostic: the shell part the core's
   coordinator alone, taking commands in the parts' terms by a map of them,
   `HANDLERMAP__SHELL`, a file opened, an edit, a request, a draft, Start
   and Stop, a decision, a proposal dismissed, accepting, settling, ending,
   running again, the tasks part's own passed through, and telling its
   observers its state and each round it starts and each stop, never what a
   view shows, its `tsconfig.json` without the DOM; the editor's and the
   board's asks, what they draw and the actions offered on a proposal moved
   into the host part, `source/host/`, `_Host_`, one editor's and its
   board's, with the editor's file and mode, keeping the editor's model
   after its own edit, updating it only when what it shows has changed;
   the words a request's made on kept in the task, a quoted aim holding its
   selection, the selection the documents part's, as a place in a file is
   no view's; the playground's host running the core and a host in the
   page;
2. `doctor open`: the program, the parts, `.doctor/`, the page served, its
   socket, an editor on a sample's file, editing it, switching tasks.
   **Built 2026-11-26:** `source/program/`, Bun's, `doctor open [folder]
   [--file <path>] [--port <port>]`, `bun run doctor`, on 127.0.0.1 and a
   free port unless one's given, the file shown first the one asked for,
   else the README, else the first; the shell holding the tasks part,
   empty, and the documents part, each file opened as the editor asks for
   it, the shell asking its host to read it, as it reads nothing itself;
   the page built by Bun as doctor opens and served by relative addresses,
   at its root or under a proxy's prefix, alike; its socket shut to a
   caller without the page's token, given the page in its own address;
   `.doctor/endpoint.json`, the address, the page's token and the pid,
   with a `.gitignore` keeping it out of git, taken away when doctor's
   stopped; and what moves a file, an edit in manual or a task applied,
   written to it at once, through a file in `.doctor/` renamed over it.
   `source/page/`, the DOM's: the editor and the board, made from what
   the shell first shows, every edit and ask sent up, what's shown drawn,
   the editor keeping its own model, and its undo history, while the
   shell's yet to have every edit it sent, or when what's shown is the
   same; the board shown and hidden by the page; one page at a time,
   another taking over, and a reload coming back as it was left, the shell
   holding it. The messages between them in the shell part,
   `Message_Shell.ts`, an edit saying which file it was made in, so one
   crossing a file's opening is dropped. Tested by a demo opened in
   Chromium. **Built 2026-12-01: a file's language,** in VS Code, as the
   adapter's says; a page nothing frames still plain text, as bundling
   grammars into the program would carry thirteen megabytes of language
   data in doctor itself. Not yet: the shell's changes to
   the text while the page's own edits are on their way, which the page
   leaves till they've arrived. **Fixed 2026-12-02, found by the
   program's own fuzz,** `FUZZING.md`'s third layer: once they've arrived,
   the page takes them. The state that acknowledged the page's own edit
   had kept the editor's model whatever the shell held, so an agent's
   round landing while a keystroke was on its way never reached that page,
   each next keystroke's acknowledgement keeping it out again, and two
   pages typing in one word at once were left each holding its own; now a
   page keeps its own model only while it's ahead or the shell holds the
   very same, as these notes said, the shell holding a lone page's edits
   just as it made them. **Built 2026-12-01: a file's line
   endings,** where every file doctor kept had been written with `\n` the
   moment anything changed, a file nobody had touched among them: each
   document keeping the ending its file uses most, `\r\n`, `\n` or `\r`, the
   first met of those used as often, the documents part's
   `fileOf__Text`, read with it and written back with it, `textOf__File`,
   the copies an agent's given too; a file written only where it doesn't
   already say what its document holds, `isSame__File`, so one whose
   lines end more than one way is left as it is till it's edited, then
   written with the ending it uses most, as VS Code does; a line split only
   where it ends, the other characters Unicode names separators, a form
   feed or a line separator, kept in it as VS Code keeps them, where they'd
   been written back as `\n` too. The frame ranges a host gives, once kept
   by nothing, the task's frames since 2026-11-28, given the editor on
   every update;
3. the agent endpoint and the `doctor` command, Start queuing a job an
   agent in the demo takes. **Built 2026-11-27:** each round the shell
   starts queued as a job, `j-` and the round's number, carrying what it
   was started at; Stop cancelling every job it touches, the shell
   stopping whole rounds, each one's other requests staged again, as
   `AGENT.md` decided under 10; a task ended, its jobs cancelled. The
   protocol in the agent part, `Protocol_Agent.ts`, plain data: what each
   call answers and its next step, a check-in's and a hand back's by maps
   of the job's state; the endpoint in the program, at `/agent/`, the
   agent's token in `.doctor/endpoint.json` beside the page's: a wait
   held as long as it's asked, 50 seconds unless it says, up to an hour,
   answered the moment a job it may take is queued, never given one once
   its caller's gone, and answered closed as doctor stops, doctor done
   stopping once every answer's out, not after a guess, a page's socket closed
   saying doctor stopped; an offer let go after a minute untaken, the moment
   it lapses, each wait's sleep ending at the soonest lapse and looking again
   whenever an offer's made, not at a timer set past it, queued again
   in its place; a job offered with its brief, `briefOf__Job`, the shell's:
   its task, its requests, the rest of the task's requests and its proposals
   to inform it, and the task's files. `doctor wait|take|check|done`, the same
   command as `doctor open`, finding the endpoint by `.doctor/` up from where
   it's run; its answers saying the command as it can be run there, `doctor`
   on the path, else `bun` and its file. Handed back, a job's requests
   addressed with the agent's note, nothing changed, as a job's asked to
   answer in words and change no file till working copies come, doctor
   writing its own text over a file changed under it. Tested by the
   command run in a demo against doctor held in the test. Not yet: the
   note drawn in the editor, the host's API carrying none; and the editor
   telling a job gone quiet, step 5's of `AGENT.md`'s order, a job queued
   told from one being worked on since, under its 13. **The jobs moved
   into the core 2026-11-27,** as
   the parts were found to be in layers: the shell's rounds its jobs, in
   `Jobs_Shell.ts`, queued, being worked on, with when taken, last heard
   of and the latest note, done or cancelled, one at a time within a task
   in the order they were made, at once across tasks, moved by a map,
   `HANDLERMAP__JOBS`, and in the core's state, so a person's UI can show
   them; an agent taking a job, checking in and handing back the core's
   commands, `TAKE`, `CHECK_IN` and `HAND_BACK`, the hand back what lands
   a job's work; a task no longer open its jobs cancelled by the core. The
   agent part left the agent's adapter, `_Agent_`, holding only the offers
   it's made, an offer lapsing a minute on, its job keeping its place, and
   answering each call by maps of where its job stands, the core's state,
   or offered; the brief, `Brief_Agent.ts`, moved from the shell's to it,
   as it's what an agent reads; the program's glue between rounds and jobs
   gone; the playground's stand-in taking each job from the core and
   handing it back, as an agent does, with no server;
4. working copies, the diff and the checker, an agent's work landing as
   proposals. **Begun 2026-11-28,** the first slice built, in `AGENT.md`
   under 3 and 4: working copies, a git worktree per task in the user's
   cache, made as a job's taken, the program's, `Copy_Program.ts`; the
   core's pipeline, `Copy_Shell.ts`, numbering an agent's changes,
   checking how it groups them and mapping them onto the file; the agent's
   adapter answering `changes`, `verify` and `done`; proposals, new and
   revised, landed for review; nesting as the editor draws it, files made
   or deleted, moves, frames and the preview, the same day, and git only,
   doctor opening only a git repository's root with a commit; frames by
   hand and yours marked yours, and renames, 2026-11-28; files kept in step
   with the disk, and edits stated against what their editor saw,
   2026-11-29. Deferred: the text between two ideas, under 4 in `AGENT.md`;
5. tests spinning up a demo, as the browser tests open the playground now.

## state, its six rules, and their weaknesses

**Decided 2026-11-30,** from the user's: no implied changes, private state
or fragile flows. First put as each fact on the record it's about; looked
over the same day, what had gone wrong was never where a fact lived but
how it was kept: a fact that could be worked out kept and kept in step, a
state turned by the clock, a second copy, what the other side's been told
tracked. So, **revised the same day,** six rules, the record a fact's
about only where it goes when nothing else says:

1. **one source for each fact,** never a second copy kept in step with it;
   a copy kept on purpose, as history, said to be;
2. **worked out, not kept,** whatever can be, a status, a count, a job
   quiet, an agent listening, each by one function;
3. **read by whoever acts on it,** no fact two parts share kept by one;
4. **a read says the whole of what's so,** never what's new since the
   last, nothing kept of what the other side's been told;
5. **changed by what happens, never by the clock:** a stamp kept, what
   time makes of it worked out as it's read;
6. **in its own layer:** the tasks' facts the core's; a connection's or a
   session's the program's or the page's, said to whoever acts on them.

That isn't spreading the state out: every record is still the
core's, in one program, changed by one writer, the shell, one command at
a time, each run to its end before the next; pages and agents send
commands and read what the shell sends them, holding none of their own.
So what spread-out state suffers, stores disagreeing, failing apart,
needing to agree, doesn't arise. What does, and where it stands:

1. **rules across records:** a question lapses as its job ends, a
   proposal's round begins as a job on it's queued. With each fact in one
   place, these are reactions, one record's change changing another.
   Listed in one place, the shell's `REACTIONS__SHELL`, each named, run
   after every command from what it changed, so nothing that ends a job,
   or queues one, can miss them, and what reacts to what is read in one
   list, never found in a handler;
2. **copies beside references:** a job keeps the requests it was asked as
   they were, a round the requests it was asked, on purpose, as history;
   a question says what it's on by id. A copy can look current; a
   reference can outlive what it names, a staged request removed, a
   decided proposal's open requests let go. Every reader looks a record
   up and takes its absence as so; which fields are history isn't marked
   yet;
3. **one fact worked out in several places:** a request's status, a job
   quiet, the counts, whether an agent's listening, each worked out by
   one function, `statusHostOf__Request`, `isListening__Mailbox`,
   `standingOf__Job`, used wherever it's needed, never worked out again
   inline, so no two places can disagree;
4. **facts of the clock:** quiet, listening, an offer held, each from a
   stamp kept on its record and the time it's read; every state the
   program sends carries its clock, each page measuring by it, and the
   host's timer set for the next moment one turns;
5. **many writers:** pages, agents and the disk all write. Nothing
   interleaves, one command at a time; edits are stated against the
   version they were made on and carried across others; a race between a
   person and an agent settled by the rules, the first answer to a
   question landing, an agent's question on a job stopped refused. **A
   command declined by the core is said to the page that sent it,**
   `DECLINED`, with why, as an agent's always is; till 2026-11-30 a
   page's was dropped, the page redrawing with no word of it, a stale
   view or a lost race never said. The page's host says it at the
   editor's footer's start, "Not done: …", till it's dismissed or the next
   command's sent, the editor's `notice`, `NONE` or `SAID`, drawn by
   its component map. **Revised the same day, each command's handler
   saying what came of it,** `DONE`, `DECLINED` with why, or `KEPT`
   elsewhere, its rule and its reason in one place, where a map of checks
   run before it had stated half the handlers' rules a second time, free
   to drift from them; a change to the tasks tried by making it, nothing
   changed its reason. **A command's done whole or not at all:** `handle`
   keeps what the shell holds as it was, the tasks, the documents, the
   jobs, the renames and where each page's edits stand, each replaced as
   it changes, never changed in place, and puts it all back on
   `DECLINED`, so what a command did before it found it couldn't, as
   dismissing a proposal dismissed already freshens and restates first, is
   undone; the program said only what's done. The page told what came of
   its command, `RESULT`, when it's not simply done. **Every command a
   page sends, the same day:** a
   request's words edited, removed or dismissed, tried on the tasks part's
   rules, the reason by the request's state, `REASONSMAP__COMMAND_REQUEST`;
   a proposal dismissed, tried the same way; resolved tasks deleted, none
   resolved its reason; an accept with nothing waiting, a settle with no
   conflict left, a Run again on a proposal not there, a frame on a task
   ended or a file gone, an edit to a file gone. A page sends through
   `TASKS` only what it asks of a task's requests and the board's
   delete, never the agent's or the shell's own, as it could before. What
   asks for what's so already isn't declined, a request's words edited to
   what they are, a file opened that's open. The disk's commands, a file
   opened, read, moved or deleted, are the program's own, nobody to tell;
   an agent's are checked by the protocol, which answers it. **Revised the
   same day:** an agent's said what came of them too, each tried on the
   jobs part's own rules, nothing it would change its reason, said by
   where the job stands, `REASONMAP__STATE_JOB`, and what was asked,
   `REASONMAP__KIND_JOB`: `job j-1 has been handed back, so it can't be
   handed back`; a take on a job that waits, which of its task's jobs it
   waits behind or while; where a job that changed nothing had been said
   done. The protocol checking first still, and answering the agent with
   the shell's reasons if it declines anyway, never with taken.

   **What you type is never dropped, the same day.** Typing in a task's
   view makes your changes, the file held; what you type there that
   reaches the shell after the task's ended, applied or discarded on
   another page, or on yours a moment before, had been dropped with no
   word, the page showing it a moment, then not. It's kept in a task of
   its own, made from the one that ended, its `from` `KEPT` and that
   task's id, every task's `from` saying where it came from, `ASKED` or
   `KEPT`; what was typed after, before the page knew, goes to the same
   task, found by its `from`; your changes as you last had them, carried
   onto the file as it is now, a conflict where the file changed under
   them, as where a task was applied; never applied, never dropped; the
   page that typed it told, `KEPT`, following it there and saying so. A
   task gone, ended and deleted too, can't tell your changes from the
   agent's, so what's typed in it's declined, with why. And once doctor
   stops, the page takes nothing more, its editor and board inert, saying
   nothing typed or pressed there can be kept. Two windows typing your
   changes in one task at once, each page sending all of your changes as
   it had them, the shell keeping the last, lost what one typed as the
   other's was on its way, **till the same day**, your changes merged as
   the file's text is, under how the state's held;
6. **the whole state sent each change:** every change sends each page all
   of it; an agent's call, since listening went back to the program, only
   the mailbox, small; fine on one machine at this size, sending only what
   changed the way past it;
7. **nothing kept across a restart,** till 2026-11-30: tasks, jobs and
   questions lived in the program; now the core's state, one value, is
   written out as it changes and read back as doctor opens, as under how
   the state's held, its fifth step.

### how the state's held

**Decided 2026-11-30,** looked over with the user, who asked for the
state's whole design sound, robust and proven, whatever it took to
change: the six rules said where facts live, not how the core holds and
changes them, and the how had gone wrong in five ways, the state spread
over five holders, the tasks', the documents' and three of the shell's,
put back by hand when a command's declined, a sixth forgotten the day one's
added; what a command sets going told mid-command, the documents' holder
telling the program to write the disk, a job's start, stop or landing told
before the command's known to stand; the clock read in a dozen places, so
the same command on the same state could come out differently, and
nothing replayed; the agent's side keeping a copy of the state pushed to
it, the program working out what changed from that copy; and the waits on
a job, a connection's fact, on the job. The answer, a proven one: a
functional core in an imperative shell, the one state a value, each command
working out the next and what came of it, kept only if it stands, what it
sets going told after, everyone reading the one state.

In five steps, each proven by the suite before the next:

1. **one state, the clock read once, what's set going told after.** The
   shell holds one value, `_Model_Shell_`, its tasks, documents, jobs,
   renames and where each page's edits stand, each part replaced as it
   changes, never changed in place; the tasks' and the documents' holders
   gone, the shell taking each part's own step,
   `modelAfter__Command_Tasks` and `modelAfter__Command_Documents`. A
   command's done whole or not at all by keeping the value it started from
   and putting it back on `DECLINED`, one reference, nothing to forget.
   The clock's given the shell, read once as each command comes, its time,
   `at`, what every stamp's made from, so the same commands at the same
   time come out the same. What a command sets going, a job started,
   stopped or landed, its `_Effect_Shell_`, told after it's kept, its
   state first, never for one declined; the program writes the disk from
   the state it's told, not mid-command. **Done 2026-11-30.**
2. **no copies:** the agent's side reads the shell's state as it acts,
   given how, `stateOf`, keeping none of its own, where a copy was pushed
   to it on every change; and it answers from what came of what it sent,
   an offer or a call the core declines refused with why, never said
   taken. A change's consequences worked out by the shell from the state
   before it and after, a task ended its own effect, `ENDED`, told once,
   as it ends, where the program worked out which ended from the agent's
   copy, taking away their working copies; whoever listens to the shell
   told its state, `changed`, then each effect as it is, `effected`,
   in place of a way of hearing each kind. **Done 2026-11-30.**
3. **a connection's facts the program's:** the waits open on a job go
   back to the program, in the mailbox, `waits_Job`, a job's id for each
   wait open on it, said to each page as it changes; whether a job's quiet
   worked out from it and the job's `heard`, the host's projections given
   it beside the jobs. The core keeps only that the agent was heard of on
   the job as a wait opens and as it closes, one command, `HEAR`, where
   `OPEN_WAIT` and `CLOSE_WAIT` counted the waits on the job, so a job
   kept across a restart would have said waits were open that no
   connection held. **Done 2026-11-30.**
4. **your changes merged as the file's text is.** An edit in a task's
   view brings your changes as the page had them before it and after,
   `proposed_Before` and `proposed`; the shell takes only yours from
   it, every other source, the agent's proposals, kept as it has them,
   and merges yours by the documents part's `mergedOf__Changes`: the
   text your changes made as the page had them, as the shell has them,
   and as the page now has them, merged as `mergedOf__Texts` merges the
   disk's, by the same steps rebased, and made back into changes,
   `changesOf__Texts`; nothing else having changed them, the page's own
   taken just as it made them. Each source carried from its own version,
   where the page's version was given the whole head. So a change of yours
   that lands as the agent hands back a proposal on the same file no
   longer puts the page's whole list in place of the head's, the
   proposal's changes with it, and two pages typing in one task at once
   keep both. Merged, your changes come back as what the text says
   changed, so a move made at that same moment comes back as text taken
   out and put in. **Done 2026-11-30.**
5. **kept across a restart:** the core's state written to
   `.doctor/state.json` after every change that's kept, all of it but where
   pages' edits stand, a connection's, `_Saved_Shell_`, in a format
   numbered so another's is never misread, written whole, a file beside
   it renamed over it, behind the program's other writes, one write at a
   time for however many changes; read back as doctor opens, only whole,
   its format and its parts there, `modelOf__Saved_Shell`, one it can't
   read set aside, `state.json.unread-…`, doctor starting afresh and
   saying so. Each file it kept brought back in line with the disk the
   way one changed outside doctor always is, the text doctor last wrote
   its base, so a file edited by hand while doctor was off is read in once
   it's quiet, your changes and the agent's carried across the edit, and a
   file deleted is said deleted; the working copy of a task still open
   kept as doctor opens, others taken away; the state kept out of git
   beside the lock. **Done 2026-11-30.** **Checked whole, the same day,**
   from the user's: why not deeply? First its parts' shape alone was
   checked, its contents trusted as doctor wrote them; but a doctor that
   changed what it keeps would read an older file and fail mid-session
   where a field it now has was missing. Now every record's checked, every
   field of each, by a part of its own, `core/check/`: a check gives back
   the typed value it made from what it checked, or every issue at its
   place, `saved.model_Tasks.tasks[2].requests[0].status.kind isn't one of
   STAGED, WITH_AGENT, ADDRESSED`; a record's checks typed so the compiler
   wants one for each of its fields and none for a field it hasn't, a
   field it doesn't know an issue; a union's an entry for each kind, as a
   component map is; so the checks can't drift from the types, the build
   failing first. Each part checks its own records, `Check_Documents.ts`,
   `Check_Tasks.ts`, the shell's jobs in `Saved_Shell.ts`; and what a
   type can't say is checked too: a line with no break in it, by the rule
   `parseTexts_Line` makes lines by; a mark inside its text; a range
   that doesn't end before it starts; a stamp's time one a clock could
   tell; no two tasks, jobs or files of one id or path; each job's task
   there; an open task's changes on a file doctor keeps, inside it where
   stated against it as it is; a job's given changes inside the text
   given. Its format checked first, alone, so another's is said so. And
   doctor never writes a state that would fail the check it'd be read back
   by, keeping the one it last wrote and saying why.

## facts made outside the core

Audited 2026-12-05, from the user's, after the host's reading had been
found reshaping the core's: "can we identify and note other places in the
codebase where we are introducing indirection similiar to how host was
contorting / modifying / spinning core output... and as a part of that work
that should maybe be in the core that isnt". The rule the audit holds them
to, in `.claude/rules/typescript-style.md`: the host hands the UI the
core's state as the core states it, never interpreted on the way; an
adapter, the host, the board, the protocol or the program, makes nothing
the core's facts are made of. A first pass, by reading each adapter's
derivations, not exhaustive. Ranked by the harm of each staying as it is:

1. **A task's commands, decided by the board, disagreeing with the core.**
   `actionsOf__Task_Open`, `source/ui/board/Projection_Board.ts`, offers
   Apply only when nothing's undecided, staged, running, quiet or waiting;
   the core's `APPLY` refuses only while a request's with the agent or a
   conflict stands. One rule in two places, already apart. The core to
   state each task's commands open to it, and why each that isn't, the
   board and the card drawing them.
2. **Where each job and request stands, made in the host and again in the
   protocol.** `stateHostOf__Task`, `standingHostOf__Request`,
   `standingWithAgentOf__Job` and `MS_QUIET__JOB`, five minutes,
   `source/ui/host/Projection_Host.ts`, make a task working, your turn,
   quiet or waiting, and a request's standing; `standingOf__Job` and
   `MS_LAPSE__OFFER`, a minute, `source/agent/protocol/Protocol_Agent.ts`,
   make an offer lapse. The layer rule gives the shell "the jobs a Start
   sets going, where each stands, whoever does it"; two clocks and two
   rules for one job's standing. The core to state each job's standing and
   when it next changes, as it states its state.
3. **A task's problems placed on the text the editor draws, by the
   editor.** `piecesOf__Problems`, `source/ui/editor/Projection_TextEditor.ts`,
   walks the pieces of the text applying the task to map each problem onto
   the document and the changes drawn; the squiggle bug fixed in 6110564
   lived there. The core to state each problem's place in each text it's
   drawn in, by the text's id and a range, the editor only drawing it.
4. **Whether an agent's file can be placed, decided by the program.** The
   copy's building, `isTraced` and the unplaceables' reasons,
   `source/program/Program.ts`, decide from versions and presence that a
   file changed in a copy can't be placed and say why; placing changes is
   the core's, `spanOf__Change`. The program to read the disk and say
   what it found, the core to decide.
5. **Accepting under problems, the core's rule copied in the host.**
   `isAcceptable` in `taskHostOf__Task`, `Projection_Host.ts`, repeats
   `REASON_PROBLEMS`'s rule, `source/core/shell/Shell.ts`, from the core's
   own facts, `paths_Fixing`; the smaller of these, the facts the core's,
   the rule twice. The core to state per proposal whether it can be
   accepted, and why not.
6. **Words compared, and spacing paired, in the editor.** A change the
   core says is compared is still compared by the editor,
   `RUNSMAP__READING_CHANGE` and `MODULE_READING_TEXT`, explicitly now,
   but a reading the UI makes; `spacedOf__Box` decides which spacing is a
   box of its own, a reading's decision. The core to box a compared change
   too, `comparisonOf__Texts` being its own, the editor never deciding
   what's boxed.
7. **A change's words followed by comparing characters.** `kept`,
   `keptOf__Texts` and `runsBetween__Flat`, `source/core/documents/`, is
   the core's, but a proposal stated on another's words follows them by a
   character comparison, not by the one diff; with the threads work, kept
   from the reading.
8. **A revision's lines, stated loosely, in the core.** Not an adapter's:
   `linesIn__Copy`, `source/core/shell/Preview_Shell.ts`, labels each change
   of a revision inside its proposal's words with the line the old change
   starts on, line 44 for one on 48, as the demo showed the agent.

The user, after: "we need to view the board as editor ui subcomponent... and
not so much of it being its own unique view... at least for now... and those
are all good canidates for refactoring/simplfying/removing-indirection/removing-
unnecessary-syncronization". So the board's findings are read as the
editor's UI's, drawing what the core states as the editor does, and every
finding here is a candidate, when to take each up the user's to say.

Which are semantic-units', checked against `development`: 3 and 5, the
problems' places and the rule about accepting under them, came with the
rule this branch made, that a file a task changes must parse; 8, the loose
lines, is older code that shows now that a revision's cut by construct.
The rest, 1, 2, 4, 6 and 7, are older than the branch.

Done already: the host's `Reading_Host.ts`, which found a change's reading
by its text, paired parts and fell back to words, gone, each change's boxes
the core's; the program's second reading of each proposal, `readProposals`
and `readingOf__Proposal`, gone, the core reading only what's unread.

## open

Under **what's to decide**, 1 to 3 decided 2026-11-26; 4 to 7 left as they
lean, none of them in the core, each walked through as it's come to.
