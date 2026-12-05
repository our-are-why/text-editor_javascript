import type {
  _Head_Document_,
  _Selected_Text_,
  _Text_Model_,
  _Changes_Source_
} from "../documents/index.ts"

export {
  modelAfter__Command_Tasks,
  type _Api___modelAfter__Command_,
  type _Model_Tasks_,
  type _Task_Tasks_,
  type __BASE_Task_Tasks_,
  type _OPEN_Task_Tasks_,
  type _RESOLVED_Task_Tasks_,
  type _Stamp_Tasks_,
  type _Author_Tasks_,
  type _From_Task_,
  type __BASE_From_Task_,
  type _ASKED_From_Task_,
  type _KEPT_From_Task_,
  type _Summary_Document_,
  type _Request_Tasks_,
  type _Aim_Request_Tasks_,
  type __BASE_Aim_Request_Tasks_,
  type _TASK_Aim_Request_Tasks_,
  type _DOCUMENT_Aim_Request_Tasks_,
  type _PROPOSAL_Aim_Request_Tasks_,
  type _Words_Aim_,
  type __BASE_Words_Aim_,
  type _ALL_Words_Aim_,
  type _QUOTED_Words_Aim_,
  type _Status_Request_Tasks_,
  type __BASE_Status_Request_Tasks_,
  type _STAGED_Status_Request_Tasks_,
  type _WITH_AGENT__Status_Request_Tasks_,
  type _ADDRESSED_Status_Request_Tasks_,
  type _Answer_Request_,
  type __BASE_Answer_Request_,
  type _PROPOSALS_Answer_Request_,
  type _NOTHING_Answer_Request_,
  type _Turn_Request_Tasks_,
  type __BASE_Turn_Request_Tasks_,
  type _NOTE_Turn_Request_Tasks_,
  type _Question_Tasks_,
  type _On_Question_,
  type __BASE_On_Question_,
  type _REQUEST_On_Question_,
  type _TASK_On_Question_,
  type _DOCUMENT_On_Question_,
  type _PROPOSAL_On_Question_,
  type _State_Question_,
  type __BASE_State_Question_,
  type _OPEN_State_Question_,
  type _ANSWERED_State_Question_,
  type _LAPSED_State_Question_,
  type _Proposal_Tasks_,
  type _Effect_Proposal_Tasks_,
  type __BASE_Effect_Proposal_Tasks_,
  type _CHANGE_Effect_Proposal_Tasks_,
  type _MAKE_Effect_Proposal_Tasks_,
  type _REMOVE_Effect_Proposal_Tasks_,
  type _RENAME_Effect_Proposal_Tasks_,
  type _Decision_Proposal_Tasks_,
  type __BASE_Decision_Proposal_,
  type _OPEN_Decision_Proposal_,
  type _ACCEPTED_Decision_Proposal_,
  type _REJECTED_Decision_Proposal_,
  type _WITHDRAWN_Decision_Proposal_,
  type _Kind_Decision_,
  type _Dismissal_Proposal_,
  type __BASE_Dismissal_Proposal_,
  type _NONE_Dismissal_Proposal_,
  type _DISMISSED_Dismissal_Proposal_,
  type _Round_Proposal_,
  type __BASE_Round_Proposal_,
  type _NONE_Round_Proposal_,
  type _ASKED_Round_Proposal_,
  type _Request_Round_,
  type _Start_Task_,
  type __BASE_Start_Task_,
  type _UNSTARTED_Start_Task_,
  type _STARTED_Start_Task_,
  type _Seen_Task_,
  type __BASE_Seen_Task_,
  type _NONE_Seen_Task_,
  type _TAKEN_Seen_Task_,
  type _File_Seen_,
  type _Proposal_Seen_,
  type _Resolution_Task_,
  type _How_Resolution_,
  type _Command_Tasks_,
  type __BASE_Command_Tasks_,
  type _DRAFT_Command_Tasks_,
  type _Asked_Request_,
  type _KEEP_Command_Tasks_,
  type _SEE_Command_Tasks_,
  type _REQUEST_Command_Tasks_,
  type _EDIT_Command_Tasks_,
  type _REMOVE_Command_Tasks_,
  type _DISMISS_Command_Tasks_,
  type _START_Command_Tasks_,
  type _Scope_Tasks_,
  type __BASE_Scope_Tasks_,
  type _TASK_Scope_Tasks_,
  type _DOCUMENT_Scope_Tasks_,
  type _PROPOSALS_Scope_Tasks_,
  type _REQUESTS_Scope_Tasks_,
  type _STOP_Command_Tasks_,
  type _PROPOSE_Command_Tasks_,
  type _Asked_Proposal_,
  type _ADDRESS_Command_Tasks_,
  type _ASK_Command_Tasks_,
  type _Asked_Question_,
  type _ANSWER_Command_Tasks_,
  type _LAPSE_Command_Tasks_,
  type _DECIDE_Command_Tasks_,
  type _DISMISS_PROPOSAL__Command_Tasks_,
  type _BEGIN_ROUND__Command_Tasks_,
  type _RESTATE_Command_Tasks_,
  type _RENAME_Command_Tasks_,
  type _MOVE_FILE__Command_Tasks_,
  type _SUMMARIZE_Command_Tasks_,
  type _READ_HEAD__Command_Tasks_,
  type _APPLY_Command_Tasks_,
  type _CANCEL_Command_Tasks_,
  type _DISCARD_Command_Tasks_,
  type _COLLECT_Command_Tasks_,
  type _HandlerMap__Tasks_,
  HANDLERMAP__TASKS,
  stateOf__Task,
  type _Api___stateOf__Task_,
  type _State_Task_Tasks_,
  countsOf__Task,
  type _Api___countsOf__Task_,
  type _Counts_Task_Tasks_,
  isOwn__Source,
  type _Api___isOwn__Source_,
  pathsOf__Task,
  type _Api___pathsOf__Task_,
  questionOpenOf__Request,
  type _Api___questionOpenOf__Request_,
  isAskable__On,
  type _Api___isAskable__On_,
  idOf__Question_Next,
  type _Api___idOf__Question_Next_
}

interface _Api___modelAfter__Command_<Kind extends _Command_Tasks_["kind"]> {
  model_Tasks: _Model_Tasks_
  command: Extract<
    _Command_Tasks_,
    __BASE_Command_Tasks_<Kind>
  >
}

function modelAfter__Command_Tasks<Kind extends _Command_Tasks_["kind"]>({
  model_Tasks,
  command
}: _Api___modelAfter__Command_<Kind>): _Model_Tasks_ {
  const handle = HANDLERMAP__TASKS[command.kind]
  return handle({
    model_Tasks,
    command
  })
}

interface _Model_Tasks_ {
  tasks: Array<_Task_Tasks_>
}

type _Task_Tasks_ = _OPEN_Task_Tasks_ | _RESOLVED_Task_Tasks_

