import type {
  _Target_Switch_,
  _Attributes_Element_,
  _Update_Host_,
  _Applied_Edit_,
  _Asked_Host_,
  __BASE_Asked_Host_,
  _Notice_Footer_,
  _State_Program_,
  _Way_Request_,
  _Toast_Host_
} from "../editor/index.ts"
import {
  pendingOf__Command,
  type _Pending_Decision_,
  landedOf__Pending
} from "./Automatic_Host.ts"
import type {
  _Update_Board_,
  _Task_Board_,
  _Asked_Board_,
  __BASE_Asked_Board_
} from "../board/index.ts"
import {
  questionOpenOf__Request,
  type _Task_Tasks_,
  type _OPEN_Task_Tasks_
} from "../../core/tasks/index.ts"
import type { _Model_TextEditor_ } from "../../core/documents/index.ts"
import {
  type _State_Shell_,
  type _Problems_Task_,
  type _Command_Shell_,
  type _Result_Shell_,
  type __BASE_Result_Shell_,
  type _Mailbox_Shell_,
  type _Request_Made_,
  atsNextOf__Mailbox,
  isListening__Mailbox
} from "../../core/shell/index.ts"
import {
  taskHostOf__Task,
  proposalsHostOf__Task,
  standingOf__Tasks,
  atsNextOf__Standings,
  atsNextOf__Toasts,
  toastsOf__Raised,
  type _Raised_Toast_,
  MS_LIFE__TOAST,
  boardedOf__Tasks,
  roundsOf__Stale,
  scopeOf__Work,
  aimOf__Reference,
  SHOWNMAP_STATE
} from "./Projection_Host.ts"

export {
  _Host_,
  type _Api__Host_,
  type _Observer_Host_,
  type _Heard_Host_,
  type _Shown_Host_,
  handle__Asked_Host,
  type _Api___handle__Asked_Host_,
  type _HandlerMap__Asked_Host_,
  HANDLERMAP__ASKED_HOST,
  handle__Asked_Board,
  type _Api___handle__Asked_Board_,
  type _HandlerMap__Asked_Board_,
  HANDLERMAP__ASKED_BOARD,
  type _Api___END_handle__Asked_Board_
}

class _Host_ {
  name_Document: string
  path_Wanted: string
  path_Before: string
  target_Mode: _Target_Switch_
  files: Array<string>
  mailbox: _Mailbox_Shell_
  offset_Clock: number
  attributes: Map<string, _Attributes_Element_>
  state_Shell: _State_Shell_
  ids_Drafting: Array<string>
  idOf__Request_New: () => string
  notice: _Notice_Footer_
  isShown_Board: boolean
  state_Program: _State_Program_
  count_Sent: number
  count_Acked: number
  id_Host: string
  id_Sent: string
  model_Editor: _Model_TextEditor_ | undefined
  path_Editor: string
  target_Editor: _Target_Switch_
  json_Host: string
  json_Board: string
  timer_Standing: ReturnType<typeof setTimeout> | null
  decisions_Pending: Array<_Pending_Decision_>
  toasts_Raised: Array<_Raised_Toast_>
  observers: Array<_Observer_Host_>

  constructor({
    name_Document,
    target_Mode,
    files,
    mailbox,
    at,
    attributes,
    state_Shell,
    idOf__Request_New,
    observers
  }: _Api__Host_) {
    this.name_Document = name_Document
    this.path_Wanted = name_Document
    this.path_Before = name_Document
    this.target_Mode = target_Mode
    this.files = files
    this.mailbox = mailbox
    this.offset_Clock = at - Date.now()
    this.attributes = attributes
    this.state_Shell = state_Shell
    this.ids_Drafting = []
    this.idOf__Request_New = idOf__Request_New
    this.notice = {
      kind: "NONE"
    }
    this.isShown_Board = false
    this.state_Program = "RUNNING"
    this.count_Sent = 0
    this.count_Acked = 0
    this.id_Host = crypto.randomUUID()
    this.id_Sent = ""
    this.model_Editor = undefined
    this.path_Editor = ""
    this.target_Editor = {
      kind: "MANUAL"
    }
    this.json_Host = ""
    this.json_Board = ""
    this.timer_Standing = null
    this.decisions_Pending = []
    this.toasts_Raised = []
    this.observers = observers
  }

