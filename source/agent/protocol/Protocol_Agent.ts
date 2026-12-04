import {
  changesOf__Copy,
  previewOf__Landing,
  movedOf__Changes,
  holdsOf__Changes,
  movesOf__Holds,
  type _Hold_Change_,
  framesOf__Copy,
  givensOf__Copy,
  stampOf__Changes,
  landingOf__Grouping,
  type _Job_Shell_,
  type _State_Job_,
  type _Command_Shell_,
  type _File_Copy_,
  type _Unplaceable_Copy_,
  type _Problem_Copy_,
  issueOf__Problem,
  type _Structures_Copy_,
  readingsOf__Copy,
  type _Change_Copy_,
  type _Move_Copy_,
  type _Grouping_Job_,
  type _Move_Grouped_,
  type _Frame_Grouped_,
  type _Frame_Listed_,
  type _Proposal_Grouped_,
  type _Unit_Grouped_,
  type _Between_Grouped_,
  type _Change_Grouped_,
  readOf__Grouping,
  type _Nothing_Grouped_,
  type _Note_Grouped_,
  type _Checked_Landing_,
  type _Landing_Handed_,
  type _File_Preview_,
  type _Item_Preview_,
  type _Whose_Preview_,
  type _Change_Preview_,
  type _Lines_Preview_
} from "../../core/shell/index.ts"
import type {
  _Lines_Unit_,
  _Reading_Change_,
  _Kind_Unit_,
  _Role_Part_
} from "../../core/documents/index.ts"
import {
  pathsOf__Task,
  type _Task_Tasks_,
  type _Effect_Proposal_Tasks_,
  type __BASE_Effect_Proposal_Tasks_,
  type _On_Question_,
  questionOpenOf__Request,
  idOf__Question_Next
} from "../../core/tasks/index.ts"

export {
  type _From_Wait_,
  type __BASE_From_Wait_,
  type _ANY_From_Wait_,
  type _TASK_From_Wait_,
  isFrom__Job,
  type _Api___isFrom__Job_,
  standingOf__Job,
  type _Api___standingOf__Job_,
  type _Standing_Job_,
  MS_LAPSE__OFFER,
  type _Copy_Agent_,
  answerOf__Offer,
  type _Api___answerOf__Offer_,
  type _Answer_Agent_,
  type __BASE_Answer_Agent_,
  type _JOB_Answer_Agent_,
  type _Offered_Job_,
  type _NOTHING_YET__Answer_Agent_,
  type _CLOSED_Answer_Agent_,
  type _TAKEN_Answer_Agent_,
  type _STILL_ON__Answer_Agent_,
  type _CHANGES_Answer_Agent_,
  type _Change_Said_,
  type _VERIFIED_Answer_Agent_,
  type _STOPPED_Answer_Agent_,
  type _LAPSED_Answer_Agent_,
  type _HANDED_BACK__Answer_Agent_,
  type _REFUSED_Answer_Agent_,
  type _ASKED_Answer_Agent_,
  type _ANSWERED_Answer_Agent_,
  type _Question_Said_,
  type __BASE_Question_Said_,
  type _OPEN_Question_Said_,
  type _ANSWERED_Question_Said_,
  type _LAPSED_Question_Said_,
  type _Kind_Call_,
  type _AnswerMaps__Call_,
  ANSWERMAPS__CALL,
  type _AnswerMap__Standing_Job_,
  type _Api___answeredOf__Standing_,
  type _Answered_Call_,
  CHECKMAP__STANDING_JOB,
  CHANGESMAP__STANDING_JOB,
  VERIFYMAP__STANDING_JOB,
  DONEMAP__STANDING_JOB,
  ASKMAP__STANDING_JOB,
  issuesOf__Checked,
  type _Api___issuesOf__Checked_,
  answeredOf__Untaken,
  type _Api___answeredOf__Untaken_,
  saidOf__Change,
  type _Api___saidOf__Change_,
  type _SaidMap__Effect_,
  SAIDMAP__EFFECT,
  groupingOf__Said,
  type _Api___groupingOf__Said_,
  type _Said_Grouping_,
  movesOf__Said,
  type _Api___movesOf__Said_,
  type _Said_Moves_,
  framesOf__Said,
  type _Api___framesOf__Said_,
  type _Said_Frames_,
  type _Proposal_Said_,
  recordOf,
  type _Api___recordOf_,
  type _Record_Said_,
  nextOf__Grouping,
  type _Api___nextOf__Grouping_,
  answerOf__Refused,
  type _Api___answerOf__Refused_,
  answerOf__NothingYet,
  type _Api___answerOf__NothingYet_,
  ANSWER_CLOSED,
  commandOf__Wait,
  type _Api___commandOf__Wait_,
  commandOf__Wait__Job,
  type _Api___commandOf__Wait__Job_,
  questionsOf__Job,
  type _Api___questionsOf__Job_,
  answerOf__Stopped,
  type _Api___answerOf__Stopped_,
  answerOf__Answered,
  type _Api___answerOf__Answered_,
  answerOf__Unanswered,
  type _Api___answerOf__Unanswered_,
  SECONDS_WAIT,
  SECONDS_WAIT_MOST
}

type _From_Wait_ = _ANY_From_Wait_ | _TASK_From_Wait_

interface __BASE_From_Wait_<Kind extends string> {
  kind: Kind
}

interface _ANY_From_Wait_ extends __BASE_From_Wait_<"ANY"> {}

interface _TASK_From_Wait_ extends __BASE_From_Wait_<"TASK"> {
  id_Task: string
}

interface _Api___isFrom__Job_ {
  job_Shell: _Job_Shell_
  from: _From_Wait_
}

function isFrom__Job({
  job_Shell,
  from
}: _Api___isFrom__Job_): boolean {
  return from.kind === "ANY" || job_Shell.id_Task === from.id_Task
}

interface _Api___standingOf__Job_ {
  job_Shell: _Job_Shell_
  at: number
}

function standingOf__Job({
  job_Shell,
  at
}: _Api___standingOf__Job_): _Standing_Job_ {
  return job_Shell.state.kind === "QUEUED" && job_Shell.state.offer.kind === "OFFERED" && at - job_Shell.state.offer.at < MS_LAPSE__OFFER
    ? "OFFERED"
    : job_Shell.state.kind
}

type _Standing_Job_ = _State_Job_["kind"] | "OFFERED"

const MS_LAPSE__OFFER = 60_000

interface _Copy_Agent_ {
  path: string
  files: Array<_File_Copy_>
  unplaceables: Array<_Unplaceable_Copy_>
  problems: Array<_Problem_Copy_>
  structures: _Structures_Copy_
}

interface _Api___answerOf__Offer_ {
  id_Job: string
  brief: unknown
  paths_Problem: Array<string>
  paths_Changed: Array<string>
  count_Happened: number
  command_Agent: string
  command_Wait: string
}

function answerOf__Offer({
  id_Job,
  brief,
  paths_Problem,
  paths_Changed,
  count_Happened,
  command_Agent,
  command_Wait
}: _Api___answerOf__Offer_): _JOB_Answer_Agent_ {
  return {
    kind: "JOB",
    job: {
      id: id_Job,
      brief
    },
    next: [
      `You're offered job ${id_Job}: what it asks is under "requests" in its brief; the rest of its task is there to inform you, not for you to do.`,
      ...paths_Problem.length === 0 ? [] : [`Its task's problems come first: what applying it now would leave in ${paths_Problem.join(", ")} doesn't parse, each problem under "problems" in its brief by its file and line, and it's in your copy too. Fix them before anything else it asks, as nothing else of the task's is accepted, nor is it applied, till they're fixed.`],
      ...paths_Changed.length === 0 ? [] : [`Since its task last looked, ${paths_Changed.join(", ")} changed: what changed, and who changed it, is under "changed" in its brief, as a diff for each, so build on it rather than undo it.`],
      ...count_Happened === 0 ? [] : [`What's happened in the task since it last looked, requests asked, questions answered, proposals landed and decided, is under "happened".`],
      `First, take it: run \`${command_Agent} check ${id_Job} "starting"\` now, or it's offered to another agent in a minute.`,
      "Taking it gives you a working copy of the project, as the task has it, to change as you see fit.",
      `Between big steps, check in with \`${command_Agent} check ${id_Job} "<what you're doing>"\`: it says whether the job's been stopped.`,
      `When it's done, hand it back, as taking it tells you, then run \`${command_Wait}\` for the next job.`
    ].join(" ")
  }
}

