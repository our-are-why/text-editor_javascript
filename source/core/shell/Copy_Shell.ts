import {
  comparisonOf__Texts,
  cleanedOf__Comparison,
  narrowedOf__Run,
  flatOf__Text,
  textIn__Range,
  piecesWith__Sources,
  textWith__Sources,
  indexOf__Position,
  positionOf__Index,
  parseTexts_Line,
  type _Text_Model_,
  type _Range_Text_,
  type _Change_,
  type _Changes_Source_,
  type _Change_Landed_,
  type _Edits_Landed_,
  type _Kept_Change_,
  type _Id_Text_,
  type _CHANGE_Id_Text_,
  type _NonEmpty_,
  type _Piece_Applied_,
  type _Position_Text_,
  type _Run_Comparison_,
  type _Frame_Head_,
  type _Lines_Frame_,
  mergedOf__Frames,
  unitsOf__Lines,
  changesOf__Units,
  changesOf__Reading,
  type _Change_Unit_,
  type _Reading_Structure_,
  type _Module_Structure_,
  readOf__Structure,
  type _Kind_Unit_,
  type _Role_Part_,
  type _Part_Unit_,
  issuesOf__Units,
  composedOf__Units,
  aloneOf__Units,
  sharedOf__Ends,
  sourcesOf__Proposed,
  landedOf__Source,
  textAt__Id,
  changeAt__Id,
  keptOf__Texts,
  BOXED_UNREAD,
  BOXED_COMPARED,
  boxedOf__Span,
  type _Boxed_Change_,
  keptAfter__Edit,
  proposedAt__Text,
  rootOf__Id_Text,
  nameOf__Lines_Unit,
  type _Unit_Reading_,
  type _Lines_Unit_,
  type _Reading_Change_
} from "../documents/index.ts"
import type {
  _Effect_Proposal_Tasks_,
  _Task_Tasks_
} from "../tasks/index.ts"
import type {
  _Job_Shell_,
  _Given_Job_
} from "./Jobs_Shell.ts"

export {
  changesOf__Copy,
  type _Api___holdsOf__Changes_,
  type _Hold_Change_,
  type _Part_Hold_,
  holdsOf__Changes,
  type _Api___movesOf__Holds_,
  movesOf__Holds,
  type _Api___changesOf__Copy_,
  type _File_Copy_,
  type _Change_Copy_,
  wholeOf__File,
  type _Api___wholeOf__File_,
  endOf__Text,
  type _Api___endOf__Text_,
  POSITION_START,
  stampOf__Changes,
  type _Api___stampOf__Changes_,
  landingOf__Grouping,
  type _Api___landingOf__Grouping_,
  givensOf__Copy,
  type _Api___givensOf__Copy_,
  framedOf__Grouping,
  type _Api___framedOf__Grouping_,
  type _Framed_Grouping_,
  linesOf__Given,
  type _Api___linesOf__Given_,
  isReshaping__Frame,
  type _Api___isReshaping__Frame_,
  type _ByMap__Frame_,
  BYMAP__FRAME,
  type _By_Frame_,
  linesIn__Copy,
  type _Api___linesIn__Copy_,
  unframedOf__Changes,
  type _Api___unframedOf__Changes_,
  linesOf__Span,
  type _Api___linesOf__Span_,
  isFramed__Lines,
  type _Api___isFramed__Lines_,
  crossedOf__Frames,
  type _Api___crossedOf__Frames_,
  indexIn__Copy,
  type _Api___indexIn__Copy_,
  framesOf__Copy,
  type _Api___framesOf__Copy_,
  type _Frame_Listed_,
  movedOf__Changes,
  type _Api___movedOf__Changes_,
  type _Moved_Changes_,
  type _Move_Copy_,
  shapeOf__Move,
  type _Api___shapeOf__Move_,
  type _Shape_Move_,
  type __BASE_Shape_Move_,
  type _SHAPED_Shape_Move_,
  type _UNSHAPED_Shape_Move_,
  slidesOf,
  type _Api___slidesOf_,
  shapeOf__Texts,
  type _Api___shapeOf__Texts_,
  COUNT_MOST__SLIDE,
  COUNT_MOST__PAIR,
  issuesOf__Move,
  type _Api___issuesOf__Move_,
  type _Unplaceable_Copy_,
  type _Problem_Copy_,
  issueOf__Problem,
  type _Reading_Copy_,
  type _Structures_Copy_,
  type _Api___readingsOf__Copy_,
  readingsOf__Copy,
  type _Grouping_Job_,
  type _Move_Grouped_,
  type _Frame_Grouped_,
  type _Proposal_Grouped_,
  type _Unit_Grouped_,
  type _Between_Grouped_,
  type _Change_Grouped_,
  type _Reading_Grouped_,
  readOf__Grouping,
  type _Read_Grouping_,
  type _Aim_Grouped_,
  type __BASE_Aim_Grouped_,
  type _NEW_Aim_Grouped_,
  type _REVISION_Aim_Grouped_,
  type _Nothing_Grouped_,
  type _Note_Grouped_,
  type _Checked_Landing_,
  type _Landing_Handed_,
  type _Frame_Handed_,
  type _Proposal_Handed_,
  type _Nothing_Handed_,
  type _Note_Handed_,
  handedOf__Proposal,
  type _Api___handedOf__Proposal_,
  type _Handed_Proposal_,
  type _WordsMap__Effect_,
  WORDSMAP__EFFECT,
  placedOf__Changes,
  type _Api___placedOf__Changes_,
  type _Placed_Changes_,
  spanOf__Change,
  type _Api___spanOf__Change_,
  type _Span_Change_,
  type __BASE_Span_Change_,
  type _PLACED_Span_Change_,
  type _REFUSED_Span_Change_,
  segmentsOf__Given,
  type _Api___segmentsOf__Given_,
  type _Segment_Given_,
  PIECE_START,
  nameOf__Source,
  type _Api___nameOf__Source_,
  appliedOf__Changes_Copy,
  type _Api___appliedOf__Changes_Copy_,
  landingOf__Base,
  type _Api___landingOf__Base_,
  LANDING_NONE
}

interface _Api___changesOf__Copy_ {
  files: Array<_File_Copy_>
  readings: Array<_Reading_Copy_>
}

interface _File_Copy_ {
  given: _Given_Job_
  effect: _Effect_Proposal_Tasks_
  text_Copy: _Text_Model_
}

interface _Change_Copy_ {
  number: number
  path: string
  effect: _Effect_Proposal_Tasks_
  range: _Range_Text_
  before: string
  after: string
  unit: _Unit_Reading_
  steps: Array<_Change_Copy_>
  boxed: _Boxed_Change_
}

function changesOf__Copy({
  files,
  readings
}: _Api___changesOf__Copy_): Array<_Change_Copy_> {
  return files
    .toSorted((
      file,
      file_Other
    ) => file.given.path < file_Other.given.path ? -1 : file.given.path > file_Other.given.path ? 1 : 0)
    .flatMap((file): Array<Omit<_Change_Copy_, "number">> => {
      const effect = file.effect
      const lines_Before = file.given.text.lines.map((line) => `${line}`)
      const lines_After = file.text_Copy.lines.map((line) => `${line}`)
      const run_Whole = wholeOf__File({
        file
      })
      return [
        ...(effect.kind === "RENAME"
          ? [
            {
              path: file.given.path,
              effect,
              range: {
                from: POSITION_START,
                to: POSITION_START
              },
              before: "",
              after: "",
              unit: UNIT_NONE,
              steps: [],
              boxed: BOXED_COMPARED
            }
          ]
          : []),
        ...(effect.kind === "CHANGE" || effect.kind === "RENAME"
          ? changesOf__File({
            file,
            readings,
            lines_Before,
            lines_After
          })
          : [
            {
              unit: {
                before: {
                  first: 0,
                  last: effect.kind === "MAKE"
                    ? -1
                    : countOf__Lines_Whole({
                      lines: lines_Before
                    }) - 1
                },
                after: {
                  first: 0,
                  last: effect.kind === "REMOVE"
                    ? -1
                    : countOf__Lines_Whole({
                      lines: lines_After
                    }) - 1
                },
                reading: "REWRITTEN" as const
              },
              range_Before: run_Whole.range_Before,
              range_After: run_Whole.range_After
            }
          ])
          .map((change_Unit) => {
            const before = flatOf__Text(textIn__Range({
              text_Model: file.given.text,
              range: change_Unit.range_Before
            }))
            const after = flatOf__Text(textIn__Range({
              text_Model: file.text_Copy,
              range: change_Unit.range_After
            }))
            return {
              path: file.given.path,
              effect: effect.kind === "RENAME"
                ? {
                  kind: "CHANGE" as const
                }
                : effect,
              range: change_Unit.range_Before,
              before,
              after,
              unit: change_Unit.unit,
              steps: [],
              boxed: boxedOf__Copy({
                file,
                readings,
                change_Unit,
                before,
                after
              })
            }
          })
      ]
    })
    .map((change, index) => ({
      number: index + 1,
      ...change
    }))
}

interface _Api___holdsOf__Changes_ {
  files: Array<_File_Copy_>
  changes: Array<_Change_Copy_>
  readings: Array<_Reading_Copy_>
}

// what a change holds, by its file's reading: a unit with a part inside it,
// its kind and type, each of its parts there, what it takes out, puts in or
// moves; and, for a unit moved, the changes its other side's in
interface _Hold_Change_ {
  number: number
  kind: _Kind_Unit_
  type: string
  isMoved: boolean
  parts: Array<_Part_Hold_>
  numbers_Moved: Array<number>
}

interface _Part_Hold_ {
  role: _Role_Part_
  text: string
}

// each change's holds, a file's changes placed on both its texts, in order,
// each after where the ones before it leave the copy, as they rebuild it; a
// file with no reading, or whose changes don't rebuild its copy so, holds
// nothing said
function holdsOf__Changes({
  files,
  changes,
  readings
}: _Api___holdsOf__Changes_): Array<_Hold_Change_> {
  return files.flatMap((file) => {
    const reading = readings.find((reading_Each) => reading_Each.path === file.given.path)
    if (reading === undefined) return []
    const codePoints_Before = Array.from(flatOf__Text(file.given.text))
    const codePoints_After = Array.from(flatOf__Text(file.text_Copy))
    const indexOf = (position: _Position_Text_) => indexOf__Position({
      text_Model: file.given.text,
      position
    })
    const spans: Array<_Span_Hold_> = []
    let delta = 0
    let end = 0
    for (const change of changes
      .filter((change_Each) => change_Each.path === file.given.path)
      .toSorted((
        change_Each,
        change_Other
      ) => indexOf(change_Each.range.from) - indexOf(change_Other.range.from))) {
      const from = indexOf(change.range.from)
      const to = indexOf(change.range.to)
      const count_After = Array.from(change.after).length
      if (from < end || codePoints_Before.slice(from, to).join("") !== change.before || codePoints_After.slice(from + delta, from + delta + count_After).join("") !== change.after) return []
      spans.push({
        number: change.number,
        before: {
          from,
          to
        },
        after: {
          from: from + delta,
          to: from + delta + count_After
        }
      })
      delta += count_After - (to - from)
      end = to
    }
    const isIn = (
      part: _Part_Unit_,
      span: _Span_Hold_
    ) => {
      const range = part.side === "BEFORE" ? span.before : span.after
      return part.from < range.to && range.from < part.to
    }
    // where in the change a part is, from the start of its side's text there
    const placeOf = (
      part: _Part_Unit_,
      span: _Span_Hold_
    ) => part.from - (part.side === "BEFORE" ? span.before : span.after).from
    return spans.flatMap((span) => reading.reading.units.flatMap((unit): Array<_Placed_Hold_> => {
      const parts_Here = unit.parts.filter((part) => isIn(part, span))
      if (parts_Here.length === 0) return []
      return [
        {
          place: Math.min(...parts_Here.map((part) => placeOf(part, span))),
          hold: {
            number: span.number,
            kind: unit.kind,
            type: unit.type,
            isMoved: unit.isMoved,
            parts: parts_Here.map((part) => ({
              role: part.role,
              text: (part.side === "BEFORE" ? codePoints_Before : codePoints_After).slice(part.from, part.to).join("")
            })),
            numbers_Moved: [
              ...new Set(unit.parts
                .filter((part) => (part.role === "MOVED_OUT" || part.role === "MOVED_IN") && !parts_Here.includes(part))
                .flatMap((part) => spans.filter((span_Other) => span_Other !== span && isIn(part, span_Other)).map((span_Other) => span_Other.number)))
            ]
          }
        }
      ]
    })
      .toSorted((
        placed,
        placed_Other
      ) => placed.place - placed_Other.place)
      .map((placed) => placed.hold))
  })
}

interface _Api___movesOf__Holds_ {
  files: Array<_File_Copy_>
  changes: Array<_Change_Copy_>
  holds: Array<_Hold_Change_>
}

// the moves a reading found, each a change whose part's moved out and the
// one it's moved into, kept where they're whole changes a move can be
// reviewed as, as a move said of them would be
function movesOf__Holds({
  files,
  changes,
  holds
}: _Api___movesOf__Holds_): Array<_Move_Grouped_> {
  const moves = holds.flatMap((hold) => hold.parts.some((part) => part.role === "MOVED_OUT")
    ? hold.numbers_Moved.map((number_To) => ({
      number_From: hold.number,
      number_To
    }))
    : [])
  return moves
    .filter((move, index) => moves.findIndex((move_Other) => move_Other.number_From === move.number_From && move_Other.number_To === move.number_To) === index)
    .filter((move) => movedOf__Changes({
      files,
      changes,
      moves: [move]
    }).issues.length === 0)
}

interface _Span_Hold_ {
  number: number
  before: _Range_Offsets_
  after: _Range_Offsets_
}

interface _Placed_Hold_ {
  place: number
  hold: _Hold_Change_
}

interface _Range_Offsets_ {
  from: number
  to: number
}

interface _Api___changesOf__File_ {
  file: _File_Copy_
  readings: Array<_Reading_Copy_>
  lines_Before: Array<string>
  lines_After: Array<string>
}

function changesOf__File({
  file,
  readings,
  lines_Before,
  lines_After
}: _Api___changesOf__File_): Array<_Change_Unit_> {
  const reading = readings.find((reading_Each) => reading_Each.path === file.given.path)
  const read = reading === undefined
    ? null
    : changesOf__Reading({
      text_Before: file.given.text,
      text_After: file.text_Copy,
      reading: reading.reading
    })
  if (read !== null && read.kind === "READ") return read.changes
  return changesOf__Units({
    text_Before: file.given.text,
    text_After: file.text_Copy,
    units: unitsOf__Lines({
      lines_Before,
      lines_After
    })
  })
}

interface _Api___boxedOf__Copy_ {
  file: _File_Copy_
  readings: Array<_Reading_Copy_>
  change_Unit: _Change_Unit_
  before: string
  after: string
}

// a change in a copy boxed by its file's reading, the one diff of the copy
// as given against the copy, the facts the agent's told it holds; compared
// by its words where its file has no module or a side doesn't parse
function boxedOf__Copy({
  file,
  readings,
  change_Unit,
  before,
  after
}: _Api___boxedOf__Copy_): _Boxed_Change_ {
  const reading = readings.find((reading_Each) => reading_Each.path === file.given.path)
  if (reading === undefined) return BOXED_COMPARED
  return boxedOf__Span({
    reading: reading.reading,
    from_Before: indexOf__Position({
      text_Model: file.given.text,
      position: change_Unit.range_Before.from
    }),
    to_Before: indexOf__Position({
      text_Model: file.given.text,
      position: change_Unit.range_Before.to
    }),
    from_After: indexOf__Position({
      text_Model: file.text_Copy,
      position: change_Unit.range_After.from
    }),
    to_After: indexOf__Position({
      text_Model: file.text_Copy,
      position: change_Unit.range_After.to
    }),
    before,
    after,
    reading_Change: change_Unit.unit.reading,
    key: ""
  })
}

interface _Api___countOf__Lines_Whole_ {
  lines: Array<string>
}