  heard({
    state_Shell,
    files,
    mailbox,
    at,
    count_Edit
  }: _Heard_Host_): void {
    this.count_Acked = count_Edit
    this.state_Shell = state_Shell
    this.files = files
    this.mailbox = mailbox
    this.offset_Clock = at - Date.now()
    for (const id_Request of this.ids_Drafting) {
      const task = this.state_Shell.model_Tasks.tasks.find((task_Each) => task_Each.kind === "OPEN" && task_Each.requests.some((request) => request.id === id_Request))
      if (task === undefined) continue
      this.target_Mode = {
        kind: "TASK",
        id: task.id
      }
      this.ids_Drafting = this.ids_Drafting.filter((id) => id !== id_Request)
    }
    const landed = landedOf__Pending({
      decisions_Pending: this.decisions_Pending,
      state_Shell: this.state_Shell,
      name_Document: this.name_Document,
      waits_Job: this.mailbox.waits_Job,
      at: this.atNow()
    })
    this.decisions_Pending = landed.decisions_Pending
    for (const task_Applicable of landed.tasks_Applicable) {
      this.raised({
        kind: "APPLIED",
        id_Task: task_Applicable.id,
        name: task_Applicable.name
      })
      this.sent({
        kind: "END",
        id_Task: task_Applicable.id,
        kind_End: "APPLY"
      })
    }
    if (this.path_Wanted !== this.name_Document && this.isKept(this.path_Wanted)) this.moved(this.path_Wanted)
    if (this.isGone()) {
      const path_Renamed = this.renamedOf(this.name_Document)
      if (path_Renamed === null) {
        for (const observer of this.observers) observer.gone(this.name_Document)
      } else this.opened(path_Renamed)
    }
    this.shown()
  }

  moved(
    path: string
  ): void {
    if (path === this.name_Document) return
    this.path_Before = this.name_Document
    this.name_Document = path
  }

  isGone(): boolean {
    const document = this.state_Shell.documents.find((document_Each) => document_Each.path === this.name_Document)
    return this.path_Wanted === this.name_Document && document !== undefined && !document.isPresent && !this.state_Shell.model_Tasks.tasks.some((task) => task.kind === "OPEN" && task.heads.some((head) => head.path === this.name_Document))
  }

  renamedOf(
    path: string
  ): string | null {
    return this.state_Shell.renames.findLast((rename) => rename.path === path)?.path_To ?? null
  }

  left(): void {
    const path = [
      this.path_Before,
      ...this.files
    ].find((path_Each) => path_Each !== this.name_Document && this.files.includes(path_Each))
    if (path !== undefined) this.opened(path)
  }

  ticked(): void {
    this.shown()
  }

  atNow(): number {
    return Date.now() + this.offset_Clock
  }

  showing(): _Shown_Host_ | undefined {
    const update_Host = this.updateOf__Host()
    if (update_Host === undefined) return undefined
    const update_Board = this.updateOf__Board()
    this.recorded(update_Host)
    this.json_Board = JSON.stringify(update_Board)
    return {
      update_Host,
      update_Board
    }
  }

  shown(): void {
    this.timed()
    const update_Host = this.updateOf__Host()
    if (update_Host !== undefined && (JSON.stringify(this.restOf(update_Host)) !== this.json_Host || update_Host.model_TextEditor !== this.model_Editor)) {
      this.recorded(update_Host)
      for (const observer of this.observers) observer.shown(update_Host)
    }
    const update_Board = this.updateOf__Board()
    const json_Board = JSON.stringify(update_Board)
    if (json_Board === this.json_Board) return
    this.json_Board = json_Board
    for (const observer of this.observers) observer.boarded(update_Board)
  }

