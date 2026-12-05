import {
  parseTexts_Line,
  versionOf__Text,
  type _Change_
} from "../source/core/documents/index.ts"
import {
  _Shell_,
  savedOf__Model_Shell,
  modelOf__Saved_Shell,
  type _Model_Shell_,
  type _Message_Shell_,
  type _STATE_Message_Shell_,
  type _Result_Shell_
} from "../source/core/shell/index.ts"
import {
  _Pages_Program_,
  type _Socket_Page_
} from "../source/program/index.ts"
import {
  _Agent_,
  type _Kind_Call_
} from "../source/agent/protocol/index.ts"
import {
  changesOf__Copy,
  type _File_Copy_,
  type _Mailbox_Shell_
} from "../source/core/shell/index.ts"
import { _Host_ } from "../source/ui/host/index.ts"
import type { _Update_Host_ } from "../source/ui/editor/index.ts"
import { heard__Message_Shell } from "../source/ui/page/Page.ts"
import { _Editor_Simulated_ } from "./simulated.ts"
import { onFile } from "./threads.ts"

export {
  _World_Simulated_,
  type _Api__World_Simulated_,
  _Page_Simulated_,
  type _Api__Page_Simulated_,
  pagedOf__State,
  type _Api___pagedOf__State_,
  type _Paged_State_,
  type _Change_Agent_,
  changeOf__Agent,
  type _Api___changeOf__Agent_,
  type _How_Said_,
  type _How_Disk_,
  type _Call_Agent_,
  type _Copy_Agent_Simulated_
}

// doctor's program behind its pages, as one world run deterministically: the
// core, a shell over a file, another kept beside it and a third on disk read
// in once a page opens it, and the program's own side of its pages' sockets,
// _Pages_Program_, as the program runs it; pages on the file, in the task,
// each a host and an editor without a page wired as a page wires them, hearing
// what's sent it by the page's own heard__Message_Shell; each socket two
// queues, what's sent the program and what's sent the page, each delivered in
// order, one at a time, whenever the world's told to; and an agent, taking a
// job that's waiting and handing back a round of proposals against the file as
// it is, or saying what else an agent says: a question, that it's still at it,
// that it found nothing to do, a note; and the file changed on disk as the
// program finds it, its text changed and read in, renamed or deleted. And an
// agent working as `doctor`'s endpoint answers it, _Agent_'s: waiting for a
// job and offered one, calling on it to take it or check in, to preview,
// verify or hand back what it changed in its copy, or to ask; its calls kept
// in the mailbox, as the program keeps them, so a page says whether an agent's
// listening; and a clock moved on as much as it's told, so an offer lapses and
// an agent falls quiet. And its faults: a page's socket dropped, what was on
// its way either way lost, the page reloaded, as a page whose socket closes is
// reloaded; and the program restarted from what it saved, read back as the
// program reads it, every page reloaded. A clock that moves only when the
// world's told to

interface _Api__World_Simulated_ {
  text: string
  count_Pages: number
}

class _World_Simulated_ {
  path: string
  texts_Disk: Map<string, string>
  at: number
  shell: _Shell_
  pages_Program: _Pages_Program_
  pages: Array<_Page_Simulated_>
  count_Proposals: number
  count_Said: number
  agent: _Agent_
  mailbox: _Mailbox_Shell_
  ids_Offered: Array<string>

