import {
  applied__Transaction,
  type _Model_Documents_,
  type _Text_Model_,
  type _From_Edit_,
  type _Edit_Documents_
} from "../documents/index.ts"
import type { _Task_Tasks_ } from "../tasks/index.ts"

export {
  changedOf__Task,
  type _Api___changedOf__Task_,
  type _Changed_Document_,
  type __BASE_Changed_Document_,
  type _TOLD_Changed_Document_,
  type _UNTOLD_Changed_Document_,
  type _Run_Changed_
}

// what's changed in each of a task's files since its last job was given
// them, as the agent of its next job is told: the edits since the version
// it was given, in runs by where they came from, you outside any task, the
// file changed on disk, a task applied, each run the text before it and
// after; or, its edits since no longer kept, that it changed and no more
interface _Api___changedOf__Task_ {
  task: _Task_Tasks_
  model_Documents: _Model_Documents_
}

type _Changed_Document_ = _TOLD_Changed_Document_ | _UNTOLD_Changed_Document_

interface __BASE_Changed_Document_<Kind extends string> {
  kind: Kind
  path: string
  isPresent: boolean
}

interface _TOLD_Changed_Document_ extends __BASE_Changed_Document_<"TOLD"> {
  runs: Array<_Run_Changed_>
}

interface _UNTOLD_Changed_Document_ extends __BASE_Changed_Document_<"UNTOLD"> {}

interface _Run_Changed_ {
  from: _From_Edit_
  text_Before: _Text_Model_
  text_After: _Text_Model_
}

function changedOf__Task({
  task,
  model_Documents
}: _Api___changedOf__Task_): Array<_Changed_Document_> {
  if (task.seen.kind === "NONE") return []
  return task.seen.files.flatMap((file_Seen): Array<_Changed_Document_> => {
    const document = model_Documents.documents.find((document_Each) => document_Each.path === file_Seen.path)
    if (document === undefined || document.version === file_Seen.version) return []
    const index = document.edits.findLastIndex((edit) => edit.version_From === file_Seen.version)
    if (index === -1) {
      return [
        {
          kind: "UNTOLD",
          path: document.path,
          isPresent: document.isPresent
        }
      ]
    }
    const edits = document.edits.slice(index)
    const texts = textsBefore__Edits({
      edits,
      text_Now: document.text
    })
    return [
      {
        kind: "TOLD",
        path: document.path,
        isPresent: document.isPresent,
        runs: runsOf__Edits({
          edits,
          texts
        })
      }
    ]
  })
}

interface _Api___textsBefore__Edits_ {
  edits: Array<_Edit_Documents_>
  text_Now: _Text_Model_
}

// the text before each edit, and, last, the text now, found by undoing the
// edits from the last, each by its inverse
function textsBefore__Edits({
  edits,
  text_Now
}: _Api___textsBefore__Edits_): Array<_Text_Model_> {
  return edits.toReversed().reduce(
    (
      texts: Array<_Text_Model_>,
      edit
    ) => [
      applied__Transaction({
        model_TextEditor: {
          document: texts[0] ?? text_Now,
          proposed: []
        },
        transaction: edit.transaction_Inverse
      }).model_TextEditor.document,
      ...texts
    ],
    [text_Now]
  )
}

interface _Api___runsOf__Edits_ {
  edits: Array<_Edit_Documents_>
  texts: Array<_Text_Model_>
}

// edits one after another from the same place, one run; a run that left
// the text as it found it, none
function runsOf__Edits({
  edits,
  texts
}: _Api___runsOf__Edits_): Array<_Run_Changed_> {
  const runs: Array<_Run_Changed_> = []
  let index_Run = 0
  for (const [
    index,
    edit
  ] of edits.entries()) {
    const edit_Next = edits[index + 1]
    if (edit_Next !== undefined && JSON.stringify(edit_Next.from) === JSON.stringify(edit.from)) continue
    const text_Before = texts[index_Run]
    const text_After = texts[index + 1]
    index_Run = index + 1
    if (text_Before === undefined || text_After === undefined || text_Before.lines.join("\n") === text_After.lines.join("\n")) continue
    runs.push({
      from: edit.from,
      text_Before,
      text_After
    })
  }
  return runs
}