interface __BASE_Task_Tasks_<Kind extends string> {
  kind: Kind
  id: string
  name: string
  made: _Stamp_Tasks_
  from: _From_Task_
  summary: string
  summaries_Document: Array<_Summary_Document_>
  requests: Array<_Request_Tasks_>
  questions: Array<_Question_Tasks_>
  proposals: Array<_Proposal_Tasks_>
  heads: Array<_Head_Document_>
  start: _Start_Task_
  seen: _Seen_Task_
}

interface _OPEN_Task_Tasks_ extends __BASE_Task_Tasks_<"OPEN"> {}

interface _RESOLVED_Task_Tasks_ extends __BASE_Task_Tasks_<"RESOLVED"> {
  resolution: _Resolution_Task_
}

interface _Stamp_Tasks_ {
  at: string
  by: _Author_Tasks_
}

type _Author_Tasks_ = "HUMAN" | "AGENT"

type _From_Task_ = _ASKED_From_Task_ | _KEPT_From_Task_

interface __BASE_From_Task_<Kind extends string> {
  kind: Kind
}

interface _ASKED_From_Task_ extends __BASE_From_Task_<"ASKED"> {}

interface _KEPT_From_Task_ extends __BASE_From_Task_<"KEPT"> {
  id_Task: string
}

interface _Summary_Document_ {
  path: string
  summary: string
}

interface _Request_Tasks_ {
  id: string
  notes: string
  made: _Stamp_Tasks_
  aim: _Aim_Request_Tasks_
  status: _Status_Request_Tasks_
  turns: Array<_Turn_Request_Tasks_>
}

type _Aim_Request_Tasks_ = _TASK_Aim_Request_Tasks_ | _DOCUMENT_Aim_Request_Tasks_ | _PROPOSAL_Aim_Request_Tasks_

interface __BASE_Aim_Request_Tasks_<Kind extends string> {
  kind: Kind
  words: _Words_Aim_
}

interface _TASK_Aim_Request_Tasks_ extends __BASE_Aim_Request_Tasks_<"TASK"> {}

interface _DOCUMENT_Aim_Request_Tasks_ extends __BASE_Aim_Request_Tasks_<"DOCUMENT"> {
  path: string
}

interface _PROPOSAL_Aim_Request_Tasks_ extends __BASE_Aim_Request_Tasks_<"PROPOSAL"> {
  id_Proposal: string
}

type _Words_Aim_ = _ALL_Words_Aim_ | _QUOTED_Words_Aim_

interface __BASE_Words_Aim_<Kind extends string> {
  kind: Kind
}

interface _ALL_Words_Aim_ extends __BASE_Words_Aim_<"ALL"> {}

interface _QUOTED_Words_Aim_ extends __BASE_Words_Aim_<"QUOTED">, _Selected_Text_ {}

type _Status_Request_Tasks_ = _STAGED_Status_Request_Tasks_ | _WITH_AGENT__Status_Request_Tasks_ | _ADDRESSED_Status_Request_Tasks_

interface __BASE_Status_Request_Tasks_<Kind extends string> {
  kind: Kind
}

interface _STAGED_Status_Request_Tasks_ extends __BASE_Status_Request_Tasks_<"STAGED"> {}

interface _WITH_AGENT__Status_Request_Tasks_ extends __BASE_Status_Request_Tasks_<"WITH_AGENT"> {
  stamp: _Stamp_Tasks_
}

interface _ADDRESSED_Status_Request_Tasks_ extends __BASE_Status_Request_Tasks_<"ADDRESSED"> {
  answer: _Answer_Request_
}

type _Answer_Request_ = _PROPOSALS_Answer_Request_ | _NOTHING_Answer_Request_

interface __BASE_Answer_Request_<Kind extends string> {
  kind: Kind
}

interface _PROPOSALS_Answer_Request_ extends __BASE_Answer_Request_<"PROPOSALS"> {
  ids_Proposal: Array<string>
}

interface _NOTHING_Answer_Request_ extends __BASE_Answer_Request_<"NOTHING"> {}

type _Turn_Request_Tasks_ = _NOTE_Turn_Request_Tasks_

interface __BASE_Turn_Request_Tasks_<Kind extends string> {
  kind: Kind
  text: string
  made: _Stamp_Tasks_
}

interface _NOTE_Turn_Request_Tasks_ extends __BASE_Turn_Request_Tasks_<"NOTE"> {}

interface _Question_Tasks_ {
  id: string
  on: _On_Question_
  text: string
  asked: _Stamp_Tasks_
  state: _State_Question_
}

type _On_Question_ = _REQUEST_On_Question_ | _TASK_On_Question_ | _DOCUMENT_On_Question_ | _PROPOSAL_On_Question_

interface __BASE_On_Question_<Kind extends string> {
  kind: Kind
}

interface _REQUEST_On_Question_ extends __BASE_On_Question_<"REQUEST"> {
  id_Request: string
}

interface _TASK_On_Question_ extends __BASE_On_Question_<"TASK"> {}

interface _DOCUMENT_On_Question_ extends __BASE_On_Question_<"DOCUMENT"> {
  path: string
}

interface _PROPOSAL_On_Question_ extends __BASE_On_Question_<"PROPOSAL"> {
  id_Proposal: string
}

type _State_Question_ = _OPEN_State_Question_ | _ANSWERED_State_Question_ | _LAPSED_State_Question_

interface __BASE_State_Question_<Kind extends string> {
  kind: Kind
}

interface _OPEN_State_Question_ extends __BASE_State_Question_<"OPEN"> {}

interface _ANSWERED_State_Question_ extends __BASE_State_Question_<"ANSWERED"> {
  text: string
  stamp: _Stamp_Tasks_
}

interface _LAPSED_State_Question_ extends __BASE_State_Question_<"LAPSED"> {
  stamp: _Stamp_Tasks_
}

interface _Proposal_Tasks_ {
  id: string
  path: string
  effect: _Effect_Proposal_Tasks_
  title: string
  rationale: string
  made: _Stamp_Tasks_
  decision: _Decision_Proposal_Tasks_
  dismissal: _Dismissal_Proposal_
  round: _Round_Proposal_
}

type _Round_Proposal_ = _NONE_Round_Proposal_ | _ASKED_Round_Proposal_

interface __BASE_Round_Proposal_<Kind extends string> {
  kind: Kind
}

interface _NONE_Round_Proposal_ extends __BASE_Round_Proposal_<"NONE"> {}

interface _ASKED_Round_Proposal_ extends __BASE_Round_Proposal_<"ASKED"> {
  number: number
  version: string
  requests: Array<_Request_Round_>
}

interface _Request_Round_ {
  notes: string
  aim: _Aim_Request_Tasks_
}

type _Effect_Proposal_Tasks_ = _CHANGE_Effect_Proposal_Tasks_ | _MAKE_Effect_Proposal_Tasks_ | _REMOVE_Effect_Proposal_Tasks_ | _RENAME_Effect_Proposal_Tasks_

interface __BASE_Effect_Proposal_Tasks_<Kind extends string> {
  kind: Kind
}