function countOf__Lines_Whole({
  lines
}: _Api___countOf__Lines_Whole_): number {
  return lines.length > 1 && lines.at(-1) === ""
    ? lines.length - 1
    : lines.length
}

const UNIT_NONE: _Unit_Reading_ = {
  before: {
    first: 0,
    last: -1
  },
  after: {
    first: 0,
    last: -1
  },
  reading: "EDITED"
}

interface _Api___wholeOf__File_ {
  file: _File_Copy_
}

function wholeOf__File({
  file
}: _Api___wholeOf__File_): _Run_Comparison_ {
  return {
    kind: "CHANGED",
    range_Before: {
      from: POSITION_START,
      to: endOf__Text({
        text_Model: file.given.text
      })
    },
    range_After: {
      from: POSITION_START,
      to: endOf__Text({
        text_Model: file.text_Copy
      })
    }
  }
}

interface _Api___endOf__Text_ {
  text_Model: _Text_Model_
}

function endOf__Text({
  text_Model
}: _Api___endOf__Text_): _Position_Text_ {
  return positionOf__Index({
    text_Model,
    index: Array.from(flatOf__Text(text_Model)).length
  })
}

const POSITION_START: _Position_Text_ = {
  line: 0,
  offset: 0
}

interface _Api___stampOf__Changes_ {
  changes: Array<_Change_Copy_>
}

function stampOf__Changes({
  changes
}: _Api___stampOf__Changes_): string {
  let hash = 0x811c9dc5
  for (const character of JSON.stringify(changes)) {
    hash ^= character.codePointAt(0) ?? 0
    hash = Math.imul(hash, 0x01000193) >>> 0
  }
  return hash.toString(16).padStart(8, "0")
}

interface _Api___landingOf__Grouping_ {
  task: _Task_Tasks_
  job_Shell: _Job_Shell_
  files: Array<_File_Copy_>
  unplaceables: Array<_Unplaceable_Copy_>
  problems: Array<_Problem_Copy_>
  structures: _Structures_Copy_
  grouping: _Grouping_Job_
}

interface _Unplaceable_Copy_ {
  path: string
  why: string
}

interface _Problem_Copy_ {
  path: string
  line: number
  label: string
}

interface _Reading_Copy_ {
  path: string
  reading: _Reading_Structure_
}

// the project's structure modules, each kind of file's by its extension, as
// the program loads them: a copy carries them, not its readings, so what's
// read is read from them, the copy as given and, for a revision, the file
// without the proposal it revises
interface _Structures_Copy_ {
  [extension: string]: _Module_Structure_
}

interface _Api___readingsOf__Copy_ {
  files: Array<_File_Copy_>
  structures: _Structures_Copy_
}

// each file changed or renamed read by its syntax, as given against the
// copy, where its kind of file has a module and both sides parse
function readingsOf__Copy({
  files,
  structures
}: _Api___readingsOf__Copy_): Array<_Reading_Copy_> {
  return files.flatMap((file) => {
    if (file.effect.kind !== "CHANGE" && file.effect.kind !== "RENAME") return []
    const path = file.effect.kind === "RENAME" ? file.effect.path_To : file.given.path
    const reading = readingOf__Texts({
      structures,
      path,
      text_Before: file.given.text,
      text_After: file.text_Copy
    })
    return reading === undefined
      ? []
      : [
        {
          path: file.given.path,
          reading
        }
      ]
  })
}

interface _Api___readingOf__Texts_ {
  structures: _Structures_Copy_
  path: string
  text_Before: _Text_Model_
  text_After: _Text_Model_
}

// two texts of a file read by its syntax, or nothing where its kind of file
// has no module or either side doesn't parse
function readingOf__Texts({
  structures,
  path,
  text_Before,
  text_After
}: _Api___readingOf__Texts_): _Reading_Structure_ | undefined {
  const module_Structure = structures[path.slice(path.lastIndexOf(".") + 1)]
  if (module_Structure === undefined) return undefined
  const flat_Before = flatOf__Text(text_Before)
  const flat_After = flatOf__Text(text_After)
  if (module_Structure.problemsOf(flat_Before).length > 0 || module_Structure.problemsOf(flat_After).length > 0) return undefined
  return readOf__Structure({
    module_Structure,
    text_Before: flat_Before,
    text_After: flat_After
  })
}

function issueOf__Problem(problem: _Problem_Copy_): string {
  return `${problem.path} line ${problem.line}: ${problem.label}, in your copy: a file you change must parse, as its proposals are read by their syntax, so fix it first`
}

interface _Grouping_Job_ {
  stamp: string
  units: Array<_Unit_Grouped_>
  moves: Array<_Move_Grouped_>
  frames: Array<_Frame_Grouped_>
  proposals: Array<_Proposal_Grouped_>
  nothings: Array<_Nothing_Grouped_>
  notes: Array<_Note_Grouped_>
}

interface _Frame_Grouped_ {
  path: string
  first: number
  last: number
  why: string
}

interface _Unit_Grouped_ {
  path: string
  before: _Lines_Unit_
  after: _Lines_Unit_
  reading: _Reading_Change_
  betweens: Array<_Between_Grouped_>
}

interface _Between_Grouped_ {
  lines: Array<string>
  reading: _Reading_Change_
}

interface _Move_Grouped_ {
  number_From: number
  number_To: number
}

interface _Proposal_Grouped_ {
  aim: _Aim_Grouped_
  title: string
  why: string
  changes: Array<_Change_Grouped_>
  ids_Request: Array<string>
}

interface _Change_Grouped_ {
  number: number
  reading: _Reading_Grouped_
}

type _Reading_Grouped_ = "AS_READ" | _Reading_Change_

type _Aim_Grouped_ = _NEW_Aim_Grouped_ | _REVISION_Aim_Grouped_

interface __BASE_Aim_Grouped_<Kind extends string> {
  kind: Kind
}

interface _NEW_Aim_Grouped_ extends __BASE_Aim_Grouped_<"NEW"> {}

interface _REVISION_Aim_Grouped_ extends __BASE_Aim_Grouped_<"REVISION"> {
  id_Proposal: string
}

interface _Nothing_Grouped_ {
  id_Request: string
  why: string
}

interface _Note_Grouped_ {
  id_Request: string
  note: string
}

interface _Checked_Landing_ {
  issues: Array<string>
  reports: Array<string>
  landing: _Landing_Handed_
}

interface _Landing_Handed_ {
  proposals: Array<_Proposal_Handed_>
  nothings: Array<_Nothing_Handed_>
  notes: Array<_Note_Handed_>
  frames: Array<_Frame_Handed_>
}

interface _Frame_Handed_ {
  path: string
  version: string
  first: number
  last: number
  why: string
}

interface _Proposal_Handed_ {
  id: string
  path: string
  effect: _Effect_Proposal_Tasks_
  title: string
  rationale: string
  version: string
  changes: Array<_Change_Landed_>
  ids_Request: Array<string>
}

interface _Nothing_Handed_ {
  id_Request: string
  note: string
}

interface _Note_Handed_ {
  id_Request: string
  note: string
}

function landingOf__Grouping({
  task,
  job_Shell,
  files,
  unplaceables,
  problems,
  structures,
  grouping
}: _Api___landingOf__Grouping_): _Checked_Landing_ {
  const changes_Copy = changesOf__Copy({
    files,
    readings: readingsOf__Copy({
      files,
      structures
    })
  })
  const read = readOf__Grouping({
    files,
    changes: changes_Copy,
    units: grouping.units,
    proposals: grouping.proposals
  })
  const moved = movedOf__Changes({
    files,
    changes: read.changes,
    moves: grouping.moves
  })
  const changes = moved.changes
  const framed = framedOf__Grouping({
    givens: givensOf__Copy({
      job_Shell,
      files
    }),
    frames: grouping.frames.map((frame) => ({
      ...frame,
      path: files.find((file) => file.effect.kind === "RENAME" && file.effect.path_To === frame.path)?.given.path ?? frame.path
    }))
  })
  const numbers_Grouped = grouping.proposals.flatMap((proposal) => numbersOf__Proposal(proposal))
  const changes_All = changes.flatMap((change) => [
    change,
    ...change.steps
  ])
  const idOf = (number: number) => {
    const index = grouping.proposals.findIndex((proposal) => numbersOf__Proposal(proposal).includes(number))
    return `${job_Shell.id}.${index + 1}`
  }
  const ids_Job = job_Shell.requests.map((request) => request.id)
  const ids_Task = task.requests.map((request) => request.id)
  const ids_Proposed = grouping.proposals.flatMap((proposal) => proposal.ids_Request)
  const ids_Nothing = grouping.nothings.map((nothing) => nothing.id_Request)
  const ids_Answered = [
    ...ids_Proposed,
    ...ids_Nothing
  ]
  const handed = grouping.proposals.map((proposal, index) => handedOf__Proposal({
    task,
    job_Shell,
    files,
    structures,
    changes,
    moves: moved.moves,
    proposal,
    id: `${job_Shell.id}.${index + 1}`,
    idOf
  }))
  const reach_Job = reachOf__Job({
    task,
    job_Shell
  })
  const issues = [
    ...grouping.stamp === stampOf__Changes({
      changes: changes_Copy
    })
      ? []
      : ["the copy's changed since you asked what you changed, or you've given no stamp: ask what you changed again, and hand back with the stamp it gives"],
    ...unplaceables.map((unplaceable) => `${unplaceable.path} ${unplaceable.why}`),
    ...problems.map((problem) => issueOf__Problem(problem)),
    ...moved.issues,
    ...moved.moves.flatMap((move) => issuesOf__Move({
      move,
      proposals: grouping.proposals
    })),
    ...issuesOf__Places({
      changes,
      proposals: grouping.proposals
    }),
    ...framed.issues,
    ...unframedOf__Changes({
      task,
      job_Shell,
      files,
      changes,
      frames: framed.frames
    }),
    ...crossedOf__Frames({
      task,
      job_Shell,
      files,
      changes,
      frames: framed.frames
    }),
    ...read.issues,
    ...numbers_Grouped.flatMap((number) => {
      const numbers_Reader = read.readers.get(number)
      return changes_All.some((change) => change.number === number)
        ? []
        : numbers_Reader === undefined
          ? [`there's no change ${number}`]
          : [`change ${number}'s lines are read in your units, ${numbers_Reader.length === 1 ? "change" : "changes"} ${numbers_Reader.join(" and ")}: give ${numbers_Reader.length === 1 ? "it" : "them"} instead`]
    }),
    ...changes_All.flatMap((change) => {
      const count = numbers_Grouped.filter((number) => number === change.number).length
      return count === 0
        ? [`change ${change.number} is in no proposal`]
        : count > 1
          ? [`change ${change.number} is in more than one proposal`]
          : []
    }),
    ...issuesOf__Steps({
      changes,
      proposals: grouping.proposals
    }),
    ...ids_Answered.flatMap((id) => ids_Task.includes(id) ? [] : [`there's no request ${id}`]),
    ...ids_Job.flatMap((id) => ids_Answered.includes(id) ? [] : [`request ${id} isn't answered: put it in the answers of the proposal it's answered by, or say why nothing needs to change`]),
    ...grouping.nothings.flatMap((nothing) => nothing.why.trim() === "" ? [`say why request ${nothing.id_Request} needs nothing`] : []),
    ...ids_Job.flatMap((id) => ids_Proposed.includes(id) && !ids_Nothing.includes(id) && !grouping.notes.some((note) => note.id_Request === id && note.note.trim() !== "")
      ? [`say what you did for request ${id}, in a note to it under "notes"`]
      : []),
    ...grouping.notes.flatMap((note) => ids_Nothing.includes(note.id_Request)
      ? [`request ${note.id_Request} needs nothing: its why under "nothing" is its note, so leave it out of "notes"`]
      : ids_Proposed.includes(note.id_Request)
        ? []
        : [`request ${note.id_Request} is answered by no proposal: "notes" are for the requests your proposals answer`]),
    ...[...new Set(grouping.notes.map((note) => note.id_Request))].flatMap((id) => grouping.notes.filter((note) => note.id_Request === id).length > 1 ? [`request ${id} has more than one note: give it one`] : []),
    ...handed.flatMap((handed_Proposal) => handed_Proposal.issues)
  ]
  const reports = [
    ...ids_Answered.flatMap((id) => ids_Task.includes(id) && !ids_Job.includes(id) ? [`request ${id} isn't this job's, so answering it here leaves it as it is`] : []),
    ...[...new Set(changes.map((change) => change.path))].flatMap((path) => isReached__Path({
      reach_Job,
      path
    })
      ? []
      : [`${path} is in no request of this job: its changes are proposed all the same, for review`])
  ]
  return {
    issues,
    reports,
    landing: {
      proposals: handed.flatMap((handed_Proposal) => handed_Proposal.proposal),
      nothings: grouping.nothings.map((nothing) => ({
        id_Request: nothing.id_Request,
        note: nothing.why
      })),
      notes: grouping.notes.map((note) => ({
        id_Request: note.id_Request,
        note: note.note
      })),
      frames: framed.frames
    }
  }
}

interface _Api___readOf__Grouping_ {
  files: Array<_File_Copy_>
  changes: Array<_Change_Copy_>
  units: Array<_Unit_Grouped_>
  proposals: Array<_Proposal_Grouped_>
}

interface _Read_Grouping_ {
  issues: Array<string>
  changes: Array<_Change_Copy_>
  readers: Map<number, Array<number>>
}

