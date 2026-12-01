import {
  _TextEditor_,
  type _Setup_TextEditor_,
  type _Proposal_Host_,
  type _Range_Lines_,
  type _Reshape_Frame_,
  type _Asked_Host_,
  type __BASE_Asked_Host_
} from "../source/ui/editor/index.ts"
import {
  type _Model_TextEditor_,
  type _Stale_Source_,
  mergedOf__Frames,
  type _Frame_Head_,
  modelAfter__Command_Documents
} from "../source/core/documents/index.ts"
import {
  _Board_,
  COMPONENTMAP__VIEW_BOARD
} from "../source/ui/board/index.ts"
import {
  stampOf,
  type _State_Shell_,
  type _Mailbox_Shell_,
  _Shell_,
  type _Effect_Shell_,
  type __BASE_Effect_Shell_,
  isTakeable__Job,
  landingOf__Base,
  LANDING_NONE
} from "../source/core/shell/index.ts"
import {
  _Host_,
  PROPOSAL_YOURS
} from "../source/ui/host/index.ts"
import type { _Entry_Log_ } from "./example.ts"
import {
  seededOf__Example,
  type _About_Task_,
  type _Other_Task_,
  type _Resolved_Task_
} from "./tasks.ts"

export {
  hostedOf__Editor,
  handedBacksHosted,
  holdBack,
  letGo,
  editorsHosted,
  type _Editor_Hosted_,
  type _Other_Task_,
  type _Resolved_Task_
}

interface _Api___hostedOf__Editor_<State> {
  containerElement: HTMLElement
  setup: _Setup_TextEditor_<State>
  model_TextEditor: _Model_TextEditor_
  name_Document: string
  proposals: Array<_Proposal_Host_>
  stale: Array<_Stale_Source_>
  about_Task: _About_Task_
  tasks_Other: Array<_Other_Task_>
  tasks_Resolved: Array<_Resolved_Task_>
  containerElement_Board: HTMLElement
  files: Array<string>
  ranges_Frame: Array<_Range_Lines_>
  reshapes_Frame: Array<_Reshape_Frame_>
  isListening_Agent: boolean
  log: (entry: _Entry_Log_) => void
}