  constructor({
    text,
    count_Pages
  }: _Api__World_Simulated_) {
    this.path = "world.txt"
    this.texts_Disk = new Map([
      [
        "later.txt",
        "read in later\n"
      ]
    ])
    this.at = 1_000_000
    this.pages = []
    this.count_Proposals = 0
    this.count_Said = 0
    this.agent = new _Agent_({
      modelOf: () => this.shell.model_Shell,
      observers: [
        {
          sent: (command_Shell) => this.shell.handle(command_Shell)
        }
      ]
    })
    this.mailbox = {
      waits: 0,
      called: 0,
      waits_Job: []
    }
    this.ids_Offered = []
    this.shell = this.shellOf({
      model_Shell: {
        model_Tasks: {
          tasks: []
        },
        model_Documents: {
          documents: []
        },
        jobs: [],
        renames: [],
        bases_Edit: new Map(),
        problems_Task: new Map()
      }
    })
    this.pages_Program = this.pagesOf()
    this.shell.handle({
      kind: "OPEN_DOCUMENT",
      ending: "LF",
      path: this.path,
      text: {
        lines: parseTexts_Line(text),
        marks: []
      },
      isPresent: true
    })
    this.shell.handle({
      kind: "OPEN_DOCUMENT",
      ending: "LF",
      path: "other.txt",
      text: {
        lines: parseTexts_Line("another file\nits second line\n"),
        marks: []
      },
      isPresent: true
    })
    this.shell.handle({
      kind: "DRAFT",
      request: {
        id: "r-world",
        notes: "Change it.",
        aim: {
          kind: "DOCUMENT",
          path: this.path,
          words: {
            kind: "ALL"
          }
        }
      },
      isStarting: true,
      path: this.path
    })
    for (const index of Array.from(
      {
        length: count_Pages
      },
      (_page, index_Each) => index_Each
    )) this.pages.push(this.pageOf(index))
  }

  // the core over a model, telling the program's pages each state it
  // changes to
  shellOf({
    model_Shell
  }: _Api___shellOf__World_): _Shell_ {
    return new _Shell_({
      model_Shell,
      clock: () => this.at,
      observers: [
        {
          changed: (state_Shell) => this.pages_Program.told(state_Shell),
          effected: () => {}
        }
      ]
    })
  }

  // the program's side of its pages' sockets, over the core
  pagesOf(): _Pages_Program_ {
    return new _Pages_Program_({
      shell: this.shell,
      said: () => ({
        files: this.files(),
        mailbox: this.mailbox,
        path_First: this.path,
        at: this.at
      }),
      opened: (path) => {
        const text_Disk = this.texts_Disk.get(path)
        if (text_Disk !== undefined && !this.shell.isKept(path)) {
          this.shell.handle({
            kind: "OPEN_DOCUMENT",
            ending: "LF",
            path,
            text: {
              lines: parseTexts_Line(text_Disk),
              marks: []
            },
            isPresent: true
          })
        }
        return null
      },
      failed: (error) => {
        throw error
      }
    })
  }

  // the project's files, as the program lists them: those doctor keeps that
  // are there, and those on disk it hasn't read in
  files(): Array<string> {
    return [
      ...this.shell.model_Shell.model_Documents.documents.filter((document) => document.isPresent).map((document) => document.path),
      ...[...this.texts_Disk.keys()].filter((path) => !this.shell.isKept(path))
    ]
  }

  // a page opened on the file, in the task, connected, made from the first
  // state it's sent, as a page's made
  pageOf(
    index: number
  ): _Page_Simulated_ {
    return new _Page_Simulated_({
      index,
      path: this.path,
      pages_Program: this.pages_Program
    })
  }

  // a page's next message delivered to the program, as its socket carries it
  deliveredOut(
    page: _Page_Simulated_
  ): void {
    const data = page.outbox.shift()
    if (data === undefined) return
    this.pages_Program.heard({
      socket: page.socket,
      data
    })
  }

  // a page's next message from the program delivered, as the page hears it
  deliveredIn(
    page: _Page_Simulated_
  ): void {
    const data = page.inbox.shift()
    if (data === undefined) return
    const message_Shell: _Message_Shell_ = JSON.parse(data)
    if (message_Shell.kind === "RESULT") page.results.push(message_Shell.result_Shell)
    heard__Message_Shell({
      host: page.host,
      resolves_Echo: page.resolves_Echo,
      message_Shell
    })
  }

