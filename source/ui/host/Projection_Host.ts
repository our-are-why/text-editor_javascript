import type {
  _Task_Host_,
  _Request_Task_,
  _Counts_Proposals_,
  _State_Proposal_,
  _Counts_Requests_,
  _Proposal_Host_,
  _Request_Host_,
  _Thread_Task_,
  _Thread_Host_,
  _Attributes_Element_,
  _Decision_Proposal_,
  _Action_Item_,
  _Standing_Task_,
  _Landed_Round_,
  _Scope_Work_,
  __BASE_Scope_Work_,
  _State_Task_,
  _Status_Request_,
  _Status_Thread_
} from "../editor/index.ts"
import type { _Task_Board_ } from "../board/index.ts"
import {
  pathsOf__Task,
  stateOf__Task,
  countsOf__Task,
  questionOf__Request,
  questionOf__Thread,
  type _Task_Tasks_,
  type _Request_Tasks_,
  type _Thread_Tasks_,
  type _Status_Request_Tasks_,
  type _Scope_Tasks_,
  type _Words_Aim_,
  type _Aim_Request_Tasks_
} from "../../core/tasks/index.ts"
import type {
  _Stale_Source_,
  _Selected_Text_
} from "../../core/documents/index.ts"
import {
  waitingOf__Task,
  jobOf__Request,
  type _Job_Shell_
} from "../../core/shell/index.ts"

export {
  taskHostOf__Task,
  stateHostOf__Task,
  type _Api___stateHostOf__Task_,
  countsAgentOf__Task,
  type _Api___countsAgentOf__Task_,
  type _Counts_Agent_,
  statusHostOf__Request,
  type _Api___statusHostOf__Request_,
  type _Standing_Request_,
  standingHostOf__Request,
  type _StandingMap__Status_Request_Tasks_,
  STANDINGMAP__STATUS_REQUEST_TASKS,
  standingWithAgentOf__Job,
  type _Api___standingWithAgentOf__Job_,
  atsNextOf__Standings,
  type _Api___atsNextOf__Standings_,
  MS_QUIET__JOB,
  type _Api___taskHostOf__Task_,
  referenceOf__Words,
  type _Api___referenceOf__Words_,
  countsOf__Proposals_Path,
  type _Api___countsOf__Proposals_Path_,
  countsOf__Requests_Path,
  type _Api___countsOf__Requests_Path_,
  pathOf__Request,
  type _Api___pathOf__Request_,
  proposalsHostOf__Task,
  type _Api___proposalsHostOf__Task_,
  type _Content_Task_,
  PROPOSAL_YOURS,
  SHOWNMAP_STATE,
  type _ShownMap__State_,
  type _Shown_State_,
  ACTIONS_REVIEW,
  ACTIONS_REOPEN,
  ACTIONS_DISMISS,
  standingOf__Tasks,
  type _Api___standingOf__Tasks_,
  boardedOf__Tasks,
  type _Api___boardedOf__Tasks_,
  roundsOf__Stale,
  type _Api___roundsOf__Stale_,
  scopeOf__Work,
  type _Api___scopeOf__Work_,
  type _ScopeMap__Kind_Work_,
  SCOPEMAP_WORK,
  aimOf__Reference,
  type _Api___aimOf__Reference_,
  wordsOf__Reference,
  type _Api___wordsOf__Reference_
}

interface _Api___taskHostOf__Task_ {
  task: _Task_Tasks_
  name_Document: string
  jobs: Array<_Job_Shell_>
  ids_Job_Awaited: Array<string>
  at: number
}

