import {
  type _Api___check_,
  type _Checked_,
  checkOf__Also,
  type _Check_,
  issuesOf__Twice,
  checkOf__Record,
  checkOf__Array,
  checkOf__Kinds,
  checkOf__Literal,
  checkOf__Literals,
  CHECK_STRING,
  CHECK_BOOLEAN,
  CHECK_INDEX,
  checkOf__NonEmpty,
  validOf__Value,
  invalidOf__Issues
} from "../check/index.ts"
import {
  checkedOf__Head_Document,
  checkedOf__Text_Model,
  checkedOf__Piece_Text,
  type _Side_Text_
} from "../documents/index.ts"
import type {
  _Model_Tasks_,
  _Task_Tasks_,
  _OPEN_Task_Tasks_,
  _RESOLVED_Task_Tasks_,
  _Stamp_Tasks_,
  _Author_Tasks_,
  _From_Task_,
  _ASKED_From_Task_,
  _KEPT_From_Task_,
  _Summary_Document_,
  _Request_Tasks_,
  _Aim_Request_Tasks_,
  _TASK_Aim_Request_Tasks_,
  _DOCUMENT_Aim_Request_Tasks_,
  _PROPOSAL_Aim_Request_Tasks_,
  _Words_Aim_,
  _ALL_Words_Aim_,
  _QUOTED_Words_Aim_,
  _Status_Request_Tasks_,
  _STAGED_Status_Request_Tasks_,
  _WITH_AGENT__Status_Request_Tasks_,
  _ADDRESSED_Status_Request_Tasks_,
  _Answer_Request_,
  _PROPOSALS_Answer_Request_,
  _NOTHING_Answer_Request_,
  _Turn_Request_Tasks_,
  _NOTE_Turn_Request_Tasks_,
  _Question_Tasks_,
  _On_Question_,
  _REQUEST_On_Question_,
  _TASK_On_Question_,
  _DOCUMENT_On_Question_,
  _PROPOSAL_On_Question_,
  _State_Question_,
  _OPEN_State_Question_,
  _ANSWERED_State_Question_,
  _LAPSED_State_Question_,
  _Proposal_Tasks_,
  _Reading_Proposal_,
  _UNREAD_Reading_Proposal_,
  _READ_Reading_Proposal_,
  _UNREADABLE_Reading_Proposal_,
  _Change_Reading_,
  _Part_Reading_,
  _Effect_Proposal_Tasks_,
  _CHANGE_Effect_Proposal_Tasks_,
  _MAKE_Effect_Proposal_Tasks_,
  _REMOVE_Effect_Proposal_Tasks_,
  _RENAME_Effect_Proposal_Tasks_,
  _Decision_Proposal_Tasks_,
  _OPEN_Decision_Proposal_,
  _ACCEPTED_Decision_Proposal_,
  _REJECTED_Decision_Proposal_,
  _WITHDRAWN_Decision_Proposal_,
  _Kind_Decision_,
  _Dismissal_Proposal_,
  _NONE_Dismissal_Proposal_,
  _DISMISSED_Dismissal_Proposal_,
  _Round_Proposal_,
  _NONE_Round_Proposal_,
  _ASKED_Round_Proposal_,
  _Request_Round_,
  _Start_Task_,
  _UNSTARTED_Start_Task_,
  _STARTED_Start_Task_,
  _Seen_Task_,
  _NONE_Seen_Task_,
  _TAKEN_Seen_Task_,
  _File_Seen_,
  _Proposal_Seen_,
  _Resolution_Task_,
  _How_Resolution_,
  _Scope_Tasks_,
  _TASK_Scope_Tasks_,
  _DOCUMENT_Scope_Tasks_,
  _PROPOSALS_Scope_Tasks_,
  _REQUESTS_Scope_Tasks_
} from "./Model_Tasks.ts"

