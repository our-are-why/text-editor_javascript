import {
  type _Api___check_,
  type _Checked_,
  checkOf__Record,
  checkOf__Array,
  CHECK_STRING,
  checkOf__Also,
  CHECK_BOOLEAN,
  checkOf__NonEmpty,
  validOf__Value,
  invalidOf__Issues,
  checkOf__Dictionary,
  CHECK_INDEX,
  checkOf__Kinds,
  checkOf__Literal,
  checkOf__Literals
} from "../check/index.ts"
import type {
  _Model_Documents_,
  _Document_Documents_,
  _Edit_Documents_,
  _From_Edit_,
  _YOURS_From_Edit_,
  _OUTSIDE_From_Edit_,
  _APPLIED_From_Edit_,
  _Head_Document_,
  _Stale_Source_,
  _Stale_Change_,
  _Over_Change_,
  _RANGE_Over_Change_,
  _LINE_Over_Change_,
  _Written_Change_,
  _Frame_Head_,
  _PROPOSED_Frame_Head_,
  _YOURS_Frame_Head_,
  _RESHAPED_Frame_Head_,
  _Lines_Frame_
} from "./Model_Documents.ts"
import type { _Ending_File_ } from "./File_Documents.ts"
import {
  type _Text_Model_,
  reasonsOf__Marks,
  type _Text_Line_NonTerminated_,
  parseTexts_Line,
  type _Mark_Text_,
  type _Range_Text_,
  orderOf__Positions,
  type _Position_Text_,
  type _Transaction_Model_,
  type _Step_Transaction_,
  type _TEXT_Step_Transaction_,
  type _Id_Text_,
  type _DOCUMENT_Id_Text_,
  type _CHANGE_Id_Text_,
  type _CHANGE_Step_Transaction_,
  type _Change_,
  type _REPLACE_Change_,
  type _Kept_Change_,
  type _RECORDED_Kept_Change_,
  type _COMPARED_Kept_Change_,
  type _Stretch_Kept_,
  type _Boxed_Change_,
  type _READ_Boxed_Change_,
  type _COMPARED_Boxed_Change_,
  type _UNREAD_Boxed_Change_,
  type _Box_Change_,
  type _Kind_Box_,
  VERSION_BOXES,
  type _Reading_Change_,
  type _MOVE_Change_,
  type _SOURCE_Step_Transaction_,
  type _Changes_Source_,
  type _Selected_Text_,
  type _Piece_Text_,
  type _Side_Text_
} from "./Model_TextEditor.ts"

export {
  checkedOf__Model_Documents,
  checkedOf__Document_Documents,
  checkedOf__Ending_File,
  checkedOf__Text_Model,
  checkedOf__Text_Line,
  checkedOf__Mark_Text,
  checkedOf__Range_Text,
  checkedOf__Position_Text,
  checkedOf__Edit_Documents,
  checkedOf__From_Edit,
  checkedOf__Transaction_Model,
  checkedOf__Step_Transaction,
  checkedOf__Id_Text,
  checkedOf__Change,
  checkedOf__Changes_Source,
  checkedOf__Head_Document,
  checkedOf__Stale_Source,
  checkedOf__Stale_Change,
  checkedOf__Over_Change,
  checkedOf__Written_Change,
  checkedOf__Frame_Head,
  checkedOf__Lines_Frame,
  checkedOf__Selected_Text,
  checkedOf__Piece_Text
}

// the documents part's records, as what doctor kept across a restart
// holds them, each checked whole, its checks held by the compiler to its
// type: a field for each of its fields, an entry for each of its kinds; and
// what a type can't say, a line with no break in it, a mark inside its
// text, a range that doesn't end before it starts

function checkedOf__Model_Documents({
  value,
  path
}: _Api___check_): _Checked_<_Model_Documents_> {
  return checkOf__Record<_Model_Documents_>({
    documents: checkOf__Array(checkedOf__Document_Documents)
  })({
    value,
    path
  })
}