function taskHostOf__Task({
  task,
  name_Document,
  jobs,
  ids_Job_Awaited,
  at
}: _Api___taskHostOf__Task_): _Task_Host_ {
  const paths = pathsOf__Task({
    task
  })
  const paths_Ordered = paths.includes(name_Document)
    ? [
      name_Document,
      ...paths.filter((path) => path !== name_Document)
    ]
    : paths
  const count_Waiting = (path: string) => waitingOf__Task({
    task,
    path
  }).length
  const count_Waiting_Task = paths.reduce(
    (
      sum,
      path
    ) => sum + count_Waiting(path),
    0
  )
  const count_Waiting_Here = count_Waiting(name_Document)
  return {
    id: task.id,
    name: task.name,
    state: stateHostOf__Task({
      task,
      jobs,
      at
    }),
    summary: task.summary,
    reason: "",
    documents: paths_Ordered.map((path) => ({
      name: path,
      counts_Proposals: countsOf__Proposals_Path({
        task,
        path
      }),
      counts_Requests: countsOf__Requests_Path({
        task,
        path,
        jobs,
        at
      }),
      isShown: path === name_Document,
      actions: count_Waiting(path) === 0
        ? []
        : [
          {
            command: path === name_Document ? "accept-here" : `accept-in:${path}`,
            label: `Accept all (${count_Waiting(path)})`,
            section: "PROPOSALS"
          }
        ]
    })),
    summary_Document: task.summaries_Document.find((summary_Document) => summary_Document.path === name_Document)?.summary ?? "",
    requests: task.requests.flatMap((request): Array<_Request_Task_> => request.aim.kind === "TASK" || (request.aim.kind === "DOCUMENT" && request.aim.path === name_Document)
      ? [
        {
          id: request.id,
          notes: request.notes,
          aim: {
            kind: request.aim.kind,
            reference: referenceOf__Words({
              words: request.aim.words
            })
          },
          ...standingHostOf__Request({
            task,
            request,
            jobs,
            at
          }),
          sources_Answering: request.status.kind === "ADDRESSED" && request.status.answer.kind === "PROPOSALS" ? request.status.answer.ids_Proposal : [],
          turns: request.turns.map((turn) => ({
            kind: turn.kind,
            text: turn.text
          })),
          isAwaited: ids_Job_Awaited.includes(jobOf__Request({
            jobs,
            id_Task: task.id,
            id_Request: request.id
          })?.id ?? "")
        }
      ]
      : []),
    threads: task.threads.flatMap((thread): Array<_Thread_Task_> => thread.level.kind === "TASK" || (thread.level.kind === "DOCUMENT" && thread.level.path === name_Document)
      ? [
        {
          ...threadHostOf__Thread({
            task,
            thread,
            jobs,
            ids_Job_Awaited,
            at
          }),
          level: thread.level.kind
        }
      ]
      : []),
    actions: count_Waiting_Task === 0
      ? []
      : [
        {
          command: "accept-task",
          label: `Accept all (${count_Waiting_Task})`,
          section: "PROPOSALS"
        }
      ],
    actions_Document: count_Waiting_Here === 0
      ? []
      : [
        {
          command: "accept-here",
          label: `Accept all (${count_Waiting_Here})`,
          section: "PROPOSALS"
        }
      ]
  }
}

interface _Api___threadHostOf__Thread_ {
  task: _Task_Tasks_
  thread: _Thread_Tasks_
  jobs: Array<_Job_Shell_>
  ids_Job_Awaited: Array<string>
  at: number
}

function threadHostOf__Thread({
  task,
  thread,
  jobs,
  ids_Job_Awaited,
  at
}: _Api___threadHostOf__Thread_): _Thread_Host_ {
  const job_Shell = jobOf__Thread({
    task,
    thread,
    jobs
  })
  return {
    id: thread.id,
    turns: thread.turns.map((turn) => ({
      kind: turn.kind,
      text: turn.text
    })),
    status: statusHostOf__Thread({
      task,
      thread,
      jobs,
      at
    }),
    isAwaited: job_Shell !== undefined && ids_Job_Awaited.includes(job_Shell.id)
  }
}

interface _Api___jobOf__Thread_ {
  task: _Task_Tasks_
  thread: _Thread_Tasks_
  jobs: Array<_Job_Shell_>
}

function jobOf__Thread({
  task,
  thread,
  jobs
}: _Api___jobOf__Thread_): _Job_Shell_ | undefined {
  return jobs.find((job) => job.id_Task === task.id && job.ids_Thread.includes(thread.id))
}

