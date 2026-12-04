import type {
  _Task_Host_,
  _Request_Task_,
  _Counts_Proposals_,
  _State_Proposal_,
  _Counts_Requests_,
  _Proposal_Host_,
  _Request_Host_,
  _Question_Task_,
  _Question_Host_,
  _Turn_Request_,
  _Attributes_Element_,
  _Decision_Proposal_,
  _Action_Item_,
  _Standing_Task_,
  _Landed_Round_,
  _Scope_Work_,
  __BASE_Scope_Work_,
  _State_Task_,
  _Status_Request_,
  _Status_Question_,
  _Toast_Host_
} from "../editor/index.ts"
import { stateOf__Proposal } from "../editor/index.ts"
import type { _Task_Board_ } from "../board/index.ts"
import {
  pathsOf__Task,
  stateOf__Task,
  countsOf__Task,
  questionOpenOf__Request,
  type _Task_Tasks_,
  type _Request_Tasks_,
  type _Question_Tasks_,
  type _State_Question_,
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
  type _Job_Shell_,
  type _Problems_Task_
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
  type _Api___wordsOf__Reference_,
  type _Raised_Toast_,
  toastsOf__Raised,
  type _Api___toastsOf__Raised_,
  atsNextOf__Toasts,
  MS_LIFE__TOAST
}

interface _Api___taskHostOf__Task_ {
  task: _Task_Tasks_
  name_Document: string
  jobs: Array<_Job_Shell_>
  waits_Job: Array<string>
  at: number
  problems_Task: _Problems_Task_
}