type _Answer_Agent_ = _JOB_Answer_Agent_ | _NOTHING_YET__Answer_Agent_ | _CLOSED_Answer_Agent_ | _TAKEN_Answer_Agent_ | _STILL_ON__Answer_Agent_ | _CHANGES_Answer_Agent_ | _VERIFIED_Answer_Agent_ | _PREVIEW_Answer_Agent_ | _STOPPED_Answer_Agent_ | _LAPSED_Answer_Agent_ | _HANDED_BACK__Answer_Agent_ | _REFUSED_Answer_Agent_ | _ASKED_Answer_Agent_ | _ANSWERED_Answer_Agent_

interface __BASE_Answer_Agent_<Kind extends string> {
  kind: Kind
  next: string
}

interface _JOB_Answer_Agent_ extends __BASE_Answer_Agent_<"JOB"> {
  job: _Offered_Job_
}

interface _Offered_Job_ {
  id: string
  brief: unknown
}

interface _NOTHING_YET__Answer_Agent_ extends __BASE_Answer_Agent_<"NOTHING_YET"> {}

interface _CLOSED_Answer_Agent_ extends __BASE_Answer_Agent_<"CLOSED"> {}

interface _TAKEN_Answer_Agent_ extends __BASE_Answer_Agent_<"TAKEN"> {
  copy: string
}

interface _STILL_ON__Answer_Agent_ extends __BASE_Answer_Agent_<"STILL_ON"> {}

interface _CHANGES_Answer_Agent_ extends __BASE_Answer_Agent_<"CHANGES"> {
  stamp: string
  changes: Array<_Change_Said_>
  moves: Array<_Move_Found_>
  frames: Array<_Frame_Listed_>
  issues: Array<string>
}

interface _Change_Said_ {
  number: number
  path: string
  file: string
  move: string
  step: string
  lines: string
  copy: string
  holds: Array<string>
  before: string
  after: string
}

// a move found, as an agent says one
interface _Move_Found_ {
  from: number
  to: number
}

interface _VERIFIED_Answer_Agent_ extends __BASE_Answer_Agent_<"VERIFIED"> {
  issues: Array<string>
  reports: Array<string>
}

interface _PREVIEW_Answer_Agent_ extends __BASE_Answer_Agent_<"PREVIEW"> {
  issues: Array<string>
  files: Array<_File_Said_>
}

interface _File_Said_ {
  path: string
  frames: Array<_Frame_Said_>
}

interface _Frame_Said_ {
  lines: string
  proposals: Array<_Proposal_Said_Preview_>
}

interface _Proposal_Said_Preview_ {
  proposal: string
  whose: string
  file: string
  changes: Array<string>
}

interface _STOPPED_Answer_Agent_ extends __BASE_Answer_Agent_<"STOPPED"> {}

interface _LAPSED_Answer_Agent_ extends __BASE_Answer_Agent_<"LAPSED"> {}

interface _HANDED_BACK__Answer_Agent_ extends __BASE_Answer_Agent_<"HANDED_BACK"> {
  reports: Array<string>
}

interface _REFUSED_Answer_Agent_ extends __BASE_Answer_Agent_<"REFUSED"> {
  issues: Array<string>
}

interface _ASKED_Answer_Agent_ extends __BASE_Answer_Agent_<"ASKED"> {
  question: string
}

interface _ANSWERED_Answer_Agent_ extends __BASE_Answer_Agent_<"ANSWERED"> {
  questions: Array<_Question_Said_>
}

type _Question_Said_ = _OPEN_Question_Said_ | _ANSWERED_Question_Said_ | _LAPSED_Question_Said_

interface __BASE_Question_Said_<Kind extends string> {
  kind: Kind
  id: string
  on: string
  question: string
}

interface _OPEN_Question_Said_ extends __BASE_Question_Said_<"OPEN"> {}

interface _ANSWERED_Question_Said_ extends __BASE_Question_Said_<"ANSWERED"> {
  answer: string
}

interface _LAPSED_Question_Said_ extends __BASE_Question_Said_<"LAPSED"> {}

type _Kind_Call_ = "CHECK" | "CHANGES" | "VERIFY" | "PREVIEW" | "DONE" | "ASK"

type _AnswerMaps__Call_ = {
  [Kind in _Kind_Call_]: _AnswerMap__Standing_Job_
}

type _AnswerMap__Standing_Job_ = {
  [Kind in _Standing_Job_]: (api_Answered: _Api___answeredOf__Standing_) => _Answered_Call_
}

interface _Api___answeredOf__Standing_ {
  task: _Task_Tasks_
  job_Shell: _Job_Shell_
  note: string
  said: unknown
  copy: _Copy_Agent_
  clashesOf: (landing: _Landing_Handed_) => Array<string>
  command_Agent: string
}

interface _Answered_Call_ {
  commands_Shell: Array<_Command_Shell_>
  answer_Agent: _Answer_Agent_
}

const CHECKMAP__STANDING_JOB: _AnswerMap__Standing_Job_ = {
  QUEUED: ({
    job_Shell,
    command_Agent
  }) => ({
    commands_Shell: [],
    answer_Agent: {
      kind: "LAPSED",
      next: `Job ${job_Shell.id} wasn't taken in time, and is offered again: drop it, and run \`${command_Agent} wait\` for the next job.`
    }
  }),
  OFFERED: ({
    job_Shell,
    note,
    copy,
    command_Agent
  }) => ({
    commands_Shell: [
      {
        kind: "TAKE",
        id_Job: job_Shell.id,
        note
      }
    ],
    answer_Agent: {
      kind: "TAKEN",
      copy: copy.path,
      next: [
        `Job ${job_Shell.id}'s yours. Your working copy's at ${copy.path}: the whole project as the task has it: its files with the task's accepted changes and the edits made in it written in, and any proposal you're asked to revise in place.`,
        "It's a git worktree of the project, committed as it was given, so git diff there shows only what you've changed. Work there as you would anywhere: edit, run the tests, try things; node_modules, if the project has it, is the project's own, linked in, so don't install into it.",
        "Don't change the project itself, only the copy.",
        `Check in between big steps with \`${command_Agent} check ${job_Shell.id} "<what you're doing>"\`. When you're done, run \`${command_Agent} changes ${job_Shell.id}\` to see what you changed, numbered, and how to hand it back.`
      ].join(" ")
    }
  }),
  BEING_WORKED_ON: ({
    job_Shell,
    note,
    command_Agent
  }) => ({
    commands_Shell: [
      {
        kind: "CHECK_IN",
        id_Job: job_Shell.id,
        note
      }
    ],
    answer_Agent: {
      kind: "STILL_ON",
      next: `Job ${job_Shell.id}'s still yours: carry on, check in again between big steps, and when you're done run \`${command_Agent} changes ${job_Shell.id}\` to see what you changed and how to hand it back.`
    }
  }),
  DONE: ({
    job_Shell,
    command_Agent
  }) => ({
    commands_Shell: [],
    answer_Agent: answerOf__Refused({
      issues: [`job ${job_Shell.id}'s been handed back already`],
      command_Agent
    })
  }),
  CANCELLED: ({
    job_Shell,
    command_Agent
  }) => ({
    commands_Shell: [],
    answer_Agent: answerOf__Stopped({
      id_Job: job_Shell.id,
      command_Agent
    })
  })
}