function checkedOf__Document_Documents({
  value,
  path
}: _Api___check_): _Checked_<_Document_Documents_> {
  return checkOf__Record<_Document_Documents_>({
    path: CHECK_STRING,
    version: CHECK_STRING,
    text: checkedOf__Text_Model,
    ending: checkedOf__Ending_File,
    isPresent: CHECK_BOOLEAN,
    edits: checkOf__Array(checkedOf__Edit_Documents)
  })({
    value,
    path
  })
}

function checkedOf__Text_Model({
  value,
  path
}: _Api___check_): _Checked_<_Text_Model_> {
  return checkOf__Also<_Text_Model_>({
    check: checkOf__Record<_Text_Model_>({
      lines: checkOf__NonEmpty(checkedOf__Text_Line),
      marks: checkOf__Array(checkedOf__Mark_Text)
    }),
    issuesOf: ({
      value: text_Model,
      path: path_Text
    }) => reasonsOf__Marks({
      text_Model,
      marks: text_Model.marks
    }).map((reason) => `${path_Text}: ${reason}`)
  })({
    value,
    path
  })
}

function checkedOf__Text_Line({
  value,
  path
}: _Api___check_): _Checked_<_Text_Line_NonTerminated_> {
  const checked = CHECK_STRING({
    value,
    path
  })
  if (checked.kind === "INVALID") return checked
  const [
    line,
    ...lines_Rest
  ] = parseTexts_Line(checked.value)
  return lines_Rest.length > 0
    ? invalidOf__Issues([`${path} has a line break in it`])
    : validOf__Value(line)
}

function checkedOf__Mark_Text({
  value,
  path
}: _Api___check_): _Checked_<_Mark_Text_> {
  return checkOf__Record<_Mark_Text_>({
    range: checkedOf__Range_Text,
    data: checkOf__Dictionary(CHECK_STRING)
  })({
    value,
    path
  })
}

function checkedOf__Range_Text({
  value,
  path
}: _Api___check_): _Checked_<_Range_Text_> {
  return checkOf__Also<_Range_Text_>({
    check: checkOf__Record<_Range_Text_>({
      from: checkedOf__Position_Text,
      to: checkedOf__Position_Text
    }),
    issuesOf: ({
      value: range,
      path: path_Range
    }) => orderOf__Positions({
      position: range.from,
      position_Other: range.to
    }) > 0
      ? [`${path_Range} ends before it starts`]
      : []
  })({
    value,
    path
  })
}

function checkedOf__Position_Text({
  value,
  path
}: _Api___check_): _Checked_<_Position_Text_> {
  return checkOf__Record<_Position_Text_>({
    line: CHECK_INDEX,
    offset: CHECK_INDEX
  })({
    value,
    path
  })
}

function checkedOf__Ending_File({
  value,
  path
}: _Api___check_): _Checked_<_Ending_File_> {
  return checkOf__Literals<_Ending_File_>([
    "LF",
    "CRLF",
    "CR"
  ])({
    value,
    path
  })
}

function checkedOf__Edit_Documents({
  value,
  path
}: _Api___check_): _Checked_<_Edit_Documents_> {
  return checkOf__Record<_Edit_Documents_>({
    version_From: CHECK_STRING,
    version_To: CHECK_STRING,
    transaction: checkedOf__Transaction_Model,
    transaction_Inverse: checkedOf__Transaction_Model,
    from: checkedOf__From_Edit
  })({
    value,
    path
  })
}

function checkedOf__From_Edit({
  value,
  path
}: _Api___check_): _Checked_<_From_Edit_> {
  return checkOf__Kinds<_From_Edit_>({
    YOURS: checkOf__Record<_YOURS_From_Edit_>({
      kind: checkOf__Literal("YOURS")
    }),
    OUTSIDE: checkOf__Record<_OUTSIDE_From_Edit_>({
      kind: checkOf__Literal("OUTSIDE")
    }),
    APPLIED: checkOf__Record<_APPLIED_From_Edit_>({
      kind: checkOf__Literal("APPLIED"),
      id_Task: CHECK_STRING
    })
  })({
    value,
    path
  })
}