  // a page's socket dropped, what was on its way either way lost, and the
  // page reloaded, opened again on the file
  reloaded(
    page: _Page_Simulated_
  ): void {
    this.pages_Program.disconnected(page.socket)
    this.pages[page.index] = this.pageOf(page.index)
  }

  // the program stopped and started again from what it saved, as it reads
  // it back; every page's socket closed, every page reloaded. What it saved,
  // saved again once read back, is what it saved before, but for the order
  // of an object's keys, as the reading back makes some its own way
  restarted(): void {
    const text_Saved = JSON.stringify(savedOf__Model_Shell({
      model_Shell: this.shell.model_Shell
    }))
    const checked = modelOf__Saved_Shell({
      saved: JSON.parse(text_Saved)
    })
    if (checked.kind === "INVALID") throw new Error(`what the program saved fails its reading back: ${checked.issues.slice(
      0,
      3
    ).join("; ")}`)
    const text_Again = JSON.stringify(savedOf__Model_Shell({
      model_Shell: checked.value
    }))
    if (textCanonical(JSON.parse(text_Again)) !== textCanonical(JSON.parse(text_Saved))) throw new Error(`what the program saved, read back and saved again, isn't what it saved: ${JSON.stringify(text_Again.slice(
      0,
      400
    ))} for ${JSON.stringify(text_Saved.slice(
      0,
      400
    ))}`)
    this.pages_Program.stopped({
      code: 1001,
      reason: "doctor stopped"
    })
    this.shell = this.shellOf({
      model_Shell: checked.value
    })
    this.pages_Program = this.pagesOf()
    this.pages = this.pages.map((page) => this.pageOf(page.index))
  }

  // the agent's next move: a job waiting taken, or one taken handed back,
  // its round the changes given, against its job's file as it is
  moved(
    changes_Agent: Array<_Change_Agent_>
  ): void {
    const job = this.shell.state().jobs.find((job_Each) => job_Each.state.kind === "QUEUED" || job_Each.state.kind === "BEING_WORKED_ON")
    if (job === undefined) return
    if (job.state.kind === "QUEUED") {
      this.shell.handle({
        kind: "TAKE",
        id_Job: job.id,
        note: "taken"
      })
      return
    }
    const path_Job = this.shell.isKept(job.path) ? job.path : this.path
    const document = this.shell.documentOf(path_Job)
    this.shell.handle({
      kind: "HAND_BACK",
      id_Job: job.id,
      landing: {
        proposals: changes_Agent.map((change_Agent) => {
          this.count_Proposals += 1
          return {
            id: `${job.id}.${this.count_Proposals}`,
            path: path_Job,
            effect: {
              kind: "CHANGE" as const
            },
            title: `Change ${this.count_Proposals}`,
            rationale: "",
            version: document.version,
            changes: onFile([
              changeOf__Agent({
                lines: document.text.lines.map((line) => `${line}`),
                change_Agent
              })
            ]),
            ids_Request: job.requests.map((request) => request.id)
          }
        }),
        nothings: [],
        notes: [],
        frames: []
      }
    })
  }