interface _CHANGE_Effect_Proposal_Tasks_ extends __BASE_Effect_Proposal_Tasks_<"CHANGE"> {}

interface _MAKE_Effect_Proposal_Tasks_ extends __BASE_Effect_Proposal_Tasks_<"MAKE"> {}

interface _REMOVE_Effect_Proposal_Tasks_ extends __BASE_Effect_Proposal_Tasks_<"REMOVE"> {}

interface _RENAME_Effect_Proposal_Tasks_ extends __BASE_Effect_Proposal_Tasks_<"RENAME"> {
  path_To: string
}

type _Decision_Proposal_Tasks_ = _OPEN_Decision_Proposal_ | _ACCEPTED_Decision_Proposal_ | _REJECTED_Decision_Proposal_ | _WITHDRAWN_Decision_Proposal_

interface __BASE_Decision_Proposal_<Kind extends string> {
  kind: Kind
}

interface _OPEN_Decision_Proposal_ extends __BASE_Decision_Proposal_<"OPEN"> {}

interface _ACCEPTED_Decision_Proposal_ extends __BASE_Decision_Proposal_<"ACCEPTED"> {
  stamp: _Stamp_Tasks_
}

interface _REJECTED_Decision_Proposal_ extends __BASE_Decision_Proposal_<"REJECTED"> {
  stamp: _Stamp_Tasks_
}

interface _WITHDRAWN_Decision_Proposal_ extends __BASE_Decision_Proposal_<"WITHDRAWN"> {
  stamp: _Stamp_Tasks_
}

type _Kind_Decision_ = _Decision_Proposal_Tasks_["kind"]

type _Dismissal_Proposal_ = _NONE_Dismissal_Proposal_ | _DISMISSED_Dismissal_Proposal_

interface __BASE_Dismissal_Proposal_<Kind extends string> {
  kind: Kind
}

interface _NONE_Dismissal_Proposal_ extends __BASE_Dismissal_Proposal_<"NONE"> {}

interface _DISMISSED_Dismissal_Proposal_ extends __BASE_Dismissal_Proposal_<"DISMISSED"> {
  stamp: _Stamp_Tasks_
}

type _Start_Task_ = _UNSTARTED_Start_Task_ | _STARTED_Start_Task_

interface __BASE_Start_Task_<Kind extends string> {
  kind: Kind
}

interface _UNSTARTED_Start_Task_ extends __BASE_Start_Task_<"UNSTARTED"> {}

interface _STARTED_Start_Task_ extends __BASE_Start_Task_<"STARTED"> {
  stamp: _Stamp_Tasks_
}

type _Seen_Task_ = _NONE_Seen_Task_ | _TAKEN_Seen_Task_

interface __BASE_Seen_Task_<Kind extends string> {
  kind: Kind
}

interface _NONE_Seen_Task_ extends __BASE_Seen_Task_<"NONE"> {}

interface _TAKEN_Seen_Task_ extends __BASE_Seen_Task_<"TAKEN"> {
  id_Job: string
  stamp: _Stamp_Tasks_
  files: Array<_File_Seen_>
  proposals: Array<_Proposal_Seen_>
}

interface _File_Seen_ {
  path: string
  version: string
  text: _Text_Model_
}

interface _Proposal_Seen_ {
  id_Proposal: string
  decision: _Kind_Decision_
}

interface _Resolution_Task_ {
  how: _How_Resolution_
  stamp: _Stamp_Tasks_
}

type _How_Resolution_ = "APPLIED" | "CANCELED" | "DISCARDED"

type _Command_Tasks_ = _DRAFT_Command_Tasks_ | _KEEP_Command_Tasks_ | _SEE_Command_Tasks_ | _REQUEST_Command_Tasks_ | _EDIT_Command_Tasks_ | _REMOVE_Command_Tasks_ | _DISMISS_Command_Tasks_ | _START_Command_Tasks_ | _STOP_Command_Tasks_ | _PROPOSE_Command_Tasks_ | _ADDRESS_Command_Tasks_ | _ASK_Command_Tasks_ | _ANSWER_Command_Tasks_ | _LAPSE_Command_Tasks_ | _DECIDE_Command_Tasks_ | _DISMISS_PROPOSAL__Command_Tasks_ | _BEGIN_ROUND__Command_Tasks_ | _RESTATE_Command_Tasks_ | _RENAME_Command_Tasks_ | _MOVE_FILE__Command_Tasks_ | _SUMMARIZE_Command_Tasks_ | _APPLY_Command_Tasks_ | _CANCEL_Command_Tasks_ | _DISCARD_Command_Tasks_ | _COLLECT_Command_Tasks_ | _READ_HEAD__Command_Tasks_

interface __BASE_Command_Tasks_<Kind extends string> {
  kind: Kind
}

interface _DRAFT_Command_Tasks_ extends __BASE_Command_Tasks_<"DRAFT"> {
  id_Task: string
  name: string
  request: _Asked_Request_
  stamp: _Stamp_Tasks_
}

interface _Asked_Request_ {
  id: string
  notes: string
  aim: _Aim_Request_Tasks_
}

interface _KEEP_Command_Tasks_ extends __BASE_Command_Tasks_<"KEEP"> {
  id_Task: string
  id_Task_Ended: string
  name: string
  stamp: _Stamp_Tasks_
}

interface _SEE_Command_Tasks_ extends __BASE_Command_Tasks_<"SEE"> {
  id_Task: string
  id_Job: string
  files: Array<_File_Seen_>
  stamp: _Stamp_Tasks_
}

interface _REQUEST_Command_Tasks_ extends __BASE_Command_Tasks_<"REQUEST"> {
  id_Task: string
  request: _Asked_Request_
  stamp: _Stamp_Tasks_
}

interface _EDIT_Command_Tasks_ extends __BASE_Command_Tasks_<"EDIT"> {
  id_Task: string
  id_Request: string
  notes: string
}

interface _REMOVE_Command_Tasks_ extends __BASE_Command_Tasks_<"REMOVE"> {
  id_Task: string
  id_Request: string
}

interface _DISMISS_Command_Tasks_ extends __BASE_Command_Tasks_<"DISMISS"> {
  id_Task: string
  id_Request: string
}

interface _START_Command_Tasks_ extends __BASE_Command_Tasks_<"START"> {
  id_Task: string
  scope: _Scope_Tasks_
  stamp: _Stamp_Tasks_
}

type _Scope_Tasks_ = _TASK_Scope_Tasks_ | _DOCUMENT_Scope_Tasks_ | _PROPOSALS_Scope_Tasks_ | _REQUESTS_Scope_Tasks_

interface __BASE_Scope_Tasks_<Kind extends string> {
  kind: Kind
}

interface _TASK_Scope_Tasks_ extends __BASE_Scope_Tasks_<"TASK"> {}

interface _DOCUMENT_Scope_Tasks_ extends __BASE_Scope_Tasks_<"DOCUMENT"> {
  path: string
}