interface _Api___statusHostOf__Thread_ {
  task: _Task_Tasks_
  thread: _Thread_Tasks_
  jobs: Array<_Job_Shell_>
  at: number
}

function statusHostOf__Thread({
  task,
  thread,
  jobs,
  at
}: _Api___statusHostOf__Thread_): _Status_Thread_ {
  return questionOf__Thread({
    thread
  }) === undefined
    ? "ANSWERED"
    : isBlocking__Job({
      job_Shell: jobOf__Thread({
        task,
        thread,
        jobs
      }),
      at
    })
      ? "QUESTION"
      : "UNANSWERED"
}

interface _Api___isBlocking__Job_ {
  job_Shell: _Job_Shell_ | undefined
  at: number
}

function isBlocking__Job({
  job_Shell,
  at
}: _Api___isBlocking__Job_): boolean {
  return (job_Shell === undefined || job_Shell.state.kind === "BEING_WORKED_ON") && standingWithAgentOf__Job({
    job_Shell,
    at
  }).status === "RUNNING"
}

interface _Api___stateHostOf__Task_ {
  task: _Task_Tasks_
  jobs: Array<_Job_Shell_>
  at: number
}

function stateHostOf__Task({
  task,
  jobs,
  at
}: _Api___stateHostOf__Task_): _State_Task_ {
  const state = stateOf__Task({
    task
  })
  if (state !== "WORKING") return state
  const counts_Agent = countsAgentOf__Task({
    task,
    jobs,
    at
  })
  return counts_Agent.count_Running > 0
    ? "WORKING"
    : counts_Agent.count_Questions > 0
      ? "YOUR_TURN"
      : counts_Agent.count_Quiet > 0
        ? "QUIET"
        : "WAITING"
}

interface _Api___countsAgentOf__Task_ {
  task: _Task_Tasks_
  jobs: Array<_Job_Shell_>
  at: number
}

interface _Counts_Agent_ {
  count_Running: number
  count_Questions: number
  count_Quiet: number
  count_Waiting: number
}

function countsAgentOf__Task({
  task,
  jobs,
  at
}: _Api___countsAgentOf__Task_): _Counts_Agent_ {
  const statuses = task.requests.map((request) => statusHostOf__Request({
    task,
    request,
    jobs,
    at
  }))
  return {
    count_Running: statuses.filter((status) => status === "RUNNING").length,
    count_Questions: statuses.filter((status) => status === "QUESTION").length + task.threads.filter((thread) => statusHostOf__Thread({
      task,
      thread,
      jobs,
      at
    }) === "QUESTION").length,
    count_Quiet: statuses.filter((status) => status === "QUIET").length,
    count_Waiting: statuses.filter((status) => status === "WAITING").length
  }
}

interface _Api___statusHostOf__Request_ {
  task: _Task_Tasks_
  request: _Request_Tasks_
  jobs: Array<_Job_Shell_>
  at: number
}

function statusHostOf__Request({
  task,
  request,
  jobs,
  at
}: _Api___statusHostOf__Request_): _Status_Request_ {
  return standingHostOf__Request({
    task,
    request,
    jobs,
    at
  }).status
}

interface _Standing_Request_ {
  status: _Status_Request_
  minutes_Quiet: number
  isBehind_Question: boolean
}

function standingHostOf__Request({
  task,
  request,
  jobs,
  at
}: _Api___statusHostOf__Request_): _Standing_Request_ {
  const standingOf = STANDINGMAP__STATUS_REQUEST_TASKS[request.status.kind]
  return standingOf({
    task,
    request,
    jobs,
    at
  })
}

type _StandingMap__Status_Request_Tasks_ = {
  [Kind in _Status_Request_Tasks_["kind"]]: (api_Standing: _Api___statusHostOf__Request_) => _Standing_Request_
}

