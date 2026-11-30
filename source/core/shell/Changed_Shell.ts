import {
  applied__Transaction,
  carriedOf__Head,
  textWith__Sources,
  mergedOf__Texts,
  type _Model_Documents_,
  type _Document_Documents_,
  type _Text_Model_,
  type _From_Edit_,
  type _Edit_Documents_
} from "../documents/index.ts"
import {
  isOwn__Source,
  type _Task_Tasks_,
  type _Kind_Decision_
} from "../tasks/index.ts"

export {
  changedOf__Task,
  type _Api___changedOf__Task_,
  type _Changed_Document_,
  type __BASE_Changed_Document_,
  type _TOLD_Changed_Document_,
  type _UNTOLD_Changed_Document_,
  type _Run_Changed_,
  type _By_Run_,
  type __BASE_By_Run_,
  type _FILE_By_Run_,
  type _TASK_By_Run_,
  textInOf__Task,
  type _Api___textInOf__Task_,
  happenedOf__Task,
  type _Api___happenedOf__Task_,
  type _Happened_Task_,
  type __BASE_Happened_Task_,
  type _REQUESTED_Happened_Task_,
  type _ANSWERED_Happened_Task_,
  type _LAPSED_Happened_Task_,
  type _LANDED_Happened_Task_,
  type _DECIDED_Happened_Task_,
  type _DISMISSED_Happened_Task_,
  type _REOPENED_Happened_Task_
}

// what's changed in each of a task's files since its last job was given
// them, as the agent of its next job is told: the edits to the file since
// the version it was given, in runs by where they came from, you outside
// any task, the file changed on disk, a task applied; then what changed in
// the task itself, your edits in it and its proposals decided, its text
// then made to stand on the file as it is now and set beside its text now,
// so what changed underneath isn't said twice; each run the text before and
// after; or, the edits since no longer kept, that it changed and no more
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
  by: _By_Run_
  text_Before: _Text_Model_
  text_After: _Text_Model_
}

type _By_Run_ = _FILE_By_Run_ | _TASK_By_Run_

interface __BASE_By_Run_<Kind extends string> {
  kind: Kind
}

interface _FILE_By_Run_ extends __BASE_By_Run_<"FILE"> {
  from: _From_Edit_
}

interface _TASK_By_Run_ extends __BASE_By_Run_<"TASK"> {}