  // the agent saying something on the job it's working on, if it's working
  // on one: a question, on the task or on its first request; that it's still
  // at it; that it found nothing to do for its requests; a note on each
  said(
    how: _How_Said_
  ): void {
    const job = this.shell.state().jobs.find((job_Each) => job_Each.state.kind === "BEING_WORKED_ON")
    if (job === undefined) return
    this.count_Said = this.count_Said + 1
    const id_Request = job.requests[0]?.id ?? ""
    const landingOf = (isNothing: boolean) => ({
      proposals: [],
      nothings: isNothing
        ? job.requests.map((request) => ({
          id_Request: request.id,
          note: "Nothing to do here."
        }))
        : [],
      notes: isNothing
        ? []
        : job.requests.map((request) => ({
          id_Request: request.id,
          note: "Noted."
        })),
      frames: []
    })
    const saidOfHow: Record<_How_Said_, () => void> = {
      QUESTION: () => {
        this.shell.handle({
          kind: "ASK",
          id_Job: job.id,
          id_Question: `q-${this.count_Said}`,
          on: this.count_Said % 2 === 0 || id_Request === ""
            ? {
              kind: "TASK"
            }
            : {
              kind: "REQUEST",
              id_Request
            },
          text: "Which way should it go?"
        })
      },
      CHECK_IN: () => {
        this.shell.handle({
          kind: "CHECK_IN",
          id_Job: job.id,
          note: "Still at it."
        })
      },
      NOTHING: () => {
        this.shell.handle({
          kind: "HAND_BACK",
          id_Job: job.id,
          landing: landingOf(true)
        })
      },
      NOTE: () => {
        this.shell.handle({
          kind: "HAND_BACK",
          id_Job: job.id,
          landing: landingOf(false)
        })
      }
    }
    saidOfHow[how]()
  }

  // the file changed on disk, as the program finds it: a line put in and the
  // text read in, as the program reads in what's changed where doctor's own
  // text is what it last wrote; renamed, the world's file the new one from
  // then on; or deleted
  changedOnDisk({
    how,
    pick
  }: _Api___changedOnDisk__World_Simulated_): void {
    if (!this.shell.isKept(this.path)) return
    const document = this.shell.documentOf(this.path)
    if (!document.isPresent) return
    const changedOfHow: Record<_How_Disk_, () => void> = {
      CHANGED: () => {
        const lines = document.text.lines.map((line) => `${line}`)
        const index = pick % (lines.length + 1)
        this.shell.handle({
          kind: "READ_FILE",
          path: this.path,
          text: {
            lines: parseTexts_Line([
              ...lines.slice(
                0,
                index
              ),
              "from disk",
              ...lines.slice(index)
            ].join("\n")),
            marks: []
          },
          ending: document.ending
        })
      },
      RENAMED: () => {
        const path_To = this.path === "world.txt" ? "world-renamed.txt" : "world.txt"
        this.shell.handle({
          kind: "MOVE_FILE",
          path: this.path,
          path_To,
          text: document.text,
          ending: document.ending
        })
        this.path = path_To
      },
      DELETED: () => {
        this.shell.handle({
          kind: "DELETE_FILE",
          path: this.path
        })
      }
    }
    changedOfHow[how]()
  }

  // the agent waiting for a job, as `doctor wait` waits, offered one that's
  // waiting, its brief made as doctor makes it; its wait kept in the mailbox
  waited(): void {
    this.heardFrom()
    const answer_Agent = this.agent.offeredOf({
      from: {
        kind: "ANY"
      },
      at: this.at,
      command_Agent: "doctor",
      command_Wait: "doctor wait"
    })
    if (answer_Agent === undefined) return
    const job_Offered = this.shell.model_Shell.jobs.find((job_Each) => job_Each.state.kind === "QUEUED" && job_Each.state.offer.kind === "OFFERED" && job_Each.state.offer.at === this.at)
    if (job_Offered !== undefined) this.ids_Offered.push(job_Offered.id)
  }