// the playground as a host: an editor of a document, and the board under
// it, told what to show by the host part, source/ui/host/, which keeps the
// editor's file and mode, makes what it and the board ask into the core's
// commands, and the core's state into what they draw; the core, the shell
// part, source/core/shell/, run here in the page, holding the project's
// tasks, by the tasks part, and the document, by the documents part,
// knowing nothing of the editor; the playground giving them what the
// example says, the task the playground's on and the project's others
// alike, open or resolved, its own task's changes on the document its head
// there, each request's words in it, and, the host's, each proposal's
// attributes; reporting what's asked, and what's done, each as it's told;
// and showing the board, hidden till the editor's footer is pressed, and
// hidden again when it's pressed again, as a host shows and hides a view.
// With no agent, the playground stands in for one, as the example says,
// listening or not, the footer saying which. A Start, at any scope, in any
// task, sets what's staged there going, a job, a proposal never revised by
// two at once. Listening, the stand-in takes each job from the core the
// moment it may, one at a time within a task, as any agent does, so it's
// drawn running, and hands it back a moment after it was started, or,
// seeded, after it took it, what's staged since left for the next; held,
// as the browser tests open the page, not till they let it go; a job
// behind another of its task's, the example's seeded at work and never
// done, waiting its turn, drawn waiting till that's stopped. Not
// listening, it takes nothing, and every job waits. A job's written on the
// document as it was when it started, its base, here the proposal's
// changes as they were then, as there's no agent to write others, and
// lands on the document as it is, carried across every edit since by the
// shell, so changes written before your edits are marked; a job stopped
// before then, its requests staged again, lands nothing. A request on no
// proposal, the document's own or the task's, in any task, answered with
// nothing to change, as there's no agent to propose one
function hostedOf__Editor<State>({
  containerElement,
  setup,
  model_TextEditor,
  name_Document,
  proposals,
  stale,
  about_Task,
  tasks_Other,
  tasks_Resolved,
  containerElement_Board,
  files,
  ranges_Frame,
  reshapes_Frame,
  isListening_Agent,
  log
}: _Api___hostedOf__Editor_<State>): _TextEditor_<State> {
  const seed = seededOf__Example({
    name_Document,
    model_TextEditor,
    proposals,
    stale,
    frames: mergedOf__Frames([
      ...ranges_Frame.map((range_Frame): _Frame_Head_ => ({
        kind: "PROPOSED",
        first: range_Frame.first - 1,
        last: range_Frame.last - 1
      })),
      ...reshapes_Frame.map((reshape_Frame): _Frame_Head_ => ({
        kind: "RESHAPED",
        first: reshape_Frame.range.first - 1,
        last: reshape_Frame.range.last - 1,
        lines_Yours: {
          first: reshape_Frame.range_Yours.first - 1,
          last: reshape_Frame.range_Yours.last - 1
        },
        why: reshape_Frame.why
      }))
    ]),
    about_Task,
    tasks_Other,
    tasks_Resolved,
    stamp: stampOf({
      by: "AGENT",
      at: Date.now()
    })
  })
  const model_Documents = modelAfter__Command_Documents({
    model_Documents: {
      documents: []
    },
    command: {
      kind: "OPEN",
      ending: "LF",
      path: name_Document,
      text: model_TextEditor.document,
      isPresent: true
    }
  })
  // what a Stop was asked at, the editor's or the board's, which the core,
  // knowing nothing of either, says nothing of when it reports what it put
  // back
  let kind_Stop = "TASK"
  // when each job the stand-in's given goes back, a moment after its Start
  const ats_Done = new Map<string, number>()
  // the ids of the requests its editor makes, counted, the same each time
  // an example opens, where a page makes them at random
  let count_Request = 0
  const delayOf = (id_Task: string) => id_Task === about_Task.id ? 1600 : 1500
  // the jobs the stand-in's taken and not yet handed back, and who's
  // waiting on it handing back every job it's taken, or could take, told as
  // the core changes and as it hands one back
  const ids_Taken = new Set<string>()
  let resolves_HandedBack: Array<() => void> = []
  const isHandedBack = () => ids_Taken.size === 0 && !(isListening_Agent && shell.model_Shell.jobs.some((job_Shell) => isTakeable__Job({
    jobs: shell.model_Shell.jobs,
    job: job_Shell
  })))
  const handedBackChecked = () => {
    if (!isHandedBack()) return
    const resolves = resolves_HandedBack
    resolves_HandedBack = []
    for (const resolve of resolves) resolve()
  }
  // the mailbox as the stand-in leaves it: a wait open for a job the whole
  // time where it listens, none where it doesn't; and, while it listens, a
  // wait open on each job being worked on with a question of its own open,
  // as an agent that can't go on without your answer does, a seed's asking
  // job among them
  const at_Called = Date.now()
  const mailboxOf = (state_Shell: _State_Shell_): _Mailbox_Shell_ => isListening_Agent
    ? {
      waits: 1,
      called: at_Called,
      waits_Job: state_Shell.jobs.flatMap((job_Shell) => job_Shell.state.kind === "BEING_WORKED_ON" && (state_Shell.model_Tasks.tasks.find((task) => task.id === job_Shell.id_Task)?.questions ?? []).some((question) => job_Shell.ids_Question.includes(question.id) && question.state.kind === "OPEN")
        ? [job_Shell.id]
        : [])
    }
    : {
      waits: 0,
      called: 0,
      waits_Job: []
    }
  const shell: _Shell_ = new _Shell_({
    model_Shell: {
      model_Tasks: seed.model_Tasks,
      model_Documents,
      jobs: seed.jobs,
      renames: [],
      bases_Edit: new Map()
    },
    clock: () => Date.now(),
    observers: [
      {
        changed: (state_Shell) => {
          handedBackChecked()
          host.heard({
            state_Shell,
            files,
            mailbox: mailboxOf(state_Shell),
            at: Date.now(),
            count_Edit: host.count_Sent
          })
          if (!isListening_Agent) return
          queueMicrotask(() => {
            for (const job_Shell of shell.model_Shell.jobs) {
              if (!isTakeable__Job({
                jobs: shell.model_Shell.jobs,
                job: job_Shell
              })) continue
              ids_Taken.add(job_Shell.id)
              shell.handle({
                kind: "TAKE",
                id_Job: job_Shell.id,
                note: ""
              })
              setTimeout(
                () => handedBackOrHeld(() => {
                  const task = shell.taskOf(job_Shell.id_Task)
                  ids_Taken.delete(job_Shell.id)
                  shell.handle({
                    kind: "HAND_BACK",
                    id_Job: job_Shell.id,
                    landing: task === undefined
                      ? LANDING_NONE
                      : landingOf__Base({
                        task,
                        job_Shell
                      })
                  })
                  handedBackChecked()
                }),
                Math.max(
                  0,
                  (ats_Done.get(job_Shell.id) ?? Date.now() + delayOf(job_Shell.id_Task)) - Date.now()
                )
              )
            }
          })
        },
        effected: (effect_Shell) => effected__Playground({
          effectMap: {
            STARTED: ({
              job_Shell
            }) => {
              const isOwn = job_Shell.id_Task === about_Task.id
              if (isOwn) {
                log({
                  revising: [
                    ...job_Shell.sources,
                    ...job_Shell.requests.some((request) => request.aim.kind === "DOCUMENT") ? ["document"] : [],
                    ...job_Shell.requests.some((request) => request.aim.kind === "TASK") ? ["task"] : []
                  ].join(", "),
                  requests: job_Shell.requests.length
                })
              }
              ats_Done.set(
                job_Shell.id,
                Date.now() + delayOf(job_Shell.id_Task)
              )
            },
            LANDED: ({
              landing_Job
            }) => {
              if (landing_Job.job_Shell.id_Task !== about_Task.id || landing_Job.sources.length + landing_Job.ids_Addressed.length === 0) return
              log({
                revised: [
                  ...landing_Job.sources,
                  ...landing_Job.ids_Addressed.length === 0 ? [] : ["document"]
                ].join(", ")
              })
            },
            STOPPED: ({
              stop_Shell
            }) => {
              if (stop_Shell.id_Task !== about_Task.id) return
              log({
                stopped: kind_Stop,
                requests: stop_Shell.ids_Request.length
              })
            },
            ENDED: () => {}
          },
          effect_Shell
        })
      }
    ]
  })
  const host: _Host_ = new _Host_({
    name_Document,
    target_Mode: {
      kind: "TASK",
      id: about_Task.id
    },
    files,
    mailbox: mailboxOf(shell.state()),
    at: Date.now(),
    attributes: seed.attributes_Own,
    state_Shell: shell.state(),
    idOf__Request_New: () => {
      count_Request += 1
      return `r-${count_Request}`
    },
    observers: [
      {
        sent: (command_Shell) => {
          host.resulted(shell.handle(command_Shell))
        },
        // the playground has one document an example, so a file asked for,
        // reported, opens nothing
        opening: () => {},
        gone: () => {},
        shown: (update_Host) => editor.update(update_Host),
        boarded: (update_Board) => board.update(update_Board)
      }
    ]
  })
  const shown_Host = host.showing()
  if (shown_Host === undefined) throw new Error(`${name_Document} isn't kept`)
  const editor: _TextEditor_<State> = new _TextEditor_({
    containerElement,
    setup,
    model_TextEditor: shown_Host.update_Host.model_TextEditor,
    name_Document,
    proposals: shown_Host.update_Host.proposals,
    mode: shown_Host.update_Host.mode,
    tasks: shown_Host.update_Host.tasks,
    files,
    rounds_Landed: shown_Host.update_Host.rounds_Landed,
    isListening_Agent: shown_Host.update_Host.isListening_Agent,
    notice: shown_Host.update_Host.notice,
    source_Yours: PROPOSAL_YOURS.source,
    ranges_Frame: shown_Host.update_Host.ranges_Frame,
    reshapes_Frame: shown_Host.update_Host.reshapes_Frame,
    observers: [
      {
        applied: (applied_Edit) => {
          host.edited(applied_Edit)
          log({
            edited: applied_Edit.request_Edit.kind,
            proposals: applied_Edit.sources_Changed.join(", "),
            document: applied_Edit.isChanged_Document
          })
        },
        asked: (asked_Host) => {
          if (asked_Host.kind === "STOP") kind_Stop = asked_Host.scope.kind
          logged__Asked_Host({
            asked_Host,
            host,
            shell,
            id_Task_Own: about_Task.id,
            containerElement_Board,
            log
          })
          host.asked(asked_Host)
        }
      }
    ]
  })
  const board: _Board_ = new _Board_({
    containerElement: containerElement_Board,
    componentMap: COMPONENTMAP__VIEW_BOARD,
    tasks: shown_Host.update_Board.tasks,
    paths_Shown: shown_Host.update_Board.paths_Shown,
    observers: [
      {
        asked: (asked_Board) => {
          log({
            board: asked_Board.kind,
            tasks: asked_Board.kind === "COLLECT" ? asked_Board.ids.join(", ") : asked_Board.kind === "NEW_TASK" ? null : asked_Board.id
          })
          if (asked_Board.kind === "STOP") kind_Stop = "TASK"
          if (asked_Board.kind === "NEW_TASK") editor.asked_NewTask()
          host.askedBoard(asked_Board)
        }
      }
    ]
  })
  handedBacksHosted.push(() => {
    if (isHandedBack()) return Promise.resolve()
    const {
      promise,
      resolve
    } = Promise.withResolvers<void>()
    resolves_HandedBack.push(resolve)
    return promise
  })
  editorsHosted.push(editor)
  return editor
}