const CHANGESMAP__STANDING_JOB: _AnswerMap__Standing_Job_ = {
  QUEUED: CHECKMAP__STANDING_JOB.QUEUED,
  OFFERED: ({
    job_Shell,
    command_Agent
  }) => answeredOf__Untaken({
    job_Shell,
    command_Agent
  }),
  BEING_WORKED_ON: ({
    task,
    job_Shell,
    said,
    copy,
    command_Agent
  }) => {
    const changes = changesOf__Copy({
      files: copy.files,
      readings: readingsOf__Copy({
        files: copy.files,
        structures: copy.structures
      })
    })
    const said_Units = unitsOf__Said({
      said
    })
    const read = readOf__Grouping({
      files: copy.files,
      changes,
      units: said_Units.units,
      proposals: []
    })
    const said_Moves = movesOf__Said({
      said
    })
    const moved = movedOf__Changes({
      files: copy.files,
      changes: read.changes,
      moves: said_Moves.moves
    })
    const holds = holdsOf__Changes({
      files: copy.files,
      changes: read.changes,
      readings: readingsOf__Copy({
        files: copy.files,
        structures: copy.structures
      })
    })
    return {
      commands_Shell: [],
      answer_Agent: {
        kind: "CHANGES",
        stamp: stampOf__Changes({
          changes
        }),
        changes: moved.changes.flatMap((change) => [
          change,
          ...change.steps
        ].map((change_Step, index, chain) => saidOf__Change({
          change: change_Step,
          moves: moved.moves,
          step: chain.length === 1
            ? ""
            : `step ${index + 1} of ${chain.length}${index === 0 ? "" : `, within change ${chain[index - 1]?.number ?? 0}`}`,
          holds: chain.length === 1 ? holds.filter((hold) => hold.number === change_Step.number) : []
        }))),
        moves: movesOf__Holds({
          files: copy.files,
          changes: read.changes,
          holds
        }).map((move) => ({
          from: move.number_From,
          to: move.number_To
        })),
        frames: framesOf__Copy({
          givens: givensOf__Copy({
            job_Shell,
            files: copy.files
          })
        }),
        issues: [
          ...copy.problems.map((problem) => issueOf__Problem(problem)),
          ...said_Units.issues,
          ...read.issues,
          ...said_Moves.issues,
          ...moved.issues
        ],
        next: changes.length === 0 && copy.unplaceables.length === 0
          ? `You've changed nothing in your copy. If nothing needs to change, write {"stamp": "<the stamp above>", "nothing": [{"request": "<request id>", "why": "..."}]}, one for each request, to a file outside your copy, and hand back with \`${command_Agent} done ${job_Shell.id} <file>\`.`
          : nextOf__Grouping({
            job_Shell,
            command_Agent
          })
      }
    }
  },
  DONE: CHECKMAP__STANDING_JOB.DONE,
  CANCELLED: CHECKMAP__STANDING_JOB.CANCELLED
}

const VERIFYMAP__STANDING_JOB: _AnswerMap__Standing_Job_ = {
  QUEUED: CHECKMAP__STANDING_JOB.QUEUED,
  OFFERED: CHANGESMAP__STANDING_JOB.OFFERED,
  BEING_WORKED_ON: ({
    task,
    job_Shell,
    said,
    copy,
    clashesOf,
    command_Agent
  }) => {
    const said_Grouping = groupingOf__Said({
      said
    })
    const checked = landingOf__Grouping({
      task,
      job_Shell,
      files: copy.files,
      unplaceables: copy.unplaceables,
      problems: copy.problems,
      structures: copy.structures,
      grouping: said_Grouping.grouping
    })
    const issues = issuesOf__Checked({
      said_Grouping,
      checked,
      clashesOf
    })
    return {
      commands_Shell: [],
      answer_Agent: {
        kind: "VERIFIED",
        issues,
        reports: checked.reports,
        next: issues.length === 0
          ? `It's good to hand back: see how it'll be drawn for review with \`${command_Agent} preview ${job_Shell.id} <the same file>\` if you like, then run \`${command_Agent} done ${job_Shell.id} <the same file>\`.`
          : `Fix each issue, in your copy or in your proposals, then verify again, or preview how they'll be drawn with \`${command_Agent} preview ${job_Shell.id} <file>\`; ask \`${command_Agent} changes ${job_Shell.id}\` again if you've changed the copy since, as its numbers and stamp move with it.`
      }
    }
  },
  DONE: CHECKMAP__STANDING_JOB.DONE,
  CANCELLED: CHECKMAP__STANDING_JOB.CANCELLED
}

const DONEMAP__STANDING_JOB: _AnswerMap__Standing_Job_ = {
  QUEUED: CHECKMAP__STANDING_JOB.QUEUED,
  OFFERED: ({
    job_Shell,
    command_Agent
  }) => answeredOf__Untaken({
    job_Shell,
    command_Agent
  }),
  BEING_WORKED_ON: ({
    task,
    job_Shell,
    note,
    said,
    copy,
    clashesOf,
    command_Agent
  }) => {
    const said_Grouping = groupingOf__Said({
      said
    })
    if (!said_Grouping.isGrouped) {
      const count_Changed = changesOf__Copy({
        files: copy.files,
        readings: readingsOf__Copy({
          files: copy.files,
          structures: copy.structures
        })
      }).length + copy.unplaceables.length
      return {
        commands_Shell: [],
        answer_Agent: {
          kind: "REFUSED",
          issues: [
            count_Changed > 0
              ? `your copy has ${count_Changed} ${count_Changed === 1 ? "change" : "changes"}, and you've given no file grouping ${count_Changed === 1 ? "it" : "them"} into proposals`
              : "you've given no file saying, for each request, what came of it"
          ],
          next: count_Changed > 0
            ? `Nothing's handed back. Run \`${command_Agent} changes ${job_Shell.id}\` to see ${count_Changed === 1 ? "it" : "them"} and how to hand ${count_Changed === 1 ? "it" : "them"} back grouped into proposals, or put ${count_Changed === 1 ? "it" : "them"} back first.`
            : `Nothing's handed back. Run \`${command_Agent} changes ${job_Shell.id}\`: it gives the stamp, and how to say why nothing needs to change, for each request.`
        }
      }
    }
    const checked = landingOf__Grouping({
      task,
      job_Shell,
      files: copy.files,
      unplaceables: copy.unplaceables,
      problems: copy.problems,
      structures: copy.structures,
      grouping: said_Grouping.grouping
    })
    const issues = issuesOf__Checked({
      said_Grouping,
      checked,
      clashesOf
    })
    return issues.length > 0
      ? {
        commands_Shell: [],
        answer_Agent: {
          kind: "REFUSED",
          issues,
          next: `Nothing's handed back. Fix each issue, check with \`${command_Agent} verify ${job_Shell.id} <file>\`, and hand back again.`
        }
      }
      : {
        commands_Shell: [
          {
            kind: "HAND_BACK",
            id_Job: job_Shell.id,
            landing: checked.landing
          }
        ],
        answer_Agent: {
          kind: "HANDED_BACK",
          reports: checked.reports,
          next: `Handed back: ${checked.landing.proposals.length} ${checked.landing.proposals.length === 1 ? "proposal" : "proposals"}, for review. Leave the copy as it is. Run \`${command_Agent} wait\` for the next job, with the same --for as before if you gave one.`
        }
      }
  },
  DONE: CHECKMAP__STANDING_JOB.DONE,
  CANCELLED: ({
    job_Shell,
    command_Agent
  }) => ({
    commands_Shell: [],
    answer_Agent: {
      kind: "STOPPED",
      next: `Job ${job_Shell.id} was stopped, so what you handed back isn't taken: drop it, and run \`${command_Agent} wait\` for the next job.`
    }
  })
}