export {
  checkedOf__Model_Tasks,
  checkedOf__Task_Tasks,
  checkedOf__Stamp_Tasks,
  checkedOf__Time_Stamp,
  checkedOf__From_Task,
  checkedOf__Summary_Document,
  checkedOf__Request_Tasks,
  checkedOf__Aim_Request_Tasks,
  checkedOf__Words_Aim,
  checkedOf__Status_Request_Tasks,
  checkedOf__Answer_Request,
  checkedOf__Turn_Request_Tasks,
  checkedOf__Question_Tasks,
  checkedOf__On_Question,
  checkedOf__State_Question,
  checkedOf__Proposal_Tasks,
  checkedOf__Effect_Proposal_Tasks,
  checkedOf__Round_Proposal,
  checkedOf__Request_Round,
  checkedOf__Start_Task,
  checkedOf__Seen_Task,
  checkedOf__File_Seen,
  checkedOf__Resolution_Task,
  checkedOf__Scope_Tasks
}

// the tasks part's records, as what doctor kept across a restart holds
// them, each checked whole, its checks held by the compiler to its type: a
// field for each of its fields, an entry for each of its kinds; a stamp's
// time one a clock could tell

function checkedOf__Model_Tasks({
  value,
  path
}: _Api___check_): _Checked_<_Model_Tasks_> {
  return checkOf__Record<_Model_Tasks_>({
    tasks: checkOf__Array(checkedOf__Task_Tasks)
  })({
    value,
    path
  })
}

function checkedOf__Task_Tasks({
  value,
  path
}: _Api___check_): _Checked_<_Task_Tasks_> {
  return checkOf__Also<_Task_Tasks_>({
    check: checksOf__Task_Tasks(),
    issuesOf: issuesWithin__Task
  })({
    value,
    path
  })
}

function checksOf__Task_Tasks(): _Check_<_Task_Tasks_> {
  return checkOf__Kinds<_Task_Tasks_>({
    OPEN: checkOf__Record<_OPEN_Task_Tasks_>({
      kind: checkOf__Literal("OPEN"),
      id: CHECK_STRING,
      name: CHECK_STRING,
      made: checkedOf__Stamp_Tasks,
      from: checkedOf__From_Task,
      summary: CHECK_STRING,
      summaries_Document: checkOf__Array(checkedOf__Summary_Document),
      requests: checkOf__Array(checkedOf__Request_Tasks),
      questions: checkOf__Array(checkedOf__Question_Tasks),
      proposals: checkOf__Array(checkedOf__Proposal_Tasks),
      heads: checkOf__Array(checkedOf__Head_Document),
      start: checkedOf__Start_Task,
      seen: checkedOf__Seen_Task
    }),
    RESOLVED: checkOf__Record<_RESOLVED_Task_Tasks_>({
      kind: checkOf__Literal("RESOLVED"),
      id: CHECK_STRING,
      name: CHECK_STRING,
      made: checkedOf__Stamp_Tasks,
      from: checkedOf__From_Task,
      summary: CHECK_STRING,
      summaries_Document: checkOf__Array(checkedOf__Summary_Document),
      requests: checkOf__Array(checkedOf__Request_Tasks),
      questions: checkOf__Array(checkedOf__Question_Tasks),
      proposals: checkOf__Array(checkedOf__Proposal_Tasks),
      heads: checkOf__Array(checkedOf__Head_Document),
      start: checkedOf__Start_Task,
      seen: checkedOf__Seen_Task,
      resolution: checkedOf__Resolution_Task
    })
  })
}

interface _Api___issuesWithin__Task_ {
  value: _Task_Tasks_
  path: string
}

// what holds within a task, that the core leans on, finding each by its id or
// its file: no two requests, questions or proposals of one id, nor two heads
// on one file
function issuesWithin__Task({
  value,
  path
}: _Api___issuesWithin__Task_): Array<string> {
  return [
    ...issuesOf__Twice({
      keys: value.requests.map((request) => request.id),
      path: `${path}.requests`,
      field: "id"
    }),
    ...issuesOf__Twice({
      keys: value.questions.map((question) => question.id),
      path: `${path}.questions`,
      field: "id"
    }),
    ...issuesOf__Twice({
      keys: value.proposals.map((proposal) => proposal.id),
      path: `${path}.proposals`,
      field: "id"
    }),
    ...issuesOf__Twice({
      keys: value.heads.map((head) => head.path),
      path: `${path}.heads`,
      field: "path"
    })
  ]
}

function checkedOf__Stamp_Tasks({
  value,
  path
}: _Api___check_): _Checked_<_Stamp_Tasks_> {
  return checkOf__Record<_Stamp_Tasks_>({
    at: checkedOf__Time_Stamp,
    by: checkOf__Literals<_Author_Tasks_>([
      "HUMAN",
      "AGENT"
    ])
  })({
    value,
    path
  })
}