interface _PROPOSALS_Scope_Tasks_ extends __BASE_Scope_Tasks_<"PROPOSALS"> {
  ids_Proposal: Array<string>
}

interface _REQUESTS_Scope_Tasks_ extends __BASE_Scope_Tasks_<"REQUESTS"> {
  ids_Request: Array<string>
}

interface _STOP_Command_Tasks_ extends __BASE_Command_Tasks_<"STOP"> {
  id_Task: string
  scope: _Scope_Tasks_
}

interface _PROPOSE_Command_Tasks_ extends __BASE_Command_Tasks_<"PROPOSE"> {
  id_Task: string
  proposal: _Asked_Proposal_
  stamp: _Stamp_Tasks_
}

interface _Asked_Proposal_ {
  id: string
  path: string
  effect: _Effect_Proposal_Tasks_
  title: string
  rationale: string
}

interface _ADDRESS_Command_Tasks_ extends __BASE_Command_Tasks_<"ADDRESS"> {
  id_Task: string
  ids_Request: Array<string>
  answer: _Answer_Request_
  note: string
  stamp: _Stamp_Tasks_
}

interface _ASK_Command_Tasks_ extends __BASE_Command_Tasks_<"ASK"> {
  id_Task: string
  question: _Asked_Question_
  stamp: _Stamp_Tasks_
}

interface _Asked_Question_ {
  id: string
  on: _On_Question_
  text: string
}

interface _ANSWER_Command_Tasks_ extends __BASE_Command_Tasks_<"ANSWER"> {
  id_Task: string
  id_Question: string
  text: string
  stamp: _Stamp_Tasks_
}

interface _LAPSE_Command_Tasks_ extends __BASE_Command_Tasks_<"LAPSE"> {
  id_Task: string
  ids_Question: Array<string>
  stamp: _Stamp_Tasks_
}

interface _DECIDE_Command_Tasks_ extends __BASE_Command_Tasks_<"DECIDE"> {
  id_Task: string
  id_Proposal: string
  decision: _Kind_Decision_
  stamp: _Stamp_Tasks_
}

interface _DISMISS_PROPOSAL__Command_Tasks_ extends __BASE_Command_Tasks_<"DISMISS_PROPOSAL"> {
  id_Task: string
  id_Proposal: string
  stamp: _Stamp_Tasks_
}

interface _BEGIN_ROUND__Command_Tasks_ extends __BASE_Command_Tasks_<"BEGIN_ROUND"> {
  id_Task: string
  id_Proposal: string
  version: string
  requests: Array<_Request_Round_>
}

interface _RESTATE_Command_Tasks_ extends __BASE_Command_Tasks_<"RESTATE"> {
  id_Task: string
  head: _Head_Document_
}

interface _RENAME_Command_Tasks_ extends __BASE_Command_Tasks_<"RENAME"> {
  id_Task: string
  name: string
}

interface _MOVE_FILE__Command_Tasks_ extends __BASE_Command_Tasks_<"MOVE_FILE"> {
  path: string
  path_To: string
}

interface _SUMMARIZE_Command_Tasks_ extends __BASE_Command_Tasks_<"SUMMARIZE"> {
  id_Task: string
  summary: string
  summaries_Document: Array<_Summary_Document_>
}

interface _READ_HEAD__Command_Tasks_ extends __BASE_Command_Tasks_<"READ_HEAD"> {
  id_Task: string
  path: string
  proposed: Array<_Changes_Source_>
}

interface _APPLY_Command_Tasks_ extends __BASE_Command_Tasks_<"APPLY"> {
  id_Task: string
  stamp: _Stamp_Tasks_
}

interface _CANCEL_Command_Tasks_ extends __BASE_Command_Tasks_<"CANCEL"> {
  id_Task: string
  stamp: _Stamp_Tasks_
}

interface _DISCARD_Command_Tasks_ extends __BASE_Command_Tasks_<"DISCARD"> {
  id_Task: string
  stamp: _Stamp_Tasks_
}

interface _COLLECT_Command_Tasks_ extends __BASE_Command_Tasks_<"COLLECT"> {
  ids_Task: Array<string>
}

type _HandlerMap__Tasks_ = {
  [Kind in _Command_Tasks_["kind"]]: (api_Handler: _Api___modelAfter__Command_<Kind>) => _Model_Tasks_
}

const HANDLERMAP__TASKS: _HandlerMap__Tasks_ = {
  DRAFT: DRAFT_modelAfter__Command,
  KEEP: KEEP_modelAfter__Command,
  SEE: SEE_modelAfter__Command,
  REQUEST: REQUEST_modelAfter__Command,
  EDIT: EDIT_modelAfter__Command,
  REMOVE: REMOVE_modelAfter__Command,
  DISMISS: DISMISS_modelAfter__Command,
  START: START_modelAfter__Command,
  STOP: STOP_modelAfter__Command,
  PROPOSE: PROPOSE_modelAfter__Command,
  ADDRESS: ADDRESS_modelAfter__Command,
  ASK: ASK_modelAfter__Command,
  ANSWER: ANSWER_modelAfter__Command,
  LAPSE: LAPSE_modelAfter__Command,
  DECIDE: DECIDE_modelAfter__Command,
  DISMISS_PROPOSAL: DISMISS_PROPOSAL_modelAfter__Command,
  BEGIN_ROUND: BEGIN_ROUND_modelAfter__Command,
  RESTATE: RESTATE_modelAfter__Command,
  RENAME: RENAME_modelAfter__Command,
  MOVE_FILE: MOVE_FILE_modelAfter__Command,
  SUMMARIZE: SUMMARIZE_modelAfter__Command,
  READ_HEAD: READ_HEAD_modelAfter__Command,
  APPLY: APPLY_modelAfter__Command,
  CANCEL: CANCEL_modelAfter__Command,
  DISCARD: DISCARD_modelAfter__Command,
  COLLECT: COLLECT_modelAfter__Command
}

function DRAFT_modelAfter__Command({
  model_Tasks,
  command
}: _Api___modelAfter__Command_<"DRAFT">): _Model_Tasks_ {
  return model_Tasks.tasks.some((task) => task.id === command.id_Task)
    ? model_Tasks
    : {
      tasks: [
        ...model_Tasks.tasks,
        {
          kind: "OPEN",
          id: command.id_Task,
          name: command.name,
          made: command.stamp,
          from: {
            kind: "ASKED"
          },
          summary: "",
          summaries_Document: [],
          requests: [
            requestOf__Asked({
              asked_Request: command.request,
              stamp: command.stamp
            })
          ],
          questions: [],
          proposals: [],
          heads: [],
          start: {
            kind: "UNSTARTED"
          },
          seen: {
            kind: "NONE"
          }
        }
      ]
    }
}

interface _Api___requestOf__Asked_ {
  asked_Request: _Asked_Request_
  stamp: _Stamp_Tasks_
}