function checkedOf__Transaction_Model({
  value,
  path
}: _Api___check_): _Checked_<_Transaction_Model_> {
  return checkOf__Record<_Transaction_Model_>({
    steps: checkOf__NonEmpty(checkedOf__Step_Transaction)
  })({
    value,
    path
  })
}

function checkedOf__Step_Transaction({
  value,
  path
}: _Api___check_): _Checked_<_Step_Transaction_> {
  return checkOf__Kinds<_Step_Transaction_>({
    TEXT: checkOf__Record<_TEXT_Step_Transaction_>({
      kind: checkOf__Literal("TEXT"),
      id_Text: checkedOf__Id_Text,
      range: checkedOf__Range_Text,
      next: checkedOf__Text_Model
    }),
    CHANGE: ({
      value: value_Change,
      path: path_Change
    }) => checkOf__Record<_CHANGE_Step_Transaction_>({
      kind: checkOf__Literal("CHANGE"),
      on: checkedOf__Id_Text,
      source: CHECK_STRING,
      index: CHECK_INDEX,
      change: checkedOf__Change
    })({
      value: onOf__Unplaced(value_Change),
      path: path_Change
    }),
    SOURCE: ({
      value: value_Source,
      path: path_Source
    }) => checkOf__Record<_SOURCE_Step_Transaction_>({
      kind: checkOf__Literal("SOURCE"),
      on: checkedOf__Id_Text,
      source: CHECK_STRING,
      changes: checkOf__Array(checkedOf__Change)
    })({
      value: onOf__Unplaced(value_Source),
      path: path_Source
    })
  })({
    value,
    path
  })
}

function checkedOf__Id_Text({
  value,
  path
}: _Api___check_): _Checked_<_Id_Text_> {
  return checkOf__Kinds<_Id_Text_>({
    DOCUMENT: checkOf__Record<_DOCUMENT_Id_Text_>({
      kind: checkOf__Literal("DOCUMENT")
    }),
    CHANGE: ({
      value: value_Change,
      path: path_Change
    }) => checkOf__Record<_CHANGE_Id_Text_>({
      kind: checkOf__Literal("CHANGE"),
      source: CHECK_STRING,
      index: CHECK_INDEX,
      on: checkedOf__Id_Text
    })({
      value: onOf__Unplaced(value_Change),
      path: path_Change
    })
  })({
    value,
    path
  })
}

// a step or a text's id as doctor saved it before a change could be stated
// on another's text: on the document, as every one was then
function onOf__Unplaced(
  value: unknown
): unknown {
  return typeof value === "object" && value !== null && !Array.isArray(value) && !("on" in value)
    ? {
      ...value,
      on: {
        kind: "DOCUMENT"
      }
    }
    : value
}

function checkedOf__Change({
  value,
  path
}: _Api___check_): _Checked_<_Change_> {
  return checkOf__Kinds<_Change_>({
    REPLACE: ({
      value: value_Replace,
      path: path_Replace
    }) => checkOf__Record<_REPLACE_Change_>({
      kind: checkOf__Literal("REPLACE"),
      range: checkedOf__Range_Text,
      next: checkedOf__Text_Model,
      reading: checkOf__Literals<_Reading_Change_>([
        "EDITED",
        "REWRITTEN"
      ]),
      within: checkOf__Array(checkedOf__Changes_Source),
      kept: checkedOf__Kept_Change,
      boxed: checkedOf__Boxed_Change
    })({
      value: boxedOf__Outdated(boxedOf__Unboxed(keptOf__Unrecorded(withinOf__Unthreaded(readOf__Unread(value_Replace))))),
      path: path_Replace
    }),
    MOVE: checkOf__Record<_MOVE_Change_>({
      kind: checkOf__Literal("MOVE"),
      range: checkedOf__Range_Text,
      at: checkedOf__Position_Text
    })
  })({
    value,
    path
  })
}

// a replacement as doctor saved it before a replacement said how it reads:
// read as edited, as every one was drawn then
function readOf__Unread(
  value: unknown
): unknown {
  return typeof value === "object" && value !== null && !Array.isArray(value) && !("reading" in value)
    ? {
      ...value,
      reading: "EDITED"
    }
    : value
}