  timed(): void {
    if (this.timer_Standing !== null) clearTimeout(this.timer_Standing)
    const at = this.atNow()
    const ats_Next = [
      ...atsNextOf__Standings({
        jobs: this.state_Shell.jobs,
        waits_Job: this.mailbox.waits_Job,
        at
      }),
      ...atsNextOf__Toasts({
        toasts_Raised: this.toasts_Raised,
        at
      }),
      ...atsNextOf__Mailbox({
        mailbox: this.mailbox,
        at
      })
    ]
    this.timer_Standing = ats_Next.length === 0
      ? null
      : setTimeout(
        () => this.ticked(),
        Math.min(...ats_Next) - at
      )
  }

  recorded(
    update_Host: _Update_Host_
  ): void {
    this.json_Host = JSON.stringify(this.restOf(update_Host))
    this.model_Editor = update_Host.model_TextEditor
    this.path_Editor = update_Host.name_Document
    this.target_Editor = update_Host.mode.kind === "TASK"
      ? {
        kind: "TASK",
        id: update_Host.mode.task.id
      }
      : {
        kind: "MANUAL"
      }
  }

  restOf(
    update_Host: _Update_Host_
  ): Omit<_Update_Host_, "model_TextEditor"> {
    return {
      name_Document: update_Host.name_Document,
      proposals: update_Host.proposals,
      mode: update_Host.mode,
      tasks: update_Host.tasks,
      files: update_Host.files,
      rounds_Landed: update_Host.rounds_Landed,
      isListening_Agent: update_Host.isListening_Agent,
      notice: update_Host.notice,
      isShown_Board: update_Host.isShown_Board,
      state_Program: update_Host.state_Program,
      toasts: update_Host.toasts,
      ranges_Frame: update_Host.ranges_Frame,
      reshapes_Frame: update_Host.reshapes_Frame
    }
  }

  updateOf__Host(): _Update_Host_ | undefined {
    const document = this.state_Shell.documents.find((document_Each) => document_Each.path === this.name_Document)
    if (document === undefined) return undefined
    if (this.target_Mode.kind === "TASK" && this.taskIn() === undefined) {
      this.target_Mode = {
        kind: "MANUAL"
      }
    }
    const task = this.taskIn()
    const head = task?.heads.find((head_Each) => head_Each.path === this.name_Document)
    const model_Shell: _Model_TextEditor_ = {
      document: document.text,
      proposed: head?.proposed ?? []
    }
    const isAhead = this.count_Sent > this.count_Acked
    const isOwnModel = this.model_Editor !== undefined && this.isOwn__Model_Editor()
    const isSame = isOwnModel && JSON.stringify(model_Shell) === JSON.stringify(this.model_Editor)
    const model_TextEditor = (isAhead || isSame) && this.model_Editor !== undefined && isOwnModel
      ? this.model_Editor
      : model_Shell
    return {
      model_TextEditor,
      name_Document: this.name_Document,
      proposals: task === undefined
        ? []
        : proposalsHostOf__Task({
          task,
          content: {
            attributes: this.attributes
          },
          name_Document: this.name_Document,
          jobs: this.state_Shell.jobs,
          waits_Job: this.mailbox.waits_Job,
          at: this.atNow(),
          problems_Task: problemsOf__State({
            state_Shell: this.state_Shell,
            id_Task: task.id
          })
        }),
      mode: task === undefined
        ? {
          kind: "MANUAL"
        }
        : {
          kind: "TASK",
          task: taskHostOf__Task({
            task,
            name_Document: this.name_Document,
            jobs: this.state_Shell.jobs,
            waits_Job: this.mailbox.waits_Job,
            at: this.atNow(),
            problems_Task: problemsOf__State({
              state_Shell: this.state_Shell,
              id_Task: task.id
            })
          })
        },
      tasks: this.state_Shell.model_Tasks.tasks.flatMap((task_Each) => task_Each.kind === "OPEN"
        ? [
          standingOf__Tasks({
            task: task_Each,
            name_Document: this.name_Document,
            jobs: this.state_Shell.jobs,
            waits_Job: this.mailbox.waits_Job,
            at: this.atNow()
          })
        ]
        : []),
      files: this.files,
      rounds_Landed: roundsOf__Stale({
        stale: head?.stale ?? []
      }),
      isListening_Agent: isListening__Mailbox({
        mailbox: this.mailbox,
        at: this.atNow()
      }),
      notice: this.notice,
      isShown_Board: this.isShown_Board,
      state_Program: this.state_Program,
      toasts: toastsOf__Raised({
        toasts_Raised: this.toasts_Raised,
        at: this.atNow()
      }),
      ranges_Frame: (head?.frames ?? []).map((frame) => ({
        first: frame.first + 1,
        last: frame.last + 1
      })),
      reshapes_Frame: (head?.frames ?? []).flatMap((frame) => frame.kind === "RESHAPED"
        ? [
          {
            range: {
              first: frame.first + 1,
              last: frame.last + 1
            },
            range_Yours: {
              first: frame.lines_Yours.first + 1,
              last: frame.lines_Yours.last + 1
            },
            why: frame.why
          }
        ]
        : [])
    }
  }