function checkedOf__Time_Stamp({
  value,
  path
}: _Api___check_): _Checked_<string> {
  const checked = CHECK_STRING({
    value,
    path
  })
  if (checked.kind === "INVALID") return checked
  return Number.isNaN(Date.parse(checked.value))
    ? invalidOf__Issues([`${path} isn't a time`])
    : validOf__Value(checked.value)
}

function checkedOf__From_Task({
  value,
  path
}: _Api___check_): _Checked_<_From_Task_> {
  return checkOf__Kinds<_From_Task_>({
    ASKED: checkOf__Record<_ASKED_From_Task_>({
      kind: checkOf__Literal("ASKED")
    }),
    KEPT: checkOf__Record<_KEPT_From_Task_>({
      kind: checkOf__Literal("KEPT"),
      id_Task: CHECK_STRING
    })
  })({
    value,
    path
  })
}

function checkedOf__Summary_Document({
  value,
  path
}: _Api___check_): _Checked_<_Summary_Document_> {
  return checkOf__Record<_Summary_Document_>({
    path: CHECK_STRING,
    summary: CHECK_STRING
  })({
    value,
    path
  })
}

function checkedOf__Request_Tasks({
  value,
  path
}: _Api___check_): _Checked_<_Request_Tasks_> {
  return checkOf__Record<_Request_Tasks_>({
    id: CHECK_STRING,
    notes: CHECK_STRING,
    made: checkedOf__Stamp_Tasks,
    aim: checkedOf__Aim_Request_Tasks,
    status: checkedOf__Status_Request_Tasks,
    turns: checkOf__Array(checkedOf__Turn_Request_Tasks)
  })({
    value,
    path
  })
}

function checkedOf__Aim_Request_Tasks({
  value,
  path
}: _Api___check_): _Checked_<_Aim_Request_Tasks_> {
  return checkOf__Kinds<_Aim_Request_Tasks_>({
    TASK: checkOf__Record<_TASK_Aim_Request_Tasks_>({
      kind: checkOf__Literal("TASK"),
      words: checkedOf__Words_Aim
    }),
    DOCUMENT: checkOf__Record<_DOCUMENT_Aim_Request_Tasks_>({
      kind: checkOf__Literal("DOCUMENT"),
      words: checkedOf__Words_Aim,
      path: CHECK_STRING
    }),
    PROPOSAL: checkOf__Record<_PROPOSAL_Aim_Request_Tasks_>({
      kind: checkOf__Literal("PROPOSAL"),
      words: checkedOf__Words_Aim,
      id_Proposal: CHECK_STRING
    })
  })({
    value,
    path
  })
}

function checkedOf__Words_Aim({
  value,
  path
}: _Api___check_): _Checked_<_Words_Aim_> {
  return checkOf__Kinds<_Words_Aim_>({
    ALL: checkOf__Record<_ALL_Words_Aim_>({
      kind: checkOf__Literal("ALL")
    }),
    QUOTED: checkOf__Record<_QUOTED_Words_Aim_>({
      kind: checkOf__Literal("QUOTED"),
      pieces: checkOf__NonEmpty(checkedOf__Piece_Text),
      text: CHECK_STRING,
      side: checkOf__Literals<_Side_Text_>([
        "CURRENT",
        "PROPOSED"
      ])
    })
  })({
    value,
    path
  })
}

function checkedOf__Status_Request_Tasks({
  value,
  path
}: _Api___check_): _Checked_<_Status_Request_Tasks_> {
  return checkOf__Kinds<_Status_Request_Tasks_>({
    STAGED: checkOf__Record<_STAGED_Status_Request_Tasks_>({
      kind: checkOf__Literal("STAGED")
    }),
    WITH_AGENT: checkOf__Record<_WITH_AGENT__Status_Request_Tasks_>({
      kind: checkOf__Literal("WITH_AGENT"),
      stamp: checkedOf__Stamp_Tasks
    }),
    ADDRESSED: checkOf__Record<_ADDRESSED_Status_Request_Tasks_>({
      kind: checkOf__Literal("ADDRESSED"),
      answer: checkedOf__Answer_Request
    })
  })({
    value,
    path
  })
}