const STANDINGMAP__STATUS_REQUEST_TASKS: _StandingMap__Status_Request_Tasks_ = {
  STAGED: () => ({
    status: "STAGED",
    minutes_Quiet: 0,
    isBehind_Question: false
  }),
  WITH_AGENT: ({
    task,
    request,
    jobs,
    at
  }) => {
    const job_Shell = jobOf__Request({
      jobs,
      id_Task: task.id,
      id_Request: request.id
    })
    if (questionOf__Request({
      request
    }) !== undefined && isBlocking__Job({
      job_Shell,
      at
    })) {
      return {
        status: "QUESTION",
        minutes_Quiet: 0,
        isBehind_Question: false
      }
    }
    const standing = standingWithAgentOf__Job({
      job_Shell,
      at
    })
    return {
      ...standing,
      isBehind_Question: standing.status === "WAITING" && jobs.some((job_Each) => job_Each.id_Task === task.id && job_Each.state.kind === "BEING_WORKED_ON" && isBlocking__Job({
        job_Shell: job_Each,
        at
      }) && isAsking__Job({
        task,
        job_Shell: job_Each
      }))
    }
  },
  ADDRESSED: () => ({
    status: "ADDRESSED",
    minutes_Quiet: 0,
    isBehind_Question: false
  })
}

interface _Api___isAsking__Job_ {
  task: _Task_Tasks_
  job_Shell: _Job_Shell_
}

function isAsking__Job({
  task,
  job_Shell
}: _Api___isAsking__Job_): boolean {
  return task.requests.some((request) => job_Shell.requests.some((request_Job) => request_Job.id === request.id) && questionOf__Request({
    request
  }) !== undefined) || task.threads.some((thread) => job_Shell.ids_Thread.includes(thread.id) && questionOf__Thread({
    thread
  }) !== undefined)
}

interface _Api___standingWithAgentOf__Job_ {
  job_Shell: _Job_Shell_ | undefined
  at: number
}

function standingWithAgentOf__Job({
  job_Shell,
  at
}: _Api___standingWithAgentOf__Job_): _Standing_Request_ {
  if (job_Shell?.state.kind === "QUEUED") {
    return {
      status: "WAITING",
      minutes_Quiet: 0,
      isBehind_Question: false
    }
  }
  const ms_Quiet = job_Shell?.state.kind === "BEING_WORKED_ON" ? at - job_Shell.state.heard : 0
  return ms_Quiet < MS_QUIET__JOB
    ? {
      status: "RUNNING",
      minutes_Quiet: 0,
      isBehind_Question: false
    }
    : {
      status: "QUIET",
      minutes_Quiet: Math.floor(ms_Quiet / 60_000),
      isBehind_Question: false
    }
}

interface _Api___atsNextOf__Standings_ {
  jobs: Array<_Job_Shell_>
  at: number
}

function atsNextOf__Standings({
  jobs,
  at
}: _Api___atsNextOf__Standings_): Array<number> {
  return jobs.flatMap((job_Shell) => {
    if (job_Shell.state.kind !== "BEING_WORKED_ON") return []
    const ms_Quiet = at - job_Shell.state.heard
    return [
      job_Shell.state.heard + (ms_Quiet < MS_QUIET__JOB ? MS_QUIET__JOB : (Math.floor(ms_Quiet / 60_000) + 1) * 60_000)
    ]
  })
}

const MS_QUIET__JOB = 5 * 60_000

interface _Api___referenceOf__Words_ {
  words: _Words_Aim_
}

function referenceOf__Words({
  words
}: _Api___referenceOf__Words_): _Selected_Text_ | null {
  return words.kind === "QUOTED"
    ? {
      pieces: words.pieces,
      text: words.text,
      side: words.side
    }
    : null
}

interface _Api___countsOf__Proposals_Path_ {
  task: _Task_Tasks_
  path: string
}