  updateOf__Board(): _Update_Board_ {
    const tasks = this.state_Shell.model_Tasks.tasks
    const tasks_Board: Array<_Task_Board_> = [
      ...tasks.filter((task) => task.kind === "OPEN"),
      ...tasks
        .flatMap((task) => task.kind === "RESOLVED" ? [task] : [])
        .toSorted((
          task,
          task_Other
        ) => task.resolution.stamp.at.localeCompare(task_Other.resolution.stamp.at))
    ].map((task) => boardedOf__Tasks({
      task,
      count_Editors: this.target_Mode.kind === "TASK" && this.target_Mode.id === task.id ? 1 : 0,
      jobs: this.state_Shell.jobs,
      waits_Job: this.mailbox.waits_Job,
      at: this.atNow()
    }))
    return {
      tasks: tasks_Board,
      paths_Shown: [this.name_Document]
    }
  }

  taskIn(): _OPEN_Task_Tasks_ | undefined {
    const target_Mode = this.target_Mode
    const task = target_Mode.kind === "TASK" ? this.taskOf(target_Mode.id) : undefined
    return task?.kind === "OPEN" ? task : undefined
  }

  targetIn(): _Target_Switch_ {
    const task = this.taskIn()
    return task === undefined
      ? {
        kind: "MANUAL"
      }
      : {
        kind: "TASK",
        id: task.id
      }
  }

  isOwn__Model_Editor(): boolean {
    const target = this.targetIn()
    return this.path_Editor === this.name_Document && target.kind === this.target_Editor.kind && (target.kind !== "TASK" || this.target_Editor.kind !== "TASK" || target.id === this.target_Editor.id)
  }

  taskOf(
    id_Task: string
  ): _Task_Tasks_ | undefined {
    return this.state_Shell.model_Tasks.tasks.find((task) => task.id === id_Task)
  }

  isKept(
    path: string
  ): boolean {
    return this.state_Shell.documents.some((document) => document.path === path)
  }

  edited(
    applied_Edit: _Applied_Edit_
  ): void {
    const task = this.taskIn()
    const version = this.count_Sent > this.count_Acked && this.path_Editor === this.name_Document
      ? this.id_Sent
      : this.state_Shell.documents.find((document) => document.path === this.name_Document)?.version ?? ""
    this.model_Editor = applied_Edit.model_After
    this.path_Editor = this.name_Document
    this.target_Editor = this.targetIn()
    this.count_Sent += 1
    this.id_Sent = `${this.id_Host}:${this.count_Sent}`
    this.sent({
      kind: "EDIT",
      path: this.name_Document,
      version,
      id_After: this.id_Sent,
      transaction: applied_Edit.transaction,
      mode: task === undefined
        ? {
          kind: "MANUAL"
        }
        : {
          kind: "TASK",
          id_Task: task.id,
          proposed_Before: applied_Edit.model_Before.proposed,
          proposed: applied_Edit.model_After.proposed
        }
    })
  }

