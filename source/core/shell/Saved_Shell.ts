import {
  type _Checked_,
  validOf__Value,
  type _Api___check_,
  invalidOf__Issues,
  checkOf__Also,
  issuesOf__Twice,
  checkOf__Record,
  checkOf__Array,
  CHECK_STRING,
  CHECK_NUMBER,
  CHECK_BOOLEAN,
  checkOf__Kinds,
  checkOf__Literal
} from "../check/index.ts"
import {
  checkedOf__Model_Tasks,
  checkedOf__Scope_Tasks,
  checkedOf__Request_Tasks
} from "../tasks/index.ts"
import {
  checkedOf__Model_Documents,
  checkedOf__Changes_Source,
  checkedOf__Text_Model,
  checkedOf__Ending_File,
  checkedOf__Frame_Head,
  isInside__Range,
  type _Text_Model_,
  type _Changes_Source_
} from "../documents/index.ts"
import type {
  _Model_Shell_,
  _Rename_Shell_
} from "./Shell.ts"
import type {
  _Job_Shell_,
  _State_Job_,
  _QUEUED_State_Job_,
  _BEING_WORKED_ON__State_Job_,
  _DONE_State_Job_,
  _CANCELLED_State_Job_,
  _Offer_Job_,
  _NONE_Offer_Job_,
  _OFFERED_Offer_Job_,
  _Given_Job_
} from "./Jobs_Shell.ts"

export {
  type _Saved_Shell_,
  savedOf__Model_Shell,
  type _Api___savedOf__Model_Shell_,
  modelOf__Saved_Shell,
  type _Api___modelOf__Saved_Shell_,
  checkedOf__Saved_Shell,
  checkedOf__Job_Shell,
  checkedOf__Rename_Shell,
  FORMAT_SAVED__SHELL
}

// the core's state as it's kept across a restart: all of it but where each
// page's edits stand, a connection's, gone with its page; said with the
// format it's written in, so one written by another doctor is read only if
// it's the same
interface _Saved_Shell_ {
  format: number
  model_Tasks: _Model_Shell_["model_Tasks"]
  model_Documents: _Model_Shell_["model_Documents"]
  jobs: _Model_Shell_["jobs"]
  renames: _Model_Shell_["renames"]
}

interface _Api___savedOf__Model_Shell_ {
  model_Shell: _Model_Shell_
}

function savedOf__Model_Shell({
  model_Shell
}: _Api___savedOf__Model_Shell_): _Saved_Shell_ {
  return {
    format: FORMAT_SAVED__SHELL,
    model_Tasks: model_Shell.model_Tasks,
    model_Documents: model_Shell.model_Documents,
    jobs: model_Shell.jobs,
    renames: model_Shell.renames
  }
}

interface _Api___modelOf__Saved_Shell_ {
  saved: unknown
}

// what was saved, read back only whole: every record checked, every field
// of each, and what holds across them, the state made from what was
// checked; or every issue found, each at its place, and nothing of it
function modelOf__Saved_Shell({
  saved
}: _Api___modelOf__Saved_Shell_): _Checked_<_Model_Shell_> {
  const checked = checkedOf__Saved_Shell({
    value: saved,
    path: "saved"
  })
  if (checked.kind === "INVALID") return checked
  return validOf__Value({
    model_Tasks: checked.value.model_Tasks,
    model_Documents: checked.value.model_Documents,
    jobs: checked.value.jobs,
    renames: checked.value.renames,
    bases_Edit: new Map(),
    problems_Task: new Map()
  })
}

// its format first, alone, so one written in another is said so, not
// read as a heap of wrong fields
function checkedOf__Saved_Shell({
  value,
  path
}: _Api___check_): _Checked_<_Saved_Shell_> {
  const format = typeof value === "object" && value !== null && !Array.isArray(value) ? new Map(Object.entries(value)).get("format") : undefined
  if (format !== FORMAT_SAVED__SHELL) return invalidOf__Issues([`${path}.format is ${JSON.stringify(format) ?? "missing"}, and doctor reads ${FORMAT_SAVED__SHELL}`])
  return checkOf__Also<_Saved_Shell_>({
    check: checkOf__Record<_Saved_Shell_>({
      format: CHECK_NUMBER,
      model_Tasks: checkedOf__Model_Tasks,
      model_Documents: checkedOf__Model_Documents,
      jobs: checkOf__Array(checkedOf__Job_Shell),
      renames: checkOf__Array(checkedOf__Rename_Shell)
    }),
    issuesOf: issuesAcross__Saved_Shell
  })({
    value,
    path
  })
}