function requestOf__Asked({
  asked_Request,
  stamp
}: _Api___requestOf__Asked_): _Request_Tasks_ {
  return {
    id: asked_Request.id,
    notes: asked_Request.notes,
    made: stamp,
    aim: asked_Request.aim,
    status: {
      kind: "STAGED"
    },
    turns: []
  }
}

function KEEP_modelAfter__Command({
  model_Tasks,
  command
}: _Api___modelAfter__Command_<"KEEP">): _Model_Tasks_ {
  return model_Tasks.tasks.some((task) => task.id === command.id_Task)
    ? model_Tasks
    : {
      tasks: [
        ...model_Tasks.tasks,
        {
          kind: "OPEN",
          id: command.id_Task,
          name: command.name,
          made: command.stamp,
          from: {
            kind: "KEPT",
            id_Task: command.id_Task_Ended
          },
          summary: "",
          summaries_Document: [],
          requests: [],
          questions: [],
          proposals: [],
          heads: [],
          start: {
            kind: "UNSTARTED"
          },
          seen: {
            kind: "NONE"
          }
        }
      ]
    }
}

function SEE_modelAfter__Command({
  model_Tasks,
  command
}: _Api___modelAfter__Command_<"SEE">): _Model_Tasks_ {
  return openChangedIn__Model({
    model_Tasks,
    id_Task: command.id_Task,
    change: (task) => ({
      ...task,
      seen: {
        kind: "TAKEN",
        id_Job: command.id_Job,
        stamp: command.stamp,
        files: command.files,
        proposals: task.proposals.map((proposal) => ({
          id_Proposal: proposal.id,
          decision: proposal.decision.kind
        }))
      }
    })
  })
}

function REQUEST_modelAfter__Command({
  model_Tasks,
  command
}: _Api___modelAfter__Command_<"REQUEST">): _Model_Tasks_ {
  return openChangedIn__Model({
    model_Tasks,
    id_Task: command.id_Task,
    change: (task) => task.requests.some((request) => request.id === command.request.id)
      ? task
      : {
        ...task,
        requests: [
          ...task.requests,
          requestOf__Asked({
            asked_Request: command.request,
            stamp: command.stamp
          })
        ]
      }
  })
}

interface _Api___openChangedIn__Model_ {
  model_Tasks: _Model_Tasks_
  id_Task: string
  change: (task: _OPEN_Task_Tasks_) => _Task_Tasks_
}

function openChangedIn__Model({
  model_Tasks,
  id_Task,
  change
}: _Api___openChangedIn__Model_): _Model_Tasks_ {
  const tasks = model_Tasks.tasks.map((task) => task.id === id_Task && task.kind === "OPEN" ? change(task) : task)
  return tasks.every((
    task,
    index
  ) => task === model_Tasks.tasks[index])
    ? model_Tasks
    : {
      tasks
    }
}

function EDIT_modelAfter__Command({
  model_Tasks,
  command
}: _Api___modelAfter__Command_<"EDIT">): _Model_Tasks_ {
  return openChangedIn__Model({
    model_Tasks,
    id_Task: command.id_Task,
    change: (task) => requestsChangedIn__Task({
      task,
      change: (request) => request.id === command.id_Request && request.status.kind === "STAGED" && request.notes !== command.notes
        ? {
          ...request,
          notes: command.notes
        }
        : request
    })
  })
}

interface _Api___requestsChangedIn__Task_ {
  task: _OPEN_Task_Tasks_
  change: (request: _Request_Tasks_) => _Request_Tasks_
}

function requestsChangedIn__Task({
  task,
  change
}: _Api___requestsChangedIn__Task_): _OPEN_Task_Tasks_ {
  const requests = task.requests.map(change)
  return requests.every((
    request,
    index
  ) => request === task.requests[index])
    ? task
    : {
      ...task,
      requests
    }
}

function REMOVE_modelAfter__Command({
  model_Tasks,
  command
}: _Api___modelAfter__Command_<"REMOVE">): _Model_Tasks_ {
  return openChangedIn__Model({
    model_Tasks,
    id_Task: command.id_Task,
    change: (task) => task.requests.some((request) => request.id === command.id_Request && request.status.kind === "STAGED")
      ? {
        ...task,
        requests: task.requests.filter((request) => request.id !== command.id_Request)
      }
      : task
  })
}

function DISMISS_modelAfter__Command({
  model_Tasks,
  command
}: _Api___modelAfter__Command_<"DISMISS">): _Model_Tasks_ {
  return openChangedIn__Model({
    model_Tasks,
    id_Task: command.id_Task,
    change: (task) => task.requests.some((request) => request.id === command.id_Request && request.status.kind === "ADDRESSED")
      ? {
        ...task,
        requests: task.requests.filter((request) => request.id !== command.id_Request)
      }
      : task
  })
}

function START_modelAfter__Command({
  model_Tasks,
  command
}: _Api___modelAfter__Command_<"START">): _Model_Tasks_ {
  return openChangedIn__Model({
    model_Tasks,
    id_Task: command.id_Task,
    change: (task) => {
      const ids_Revising = idsOf__Proposals_Revising({
        task
      })
      const task_Started = requestsChangedIn__Task({
        task,
        change: (request) => request.status.kind !== "STAGED" || !isInScope__Request({
          task,
          scope: command.scope,
          request
        }) || (request.aim.kind === "PROPOSAL" && ids_Revising.includes(request.aim.id_Proposal))
          ? request
          : {
            ...request,
            status: {
              kind: "WITH_AGENT",
              stamp: command.stamp
            }
          }
      })
      return task_Started === task || task_Started.start.kind === "STARTED"
        ? task_Started
        : {
          ...task_Started,
          start: {
            kind: "STARTED",
            stamp: command.stamp
          }
        }
    }
  })
}

interface _Api___idsOf__Proposals_Revising_ {
  task: _Task_Tasks_
}

function idsOf__Proposals_Revising({
  task
}: _Api___idsOf__Proposals_Revising_): Array<string> {
  return task.requests.flatMap((request) => request.status.kind === "WITH_AGENT" && request.aim.kind === "PROPOSAL" ? [request.aim.id_Proposal] : [])
}

interface _Api___isInScope__Request_<Kind extends _Scope_Tasks_["kind"]> {
  task: _Task_Tasks_
  scope: Extract<
    _Scope_Tasks_,
    __BASE_Scope_Tasks_<Kind>
  >
  request: _Request_Tasks_
}

function isInScope__Request<Kind extends _Scope_Tasks_["kind"]>({
  task,
  scope,
  request
}: _Api___isInScope__Request_<Kind>): boolean {
  const isInScope = INSCOPEMAP__KIND_SCOPE[scope.kind]
  return isInScope({
    task,
    scope,
    request
  })
}

type _InScopeMap__Kind_Scope_ = {
  [Kind in _Scope_Tasks_["kind"]]: (api_InScope: _Api___isInScope__Request_<Kind>) => boolean
}