function readOf__Grouping({
  files,
  changes,
  units,
  proposals
}: _Api___readOf__Grouping_): _Read_Grouping_ {
  const issues: Array<string> = []
  const readings = new Map<number, _Reading_Change_>(proposals.flatMap((proposal) => proposal.changes.flatMap((change_Grouped): Array<[number, _Reading_Change_]> => change_Grouped.reading === "AS_READ"
    ? []
    : [
      [
        change_Grouped.number,
        change_Grouped.reading
      ]
    ])))
  let number_Next = Math.max(
    0,
    ...changes.map((change) => change.number)
  ) + 1
  const betweens_Unit = new Map<number, Array<_Between_Grouped_>>()
  const changes_Units = units.flatMap((unit_Grouped): Array<_Change_Copy_> => {
    const number = number_Next
    number_Next = number + unit_Grouped.betweens.length + 1
    const readings_Step = [
      ...unit_Grouped.betweens.map((between) => between.reading),
      unit_Grouped.reading
    ]
    betweens_Unit.set(
      number,
      unit_Grouped.betweens
    )
    const file = files.find((file_Each) => file_Each.given.path === unit_Grouped.path || (file_Each.effect.kind === "RENAME" && file_Each.effect.path_To === unit_Grouped.path))
    if (file === undefined) {
      issues.push(`change ${number}, the unit at ${nameOf__Lines_Unit(unit_Grouped.before)} of ${unit_Grouped.path}, is in a file you weren't given and didn't change`)
      return []
    }
    if (file.effect.kind === "MAKE" || file.effect.kind === "REMOVE") {
      issues.push(`change ${number} reads lines of ${unit_Grouped.path}, which you ${file.effect.kind === "MAKE" ? "made" : "deleted"} whole: its change is the whole file, given by its number`)
      return []
    }
    if (unit_Grouped.betweens.length > 0 && (unit_Grouped.before.last < unit_Grouped.before.first || unit_Grouped.after.last < unit_Grouped.after.first)) {
      issues.push(`change ${number} is read in steps, but has no lines ${unit_Grouped.before.last < unit_Grouped.before.first ? "as you were given them" : "in your copy"}: a unit read in steps has lines on both sides, as one new or removed is one step`)
      return []
    }
    // a step between with no lines can't be said, as a unit's text is its
    // lines, not the break after its last, so none would leave a blank line
    // where the step means none; where it had, silently, the lines a step
    // took out whole left as an empty line, the text applied not the text
    // meant
    const index_Empty = unit_Grouped.betweens.findIndex((between) => between.lines.length === 0)
    if (index_Empty !== -1) {
      issues.push(`change ${number}'s step ${index_Empty + 1} has no lines: a step of a unit read in steps keeps a line, as its lines are what's between the unit's first and last, not the break after, so take into the unit a line kept beside it, above or below, in every step`)
      return []
    }
    const changeOf = (number_Step: number, reading: _Reading_Change_): _Change_Copy_ => ({
      number: number_Step,
      path: file.given.path,
      effect: {
        kind: "CHANGE"
      },
      range: {
        from: POSITION_START,
        to: POSITION_START
      },
      before: "",
      after: "",
      unit: {
        before: unit_Grouped.before,
        after: unit_Grouped.after,
        reading: readings.get(number_Step) ?? reading
      },
      steps: [],
      boxed: BOXED_UNREAD
    })
    return [
      {
        ...changeOf(
          number,
          readings_Step[0] ?? unit_Grouped.reading
        ),
        steps: readings_Step.slice(1).map((reading, index) => changeOf(
          number + index + 1,
          reading
        ))
      }
    ]
  })
  const readers = new Map<number, Array<number>>()
  const reads = new Map<number, _Read_Unit_>()
  for (const file of files) {
    const path_File = file.given.path
    const units_File = changes_Units.filter((change) => change.path === path_File)
    const blocks_File = changes.filter((change) => change.path === path_File && change.effect.kind === "CHANGE")
    if (units_File.length === 0 && blocks_File.every((block) => (readings.get(block.number) ?? block.unit.reading) === block.unit.reading)) continue
    const lines_Before = file.given.text.lines.map((line) => `${line}`)
    const lines_After = file.text_Copy.lines.map((line) => `${line}`)
    const isWhole = units_File.length > 0 && issuesOf__Units({
      units: units_File.map((change) => change.unit),
      lines_Before,
      lines_After
    }).length === 0
    const changes_File = [
      ...blocks_File.flatMap((block) => {
        const numbers_Reader = units_File.filter((change) => isMeeting__Units({
          unit: change.unit,
          unit_Other: block.unit
        })).map((change) => change.number)
        if (numbers_Reader.length > 0 || isWhole) {
          readers.set(
            block.number,
            numbers_Reader.length > 0 ? numbers_Reader : units_File.map((change) => change.number)
          )
          return []
        }
        return [
          {
            ...block,
            unit: {
              ...block.unit,
              reading: readings.get(block.number) ?? block.unit.reading
            }
          }
        ]
      }),
      ...units_File
    ]
    const units_Read = changes_File.map((change) => change.unit)
    const issues_Units = issuesOf__Units({
      units: units_Read,
      lines_Before,
      lines_After
    })
    if (issues_Units.length > 0) {
      issues.push(...issues_Units.map((issue) => `in ${path_File}, ${issue}`))
      continue
    }
    for (const change_Unit of changesOf__Units({
      text_Before: file.given.text,
      text_After: file.text_Copy,
      units: units_Read
    })) {
      const change = changes_File[units_Read.indexOf(change_Unit.unit)]
      if (change === undefined) continue
      if (change.steps.length > 0) {
        const stepped = steppedOf__Unit({
          file,
          change,
          betweens: betweens_Unit.get(change.number) ?? []
        })
        issues.push(...stepped.issues)
        reads.set(
          change.number,
          stepped.read
        )
        continue
      }
      reads.set(
        change.number,
        {
          range: change_Unit.range_Before,
          before: flatOf__Text(textIn__Range({
            text_Model: file.given.text,
            range: change_Unit.range_Before
          })),
          after: flatOf__Text(textIn__Range({
            text_Model: file.text_Copy,
            range: change_Unit.range_After
          })),
          unit: change_Unit.unit,
          steps: []
        }
      )
    }
  }
  return {
    issues,
    changes: [
      ...changes,
      ...changes_Units
    ].flatMap((change) => readers.has(change.number)
      ? []
      : [
        {
          ...change,
          ...reads.get(change.number)
        }
      ]),
    readers
  }
}

interface _Read_Unit_ {
  range: _Range_Text_
  before: string
  after: string
  unit: _Unit_Reading_
  steps: Array<_Change_Copy_>
}

interface _Api___steppedOf__Unit_ {
  file: _File_Copy_
  change: _Change_Copy_
  betweens: Array<_Between_Grouped_>
}

interface _Stepped_Unit_ {
  issues: Array<string>
  read: _Read_Unit_
}

function steppedOf__Unit({
  file,
  change,
  betweens
}: _Api___steppedOf__Unit_): _Stepped_Unit_ {
  const unit = change.unit
  const rangeOf = (text_Model: _Text_Model_, lines: _Lines_Unit_): _Range_Text_ => ({
    from: {
      line: lines.first,
      offset: 0
    },
    to: {
      line: lines.last,
      offset: Array.from(text_Model.lines[lines.last] ?? "").length
    }
  })
  const range_Unit = rangeOf(
    file.given.text,
    unit.before
  )
  const texts = [
    flatOf__Text(textIn__Range({
      text_Model: file.given.text,
      range: range_Unit
    })),
    ...betweens.map((between) => between.lines.join("\n")),
    flatOf__Text(textIn__Range({
      text_Model: file.text_Copy,
      range: rangeOf(
        file.text_Copy,
        unit.after
      )
    }))
  ].map((text) => Array.from(text))
  const changes_Step = [
    change,
    ...change.steps
  ]
  const ends = changes_Step.map((change_Step, index) => change_Step.unit.reading === "REWRITTEN"
    ? {
      count_Head: 0,
      count_End: 0
    }
    : sharedOf__Ends({
      before: texts[index] ?? [],
      after: texts[index + 1] ?? []
    }))
  for (let index = ends.length - 1; index > 0; index = index - 1) {
    const ends_Inner = ends[index]
    const ends_Outer = ends[index - 1]
    if (ends_Inner === undefined || ends_Outer === undefined) continue
    ends[index - 1] = {
      count_Head: Math.min(
        ends_Outer.count_Head,
        ends_Inner.count_Head
      ),
      count_End: Math.min(
        ends_Outer.count_End,
        ends_Inner.count_End
      )
    }
  }
  const sliceOf = (index_Text: number, index_Step: number) => {
    const text = texts[index_Text] ?? []
    const ends_Step = ends[index_Step] ?? {
      count_Head: 0,
      count_End: 0
    }
    return text.slice(
      ends_Step.count_Head,
      text.length - ends_Step.count_End
    ).join("")
  }
  const index_Unit = indexOf__Position({
    text_Model: file.given.text,
    position: range_Unit.from
  })
  const steps = changes_Step.map((change_Step, index): _Change_Copy_ => {
    const ends_Step = ends[index] ?? {
      count_Head: 0,
      count_End: 0
    }
    const count_Before = (texts[index] ?? []).length
    const ends_Outer = ends[index - 1]
    const text_On = index === 0
      ? file.given.text
      : {
        lines: parseTexts_Line(sliceOf(
          index,
          index - 1
        )),
        marks: []
      }
    const from = index === 0
      ? index_Unit + ends_Step.count_Head
      : ends_Step.count_Head - (ends_Outer?.count_Head ?? 0)
    const to = index === 0
      ? index_Unit + count_Before - ends_Step.count_End
      : count_Before - ends_Step.count_End - (ends_Outer?.count_Head ?? 0)
    return {
      ...change_Step,
      range: {
        from: positionOf__Index({
          text_Model: text_On,
          index: from
        }),
        to: positionOf__Index({
          text_Model: text_On,
          index: to
        })
      },
      before: sliceOf(
        index,
        index
      ),
      after: sliceOf(
        index + 1,
        index
      ),
      steps: []
    }
  })
  const [
    step_First,
    ...steps_Rest
  ] = steps
  return {
    issues: changes_Step.flatMap((change_Step, index) => (texts[index] ?? []).join("") === (texts[index + 1] ?? []).join("")
      ? [
        `change ${change_Step.number}, step ${index + 1} of the unit at ${nameOf__Lines_Unit(unit.before)} of ${change.path}, changes nothing`
      ]
      : []),
    read: {
      range: step_First?.range ?? range_Unit,
      before: step_First?.before ?? "",
      after: step_First?.after ?? "",
      unit: step_First?.unit ?? unit,
      steps: steps_Rest
    }
  }
}

interface _Api___isMeeting__Units_ {
  unit: _Unit_Reading_
  unit_Other: _Unit_Reading_
}

function isMeeting__Units({
  unit,
  unit_Other
}: _Api___isMeeting__Units_): boolean {
  return isMeeting__Lines_Unit({
    lines: unit.before,
    lines_Other: unit_Other.before
  }) || isMeeting__Lines_Unit({
    lines: unit.after,
    lines_Other: unit_Other.after
  })
}

interface _Api___isMeeting__Lines_Unit_ {
  lines: _Lines_Unit_
  lines_Other: _Lines_Unit_
}

function isMeeting__Lines_Unit({
  lines,
  lines_Other
}: _Api___isMeeting__Lines_Unit_): boolean {
  const isEmpty = lines.last < lines.first
  const isEmpty_Other = lines_Other.last < lines_Other.first
  if (isEmpty && isEmpty_Other) return false
  if (isEmpty) return lines_Other.first < lines.first && lines.first <= lines_Other.last
  if (isEmpty_Other) return lines.first < lines_Other.first && lines_Other.first <= lines.last
  return lines.first <= lines_Other.last && lines_Other.first <= lines.last
}

interface _Api___givensOf__Copy_ {
  job_Shell: _Job_Shell_
  files: Array<_File_Copy_>
}

function givensOf__Copy({
  job_Shell,
  files
}: _Api___givensOf__Copy_): Array<_Given_Job_> {
  return [
    ...files.map((file) => file.given),
    ...(job_Shell.state.kind === "BEING_WORKED_ON" ? job_Shell.state.givens : []).filter((given) => !files.some((file) => file.given.path === given.path))
  ]
}

interface _Api___framedOf__Grouping_ {
  givens: Array<_Given_Job_>
  frames: Array<_Frame_Grouped_>
}

interface _Framed_Grouping_ {
  issues: Array<string>
  frames: Array<_Frame_Handed_>
}

function framedOf__Grouping({
  givens,
  frames
}: _Api___framedOf__Grouping_): _Framed_Grouping_ {
  const placeds = frames.map((frame, index): _Framed_Grouping_ => {
    const given = givens.find((given_Each) => given_Each.path === frame.path)
    const count_Lines = given?.text.lines.length ?? 0
    if (given === undefined) {
      return {
        issues: [`frame ${index + 1} is on ${frame.path}, which isn't a file you were given or changed`],
        frames: []
      }
    }
    if (frame.first < 1 || frame.last < frame.first || frame.last > count_Lines) {
      return {
        issues: [`frame ${index + 1}, lines ${frame.first}–${frame.last} of ${frame.path}, isn't lines of it as you were given it, 1 to ${count_Lines}`],
        frames: []
      }
    }
    const lines = linesOf__Given({
      given,
      first: frame.first - 1,
      last: frame.last - 1
    })
    return {
      issues: frame.why.trim() === ""
        ? given.frames
          .filter((frame_Given) => BYMAP__FRAME[frame_Given.kind] === "PERSON" && isReshaping__Frame({
            lines,
            frame: frame_Given
          }))
          .map((frame_Person) => {
            const lines_Person = linesIn__Copy({
              given,
              lines: frame_Person
            })
            return `frame ${index + 1}, lines ${frame.first}–${frame.last} of ${frame.path}, reaches past lines ${lines_Person.first}–${lines_Person.last}, a frame the person set: say why you reshape theirs, under its "why", or keep it inside theirs`
          })
        : [],
      frames: [
        {
          path: frame.path,
          version: given.version,
          first: lines.first,
          last: lines.last,
          why: frame.why
        }
      ]
    }
  })
  return {
    issues: placeds.flatMap((placed) => placed.issues),
    frames: placeds.flatMap((placed) => placed.frames)
  }
}

interface _Api___linesOf__Given_ {
  given: _Given_Job_
  first: number
  last: number
}

function linesOf__Given({
  given,
  first,
  last
}: _Api___linesOf__Given_): _Lines_Frame_ {
  const indexIn__Document = (position: _Position_Text_) => indexOf__Position({
    text_Model: given.text_Document,
    position
  })
  const from = indexOf__Position({
    text_Model: given.text,
    position: {
      line: first,
      offset: 0
    }
  })
  const to = indexOf__Position({
    text_Model: given.text,
    position: {
      line: last,
      offset: Array.from(given.text.lines[last] ?? "").length
    }
  })
  const indexes = segmentsOf__Given({
    given
  })
    .filter((segment) => from === to || segment.from === segment.to ? segment.from <= to && from <= segment.to : segment.from < to && from < segment.to)
    .flatMap((segment) => {
      const piece = segment.piece
      if (piece.kind === "DOCUMENT") {
        const index = indexIn__Document(piece.range.from) - segment.from
        return [
          index + Math.max(from, segment.from),
          index + Math.min(to, segment.to)
        ]
      }
      const change = given.proposed.find((changes_Source) => changes_Source.source === piece.source)?.changes[piece.index]
      return change === undefined
        ? []
        : [
          indexIn__Document(change.range.from),
          indexIn__Document(change.range.to)
        ]
    })
  const lineOf = (index: number) => positionOf__Index({
    text_Model: given.text_Document,
    index
  }).line
  return {
    first: indexes.length === 0 ? 0 : lineOf(Math.min(...indexes)),
    last: indexes.length === 0 ? 0 : lineOf(Math.max(...indexes))
  }
}

interface _Api___isReshaping__Frame_ {
  lines: _Lines_Frame_
  frame: _Lines_Frame_
}

function isReshaping__Frame({
  lines,
  frame
}: _Api___isReshaping__Frame_): boolean {
  return lines.first <= frame.last && frame.first <= lines.last && (lines.first < frame.first || frame.last < lines.last)
}

type _ByMap__Frame_ = {
  [Kind in _Frame_Head_["kind"]]: _By_Frame_
}

type _By_Frame_ = "PERSON" | "TASK"

const BYMAP__FRAME: _ByMap__Frame_ = {
  PROPOSED: "TASK",
  YOURS: "PERSON",
  RESHAPED: "PERSON"
}

interface _Api___linesIn__Copy_ {
  given: _Given_Job_
  lines: _Lines_Frame_
}

function linesIn__Copy({
  given,
  lines
}: _Api___linesIn__Copy_): _Lines_Frame_ {
  const segments = segmentsOf__Given({
    given
  })
  const indexIn__Document = (position: _Position_Text_) => indexOf__Position({
    text_Model: given.text_Document,
    position
  })
  const lineOf = (index_Document: number) => positionOf__Index({
    text_Model: given.text,
    index: indexIn__Copy({
      given,
      segments,
      index_Document
    })
  }).line + 1
  return {
    first: lineOf(indexIn__Document({
      line: lines.first,
      offset: 0
    })),
    last: lineOf(indexIn__Document({
      line: lines.last,
      offset: Array.from(given.text_Document.lines[lines.last] ?? "").length
    }))
  }
}

interface _Api___unframedOf__Changes_ {
  task: _Task_Tasks_
  job_Shell: _Job_Shell_
  files: Array<_File_Copy_>
  changes: Array<_Change_Copy_>
  frames: Array<_Frame_Handed_>
}

function unframedOf__Changes({
  task,
  job_Shell,
  files,
  changes,
  frames
}: _Api___unframedOf__Changes_): Array<string> {
  return files.flatMap((file) => {
    const given = file.given
    const segments = segmentsOf__Given({
      given
    })
    const frames_File = mergedOf__Frames([
      ...given.frames,
      ...frames.flatMap((frame): Array<_Frame_Head_> => frame.path === given.path
        ? [
          {
            kind: "PROPOSED",
            first: frame.first,
            last: frame.last
          }
        ]
        : [])
    ])
    return changes.filter((change) => change.path === given.path && change.effect.kind !== "RENAME").flatMap((change) => {
      const span = spanOf__Change({
        task,
        job_Shell,
        given,
        segments,
        change
      })
      if (span.kind === "REFUSED") return []
      const lines = linesOf__Span({
        given,
        span
      })
      const line_From = change.range.from.line + 1
      const line_To = change.range.to.line + 1
      return isFramed__Lines({
        frames: frames_File,
        first: lines.first,
        last: lines.last
      })
        ? []
        : [`change ${change.number}, on ${line_From === line_To ? `line ${line_From}` : `lines ${line_From}–${line_To}`} of ${given.path}, is on lines no frame holds: say the frame it's read in under "frames", {"path": "${given.path}", "first": <line>, "last": <line>}, in the lines as you were given them, as this change's are said, not your copy's as it is now, the narrowest whole unit holding it`]
    })
  })
}