function countsOf__Proposals_Path({
  task,
  path
}: _Api___countsOf__Proposals_Path_): _Counts_Proposals_ {
  const states = task.proposals.filter((proposal) => proposal.path === path).map((proposal): _State_Proposal_ => {
    const statuses = task.requests.flatMap((request) => request.aim.kind === "PROPOSAL" && request.aim.id_Proposal === proposal.id ? [request.status.kind] : [])
    return proposal.decision !== "OPEN"
      ? proposal.decision
      : statuses.includes("WITH_AGENT")
        ? "REVISING"
        : statuses.includes("STAGED")
          ? "REQUESTED"
          : "OPEN"
  })
  const countOf = (state: _State_Proposal_) => states.filter((state_Each) => state_Each === state).length
  return {
    OPEN: countOf("OPEN"),
    REQUESTED: countOf("REQUESTED"),
    REVISING: countOf("REVISING"),
    ACCEPTED: countOf("ACCEPTED"),
    REJECTED: countOf("REJECTED"),
    WITHDRAWN: countOf("WITHDRAWN")
  }
}

interface _Api___countsOf__Requests_Path_ {
  task: _Task_Tasks_
  path: string
  jobs: Array<_Job_Shell_>
  at: number
}

function countsOf__Requests_Path({
  task,
  path,
  jobs,
  at
}: _Api___countsOf__Requests_Path_): _Counts_Requests_ {
  const statuses = task.requests
    .filter((request) => pathOf__Request({
      task,
      request
    }) === path)
    .map((request) => statusHostOf__Request({
      task,
      request,
      jobs,
      at
    }))
  return {
    STAGED: statuses.filter((status) => status === "STAGED").length,
    WAITING: statuses.filter((status) => status === "WAITING").length,
    RUNNING: statuses.filter((status) => status === "RUNNING").length,
    QUESTION: statuses.filter((status) => status === "QUESTION").length,
    QUIET: statuses.filter((status) => status === "QUIET").length
  }
}

interface _Api___pathOf__Request_ {
  task: _Task_Tasks_
  request: _Request_Tasks_
}

function pathOf__Request({
  task,
  request
}: _Api___pathOf__Request_): string | null {
  const aim = request.aim
  return aim.kind === "DOCUMENT"
    ? aim.path
    : aim.kind === "PROPOSAL"
      ? task.proposals.find((proposal) => proposal.id === aim.id_Proposal)?.path ?? null
      : null
}

interface _Api___proposalsHostOf__Task_ {
  task: _Task_Tasks_
  content: _Content_Task_
  name_Document: string
  jobs: Array<_Job_Shell_>
  ids_Job_Awaited: Array<string>
  at: number
}

function proposalsHostOf__Task({
  task,
  content,
  name_Document,
  jobs,
  ids_Job_Awaited,
  at
}: _Api___proposalsHostOf__Task_): Array<_Proposal_Host_> {
  return [
    PROPOSAL_YOURS,
    ...task.proposals
      .filter((proposal) => proposal.path === name_Document && !content.sources_Dismissed.has(proposal.id))
      .map((proposal) => ({
        source: proposal.id,
        title: proposal.title,
        state: proposal.decision,
        effect: proposal.effect,
        status: SHOWNMAP_STATE[proposal.decision].status,
        rationale: proposal.rationale,
        requests: task.requests.flatMap((request): Array<_Request_Host_> => request.aim.kind === "PROPOSAL" && request.aim.id_Proposal === proposal.id && request.status.kind !== "ADDRESSED"
          ? [
            {
              id: request.id,
              notes: request.notes,
              reference: referenceOf__Words({
                words: request.aim.words
              }),
              ...standingHostOf__Request({
                task,
                request,
                jobs,
                at
              }),
              turns: request.turns.map((turn) => ({
                kind: turn.kind,
                text: turn.text
              })),
              isAwaited: ids_Job_Awaited.includes(jobOf__Request({
                jobs,
                id_Task: task.id,
                id_Request: request.id
              })?.id ?? "")
            }
          ]
          : []),
        threads: task.threads.flatMap((thread) => thread.level.kind === "PROPOSAL" && thread.level.id_Proposal === proposal.id
          ? [
            threadHostOf__Thread({
              task,
              thread,
              jobs,
              ids_Job_Awaited,
              at
            })
          ]
          : []),
        actions: SHOWNMAP_STATE[proposal.decision].actions,
        attributes: content.attributes.get(proposal.id) ?? {}
      }))
  ]
}

