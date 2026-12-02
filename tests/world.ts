import {
  parseTexts_Line,
  type _Change_
} from "../source/core/documents/index.ts"
import {
  _Shell_,
  type _Command_Shell_,
  type _Result_Shell_,
  type _State_Shell_
} from "../source/core/shell/index.ts"
import { _Host_ } from "../source/ui/host/index.ts"
import type { _Update_Host_ } from "../source/ui/editor/index.ts"
import { _Editor_Simulated_ } from "./simulated.ts"

export {
  _World_Simulated_,
  type _Api__World_Simulated_,
  _Page_Simulated_,
  type _Message_Page_,
  type _Change_Agent_
}

// doctor's program behind its pages, as one world run deterministically:
// the core, as the program holds it, a shell over the file; pages on it,
// each a host and an editor without a page wired as a page wires them, its
// socket two queues, what it sends the program and what the program sends
// it, each delivered in order, one at a time, whenever the world's told to;
// and an agent, taking a job that's waiting and handing back a round of
// proposals against the file as it is. The program's side as the program
// does it: an edit counted for the page that sent it, a command's result
// sent back only where it isn't done, and every state the shell changes to
// sent to every page with that page's count of edits handled, and the state
// sent the page whose edit changed nothing, so it's told it was handled. A clock that
// moves only when the world's told to

interface _Api__World_Simulated_ {
  text: string
  count_Pages: number
}

class _World_Simulated_ {
  path: string
  at: number
  shell: _Shell_
  pages: Array<_Page_Simulated_>
  count_Proposals: number
  count_Told: number

  constructor({
    text,
    count_Pages
  }: _Api__World_Simulated_) {
    this.path = "world.txt"
    this.at = 1_000_000
    this.pages = []
    this.count_Proposals = 0
    this.count_Told = 0
    this.shell = new _Shell_({
      model_Shell: {
        model_Tasks: {
          tasks: []
        },
        model_Documents: {
          documents: []
        },
        jobs: [],
        renames: [],
        bases_Edit: new Map()
      },
      clock: () => this.at,
      observers: [
        {
          changed: (state_Shell) => {
            this.count_Told = this.count_Told + 1
            for (const page of this.pages) page.inbox.push({
              kind: "STATE",
              state_Shell,
              count_Edit: page.count_Edit
            })
          },
          effected: () => {}
        }
      ]
    })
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
    )) {
      this.pages.push(new _Page_Simulated_({
        index,
        path: this.path,
        at: this.at,
        state_Shell: this.shell.state()
      }))
    }
  }

  // a page's next command delivered to the program, as the program handles
  // it
  deliveredOut(
    page: _Page_Simulated_
  ): void {
    const command_Shell = page.outbox.shift()
    if (command_Shell === undefined) return
    if (command_Shell.kind === "EDIT") page.count_Edit += 1
    const count_Told = this.count_Told
    const result_Shell = this.shell.handle(command_Shell)
    if (command_Shell.kind === "EDIT" && this.count_Told === count_Told) {
      page.inbox.push({
        kind: "STATE",
        state_Shell: this.shell.state(),
        count_Edit: page.count_Edit
      })
    }
    if (result_Shell.kind !== "DONE") page.inbox.push({
      kind: "RESULT",
      result_Shell
    })
  }

  // a page's next message from the program delivered, as the page hears it
  deliveredIn(
    page: _Page_Simulated_
  ): void {
    const message_Page = page.inbox.shift()
    if (message_Page === undefined) return
    if (message_Page.kind === "RESULT") {
      page.results.push(message_Page.result_Shell)
      page.host.resulted(message_Page.result_Shell)
      return
    }
    page.host.heard({
      at: this.at,
      state_Shell: message_Page.state_Shell,
      files: [
        this.path
      ],
      count_Edit: message_Page.count_Edit,
      mailbox: {
        waits: 0,
        called: 0,
        waits_Job: []
      }
    })
  }

  // the agent's next move: a job waiting taken, or one taken handed back,
  // its round the changes given, against the file as it is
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
    const document = this.shell.documentOf(this.path)
    this.shell.handle({
      kind: "HAND_BACK",
      id_Job: job.id,
      landing: {
        proposals: changes_Agent.map((change_Agent) => {
          this.count_Proposals += 1
          return {
            id: `${job.id}.${this.count_Proposals}`,
            path: this.path,
            effect: {
              kind: "CHANGE" as const
            },
            title: `Change ${this.count_Proposals}`,
            rationale: "",
            version: document.version,
            changes: [
              changeOf__Agent({
                lines: document.text.lines.map((line) => `${line}`),
                change_Agent
              })
            ],
            ids_Request: job.requests.map((request) => request.id)
          }
        }),
        nothings: [],
        notes: [],
        frames: []
      }
    })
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

interface _Api__Page_Simulated_ {
  index: number
  path: string
  at: number
  state_Shell: _State_Shell_
}

// a page on the file, in the task: its host, and its editor, the editor's
// edits sent on by the host, the host's updates taken by the editor, as a
// page wires them; what it sends, and what it's sent, waiting in order
class _Page_Simulated_ {
  index: number
  outbox: Array<_Command_Shell_>
  inbox: Array<_Message_Page_>
  count_Edit: number
  results: Array<_Result_Shell_>
  editor: _Editor_Simulated_
  host: _Host_

  constructor({
    index,
    path,
    at,
    state_Shell
  }: _Api__Page_Simulated_) {
    this.index = index
    this.outbox = []
    this.inbox = []
    this.count_Edit = 0
    this.results = []
    this.editor = new _Editor_Simulated_({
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
          applied: (applied_Edit) => this.host.edited(applied_Edit)
        }
      ]
    })
    let count_Request = 0
    this.host = new _Host_({
      at,
      name_Document: path,
      target_Mode: {
        kind: "TASK",
        id: "T-1"
      },
      files: [
        path
      ],
      attributes: new Map(),
      state_Shell,
      idOf__Request_New: () => {
        count_Request = count_Request + 1
        return `r-${index}-${count_Request}`
      },
      observers: [
        {
          sent: (command_Shell) => this.outbox.push(command_Shell),
          opening: () => {},
          gone: () => {},
          shown: (update_Host) => this.editor.update(update_Host),
          boarded: () => {}
        }
      ],
      mailbox: {
        waits: 0,
        called: 0,
        waits_Job: []
      }
    })
    const update_Host = this.host.showing()?.update_Host
    if (update_Host === undefined) throw new Error(`page ${index} shows nothing`)
    this.editor.update(update_Host)
  }

  // what the page's host last showed
  shown(): _Update_Host_ | undefined {
    return this.host.showing()?.update_Host
  }
}

type _Message_Page_ = _STATE_Message_Page_ | _RESULT_Message_Page_

interface _STATE_Message_Page_ {
  kind: "STATE"
  state_Shell: _State_Shell_
  count_Edit: number
}

interface _RESULT_Message_Page_ {
  kind: "RESULT"
  result_Shell: _Result_Shell_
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
    kind: "REPLACE",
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
