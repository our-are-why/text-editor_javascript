import {
  pathsOf__Task,
  type _Task_Tasks_,
  type _Request_Tasks_,
  type _Question_Tasks_,
  type _Proposal_Tasks_
} from "../../core/tasks/index.ts"
import type {
  _Model_Documents_,
  _From_Edit_,
  __BASE_From_Edit_
} from "../../core/documents/index.ts"
import {
  changedOf__Task,
  type _Changed_Document_,
  type _Run_Changed_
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
}

interface _Brief_Job_ {
  task: _Task_Brief_
  requests: Array<_Request_Tasks_>
  requests_Other: Array<_Request_Tasks_>
  questions: Array<_Question_Tasks_>
  proposals: Array<_Proposal_Tasks_>
  files: Array<string>
  changed: Array<_Changed_Brief_>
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
  model_Documents
}: _Api___briefOf__Job_): _Brief_Job_ {
  return {
    task: {
      id: task.id,
      name: task.name,
      summary: task.summary
    },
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
    })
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
    ? `changed by ${runs.map((run) => byOf__From({
      from: run.from
    })).join(", then by ")}`
    : "changed, but what changed isn't kept"
  return {
    path: changed_Document.path,
    since,
    said: changed_Document.isPresent ? said_Edits : `${said_Edits}; it's been deleted`,
    edits: runs.map((run: _Run_Changed_) => ({
      by: byOf__From({
        from: run.from
      }),
      diff: diffOf__Texts({
        text_Before: run.text_Before,
        text_After: run.text_After
      })
    }))
  }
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