function checkedOf__Answer_Request({
  value,
  path
}: _Api___check_): _Checked_<_Answer_Request_> {
  return checkOf__Kinds<_Answer_Request_>({
    PROPOSALS: checkOf__Record<_PROPOSALS_Answer_Request_>({
      kind: checkOf__Literal("PROPOSALS"),
      ids_Proposal: checkOf__Array(CHECK_STRING)
    }),
    NOTHING: checkOf__Record<_NOTHING_Answer_Request_>({
      kind: checkOf__Literal("NOTHING")
    })
  })({
    value,
    path
  })
}

function checkedOf__Turn_Request_Tasks({
  value,
  path
}: _Api___check_): _Checked_<_Turn_Request_Tasks_> {
  return checkOf__Kinds<_Turn_Request_Tasks_>({
    NOTE: checkOf__Record<_NOTE_Turn_Request_Tasks_>({
      kind: checkOf__Literal("NOTE"),
      text: CHECK_STRING,
      made: checkedOf__Stamp_Tasks
    })
  })({
    value,
    path
  })
}

function checkedOf__Question_Tasks({
  value,
  path
}: _Api___check_): _Checked_<_Question_Tasks_> {
  return checkOf__Record<_Question_Tasks_>({
    id: CHECK_STRING,
    on: checkedOf__On_Question,
    text: CHECK_STRING,
    asked: checkedOf__Stamp_Tasks,
    state: checkedOf__State_Question
  })({
    value,
    path
  })
}

function checkedOf__On_Question({
  value,
  path
}: _Api___check_): _Checked_<_On_Question_> {
  return checkOf__Kinds<_On_Question_>({
    REQUEST: checkOf__Record<_REQUEST_On_Question_>({
      kind: checkOf__Literal("REQUEST"),
      id_Request: CHECK_STRING
    }),
    TASK: checkOf__Record<_TASK_On_Question_>({
      kind: checkOf__Literal("TASK")
    }),
    DOCUMENT: checkOf__Record<_DOCUMENT_On_Question_>({
      kind: checkOf__Literal("DOCUMENT"),
      path: CHECK_STRING
    }),
    PROPOSAL: checkOf__Record<_PROPOSAL_On_Question_>({
      kind: checkOf__Literal("PROPOSAL"),
      id_Proposal: CHECK_STRING
    })
  })({
    value,
    path
  })
}

function checkedOf__State_Question({
  value,
  path
}: _Api___check_): _Checked_<_State_Question_> {
  return checkOf__Kinds<_State_Question_>({
    OPEN: checkOf__Record<_OPEN_State_Question_>({
      kind: checkOf__Literal("OPEN")
    }),
    ANSWERED: checkOf__Record<_ANSWERED_State_Question_>({
      kind: checkOf__Literal("ANSWERED"),
      text: CHECK_STRING,
      stamp: checkedOf__Stamp_Tasks
    }),
    LAPSED: checkOf__Record<_LAPSED_State_Question_>({
      kind: checkOf__Literal("LAPSED"),
      stamp: checkedOf__Stamp_Tasks
    })
  })({
    value,
    path
  })
}

function checkedOf__Proposal_Tasks({
  value,
  path
}: _Api___check_): _Checked_<_Proposal_Tasks_> {
  return checkOf__Record<_Proposal_Tasks_>({
    id: CHECK_STRING,
    path: CHECK_STRING,
    effect: checkedOf__Effect_Proposal_Tasks,
    title: CHECK_STRING,
    rationale: CHECK_STRING,
    made: checkedOf__Stamp_Tasks,
    decision: checkedOf__Decision_Proposal,
    dismissal: checkedOf__Dismissal_Proposal,
    round: checkedOf__Round_Proposal,
    reading: checkedOf__Reading_Proposal
  })({
    value: readingOf__Unread(value),
    path
  })
}

// a proposal as doctor saved it before proposals were read by their syntax:
// unread, so it's read again
function readingOf__Unread(
  value: unknown
): unknown {
  return typeof value === "object" && value !== null && !Array.isArray(value) && !("reading" in value)
    ? {
      ...value,
      reading: {
        kind: "UNREAD"
      }
    }
    : value
}