interface _Api___linesOf__Span_ {
  given: _Given_Job_
  span: _PLACED_Span_Change_
}

function linesOf__Span({
  given,
  span
}: _Api___linesOf__Span_): _Lines_Frame_ {
  const from = positionOf__Index({
    text_Model: given.text_Document,
    index: span.from
  })
  const to = positionOf__Index({
    text_Model: given.text_Document,
    index: span.to
  })
  return {
    first: from.line,
    last: to.offset === 0 && to.line > from.line ? to.line - 1 : to.line
  }
}

interface _Api___isFramed__Lines_ {
  frames: Array<_Lines_Frame_>
  first: number
  last: number
}

function isFramed__Lines({
  frames,
  first,
  last
}: _Api___isFramed__Lines_): boolean {
  let line = first
  for (const frame of frames) {
    if (frame.first <= line && line <= frame.last) line = frame.last + 1
  }
  return line > last
}

interface _Api___crossedOf__Frames_ {
  task: _Task_Tasks_
  job_Shell: _Job_Shell_
  files: Array<_File_Copy_>
  changes: Array<_Change_Copy_>
  frames: Array<_Frame_Handed_>
}

function crossedOf__Frames({
  task,
  job_Shell,
  files,
  changes,
  frames
}: _Api___crossedOf__Frames_): Array<string> {
  return files.flatMap((file) => {
    const given = file.given
    const segments = segmentsOf__Given({
      given
    })
    const frames_Person = given.frames.filter((frame_Given) => BYMAP__FRAME[frame_Given.kind] === "PERSON")
    return changes.filter((change) => change.path === given.path && change.effect.kind !== "RENAME").flatMap((change) => {
      const span = spanOf__Change({
        task,
        job_Shell,
        given,
        segments,
        change
      })
      if (span.kind === "REFUSED") return []
      const lines = linesOf__Span({
        given,
        span
      })
      const line_From = change.range.from.line + 1
      const line_To = change.range.to.line + 1
      return frames_Person
        .filter((frame_Person) => isReshaping__Frame({
          lines,
          frame: frame_Person
        }) && !frames.some((frame) => frame.path === given.path && isReshaping__Frame({
          lines: frame,
          frame: frame_Person
        })))
        .map((frame_Person) => {
          const lines_Person = linesIn__Copy({
            given,
            lines: frame_Person
          })
          return `change ${change.number}, on ${line_From === line_To ? `line ${line_From}` : `lines ${line_From}–${line_To}`} of ${given.path}, crosses the edge of lines ${lines_Person.first}–${lines_Person.last}, a frame the person set: say the frame it's read in under "frames", holding it and reaching past theirs, with why you reshape theirs under its "why"`
        })
    })
  })
}

interface _Api___indexIn__Copy_ {
  given: _Given_Job_
  segments: Array<_Segment_Given_>
  index_Document: number
}

function indexIn__Copy({
  given,
  segments,
  index_Document
}: _Api___indexIn__Copy_): number {
  const indexIn__Document = (position: _Position_Text_) => indexOf__Position({
    text_Model: given.text_Document,
    position
  })
  for (const segment of segments) {
    const piece = segment.piece
    if (piece.kind !== "DOCUMENT") continue
    const from = indexIn__Document(piece.range.from)
    if (from <= index_Document && index_Document <= indexIn__Document(piece.range.to)) return segment.from + index_Document - from
  }
  for (const segment of segments) {
    const piece = segment.piece
    const range = piece.kind === "CHANGE" ? given.proposed.find((changes_Source) => changes_Source.source === piece.source)?.changes[piece.index]?.range : undefined
    if (range !== undefined && indexIn__Document(range.from) <= index_Document && index_Document <= indexIn__Document(range.to)) return segment.from
  }
  return 0
}

interface _Api___framesOf__Copy_ {
  givens: Array<_Given_Job_>
}

function framesOf__Copy({
  givens
}: _Api___framesOf__Copy_): Array<_Frame_Listed_> {
  return givens.flatMap((given) => given.frames.map((frame) => ({
    path: given.path,
    ...linesIn__Copy({
      given,
      lines: frame
    }),
    by: BYMAP__FRAME[frame.kind]
  })))
}

interface _Frame_Listed_ {
  path: string
  first: number
  last: number
  by: _By_Frame_
}

interface _Api___movedOf__Changes_ {
  files: Array<_File_Copy_>
  changes: Array<_Change_Copy_>
  moves: Array<_Move_Grouped_>
}

interface _Moved_Changes_ {
  issues: Array<string>
  changes: Array<_Change_Copy_>
  moves: Array<_Move_Copy_>
}

interface _Move_Copy_ {
  change_From: _Change_Copy_
  change_To: _Change_Copy_
  range: _Range_Text_
  at: _Position_Text_
  changes_Edge: Array<_Change_Copy_>
  numbers_Inside: Array<number>
}

function movedOf__Changes({
  files,
  changes,
  moves
}: _Api___movedOf__Changes_): _Moved_Changes_ {
  const numbers_Moved = moves.flatMap((move) => [
    move.number_From,
    move.number_To
  ])
  const issues: Array<string> = []
  const moves_Copy: Array<_Move_Copy_> = []
  const changes_Inside: Array<_Change_Copy_> = []
  for (const move of moves) {
    const name = `move ${move.number_From} to ${move.number_To}`
    const change_From = changes.find((change) => change.number === move.number_From)
    const change_To = changes.find((change) => change.number === move.number_To)
    const given = files.find((file) => file.given.path === change_From?.path)?.given
    const issues_Move = [
      ...change_From === undefined ? [`${name} takes its text from change ${move.number_From}, but there's no change ${move.number_From}`] : [],
      ...change_To === undefined ? [`${name} puts its text where change ${move.number_To} is, but there's no change ${move.number_To}`] : [],
      ...change_From !== undefined && (change_From.before === "" || change_From.after !== "") ? [`change ${change_From.number} isn't only text taken out, so ${name} can't take its text from there`] : [],
      ...change_To !== undefined && (change_To.after === "" || change_To.before !== "") ? [`change ${change_To.number} isn't only text put in, so ${name} can't put its text there`] : [],
      ...change_From !== undefined && change_To !== undefined && change_From.path !== change_To.path ? [`${name} goes from ${change_From.path} to ${change_To.path}: a move stays in its file, for now, so say it as text taken out of one and put in the other`] : [],
      ...[
        move.number_From,
        move.number_To
      ].flatMap((number) => numbers_Moved.filter((number_Each) => number_Each === number).length > 1 ? [`change ${number} is in more than one move, or both sides of one`] : [])
    ]
    if (issues_Move.length > 0 || change_From === undefined || change_To === undefined || given === undefined) {
      issues.push(...issues_Move)
      continue
    }
    const shape = shapeOf__Move({
      given,
      changes,
      change_From,
      change_To,
      number_Next: Math.max(
        0,
        ...changes.map((change) => change.number)
      ) + changes_Inside.length + 1
    })
    if (shape.kind === "UNSHAPED") {
      issues.push(`what change ${change_To.number} puts in isn't mostly what change ${change_From.number} takes out, starting as it does, so ${name} can't be drawn as a move: say them apart`)
      continue
    }
    changes_Inside.push(...shape.changes_Inside)
    moves_Copy.push({
      change_From,
      change_To,
      range: shape.range,
      at: shape.at,
      changes_Edge: shape.changes_Edge,
      numbers_Inside: shape.changes_Inside.map((change) => change.number)
    })
  }
  return {
    issues: [...new Set(issues)],
    changes: [
      ...changes,
      ...changes_Inside
    ],
    moves: moves_Copy
  }
}

interface _Api___shapeOf__Move_ {
  given: _Given_Job_
  changes: Array<_Change_Copy_>
  change_From: _Change_Copy_
  change_To: _Change_Copy_
  number_Next: number
}

type _Shape_Move_ = _SHAPED_Shape_Move_ | _UNSHAPED_Shape_Move_

interface __BASE_Shape_Move_<Kind extends string> {
  kind: Kind
}

interface _SHAPED_Shape_Move_ extends __BASE_Shape_Move_<"SHAPED"> {
  range: _Range_Text_
  at: _Position_Text_
  changes_Edge: Array<_Change_Copy_>
  changes_Inside: Array<_Change_Copy_>
}

interface _UNSHAPED_Shape_Move_ extends __BASE_Shape_Move_<"UNSHAPED"> {}

function shapeOf__Move({
  given,
  changes,
  change_From,
  change_To,
  number_Next
}: _Api___shapeOf__Move_): _Shape_Move_ {
  const characters = Array.from(flatOf__Text(given.text))
  const indexOf = (position: _Position_Text_) => indexOf__Position({
    text_Model: given.text,
    position
  })
  const positionOf = (index: number) => positionOf__Index({
    text_Model: given.text,
    index
  })
  const from = indexOf(change_From.range.from)
  const to = indexOf(change_From.range.to)
  const at = indexOf(change_To.range.from)
  const put = Array.from(change_To.after)
  const ends_Other = changes
    .filter((change) => change.path === given.path && change !== change_From && change !== change_To)
    .flatMap((change) => [
      indexOf(change.range.from),
      indexOf(change.range.to)
    ])
  const ends_From = [
    ...ends_Other,
    at
  ]
  const ends_To = [
    ...ends_Other,
    from,
    to
  ]
  const slides_From = slidesOf({
    isSlid: (step) => step > 0
      ? to + step - 1 < characters.length && characters[from + step - 1] === characters[to + step - 1] && ends_From.every((end) => end <= from || end >= to + step + 1)
      : from + step >= 0 && characters[from + step] === characters[to + step] && ends_From.every((end) => end >= to || end <= from + step - 1),
    count_Most: Math.min(to - from, COUNT_MOST__SLIDE)
  })
  const slides_To = slidesOf({
    isSlid: (step) => step > 0
      ? at + step - 1 < characters.length && characters[at + step - 1] === put[(step - 1) % put.length] && ends_To.every((end) => end <= at || end >= at + step + 1)
      : at + step >= 0 && characters[at + step] === put[put.length - 1 - ((-step - 1) % put.length)] && ends_To.every((end) => end >= at || end <= at + step - 1),
    count_Most: Math.min(put.length, COUNT_MOST__SLIDE)
  })
  const textOf__Slide_From = (step: number) => characters.slice(from + step, to + step).join("")
  const textOf__Slide_To = (step: number) => {
    const turn = ((step % put.length) + put.length) % put.length
    return [
      ...put.slice(turn),
      ...put.slice(0, turn)
    ].join("")
  }
  const isApart = (
    step_From: number,
    step_To: number
  ) => at + step_To < from + step_From || at + step_To > to + step_From
  const isLineStart = (index: number) => index === 0 || characters[index - 1] === "\n"
  const landedOf = (
    step_From: number,
    index_At: number
  ) => {
    const text_Moved = textOf__Slide_From(step_From)
    const isLineEnd = index_At === characters.length || characters[index_At] === "\n"
    return text_Moved.startsWith("\n") && !text_Moved.endsWith("\n") && isLineStart(index_At)
      ? `${text_Moved.slice(1)}\n`
      : text_Moved.endsWith("\n") && !text_Moved.startsWith("\n") && isLineEnd && !isLineStart(index_At)
        ? `\n${text_Moved.slice(
          0,
          -1
        )}`
        : text_Moved
  }
  const scoreOf = (
    step_From: number,
    step_To: number
  ) => (isLineStart(from + step_From) && isLineStart(to + step_From) && isLineStart(at + step_To) ? 0 : COUNT_MOST__SLIDE * 4) + Math.abs(step_From) + Math.abs(step_To)
  const [pair_Same] = slides_To
    .flatMap((step_To) => {
      const step_From = slides_From.find((step) => landedOf(
        step,
        at + step_To
      ) === textOf__Slide_To(step_To))
      return step_From === undefined || !isApart(step_From, step_To)
        ? []
        : [
          [
            step_From,
            step_To
          ] as const
        ]
    })
    .toSorted((
      pair,
      pair_Other
    ) => scoreOf(...pair) - scoreOf(...pair_Other))
  if (pair_Same !== undefined) {
    return {
      kind: "SHAPED",
      range: {
        from: positionOf(from + pair_Same[0]),
        to: positionOf(to + pair_Same[0])
      },
      at: positionOf(at + pair_Same[1]),
      changes_Edge: [],
      changes_Inside: []
    }
  }
  const pairs = slides_From
    .flatMap((step_From) => slides_To.map((step_To) => [
      step_From,
      step_To
    ] as const))
    .filter(([
      step_From,
      step_To
    ]) => isApart(step_From, step_To))
    .toSorted((
      pair,
      pair_Other
    ) => Math.abs(pair[0]) + Math.abs(pair[1]) - Math.abs(pair_Other[0]) - Math.abs(pair_Other[1]))
    .slice(0, COUNT_MOST__PAIR)
  const countOf__Edges = (shape: _SHAPED_Shape_Move_) => shape.changes_Edge.reduce((count, change) => count + Array.from(change.before).length + Array.from(change.after).length, 0)
  const isLines = (shape: _SHAPED_Shape_Move_) => shape.range.from.offset === 0 && shape.range.to.offset === 0 && shape.at.offset === 0
  const [shape_Best] = pairs
    .flatMap(([
      step_From,
      step_To
    ]) => {
      const shape = shapeOf__Texts({
        given,
        characters,
        ends: [
          ...ends_Other,
          from + step_From,
          to + step_From
        ],
        change_From,
        change_To,
        index_From: from + step_From,
        index_At: at + step_To,
        text_From: textOf__Slide_From(step_From),
        text_To: textOf__Slide_To(step_To),
        number_Next
      })
      return shape.kind === "SHAPED" ? [shape] : []
    })
    .toSorted((
      shape,
      shape_Other
    ) => countOf__Edges(shape) - countOf__Edges(shape_Other) || Number(isLines(shape_Other)) - Number(isLines(shape)))
  return shape_Best ?? {
    kind: "UNSHAPED"
  }
}

interface _Api___slidesOf_ {
  isSlid: (step: number) => boolean
  count_Most: number
}

function slidesOf({
  isSlid,
  count_Most
}: _Api___slidesOf_): Array<number> {
  const steps_Right: Array<number> = []
  const steps_Left: Array<number> = []
  for (let step = 1; step <= count_Most && isSlid(step); step += 1) steps_Right.push(step)
  for (let step = -1; step >= -count_Most && isSlid(step); step -= 1) steps_Left.push(step)
  return [
    0,
    ...Array.from(
      {
        length: Math.max(steps_Right.length, steps_Left.length)
      },
      (
        _,
        index
      ) => [
        ...steps_Right.slice(index, index + 1),
        ...steps_Left.slice(index, index + 1)
      ]
    ).flat()
  ]
}

interface _Api___shapeOf__Texts_ {
  given: _Given_Job_
  characters: Array<string>
  ends: Array<number>
  change_From: _Change_Copy_
  change_To: _Change_Copy_
  index_From: number
  index_At: number
  text_From: string
  text_To: string
  number_Next: number
}