// each host's stand-in agent, as it says it's handed back every job it's
// taken or could take
const handedBacksHosted: Array<() => Promise<void>> = []

// whether the stand-in agents hold back the jobs they're done with: free,
// each handed back as its time comes; held, those done kept, in the order
// they were done, till they're let go, for the browser tests to see a job
// under way, or two at once, however long the page takes to start them
type _Hold_StandIn_ = _FREE_Hold_StandIn_ | _HELD_Hold_StandIn_

interface __BASE_Hold_StandIn_<Kind extends string> {
  kind: Kind
}

interface _FREE_Hold_StandIn_ extends __BASE_Hold_StandIn_<"FREE"> {}

interface _HELD_Hold_StandIn_ extends __BASE_Hold_StandIn_<"HELD"> {
  handBacks: Array<() => void>
}

let hold_StandIn: _Hold_StandIn_ = {
  kind: "FREE"
}

function handedBackOrHeld(
  handBack: () => void
): void {
  if (hold_StandIn.kind === "FREE") {
    handBack()
    return
  }
  hold_StandIn = {
    kind: "HELD",
    handBacks: [
      ...hold_StandIn.handBacks,
      handBack
    ]
  }
}

function holdBack(): void {
  if (hold_StandIn.kind === "HELD") return
  hold_StandIn = {
    kind: "HELD",
    handBacks: []
  }
}

