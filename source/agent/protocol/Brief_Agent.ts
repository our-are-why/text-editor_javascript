import {
  pathsOf__Task,
  type _Task_Tasks_,
  type _Request_Tasks_,
  type _Question_Tasks_,
  type _Proposal_Tasks_,
  type _Kind_Decision_
} from "../../core/tasks/index.ts"
import type {
  _Model_Documents_,
  _From_Edit_,
  __BASE_From_Edit_
} from "../../core/documents/index.ts"
import {
  changedOf__Task,
  type _Changed_Document_,
  type _Run_Changed_,
  type _By_Run_,
  type __BASE_By_Run_,
  happenedOf__Task,
  type _Happened_Task_,
  type __BASE_Happened_Task_,
  type _Problem_Task_,
  type _Problem_Copy_
} from "../../core/shell/index.ts"
import { diffOf__Texts } from "./Diff_Agent.ts"

export {
  briefOf__Job,
  type _Api___briefOf__Job_,
  type _Brief_Job_,
  type _Task_Brief_,
  type _Changed_Brief_,
  type _Edit_Brief_
}

interface _Api___briefOf__Job_ {
  task: _Task_Tasks_
  ids_Request: Array<string>
  model_Documents: _Model_Documents_
  problems: Array<_Problem_Task_>
}

interface _Brief_Job_ {
  task: _Task_Brief_
  problems: Array<_Problem_Copy_>
  requests: Array<_Request_Tasks_>
  requests_Other: Array<_Request_Tasks_>
  questions: Array<_Question_Tasks_>
  proposals: Array<_Proposal_Tasks_>
  files: Array<string>
  changed: Array<_Changed_Brief_>
  happened: Array<string>
}

interface _Task_Brief_ {
  id: string
  name: string
  summary: string
}

interface _Changed_Brief_ {
  path: string
  since: string
  said: string
  edits: Array<_Edit_Brief_>
}

interface _Edit_Brief_ {
  by: string
  diff: string
}

function briefOf__Job({
  task,
  ids_Request,
  model_Documents,
  problems
}: _Api___briefOf__Job_): _Brief_Job_ {
  return {
    task: {
      id: task.id,
      name: task.name,
      summary: task.summary
    },
    problems: problems.map((problem_Task) => ({
      path: problem_Task.path,
      line: problem_Task.line,
      label: problem_Task.label
    })),
    requests: task.requests.filter((request) => ids_Request.includes(request.id)),
    requests_Other: task.requests.filter((request) => !ids_Request.includes(request.id) && request.status.kind !== "ADDRESSED"),
    questions: task.questions,
    proposals: task.proposals,
    files: pathsOf__Task({
      task
    }),
    changed: changedBriefsOf__Task({
      task,
      model_Documents
    }),
    happened: happenedOf__Task({
      task
    }).map((happened_Task) => saidOf__Happened({
      happened_Task
    }))
  }
}

interface _Api___changedBriefsOf__Task_ {
  task: _Task_Tasks_
  model_Documents: _Model_Documents_
}

function changedBriefsOf__Task({
  task,
  model_Documents
}: _Api___changedBriefsOf__Task_): Array<_Changed_Brief_> {
  const seen = task.seen
  if (seen.kind === "NONE") return []
  return changedOf__Task({
    task,
    model_Documents
  }).map((changed_Document) => changedBriefOf__Document({
    changed_Document,
    since: `job ${seen.id_Job}, taken ${seen.stamp.at}`
  }))
}

interface _Api___changedBriefOf__Document_ {
  changed_Document: _Changed_Document_
  since: string
}

function changedBriefOf__Document({
  changed_Document,
  since
}: _Api___changedBriefOf__Document_): _Changed_Brief_ {
  const runs = changed_Document.kind === "TOLD" ? changed_Document.runs : []
  const said_Edits = changed_Document.kind === "TOLD"
    ? `changed by ${runs.map((run) => byOf__Run({
      by: run.by
    })).join(", then by ")}`
    : "changed, but what changed isn't kept"
  return {
    path: changed_Document.path,
    since,
    said: changed_Document.isPresent ? said_Edits : `${said_Edits}; it's been deleted`,
    edits: runs.map((run: _Run_Changed_) => ({
      by: byOf__Run({
        by: run.by
      }),
      diff: diffOf__Texts({
        text_Before: run.text_Before,
        text_After: run.text_After
      })
    }))
  }
}

