import type { _Model_Shell_ } from "./Shell.ts"

export {
  type _Saved_Shell_,
  savedOf__Model_Shell,
  type _Api___savedOf__Model_Shell_,
  modelOf__Saved_Shell,
  type _Api___modelOf__Saved_Shell_,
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

// what was saved, read back only if it's this format and its parts are
// there, lists where lists are; anything else none, never half of it
function modelOf__Saved_Shell({
  saved
}: _Api___modelOf__Saved_Shell_): _Model_Shell_ | undefined {
  if (typeof saved !== "object" || saved === null) return undefined
  if (!("format" in saved) || saved.format !== FORMAT_SAVED__SHELL) return undefined
  if (!("model_Tasks" in saved) || typeof saved.model_Tasks !== "object" || saved.model_Tasks === null || !("tasks" in saved.model_Tasks) || !Array.isArray(saved.model_Tasks.tasks)) return undefined
  if (!("model_Documents" in saved) || typeof saved.model_Documents !== "object" || saved.model_Documents === null || !("documents" in saved.model_Documents) || !Array.isArray(saved.model_Documents.documents)) return undefined
  if (!("jobs" in saved) || !Array.isArray(saved.jobs)) return undefined
  if (!("renames" in saved) || !Array.isArray(saved.renames)) return undefined
  return {
    model_Tasks: {
      tasks: saved.model_Tasks.tasks
    },
    model_Documents: {
      documents: saved.model_Documents.documents
    },
    jobs: saved.jobs,
    renames: saved.renames,
    bases_Edit: new Map()
  }
}

const FORMAT_SAVED__SHELL = 1