function checkedOf__Reading_Proposal({
  value,
  path
}: _Api___check_): _Checked_<_Reading_Proposal_> {
  return checkOf__Kinds<_Reading_Proposal_>({
    UNREAD: checkOf__Record<_UNREAD_Reading_Proposal_>({
      kind: checkOf__Literal("UNREAD")
    }),
    READ: checkOf__Record<_READ_Reading_Proposal_>({
      kind: checkOf__Literal("READ"),
      changes: checkOf__Array(checkOf__Record<_Change_Reading_>({
        before: CHECK_STRING,
        after: CHECK_STRING,
        parts: checkOf__Array(checkOf__Record<_Part_Reading_>({
          unit: CHECK_INDEX,
          kind: checkOf__Literals([
            "NEW",
            "REMOVED",
            "EDITED",
            "REWRITTEN",
            "MOVED"
          ]),
          isMoved: CHECK_BOOLEAN,
          side: checkOf__Literals([
            "BEFORE",
            "AFTER"
          ]),
          role: checkOf__Literals([
            "TAKEN_OUT",
            "PUT_IN",
            "MOVED_OUT",
            "MOVED_IN"
          ]),
          from: CHECK_INDEX,
          to: CHECK_INDEX
        }))
      }))
    }),
    UNREADABLE: checkOf__Record<_UNREADABLE_Reading_Proposal_>({
      kind: checkOf__Literal("UNREADABLE")
    })
  })({
    value,
    path
  })
}

function checkedOf__Decision_Proposal({
  value,
  path
}: _Api___check_): _Checked_<_Decision_Proposal_Tasks_> {
  return checkOf__Kinds<_Decision_Proposal_Tasks_>({
    OPEN: checkOf__Record<_OPEN_Decision_Proposal_>({
      kind: checkOf__Literal("OPEN")
    }),
    ACCEPTED: checkOf__Record<_ACCEPTED_Decision_Proposal_>({
      kind: checkOf__Literal("ACCEPTED"),
      stamp: checkedOf__Stamp_Tasks
    }),
    REJECTED: checkOf__Record<_REJECTED_Decision_Proposal_>({
      kind: checkOf__Literal("REJECTED"),
      stamp: checkedOf__Stamp_Tasks
    }),
    WITHDRAWN: checkOf__Record<_WITHDRAWN_Decision_Proposal_>({
      kind: checkOf__Literal("WITHDRAWN"),
      stamp: checkedOf__Stamp_Tasks
    })
  })({
    value,
    path
  })
}

function checkedOf__Kind_Decision({
  value,
  path
}: _Api___check_): _Checked_<_Kind_Decision_> {
  return checkOf__Literals<_Kind_Decision_>([
    "OPEN",
    "ACCEPTED",
    "REJECTED",
    "WITHDRAWN"
  ])({
    value,
    path
  })
}

function checkedOf__Dismissal_Proposal({
  value,
  path
}: _Api___check_): _Checked_<_Dismissal_Proposal_> {
  return checkOf__Kinds<_Dismissal_Proposal_>({
    NONE: checkOf__Record<_NONE_Dismissal_Proposal_>({
      kind: checkOf__Literal("NONE")
    }),
    DISMISSED: checkOf__Record<_DISMISSED_Dismissal_Proposal_>({
      kind: checkOf__Literal("DISMISSED"),
      stamp: checkedOf__Stamp_Tasks
    })
  })({
    value,
    path
  })
}

function checkedOf__Effect_Proposal_Tasks({
  value,
  path
}: _Api___check_): _Checked_<_Effect_Proposal_Tasks_> {
  return checkOf__Kinds<_Effect_Proposal_Tasks_>({
    CHANGE: checkOf__Record<_CHANGE_Effect_Proposal_Tasks_>({
      kind: checkOf__Literal("CHANGE")
    }),
    MAKE: checkOf__Record<_MAKE_Effect_Proposal_Tasks_>({
      kind: checkOf__Literal("MAKE")
    }),
    REMOVE: checkOf__Record<_REMOVE_Effect_Proposal_Tasks_>({
      kind: checkOf__Literal("REMOVE")
    }),
    RENAME: checkOf__Record<_RENAME_Effect_Proposal_Tasks_>({
      kind: checkOf__Literal("RENAME"),
      path_To: CHECK_STRING
    })
  })({
    value,
    path
  })
}