const PREVIEWMAP__STANDING_JOB: _AnswerMap__Standing_Job_ = {
  QUEUED: CHECKMAP__STANDING_JOB.QUEUED,
  OFFERED: CHANGESMAP__STANDING_JOB.OFFERED,
  BEING_WORKED_ON: ({
    task,
    job_Shell,
    said,
    copy,
    clashesOf,
    command_Agent
  }) => {
    const said_Grouping = groupingOf__Said({
      said
    })
    const checked = landingOf__Grouping({
      task,
      job_Shell,
      files: copy.files,
      unplaceables: copy.unplaceables,
      problems: copy.problems,
      structures: copy.structures,
      grouping: said_Grouping.grouping
    })
    const issues = issuesOf__Checked({
      said_Grouping,
      checked,
      clashesOf
    })
    return {
      commands_Shell: [],
      answer_Agent: {
        kind: "PREVIEW",
        issues,
        files: previewOf__Landing({
          task,
          job_Shell,
          files: copy.files,
          landing: checked.landing
        }).map((file_Preview) => saidOf__File_Preview({
          file_Preview
        })),
        next: issues.length === 0
          ? `This is how your proposals will be drawn for review: each file's frames, the lines read together, in the lines as you were given them, each listing the proposals in it, yours and the task's, and what each change does. If it reads as you mean, run \`${command_Agent} done ${job_Shell.id} <the same file>\`; if not, change your proposals or frames and preview again.`
          : `Only the proposals with no issue are shown. Fix each issue, in your copy or in your proposals, then preview again.`
      }
    }
  },
  DONE: CHECKMAP__STANDING_JOB.DONE,
  CANCELLED: CHECKMAP__STANDING_JOB.CANCELLED
}

interface _Api___saidOf__File_Preview_ {
  file_Preview: _File_Preview_
}

function saidOf__File_Preview({
  file_Preview
}: _Api___saidOf__File_Preview_): _File_Said_ {
  return {
    path: file_Preview.path,
    frames: file_Preview.frames.map((frame_Preview) => ({
      lines: saidOf__Lines(frame_Preview.lines),
      proposals: frame_Preview.items.map((item_Preview) => saidOf__Item_Preview({
        item_Preview
      }))
    }))
  }
}

function saidOf__Lines(
  lines: _Lines_Preview_
): string {
  return lines.last < lines.first
    ? `before line ${lines.first}`
    : lines.first === lines.last
      ? `line ${lines.first}`
      : `lines ${lines.first}–${lines.last}`
}

interface _Api___saidOf__Item_Preview_ {
  item_Preview: _Item_Preview_
}

function saidOf__Item_Preview({
  item_Preview
}: _Api___saidOf__Item_Preview_): _Proposal_Said_Preview_ {
  return {
    proposal: item_Preview.title,
    whose: SAIDMAP__WHOSE_PREVIEW[item_Preview.whose],
    file: saidOf__Effect({
      effect: item_Preview.effect
    }),
    changes: item_Preview.changes.map((change_Preview) => saidOf__Change_Preview(change_Preview))
  }
}

type _SaidMap__Whose_Preview_ = {
  [Whose in _Whose_Preview_]: string
}

const SAIDMAP__WHOSE_PREVIEW: _SaidMap__Whose_Preview_ = {
  NEW: "yours, new",
  REVISED: "yours, revising the task's",
  YOURS: "the person's own edits",
  OPEN: "the task's, open",
  ACCEPTED: "the task's, accepted",
  REJECTED: "the task's, rejected",
  WITHDRAWN: "the task's, withdrawn"
}

function saidOf__Change_Preview(
  change_Preview: _Change_Preview_
): string {
  const lines = saidOf__Lines(change_Preview.lines)
  if (change_Preview.kind === "MOVE") return `${lines}: moved from here to ${saidOf__Lines(change_Preview.lines_At)}`
  if (change_Preview.kind === "LANDING") return `${lines}: moved here from ${saidOf__Lines(change_Preview.lines_From)}`
  const around = change_Preview.titles_Around.length === 0 ? "" : `, inside ${change_Preview.titles_Around.map((title) => `"${title}"`).join(" and ")}`
  return change_Preview.before === ""
    ? `${lines}: puts in ${quotedOf(change_Preview.after)}${around}`
    : change_Preview.after === ""
      ? `${lines}: takes out ${quotedOf(change_Preview.before)}${around}`
      : `${lines}: ${quotedOf(change_Preview.before)} becomes ${quotedOf(change_Preview.after)}${around}`
}

function quotedOf(
  text: string
): string {
  const characters = Array.from(text)
  return JSON.stringify(characters.length > COUNT_MOST__QUOTED ? `${characters.slice(0, COUNT_MOST__QUOTED - 1).join("")}…` : text)
}

const COUNT_MOST__QUOTED = 120

const ASKMAP__STANDING_JOB: _AnswerMap__Standing_Job_ = {
  QUEUED: CHECKMAP__STANDING_JOB.QUEUED,
  OFFERED: ({
    job_Shell,
    command_Agent
  }) => answeredOf__Untaken({
    job_Shell,
    command_Agent
  }),
  BEING_WORKED_ON: ({
    task,
    job_Shell,
    said,
    command_Agent
  }) => {
    const ask_Said = askOf__Said({
      task,
      job_Shell,
      said
    })
    return ask_Said.issues.length > 0
      ? {
        commands_Shell: [],
        answer_Agent: {
          kind: "REFUSED",
          issues: ask_Said.issues,
          next: `Nothing's asked. Ask again with \`${command_Agent} ask ${job_Shell.id} "<your question>"\` and what it's on: --request <id>, --proposal <id>, --file <path> or --task ${task.id}.`
        }
      }
      : {
        commands_Shell: ask_Said.commands_Shell,
        answer_Agent: {
          kind: "ASKED",
          question: ask_Said.id_Question,
          next: `Asked, as ${ask_Said.id_Question}. Go on with what doesn't need the answer: whatever doctor tells you of job ${job_Shell.id} gives each of its questions as it stands, under "questions", its answer with it once there is one. If you can't go further without it, run \`${command_Agent} wait ${job_Shell.id} ${ask_Said.id_Question}\`, which waits for it.`
        }
      }
  },
  DONE: CHECKMAP__STANDING_JOB.DONE,
  CANCELLED: CHECKMAP__STANDING_JOB.CANCELLED
}

interface _Api___askOf__Said_ {
  task: _Task_Tasks_
  job_Shell: _Job_Shell_
  said: unknown
}

interface _Ask_Said_ {
  id_Question: string
  commands_Shell: Array<_Command_Shell_>
  issues: Array<string>
}

function askOf__Said({
  task,
  job_Shell,
  said
}: _Api___askOf__Said_): _Ask_Said_ {
  const record = recordOf({
    value: said
  })
  const stringOf = (value: unknown) => typeof value === "string" ? value : ""
  const question = stringOf(record["question"])
  const id_Given = stringOf(record["request"])
  const id_Proposal = stringOf(record["proposal"])
  const path = stringOf(record["file"])
  const id_Task = stringOf(record["task"])
  const ids_Job = job_Shell.requests.map((request) => request.id)
  const ids_Proposal = task.proposals.map((proposal) => proposal.id)
  const paths = pathsOf__Task({
    task
  })
  const id_Request = id_Given
  const ons: Array<_On_Question_> = [
    ...id_Request === ""
      ? []
      : [
        {
          kind: "REQUEST",
          id_Request
        } satisfies _On_Question_
      ],
    ...id_Proposal === ""
      ? []
      : [
        {
          kind: "PROPOSAL",
          id_Proposal
        } satisfies _On_Question_
      ],
    ...path === ""
      ? []
      : [
        {
          kind: "DOCUMENT",
          path
        } satisfies _On_Question_
      ],
    ...id_Task === ""
      ? []
      : [
        {
          kind: "TASK"
        } satisfies _On_Question_
      ]
  ]
  const question_Open = id_Request === ""
    ? undefined
    : questionOpenOf__Request({
      task,
      id_Request
    })
  const issues = [
    ...question.trim() === "" ? ["say what you're asking"] : [],
    ...ons.length > 1 ? ["say one thing it's on: a request, a proposal, a file or the task"] : [],
    ...ons.length === 0 ? [`say what it's on: --request <id>, this job's being ${ids_Job.join(", ")}; --proposal <id>; --file <path>; or --task ${task.id}`] : [],
    ...id_Given !== "" && !ids_Job.includes(id_Given) ? [`request ${id_Given} isn't this job's: its requests are ${ids_Job.join(", ")}`] : [],
    ...question_Open === undefined ? [] : [`request ${id_Request} has a question open already, ${question_Open.id}: wait for its answer, or ask on something else`],
    ...id_Proposal !== "" && !ids_Proposal.includes(id_Proposal) ? [ids_Proposal.length === 0 ? `proposal ${id_Proposal} isn't this task's: it has none` : `proposal ${id_Proposal} isn't this task's: its proposals are ${ids_Proposal.join(", ")}`] : [],
    ...path !== "" && !paths.includes(path) ? [`file ${path} isn't this task's: its files are ${paths.join(", ")}`] : [],
    ...id_Task !== "" && id_Task !== task.id ? [`task ${id_Task} isn't this job's: its task is ${task.id}`] : []
  ]
  const id_Question = idOf__Question_Next({
    task
  })
  return {
    id_Question,
    commands_Shell: issues.length > 0
      ? []
      : ons.map((on) => ({
        kind: "ASK",
        id_Job: job_Shell.id,
        id_Question,
        on,
        text: question
      })),
    issues
  }
}