  asked(
    asked_Host: _Asked_Host_
  ): void {
    handle__Asked_Host({
      host: this,
      asked_Host
    })
    this.shown()
  }

  askedBoard(
    asked_Board: _Asked_Board_
  ): void {
    handle__Asked_Board({
      host: this,
      asked_Board
    })
    this.shown()
  }

  sent(
    command_Shell: _Command_Shell_
  ): void {
    this.noticed({
      kind: "NONE"
    })
    this.decisions_Pending = [
      ...this.decisions_Pending,
      ...pendingOf__Command({
        command_Shell,
        state_Shell: this.state_Shell
      })
    ]
    for (const observer of this.observers) observer.sent(command_Shell)
  }

  // a toast raised over the footer, for its moment, those past dropped
  raised(
    toast: _Toast_Host_
  ): void {
    const at = this.atNow()
    this.toasts_Raised = [
      ...this.toasts_Raised.filter((raised_Toast) => at < raised_Toast.at + MS_LIFE__TOAST),
      {
        toast,
        at
      }
    ]
    this.shown()
  }

  mailboxed(
    mailbox: _Mailbox_Shell_
  ): void {
    this.mailbox = mailbox
    this.shown()
  }

  resulted(
    result_Shell: _Result_Shell_
  ): void {
    handle__Result_Host({
      host: this,
      result_Shell
    })
  }

  // doctor's program gone, its connection closed: nothing done here can be
  // kept, as the footer says
  stopped(): void {
    this.state_Program = "STOPPED"
    this.shown()
  }

  noticed(
    notice: _Notice_Footer_
  ): void {
    if (JSON.stringify(notice) === JSON.stringify(this.notice)) return
    this.notice = notice
    this.shown()
  }

  opened(
    path: string
  ): void {
    this.path_Wanted = path
    if (this.isKept(path)) {
      this.moved(path)
      return
    }
    for (const observer of this.observers) observer.opening(path)
  }
}

interface _Api__Host_ {
  name_Document: string
  target_Mode: _Target_Switch_
  files: Array<string>
  mailbox: _Mailbox_Shell_
  at: number
  attributes: Map<string, _Attributes_Element_>
  state_Shell: _State_Shell_
  idOf__Request_New: () => string
  observers: Array<_Observer_Host_>
}

interface _Observer_Host_ {
  sent: (command_Shell: _Command_Shell_) => void
  opening: (path: string) => void
  gone: (path: string) => void
  shown: (update_Host: _Update_Host_) => void
  boarded: (update_Board: _Update_Board_) => void
}

interface _Heard_Host_ {
  state_Shell: _State_Shell_
  files: Array<string>
  mailbox: _Mailbox_Shell_
  at: number
  count_Edit: number
}

interface _Shown_Host_ {
  update_Host: _Update_Host_
  update_Board: _Update_Board_
}

interface _Api___handle__Asked_Host_<Kind extends _Asked_Host_["kind"]> {
  host: _Host_
  asked_Host: Extract<
    _Asked_Host_,
    __BASE_Asked_Host_<Kind>
  >
}

function handle__Asked_Host<Kind extends _Asked_Host_["kind"]>({
  host,
  asked_Host
}: _Api___handle__Asked_Host_<Kind>): void {
  const handle = HANDLERMAP__ASKED_HOST[asked_Host.kind]
  handle({
    host,
    asked_Host
  })
}

type _HandlerMap__Asked_Host_ = {
  [Kind in _Asked_Host_["kind"]]: (api_Handler: _Api___handle__Asked_Host_<Kind>) => void
}