function checkedOf__Job_Shell({
  value,
  path
}: _Api___check_): _Checked_<_Job_Shell_> {
  return checkOf__Record<_Job_Shell_>({
    id: CHECK_STRING,
    id_Task: CHECK_STRING,
    scope: checkedOf__Scope_Tasks,
    requests: checkOf__Array(checkedOf__Request_Tasks),
    sources: checkOf__Array(CHECK_STRING),
    path: CHECK_STRING,
    version: CHECK_STRING,
    proposed: checkOf__Array(checkedOf__Changes_Source),
    queued: CHECK_NUMBER,
    state: checkedOf__State_Job,
    ids_Question: checkOf__Array(CHECK_STRING)
  })({
    value,
    path
  })
}

function checkedOf__State_Job({
  value,
  path
}: _Api___check_): _Checked_<_State_Job_> {
  return checkOf__Kinds<_State_Job_>({
    QUEUED: checkOf__Record<_QUEUED_State_Job_>({
      kind: checkOf__Literal("QUEUED"),
      offer: checkedOf__Offer_Job
    }),
    BEING_WORKED_ON: checkOf__Record<_BEING_WORKED_ON__State_Job_>({
      kind: checkOf__Literal("BEING_WORKED_ON"),
      taken: CHECK_NUMBER,
      heard: CHECK_NUMBER,
      note: CHECK_STRING,
      givens: checkOf__Array(checkedOf__Given_Job)
    }),
    DONE: checkOf__Record<_DONE_State_Job_>({
      kind: checkOf__Literal("DONE"),
      done: CHECK_NUMBER
    }),
    CANCELLED: checkOf__Record<_CANCELLED_State_Job_>({
      kind: checkOf__Literal("CANCELLED"),
      cancelled: CHECK_NUMBER
    })
  })({
    value,
    path
  })
}

function checkedOf__Offer_Job({
  value,
  path
}: _Api___check_): _Checked_<_Offer_Job_> {
  return checkOf__Kinds<_Offer_Job_>({
    NONE: checkOf__Record<_NONE_Offer_Job_>({
      kind: checkOf__Literal("NONE")
    }),
    OFFERED: checkOf__Record<_OFFERED_Offer_Job_>({
      kind: checkOf__Literal("OFFERED"),
      at: CHECK_NUMBER
    })
  })({
    value,
    path
  })
}

function checkedOf__Given_Job({
  value,
  path
}: _Api___check_): _Checked_<_Given_Job_> {
  return checkOf__Record<_Given_Job_>({
    path: CHECK_STRING,
    version: CHECK_STRING,
    text_Document: checkedOf__Text_Model,
    ending: checkedOf__Ending_File,
    proposed: checkOf__Array(checkedOf__Changes_Source),
    sources: checkOf__Array(CHECK_STRING),
    text: checkedOf__Text_Model,
    isPresent: CHECK_BOOLEAN,
    frames: checkOf__Array(checkedOf__Frame_Head)
  })({
    value,
    path
  })
}

function checkedOf__Rename_Shell({
  value,
  path
}: _Api___check_): _Checked_<_Rename_Shell_> {
  return checkOf__Record<_Rename_Shell_>({
    path: CHECK_STRING,
    path_To: CHECK_STRING
  })({
    value,
    path
  })
}

interface _Api___issuesAcross__Saved_Shell_ {
  value: _Saved_Shell_
  path: string
}

// what holds across the records, that the shell leans on: no two tasks,
// jobs or files of one id or path; each job's task there; each open task's
// changes on a file doctor keeps, and, stated against the file as it is,
// inside it; each job's given changes inside the text it was given; and
// every version the shell carries something from, an open task's changes',
// the files it's seen, a job's and its given files', a proposal's round
// being worked on, one its file has been and still keeps the edits from
function issuesAcross__Saved_Shell({
  value,
  path
}: _Api___issuesAcross__Saved_Shell_): Array<string> {
  const tasks = value.model_Tasks.tasks
  const documents = value.model_Documents.documents
  return [
    ...issuesOf__Twice({
      keys: tasks.map((task) => task.id),
      path: `${path}.model_Tasks.tasks`,
      field: "id"
    }),
    ...issuesOf__Twice({
      keys: documents.map((document) => document.path),
      path: `${path}.model_Documents.documents`,
      field: "path"
    }),
    ...issuesOf__Twice({
      keys: value.jobs.map((job_Shell) => job_Shell.id),
      path: `${path}.jobs`,
      field: "id"
    }),
    ...value.jobs.flatMap((job_Shell, index) => tasks.some((task) => task.id === job_Shell.id_Task)
      ? []
      : [`${path}.jobs[${index}].id_Task names no task, ${job_Shell.id_Task}`]),
    ...tasks.flatMap((task, index_Task) => task.kind !== "OPEN"
      ? []
      : task.heads.flatMap((head, index_Head) => {
        const path_Head = `${path}.model_Tasks.tasks[${index_Task}].heads[${index_Head}]`
        const document = documents.find((document_Each) => document_Each.path === head.path)
        if (document === undefined) return [`${path_Head}.path names no file doctor keeps, ${head.path}`]
        return head.version === document.version
          ? issuesOf__Outside({
            proposed: head.proposed,
            text_Model: document.text,
            path: `${path_Head}.proposed`
          })
          : []
      })),
    ...value.jobs.flatMap((job_Shell, index_Job) => job_Shell.state.kind !== "BEING_WORKED_ON"
      ? []
      : job_Shell.state.givens.flatMap((given, index_Given) => issuesOf__Outside({
        proposed: given.proposed,
        text_Model: given.text_Document,
        path: `${path}.jobs[${index_Job}].state.givens[${index_Given}].proposed`
      }))),
    ...issuesOf__Versions({
      documents,
      versions: versionsCarried__Saved_Shell({
        value,
        path
      })
    })
  ]
}