const ANSWERMAPS__CALL: _AnswerMaps__Call_ = {
  CHECK: CHECKMAP__STANDING_JOB,
  CHANGES: CHANGESMAP__STANDING_JOB,
  VERIFY: VERIFYMAP__STANDING_JOB,
  PREVIEW: PREVIEWMAP__STANDING_JOB,
  DONE: DONEMAP__STANDING_JOB,
  ASK: ASKMAP__STANDING_JOB
}

interface _Api___issuesOf__Checked_ {
  said_Grouping: _Said_Grouping_
  checked: _Checked_Landing_
  clashesOf: (landing: _Landing_Handed_) => Array<string>
}

function issuesOf__Checked({
  said_Grouping,
  checked,
  clashesOf
}: _Api___issuesOf__Checked_): Array<string> {
  const issues = [
    ...said_Grouping.issues,
    ...checked.issues
  ]
  return issues.length > 0
    ? issues
    : clashesOf(checked.landing)
}

interface _Api___answeredOf__Untaken_ {
  job_Shell: _Job_Shell_
  command_Agent: string
}

function answeredOf__Untaken({
  job_Shell,
  command_Agent
}: _Api___answeredOf__Untaken_): _Answered_Call_ {
  return {
    commands_Shell: [],
    answer_Agent: answerOf__Refused({
      issues: [`job ${job_Shell.id} isn't taken yet: take it with \`${command_Agent} check ${job_Shell.id} "starting"\`, which gives you its copy`],
      command_Agent
    })
  }
}

interface _Api___saidOf__Change_ {
  change: _Change_Copy_
  moves: Array<_Move_Copy_>
  step: string
  holds: Array<_Hold_Change_>
}

function saidOf__Change({
  change,
  moves,
  step,
  holds
}: _Api___saidOf__Change_): _Change_Said_ {
  const line_From = change.range.from.line + 1
  const line_To = change.range.to.offset === 0 && change.range.to.line > change.range.from.line
    ? change.range.to.line
    : change.range.to.line + 1
  const move = moves.find((move_Each) => move_Each.change_From.number === change.number || move_Each.change_To.number === change.number || move_Each.numbers_Inside.includes(change.number))
  const name_Move = move === undefined ? "" : `move ${move.change_From.number} to ${move.change_To.number}`
  return {
    number: change.number,
    path: change.path,
    file: saidOf__Effect({
      effect: change.effect
    }),
    move: move === undefined
      ? ""
      : move.change_From.number === change.number
        ? `${name_Move} takes its text from here`
        : move.change_To.number === change.number
          ? `${name_Move} puts its text here`
          : `an edit in the text ${name_Move} moves`,
    step,
    lines: change.effect.kind === "RENAME"
      ? ""
      : step !== ""
        ? saidOf__Lines_Unit(change.unit.before)
        : line_From === line_To
          ? String(line_From)
          : `${line_From}–${line_To}`,
    copy: change.effect.kind === "RENAME" || change.effect.kind === "REMOVE" || move?.numbers_Inside.includes(change.number) === true
      ? ""
      : saidOf__Lines_Unit(change.unit.after),
    holds: holds.map((hold) => saidOf__Hold(hold)),
    before: change.before,
    after: change.after
  }
}

// what a change holds, said: the unit's kind and type, each of its parts
// there, quoted, what's done with it, and where a moved part's other side is
function saidOf__Hold(
  hold: _Hold_Change_
): string {
  const kind = hold.isMoved && hold.kind !== "MOVED"
    ? `moved and ${WORDMAP__KIND_UNIT[hold.kind]}`
    : WORDMAP__KIND_UNIT[hold.kind]
  const type = hold.type.replace(/_/g, " ").replace(/([a-z])([A-Z])/g, "$1 $2").toLowerCase()
  const numbers = hold.numbers_Moved.join(" and ")
  return `${kind} ${type}: ${[
    ...hold.parts.map((part) => `${quotedOf(part.text)} ${WORDMAP__ROLE_PART[part.role]}`),
    ...hold.numbers_Moved.length === 0
      ? []
      : [hold.parts.some((part) => part.role === "MOVED_OUT") ? `to change ${numbers}` : `from change ${numbers}`]
  ].join(", ")}`
}

const WORDMAP__KIND_UNIT: { [Kind in _Kind_Unit_]: string } = {
  NEW: "new",
  REMOVED: "removed",
  EDITED: "edited",
  REWRITTEN: "rewritten",
  MOVED: "moved"
}

const WORDMAP__ROLE_PART: { [Role in _Role_Part_]: string } = {
  TAKEN_OUT: "taken out",
  PUT_IN: "put in",
  MOVED_OUT: "moved out",
  MOVED_IN: "moved in"
}

function saidOf__Lines_Unit(
  lines: _Lines_Unit_
): string {
  return lines.last < lines.first
    ? `before ${lines.first + 1}`
    : lines.first === lines.last
      ? String(lines.first + 1)
      : `${lines.first + 1}–${lines.last + 1}`
}

interface _Api___saidOf__Effect_<Kind extends _Effect_Proposal_Tasks_["kind"]> {
  effect: Extract<
    _Effect_Proposal_Tasks_,
    __BASE_Effect_Proposal_Tasks_<Kind>
  >
}

function saidOf__Effect<Kind extends _Effect_Proposal_Tasks_["kind"]>({
  effect
}: _Api___saidOf__Effect_<Kind>): string {
  const said = SAIDMAP__EFFECT[effect.kind]
  return said({
    effect
  })
}

type _SaidMap__Effect_ = {
  [Kind in _Effect_Proposal_Tasks_["kind"]]: (api_Said: _Api___saidOf__Effect_<Kind>) => string
}

const SAIDMAP__EFFECT: _SaidMap__Effect_ = {
  CHANGE: () => "changed",
  MAKE: () => "made",
  REMOVE: () => "deleted",
  RENAME: ({
    effect
  }) => `renamed to ${effect.path_To}`
}

interface _Api___groupingOf__Said_ {
  said: unknown
}

interface _Said_Grouping_ {
  isGrouped: boolean
  issues: Array<string>
  grouping: _Grouping_Job_
}