function checkedOf__Round_Proposal({
  value,
  path
}: _Api___check_): _Checked_<_Round_Proposal_> {
  return checkOf__Kinds<_Round_Proposal_>({
    NONE: checkOf__Record<_NONE_Round_Proposal_>({
      kind: checkOf__Literal("NONE")
    }),
    ASKED: checkOf__Record<_ASKED_Round_Proposal_>({
      kind: checkOf__Literal("ASKED"),
      number: CHECK_INDEX,
      version: CHECK_STRING,
      requests: checkOf__Array(checkedOf__Request_Round)
    })
  })({
    value,
    path
  })
}

function checkedOf__Request_Round({
  value,
  path
}: _Api___check_): _Checked_<_Request_Round_> {
  return checkOf__Record<_Request_Round_>({
    notes: CHECK_STRING,
    aim: checkedOf__Aim_Request_Tasks
  })({
    value,
    path
  })
}

function checkedOf__Start_Task({
  value,
  path
}: _Api___check_): _Checked_<_Start_Task_> {
  return checkOf__Kinds<_Start_Task_>({
    UNSTARTED: checkOf__Record<_UNSTARTED_Start_Task_>({
      kind: checkOf__Literal("UNSTARTED")
    }),
    STARTED: checkOf__Record<_STARTED_Start_Task_>({
      kind: checkOf__Literal("STARTED"),
      stamp: checkedOf__Stamp_Tasks
    })
  })({
    value,
    path
  })
}

function checkedOf__Seen_Task({
  value,
  path
}: _Api___check_): _Checked_<_Seen_Task_> {
  return checkOf__Kinds<_Seen_Task_>({
    NONE: checkOf__Record<_NONE_Seen_Task_>({
      kind: checkOf__Literal("NONE")
    }),
    TAKEN: checkOf__Record<_TAKEN_Seen_Task_>({
      kind: checkOf__Literal("TAKEN"),
      id_Job: CHECK_STRING,
      stamp: checkedOf__Stamp_Tasks,
      files: checkOf__Array(checkedOf__File_Seen),
      proposals: checkOf__Array(checkedOf__Proposal_Seen)
    })
  })({
    value,
    path
  })
}

function checkedOf__File_Seen({
  value,
  path
}: _Api___check_): _Checked_<_File_Seen_> {
  return checkOf__Record<_File_Seen_>({
    path: CHECK_STRING,
    version: CHECK_STRING,
    text: checkedOf__Text_Model
  })({
    value,
    path
  })
}

function checkedOf__Proposal_Seen({
  value,
  path
}: _Api___check_): _Checked_<_Proposal_Seen_> {
  return checkOf__Record<_Proposal_Seen_>({
    id_Proposal: CHECK_STRING,
    decision: checkedOf__Kind_Decision
  })({
    value,
    path
  })
}

function checkedOf__Resolution_Task({
  value,
  path
}: _Api___check_): _Checked_<_Resolution_Task_> {
  return checkOf__Record<_Resolution_Task_>({
    how: checkOf__Literals<_How_Resolution_>([
      "APPLIED",
      "CANCELED",
      "DISCARDED"
    ]),
    stamp: checkedOf__Stamp_Tasks
  })({
    value,
    path
  })
}

function checkedOf__Scope_Tasks({
  value,
  path
}: _Api___check_): _Checked_<_Scope_Tasks_> {
  return checkOf__Kinds<_Scope_Tasks_>({
    TASK: checkOf__Record<_TASK_Scope_Tasks_>({
      kind: checkOf__Literal("TASK")
    }),
    DOCUMENT: checkOf__Record<_DOCUMENT_Scope_Tasks_>({
      kind: checkOf__Literal("DOCUMENT"),
      path: CHECK_STRING
    }),
    PROPOSALS: checkOf__Record<_PROPOSALS_Scope_Tasks_>({
      kind: checkOf__Literal("PROPOSALS"),
      ids_Proposal: checkOf__Array(CHECK_STRING)
    }),
    REQUESTS: checkOf__Record<_REQUESTS_Scope_Tasks_>({
      kind: checkOf__Literal("REQUESTS"),
      ids_Request: checkOf__Array(CHECK_STRING)
    })
  })({
    value,
    path
  })
}