const INSCOPEMAP__KIND_SCOPE: _InScopeMap__Kind_Scope_ = {
  TASK: () => true,
  DOCUMENT: ({
    task,
    scope,
    request
  }) => pathOf__Aim({
    task,
    aim: request.aim
  }) === scope.path,
  PROPOSALS: ({
    scope,
    request
  }) => request.aim.kind === "PROPOSAL" && scope.ids_Proposal.includes(request.aim.id_Proposal),
  REQUESTS: ({
    scope,
    request
  }) => scope.ids_Request.includes(request.id)
}

interface _Api___pathOf__Aim_ {
  task: _Task_Tasks_
  aim: _Aim_Request_Tasks_
}

function pathOf__Aim({
  task,
  aim
}: _Api___pathOf__Aim_): string {
  return aim.kind === "DOCUMENT"
    ? aim.path
    : aim.kind === "PROPOSAL"
      ? task.proposals.find((proposal) => proposal.id === aim.id_Proposal)?.path ?? ""
      : ""
}

function STOP_modelAfter__Command({
  model_Tasks,
  command
}: _Api___modelAfter__Command_<"STOP">): _Model_Tasks_ {
  return openChangedIn__Model({
    model_Tasks,
    id_Task: command.id_Task,
    change: (task) => requestsChangedIn__Task({
      task,
      change: (request) => request.status.kind === "WITH_AGENT" && isInScope__Request({
        task,
        scope: command.scope,
        request
      })
        ? {
          ...request,
          status: {
            kind: "STAGED"
          }
        }
        : request
    })
  })
}

function PROPOSE_modelAfter__Command({
  model_Tasks,
  command
}: _Api___modelAfter__Command_<"PROPOSE">): _Model_Tasks_ {
  return openChangedIn__Model({
    model_Tasks,
    id_Task: command.id_Task,
    change: (task) => task.proposals.some((proposal) => proposal.id === command.proposal.id)
      ? {
        ...task,
        proposals: task.proposals.map((proposal) => proposal.id === command.proposal.id
          ? {
            ...proposal,
            path: command.proposal.path,
            effect: command.proposal.effect,
            title: command.proposal.title,
            rationale: command.proposal.rationale,
            decision: {
              kind: "OPEN"
            }
          }
          : proposal)
      }
      : {
        ...task,
        proposals: [
          ...task.proposals,
          {
            id: command.proposal.id,
            path: command.proposal.path,
            effect: command.proposal.effect,
            title: command.proposal.title,
            rationale: command.proposal.rationale,
            made: command.stamp,
            decision: {
              kind: "OPEN"
            },
            dismissal: {
              kind: "NONE"
            },
            round: {
              kind: "NONE"
            }
          }
        ]
      }
  })
}

function ADDRESS_modelAfter__Command({
  model_Tasks,
  command
}: _Api___modelAfter__Command_<"ADDRESS">): _Model_Tasks_ {
  return openChangedIn__Model({
    model_Tasks,
    id_Task: command.id_Task,
    change: (task) => requestsChangedIn__Task({
      task,
      change: (request) => request.status.kind === "WITH_AGENT" && command.ids_Request.includes(request.id)
        ? {
          ...request,
          status: {
            kind: "ADDRESSED",
            answer: command.answer
          },
          turns: command.note === ""
            ? request.turns
            : [
              ...request.turns,
              {
                kind: "NOTE",
                text: command.note,
                made: command.stamp
              }
            ]
        }
        : request
    })
  })
}

function ASK_modelAfter__Command({
  model_Tasks,
  command
}: _Api___modelAfter__Command_<"ASK">): _Model_Tasks_ {
  return openChangedIn__Model({
    model_Tasks,
    id_Task: command.id_Task,
    change: (task) => command.question.text.trim() === "" || task.questions.some((question) => question.id === command.question.id) || !isAskable__On({
      task,
      on: command.question.on
    })
      ? task
      : {
        ...task,
        questions: [
          ...task.questions,
          {
            id: command.question.id,
            on: command.question.on,
            text: command.question.text,
            asked: command.stamp,
            state: {
              kind: "OPEN"
            }
          }
        ]
      }
  })
}

function ANSWER_modelAfter__Command({
  model_Tasks,
  command
}: _Api___modelAfter__Command_<"ANSWER">): _Model_Tasks_ {
  return openChangedIn__Model({
    model_Tasks,
    id_Task: command.id_Task,
    change: (task) => questionsChangedIn__Task({
      task,
      change: (question) => question.id === command.id_Question && question.state.kind === "OPEN" && command.text.trim() !== ""
        ? {
          ...question,
          state: {
            kind: "ANSWERED",
            text: command.text,
            stamp: command.stamp
          }
        }
        : question
    })
  })
}

interface _Api___questionsChangedIn__Task_ {
  task: _Task_Tasks_
  change: (question: _Question_Tasks_) => _Question_Tasks_
}

function questionsChangedIn__Task({
  task,
  change
}: _Api___questionsChangedIn__Task_): _Task_Tasks_ {
  const questions = task.questions.map(change)
  return questions.every((
    question,
    index
  ) => question === task.questions[index])
    ? task
    : {
      ...task,
      questions
    }
}

function LAPSE_modelAfter__Command({
  model_Tasks,
  command
}: _Api___modelAfter__Command_<"LAPSE">): _Model_Tasks_ {
  return openChangedIn__Model({
    model_Tasks,
    id_Task: command.id_Task,
    change: (task) => questionsChangedIn__Task({
      task,
      change: (question) => command.ids_Question.includes(question.id) && question.state.kind === "OPEN"
        ? {
          ...question,
          state: {
            kind: "LAPSED",
            stamp: command.stamp
          }
        }
        : question
    })
  })
}

function DECIDE_modelAfter__Command({
  model_Tasks,
  command
}: _Api___modelAfter__Command_<"DECIDE">): _Model_Tasks_ {
  return openChangedIn__Model({
    model_Tasks,
    id_Task: command.id_Task,
    change: (task) => {
      const proposal_Decided = task.proposals.find((proposal) => proposal.id === command.id_Proposal)
      return proposal_Decided === undefined || proposal_Decided.decision.kind === command.decision
        ? task
        : {
          ...task,
          proposals: task.proposals.map((proposal) => proposal === proposal_Decided
            ? {
              ...proposal,
              decision: decisionOf__Kind({
                kind: command.decision,
                stamp: command.stamp
              })
            }
            : proposal),
          requests: command.decision === "OPEN"
            ? task.requests
            : task.requests.filter((request) => !(request.status.kind !== "ADDRESSED" && request.aim.kind === "PROPOSAL" && request.aim.id_Proposal === command.id_Proposal))
        }
    }
  })
}

interface _Api___decisionOf__Kind_ {
  kind: _Kind_Decision_
  stamp: _Stamp_Tasks_
}

function decisionOf__Kind({
  kind,
  stamp
}: _Api___decisionOf__Kind_): _Decision_Proposal_Tasks_ {
  return kind === "OPEN"
    ? {
      kind
    }
    : {
      kind,
      stamp
    }
}