function groupingOf__Said({
  said
}: _Api___groupingOf__Said_): _Said_Grouping_ {
  const record = recordOf({
    value: said
  })
  const isGrouped = "proposals" in record || "nothing" in record
  const said_Units = unitsOf__Said({
    said
  })
  const said_Moves = movesOf__Said({
    said
  })
  const said_Frames = framesOf__Said({
    said
  })
  const proposals_Said = Array.isArray(record["proposals"]) ? record["proposals"] : []
  const nothings_Said = Array.isArray(record["nothing"]) ? record["nothing"] : []
  const notes_Said = Array.isArray(record["notes"]) ? record["notes"] : []
  const stringOf = (value: unknown) => typeof value === "string" ? value : ""
  const proposals = proposals_Said.map((proposal_Said, index): _Proposal_Said_ => {
    const proposal_Record = recordOf({
      value: proposal_Said
    })
    const changes_Said = (Array.isArray(proposal_Record["changes"]) ? proposal_Record["changes"] : []).map((change_Said) => changeOf__Said({
      change_Said,
      index_Proposal: index
    }))
    const ids_Request = Array.isArray(proposal_Record["answers"]) ? proposal_Record["answers"].filter((id): id is string => typeof id === "string") : []
    const revises = stringOf(proposal_Record["revises"])
    return {
      aim: revises === ""
        ? {
          kind: "NEW"
        }
        : {
          kind: "REVISION",
          id_Proposal: revises
        },
      title: stringOf(proposal_Record["title"]),
      why: stringOf(proposal_Record["why"]),
      changes: changes_Said.flatMap((change_Said) => change_Said.changes),
      ids_Request,
      issues: [
        ...Array.isArray(proposal_Record["changes"]) ? [] : [`proposal ${index + 1}'s "changes" isn't a list of its changes`],
        ...changes_Said.flatMap((change_Said) => change_Said.issues),
        ...Array.isArray(proposal_Record["answers"]) && ids_Request.length === proposal_Record["answers"].length ? [] : [`proposal ${index + 1}'s "answers" isn't a list of request ids`]
      ]
    }
  })
  const nothings = nothings_Said.map((nothing_Said): _Nothing_Grouped_ => {
    const nothing_Record = recordOf({
      value: nothing_Said
    })
    return {
      id_Request: stringOf(nothing_Record["request"]),
      why: stringOf(nothing_Record["why"])
    }
  })
  const notes = notes_Said.map((note_Said): _Note_Grouped_ => {
    const note_Record = recordOf({
      value: note_Said
    })
    return {
      id_Request: stringOf(note_Record["request"]),
      note: stringOf(note_Record["note"])
    }
  })
  return {
    isGrouped,
    issues: [
      ...isGrouped ? [] : ["there are no proposals: give \"proposals\", and \"nothing\" for the requests that need nothing"],
      ..."proposals" in record && !Array.isArray(record["proposals"]) ? ["\"proposals\" isn't a list"] : [],
      ..."nothing" in record && !Array.isArray(record["nothing"]) ? ["\"nothing\" isn't a list"] : [],
      ..."notes" in record && !Array.isArray(record["notes"]) ? ["\"notes\" isn't a list"] : [],
      ...said_Units.issues,
      ...said_Moves.issues,
      ...said_Frames.issues,
      ...proposals.flatMap((proposal) => proposal.issues),
      ...nothings.flatMap((nothing, index) => nothing.id_Request === "" ? [`"nothing" ${index + 1} names no request`] : []),
      ...notes.flatMap((note, index) => note.id_Request === "" ? [`"notes" ${index + 1} names no request`] : [])
    ],
    grouping: {
      stamp: stringOf(record["stamp"]),
      units: said_Units.units,
      moves: said_Moves.moves,
      frames: said_Frames.frames,
      proposals: proposals.map((proposal) => ({
        aim: proposal.aim,
        title: proposal.title,
        why: proposal.why,
        changes: proposal.changes,
        ids_Request: proposal.ids_Request
      })),
      nothings,
      notes
    }
  }
}

interface _Api___changeOf__Said_ {
  change_Said: unknown
  index_Proposal: number
}

interface _Change_Said_Grouped_ {
  changes: Array<_Change_Grouped_>
  issues: Array<string>
}

function changeOf__Said({
  change_Said,
  index_Proposal
}: _Api___changeOf__Said_): _Change_Said_Grouped_ {
  const name = `proposal ${index_Proposal + 1}'s "changes"`
  if (typeof change_Said === "number" && Number.isInteger(change_Said)) {
    return {
      changes: [
        {
          number: change_Said,
          reading: "AS_READ"
        }
      ],
      issues: []
    }
  }
  const record = recordOf({
    value: change_Said
  })
  const number = record["change"]
  const as = record["as"]
  return typeof number === "number" && Number.isInteger(number) && (as === "edited" || as === "rewritten")
    ? {
      changes: [
        {
          number,
          reading: READINGMAP__AS_SAID[as]
        }
      ],
      issues: []
    }
    : {
      changes: [],
      issues: [
        `${name} holds ${JSON.stringify(change_Said)}, which isn't a change's number, or a change's number and how it reads, {"change": 3, "as": "edited"} or {"change": 3, "as": "rewritten"}`
      ]
    }
}

type _As_Said_ = "edited" | "rewritten" | "new" | "removed"

type _ReadingMap__As_Said_ = {
  [As in _As_Said_]: _Reading_Change_
}

const READINGMAP__AS_SAID: _ReadingMap__As_Said_ = {
  edited: "EDITED",
  rewritten: "REWRITTEN",
  new: "REWRITTEN",
  removed: "REWRITTEN"
}

interface _Api___unitsOf__Said_ {
  said: unknown
}

interface _Said_Units_ {
  units: Array<_Unit_Grouped_>
  issues: Array<string>
}

function unitsOf__Said({
  said
}: _Api___unitsOf__Said_): _Said_Units_ {
  const record = recordOf({
    value: said
  })
  const units_Said = Array.isArray(record["units"]) ? record["units"] : []
  const read = units_Said.map((unit_Said, index) => unitOf__Said({
    unit_Said,
    index
  }))
  return {
    units: read.flatMap((unit) => unit.units),
    issues: [
      ..."units" in record && !Array.isArray(record["units"]) ? ["\"units\" isn't a list"] : [],
      ...read.flatMap((unit) => unit.issues)
    ]
  }
}

interface _Api___unitOf__Said_ {
  unit_Said: unknown
  index: number
}

interface _Unit_Said_ {
  units: Array<_Unit_Grouped_>
  issues: Array<string>
}

function unitOf__Said({
  unit_Said,
  index
}: _Api___unitOf__Said_): _Unit_Said_ {
  const name = `unit ${index + 1}`
  const record = recordOf({
    value: unit_Said
  })
  const path = record["path"]
  const said_Steps = stepsOf__Said({
    value: record["steps"],
    name
  })
  const as = "steps" in record ? said_Steps.as : record["as"]
  const isAs = isAs__Said(as)
  const before = linesOf__Said({
    value: record["before"]
  })
  const after = linesOf__Said({
    value: record["after"]
  })
  const isEmpty_Before = before !== undefined && before.last < before.first
  const isEmpty_After = after !== undefined && after.last < after.first
  const issues = [
    ...typeof path === "string" && path !== "" ? [] : [`${name} doesn't say the file its lines are in, "path"`],
    ...before === undefined ? [`${name} doesn't say its lines as you were given them, "before": [first, last], or [n, n - 1] for none, before line n`] : [],
    ...after === undefined ? [`${name} doesn't say its lines in your copy, "after": [first, last], or [n, n - 1] for none, before line n`] : [],
    ...said_Steps.issues,
    ..."steps" in record && "as" in record ? [`${name} says both "as" and "steps": its last step's "as" is how it reads`] : [],
    ...isAs || "steps" in record ? [] : [`${name} doesn't say how it reads, "as": "edited", "rewritten", "new" or "removed"`],
    ...as === "new" && before !== undefined && after !== undefined && (!isEmpty_Before || isEmpty_After) ? [`${name} reads as new lines, which have none before, "before": [n, n - 1], and some in your copy`] : [],
    ...as === "removed" && before !== undefined && after !== undefined && (isEmpty_Before || !isEmpty_After) ? [`${name} reads as removed lines, which had some before and have none in your copy, "after": [n, n - 1]`] : []
  ]
  return issues.length > 0 || typeof path !== "string" || before === undefined || after === undefined || !isAs
    ? {
      units: [],
      issues
    }
    : {
      units: [
        {
          path,
          before,
          after,
          reading: READINGMAP__AS_SAID[as],
          betweens: said_Steps.betweens
        }
      ],
      issues: []
    }
}