function shapeOf__Texts({
  given,
  characters,
  ends,
  change_From,
  change_To,
  index_From,
  index_At,
  text_From,
  text_To,
  number_Next
}: _Api___shapeOf__Texts_): _Shape_Move_ {
  const model_From: _Text_Model_ = {
    lines: parseTexts_Line(text_From),
    marks: []
  }
  const model_To: _Text_Model_ = {
    lines: parseTexts_Line(text_To),
    marks: []
  }
  const runs = cleanedOf__Comparison({
    runs: comparisonOf__Texts({
      text_Before: model_From,
      text_After: model_To
    }),
    text_Before: model_From,
    text_After: model_To
  }).flatMap((run) => narrowedOf__Run({
    run,
    text_Before: model_From,
    text_After: model_To
  }))
  const indexIn = (
    model: _Text_Model_,
    position: _Position_Text_
  ) => indexOf__Position({
    text_Model: model,
    position
  })
  const textIn = (
    model: _Text_Model_,
    range: _Range_Text_
  ) => flatOf__Text(textIn__Range({
    text_Model: model,
    range
  }))
  const indexes_Same = runs.flatMap((run, index) => run.kind === "KEPT" && indexIn(model_From, run.range_Before.from) < indexIn(model_From, run.range_Before.to) ? [index] : [])
  const index_First = indexes_Same[0]
  const index_Last = indexes_Same.at(-1)
  const run_First = index_First === undefined ? undefined : runs[index_First]
  const run_Last = index_Last === undefined ? undefined : runs[index_Last]
  const count_From = Array.from(text_From).length
  const count_Same = indexes_Same.reduce((count, index) => {
    const run = runs[index]
    return run === undefined ? count : count + Array.from(textIn(model_From, run.range_Before)).length
  }, 0)
  const characters_To = Array.from(text_To)
  const head_To = run_First === undefined ? [] : characters_To.slice(0, indexIn(model_To, run_First.range_After.from))
  const isHead_Slid = head_To.length === 0 || index_At > 0 && characters[index_At - 1] === head_To.at(-1) && ends.every((end) => end < index_At - 1 || end > index_At)
  if (index_First === undefined || index_Last === undefined || run_First === undefined || run_Last === undefined || !isHead_Slid || count_Same * 2 < count_From) {
    return {
      kind: "UNSHAPED"
    }
  }
  const run_Before_Last = index_Last - 1 > index_First ? runs[index_Last - 1] : undefined
  const text_Last = textIn(model_From, run_Last.range_Before)
  const taken_Before_Last = run_Before_Last === undefined ? "" : textIn(model_From, run_Before_Last.range_Before)
  const put_Before_Last = run_Before_Last === undefined ? "" : textIn(model_To, run_Before_Last.range_After)
  const isTaken_Slid = run_Before_Last?.kind === "CHANGED" && put_Before_Last === "" && taken_Before_Last !== "" && `${taken_Before_Last}${text_Last}`.startsWith(text_Last)
  const isPut_Slid = run_Before_Last?.kind === "CHANGED" && taken_Before_Last === "" && put_Before_Last !== "" && `${put_Before_Last}${text_Last}`.startsWith(text_Last)
  const count_Last = Array.from(text_Last).length
  const index_Start = indexIn(model_From, run_First.range_Before.from)
  const index_End = isTaken_Slid && run_Before_Last !== undefined ? indexIn(model_From, run_Before_Last.range_Before.from) + count_Last : indexIn(model_From, run_Last.range_Before.to)
  const index_End_To = isPut_Slid && run_Before_Last !== undefined ? indexIn(model_To, run_Before_Last.range_After.from) + count_Last : indexIn(model_To, run_Last.range_After.to)
  const positionOf = (index: number) => positionOf__Index({
    text_Model: given.text,
    index
  })
  const rangeOf = (
    index: number,
    index_To: number
  ): _Range_Text_ => ({
    from: positionOf(index),
    to: positionOf(index_To)
  })
  const characters_From = Array.from(text_From)
  return {
    kind: "SHAPED",
    range: rangeOf(index_From + index_Start, index_From + index_End),
    at: positionOf(index_At),
    changes_Edge: [
      ...head_To.length > 0
        ? [
          {
            ...change_To,
            range: rangeOf(index_At - 1, index_At - 1),
            after: [
              ...head_To.slice(-1),
              ...head_To.slice(0, -1)
            ].join(""),
            boxed: BOXED_UNREAD
          }
        ]
        : [],
      ...index_Start > 0
        ? [
          {
            ...change_From,
            range: rangeOf(index_From, index_From + index_Start),
            before: characters_From.slice(0, index_Start).join(""),
            boxed: BOXED_UNREAD
          }
        ]
        : [],
      ...index_End < count_From
        ? [
          {
            ...change_From,
            range: rangeOf(index_From + index_End, index_From + count_From),
            before: characters_From.slice(index_End).join(""),
            boxed: BOXED_UNREAD
          }
        ]
        : [],
      ...index_End_To < characters_To.length
        ? [
          {
            ...change_To,
            range: rangeOf(index_At, index_At),
            after: characters_To.slice(index_End_To).join(""),
            boxed: BOXED_UNREAD
          }
        ]
        : []
    ],
    changes_Inside: runs
      .slice(index_First, isTaken_Slid || isPut_Slid ? index_Last - 1 : index_Last + 1)
      .filter((run) => run.kind === "CHANGED")
      .map((run, index) => ({
        number: number_Next + index,
        path: given.path,
        effect: { kind: "CHANGE" as const },
        range: rangeOf(index_From + indexIn(model_From, run.range_Before.from), index_From + indexIn(model_From, run.range_Before.to)),
        before: textIn(model_From, run.range_Before),
        after: textIn(model_To, run.range_After),
        unit: {
          ...change_To.unit,
          reading: "EDITED" as const
        },
        steps: [],
        boxed: BOXED_UNREAD
      }))
  }
}

const COUNT_MOST__SLIDE = 64

const COUNT_MOST__PAIR = 64

interface _Api___issuesOf__Move_ {
  move: _Move_Copy_
  proposals: Array<_Proposal_Grouped_>
}

function issuesOf__Move({
  move,
  proposals
}: _Api___issuesOf__Move_): Array<string> {
  const number_From = move.change_From.number
  const number_To = move.change_To.number
  const name = `move ${number_From} to ${number_To}`
  const proposal_From = proposals.find((proposal) => numbersOf__Proposal(proposal).includes(number_From))
  const proposal_To = proposals.find((proposal) => numbersOf__Proposal(proposal).includes(number_To))
  return [
    ...proposal_From !== undefined && proposal_To !== undefined && proposal_From !== proposal_To ? [`changes ${number_From} and ${number_To} are ${name}, so they go in one proposal`] : [],
    ...proposal_From?.aim.kind === "REVISION" ? [`${name} is in a revision: a move goes in a new proposal, for now`] : [],
    ...move.numbers_Inside.flatMap((number) => [
      proposal_From,
      proposal_To
    ].some((proposal) => proposal !== undefined && numbersOf__Proposal(proposal).includes(number)) ? [`change ${number} is an edit in the text ${name} moves, drawn inside the move, so it goes in a proposal apart from the move's`] : [])
  ]
}

interface _Api___issuesOf__Steps_ {
  changes: Array<_Change_Copy_>
  proposals: Array<_Proposal_Grouped_>
}

function issuesOf__Steps({
  changes,
  proposals
}: _Api___issuesOf__Steps_): Array<string> {
  const proposalOf = (number: number) => proposals.find((proposal) => numbersOf__Proposal(proposal).includes(number))
  return changes.flatMap((change) => {
    if (change.steps.length === 0) return []
    const chain = [
      change,
      ...change.steps
    ]
    return [
      ...chain.slice(1).flatMap((step, index) => {
        const step_Outer = chain[index]
        const proposal = proposalOf(step.number)
        return step_Outer !== undefined && proposal !== undefined && proposal === proposalOf(step_Outer.number)
          ? [
            `changes ${step_Outer.number} and ${step.number} are steps of one unit, the second within the first, in one proposal: give them to proposals apart, or read them as one step`
          ]
          : []
      })
    ]
  })
}

interface _Api___issuesOf__Places_ {
  changes: Array<_Change_Copy_>
  proposals: Array<_Proposal_Grouped_>
}

function issuesOf__Places({
  changes,
  proposals
}: _Api___issuesOf__Places_): Array<string> {
  const indexOf = (number: number) => proposals.findIndex((proposal) => numbersOf__Proposal(proposal).includes(number))
  const isPut = (change: _Change_Copy_) => change.effect.kind !== "RENAME" && change.before === ""
  return changes.flatMap((change, index) => changes.slice(index + 1).flatMap((change_Other) => isPut(change) && isPut(change_Other) && change.path === change_Other.path && change.range.from.line === change_Other.range.from.line && change.range.from.offset === change_Other.range.from.offset && indexOf(change.number) !== -1 && indexOf(change_Other.number) !== -1 && indexOf(change.number) !== indexOf(change_Other.number)
    ? [
      `changes ${change.number} and ${change_Other.number} both put text in at one place, line ${change.range.from.line + 1} of ${change.path}, so they go in one proposal: which comes first is only known with both`
    ]
    : []))
}

function numbersOf__Proposal(
  proposal: _Proposal_Grouped_
): Array<number> {
  return proposal.changes.map((change) => change.number)
}

interface _Api___reachOf__Job_ {
  task: _Task_Tasks_
  job_Shell: _Job_Shell_
}

// what a job's requests reach: a request on the whole task, every file of
// the project, whether the task's touched it yet or not; else the files its
// requests are on
function reachOf__Job({
  task,
  job_Shell
}: _Api___reachOf__Job_): _Reach_Job_ {
  return job_Shell.requests.some((request) => request.aim.kind === "TASK")
    ? {
      kind: "PROJECT"
    }
    : {
      kind: "FILES",
      paths: [...new Set(job_Shell.requests.map((request) => {
        const aim = request.aim
        return aim.kind === "DOCUMENT"
          ? aim.path
          : aim.kind === "PROPOSAL"
            ? task.proposals.find((proposal) => proposal.id === aim.id_Proposal)?.path ?? job_Shell.path
            : job_Shell.path
      }))]
    }
}

type _Reach_Job_ = _PROJECT_Reach_Job_ | _FILES_Reach_Job_

interface __BASE_Reach_Job_<Kind extends string> {
  kind: Kind
}

interface _PROJECT_Reach_Job_ extends __BASE_Reach_Job_<"PROJECT"> {}

interface _FILES_Reach_Job_ extends __BASE_Reach_Job_<"FILES"> {
  paths: Array<string>
}

interface _Api___isReached__Path_ {
  reach_Job: _Reach_Job_
  path: string
}

function isReached__Path({
  reach_Job,
  path
}: _Api___isReached__Path_): boolean {
  return ISREACHEDMAP__KIND_REACH[reach_Job.kind]({
    reach_Job,
    path
  } as never)
}

type _IsReachedMap__Kind_Reach_ = {
  [Kind in _Reach_Job_["kind"]]: (api_Reached: _Api___isReached__Kind_Reach_<Kind>) => boolean
}

interface _Api___isReached__Kind_Reach_<Kind extends _Reach_Job_["kind"]> {
  reach_Job: Extract<
    _Reach_Job_,
    __BASE_Reach_Job_<Kind>
  >
  path: string
}

const ISREACHEDMAP__KIND_REACH: _IsReachedMap__Kind_Reach_ = {
  PROJECT: () => true,
  FILES: ({
    reach_Job,
    path
  }) => reach_Job.paths.includes(path)
}

interface _Api___handedOf__Proposal_ {
  task: _Task_Tasks_
  job_Shell: _Job_Shell_
  files: Array<_File_Copy_>
  structures: _Structures_Copy_
  changes: Array<_Change_Copy_>
  moves: Array<_Move_Copy_>
  proposal: _Proposal_Grouped_
  id: string
  idOf: (number: number) => string
}

interface _Handed_Proposal_ {
  issues: Array<string>
  proposal: Array<_Proposal_Handed_>
}

function handedOf__Proposal({
  task,
  job_Shell,
  files,
  structures,
  changes,
  moves,
  proposal,
  id,
  idOf
}: _Api___handedOf__Proposal_): _Handed_Proposal_ {
  const numbers = numbersOf__Proposal(proposal)
  const changes_Own = changes.filter((change) => numbers.includes(change.number))
  const steps_Own = changes.flatMap((change) => change.steps).filter((step) => numbers.includes(step.number))
  const aim = proposal.aim
  const id_Revised = aim.kind === "REVISION" ? aim.id_Proposal : ""
  const proposal_Task = aim.kind === "REVISION" ? task.proposals.find((each) => each.id === id_Revised) : undefined
  const name = aim.kind === "REVISION" ? `the revision of ${id_Revised}` : `proposal "${proposal.title}"`
  const paths = [...new Set([
    ...changes_Own,
    ...steps_Own
  ].map((change) => change.path))]
  const [path] = paths
  const file = files.find((file_Each) => file_Each.given.path === path)
  const issues_Said = [
    ...proposal.aim.kind === "NEW" && proposal.title.trim() === "" ? [`a proposal with changes ${numbers.join(", ")} has no title`] : [],
    ...proposal.aim.kind === "NEW" && proposal.why.trim() === "" ? [`${name} doesn't say why`] : [],
    ...aim.kind === "REVISION" && proposal_Task === undefined ? [`there's no proposal ${id_Revised} to revise`] : [],
    ...proposal_Task !== undefined && proposal_Task.decision.kind !== "OPEN" ? [`proposal ${proposal_Task.id} is ${proposal_Task.decision.kind.toLowerCase()}: only an open one's revised`] : [],
    ...proposal.aim.kind === "REVISION" && proposal_Task !== undefined && !job_Shell.sources.includes(proposal_Task.id) ? [`proposal ${proposal_Task.id} isn't one this job revises, so it isn't in your copy`] : [],
    ...changes_Own.length + steps_Own.length === 0 && numbers.length === 0 ? [`${name} has no changes`] : [],
    ...paths.length > 1 ? [`${name} changes more than one file, ${paths.join(", ")}: make one proposal a file, for now`] : [],
    ...proposal_Task !== undefined && path !== undefined && proposal_Task.path !== path ? [`proposal ${proposal_Task.id} is on ${proposal_Task.path}, but its revision's changes are on ${path}`] : [],
    ...changes_Own.some((change) => change.effect.kind === "RENAME") && changes_Own.length > 1 ? [`${name} has a rename and other changes: a rename goes in a proposal of its own`] : [],
    ...aim.kind === "REVISION" ? changes_Own.flatMap((change) => change.effect.kind === "CHANGE" ? [] : [`change ${change.number} ${WORDSMAP__EFFECT[change.effect.kind]} ${change.path}: a file made, deleted or renamed goes in a new proposal of its own, not a revision`]) : []
  ]
  if (issues_Said.length > 0 || path === undefined || file === undefined) {
    return {
      issues: issues_Said,
      proposal: []
    }
  }
  const [change_Own] = changes_Own
  if (change_Own?.effect.kind === "RENAME") {
    return {
      issues: [],
      proposal: [
        {
          id,
          path,
          effect: change_Own.effect,
          title: proposal.title,
          rationale: proposal.why,
          version: file.given.version,
          changes: [],
          ids_Request: proposal.ids_Request
        }
      ]
    }
  }
  const segments_Given = segmentsOf__Given({
    given: file.given
  })
  const sources_Transparent = aim.kind === "REVISION" ? [id_Revised] : []
  const groups = groupsOf__Texts({
    given: file.given,
    segments: segments_Given,
    changes: changes_Own.map((change) => slidOf__Change_Copy({
      given: file.given,
      segments: segments_Given,
      change,
      sources_Transparent
    })),
    sources_Transparent
  })
  const isUnder__Revised = (id_Text: _Id_Text_): boolean => id_Text.kind === "CHANGE" && (sources_Transparent.includes(id_Text.source) || isUnder__Revised(id_Text.on))
  const issues_Part = aim.kind === "REVISION"
    ? issuesOf__Descendants({
      task,
      given: file.given,
      segments: segments_Given,
      changes: groups.flatMap((group) => group.changes),
      source: id_Revised
    })
    : []
  const issues_Under = groups.flatMap((group) => isUnder__Revised(group.on) && group.on.kind === "CHANGE"
    ? group.changes.map((change) => `change ${change.number} is in part of what ${nameOf__Source({
      task,
      source: group.on.kind === "CHANGE" ? group.on.source : ""
    })} states on ${nameOf__Source({
      task,
      source: id_Revised
    })}'s words: a revision takes it in whole or leaves it; to change part of it, hand back a new proposal`)
    : [])
  const numbers_Nested = groups.flatMap((group) => group.on.kind === "DOCUMENT" ? [] : group.changes.map((change) => change.number))
  const issues_Moved = moves.flatMap((move) => numbers_Nested.includes(move.change_From.number) || numbers_Nested.includes(move.change_To.number)
    ? [
      `move ${move.change_From.number} to ${move.change_To.number} is in the words another proposal put in: a move is made on the file, apart from them`
    ]
    : [])
  const placeds = groups.map((group) => {
    const given_Text = givenAt__Text({
      given: file.given,
      segments: segments_Given,
      on: group.on
    })
    const placed_Group = given_Text === undefined
      ? {
        issues: group.changes.map((change) => `change ${change.number} is in text that isn't there to place it on`),
        changes: [],
        edits: []
      }
      : aim.kind === "REVISION"
        ? revisedOf__Changes({
          task,
          job_Shell,
          structures,
          given: given_Text.given,
          source: id_Revised,
          changes: group.changes.map((change) => shiftedOf__Change_Copy({
            change,
            given: file.given,
            given_Text: given_Text.given,
            from_Region: given_Text.from
          })),
          idOf
        })
        : placedOf__Changes({
          task,
          job_Shell,
          given: given_Text.given,
          changes: group.changes.map((change) => shiftedOf__Change_Copy({
            change,
            given: file.given,
            given_Text: given_Text.given,
            from_Region: given_Text.from
          })),
          moves: group.on.kind === "DOCUMENT" ? moves.filter((move) => numbers.includes(move.change_From.number) && numbers.includes(move.change_To.number) && !numbers_Nested.includes(move.change_From.number) && !numbers_Nested.includes(move.change_To.number)) : [],
          idOf
        })
    return {
      issues: placed_Group.issues,
      changes: placed_Group.changes.map((change, index) => ({
        on: group.on,
        change,
        edits: placed_Group.edits[index] ?? EDITS_NONE
      }))
    }
  })
  const spans_Stepped = changes.filter((change) => change.steps.some((step) => numbers.includes(step.number))).map((change) => ({
    from: indexOf__Position({
      text_Model: file.given.text,
      position: change.range.from
    }),
    to: indexOf__Position({
      text_Model: file.given.text,
      position: change.range.to
    })
  }))
  const placed = {
    issues: [
      ...issues_Part,
      ...issues_Under.filter((issue) => !issues_Part.some((issue_Part) => issue_Part.startsWith(issue.split(" is in ")[0] ?? issue))),
      ...issues_Moved,
      ...placeds.flatMap((placed_Group) => placed_Group.issues)
    ],
    changes: [
      ...placeds.flatMap((placed_Group) => placed_Group.changes),
      ...aim.kind === "REVISION"
        ? keptOf__Revised({
          given: file.given,
          segments: segments_Given,
          source: id_Revised,
          ons_Placed: groups.map((group) => group.on),
          spans_Stepped
        })
        : []
    ]
  }
  const [
    change_First
  ] = placed.changes
  if (placed.issues.length > 0 || change_First === undefined && steps_Own.length === 0) {
    return {
      issues: placed.issues.length > 0 ? placed.issues : [`${name} leaves its proposal changing nothing`],
      proposal: []
    }
  }
  return {
    issues: [],
    proposal: [
      {
        id: proposal_Task?.id ?? id,
        path,
        effect: proposal_Task?.effect ?? change_Own?.effect ?? (steps_Own.length > 0
          ? {
            kind: "CHANGE"
          }
          : file.effect),
        title: proposal.title.trim() === "" ? proposal_Task?.title ?? "" : proposal.title,
        rationale: proposal.why.trim() === "" ? proposal_Task?.rationale ?? "" : proposal.why,
        version: file.given.version,
        changes: placed.changes,
        ids_Request: proposal.ids_Request
      }
    ]
  }
}