// a replacement as doctor saved it before a change could be stated on its
// text: with nothing within it, as every one had then
function withinOf__Unthreaded(
  value: unknown
): unknown {
  return typeof value === "object" && value !== null && !Array.isArray(value) && !("within" in value)
    ? {
      ...value,
      within: []
    }
    : value
}

// a replacement as doctor saved it before it recorded which of its words are
// the words it replaces: worked out by comparing them, as every one was then
function keptOf__Unrecorded(
  value: unknown
): unknown {
  return typeof value === "object" && value !== null && !Array.isArray(value) && !("kept" in value)
    ? {
      ...value,
      kept: {
        kind: "COMPARED"
      }
    }
    : value
}

// a replacement as doctor saved it before it said what's boxed in it and how:
// unread, so it's read once it's loaded, as every one's read now
function boxedOf__Unboxed(
  value: unknown
): unknown {
  return typeof value === "object" && value !== null && !Array.isArray(value) && !("boxed" in value)
    ? {
      ...value,
      boxed: {
        kind: "UNREAD"
      }
    }
    : value
}

// a replacement's boxes made by another version of the rule that makes
// them, or by none named: unread, so they're made again by this one, where
// a doctor whose rule changed had drawn what an older rule had boxed, a
// part put in round what's kept called replaced
function boxedOf__Outdated(
  value: unknown
): unknown {
  if (typeof value !== "object" || value === null || Array.isArray(value) || !("boxed" in value)) return value
  const boxed = value.boxed
  const isOutdated = typeof boxed === "object" && boxed !== null && "kind" in boxed && boxed.kind === "READ" && (!("version" in boxed) || (typeof boxed.version === "number" && boxed.version !== VERSION_BOXES))
  return isOutdated
    ? {
      ...value,
      boxed: {
        kind: "UNREAD"
      }
    }
    : value
}

function checkedOf__Boxed_Change({
  value,
  path
}: _Api___check_): _Checked_<_Boxed_Change_> {
  return checkOf__Kinds<_Boxed_Change_>({
    READ: checkOf__Record<_READ_Boxed_Change_>({
      kind: checkOf__Literal("READ"),
      boxes: checkOf__Array(checkOf__Record<_Box_Change_>({
        kind: checkOf__Literals<_Kind_Box_>([
          "REPLACED",
          "INSERTED",
          "REMOVED",
          "MOVED"
        ]),
        from_Before: CHECK_INDEX,
        to_Before: CHECK_INDEX,
        from_After: CHECK_INDEX,
        to_After: CHECK_INDEX,
        unit: CHECK_STRING
      })),
      version: CHECK_INDEX
    }),
    COMPARED: checkOf__Record<_COMPARED_Boxed_Change_>({
      kind: checkOf__Literal("COMPARED")
    }),
    UNREAD: checkOf__Record<_UNREAD_Boxed_Change_>({
      kind: checkOf__Literal("UNREAD")
    })
  })({
    value,
    path
  })
}

function checkedOf__Kept_Change({
  value,
  path
}: _Api___check_): _Checked_<_Kept_Change_> {
  return checkOf__Kinds<_Kept_Change_>({
    RECORDED: checkOf__Record<_RECORDED_Kept_Change_>({
      kind: checkOf__Literal("RECORDED"),
      stretches: checkOf__Array(checkOf__Record<_Stretch_Kept_>({
        from: CHECK_INDEX,
        to: CHECK_INDEX,
        at: CHECK_INDEX
      }))
    }),
    COMPARED: checkOf__Record<_COMPARED_Kept_Change_>({
      kind: checkOf__Literal("COMPARED")
    })
  })({
    value,
    path
  })
}

function checkedOf__Changes_Source({
  value,
  path
}: _Api___check_): _Checked_<_Changes_Source_> {
  return checkOf__Record<_Changes_Source_>({
    source: CHECK_STRING,
    changes: checkOf__NonEmpty(checkedOf__Change)
  })({
    value,
    path
  })
}