// a version something's carried from, the file it's on, and where it's said
interface _Version_Carried_ {
  version: string
  path_File: string
  path: string
}

interface _Api___versionsCarried__Saved_Shell_ {
  value: _Saved_Shell_
  path: string
}

function versionsCarried__Saved_Shell({
  value,
  path
}: _Api___versionsCarried__Saved_Shell_): Array<_Version_Carried_> {
  return [
    ...value.model_Tasks.tasks.flatMap((task, index_Task) => task.kind !== "OPEN"
      ? []
      : [
        ...task.heads.map((head, index_Head) => ({
          version: head.version,
          path_File: head.path,
          path: `${path}.model_Tasks.tasks[${index_Task}].heads[${index_Head}].version`
        })),
        ...task.seen.kind !== "TAKEN"
          ? []
          : task.seen.files.map((file_Seen, index_File) => ({
            version: file_Seen.version,
            path_File: file_Seen.path,
            path: `${path}.model_Tasks.tasks[${index_Task}].seen.files[${index_File}].version`
          })),
        ...task.proposals.flatMap((proposal, index_Proposal) => proposal.round.kind === "ASKED" && task.requests.some((request) => request.status.kind === "WITH_AGENT" && request.aim.kind === "PROPOSAL" && request.aim.id_Proposal === proposal.id)
          ? [
            {
              version: proposal.round.version,
              path_File: proposal.path,
              path: `${path}.model_Tasks.tasks[${index_Task}].proposals[${index_Proposal}].round.version`
            }
          ]
          : [])
      ]),
    ...value.jobs.flatMap((job_Shell, index_Job) => job_Shell.state.kind === "QUEUED" || job_Shell.state.kind === "BEING_WORKED_ON"
      ? [
        {
          version: job_Shell.version,
          path_File: job_Shell.path,
          path: `${path}.jobs[${index_Job}].version`
        },
        ...job_Shell.state.kind === "BEING_WORKED_ON"
          ? job_Shell.state.givens.map((given, index_Given) => ({
            version: given.version,
            path_File: given.path,
            path: `${path}.jobs[${index_Job}].state.givens[${index_Given}].version`
          }))
          : []
      ]
      : [])
  ]
}

interface _Api___issuesOf__Versions_ {
  documents: _Saved_Shell_["model_Documents"]["documents"]
  versions: Array<_Version_Carried_>
}

// each version one its file, kept, has been and keeps the edits from; a file
// not kept said elsewhere
function issuesOf__Versions({
  documents,
  versions
}: _Api___issuesOf__Versions_): Array<string> {
  return versions.flatMap((version_Carried) => {
    const document = documents.find((document_Each) => document_Each.path === version_Carried.path_File)
    return document === undefined || document.version === version_Carried.version || document.edits.some((edit) => edit.version_From === version_Carried.version)
      ? []
      : [`${version_Carried.path} is ${version_Carried.version}, which ${version_Carried.path_File} as doctor keeps it never was, or was too long ago to carry from`]
  })
}

interface _Api___issuesOf__Outside_ {
  proposed: Array<_Changes_Source_>
  text_Model: _Text_Model_
  path: string
}

function issuesOf__Outside({
  proposed,
  text_Model,
  path
}: _Api___issuesOf__Outside_): Array<string> {
  return proposed.flatMap((changes_Source, index_Source) => changes_Source.changes.flatMap((change, index_Change) => {
    const path_Change = `${path}[${index_Source}].changes[${index_Change}]`
    return [
      ...isInside__Range({
        text_Model,
        range: change.range
      })
        ? []
        : [`${path_Change}.range isn't inside the text it's stated against`],
      ...change.kind === "MOVE" && !isInside__Range({
        text_Model,
        range: {
          from: change.at,
          to: change.at
        }
      })
        ? [`${path_Change}.at isn't inside the text it's stated against`]
        : [],
      ...change.kind === "REPLACE"
        ? issuesOf__Outside({
          proposed: change.within,
          text_Model: change.next,
          path: `${path_Change}.within`
        })
        : []
    ]
  }))
}

const FORMAT_SAVED__SHELL = 5