type _WordsMap__Effect_ = {
  [Kind in _Effect_Proposal_Tasks_["kind"]]: string
}

const WORDSMAP__EFFECT: _WordsMap__Effect_ = {
  CHANGE: "changes",
  MAKE: "makes",
  REMOVE: "deletes",
  RENAME: "renames"
}

interface _Api___revisedOf__Changes_ {
  task: _Task_Tasks_
  job_Shell: _Job_Shell_
  structures: _Structures_Copy_
  given: _Given_Job_
  source: string
  changes: Array<_Change_Copy_>
  idOf: (number: number) => string
}

function revisedOf__Changes({
  task,
  job_Shell,
  structures,
  given,
  source,
  changes,
  idOf
}: _Api___revisedOf__Changes_): _Placed_Changes_ {
  const sources_Without = given.sources.filter((source_Each) => source_Each !== source)
  const given_Without: _Given_Job_ = {
    ...given,
    sources: sources_Without,
    text: textWith__Sources({
      model_TextEditor: {
        document: given.text_Document,
        proposed: given.proposed
      },
      sources: sources_Without
    })
  }
  const text_Revised = appliedOf__Changes_Copy({
    text_Model: given.text,
    changes
  })
  // read by its syntax first, its edits inside its proposal's words too,
  // so one stored by lines is cut by construct, where it had kept those
  // lines; by its words where another's stated on them, to carry it, or
  // where reading it finds nothing changed, which its words say
  const read_Revised = isStatedOn__Source({
    given,
    source
  })
    ? undefined
    : revisedBy__Reading({
      structures,
      path: given.path,
      text_Without: given_Without.text,
      text_Revised
    })
  if (read_Revised === undefined || read_Revised.changes.length === 0) {
    const revised_Words = revisedIn__Words({
      given,
      source,
      changes
    })
    if (revised_Words !== null) {
      return {
        issues: [],
        changes: revised_Words.changes,
        edits: revised_Words.edits
      }
    }
  }
  const changes_Revised = read_Revised?.changes ?? revisedBy__Lines({
    given,
    text_Without: given_Without.text,
    text_Revised,
    changes
  })
  return placedOf__Changes({
    task,
    job_Shell,
    given: given_Without,
    moves: [],
    idOf,
    changes: changes_Revised.map((
      change_Unit,
      index
    ) => {
      const before = flatOf__Text(textIn__Range({
        text_Model: given_Without.text,
        range: change_Unit.range_Before
      }))
      const after = flatOf__Text(textIn__Range({
        text_Model: text_Revised,
        range: change_Unit.range_After
      }))
      return {
        number: index + 1,
        name: `change ${index + 1}`,
        path: given.path,
        effect: {
          kind: "CHANGE" as const
        },
        range: change_Unit.range_Before,
        before,
        after,
        unit: change_Unit.unit,
        steps: [],
        boxed: read_Revised === undefined
          ? BOXED_UNREAD
          : boxedOf__Span({
            reading: read_Revised.reading,
            from_Before: indexOf__Position({
              text_Model: given_Without.text,
              position: change_Unit.range_Before.from
            }),
            to_Before: indexOf__Position({
              text_Model: given_Without.text,
              position: change_Unit.range_Before.to
            }),
            from_After: indexOf__Position({
              text_Model: text_Revised,
              position: change_Unit.range_After.from
            }),
            to_After: indexOf__Position({
              text_Model: text_Revised,
              position: change_Unit.range_After.to
            }),
            before,
            after,
            reading_Change: change_Unit.unit.reading,
            key: ""
          })
      }
    })
  })
}

interface _Api___isStatedOn__Source_ {
  given: _Given_Job_
  source: string
}

// another proposal stated on the words a proposal put in, which a revision
// of it carries onto its next version
function isStatedOn__Source({
  given,
  source
}: _Api___isStatedOn__Source_): boolean {
  return (given.proposed.find((changes_Source) => changes_Source.source === source)?.changes ?? []).some((change) => change.kind === "REPLACE" && change.within.length > 0)
}

interface _Api___revisedBy__Reading_ {
  structures: _Structures_Copy_
  path: string
  text_Without: _Text_Model_
  text_Revised: _Text_Model_
}

// a revision's next version, against the file without the proposal it
// revises, cut by the file's syntax, as a first hand-back is: what it puts
// in or takes out by construct, where it had been compared by lines, the
// retry demo's redone sleep one change of five whole lines; nothing where
// the file's kind has no module or either side doesn't parse
function revisedBy__Reading({
  structures,
  path,
  text_Without,
  text_Revised
}: _Api___revisedBy__Reading_): _Read_Revised_ | undefined {
  const reading = readingOf__Texts({
    structures,
    path,
    text_Before: text_Without,
    text_After: text_Revised
  })
  if (reading === undefined) return undefined
  const read = changesOf__Reading({
    text_Before: text_Without,
    text_After: text_Revised,
    reading
  })
  return read.kind === "READ"
    ? {
      reading,
      changes: read.changes
    }
    : undefined
}

interface _Read_Revised_ {
  reading: _Reading_Structure_
  changes: Array<_Change_Unit_>
}

interface _Api___revisedBy__Lines_ {
  given: _Given_Job_
  text_Without: _Text_Model_
  text_Revised: _Text_Model_
  changes: Array<_Change_Copy_>
}

// a revision's next version by lines, the file without its proposal to the
// copy as given, then the agent's own units of what it changed there
function revisedBy__Lines({
  given,
  text_Without,
  text_Revised,
  changes
}: _Api___revisedBy__Lines_): Array<_Change_Unit_> {
  const lines_Without = text_Without.lines.map((line) => `${line}`)
  const lines_Given = given.text.lines.map((line) => `${line}`)
  const lines_Revised = text_Revised.lines.map((line) => `${line}`)
  return changesOf__Units({
    text_Before: text_Without,
    text_After: text_Revised,
    units: composedOf__Units({
      units_First: unitsOf__Lines({
        lines_Before: lines_Without,
        lines_After: lines_Given
      }),
      units_Second: aloneOf__Units(changes.map((change) => change.unit)),
      lines_Before: lines_Without,
      lines_Middle: lines_Given,
      lines_After: lines_Revised
    })
  })
}

const EDITS_NONE: _Edits_Landed_ = {
  kind: "NONE"
}

interface _Api___revisedIn__Words_ {
  given: _Given_Job_
  source: string
  changes: Array<_Change_Copy_>
}

function revisedIn__Words({
  given,
  source,
  changes
}: _Api___revisedIn__Words_): _Revised_Words_ | null {
  const changes_Source = given.proposed.find((changes_Source_Each) => changes_Source_Each.source === source)?.changes ?? []
  if (changes.some((change) => change.steps.length > 0)) return null
  const segments = segmentsOf__Given({
    given
  })
  const keyOf = (id_Text: _Id_Text_) => JSON.stringify(id_Text)
  const chainOf = (id_Text: _Id_Text_): Array<_CHANGE_Id_Text_> => id_Text.kind === "DOCUMENT"
    ? []
    : [
      id_Text,
      ...chainOf(id_Text.on)
    ]
  const ownOf = (segment: _Segment_Given_) => chainOf(segment.id_Text).find((id_Text) => id_Text.source === source && id_Text.on.kind === "DOCUMENT")
  const topOf = (segment: _Segment_Given_) => {
    const own = ownOf(segment)
    return own === undefined ? undefined : chainOf(segment.id_Text).find((id_Text) => keyOf(id_Text.on) === keyOf(own))
  }
  const regionOf = (id_Top: _CHANGE_Id_Text_) => {
    const under = segments.filter((segment) => chainOf(segment.id_Text).some((id_Text) => keyOf(id_Text) === keyOf(id_Top)))
    return {
      from: Math.min(...under.map((segment) => segment.from)),
      to: Math.max(...under.map((segment) => segment.to))
    }
  }
  const isOwn = (segment: _Segment_Given_) => segment.id_Text.kind === "CHANGE" && segment.id_Text.source === source && segment.id_Text.on.kind === "DOCUMENT"
  const startOf = (segment: _Segment_Given_, index: number) => indexOf__Position({
    text_Model: changeOf__Index(changes_Source, index),
    position: segment.piece.range.from
  })
  const descendantOf = (id_Top: _CHANGE_Id_Text_, index: number) => {
    const change_Own = changes_Source[index]
    return change_Own?.kind === "REPLACE" ? change_Own.within.find((changes_Within) => changes_Within.source === id_Top.source)?.changes[id_Top.index] : undefined
  }
  const edits = changes.map((change) => {
    const from = indexOf__Position({
      text_Model: given.text,
      position: change.range.from
    })
    const to = from + Array.from(change.before).length
    if (from === to) {
      const segment_Own = segments.find((segment) => isOwn(segment) && segment.from <= from && from <= segment.to)
      const own = segment_Own === undefined ? undefined : ownOf(segment_Own)
      return segment_Own === undefined || own === undefined
        ? null
        : {
          index: own.index,
          from: startOf(segment_Own, own.index) + from - segment_Own.from,
          to: startOf(segment_Own, own.index) + from - segment_Own.from,
          after: change.after,
          reading: change.unit.reading
        }
    }
    const touched = segments.filter((segment) => segment.from < to && from < segment.to)
    const owns = [...new Set(touched.map((segment) => ownOf(segment)?.index ?? -1))]
    const [index] = owns
    if (index === undefined || index < 0 || owns.length > 1) return null
    const tops = touched.flatMap((segment) => isOwn(segment) ? [] : [topOf(segment)])
    if (tops.some((id_Top) => {
      if (id_Top === undefined) return true
      const region = regionOf(id_Top)
      return region.from < from || to < region.to
    })) return null
    const positionOf = (at: number, isStart: boolean) => {
      const segment_Own = segments.find((segment) => isOwn(segment) && ownOf(segment)?.index === index && (isStart ? segment.from <= at && at < segment.to : segment.from < at && at <= segment.to))
      if (segment_Own !== undefined) return startOf(segment_Own, index) + at - segment_Own.from
      const id_Top = tops.find((id_Each) => id_Each !== undefined && (isStart ? regionOf(id_Each).from === at : regionOf(id_Each).to === at))
      const descendant = id_Top === undefined ? undefined : descendantOf(id_Top, index)
      return descendant === undefined
        ? null
        : indexOf__Position({
          text_Model: changeOf__Index(changes_Source, index),
          position: isStart ? descendant.range.from : descendant.range.to
        })
    }
    const from_Own = positionOf(from, true)
    const to_Own = positionOf(to, false)
    return from_Own === null || to_Own === null || to_Own < from_Own
      ? null
      : {
        index,
        from: from_Own,
        to: to_Own,
        after: change.after,
        reading: change.unit.reading
      }
  })
  if (edits.length === 0 || edits.some((edit) => edit === null)) return null
  const changes_Revised = changes_Source.map((change_Source, index): _Change_ => {
    const edits_Here = edits.flatMap((edit) => edit !== null && edit.index === index ? [edit] : [])
    if (change_Source.kind !== "REPLACE") return change_Source
    const [
      edit_Only,
      ...edits_Rest
    ] = edits_Here
    const codePoints = Array.from(flatOf__Text(change_Source.next))
    const text_Replaced = flatOf__Text(textIn__Range({
      text_Model: given.text_Document,
      range: change_Source.range
    }))
    let kept = change_Source.kept
    for (const edit of edits_Here.toSorted((edit_One, edit_Other) => edit_Other.from - edit_One.from)) {
      kept = keptAfter__Edit({
        kept,
        text_Replaced,
        text_Next: codePoints.join(""),
        from: edit.from,
        to: edit.to,
        length: Array.from(edit.after).length
      })
      codePoints.splice(
        edit.from,
        edit.to - edit.from,
        ...Array.from(edit.after)
      )
    }
    return {
      ...change_Source,
      reading: edit_Only !== undefined && edits_Rest.length === 0 ? edit_Only.reading : change_Source.reading,
      within: [],
      next: {
        lines: parseTexts_Line(codePoints.join("")),
        marks: []
      },
      kept,
      boxed: BOXED_UNREAD
    }
  })
  return changes_Revised.some((change) => change.kind === "REPLACE" && flatOf__Text(change.next) === flatOf__Text(textIn__Range({
    text_Model: given.text_Document,
    range: change.range
  })))
    ? null
    : {
      changes: changes_Revised,
      edits: changes_Revised.map((_change, index): _Edits_Landed_ => ({
        kind: "OF",
        index,
        steps: edits.flatMap((edit) => edit !== null && edit.index === index
          ? [
            {
              from: edit.from,
              to: edit.to,
              text: edit.after
            }
          ]
          : [])
      }))
    }
}