// each job held handed back at once, in the order they were done; those not
// yet done, as their time comes
function letGo(): void {
  if (hold_StandIn.kind === "FREE") return
  const handBacks = hold_StandIn.handBacks
  hold_StandIn = {
    kind: "FREE"
  }
  for (const handBack of handBacks) handBack()
}

// each editor hosted, for the playground to wait on all of them coming to
// rest or settling, and to say which hasn't
const editorsHosted: Array<_Editor_Hosted_> = []

interface _Editor_Hosted_ {
  stilled: () => Promise<void>
  settled: () => Promise<void>
  unsettled: () => Array<string>
  name_Document: string
}

interface _Api___logged__Asked_Host_<Kind extends _Asked_Host_["kind"]> {
  asked_Host: Extract<
    _Asked_Host_,
    __BASE_Asked_Host_<Kind>
  >
  host: _Host_
  shell: _Shell_
  id_Task_Own: string
  containerElement_Board: HTMLElement
  log: (entry: _Entry_Log_) => void
}

// what the editor asks reported, as it's asked, before the shell takes it:
// a Start or a Stop in another task than the playground's, which reports
// its own as what they set going and put back; and the board shown or
// hidden, as a host shows and hides a view
function logged__Asked_Host<Kind extends _Asked_Host_["kind"]>({
  asked_Host,
  host,
  shell,
  id_Task_Own,
  containerElement_Board,
  log
}: _Api___logged__Asked_Host_<Kind>): void {
  const logged = logMap_Asked[asked_Host.kind]
  logged({
    asked_Host,
    host,
    shell,
    id_Task_Own,
    containerElement_Board,
    log
  })
}

type _LogMap__Asked_Host_ = {
  [Kind in _Asked_Host_["kind"]]: (api_Logged: _Api___logged__Asked_Host_<Kind>) => void
}