interface _Content_Task_ {
  attributes: Map<string, _Attributes_Element_>
  sources_Dismissed: Set<string>
}

const PROPOSAL_YOURS: _Proposal_Host_ = {
  source: "yours",
  title: "Your edits",
  state: "OPEN",
  effect: { kind: "CHANGE" as const },
  status: "",
  rationale: "",
  requests: [],
  threads: [],
  actions: [],
  attributes: {}
}

type _ShownMap__State_ = {
  [Decision in _Decision_Proposal_]: _Shown_State_
}

interface _Shown_State_ {
  status: string
  actions: Array<_Action_Item_>
}

const ACTIONS_REVIEW: Array<_Action_Item_> = [
  {
    command: "accept",
    label: "Accept",
    stateAfter: "ACCEPTED"
  },
  {
    command: "reject",
    label: "Reject",
    stateAfter: "REJECTED"
  },
  {
    command: "revise",
    label: "Revise",
    stateAfter: "REQUESTED"
  }
]

const ACTIONS_REOPEN: Array<_Action_Item_> = [
  {
    command: "reopen",
    label: "Reopen",
    stateAfter: "OPEN"
  }
]

const ACTIONS_DISMISS: Array<_Action_Item_> = [
  {
    command: "dismiss",
    label: "Dismiss",
    stateAfter: null
  }
]

const SHOWNMAP_STATE: _ShownMap__State_ = {
  OPEN: {
    status: "",
    actions: ACTIONS_REVIEW
  },
  ACCEPTED: {
    status: "Accepted",
    actions: ACTIONS_REOPEN
  },
  REJECTED: {
    status: "Rejected",
    actions: ACTIONS_REOPEN
  },
  WITHDRAWN: {
    status: "Withdrawn",
    actions: ACTIONS_DISMISS
  }
}

interface _Api___standingOf__Tasks_ {
  task: _Task_Tasks_
  name_Document: string
  jobs: Array<_Job_Shell_>
  ids_Job_Awaited: Array<string>
  at: number
}

function standingOf__Tasks({
  task,
  name_Document,
  jobs,
  ids_Job_Awaited,
  at
}: _Api___standingOf__Tasks_): _Standing_Task_ {
  const counts = countsOf__Task({
    task
  })
  const counts_Agent = countsAgentOf__Task({
    task,
    jobs,
    at
  })
  return {
    id: task.id,
    name: task.name,
    state: stateHostOf__Task({
      task,
      jobs,
      at
    }),
    isOnDocument: pathsOf__Task({
      task
    }).includes(name_Document),
    count_Undecided: counts.count_Undecided,
    count_Conflicts: counts.count_Conflicts,
    count_Staged: counts.count_Staged,
    count_Running: counts_Agent.count_Running,
    count_Questions: counts_Agent.count_Questions,
    count_Quiet: counts_Agent.count_Quiet,
    count_Waiting: counts_Agent.count_Waiting,
    count_Awaited: jobs.filter((job_Shell) => job_Shell.id_Task === task.id && ids_Job_Awaited.includes(job_Shell.id)).length
  }
}

interface _Api___boardedOf__Tasks_ {
  task: _Task_Tasks_
  count_Editors: number
  jobs: Array<_Job_Shell_>
  at: number
}

function boardedOf__Tasks({
  task,
  count_Editors,
  jobs,
  at
}: _Api___boardedOf__Tasks_): _Task_Board_ {
  const counts = countsOf__Task({
    task
  })
  const counts_Agent = countsAgentOf__Task({
    task,
    jobs,
    at
  })
  const isOpen = task.kind === "OPEN"
  return {
    id: task.id,
    name: task.name,
    state: stateHostOf__Task({
      task,
      jobs,
      at
    }),
    paths: isOpen
      ? pathsOf__Task({
        task
      })
      : [],
    count_Undecided: isOpen ? counts.count_Undecided : 0,
    count_Conflicts: isOpen ? counts.count_Conflicts : 0,
    count_Running: isOpen ? counts_Agent.count_Running : 0,
    count_Questions: isOpen ? counts_Agent.count_Questions : 0,
    count_Quiet: isOpen ? counts_Agent.count_Quiet : 0,
    count_Waiting: isOpen ? counts_Agent.count_Waiting : 0,
    count_Staged: isOpen ? counts.count_Staged : 0,
    count_Editors
  }
}