  // the agent calling doctor on the job it was last offered: to take it or
  // check in; to preview, verify or hand back what it changed in its copy,
  // what changed asked first, as an agent asks it, every change made one
  // proposal answering the job's requests, or, where the job revises one, its
  // revision, only lines changed, as a file made, removed or renamed goes in a
  // proposal of its own; or to ask, on the task
  called({
    call,
    pick,
    copy
  }: _Call_Agent_): void {
    const id_Job = this.ids_Offered.at(-1)
    if (id_Job === undefined) return
    this.heardFrom()
    const job_Shell = this.shell.model_Shell.jobs.find((job_Each) => job_Each.id === id_Job)
    const files = job_Shell?.state.kind === "BEING_WORKED_ON"
      ? this.filesOf({
        givens: job_Shell.state.givens,
        pick,
        copy: job_Shell.sources.length > 0 ? "CHANGE" : copy
      })
      : []
    const callOf = (kind_Call: _Kind_Call_, said: unknown) => this.agent.called({
      kind_Call,
      id_Job,
      note: "working",
      said,
      copy: {
        path: "/copy",
        files,
        unplaceables: [],
        problems: [],
        structures: {}
      },
      clashesOf: () => [],
      at: this.at,
      command_Agent: "doctor"
    })
    if (call === "CHECK") {
      callOf("CHECK", {})
      return
    }
    if (call === "ASK") {
      callOf("ASK", {
        question: "Which way should it go?",
        task: job_Shell?.id_Task ?? ""
      })
      return
    }
    const answer_Changes = callOf("CHANGES", {
      moves: []
    })
    if (answer_Changes.kind !== "CHANGES") return
    const ids_Request = job_Shell?.requests.map((request) => request.id) ?? []
    callOf(call, {
      stamp: answer_Changes.stamp,
      moves: [],
      frames: changesOf__Copy({
        readings: [],
        files
      }).map((change) => {
        const count_Lines = files.find((file) => file.given.path === change.path)?.given.text.lines.length ?? 1
        return {
          path: change.path,
          first: Math.min(
            count_Lines,
            change.range.from.line + 1
          ),
          last: Math.max(
            1,
            Math.min(
              count_Lines,
              change.range.to.line + 1
            )
          ),
          why: "The lines it's on."
        }
      }),
      proposals: answer_Changes.changes.length === 0
        ? []
        : [
          job_Shell?.sources[0] === undefined
            ? {
              title: "Changed",
              why: "Asked for.",
              changes: answer_Changes.changes.map((change) => change.number),
              answers: ids_Request
            }
            : {
              revises: job_Shell.sources[0],
              why: "Revised as asked.",
              changes: answer_Changes.changes.map((change) => change.number),
              answers: ids_Request
            }
        ],
      notes: ids_Request.map((id_Request) => ({
        request: id_Request,
        note: "Done."
      }))
    })
  }

  // the agent's copy's files as the program reads them from its worktree: a
  // line of each file it was given changed; a file made, kept empty and
  // absent first, as the program keeps one, where none's kept there; the
  // first file given removed; or renamed
  filesOf({
    givens,
    pick,
    copy
  }: _Api___filesOf__World_Simulated_): Array<_File_Copy_> {
    const given_First = givens[pick % Math.max(
      1,
      givens.length
    )]
    const filesOfCopy: Record<_Copy_Agent_Simulated_, () => Array<_File_Copy_>> = {
      CHANGE: () => givens.map((given) => {
        const lines = given.text.lines.map((line) => `${line}`)
        const index = pick % lines.length
        return {
          given,
          effect: {
            kind: "CHANGE" as const
          },
          text_Copy: {
            lines: parseTexts_Line(lines.map((line, index_Line) => index_Line === index ? `${line} changed` : line).join("\n")),
            marks: []
          }
        }
      }),
      MAKE: () => {
        const path_Made = `made-${pick % 2}.txt`
        if (!this.shell.isKept(path_Made)) {
          this.shell.handle({
            kind: "OPEN_DOCUMENT",
            path: path_Made,
            text: {
              lines: parseTexts_Line(""),
              marks: []
            },
            ending: "LF",
            isPresent: false
          })
        }
        if (this.shell.documentOf(path_Made).isPresent) return []
        const text_Empty = {
          lines: parseTexts_Line(""),
          marks: []
        }
        return [
          {
            given: {
              path: path_Made,
              version: versionOf__Text({
                text_Model: text_Empty
              }),
              text_Document: text_Empty,
              ending: "LF",
              proposed: [],
              sources: [],
              text: text_Empty,
              isPresent: false,
              frames: []
            },
            effect: {
              kind: "MAKE"
            },
            text_Copy: {
              lines: parseTexts_Line("made by the agent\n"),
              marks: []
            }
          }
        ]
      },
      REMOVE: () => given_First === undefined
        ? []
        : [
          {
            given: given_First,
            effect: {
              kind: "REMOVE"
            },
            text_Copy: {
              lines: parseTexts_Line(""),
              marks: []
            }
          }
        ],
      RENAME: () => given_First === undefined
        ? []
        : [
          {
            given: given_First,
            effect: {
              kind: "RENAME",
              path_To: `renamed-${pick % 2}.txt`
            },
            text_Copy: given_First.text
          }
        ]
    }
    return filesOfCopy[copy]()
  }