const HANDLERMAP__ASKED_HOST: _HandlerMap__Asked_Host_ = {
  ACTION: ({
    host,
    asked_Host
  }) => {
    const task = host.taskIn()
    const proposal = task?.proposals.find((proposal_Each) => proposal_Each.id === asked_Host.source)
    const action_Item = proposal === undefined ? undefined : SHOWNMAP_STATE[proposal.decision.kind].actions.find((action_Each) => action_Each.command === asked_Host.command)
    if (task === undefined || action_Item === undefined) return
    const stateAfter = action_Item.stateAfter
    if (stateAfter === null) {
      host.sent({
        kind: "DISMISS_PROPOSAL",
        id_Task: task.id,
        id_Proposal: asked_Host.source
      })
    } else if (stateAfter === "REQUESTED" || stateAfter === "WAITING" || stateAfter === "REVISING") {
      if (asked_Host.notes === null) return
      host.sent({
        kind: "REQUEST",
        id_Task: task.id,
        request: {
          id: host.idOf__Request_New(),
          notes: asked_Host.notes,
          aim: aimOf__Reference({
            kind: "PROPOSAL",
            reference: asked_Host.reference,
            path: asked_Host.source
          })
        },
        isStarting: false,
        path: host.name_Document
      })
    } else {
      host.sent({
        kind: "DECIDE",
        id_Task: task.id,
        id_Proposal: asked_Host.source,
        decision: stateAfter
      })
    }
  },
  REQUEST: ({
    host,
    asked_Host
  }) => {
    const task = host.taskIn()
    const request = {
      id: host.idOf__Request_New(),
      notes: asked_Host.notes,
      aim: aimOf__Reference({
        kind: asked_Host.aim.kind,
        reference: asked_Host.aim.reference,
        path: host.name_Document
      })
    }
    if (task === undefined || asked_Host.way === "DRAFT") {
      drafted__Request({
        host,
        request,
        way: asked_Host.way
      })
      return
    }
    host.sent({
      kind: "REQUEST",
      id_Task: task.id,
      request,
      isStarting: asked_Host.way === "START",
      path: host.name_Document
    })
  },
  DRAFT_TASK: ({
    host,
    asked_Host
  }) => drafted__Request({
    host,
    request: {
      id: host.idOf__Request_New(),
      notes: asked_Host.notes,
      aim: aimOf__Reference({
        kind: "TASK",
        reference: asked_Host.reference,
        path: host.name_Document
      })
    },
    way: asked_Host.way
  }),
  EDIT: ({
    host,
    asked_Host
  }) => {
    const task = host.taskIn()
    if (task === undefined) return
    host.sent({
      kind: "TASKS",
      command_Tasks: {
        kind: "EDIT",
        id_Task: task.id,
        id_Request: asked_Host.id,
        notes: asked_Host.notes
      }
    })
  },
  ANSWER: ({
    host,
    asked_Host
  }) => {
    const task = host.taskIn()
    const question = task === undefined
      ? undefined
      : questionOpenOf__Request({
        task,
        id_Request: asked_Host.id
      })
    if (task === undefined || question === undefined) return
    host.sent({
      kind: "ANSWER",
      id_Task: task.id,
      id_Question: question.id,
      text: asked_Host.text
    })
  },
  DISMISS_NOTICE: ({
    host
  }) => host.noticed({
    kind: "NONE"
  }),
  ANSWER_LEVEL: ({
    host,
    asked_Host
  }) => {
    const task = host.taskIn()
    if (task === undefined) return
    host.sent({
      kind: "ANSWER",
      id_Task: task.id,
      id_Question: asked_Host.id,
      text: asked_Host.text
    })
  },
  REMOVE: ({
    host,
    asked_Host
  }) => {
    const task = host.taskIn()
    if (task === undefined) return
    host.sent({
      kind: "TASKS",
      command_Tasks: {
        kind: "REMOVE",
        id_Task: task.id,
        id_Request: asked_Host.id
      }
    })
  },
  DISMISS: ({
    host,
    asked_Host
  }) => {
    const task = host.taskIn()
    if (task === undefined) return
    host.sent({
      kind: "TASKS",
      command_Tasks: {
        kind: "DISMISS",
        id_Task: task.id,
        id_Request: asked_Host.id
      }
    })
  },
  START: ({
    host,
    asked_Host
  }) => {
    const task = host.taskIn()
    if (task === undefined) return
    host.sent({
      kind: "START",
      id_Task: task.id,
      scope: scopeOf__Work({
        scope_Work: asked_Host.scope,
        task,
        name_Document: host.name_Document
      }),
      path: host.name_Document
    })
  },
  STOP: ({
    host,
    asked_Host
  }) => {
    const task = host.taskIn()
    if (task === undefined) return
    host.sent({
      kind: "STOP",
      id_Task: task.id,
      scope: scopeOf__Work({
        scope_Work: asked_Host.scope,
        task,
        name_Document: host.name_Document
      })
    })
  },
  TASK: ({
    host,
    asked_Host
  }) => {
    const task = host.taskIn()
    const command = asked_Host.command
    if (task === undefined) return
    const paths = command === "accept-here"
      ? [host.name_Document]
      : command === "accept-task"
        ? [...new Set(task.proposals.map((proposal) => proposal.path))]
        : command.startsWith("accept-in:")
          ? [command.slice("accept-in:".length)]
          : []
    if (paths.length === 0) return
    host.sent({
      kind: "ACCEPT",
      id_Task: task.id,
      paths
    })
  },
  END: ({
    host,
    asked_Host
  }) => {
    const task = host.taskIn()
    if (task === undefined) return
    host.sent({
      kind: "END",
      id_Task: task.id,
      kind_End: asked_Host.end
    })
  },
  SWITCH: ({
    host,
    asked_Host
  }) => {
    host.target_Mode = asked_Host.target
  },
  OPEN_FILE: ({
    host,
    asked_Host
  }) => host.opened(asked_Host.path),
  TOGGLE_BOARD: ({
    host
  }) => {
    host.isShown_Board = !host.isShown_Board
  },
  RERUN: ({
    host,
    asked_Host
  }) => {
    const task = host.taskIn()
    if (task === undefined) return
    host.sent({
      kind: "RERUN",
      id_Task: task.id,
      id_Proposal: asked_Host.source,
      path: host.name_Document
    })
  },
  SETTLE: ({
    host,
    asked_Host
  }) => {
    const task = host.taskIn()
    if (task === undefined) return
    host.sent({
      kind: "SETTLE",
      id_Task: task.id,
      path: host.name_Document,
      source: asked_Host.source,
      way: asked_Host.way
    })
  },
  FRAMES: ({
    host,
    asked_Host
  }) => {
    const task = host.taskIn()
    if (task === undefined) return
    host.sent({
      kind: "FRAME",
      id_Task: task.id,
      path: host.name_Document,
      frames: asked_Host.ranges.map((range_Lines) => ({
        first: range_Lines.first - 1,
        last: range_Lines.last - 1
      })),
      frames_Yours: asked_Host.ranges_Yours.map((range_Lines) => ({
        first: range_Lines.first - 1,
        last: range_Lines.last - 1
      }))
    })
  }
}