interface _Revised_Words_ {
  changes: Array<_Change_>
  edits: Array<_Edits_Landed_>
}

function changeOf__Index(
  changes: Array<_Change_>,
  index: number
): _Text_Model_ {
  const change = changes[index]
  return change?.kind === "REPLACE"
    ? change.next
    : {
      lines: parseTexts_Line(""),
      marks: []
    }
}

interface _Api___placedOf__Changes_ {
  task: _Task_Tasks_
  job_Shell: _Job_Shell_
  given: _Given_Job_
  changes: Array<_Change_Copy_>
  moves: Array<_Move_Copy_>
  idOf: (number: number) => string
}

interface _Placed_Changes_ {
  issues: Array<string>
  changes: Array<_Change_>
  edits: Array<_Edits_Landed_>
}

function placedOf__Changes({
  task,
  job_Shell,
  given,
  changes,
  moves,
  idOf
}: _Api___placedOf__Changes_): _Placed_Changes_ {
  const segments = segmentsOf__Given({
    given
  })
  const spanOf = (change: _Change_Copy_) => spanOf__Change({
    task,
    job_Shell,
    given,
    segments,
    change
  })
  const positionOf = (index: number) => positionOf__Index({
    text_Model: given.text_Document,
    index
  })
  const numbers_Moved = moves.flatMap((move) => [
    move.change_From.number,
    move.change_To.number
  ])
  const replaces = [
    ...changes.filter((change) => !numbers_Moved.includes(change.number)),
    ...moves.flatMap((move) => move.changes_Edge)
  ].map((change) => ({
    change,
    span: spanOf(change)
  }))
  const moveds = moves.map((move) => ({
    span_Range: spanOf({
      ...move.change_From,
      range: move.range
    }),
    span_At: spanOf({
      ...move.change_To,
      range: {
        from: move.at,
        to: move.at
      }
    })
  }))
  const placed: Omit<_Placed_Changes_, "edits"> = {
    issues: [
      ...replaces.flatMap((replace) => replace.span.kind === "REFUSED" ? [replace.span.issue] : []),
      ...moveds.flatMap((moved) => [
        moved.span_Range,
        moved.span_At
      ].flatMap((span) => span.kind === "REFUSED" ? [span.issue] : []))
    ],
    changes: [
      ...replaces.flatMap((replace): Array<_Change_> => replace.span.kind === "PLACED"
        ? [
          {
            kind: "REPLACE",
            range: {
              from: positionOf(replace.span.from),
              to: positionOf(replace.span.to)
            },
            reading: replace.change.unit.reading,
            within: withinOf__Steps({
              steps: replace.change.steps,
              idOf
            }),
            next: {
              lines: parseTexts_Line(replace.change.after),
              marks: []
            },
            kept: keptOf__Copy({
              given,
              segments,
              change: replace.change,
              from_Span: replace.span.from
            }),
            boxed: boxedOf__Placed({
              given,
              change: replace.change,
              from: replace.span.from,
              to: replace.span.to
            })
          }
        ]
        : []),
      ...moveds.flatMap((moved): Array<_Change_> => moved.span_Range.kind === "PLACED" && moved.span_At.kind === "PLACED"
        ? [
          {
            kind: "MOVE",
            range: {
              from: positionOf(moved.span_Range.from),
              to: positionOf(moved.span_Range.to)
            },
            at: positionOf(moved.span_At.from)
          }
        ]
        : [])
    ].toSorted((
      change,
      change_Other
    ) => change.range.from.line - change_Other.range.from.line || change.range.from.offset - change_Other.range.from.offset || change.range.to.line - change_Other.range.to.line || change.range.to.offset - change_Other.range.to.offset)
  }
  return {
    ...placed,
    edits: placed.changes.map(() => EDITS_NONE)
  }
}

interface _Api___boxedOf__Placed_ {
  given: _Given_Job_
  change: _Change_Copy_
  from: number
  to: number
}

// a change landed with the boxes its copy's reading gave it, where the text
// it replaces in the file is the text they were made for; unread where
// it's landed on other text, to be read as it stands
function boxedOf__Placed({
  given,
  change,
  from,
  to
}: _Api___boxedOf__Placed_): _Boxed_Change_ {
  const replaced = Array.from(flatOf__Text(given.text_Document)).slice(from, to).join("")
  return replaced === change.before ? change.boxed : BOXED_UNREAD
}

interface _Api___keptOf__Copy_ {
  given: _Given_Job_
  segments: Array<_Segment_Given_>
  change: _Change_Copy_
  from_Span: number
}

function keptOf__Copy({
  given,
  segments,
  change,
  from_Span
}: _Api___keptOf__Copy_): _Kept_Change_ {
  const from = indexOf__Position({
    text_Model: given.text,
    position: change.range.from
  })
  const kept_Copy = keptOf__Texts({
    text_Replaced: change.before,
    text_Next: change.after
  })
  return {
    kind: "RECORDED",
    stretches: (kept_Copy.kind === "RECORDED" ? kept_Copy.stretches : []).flatMap((stretch) => {
      const from_Given = from + stretch.from
      const to_Given = from + stretch.to
      return segments.flatMap((segment) => {
        const piece = segment.piece
        const from_Overlap = Math.max(
          from_Given,
          segment.from
        )
        const to_Overlap = Math.min(
          to_Given,
          segment.to
        )
        if (piece.kind !== "DOCUMENT" || to_Overlap <= from_Overlap) return []
        const from_Document = indexOf__Position({
          text_Model: given.text_Document,
          position: piece.range.from
        }) + from_Overlap - segment.from
        return [
          {
            from: from_Document - from_Span,
            to: from_Document + to_Overlap - from_Overlap - from_Span,
            at: stretch.at + from_Overlap - from_Given
          }
        ]
      })
    })
  }
}

interface _Api___withinOf__Steps_ {
  steps: Array<_Change_Copy_>
  idOf: (number: number) => string
}

function withinOf__Steps({
  steps,
  idOf
}: _Api___withinOf__Steps_): Array<_Changes_Source_> {
  const [
    step_First,
    ...steps_Rest
  ] = steps
  return step_First === undefined
    ? []
    : [
      {
        source: idOf(step_First.number),
        changes: [
          {
            kind: "REPLACE",
            range: step_First.range,
            reading: step_First.unit.reading,
            within: withinOf__Steps({
              steps: steps_Rest,
              idOf
            }),
            next: {
              lines: parseTexts_Line(step_First.after),
              marks: []
            },
            boxed: BOXED_UNREAD,
            kept: keptOf__Texts({
              text_Replaced: step_First.before,
              text_Next: step_First.after
            })
          }
        ]
      }
    ]
}

interface _Api___keptOf__Revised_ {
  given: _Given_Job_
  segments: Array<_Segment_Given_>
  source: string
  ons_Placed: Array<_Id_Text_>
  spans_Stepped: Array<_Span_Given_>
}

interface _Span_Given_ {
  from: number
  to: number
}

function keptOf__Revised({
  given,
  segments,
  source,
  ons_Placed,
  spans_Stepped
}: _Api___keptOf__Revised_): Array<_Change_Landed_> {
  const keyOf = (id_Text: _Id_Text_) => JSON.stringify(id_Text)
  return placesOf__Source({
    proposed: given.proposed,
    source,
    on: {
      kind: "DOCUMENT"
    }
  }).flatMap((place) => {
    if (ons_Placed.some((on) => keyOf(on) === keyOf(place.on))) return []
    const span = spanOf__Place({
      given,
      segments,
      place
    })
    return span !== undefined && spans_Stepped.some((span_Stepped) => span_Stepped.from <= span.from && span.to <= span_Stepped.to)
      ? []
      : [
        {
          on: place.on,
          change: place.change.kind === "REPLACE"
            ? {
              ...place.change,
              within: []
            }
            : place.change,
          edits: {
            kind: "OF" as const,
            index: place.index,
            steps: []
          }
        }
      ]
  })
}

interface _Api___placesOf__Source_ {
  proposed: Array<_Changes_Source_>
  source: string
  on: _Id_Text_
}

interface _Place_Source_ {
  on: _Id_Text_
  source: string
  index: number
  change: _Change_
}

function placesOf__Source({
  proposed,
  source,
  on
}: _Api___placesOf__Source_): Array<_Place_Source_> {
  return proposed.flatMap((changes_Source) => changes_Source.changes.flatMap((change, index) => [
    ...changes_Source.source === source
      ? [
        {
          on,
          source,
          index,
          change
        }
      ]
      : [],
    ...change.kind === "REPLACE"
      ? placesOf__Source({
        proposed: change.within,
        source,
        on: {
          kind: "CHANGE",
          source: changes_Source.source,
          index,
          on
        }
      })
      : []
  ]))
}

interface _Api___spanOf__Place_ {
  given: _Given_Job_
  segments: Array<_Segment_Given_>
  place: _Place_Source_
}

function spanOf__Place({
  given,
  segments,
  place
}: _Api___spanOf__Place_): _Span_Given_ | undefined {
  const keyOf = (id_Text: _Id_Text_) => JSON.stringify(id_Text)
  const id_Place = keyOf({
    kind: "CHANGE",
    source: place.source,
    index: place.index,
    on: place.on
  })
  const isUnder = (id_Text: _Id_Text_): boolean => id_Text.kind === "CHANGE" && (keyOf(id_Text) === id_Place || isUnder(id_Text.on))
  const segments_Under = segments.filter((segment) => isUnder(segment.id_Text))
  const [
    segment_First
  ] = segments_Under
  if (segment_First !== undefined) {
    return {
      from: segment_First.from,
      to: segments_Under.reduce(
        (to, segment) => Math.max(
          to,
          segment.to
        ),
        segment_First.to
      )
    }
  }
  const text_On = textAt__Id({
    proposed: given.proposed,
    on: place.on,
    text_Document: given.text_Document
  })
  if (text_On === undefined) return undefined
  const at = indexOf__Position({
    text_Model: text_On,
    position: place.change.range.from
  })
  const segment_At = segments.find((segment) => keyOf(segment.id_Text) === keyOf(place.on) && indexOf__Position({
    text_Model: text_On,
    position: segment.piece.range.from
  }) <= at && at <= indexOf__Position({
    text_Model: text_On,
    position: segment.piece.range.to
  }))
  if (segment_At === undefined) return undefined
  const index = segment_At.from + at - indexOf__Position({
    text_Model: text_On,
    position: segment_At.piece.range.from
  })
  return {
    from: index,
    to: index
  }
}

interface _Api___slidOf__Change_Copy_ {
  given: _Given_Job_
  segments: Array<_Segment_Given_>
  change: _Change_Copy_
  sources_Transparent: Array<string>
}

function slidOf__Change_Copy({
  given,
  segments,
  change,
  sources_Transparent
}: _Api___slidOf__Change_Copy_): _Change_Copy_ {
  if (change.before === "" && change.after !== "" && change.steps.length === 0 && sources_Transparent.length > 0) {
    return slidOf__Insertion({
      given,
      segments,
      change,
      sources_Transparent
    })
  }
  if (change.after !== "" || change.before === "" || change.steps.length > 0) return change
  const codePoints = Array.from(flatOf__Text(given.text))
  const from = indexOf__Position({
    text_Model: given.text,
    position: change.range.from
  })
  const to = from + Array.from(change.before).length
  const countOf = (from_Each: number) => new Set(segments.filter((segment) => segment.from < from_Each + to - from && from_Each < segment.to).map((segment) => JSON.stringify(segment.id_Text))).size
  const froms = [
    from
  ]
  for (let from_Left = from; from_Left > 0 && codePoints[from_Left - 1] === codePoints[from_Left - 1 + to - from]; from_Left = from_Left - 1) froms.push(from_Left - 1)
  for (let from_Right = from; from_Right + to - from < codePoints.length && codePoints[from_Right] === codePoints[from_Right + to - from]; from_Right = from_Right + 1) froms.push(from_Right + 1)
  const [
    from_Best
  ] = froms.toSorted((from_One, from_Other) => countOf(from_One) - countOf(from_Other) || Math.abs(from_One - from) - Math.abs(from_Other - from))
  return from_Best === undefined || from_Best === from
    ? change
    : {
      ...change,
      range: {
        from: positionOf__Index({
          text_Model: given.text,
          index: from_Best
        }),
        to: positionOf__Index({
          text_Model: given.text,
          index: from_Best + to - from
        })
      },
      before: codePoints.slice(
        from_Best,
        from_Best + to - from
      ).join("")
    }
}

interface _Api___issuesOf__Descendants_ {
  task: _Task_Tasks_
  given: _Given_Job_
  segments: Array<_Segment_Given_>
  changes: Array<_Change_Copy_>
  source: string
}

function issuesOf__Descendants({
  task,
  given,
  segments,
  changes,
  source
}: _Api___issuesOf__Descendants_): Array<string> {
  const keyOf = (id_Text: _Id_Text_) => JSON.stringify(id_Text)
  const chainOf = (id_Text: _Id_Text_): Array<_CHANGE_Id_Text_> => id_Text.kind === "DOCUMENT"
    ? []
    : [
      id_Text,
      ...chainOf(id_Text.on)
    ]
  const topOf = (segment: _Segment_Given_) => {
    const chain = chainOf(segment.id_Text)
    const id_Revised = chain.find((id_Text) => id_Text.source === source)
    return id_Revised === undefined ? undefined : chain.find((id_Text) => keyOf(id_Text.on) === keyOf(id_Revised))
  }
  return changes.flatMap((change) => {
    const from = indexOf__Position({
      text_Model: given.text,
      position: change.range.from
    })
    const to = from + Array.from(change.before).length
    const tops = segments.flatMap((segment) => {
      const id_Top = topOf(segment)
      const isMet = from === to ? segment.from < from && from < segment.to : segment.from < to && from < segment.to
      return id_Top === undefined || !isMet ? [] : [id_Top]
    })
    const regionOf = (id_Top: _CHANGE_Id_Text_) => {
      const under = segments.filter((segment) => chainOf(segment.id_Text).some((id_Text) => keyOf(id_Text) === keyOf(id_Top)))
      return {
        from: Math.min(...under.map((segment) => segment.from)),
        to: Math.max(...under.map((segment) => segment.to))
      }
    }
    const id_Part = tops.find((id_Top) => {
      const region = regionOf(id_Top)
      return from === to || region.from < from || to < region.to
    })
    const id_Edge = tops.find((id_Top) => {
      const region = regionOf(id_Top)
      const change_Top = changeAt__Id({
        proposed: given.proposed,
        id_Text: id_Top
      })
      return change_Top !== undefined && change_Top.range.from.line === change_Top.range.to.line && change_Top.range.from.offset === change_Top.range.to.offset && (region.from === from || region.to === to)
    })
    if (id_Part === undefined && id_Edge !== undefined) {
      return [
        `change ${change.number} takes in what ${nameOf__Source({
          task,
          source: id_Edge.source
        })} put in at its edge, where ${nameOf__Source({
          task,
          source
        })}'s words can't say it's inside the change: take in a word beyond it too, or leave it out`
      ]
    }
    return id_Part === undefined
      ? []
      : [
        `change ${change.number} is in part of what ${nameOf__Source({
          task,
          source: id_Part.source
        })} states on ${nameOf__Source({
          task,
          source
        })}'s words: a revision takes it in whole or leaves it; to change part of it, hand back a new proposal`
      ]
  })
}

interface _Api___slidOf__Insertion_ {
  given: _Given_Job_
  segments: Array<_Segment_Given_>
  change: _Change_Copy_
  sources_Transparent: Array<string>
}