  // the agent heard from, as the program hears it, every page told
  heardFrom(): void {
    this.mailbox = {
      ...this.mailbox,
      called: this.at
    }
    this.pages_Program.mailboxed(this.mailbox)
  }

  // every message in flight delivered, both ways, until none is left
  drained(): void {
    for (let count = 0; count < 10_000; count = count + 1) {
      const page_Out = this.pages.find((page) => page.outbox.length > 0)
      if (page_Out !== undefined) {
        this.deliveredOut(page_Out)
        continue
      }
      const page_In = this.pages.find((page) => page.inbox.length > 0)
      if (page_In === undefined) return
      this.deliveredIn(page_In)
    }
    throw new Error("the world never quietened")
  }
}

// a value as JSON, every object's keys in order
interface _Api___changedOnDisk__World_Simulated_ {
  how: _How_Disk_
  pick: number
}

// what an agent says besides a round of proposals
type _How_Said_ = "QUESTION" | "CHECK_IN" | "NOTHING" | "NOTE"

// an agent's call on doctor's endpoint, which line or file it's about, and
// how its copy changes
interface _Call_Agent_ {
  call: "CHECK" | "PREVIEW" | "VERIFY" | "DONE" | "ASK"
  pick: number
  copy: _Copy_Agent_Simulated_
}

// how an agent's copy changes: a line of each file it was given, a file
// made, one removed, one renamed
type _Copy_Agent_Simulated_ = "CHANGE" | "MAKE" | "REMOVE" | "RENAME"

interface _Api___filesOf__World_Simulated_ {
  givens: Array<_File_Copy_["given"]>
  pick: number
  copy: _Copy_Agent_Simulated_
}

// how the file changes on disk
type _How_Disk_ = "CHANGED" | "RENAMED" | "DELETED"

function textCanonical(
  value: unknown
): string {
  return JSON.stringify(
    value,
    (_key, value_Each: unknown) => value_Each !== null && typeof value_Each === "object" && !Array.isArray(value_Each)
      ? Object.fromEntries(Object.entries(value_Each).toSorted(([key], [key_Other]) => key < key_Other ? -1 : key > key_Other ? 1 : 0))
      : value_Each
  )
}

interface _Api___shellOf__World_ {
  model_Shell: _Model_Shell_
}

interface _Api__Page_Simulated_ {
  index: number
  path: string
  pages_Program: _Pages_Program_
}

// a page on the file, in the task: its socket, connected to the program as
// it's made; its host, made from the first state it's sent, as a page's
// made; and its editor, the editor's edits and asks sent on by the host,
// the host's updates taken by the editor, as a page wires them. What it sends, and
// what it's sent, waiting in order
class _Page_Simulated_ {
  index: number
  outbox: Array<string>
  inbox: Array<string>
  results: Array<_Result_Shell_>
  resolves_Echo: Map<string, () => void>
  socket: _Socket_Page_
  editor: _Editor_Simulated_
  host: _Host_