interface _Api___roundsOf__Stale_ {
  stale: Array<_Stale_Source_>
}

function roundsOf__Stale({
  stale
}: _Api___roundsOf__Stale_): Array<_Landed_Round_> {
  return stale.map((stale_Source) => ({
    source: stale_Source.source,
    changes_Stale: stale_Source.changes_Stale,
    count_Dropped: stale_Source.count_Dropped
  }))
}

interface _Api___scopeOf__Work_<Kind extends _Scope_Work_["kind"]> {
  scope_Work: Extract<
    _Scope_Work_,
    __BASE_Scope_Work_<Kind>
  >
  task: _Task_Tasks_
  name_Document: string
}

function scopeOf__Work<Kind extends _Scope_Work_["kind"]>({
  scope_Work,
  task,
  name_Document
}: _Api___scopeOf__Work_<Kind>): _Scope_Tasks_ {
  const scopeOf = SCOPEMAP_WORK[scope_Work.kind]
  return scopeOf({
    scope_Work,
    task,
    name_Document
  })
}

type _ScopeMap__Kind_Work_ = {
  [Kind in _Scope_Work_["kind"]]: (api_Scope: _Api___scopeOf__Work_<Kind>) => _Scope_Tasks_
}

const SCOPEMAP_WORK: _ScopeMap__Kind_Work_ = {
  REQUEST: ({
    scope_Work
  }) => ({
    kind: "REQUESTS",
    ids_Request: [scope_Work.id]
  }),
  PROPOSAL: ({
    scope_Work
  }) => ({
    kind: "PROPOSALS",
    ids_Proposal: [scope_Work.source]
  }),
  FRAME: ({
    scope_Work
  }) => ({
    kind: "PROPOSALS",
    ids_Proposal: scope_Work.sources
  }),
  DOCUMENT_REQUESTS: ({
    task,
    name_Document
  }) => ({
    kind: "REQUESTS",
    ids_Request: task.requests.flatMap((request) => request.aim.kind === "DOCUMENT" && request.aim.path === name_Document ? [request.id] : [])
  }),
  DOCUMENT: ({
    name_Document
  }) => ({
    kind: "DOCUMENT",
    path: name_Document
  }),
  TASK_REQUESTS: ({
    task
  }) => ({
    kind: "REQUESTS",
    ids_Request: task.requests.flatMap((request) => request.aim.kind === "TASK" ? [request.id] : [])
  }),
  TASK: () => ({
    kind: "TASK"
  })
}

interface _Api___aimOf__Reference_ {
  kind: "TASK" | "DOCUMENT" | "PROPOSAL"
  reference: _Selected_Text_ | null
  path: string
}

function aimOf__Reference({
  kind,
  reference,
  path
}: _Api___aimOf__Reference_): _Aim_Request_Tasks_ {
  const words = wordsOf__Reference({
    reference
  })
  return kind === "TASK"
    ? {
      kind: "TASK",
      words
    }
    : kind === "DOCUMENT"
      ? {
        kind: "DOCUMENT",
        path,
        words
      }
      : {
        kind: "PROPOSAL",
        id_Proposal: path,
        words
      }
}

interface _Api___wordsOf__Reference_ {
  reference: _Selected_Text_ | null
}

function wordsOf__Reference({
  reference
}: _Api___wordsOf__Reference_): _Words_Aim_ {
  return reference === null
    ? {
      kind: "ALL"
    }
    : {
      kind: "QUOTED",
      pieces: reference.pieces,
      text: reference.text,
      side: reference.side
    }
}