function checkedOf__Head_Document({
  value,
  path
}: _Api___check_): _Checked_<_Head_Document_> {
  return checkOf__Record<_Head_Document_>({
    path: CHECK_STRING,
    version: CHECK_STRING,
    proposed: checkOf__Array(checkedOf__Changes_Source),
    stale: checkOf__Array(checkedOf__Stale_Source),
    frames: checkOf__Array(checkedOf__Frame_Head)
  })({
    value,
    path
  })
}

function checkedOf__Stale_Source({
  value,
  path
}: _Api___check_): _Checked_<_Stale_Source_> {
  return checkOf__Record<_Stale_Source_>({
    source: CHECK_STRING,
    changes_Stale: checkOf__Array(checkedOf__Stale_Change),
    count_Dropped: CHECK_INDEX
  })({
    value,
    path
  })
}

function checkedOf__Stale_Change({
  value,
  path
}: _Api___check_): _Checked_<_Stale_Change_> {
  return checkOf__Record<_Stale_Change_>({
    on: checkedOf__Id_Text,
    index: CHECK_INDEX,
    over: checkedOf__Over_Change
  })({
    value: onOf__Unplaced(value),
    path
  })
}

function checkedOf__Over_Change({
  value,
  path
}: _Api___check_): _Checked_<_Over_Change_> {
  return checkOf__Kinds<_Over_Change_>({
    RANGE: checkOf__Record<_RANGE_Over_Change_>({
      kind: checkOf__Literal("RANGE"),
      version: CHECK_STRING,
      text: checkedOf__Text_Model,
      written: checkedOf__Written_Change
    }),
    LINE: checkOf__Record<_LINE_Over_Change_>({
      kind: checkOf__Literal("LINE"),
      version: CHECK_STRING,
      text: checkedOf__Text_Model,
      written: checkedOf__Written_Change
    })
  })({
    value,
    path
  })
}

function checkedOf__Written_Change({
  value,
  path
}: _Api___check_): _Checked_<_Written_Change_> {
  return checkOf__Record<_Written_Change_>({
    lines: checkedOf__Text_Model,
    change: checkedOf__Change
  })({
    value,
    path
  })
}

function checkedOf__Frame_Head({
  value,
  path
}: _Api___check_): _Checked_<_Frame_Head_> {
  return checkOf__Kinds<_Frame_Head_>({
    PROPOSED: checkOf__Record<_PROPOSED_Frame_Head_>({
      kind: checkOf__Literal("PROPOSED"),
      first: CHECK_INDEX,
      last: CHECK_INDEX
    }),
    YOURS: checkOf__Record<_YOURS_Frame_Head_>({
      kind: checkOf__Literal("YOURS"),
      first: CHECK_INDEX,
      last: CHECK_INDEX
    }),
    RESHAPED: checkOf__Record<_RESHAPED_Frame_Head_>({
      kind: checkOf__Literal("RESHAPED"),
      first: CHECK_INDEX,
      last: CHECK_INDEX,
      lines_Yours: checkedOf__Lines_Frame,
      why: CHECK_STRING
    })
  })({
    value,
    path
  })
}

function checkedOf__Lines_Frame({
  value,
  path
}: _Api___check_): _Checked_<_Lines_Frame_> {
  return checkOf__Record<_Lines_Frame_>({
    first: CHECK_INDEX,
    last: CHECK_INDEX
  })({
    value,
    path
  })
}

function checkedOf__Selected_Text({
  value,
  path
}: _Api___check_): _Checked_<_Selected_Text_> {
  return checkOf__Record<_Selected_Text_>({
    pieces: checkOf__NonEmpty(checkedOf__Piece_Text),
    text: CHECK_STRING,
    side: checkOf__Literals<_Side_Text_>([
      "CURRENT",
      "PROPOSED"
    ])
  })({
    value,
    path
  })
}

function checkedOf__Piece_Text({
  value,
  path
}: _Api___check_): _Checked_<_Piece_Text_> {
  return checkOf__Record<_Piece_Text_>({
    id_Text: checkedOf__Id_Text,
    range: checkedOf__Range_Text
  })({
    value,
    path
  })
}