function DISMISS_PROPOSAL_modelAfter__Command({
  model_Tasks,
  command
}: _Api___modelAfter__Command_<"DISMISS_PROPOSAL">): _Model_Tasks_ {
  return openChangedIn__Model({
    model_Tasks,
    id_Task: command.id_Task,
    change: (task) => proposalChangedIn__Task({
      task,
      id_Proposal: command.id_Proposal,
      change: (proposal) => proposal.dismissal.kind === "DISMISSED"
        ? proposal
        : {
          ...proposal,
          dismissal: {
            kind: "DISMISSED",
            stamp: command.stamp
          }
        }
    })
  })
}

function BEGIN_ROUND_modelAfter__Command({
  model_Tasks,
  command
}: _Api___modelAfter__Command_<"BEGIN_ROUND">): _Model_Tasks_ {
  return openChangedIn__Model({
    model_Tasks,
    id_Task: command.id_Task,
    change: (task) => proposalChangedIn__Task({
      task,
      id_Proposal: command.id_Proposal,
      change: (proposal) => ({
        ...proposal,
        round: {
          kind: "ASKED",
          number: (proposal.round.kind === "ASKED" ? proposal.round.number : 0) + 1,
          version: command.version,
          requests: command.requests
        }
      })
    })
  })
}

interface _Api___proposalChangedIn__Task_ {
  task: _Task_Tasks_
  id_Proposal: string
  change: (proposal: _Proposal_Tasks_) => _Proposal_Tasks_
}

function proposalChangedIn__Task({
  task,
  id_Proposal,
  change
}: _Api___proposalChangedIn__Task_): _Task_Tasks_ {
  const proposal = task.proposals.find((proposal_Each) => proposal_Each.id === id_Proposal)
  const proposal_Changed = proposal === undefined ? undefined : change(proposal)
  return proposal_Changed === undefined || proposal_Changed === proposal
    ? task
    : {
      ...task,
      proposals: task.proposals.map((proposal_Each) => proposal_Each === proposal ? proposal_Changed : proposal_Each)
    }
}

function RESTATE_modelAfter__Command({
  model_Tasks,
  command
}: _Api___modelAfter__Command_<"RESTATE">): _Model_Tasks_ {
  return openChangedIn__Model({
    model_Tasks,
    id_Task: command.id_Task,
    change: (task) => {
      const head_Before = task.heads.find((head) => head.path === command.head.path)
      if (head_Before === command.head) return task
      const isEmpty = command.head.proposed.length + command.head.stale.length === 0
      if (head_Before === undefined && isEmpty) return task
      return {
        ...task,
        heads: head_Before === undefined
          ? [
            ...task.heads,
            command.head
          ]
          : isEmpty
            ? task.heads.filter((head) => head !== head_Before)
            : task.heads.map((head) => head === head_Before ? command.head : head)
      }
    }
  })
}

function RENAME_modelAfter__Command({
  model_Tasks,
  command
}: _Api___modelAfter__Command_<"RENAME">): _Model_Tasks_ {
  return openChangedIn__Model({
    model_Tasks,
    id_Task: command.id_Task,
    change: (task) => task.name === command.name
      ? task
      : {
        ...task,
        name: command.name
      }
  })
}

function MOVE_FILE_modelAfter__Command({
  model_Tasks,
  command
}: _Api___modelAfter__Command_<"MOVE_FILE">): _Model_Tasks_ {
  const pathOf = (path: string) => path === command.path ? command.path_To : path
  const tasks = model_Tasks.tasks.map((task): _Task_Tasks_ => {
    const isOn = (task.seen.kind === "TAKEN" && task.seen.files.some((file_Seen) => file_Seen.path === command.path)) || task.heads.some((head) => head.path === command.path) || task.proposals.some((proposal) => proposal.path === command.path) || task.summaries_Document.some((summary) => summary.path === command.path) || task.requests.some((request) => request.aim.kind === "DOCUMENT" && request.aim.path === command.path) || task.questions.some((question) => question.on.kind === "DOCUMENT" && question.on.path === command.path)
    return !isOn
      ? task
      : {
        ...task,
        summaries_Document: task.summaries_Document.map((summary) => ({
          ...summary,
          path: pathOf(summary.path)
        })),
        requests: task.requests.map((request) => request.aim.kind === "DOCUMENT"
          ? {
            ...request,
            aim: {
              ...request.aim,
              path: pathOf(request.aim.path)
            }
          }
          : request),
        questions: task.questions.map((question) => question.on.kind === "DOCUMENT"
          ? {
            ...question,
            on: {
              ...question.on,
              path: pathOf(question.on.path)
            }
          }
          : question),
        proposals: task.proposals.map((proposal) => ({
          ...proposal,
          path: pathOf(proposal.path)
        })),
        heads: task.heads.map((head) => ({
          ...head,
          path: pathOf(head.path)
        })),
        seen: task.seen.kind === "TAKEN"
          ? {
            ...task.seen,
            files: task.seen.files.map((file_Seen) => ({
              ...file_Seen,
              path: pathOf(file_Seen.path)
            }))
          }
          : task.seen
      }
  })
  return tasks.every((task, index) => task === model_Tasks.tasks[index])
    ? model_Tasks
    : {
      tasks
    }
}

function SUMMARIZE_modelAfter__Command({
  model_Tasks,
  command
}: _Api___modelAfter__Command_<"SUMMARIZE">): _Model_Tasks_ {
  return openChangedIn__Model({
    model_Tasks,
    id_Task: command.id_Task,
    change: (task) => ({
      ...task,
      summary: command.summary,
      summaries_Document: command.summaries_Document
    })
  })
}

// a head's changes boxed as the core's reading boxed them, the program
// having run it, taken only where they're the very changes that were read,
// each still unread; where any has changed since, nothing's taken, and
// what's unread is read again
function READ_HEAD_modelAfter__Command({
  model_Tasks,
  command
}: _Api___modelAfter__Command_<"READ_HEAD">): _Model_Tasks_ {
  return openChangedIn__Model({
    model_Tasks,
    id_Task: command.id_Task,
    change: (task) => ({
      ...task,
      heads: task.heads.map((head) => head.path === command.path && isSame__Unboxed({
        proposed: head.proposed,
        proposed_Other: command.proposed
      })
        ? {
          ...head,
          proposed: boxedFrom__Read({
            proposed: head.proposed,
            proposed_Read: command.proposed
          })
        }
        : head)
    })
  })
}

interface _Api___isSame__Unboxed_ {
  proposed: Array<_Changes_Source_>
  proposed_Other: Array<_Changes_Source_>
}

// the same changes, however they're boxed
function isSame__Unboxed({
  proposed,
  proposed_Other
}: _Api___isSame__Unboxed_): boolean {
  const unboxed = (key: string, value: unknown) => key === "boxed" ? undefined : value
  return JSON.stringify(proposed, unboxed) === JSON.stringify(proposed_Other, unboxed)
}

interface _Api___boxedFrom__Read_ {
  proposed: Array<_Changes_Source_>
  proposed_Read: Array<_Changes_Source_>
}