interface _Api___drafted__Request_ {
  host: _Host_
  request: _Request_Made_
  way: _Way_Request_
}

// a request made a new task's first, a draft, started where it's Start; the
// editor moved into it once it's heard, as ids_Drafting says, where it's
// Add or Start, and staying where it is where it's Draft, the task set
// aside
function drafted__Request({
  host,
  request,
  way
}: _Api___drafted__Request_): void {
  if (way !== "DRAFT") {
    host.ids_Drafting = [
      ...host.ids_Drafting,
      request.id
    ]
  }
  host.sent({
    kind: "DRAFT",
    request,
    isStarting: way === "START",
    path: host.name_Document
  })
}

interface _Api___handle__Asked_Board_<Kind extends _Asked_Board_["kind"]> {
  host: _Host_
  asked_Board: Extract<
    _Asked_Board_,
    __BASE_Asked_Board_<Kind>
  >
}

function handle__Asked_Board<Kind extends _Asked_Board_["kind"]>({
  host,
  asked_Board
}: _Api___handle__Asked_Board_<Kind>): void {
  const handle = HANDLERMAP__ASKED_BOARD[asked_Board.kind]
  handle({
    host,
    asked_Board
  })
}

type _HandlerMap__Asked_Board_ = {
  [Kind in _Asked_Board_["kind"]]: (api_Handler: _Api___handle__Asked_Board_<Kind>) => void
}