const logMap_Asked: _LogMap__Asked_Host_ = {
  DISMISS_NOTICE: ({
    log
  }) => log({
    dismissed: "notice"
  }),
  ACTION: ({
    asked_Host,
    log
  }) => log({
    asked: asked_Host.command,
    proposal: asked_Host.source,
    notes: asked_Host.notes,
    words: asked_Host.reference?.text ?? null
  }),
  REQUEST: ({
    asked_Host,
    log
  }) => log({
    requested: asked_Host.notes,
    words: asked_Host.aim.reference?.text ?? null
  }),
  DRAFT_TASK: ({
    asked_Host,
    log
  }) => log({
    drafted: asked_Host.notes,
    words: asked_Host.reference?.text ?? null,
    starting: asked_Host.isStarting
  }),
  EDIT: ({
    asked_Host,
    log
  }) => log({
    edited: asked_Host.id,
    proposal: asked_Host.source,
    notes: asked_Host.notes
  }),
  ANSWER: ({
    asked_Host,
    log
  }) => log({
    answered: asked_Host.id,
    proposal: asked_Host.source,
    text: asked_Host.text
  }),
  ANSWER_LEVEL: ({
    asked_Host,
    log
  }) => log({
    answered_Level: asked_Host.id,
    text: asked_Host.text
  }),
  REMOVE: ({
    asked_Host,
    log
  }) => log({
    removed: asked_Host.id,
    proposal: asked_Host.source
  }),
  DISMISS: ({
    asked_Host,
    log
  }) => log({
    dismissed: asked_Host.id,
    proposal: asked_Host.source
  }),
  START: ({
    asked_Host,
    host,
    id_Task_Own,
    log
  }) => {
    const task = host.taskIn()
    if (task === undefined || task.id === id_Task_Own) return
    log({
      started: asked_Host.scope.kind,
      task: task.id
    })
  },
  STOP: ({
    asked_Host,
    host,
    id_Task_Own,
    log
  }) => {
    const task = host.taskIn()
    if (task === undefined || task.id === id_Task_Own) return
    log({
      stopped: asked_Host.scope.kind,
      task: task.id
    })
  },
  TASK: ({
    asked_Host,
    log
  }) => log({
    task: asked_Host.command
  }),
  END: ({
    asked_Host,
    host,
    log
  }) => log({
    ended: asked_Host.end,
    task: host.taskIn()?.id ?? null
  }),
  SWITCH: ({
    asked_Host,
    log
  }) => log({
    switched: asked_Host.target.kind === "TASK" ? asked_Host.target.id : asked_Host.target.kind
  }),
  OPEN_FILE: ({
    asked_Host,
    log
  }) => log({
    opened: asked_Host.path
  }),
  SHOW_BOARD: ({
    containerElement_Board,
    log
  }) => {
    containerElement_Board.hidden = false
    log({
      board: "shown"
    })
  },
  TOGGLE_BOARD: ({
    containerElement_Board,
    log
  }) => {
    containerElement_Board.hidden = !containerElement_Board.hidden
    log({
      board: containerElement_Board.hidden ? "hidden" : "shown"
    })
  },
  RERUN: ({
    asked_Host,
    host,
    shell,
    log
  }) => {
    const task = host.taskIn()
    if (task === undefined) return
    log({
      rerun: asked_Host.source,
      requests: shell.requestsOf__Rerun({
        id_Task: task.id,
        source: asked_Host.source
      }).length
    })
  },
  SETTLE: ({
    asked_Host,
    log
  }) => log({
    settled: asked_Host.source,
    way: asked_Host.way
  }),
  FRAMES: ({
    asked_Host,
    log
  }) => log({
    framed: asked_Host.ranges.map((range_Lines) => `${range_Lines.first}–${range_Lines.last}`).join(", ")
  })
}

// what the shell sets going, each kind heard by its own entry, the stand-in
// agent's way of following its jobs
interface _Api___effected__Playground_<Kind extends _Effect_Shell_["kind"]> {
  effectMap: _EffectMap__Playground_
  effect_Shell: Extract<
    _Effect_Shell_,
    __BASE_Effect_Shell_<Kind>
  >
}

function effected__Playground<Kind extends _Effect_Shell_["kind"]>({
  effectMap,
  effect_Shell
}: _Api___effected__Playground_<Kind>): void {
  const effected = effectMap[effect_Shell.kind]
  effected(effect_Shell)
}

type _EffectMap__Playground_ = {
  [Kind in _Effect_Shell_["kind"]]: (effect_Shell: Extract<
    _Effect_Shell_,
    __BASE_Effect_Shell_<Kind>
  >) => void
}