// each change still unread boxed as it was read, what's stated on its words
// too; every other as it is
function boxedFrom__Read({
  proposed,
  proposed_Read
}: _Api___boxedFrom__Read_): Array<_Changes_Source_> {
  return proposed.map((
    changes_Source,
    index_Source
  ) => ({
    ...changes_Source,
    changes: changes_Source.changes.map((
      change,
      index
    ) => {
      const change_Read = proposed_Read[index_Source]?.changes[index]
      return change.kind === "REPLACE" && change_Read?.kind === "REPLACE"
        ? {
          ...change,
          boxed: change.boxed.kind === "UNREAD" ? change_Read.boxed : change.boxed,
          within: boxedFrom__Read({
            proposed: change.within,
            proposed_Read: change_Read.within
          })
        }
        : change
    }) as _Changes_Source_["changes"]
  }))
}

function APPLY_modelAfter__Command({
  model_Tasks,
  command
}: _Api___modelAfter__Command_<"APPLY">): _Model_Tasks_ {
  return openChangedIn__Model({
    model_Tasks,
    id_Task: command.id_Task,
    change: (task) => task.requests.some((request) => request.status.kind === "WITH_AGENT") || countsOf__Task({
      task
    }).count_Conflicts > 0
      ? task
      : resolvedOf__Task({
        task,
        resolution: {
          how: "APPLIED",
          stamp: command.stamp
        }
      })
  })
}

interface _Api___resolvedOf__Task_ {
  task: _OPEN_Task_Tasks_
  resolution: _Resolution_Task_
}

function resolvedOf__Task({
  task,
  resolution
}: _Api___resolvedOf__Task_): _RESOLVED_Task_Tasks_ {
  return {
    ...task,
    kind: "RESOLVED",
    resolution
  }
}

function CANCEL_modelAfter__Command({
  model_Tasks,
  command
}: _Api___modelAfter__Command_<"CANCEL">): _Model_Tasks_ {
  return openChangedIn__Model({
    model_Tasks,
    id_Task: command.id_Task,
    change: (task) => task.start.kind === "UNSTARTED"
      ? task
      : resolvedOf__Task({
        task: requestsChangedIn__Task({
          task,
          change: (request) => request.status.kind === "WITH_AGENT"
            ? {
              ...request,
              status: {
                kind: "STAGED"
              }
            }
            : request
        }),
        resolution: {
          how: "CANCELED",
          stamp: command.stamp
        }
      })
  })
}

function DISCARD_modelAfter__Command({
  model_Tasks,
  command
}: _Api___modelAfter__Command_<"DISCARD">): _Model_Tasks_ {
  return openChangedIn__Model({
    model_Tasks,
    id_Task: command.id_Task,
    change: (task) => task.start.kind === "STARTED"
      ? task
      : resolvedOf__Task({
        task,
        resolution: {
          how: "DISCARDED",
          stamp: command.stamp
        }
      })
  })
}

function COLLECT_modelAfter__Command({
  model_Tasks,
  command
}: _Api___modelAfter__Command_<"COLLECT">): _Model_Tasks_ {
  const tasks = model_Tasks.tasks.filter((task) => !(task.kind === "RESOLVED" && command.ids_Task.includes(task.id)))
  return tasks.length === model_Tasks.tasks.length
    ? model_Tasks
    : {
      tasks
    }
}

interface _Api___stateOf__Task_ {
  task: _Task_Tasks_
}

type _State_Task_Tasks_ = "DRAFT" | "WORKING" | "YOUR_TURN" | _How_Resolution_

function stateOf__Task({
  task
}: _Api___stateOf__Task_): _State_Task_Tasks_ {
  return task.kind === "RESOLVED"
    ? task.resolution.how
    : task.start.kind === "UNSTARTED"
      ? "DRAFT"
      : task.requests.some((request) => request.status.kind === "WITH_AGENT")
        ? "WORKING"
        : "YOUR_TURN"
}

interface _Api___countsOf__Task_ {
  task: _Task_Tasks_
}

interface _Counts_Task_Tasks_ {
  count_Undecided: number
  count_Conflicts: number
  count_Staged: number
  count_Running: number
}

function countsOf__Task({
  task
}: _Api___countsOf__Task_): _Counts_Task_Tasks_ {
  return {
    count_Undecided: task.proposals.filter((proposal) => proposal.decision.kind === "OPEN").length,
    count_Conflicts: task.heads.flatMap((head) => head.stale).filter((stale_Source) => isOwn__Source({
      task,
      source: stale_Source.source
    })).reduce((
      sum,
      stale_Source
    ) => sum + stale_Source.changes_Stale.length + stale_Source.count_Dropped, 0),
    count_Staged: task.requests.filter((request) => request.status.kind === "STAGED").length,
    count_Running: task.requests.filter((request) => request.status.kind === "WITH_AGENT").length
  }
}

interface _Api___isOwn__Source_ {
  task: _Task_Tasks_
  source: string
}

function isOwn__Source({
  task,
  source
}: _Api___isOwn__Source_): boolean {
  const proposal = task.proposals.find((proposal_Each) => proposal_Each.id === source)
  return proposal === undefined || proposal.decision.kind === "ACCEPTED"
}

interface _Api___pathsOf__Task_ {
  task: _Task_Tasks_
}

function pathsOf__Task({
  task
}: _Api___pathsOf__Task_): Array<string> {
  return [
    ...new Set([
      ...task.proposals.map((proposal) => proposal.path),
      ...task.requests.flatMap((request) => request.aim.kind === "DOCUMENT" ? [request.aim.path] : []),
      ...task.summaries_Document.map((summary_Document) => summary_Document.path),
      ...task.heads.map((head) => head.path)
    ])
  ]
}

interface _Api___questionOpenOf__Request_ {
  task: _Task_Tasks_
  id_Request: string
}

function questionOpenOf__Request({
  task,
  id_Request
}: _Api___questionOpenOf__Request_): _Question_Tasks_ | undefined {
  return task.questions.find((question) => question.on.kind === "REQUEST" && question.on.id_Request === id_Request && question.state.kind === "OPEN")
}

interface _Api___isAskable__On_ {
  task: _Task_Tasks_
  on: _On_Question_
}

function isAskable__On({
  task,
  on
}: _Api___isAskable__On_): boolean {
  if (on.kind === "TASK") return true
  if (on.kind === "DOCUMENT") {
    return pathsOf__Task({
      task
    }).includes(on.path)
  }
  if (on.kind === "PROPOSAL") return task.proposals.some((proposal) => proposal.id === on.id_Proposal)
  return task.requests.some((request) => request.id === on.id_Request && request.status.kind === "WITH_AGENT") && questionOpenOf__Request({
    task,
    id_Request: on.id_Request
  }) === undefined
}

interface _Api___idOf__Question_Next_ {
  task: _Task_Tasks_
}

function idOf__Question_Next({
  task
}: _Api___idOf__Question_Next_): string {
  return `q-${task.questions.length + 1}`
}