type _Api___END_handle__Asked_Board_ = _Api___handle__Asked_Board_<"APPLY"> | _Api___handle__Asked_Board_<"CANCEL"> | _Api___handle__Asked_Board_<"DISCARD">

const ended__Board = ({
  host,
  asked_Board
}: _Api___END_handle__Asked_Board_) => host.sent({
  kind: "END",
  id_Task: asked_Board.id,
  kind_End: asked_Board.kind
})

const HANDLERMAP__ASKED_BOARD: _HandlerMap__Asked_Board_ = {
  SWITCH: ({
    host,
    asked_Board
  }) => {
    host.target_Mode = {
      kind: "TASK",
      id: asked_Board.id
    }
  },
  START: ({
    host,
    asked_Board
  }) => host.sent({
    kind: "START",
    id_Task: asked_Board.id,
    scope: {
      kind: "TASK"
    },
    path: host.name_Document
  }),
  STOP: ({
    host,
    asked_Board
  }) => host.sent({
    kind: "STOP",
    id_Task: asked_Board.id,
    scope: {
      kind: "TASK"
    }
  }),
  APPLY: ended__Board,
  CANCEL: ended__Board,
  DISCARD: ended__Board,
  COLLECT: ({
    host,
    asked_Board
  }) => host.sent({
    kind: "TASKS",
    command_Tasks: {
      kind: "COLLECT",
      ids_Task: asked_Board.ids
    }
  }),
  NEW_TASK: () => {}
}

interface _Api___problemsOf__State_ {
  state_Shell: _State_Shell_
  id_Task: string
}

// a task's problems and their fixes as the core says them, or none: the
// core says a task's only while it has any
function problemsOf__State({
  state_Shell,
  id_Task
}: _Api___problemsOf__State_): _Problems_Task_ {
  return state_Shell.problems.find((problems_Task) => problems_Task.id_Task === id_Task) ?? {
    id_Task,
    problems: [],
    ids_Fixing: [],
    paths_Fixing: []
  }
}

interface _Api___handle__Result_Host_<Kind extends _Result_Shell_["kind"]> {
  host: _Host_
  result_Shell: Extract<
    _Result_Shell_,
    __BASE_Result_Shell_<Kind>
  >
}

function handle__Result_Host<Kind extends _Result_Shell_["kind"]>({
  host,
  result_Shell
}: _Api___handle__Result_Host_<Kind>): void {
  const handle = HANDLERMAP__RESULT_HOST[result_Shell.kind]
  handle({
    host,
    result_Shell
  })
}

type _HandlerMap__Result_Host_ = {
  [Kind in _Result_Shell_["kind"]]: (api_Handler: _Api___handle__Result_Host_<Kind>) => void
}

const HANDLERMAP__RESULT_HOST: _HandlerMap__Result_Host_ = {
  DONE: () => {},
  DECLINED: ({
    host,
    result_Shell
  }) => {
    host.decisions_Pending = []
    host.noticed({
      kind: "SAID",
      text: `Not done: ${result_Shell.reasons.join("; ")}.`
    })
  },
  KEPT: ({
    host,
    result_Shell
  }) => {
    host.target_Mode = {
      kind: "TASK",
      id: result_Shell.id_Task
    }
    host.notice = {
      kind: "SAID",
      text: `${result_Shell.id_Task_Ended} ended before your last change to it arrived, so your changes are kept as ${result_Shell.id_Task}: apply or discard them there.`
    }
    host.shown()
  }
}