function slidOf__Insertion({
  given,
  segments,
  change,
  sources_Transparent
}: _Api___slidOf__Insertion_): _Change_Copy_ {
  const codePoints = Array.from(flatOf__Text(given.text))
  const at = indexOf__Position({
    text_Model: given.text,
    position: change.range.from
  })
  const isRevised = (id_Text: _Id_Text_): boolean => id_Text.kind === "CHANGE" && (sources_Transparent.includes(id_Text.source) || isRevised(id_Text.on))
  const isAt__Revised = (at_Each: number) => segments.some((segment) => segment.from <= at_Each && at_Each <= segment.to && isRevised(segment.id_Text))
  const candidates = [
    {
      at,
      after: Array.from(change.after)
    }
  ]
  for (let candidate = candidates[0]; candidate !== undefined && candidate.at > 0 && codePoints[candidate.at - 1] === candidate.after.at(-1);) {
    candidate = {
      at: candidate.at - 1,
      after: [
        candidate.after.at(-1) ?? "",
        ...candidate.after.slice(
          0,
          -1
        )
      ]
    }
    candidates.push(candidate)
  }
  for (let candidate = candidates[0]; candidate !== undefined && candidate.at < codePoints.length && codePoints[candidate.at] === candidate.after[0];) {
    candidate = {
      at: candidate.at + 1,
      after: [
        ...candidate.after.slice(1),
        candidate.after[0] ?? ""
      ]
    }
    candidates.push(candidate)
  }
  if (isAt__Revised(at)) return change
  const [
    candidate_Best
  ] = candidates.filter((candidate) => isAt__Revised(candidate.at)).toSorted((one, other) => Math.abs(one.at - at) - Math.abs(other.at - at))
  if (candidate_Best === undefined) return change
  const position = positionOf__Index({
    text_Model: given.text,
    index: candidate_Best.at
  })
  return {
    ...change,
    range: {
      from: position,
      to: position
    },
    after: candidate_Best.after.join(""),
    boxed: BOXED_UNREAD
  }
}

interface _Api___groupsOf__Texts_ {
  given: _Given_Job_
  segments: Array<_Segment_Given_>
  changes: Array<_Change_Copy_>
  sources_Transparent: Array<string>
}

interface _Group_Text_ {
  on: _Id_Text_
  changes: Array<_Change_Copy_>
}

function groupsOf__Texts({
  given,
  segments,
  changes,
  sources_Transparent
}: _Api___groupsOf__Texts_): Array<_Group_Text_> {
  const groups: Array<_Group_Text_> = []
  for (const change of changes) {
    const on = textOf__Change_Copy({
      given,
      segments,
      change,
      sources_Transparent
    })
    const group = groups.find((group_Each) => JSON.stringify(group_Each.on) === JSON.stringify(on))
    if (group === undefined) {
      groups.push({
        on,
        changes: [
          change
        ]
      })
      continue
    }
    group.changes.push(change)
  }
  return groups
}

interface _Api___textOf__Change_Copy_ {
  given: _Given_Job_
  segments: Array<_Segment_Given_>
  change: _Change_Copy_
  sources_Transparent: Array<string>
}

function textOf__Change_Copy({
  given,
  segments,
  change,
  sources_Transparent
}: _Api___textOf__Change_Copy_): _Id_Text_ {
  const from = indexOf__Position({
    text_Model: given.text,
    position: change.range.from
  })
  const to = indexOf__Position({
    text_Model: given.text,
    position: change.range.to
  })
  const pathOf = (id_Text: _Id_Text_): Array<_Id_Text_> => id_Text.kind === "DOCUMENT"
    ? [
      id_Text
    ]
    : sources_Transparent.includes(id_Text.source)
      ? pathOf(id_Text.on)
      : [
        ...pathOf(id_Text.on),
        id_Text
      ]
  const isRevised = (id_Text: _Id_Text_): boolean => id_Text.kind === "CHANGE" && (sources_Transparent.includes(id_Text.source) || isRevised(id_Text.on))
  const segments_Point = segments.filter((segment) => segment.from <= from && from <= segment.to)
  const segments_Revised = segments_Point.filter((segment) => isRevised(segment.id_Text))
  const paths = from === to
    ? (segments_Revised.length > 0 ? segments_Revised : segments_Point).map((segment) => pathOf(segment.id_Text)).toSorted((path, path_Other) => path.length - path_Other.length).slice(
      0,
      1
    )
    : segments.filter((segment) => segment.from < to && from < segment.to).map((segment) => pathOf(segment.id_Text))
  const [
    path_First,
    ...paths_Rest
  ] = paths
  if (path_First === undefined) {
    return {
      kind: "DOCUMENT"
    }
  }
  let depth = path_First.length
  for (const path_Other of paths_Rest) {
    let depth_Shared = 0
    while (depth_Shared < Math.min(depth, path_Other.length) && JSON.stringify(path_First[depth_Shared]) === JSON.stringify(path_Other[depth_Shared])) depth_Shared = depth_Shared + 1
    depth = depth_Shared
  }
  const on = path_First[Math.max(
    0,
    depth - 1
  )] ?? {
    kind: "DOCUMENT"
  }
  const chainOf = (id_Text: _Id_Text_): Array<_CHANGE_Id_Text_> => id_Text.kind === "DOCUMENT"
    ? []
    : [
      id_Text,
      ...chainOf(id_Text.on)
    ]
  const id_Revised = chainOf(on).find((id_Text) => sources_Transparent.includes(id_Text.source))
  const id_Top = id_Revised === undefined ? undefined : chainOf(on).find((id_Text) => JSON.stringify(id_Text.on) === JSON.stringify(id_Revised))
  if (id_Revised === undefined || id_Top === undefined || from === to) return on
  const under = segments.filter((segment) => chainOf(segment.id_Text).some((id_Text) => JSON.stringify(id_Text) === JSON.stringify(id_Top)))
  return from <= Math.min(...under.map((segment) => segment.from)) && Math.max(...under.map((segment) => segment.to)) <= to
    ? pathOf(id_Revised).at(-1) ?? {
      kind: "DOCUMENT"
    }
    : on
}

interface _Api___givenAt__Text_ {
  given: _Given_Job_
  segments: Array<_Segment_Given_>
  on: _Id_Text_
}

interface _Given_Text_ {
  given: _Given_Job_
  from: number
}

function givenAt__Text({
  given,
  segments,
  on
}: _Api___givenAt__Text_): _Given_Text_ | undefined {
  if (on.kind === "DOCUMENT") {
    return {
      given,
      from: 0
    }
  }
  const isUnder = (id_Text: _Id_Text_): boolean => id_Text.kind === "CHANGE" && (JSON.stringify(id_Text) === JSON.stringify(on) || isUnder(id_Text.on))
  const segments_Region = segments.filter((segment) => isUnder(segment.id_Text))
  const [
    segment_First
  ] = segments_Region
  const text_On = textAt__Id({
    proposed: given.proposed,
    on,
    text_Document: given.text_Document
  })
  const proposed_On = proposedAt__Text({
    proposed: given.proposed,
    on
  })
  if (segment_First === undefined || text_On === undefined || proposed_On === undefined) return undefined
  return {
    given: {
      ...given,
      text_Document: text_On,
      proposed: proposed_On,
      text: textWith__Sources({
        model_TextEditor: {
          document: text_On,
          proposed: proposed_On
        },
        sources: given.sources
      }),
      frames: []
    },
    from: segment_First.from
  }
}

interface _Api___shiftedOf__Change_Copy_ {
  change: _Change_Copy_
  given: _Given_Job_
  given_Text: _Given_Job_
  from_Region: number
}

function shiftedOf__Change_Copy({
  change,
  given,
  given_Text,
  from_Region
}: _Api___shiftedOf__Change_Copy_): _Change_Copy_ {
  if (from_Region === 0 && given_Text === given) return change
  const shifted = (position: _Position_Text_) => positionOf__Index({
    text_Model: given_Text.text,
    index: indexOf__Position({
      text_Model: given.text,
      position
    }) - from_Region
  })
  return {
    ...change,
    range: {
      from: shifted(change.range.from),
      to: shifted(change.range.to)
    }
  }
}

interface _Api___spanOf__Change_ {
  task: _Task_Tasks_
  job_Shell: _Job_Shell_
  given: _Given_Job_
  segments: Array<_Segment_Given_>
  change: _Change_Copy_
}

type _Span_Change_ = _PLACED_Span_Change_ | _REFUSED_Span_Change_

interface __BASE_Span_Change_<Kind extends string> {
  kind: Kind
}

interface _PLACED_Span_Change_ extends __BASE_Span_Change_<"PLACED"> {
  from: number
  to: number
}

interface _REFUSED_Span_Change_ extends __BASE_Span_Change_<"REFUSED"> {
  issue: string
}

function spanOf__Change({
  task,
  job_Shell,
  given,
  segments,
  change
}: _Api___spanOf__Change_): _Span_Change_ {
  const from = indexOf__Position({
    text_Model: given.text,
    position: change.range.from
  })
  const to = indexOf__Position({
    text_Model: given.text,
    position: change.range.to
  })
  const indexIn__Document = (position: _Position_Text_) => indexOf__Position({
    text_Model: given.text_Document,
    position
  })
  const refusedIn = (source: string): _Span_Change_ => ({
    kind: "REFUSED",
    issue: job_Shell.sources.includes(source)
      ? `change ${change.number} is in the text of ${nameOf__Source({ task, source })}, which this job revises: group it with its revision`
      : `change ${change.number} is in part of the text ${nameOf__Source({ task, source })} put in: a change can go around another's text, taking it all in, or stay apart from it, but not change part of it`
  })
  if (from === to) {
    const segment = segments.find((each) => each.piece.kind === "DOCUMENT" && each.from <= from && from <= each.to)
    const index = segment === undefined ? undefined : indexIn__Document(segment.piece.range.from) + from - segment.from
    const piece_Inside = segments.find((each) => each.piece.kind === "CHANGE" && each.from < from && from < each.to)?.piece
    return index !== undefined
      ? {
        kind: "PLACED",
        from: index,
        to: index
      }
      : refusedIn(piece_Inside?.kind === "CHANGE" ? piece_Inside.source : "")
  }
  const touched = segments.filter((each) => each.from < to && from < each.to)
  const piece_Revised = touched.find((each) => each.piece.kind === "CHANGE" && job_Shell.sources.includes(each.piece.source))?.piece
  if (piece_Revised?.kind === "CHANGE") return refusedIn(piece_Revised.source)
  const piece_Partial = touched.find((each) => {
    const piece = each.piece
    return piece.kind === "CHANGE" && segments.some((other) => other.piece.kind === "CHANGE" && other.piece.source === piece.source && other.piece.index === piece.index && (other.from < from || other.to > to))
  })?.piece
  if (piece_Partial?.kind === "CHANGE") return refusedIn(piece_Partial.source)
  const intervals = touched.map((each) => {
    const piece = each.piece
    if (piece.kind === "DOCUMENT") {
      const index = indexIn__Document(piece.range.from) - each.from
      return [
        index + Math.max(from, each.from),
        index + Math.min(to, each.to),
        ""
      ] as const
    }
    const change_Covered = given.proposed.find((changes_Source) => changes_Source.source === piece.source)?.changes[piece.index]
    return change_Covered === undefined
      ? [
        -1,
        -1,
        piece.source
      ] as const
      : [
        indexIn__Document(change_Covered.range.from),
        indexIn__Document(change_Covered.range.to),
        piece.source
      ] as const
  }).toSorted((interval, interval_Other) => interval[0] - interval_Other[0])
  const [
    interval_First,
    ...intervals_Rest
  ] = intervals
  if (interval_First === undefined || interval_First[0] < 0) {
    return {
      kind: "REFUSED",
      issue: `change ${change.number} can't be placed on the file`
    }
  }
  let span_To = interval_First[1]
  for (const interval of intervals_Rest) {
    if (interval[0] > span_To) {
      return {
        kind: "REFUSED",
        issue: `change ${change.number} reaches across the edge of a move, taking in text from two places: change what's moved and what's around it apart`
      }
    }
    span_To = Math.max(span_To, interval[1])
  }
  const interval_Edge = intervals.find((interval) => interval[2] !== "" && interval[0] === interval[1] && (interval[0] === interval_First[0] || interval[0] === span_To) && interval_First[0] < span_To)
  if (interval_Edge !== undefined) {
    return {
      kind: "REFUSED",
      issue: `change ${change.number} takes in what ${nameOf__Source({
        task,
        source: interval_Edge[2]
      })} put in at its edge, where the file can't say it's inside the change: take in a word of the file's beyond it too, or leave it out`
    }
  }
  return {
    kind: "PLACED",
    from: interval_First[0],
    to: span_To
  }
}

interface _Api___segmentsOf__Given_ {
  given: _Given_Job_
}

interface _Segment_Given_ {
  piece: _Piece_Applied_
  id_Text: _Id_Text_
  from: number
  to: number
}

function segmentsOf__Given({
  given
}: _Api___segmentsOf__Given_): Array<_Segment_Given_> {
  const pieces = piecesWith__Sources({
    model_TextEditor: {
      document: given.text_Document,
      proposed: given.proposed
    },
    sources: given.sources,
    isOpen_Start: false,
    isOpen_End: false,
    range: {
      from: POSITION_START,
      to: endOf__Text({
        text_Model: given.text_Document
      })
    }
  })
  let index = 0
  return (pieces.some((piece) => piece.kind === "DOCUMENT")
    ? pieces
    : [
      PIECE_START,
      ...pieces
    ]).map((piece) => {
    const from = index
    index += Array.from(piece.text).length
    return {
      piece: piece.kind === "CHANGE" && piece.on.kind === "CHANGE"
        ? {
          ...piece,
          ...rootOf__Id_Text(piece.on)
        }
        : piece,
      id_Text: piece.kind === "CHANGE"
        ? {
          kind: "CHANGE",
          source: piece.source,
          index: piece.index,
          on: piece.on
        }
        : {
          kind: "DOCUMENT"
        },
      from,
      to: index
    }
  })
}

const PIECE_START: _Piece_Applied_ = {
  kind: "DOCUMENT",
  text: "",
  range: {
    from: POSITION_START,
    to: POSITION_START
  },
  marks: [],
  move: null
}

interface _Api___nameOf__Source_ {
  task: _Task_Tasks_
  source: string
}

function nameOf__Source({
  task,
  source
}: _Api___nameOf__Source_): string {
  const proposal = task.proposals.find((each) => each.id === source)
  return proposal === undefined ? "your edits" : `${proposal.id}, "${proposal.title}"`
}

interface _Api___appliedOf__Changes_Copy_ {
  text_Model: _Text_Model_
  changes: Array<_Change_Copy_>
}

function appliedOf__Changes_Copy({
  text_Model,
  changes
}: _Api___appliedOf__Changes_Copy_): _Text_Model_ {
  const codePoints = Array.from(flatOf__Text(text_Model))
  for (const change of changes.toSorted((
    change,
    change_Other
  ) => indexOf__Position({
    text_Model,
    position: change_Other.range.from
  }) - indexOf__Position({
    text_Model,
    position: change.range.from
  }) || change_Other.unit.after.first - change.unit.after.first)) {
    codePoints.splice(
      indexOf__Position({
        text_Model,
        position: change.range.from
      }),
      Array.from(change.before).length,
      ...Array.from(change.after)
    )
  }
  return {
    lines: parseTexts_Line(codePoints.join("")),
    marks: []
  }
}

interface _Api___landingOf__Base_ {
  task: _Task_Tasks_
  job_Shell: _Job_Shell_
}

function landingOf__Base({
  task,
  job_Shell
}: _Api___landingOf__Base_): _Landing_Handed_ {
  return {
    proposals: job_Shell.sources.flatMap((source) => {
      const proposal = task.proposals.find((each) => each.id === source)
      const changes = landedOf__Source({
        proposed: job_Shell.proposed,
        source,
        on: {
          kind: "DOCUMENT"
        }
      })
      return proposal === undefined || changes.length === 0
        ? []
        : [
          {
            id: source,
            path: job_Shell.path,
            effect: proposal.effect,
            title: proposal.title,
            rationale: proposal.rationale,
            version: job_Shell.version,
            changes,
            ids_Request: job_Shell.requests.flatMap((request) => request.aim.kind === "PROPOSAL" && request.aim.id_Proposal === source ? [request.id] : [])
          }
        ]
    }),
    nothings: [],
    notes: [],
    frames: []
  }
}

const LANDING_NONE: _Landing_Handed_ = {
  proposals: [],
  nothings: [],
  notes: [],
  frames: []
}