interface _Api___stepsOf__Said_ {
  value: unknown
  name: string
}

interface _Steps_Said_ {
  betweens: Array<_Between_Grouped_>
  as: unknown
  issues: Array<string>
}

function stepsOf__Said({
  value,
  name
}: _Api___stepsOf__Said_): _Steps_Said_ {
  if (value === undefined) {
    return {
      betweens: [],
      as: undefined,
      issues: []
    }
  }
  const steps = Array.isArray(value) ? value : []
  const records = steps.map((step) => recordOf({
    value: step
  }))
  const record_Last = records.at(-1)
  const issues = [
    ...steps.length < 2 ? [`${name}'s "steps" isn't a list of two steps or more, each its own proposal's: [{"as": "rewritten", "lines": ["<a line between>", ...]}, {"as": "edited"}]`] : [],
    ...records.flatMap((record, index) => [
      ...record["as"] === "edited" || record["as"] === "rewritten" ? [] : [`${name}'s step ${index + 1} doesn't say how it reads, "as": "edited" or "rewritten"`],
      ...index === records.length - 1
        ? "lines" in record ? [`${name}'s last step gives "lines": its lines are your copy's, so leave them out`] : []
        : Array.isArray(record["lines"]) && record["lines"].every((line) => typeof line === "string" && !/[\r\n]/.test(line))
          ? []
          : [`${name}'s step ${index + 1} doesn't give its text, "lines": a list of its lines, each without its line break`]
    ])
  ]
  return {
    betweens: issues.length > 0
      ? []
      : records.slice(
        0,
        -1
      ).map((record) => ({
        lines: Array.isArray(record["lines"]) ? record["lines"].filter((line): line is string => typeof line === "string") : [],
        reading: record["as"] === "rewritten" ? "REWRITTEN" : "EDITED"
      })),
    as: record_Last?.["as"],
    issues
  }
}

function isAs__Said(
  as: unknown
): as is _As_Said_ {
  return typeof as === "string" && Object.hasOwn(READINGMAP__AS_SAID, as)
}

interface _Api___linesOf__Said_ {
  value: unknown
}

function linesOf__Said({
  value
}: _Api___linesOf__Said_): _Lines_Unit_ | undefined {
  if (!Array.isArray(value) || value.length !== 2) return undefined
  const [
    first,
    last
  ] = value
  return typeof first === "number" && typeof last === "number" && Number.isInteger(first) && Number.isInteger(last) && first >= 1 && last >= first - 1
    ? {
      first: first - 1,
      last: last - 1
    }
    : undefined
}

interface _Api___movesOf__Said_ {
  said: unknown
}

interface _Said_Moves_ {
  issues: Array<string>
  moves: Array<_Move_Grouped_>
}

function movesOf__Said({
  said
}: _Api___movesOf__Said_): _Said_Moves_ {
  const record = recordOf({
    value: said
  })
  const numberOf = (value: unknown) => typeof value === "number" && Number.isInteger(value) && value > 0 ? value : 0
  const moves = (Array.isArray(record["moves"]) ? record["moves"] : []).map((move_Said): _Move_Grouped_ => {
    const move_Record = recordOf({
      value: move_Said
    })
    return {
      number_From: numberOf(move_Record["from"]),
      number_To: numberOf(move_Record["to"])
    }
  })
  return {
    issues: [
      ..."moves" in record && !Array.isArray(record["moves"]) ? ["\"moves\" isn't a list"] : [],
      ...moves.flatMap((move, index) => move.number_From === 0 || move.number_To === 0 ? [`move ${index + 1} isn't {"from": <the change taking its text out>, "to": <the change putting it in>}`] : [])
    ],
    moves: moves.filter((move) => move.number_From !== 0 && move.number_To !== 0)
  }
}

interface _Api___framesOf__Said_ {
  said: unknown
}

interface _Said_Frames_ {
  issues: Array<string>
  frames: Array<_Frame_Grouped_>
}

function framesOf__Said({
  said
}: _Api___framesOf__Said_): _Said_Frames_ {
  const record = recordOf({
    value: said
  })
  const frames = (Array.isArray(record["frames"]) ? record["frames"] : []).map((frame_Said): _Frame_Grouped_ => {
    const frame_Record = recordOf({
      value: frame_Said
    })
    const path = frame_Record["path"]
    const first = frame_Record["first"]
    const last = frame_Record["last"]
    const why = frame_Record["why"]
    return {
      path: typeof path === "string" ? path : "",
      first: typeof first === "number" && Number.isInteger(first) ? first : 0,
      last: typeof last === "number" && Number.isInteger(last) ? last : 0,
      why: typeof why === "string" ? why : ""
    }
  })
  return {
    issues: [
      ..."frames" in record && !Array.isArray(record["frames"]) ? ["\"frames\" isn't a list"] : [],
      ...frames.flatMap((frame, index) => frame.path === "" || frame.first === 0 || frame.last === 0 ? [`frame ${index + 1} isn't {"path": "<a file>", "first": <its first line>, "last": <its last line>}`] : []),
      ...(Array.isArray(record["frames"]) ? record["frames"] : []).flatMap((
        frame_Said,
        index
      ) => {
        const why = recordOf({
          value: frame_Said
        })["why"]
        return why === undefined || typeof why === "string" ? [] : [`frame ${index + 1}'s "why" isn't words`]
      })
    ],
    frames: frames.filter((frame) => frame.path !== "" && frame.first !== 0 && frame.last !== 0)
  }
}

interface _Proposal_Said_ extends _Proposal_Grouped_ {
  issues: Array<string>
}

interface _Api___recordOf_ {
  value: unknown
}

interface _Record_Said_ {
  [name: string]: unknown
}

function recordOf({
  value
}: _Api___recordOf_): _Record_Said_ {
  return typeof value === "object" && value !== null && !Array.isArray(value) ? Object.fromEntries(Object.entries(value)) : {}
}

interface _Api___nextOf__Grouping_ {
  job_Shell: _Job_Shell_
  command_Agent: string
}