function changedOf__Task({
  task,
  model_Documents
}: _Api___changedOf__Task_): Array<_Changed_Document_> {
  if (task.seen.kind === "NONE") return []
  return task.seen.files.flatMap((file_Seen): Array<_Changed_Document_> => {
    const document = model_Documents.documents.find((document_Each) => document_Each.path === file_Seen.path)
    if (document === undefined) return []
    const index = document.version === file_Seen.version ? document.edits.length : document.edits.findLastIndex((edit) => edit.version_From === file_Seen.version)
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
    const text_Then = texts[0] ?? document.text
    const text_Task_Then = mergedOf__Texts({
      text_Base: text_Then,
      text_Ours: document.text,
      text_Theirs: file_Seen.text
    })
    const text_Task_Now = textInOf__Task({
      task,
      document
    })
    const runs = [
      ...runsOf__Edits({
        edits,
        texts
      }),
      ...isSame__Texts({
        text_Model: text_Task_Then,
        text_Other: text_Task_Now
      })
        ? []
        : [
          {
            by: {
              kind: "TASK" as const
            },
            text_Before: text_Task_Then,
            text_After: text_Task_Now
          }
        ]
    ]
    return runs.length === 0
      ? []
      : [
        {
          kind: "TOLD",
          path: document.path,
          isPresent: document.isPresent,
          runs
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
    if (text_Before === undefined || text_After === undefined || isSame__Texts({
      text_Model: text_Before,
      text_Other: text_After
    })) continue
    runs.push({
      by: {
        kind: "FILE",
        from: edit.from
      },
      text_Before,
      text_After
    })
  }
  return runs
}

interface _Api___isSame__Texts_ {
  text_Model: _Text_Model_
  text_Other: _Text_Model_
}

function isSame__Texts({
  text_Model,
  text_Other
}: _Api___isSame__Texts_): boolean {
  return text_Model.lines.join("\n") === text_Other.lines.join("\n")
}

interface _Api___textInOf__Task_ {
  task: _Task_Tasks_
  document: _Document_Documents_
}

// a file as a task has it: the file with the task's own changes written
// in, yours in it and its proposals accepted, carried to the file as it is
function textInOf__Task({
  task,
  document
}: _Api___textInOf__Task_): _Text_Model_ {
  const head = task.heads.find((head_Each) => head_Each.path === document.path)
  if (head === undefined) return document.text
  const proposed = carriedOf__Head({
    document,
    head
  }).proposed
  return textWith__Sources({
    model_TextEditor: {
      document: document.text,
      proposed
    },
    sources: proposed.flatMap((changes_Source) => isOwn__Source({
      task,
      source: changes_Source.source
    })
      ? [changes_Source.source]
      : [])
  })
}

interface _Api___happenedOf__Task_ {
  task: _Task_Tasks_
}

// what's happened in a task since its last job was given it, as the agent
// of its next is told, in the order it happened: requests asked, questions
// answered or lapsed, proposals landed, decided and dismissed, each by its
// stamp; then a proposal decided before and open again since, which has no
// stamp of its own, by what the last job saw of it
type _Happened_Task_ = _REQUESTED_Happened_Task_ | _ANSWERED_Happened_Task_ | _LAPSED_Happened_Task_ | _LANDED_Happened_Task_ | _DECIDED_Happened_Task_ | _DISMISSED_Happened_Task_ | _REOPENED_Happened_Task_

interface __BASE_Happened_Task_<Kind extends string> {
  kind: Kind
}

interface _REQUESTED_Happened_Task_ extends __BASE_Happened_Task_<"REQUESTED"> {
  id_Request: string
  notes: string
  at: string
}

interface _ANSWERED_Happened_Task_ extends __BASE_Happened_Task_<"ANSWERED"> {
  id_Question: string
  question: string
  answer: string
  at: string
}

interface _LAPSED_Happened_Task_ extends __BASE_Happened_Task_<"LAPSED"> {
  id_Question: string
  question: string
  at: string
}

interface _LANDED_Happened_Task_ extends __BASE_Happened_Task_<"LANDED"> {
  id_Proposal: string
  title: string
  at: string
}

interface _DECIDED_Happened_Task_ extends __BASE_Happened_Task_<"DECIDED"> {
  id_Proposal: string
  title: string
  decision: _Kind_Decision_
  at: string
}

interface _DISMISSED_Happened_Task_ extends __BASE_Happened_Task_<"DISMISSED"> {
  id_Proposal: string
  title: string
  at: string
}

interface _REOPENED_Happened_Task_ extends __BASE_Happened_Task_<"REOPENED"> {
  id_Proposal: string
  title: string
}

function happenedOf__Task({
  task
}: _Api___happenedOf__Task_): Array<_Happened_Task_> {
  const seen = task.seen
  if (seen.kind === "NONE") return []
  const isSince = (at: string) => Date.parse(at) > Date.parse(seen.stamp.at)
  const timed: Array<_REQUESTED_Happened_Task_ | _ANSWERED_Happened_Task_ | _LAPSED_Happened_Task_ | _LANDED_Happened_Task_ | _DECIDED_Happened_Task_ | _DISMISSED_Happened_Task_> = [
    ...task.requests.flatMap((request): Array<_REQUESTED_Happened_Task_> => isSince(request.made.at)
      ? [
        {
          kind: "REQUESTED",
          id_Request: request.id,
          notes: request.notes,
          at: request.made.at
        }
      ]
      : []),
    ...task.questions.flatMap((question): Array<_ANSWERED_Happened_Task_ | _LAPSED_Happened_Task_> => question.state.kind === "ANSWERED" && isSince(question.state.stamp.at)
      ? [
        {
          kind: "ANSWERED",
          id_Question: question.id,
          question: question.text,
          answer: question.state.text,
          at: question.state.stamp.at
        }
      ]
      : question.state.kind === "LAPSED" && isSince(question.state.stamp.at)
        ? [
          {
            kind: "LAPSED",
            id_Question: question.id,
            question: question.text,
            at: question.state.stamp.at
          }
        ]
        : []),
    ...task.proposals.flatMap((proposal): Array<_LANDED_Happened_Task_> => isSince(proposal.made.at)
      ? [
        {
          kind: "LANDED",
          id_Proposal: proposal.id,
          title: proposal.title,
          at: proposal.made.at
        }
      ]
      : []),
    ...task.proposals.flatMap((proposal): Array<_DECIDED_Happened_Task_> => proposal.decision.kind !== "OPEN" && isSince(proposal.decision.stamp.at)
      ? [
        {
          kind: "DECIDED",
          id_Proposal: proposal.id,
          title: proposal.title,
          decision: proposal.decision.kind,
          at: proposal.decision.stamp.at
        }
      ]
      : []),
    ...task.proposals.flatMap((proposal): Array<_DISMISSED_Happened_Task_> => proposal.dismissal.kind === "DISMISSED" && isSince(proposal.dismissal.stamp.at)
      ? [
        {
          kind: "DISMISSED",
          id_Proposal: proposal.id,
          title: proposal.title,
          at: proposal.dismissal.stamp.at
        }
      ]
      : [])
  ]
  return [
    ...timed.toSorted((
      happened,
      happened_Other
    ) => Date.parse(happened.at) - Date.parse(happened_Other.at)),
    ...task.proposals.flatMap((proposal): Array<_REOPENED_Happened_Task_> => {
      const decision_Before = seen.proposals.find((proposal_Seen) => proposal_Seen.id_Proposal === proposal.id)?.decision ?? "OPEN"
      return proposal.decision.kind === "OPEN" && decision_Before !== "OPEN"
        ? [
          {
            kind: "REOPENED",
            id_Proposal: proposal.id,
            title: proposal.title
          }
        ]
        : []
    })
  ]
}