  constructor({
    index,
    path,
    pages_Program
  }: _Api__Page_Simulated_) {
    this.index = index
    this.outbox = []
    this.inbox = []
    this.results = []
    this.resolves_Echo = new Map()
    this.socket = {
      data: {
        count_Edit: 0
      },
      send: (text) => this.inbox.push(text),
      close: () => {}
    }
    pages_Program.connected(this.socket)
    const data_First = this.inbox.shift()
    if (data_First === undefined) throw new Error(`page ${index} was sent nothing as it connected`)
    const paged = pagedOf__State({
      index,
      path,
      message_First: JSON.parse(data_First),
      outbox: this.outbox
    })
    this.editor = paged.editor
    this.host = paged.host
  }

  // what the page's host last showed
  shown(): _Update_Host_ | undefined {
    return this.host.showing()?.update_Host
  }
}

interface _Api___pagedOf__State_ {
  index: number
  path: string
  message_First: _STATE_Message_Shell_
  outbox: Array<string>
}

interface _Paged_State_ {
  editor: _Editor_Simulated_
  host: _Host_
}

// a page's editor and host, made from the first state it's sent, as a page
// makes them: the editor's edits and asks sent on by the host, the host's
// updates taken by the editor, and what the host sends put in the page's
// outbox, in the task, its new requests numbered by the page
function pagedOf__State({
  index,
  path,
  message_First,
  outbox
}: _Api___pagedOf__State_): _Paged_State_ {
  const editor: _Editor_Simulated_ = new _Editor_Simulated_({
    proposed_Model: {
      model_TextEditor: {
        document: {
          lines: parseTexts_Line(""),
          marks: []
        },
        proposed: []
      },
      proposals: []
    },
    isHeld_Document: true,
    observers: [
      {
        applied: (applied_Edit) => host.edited(applied_Edit),
        asked: (asked_Host) => host.asked(asked_Host)
      }
    ]
  })
  let count_Request = 0
  const host: _Host_ = new _Host_({
    at: message_First.at,
    name_Document: path,
    target_Mode: {
      kind: "TASK",
      id: "T-1"
    },
    files: message_First.files,
    attributes: new Map(),
    state_Shell: message_First.state_Shell,
    idOf__Request_New: () => {
      count_Request = count_Request + 1
      return `r-${index}-${count_Request}`
    },
    observers: [
      {
        sent: (command_Shell) => outbox.push(JSON.stringify({
          kind: "COMMAND",
          command_Shell
        })),
        opening: (path_Opening) => outbox.push(JSON.stringify({
          kind: "OPEN",
          path: path_Opening
        })),
        gone: () => {},
        shown: (update_Host) => editor.update(update_Host),
        boarded: () => {}
      }
    ],
    mailbox: message_First.mailbox
  })
  const update_Host = host.showing()?.update_Host
  if (update_Host === undefined) throw new Error(`page ${index} shows nothing`)
  editor.update(update_Host)
  return {
    editor,
    host
  }
}

// a change an agent proposes, drawn as fractions of the file as it is, so
// it lands on whatever the file holds: which line, where on it, how much of
// it, and the words put there
interface _Change_Agent_ {
  line: number
  from: number
  length: number
  text: string
}

interface _Api___changeOf__Agent_ {
  lines: Array<string>
  change_Agent: _Change_Agent_
}

function changeOf__Agent({
  lines,
  change_Agent
}: _Api___changeOf__Agent_): _Change_ {
  const line = Math.min(
    lines.length - 1,
    Math.floor(change_Agent.line * lines.length)
  )
  const count_Line = Array.from(lines[line] ?? "").length
  const from = Math.floor(change_Agent.from * (count_Line + 1))
  const to = Math.min(
    count_Line,
    from + Math.floor(change_Agent.length * (count_Line - from + 1))
  )
  return {
    boxed: { kind: "COMPARED" as const },
    kind: "REPLACE",
    reading: "EDITED",
    within: [],
    kept: {
      kind: "COMPARED" as const
    },
    range: {
      from: {
        line,
        offset: from
      },
      to: {
        line,
        offset: to
      }
    },
    next: {
      lines: parseTexts_Line(change_Agent.text),
      marks: []
    }
  }
}