function taskHostOf__Task({
  task,
  name_Document,
  jobs,
  waits_Job,
  at,
  problems_Task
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
  const isAcceptable = (path: string) => problems_Task.problems.length === 0 || problems_Task.paths_Fixing.includes(path)
  const count_Waiting_Task = paths.every((path) => count_Waiting(path) === 0 || isAcceptable(path))
    ? paths.reduce(
      (
        sum,
        path
      ) => sum + count_Waiting(path),
      0
    )
    : 0
  const count_Waiting_Here = isAcceptable(name_Document) ? count_Waiting(name_Document) : 0
  return {
    id: task.id,
    name: task.name,
    state: stateHostOf__Task({
      task,
      jobs,
      waits_Job,
      at
    }),
    summary: task.summary,
    reason: "",
    documents: paths_Ordered.map((path) => ({
      name: path,
      counts_Proposals: countsOf__Proposals_Path({
        task,
        path,
        jobs,
        waits_Job,
        at
      }),
      counts_Requests: countsOf__Requests_Path({
        task,
        path,
        jobs,
        waits_Job,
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
            waits_Job,
            at
          }),
          sources_Answering: request.status.kind === "ADDRESSED" && request.status.answer.kind === "PROPOSALS" ? request.status.answer.ids_Proposal : [],
          turns: turnsOf__Request({
            task,
            request
          }),
          isAwaited: isWaitedOn__Job({
            job_Shell: jobOf__Request({
              jobs,
              id_Task: task.id,
              id_Request: request.id
            }),
            waits_Job
          })
        }
      ]
      : []),
    questions: task.questions.flatMap((question): Array<_Question_Task_> => question.on.kind === "TASK" || (question.on.kind === "DOCUMENT" && question.on.path === name_Document)
      ? [
        {
          ...questionHostOf__Question({
            task,
            question,
            jobs,
            waits_Job,
            at
          }),
          level: question.on.kind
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
      ],
    problems: problems_Task.problems
  }
}

interface _Api___turnsOf__Request_ {
  task: _Task_Tasks_
  request: _Request_Tasks_
}

function turnsOf__Request({
  task,
  request
}: _Api___turnsOf__Request_): Array<_Turn_Request_> {
  return [
    ...request.turns.map((turn) => ({
      at: turn.made.at,
      turns: [
        {
          kind: turn.kind,
          text: turn.text
        }
      ]
    })),
    ...task.questions
      .filter((question) => question.on.kind === "REQUEST" && question.on.id_Request === request.id)
      .map((question) => ({
        at: question.asked.at,
        turns: TURNSMAP__STATE_QUESTION[question.state.kind]({
          question
        })
      }))
  ]
    .sort((
      said,
      said_Other
    ) => said.at < said_Other.at ? -1 : said.at > said_Other.at ? 1 : 0)
    .flatMap((said) => said.turns)
}

type _TurnsMap__State_Question_ = {
  [Kind in _State_Question_["kind"]]: (api_Turns: _Api___turnsOf__Question_) => Array<_Turn_Request_>
}

interface _Api___turnsOf__Question_ {
  question: _Question_Tasks_
}

const TURNSMAP__STATE_QUESTION: _TurnsMap__State_Question_ = {
  OPEN: ({
    question
  }) => [
    {
      kind: "QUESTION",
      text: question.text
    }
  ],
  ANSWERED: ({
    question
  }) => [
    {
      kind: "QUESTION",
      text: question.text
    },
    {
      kind: "ANSWER",
      text: question.state.kind === "ANSWERED" ? question.state.text : ""
    }
  ],
  LAPSED: ({
    question
  }) => [
    {
      kind: "UNANSWERED",
      text: question.text
    }
  ]
}

interface _Api___questionHostOf__Question_ {
  task: _Task_Tasks_
  question: _Question_Tasks_
  jobs: Array<_Job_Shell_>
  waits_Job: Array<string>
  at: number
}

function questionHostOf__Question({
  task,
  question,
  jobs,
  waits_Job,
  at
}: _Api___questionHostOf__Question_): _Question_Host_ {
  const job_Shell = jobs.find((job) => job.id_Task === task.id && job.ids_Question.includes(question.id))
  const standing = standingWithAgentOf__Job({
    job_Shell,
    waits_Job,
    at
  })
  return {
    id: question.id,
    text: question.text,
    turns: question.state.kind === "ANSWERED"
      ? [
        {
          kind: "ANSWER",
          text: question.state.text
        }
      ]
      : [],
    status: STATUSMAP__STATE_QUESTION[question.state.kind],
    minutes_Quiet: question.state.kind === "OPEN" && standing.status === "QUIET" ? standing.minutes_Quiet : 0,
    isAwaited: isWaitedOn__Job({
      job_Shell,
      waits_Job
    })
  }
}

type _StatusMap__State_Question_ = {
  [Kind in _State_Question_["kind"]]: _Status_Question_
}

const STATUSMAP__STATE_QUESTION: _StatusMap__State_Question_ = {
  OPEN: "QUESTION",
  ANSWERED: "ANSWERED",
  LAPSED: "UNANSWERED"
}

interface _Api___stateHostOf__Task_ {
  task: _Task_Tasks_
  jobs: Array<_Job_Shell_>
  waits_Job: Array<string>
  at: number
}

function stateHostOf__Task({
  task,
  jobs,
  waits_Job,
  at
}: _Api___stateHostOf__Task_): _State_Task_ {
  const state = stateOf__Task({
    task
  })
  if (state !== "WORKING") return state
  const counts_Agent = countsAgentOf__Task({
    task,
    jobs,
    waits_Job,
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
  waits_Job: Array<string>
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
  waits_Job,
  at
}: _Api___countsAgentOf__Task_): _Counts_Agent_ {
  const statuses = task.requests.map((request) => statusHostOf__Request({
    task,
    request,
    jobs,
    waits_Job,
    at
  }))
  return {
    count_Running: statuses.filter((status) => status === "RUNNING").length,
    count_Questions: task.questions.filter((question) => question.state.kind === "OPEN").length,
    count_Quiet: statuses.filter((status) => status === "QUIET").length,
    count_Waiting: statuses.filter((status) => status === "WAITING").length
  }
}

interface _Api___statusHostOf__Request_ {
  task: _Task_Tasks_
  request: _Request_Tasks_
  jobs: Array<_Job_Shell_>
  waits_Job: Array<string>
  at: number
}

function statusHostOf__Request({
  task,
  request,
  jobs,
  waits_Job,
  at
}: _Api___statusHostOf__Request_): _Status_Request_ {
  return standingHostOf__Request({
    task,
    request,
    jobs,
    waits_Job,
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
  waits_Job,
  at
}: _Api___statusHostOf__Request_): _Standing_Request_ {
  const standingOf = STANDINGMAP__STATUS_REQUEST_TASKS[request.status.kind]
  return standingOf({
    task,
    request,
    jobs,
    waits_Job,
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
    waits_Job,
    at
  }) => {
    const job_Shell = jobOf__Request({
      jobs,
      id_Task: task.id,
      id_Request: request.id
    })
    const standing = standingWithAgentOf__Job({
      job_Shell,
      waits_Job,
      at
    })
    return questionOpenOf__Request({
      task,
      id_Request: request.id
    }) !== undefined
      ? {
        status: "QUESTION",
        minutes_Quiet: standing.status === "QUIET" ? standing.minutes_Quiet : 0,
        isBehind_Question: false
      }
      : {
        ...standing,
        isBehind_Question: standing.status === "WAITING" && jobs.some((job_Each) => job_Each.id_Task === task.id && job_Each.state.kind === "BEING_WORKED_ON" && isAsking__Job({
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
  return task.questions.some((question) => job_Shell.ids_Question.includes(question.id) && question.state.kind === "OPEN")
}

interface _Api___standingWithAgentOf__Job_ {
  job_Shell: _Job_Shell_ | undefined
  waits_Job: Array<string>
  at: number
}

function standingWithAgentOf__Job({
  job_Shell,
  waits_Job,
  at
}: _Api___standingWithAgentOf__Job_): _Standing_Request_ {
  if (job_Shell?.state.kind === "QUEUED") {
    return {
      status: "WAITING",
      minutes_Quiet: 0,
      isBehind_Question: false
    }
  }
  const ms_Quiet = job_Shell?.state.kind === "BEING_WORKED_ON" && !waits_Job.includes(job_Shell.id) ? at - job_Shell.state.heard : 0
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
  waits_Job: Array<string>
  at: number
}

function atsNextOf__Standings({
  jobs,
  waits_Job,
  at
}: _Api___atsNextOf__Standings_): Array<number> {
  return jobs.flatMap((job_Shell) => {
    if (job_Shell.state.kind !== "BEING_WORKED_ON" || waits_Job.includes(job_Shell.id)) return []
    const ms_Quiet = at - job_Shell.state.heard
    return [
      job_Shell.state.heard + (ms_Quiet < MS_QUIET__JOB ? MS_QUIET__JOB : (Math.floor(ms_Quiet / 60_000) + 1) * 60_000)
    ]
  })
}

const MS_QUIET__JOB = 5 * 60_000

interface _Api___isWaitedOn__Job_ {
  job_Shell: _Job_Shell_ | undefined
  waits_Job: Array<string>
}

function isWaitedOn__Job({
  job_Shell,
  waits_Job
}: _Api___isWaitedOn__Job_): boolean {
  return job_Shell?.state.kind === "BEING_WORKED_ON" && waits_Job.includes(job_Shell.id)
}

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
  jobs: Array<_Job_Shell_>
  waits_Job: Array<string>
  at: number
}

function countsOf__Proposals_Path({
  task,
  path,
  jobs,
  waits_Job,
  at
}: _Api___countsOf__Proposals_Path_): _Counts_Proposals_ {
  const states = task.proposals.filter((proposal) => proposal.path === path).map((proposal) => stateOf__Proposal({
    decision: proposal.decision.kind,
    statuses: task.requests.flatMap((request) => request.aim.kind === "PROPOSAL" && request.aim.id_Proposal === proposal.id
      ? [
        statusHostOf__Request({
          task,
          request,
          jobs,
          waits_Job,
          at
        })
      ]
      : [])
  }))
  const countOf = (state: _State_Proposal_) => states.filter((state_Each) => state_Each === state).length
  return {
    OPEN: countOf("OPEN"),
    REQUESTED: countOf("REQUESTED"),
    WAITING: countOf("WAITING"),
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
  waits_Job: Array<string>
  at: number
}

function countsOf__Requests_Path({
  task,
  path,
  jobs,
  waits_Job,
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
      waits_Job,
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
  waits_Job: Array<string>
  at: number
  problems_Task: _Problems_Task_
}

function proposalsHostOf__Task({
  task,
  content,
  name_Document,
  jobs,
  waits_Job,
  at,
  problems_Task
}: _Api___proposalsHostOf__Task_): Array<_Proposal_Host_> {
  return [
    PROPOSAL_YOURS,
    ...task.proposals
      .filter((proposal) => proposal.path === name_Document && proposal.dismissal.kind !== "DISMISSED")
      .map((proposal) => ({
        source: proposal.id,
        title: proposal.title,
        state: proposal.decision.kind,
        effect: proposal.effect,
        status: SHOWNMAP_STATE[proposal.decision.kind].status,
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
                waits_Job,
                at
              }),
              turns: turnsOf__Request({
                task,
                request
              }),
              isAwaited: isWaitedOn__Job({
                job_Shell: jobOf__Request({
                  jobs,
                  id_Task: task.id,
                  id_Request: request.id
                }),
                waits_Job
              })
            }
          ]
          : []),
        questions: task.questions.flatMap((question) => question.on.kind === "PROPOSAL" && question.on.id_Proposal === proposal.id
          ? [
            questionHostOf__Question({
              task,
              question,
              jobs,
              waits_Job,
              at
            })
          ]
          : []),
        actions: SHOWNMAP_STATE[proposal.decision.kind].actions.filter((action_Item) => action_Item.stateAfter !== "ACCEPTED" || problems_Task.problems.length === 0 || problems_Task.ids_Fixing.includes(proposal.id)),
        attributes: content.attributes.get(proposal.id) ?? {}
      }))
  ]
}

interface _Content_Task_ {
  attributes: Map<string, _Attributes_Element_>
}

const PROPOSAL_YOURS: _Proposal_Host_ = {
  source: "yours",
  title: "Your edits",
  state: "OPEN",
  effect: { kind: "CHANGE" as const },
  status: "",
  rationale: "",
  requests: [],
  questions: [],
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
  waits_Job: Array<string>
  at: number
}

function standingOf__Tasks({
  task,
  name_Document,
  jobs,
  waits_Job,
  at
}: _Api___standingOf__Tasks_): _Standing_Task_ {
  const counts = countsOf__Task({
    task
  })
  const counts_Agent = countsAgentOf__Task({
    task,
    jobs,
    waits_Job,
    at
  })
  return {
    id: task.id,
    name: task.name,
    state: stateHostOf__Task({
      task,
      jobs,
      waits_Job,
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
    count_Awaited: jobs.filter((job_Shell) => job_Shell.id_Task === task.id && isWaitedOn__Job({
      job_Shell,
      waits_Job
    })).length
  }
}

interface _Api___boardedOf__Tasks_ {
  task: _Task_Tasks_
  count_Editors: number
  jobs: Array<_Job_Shell_>
  waits_Job: Array<string>
  at: number
}

function boardedOf__Tasks({
  task,
  count_Editors,
  jobs,
  waits_Job,
  at
}: _Api___boardedOf__Tasks_): _Task_Board_ {
  const counts = countsOf__Task({
    task
  })
  const counts_Agent = countsAgentOf__Task({
    task,
    jobs,
    waits_Job,
    at
  })
  const isOpen = task.kind === "OPEN"
  return {
    id: task.id,
    name: task.name,
    state: stateHostOf__Task({
      task,
      jobs,
      waits_Job,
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

// a toast this window raised, kept with when, up as long as its moment
// lasts, whether it's up worked out as it's read, the host redrawing the
// moment it's past, as a job's going quiet is
interface _Raised_Toast_ {
  toast: _Toast_Host_
  at: number
}

interface _Api___toastsOf__Raised_ {
  toasts_Raised: Array<_Raised_Toast_>
  at: number
}

function toastsOf__Raised({
  toasts_Raised,
  at
}: _Api___toastsOf__Raised_): Array<_Toast_Host_> {
  return toasts_Raised
    .filter((raised_Toast) => at < raised_Toast.at + MS_LIFE__TOAST)
    .map((raised_Toast) => raised_Toast.toast)
}

function atsNextOf__Toasts({
  toasts_Raised,
  at
}: _Api___toastsOf__Raised_): Array<number> {
  return toasts_Raised
    .map((raised_Toast) => raised_Toast.at + MS_LIFE__TOAST)
    .filter((at_Gone) => at_Gone > at)
}

const MS_LIFE__TOAST = 6_000