interface _Api___byOf__Run_<Kind extends _By_Run_["kind"]> {
  by: Extract<
    _By_Run_,
    __BASE_By_Run_<Kind>
  >
}

function byOf__Run<Kind extends _By_Run_["kind"]>({
  by
}: _Api___byOf__Run_<Kind>): string {
  const byOf = BYMAP__RUN[by.kind]
  return byOf({
    by
  })
}

type _ByMap__Run_ = {
  [Kind in _By_Run_["kind"]]: (api_By: _Api___byOf__Run_<Kind>) => string
}

const BYMAP__RUN: _ByMap__Run_ = {
  FILE: ({
    by
  }) => byOf__From({
    from: by.from
  }),
  TASK: () => "this task: your edits in it, and its proposals decided"
}

interface _Api___byOf__From_<Kind extends _From_Edit_["kind"]> {
  from: Extract<
    _From_Edit_,
    __BASE_From_Edit_<Kind>
  >
}

function byOf__From<Kind extends _From_Edit_["kind"]>({
  from
}: _Api___byOf__From_<Kind>): string {
  const byOf = BYMAP__FROM_EDIT[from.kind]
  return byOf({
    from
  })
}

type _ByMap__From_Edit_ = {
  [Kind in _From_Edit_["kind"]]: (api_By: _Api___byOf__From_<Kind>) => string
}

const BYMAP__FROM_EDIT: _ByMap__From_Edit_ = {
  YOURS: () => "you, outside any task",
  OUTSIDE: () => "a change to the file on disk, from outside doctor",
  APPLIED: ({
    from
  }) => `task ${from.id_Task}, applied`
}

interface _Api___saidOf__Happened_<Kind extends _Happened_Task_["kind"]> {
  happened_Task: Extract<
    _Happened_Task_,
    __BASE_Happened_Task_<Kind>
  >
}

function saidOf__Happened<Kind extends _Happened_Task_["kind"]>({
  happened_Task
}: _Api___saidOf__Happened_<Kind>): string {
  const saidOf = SAIDMAP__HAPPENED[happened_Task.kind]
  return saidOf({
    happened_Task
  })
}

type _SaidMap__Happened_ = {
  [Kind in _Happened_Task_["kind"]]: (api_Said: _Api___saidOf__Happened_<Kind>) => string
}

const SAIDMAP__HAPPENED: _SaidMap__Happened_ = {
  REQUESTED: ({
    happened_Task
  }) => `${happened_Task.at}: you asked ${happened_Task.id_Request}, "${happened_Task.notes}"`,
  ANSWERED: ({
    happened_Task
  }) => `${happened_Task.at}: you answered ${happened_Task.id_Question}, "${happened_Task.question}": "${happened_Task.answer}"`,
  LAPSED: ({
    happened_Task
  }) => `${happened_Task.at}: ${happened_Task.id_Question}, "${happened_Task.question}", lapsed unanswered, its job over`,
  LANDED: ({
    happened_Task
  }) => `${happened_Task.at}: proposal ${happened_Task.id_Proposal}, "${happened_Task.title}", landed`,
  DECIDED: ({
    happened_Task
  }) => `${happened_Task.at}: proposal ${happened_Task.id_Proposal}, "${happened_Task.title}", was ${WORDMAP__DECISION[happened_Task.decision]}`,
  DISMISSED: ({
    happened_Task
  }) => `${happened_Task.at}: proposal ${happened_Task.id_Proposal}, "${happened_Task.title}", was dismissed`,
  REOPENED: ({
    happened_Task
  }) => `proposal ${happened_Task.id_Proposal}, "${happened_Task.title}", was opened again`
}

type _WordMap__Decision_ = {
  [Decision in _Kind_Decision_]: string
}

const WORDMAP__DECISION: _WordMap__Decision_ = {
  OPEN: "reopened",
  ACCEPTED: "accepted",
  REJECTED: "rejected",
  WITHDRAWN: "withdrawn"
}