function nextOf__Grouping({
  job_Shell,
  command_Agent
}: _Api___nextOf__Grouping_): string {
  return [
    "These are your changes, numbered, each what was there and what's there now. Group them into proposals, each one idea, decided whole, in one file: give each a title, why, the numbers of its changes, and the ids of the requests it answers.",
    "doctor finds your changes by lines, or, in a file of a kind the project names a structure module for, in its .doctor/config.json, and that parses either side, by its syntax: each is a run of what you changed between what you didn't, of lines, or of a statement's tokens, a statement or declaration put in, taken out or changed a change of its own where it can be, its lines as you were given them, \"lines\", and in your copy, \"copy\"; in a file read by lines, a line's changes are one change. Say how each reads, as it's drawn for review so: edited, a few words changed, its words that differ marked, which is how a number alone reads; or rewritten, made anew, drawn whole each side, {\"change\": 3, \"as\": \"rewritten\"} in its proposal's \"changes\".",
    "Where it reads a file by its syntax, each change says what it holds, under \"holds\": each construct with a part in it, new, removed, edited, rewritten or moved, what it takes out and puts in there, and the change a moved part comes from or goes to, so you can group what makes one idea.",
    `Where doctor's changes aren't what you did, as where it kept a line of yours that matches one you took out, a new function's body that was a line elsewhere, read them yourself, under "units": {"path": "<the file>", "before": [<first>, <last>], "after": [<first>, <last>], "as": "edited", "rewritten", "new" or "removed"}, its lines as you were given them and in your copy, [n, n - 1] for none, before line n. A unit takes in every change of doctor's it meets, and may take in lines doctor kept; where your units read every change in a file, they read the file. Lines outside your units must be the same either side, so they give your copy exactly; verify says where they don't. Your units are numbered after doctor's changes, in the order you give them: ask \`${command_Agent} changes ${job_Shell.id} <file>\` with your file to see them, and name them in proposals and moves.`,
    `Where one stretch of lines holds two ideas, each a proposal of its own, as a rewrite of a line and a rename on it, read it in steps, "steps" in place of its "as": [{"as": "rewritten", "lines": ["<its lines with the first idea alone>", ...]}, {"as": "edited"}], the last step's lines your copy's. Each step is a change, numbered in order, each in a proposal apart, each stated on the text of the one before it, so it applies only with it: put first what stands alone, as a rename the rewrite needs.`,
    "The moves doctor found, whole changes it can review as moves, are under \"moves\", as you'd say them: say them under \"moves\" too, if you mean them.",
    `Text you moved shows as a change taking it out and one putting it in: say every move, edited or not, under "moves", {"from": <the one taking it out>, "to": <the one putting it in>}, and put both in one proposal, which reviews it as a move. Where an edit at its edge is read into the lines around it, read its lines removed and new as units, and move one to the other. Any edits you made in the moved text are numbered after the rest once the move's said: ask \`${command_Agent} changes ${job_Shell.id} <file>\` with your file to see them; they go in a proposal apart from the move's, as they're drawn inside it.`,
    "A file you made or deleted is one change, the whole of its text, said \"made\" or \"deleted\": give it a proposal of its own, which reviews it as a new file or a deletion.",
    "A file you renamed, however you did it, is one change more, said \"renamed to <its new path>\", its edits listed under its old path, as it's reviewed there: give the rename a proposal of its own, which reviews it as a rename; a frame on it may name it either way.",
    "Each change is read in a frame, lines shown together for review, a function, say; the frames there now are listed, those \"by\": \"PERSON\" set by the person themselves, in the lines as you were given them, the lines your changes are said to be on above, not your copy's as it is now, which your edits have moved. For a change on lines no frame holds, say its frame under \"frames\", {\"path\": \"<the file>\", \"first\": <its first line>, \"last\": <its last line>}, in those same lines, the narrowest whole unit holding it: a function, a loop, a branch of an if, or a declaration at the top level in code; a paragraph, a list, a code block or a table in Markdown. A frame reaching lines of another makes one frame with it. A frame of yours reaching past one the person set, or a change crossing its edge, reshapes theirs: do it only where your changes give you reason, and say why under the frame's \"why\", {\"path\": \"<the file>\", \"first\": 10, \"last\": 34, \"why\": \"...\"}; they're shown it, to put theirs back if they'd rather.",
    job_Shell.sources.length > 0 ? `A change to a proposal you're revising, ${job_Shell.sources.join(", ")}, goes in its revision, with "revises" its id instead of a title, its why saying what this round changed.` : "",
    "For a request that needs nothing changed, say why under \"nothing\". For each request a proposal answers, write it a note under \"notes\", what you did for it: the person reads it on that request.",
    `Write it as JSON, to a file outside your copy: {"stamp": "<the stamp above>", "units": [{"path": "<the file>", "before": [14, 15], "after": [14, 14], "as": "rewritten"}], "moves": [{"from": 3, "to": 7}], "frames": [{"path": "<the file>", "first": 12, "last": 30}], "proposals": [{"title": "...", "why": "...", "changes": [1, {"change": 2, "as": "rewritten"}], "answers": ["<request id>"]}], "notes": [{"request": "<request id>", "note": "..."}], "nothing": [{"request": "<request id>", "why": "..."}]}.`,
    `Check it with \`${command_Agent} verify ${job_Shell.id} <file>\` as often as you like, see how it'll be drawn for review with \`${command_Agent} preview ${job_Shell.id} <file>\`, then hand back with \`${command_Agent} done ${job_Shell.id} <file>\`.`
  ].filter((sentence) => sentence !== "").join(" ")
}

interface _Api___answerOf__Refused_ {
  issues: Array<string>
  command_Agent: string
}

function answerOf__Refused({
  issues,
  command_Agent
}: _Api___answerOf__Refused_): _REFUSED_Answer_Agent_ {
  return {
    kind: "REFUSED",
    issues,
    next: `Run \`${command_Agent} help\` for how it's used, or \`${command_Agent} wait\` for a job.`
  }
}

interface _Api___answerOf__NothingYet_ {
  command_Wait: string
}

function answerOf__NothingYet({
  command_Wait
}: _Api___answerOf__NothingYet_): _NOTHING_YET__Answer_Agent_ {
  return {
    kind: "NOTHING_YET",
    next: `Nothing yet. Run \`${command_Wait}\` again.`
  }
}

const ANSWER_CLOSED: _CLOSED_Answer_Agent_ = {
  kind: "CLOSED",
  next: "doctor has closed: stop waiting, and tell the person."
}

interface _Api___commandOf__Wait_ {
  command_Agent: string
  seconds: number
  from: _From_Wait_
}

function commandOf__Wait({
  command_Agent,
  seconds,
  from
}: _Api___commandOf__Wait_): string {
  return [
    `${command_Agent} wait`,
    seconds === SECONDS_WAIT ? "" : ` --for ${seconds}`,
    from.kind === "TASK" ? ` --task ${from.id_Task}` : ""
  ].join("")
}

interface _Api___commandOf__Wait__Job_ {
  command_Agent: string
  seconds: number
  id_Job: string
  id_Question: string
}

function commandOf__Wait__Job({
  command_Agent,
  seconds,
  id_Job,
  id_Question
}: _Api___commandOf__Wait__Job_): string {
  return [
    `${command_Agent} wait ${id_Job}`,
    id_Question === "" ? "" : ` ${id_Question}`,
    seconds === SECONDS_WAIT ? "" : ` --for ${seconds}`
  ].join("")
}

interface _Api___questionsOf__Job_ {
  task: _Task_Tasks_
  job_Shell: _Job_Shell_
}

function questionsOf__Job({
  task,
  job_Shell
}: _Api___questionsOf__Job_): Array<_Question_Said_> {
  return task.questions
    .filter((question) => job_Shell.ids_Question.includes(question.id))
    .map((question): _Question_Said_ => {
      const said = {
        id: question.id,
        on: onOf__Question({
          on: question.on
        }),
        question: question.text
      }
      return question.state.kind === "ANSWERED"
        ? {
          kind: "ANSWERED",
          ...said,
          answer: question.state.text
        }
        : {
          kind: question.state.kind,
          ...said
        }
    })
}

interface _Api___onOf__Question_ {
  on: _On_Question_
}

function onOf__Question({
  on
}: _Api___onOf__Question_): string {
  return on.kind === "REQUEST"
    ? `request ${on.id_Request}`
    : on.kind === "TASK"
      ? "the task"
      : on.kind === "DOCUMENT"
        ? `file ${on.path}`
        : `proposal ${on.id_Proposal}`
}

interface _Api___answerOf__Stopped_ {
  id_Job: string
  command_Agent: string
}

function answerOf__Stopped({
  id_Job,
  command_Agent
}: _Api___answerOf__Stopped_): _STOPPED_Answer_Agent_ {
  return {
    kind: "STOPPED",
    next: `Job ${id_Job} was stopped: stop working on it, leave its copy as it is, and run \`${command_Agent} wait\` for the next job.`
  }
}

interface _Api___answerOf__Answered_ {
  id_Job: string
  questions: Array<_Question_Said_>
}

function answerOf__Answered({
  id_Job,
  questions
}: _Api___answerOf__Answered_): _ANSWERED_Answer_Agent_ {
  return {
    kind: "ANSWERED",
    questions,
    next: `Nothing you waited on is open now: each of job ${id_Job}'s questions is under "questions", as it stands, its answer with it. Go on with job ${id_Job}.`
  }
}

interface _Api___answerOf__Unanswered_ {
  command_Wait: string
}

function answerOf__Unanswered({
  command_Wait
}: _Api___answerOf__Unanswered_): _NOTHING_YET__Answer_Agent_ {
  return {
    kind: "NOTHING_YET",
    next: `No answer yet. Run \`${command_Wait}\` again to keep waiting, or go on with what doesn't need it.`
  }
}

const SECONDS_WAIT = 50

const SECONDS_WAIT_MOST = 3600

