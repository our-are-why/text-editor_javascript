import {
  parseTexts_Line,
  flatOf__Text,
  textWith__Sources,
  piecesWith__Sources,
  refusalsOf__Model,
  changeAt__Id,
  type _Text_Model_,
  type _Changes_Source_
} from "../source/core/documents/index.ts"
import {
  _Shell_,
  savedOf__Model_Shell,
  modelOf__Saved_Shell,
  type _File_Copy_,
  type _Given_Job_,
  type _Job_Shell_,
  type _Command_Shell_
} from "../source/core/shell/index.ts"
import {
  ANSWERMAPS__CALL,
  standingOf__Job,
  type _Answered_Call_,
  type _Kind_Call_
} from "../source/agent/protocol/Protocol_Agent.ts"

export {
  type _Step_Grown_,
  type _Api___grownOf_,
  type _Grown_,
  type _Answer_Grown_,
  grownOf
}

// threads as a tree grown, revised and settled as an agent and a person do
// it, through the doctor command's own answers and the core's commands: a
// file, then steps, each one of: a job on the file, the agent's edit of some
// of its words handed back as a new proposal; a job on an open proposal, the
// agent's edit of words inside that proposal's words handed back as a new
// proposal, stated on them, or as the proposal's revision; an open proposal
// accepted or rejected; and a stale proposal settled. After each, what must
// hold is checked, and a failure thrown: the core takes every command but a
// decision or a settle it says why it declines; a job handed back gives,
// with what it was given and what it handed back applied, its copy; the
// tree's check takes it; every stale entry names a change there; and what's
// kept across a restart reads back. Each job's answer is said, handed back
// or told what to change, its issues, for a test to hold

interface _Step_Grown_ {
  kind: "NEW" | "WITHIN" | "REVISE" | "DECIDE" | "SETTLE"
  target: number
  at: number
  length: number
  words: Array<string>
  choice: number
}

interface _Api___grownOf_ {
  text_File: string
  steps: Array<_Step_Grown_>
}

interface _Grown_ {
  shell: _Shell_
  id_Task: string
  answers: Array<_Answer_Grown_>
}

interface _Answer_Grown_ {
  kind: "HANDED_BACK" | "TOLD"
  issues: Array<string>
}

function grownOf({
  text_File,
  steps
}: _Api___grownOf_): _Grown_ {
  const shell = new _Shell_({
    model_Shell: {
      model_Tasks: {
        tasks: []
      },
      model_Documents: {
        documents: []
      },
      jobs: [],
      renames: [],
      bases_Edit: new Map()
    },
    clock: () => 1_000_000,
    observers: []
  })
  const name = `${JSON.stringify(text_File)}, ${JSON.stringify(steps)}`
  const handled = (command_Shell: _Command_Shell_, isDeclinable: boolean) => {
    const result_Shell = shell.handle(command_Shell)
    if (result_Shell.kind !== "DONE" && !isDeclinable) throw new Error(`${name}: the core declined ${command_Shell.kind}: ${JSON.stringify(result_Shell)}`)
    return result_Shell.kind === "DONE"
  }
  handled(
    {
      kind: "OPEN_DOCUMENT",
      ending: "LF",
      path,
      text: textOf(text_File),
      isPresent: true
    },
    false
  )
  const answers: Array<_Answer_Grown_> = []
  let count_Requests = 0
  let id_Task = ""
  const taskOf = () => shell.taskOf(id_Task)
  const headOf = () => taskOf()?.heads.find((head_Each) => head_Each.path === path)
  const proposalsOpen = () => (taskOf()?.proposals ?? []).filter((proposal) => proposal.path === path && proposal.decision.kind === "OPEN")
  // a job for a request, on the file or on a proposal, taken, its copy
  // the agent's edit, handed back as a new proposal or a revision
  const jobDone = (step: _Step_Grown_, id_Proposal: string | null, isRevision: boolean) => {
    count_Requests = count_Requests + 1
    const id_Request = `r-${count_Requests}`
    const request = {
      id: id_Request,
      notes: "Change it.",
      aim: id_Proposal === null
        ? {
          kind: "DOCUMENT" as const,
          path,
          words: {
            kind: "ALL" as const
          }
        }
        : {
          kind: "PROPOSAL" as const,
          id_Proposal,
          words: {
            kind: "ALL" as const
          }
        }
    }
    handled(
      id_Task === ""
        ? {
          kind: "DRAFT",
          request,
          isStarting: true,
          path
        }
        : {
          kind: "REQUEST",
          id_Task,
          request,
          isStarting: true,
          path
        },
      false
    )
    const job_Queued = shell.model_Shell.jobs.at(-1)
    if (job_Queued === undefined) throw new Error(`${name}: no job queued`)
    id_Task = job_Queued.id_Task
    handled(
      {
        kind: "TAKE",
        id_Job: job_Queued.id,
        note: "taken"
      },
      false
    )
    const job_Shell: _Job_Shell_ | undefined = shell.jobOf(job_Queued.id)
    const task = taskOf()
    if (job_Shell === undefined || job_Shell.state.kind !== "BEING_WORKED_ON" || task === undefined) throw new Error(`${name}: no job taken`)
    const given = job_Shell.state.givens.find((given_Each) => given_Each.path === path)
    if (given === undefined) throw new Error(`${name}: nothing given of ${path}`)
    const text_Given = flatOf__Text(given.text)
    const span = id_Proposal === null
      ? {
        from: 0,
        to: Array.from(text_Given).length
      }
      : spanOf(
        given,
        id_Proposal
      )
    const words_In = span === undefined ? [] : wordsOf(text_Given).filter((word) => span.from <= word.from && word.to <= span.to)
    const word_First = words_In[step.at % Math.max(
      1,
      words_In.length
    )]
    const word_Last = words_In[Math.min(
      words_In.length - 1,
      step.at % Math.max(
        1,
        words_In.length
      ) + step.length
    )]
    const codePoints = Array.from(text_Given)
    const text_Copy = word_First === undefined || word_Last === undefined
      ? span === undefined
        ? text_Given
        : [
          ...codePoints.slice(
            0,
            span.to
          ),
          ` ${step.words.join(" ")}`,
          ...codePoints.slice(span.to)
        ].join("")
      : [
        ...codePoints.slice(
          0,
          word_First.from
        ),
        step.words.join(" "),
        ...codePoints.slice(word_Last.to)
      ].join("")
    let text_Written = text_Copy
    const filesOf = (): Array<_File_Copy_> => job_Shell.state.kind !== "BEING_WORKED_ON"
      ? []
      : job_Shell.state.givens.map((given_Each) => ({
        given: given_Each,
        effect: {
          kind: "CHANGE"
        },
        text_Copy: given_Each.path === path ? textOf(text_Written) : given_Each.text
      }))
    const called = (kind: _Kind_Call_, said: unknown): _Answered_Call_ => ANSWERMAPS__CALL[kind][standingOf__Job({
      job_Shell,
      at: 1_000_000
    })]({
      task,
      job_Shell,
      note: "working",
      said,
      copy: {
        path: "/copy",
        files: filesOf(),
        unplaceables: []
      },
      clashesOf: (landing) => shell.clashesOf({
        id_Task,
        landing
      }),
      command_Agent: "doctor"
    })
    const answer_Changes = called(
      "CHANGES",
      {}
    ).answer_Agent
    if (answer_Changes.kind !== "CHANGES" || answer_Changes.issues.length > 0) throw new Error(`${name}: asking what changed was answered ${JSON.stringify(answer_Changes).slice(
      0,
      600
    )}`)
    const numbers = answer_Changes.changes.map((change) => change.number)
    const done = called(
      "DONE",
      {
        stamp: answer_Changes.stamp,
        units: [],
        moves: [],
        frames: [
          {
            path,
            first: 1,
            last: Math.max(
              given.text.lines.length,
              parseTexts_Line(text_Copy).length
            ),
            why: "The whole of it."
          }
        ],
        proposals: numbers.length === 0
          ? []
          : [
            isRevision && id_Proposal !== null
              ? {
                revises: id_Proposal,
                why: "Asked for.",
                changes: numbers,
                answers: [
                  id_Request
                ]
              }
              : {
                title: `Step ${count_Requests}`,
                why: "Asked for.",
                changes: numbers,
                answers: [
                  id_Request
                ]
              }
          ],
        ...numbers.length === 0
          ? {
            nothing: [
              {
                request: id_Request,
                why: "It already says so."
              }
            ]
          }
          : {
            notes: [
              {
                request: id_Request,
                note: "Done."
              }
            ]
          }
      }
    )
    // one the editor can't draw with another open proposal, as a job on
    // the file isn't given the others, refused as a clash, a revision
    // leaving its proposal changing nothing, a change taking in what
    // another put in at its edge, or one changing part of another's text, or a revision's part of what's stated on its words: its copy put back as it was
    // given and nothing handed back, as an agent told so would
    if (done.answer_Agent.kind === "REFUSED" && done.answer_Agent.issues.every((issue) => issue.includes("can't be drawn with") || issue.includes("leaves its proposal changing nothing") || issue.includes("put in at its edge, where") || issue.includes(" is in part of the text ") || issue.includes("a revision takes it in whole or leaves it") || issue.includes("which this job revises: group it with its revision"))) {
      text_Written = text_Given
      const answer_Again = called(
        "CHANGES",
        {}
      ).answer_Agent
      if (answer_Again.kind !== "CHANGES") throw new Error(`${name}: asking again what changed was answered ${JSON.stringify(answer_Again).slice(
        0,
        400
      )}`)
      const done_Nothing = called(
        "DONE",
        {
          stamp: answer_Again.stamp,
          nothing: [
            {
              request: id_Request,
              why: "It would clash with another proposal."
            }
          ]
        }
      )
      if (done_Nothing.answer_Agent.kind !== "HANDED_BACK") throw new Error(`${name}: step ${count_Requests}, nothing handed back, answered ${JSON.stringify(done_Nothing.answer_Agent).slice(
        0,
        600
      )}`)
      for (const command_Shell of done_Nothing.commands_Shell) {
        handled(
          command_Shell,
          false
        )
      }
      answers.push({
        kind: "TOLD",
        issues: done.answer_Agent.issues
      })
      return
    }
    if (done.answer_Agent.kind !== "HANDED_BACK") throw new Error(`${name}: step ${count_Requests}, ${JSON.stringify(text_Given)} to ${JSON.stringify(text_Copy)}, handed back, answered ${JSON.stringify(done.answer_Agent).slice(
      0,
      800
    )}; the changes read ${JSON.stringify(answer_Changes.changes)}; the given tree ${JSON.stringify(given.proposed)}, applied ${JSON.stringify(given.sources)}`)
    const ids_Before = new Set((taskOf()?.proposals ?? []).map((proposal) => proposal.id))
    const staleOf = (source: string) => JSON.stringify(headOf()?.stale.find((stale_Source) => stale_Source.source === source) ?? null)
    const stale_Before = new Map(given.sources.map((source) => [
      source,
      staleOf(source)
    ]))
    for (const command_Shell of done.commands_Shell) {
      handled(
        command_Shell,
        false
      )
    }
    const ids_Landed = (taskOf()?.proposals ?? []).filter((proposal) => !ids_Before.has(proposal.id)).map((proposal) => proposal.id)
    const text_Landed = flatOf__Text(textWith__Sources({
      model_TextEditor: {
        document: shell.documentOf(path).text,
        proposed: headOf()?.proposed ?? []
      },
      sources: [
        ...given.sources,
        ...ids_Landed
      ]
    }))
    // a change around an accepted one picks it up again where its words
    // come back, open in FUZZING.md, so that shape isn't held to the
    // copy
    const sources_Own = given.sources.filter((source) => !job_Shell.sources.includes(source))
    const isAroundIn = (proposed_Text: Array<_Changes_Source_>): boolean => proposed_Text.some((changes_Inner) => sources_Own.includes(changes_Inner.source) && changes_Inner.changes.some((change_Inner) => proposed_Text.some((changes_Outer) => !sources_Own.includes(changes_Outer.source) && changes_Outer.changes.some((change_Outer) => change_Outer.kind === "REPLACE" && (change_Outer.range.from.line < change_Inner.range.from.line || change_Outer.range.from.line === change_Inner.range.from.line && change_Outer.range.from.offset <= change_Inner.range.from.offset) && (change_Inner.range.to.line < change_Outer.range.to.line || change_Inner.range.to.line === change_Outer.range.to.line && change_Inner.range.to.offset <= change_Outer.range.to.offset))))) || proposed_Text.some((changes_Source) => changes_Source.changes.some((change) => change.kind === "REPLACE" && isAroundIn(change.within)))
    const isAround = isAroundIn(headOf()?.proposed ?? [])
    // a change it was given, not its own to revise, made stale by what it
    // handed back, as a revision taking in what an accepted proposal
    // states on its words: a conflict for the person to settle, so not
    // held to the copy
    const isStale_Given = given.sources.some((source) => !job_Shell.sources.includes(source) && staleOf(source) !== stale_Before.get(source))
    if (text_Landed !== text_Copy && !isAround && !isStale_Given) throw new Error(`${name}: step ${count_Requests}, landed, what it was given and handed back give ${JSON.stringify(text_Landed)}, not its copy, ${JSON.stringify(text_Copy)}; the tree ${JSON.stringify(headOf()?.proposed)}; read ${JSON.stringify(answer_Changes.changes)}; landed ${JSON.stringify(done.commands_Shell.flatMap((command_Shell) => command_Shell.kind === "HAND_BACK" ? command_Shell.landing.proposals.map((proposal) => [proposal.id, proposal.changes]) : []))}; given ${JSON.stringify(given.proposed)} with ${JSON.stringify(given.sources)}; stale ${JSON.stringify(headOf()?.stale)}`)
    answers.push({
      kind: "HANDED_BACK",
      issues: []
    })
  }
  for (const step of steps) {
    const proposals = proposalsOpen()
    const proposal = proposals[step.target % Math.max(
      1,
      proposals.length
    )]
    if (step.kind === "NEW" || id_Task === "") jobDone(
      step,
      null,
      false
    )
    else if ((step.kind === "WITHIN" || step.kind === "REVISE") && proposal !== undefined) jobDone(
      step,
      proposal.id,
      step.kind === "REVISE"
    )
    else if (step.kind === "DECIDE" && proposal !== undefined) handled(
      {
        kind: "DECIDE",
        id_Task,
        id_Proposal: proposal.id,
        decision: step.choice % 2 === 0 ? "ACCEPTED" : "REJECTED"
      },
      true
    )
    else if (step.kind === "SETTLE") {
      const stale = headOf()?.stale ?? []
      const stale_Source = stale[step.target % Math.max(
        1,
        stale.length
      )]
      if (stale_Source !== undefined) handled(
        {
          kind: "SETTLE",
          id_Task,
          path,
          source: stale_Source.source,
          way: ([
            "KEEP",
            "TAKE",
            "BOTH"
          ] as const)[step.choice % 3] ?? "KEEP"
        },
        true
      )
    }
    const head = headOf()
    const document = shell.documentOf(path)
    const refusals = refusalsOf__Model({
      model_TextEditor: {
        document: document.text,
        proposed: head?.proposed ?? []
      },
      sources_Around: []
    })
    if (refusals.length > 0) throw new Error(`${name}: after ${step.kind}, the tree refused: ${refusals.map((refusal) => `${refusal.source}: ${refusal.reason}`).join("; ")}; ${JSON.stringify(head?.proposed)}`)
    for (const stale_Source of head?.stale ?? []) {
      for (const change_Stale of stale_Source.changes_Stale) {
        if (changeAt__Id({
          proposed: head?.proposed ?? [],
          id_Text: {
            kind: "CHANGE",
            source: stale_Source.source,
            index: change_Stale.index,
            on: change_Stale.on
          }
        }) === undefined) throw new Error(`${name}: after ${step.kind}, ${stale_Source.source}'s stale entry ${JSON.stringify(change_Stale.on)} ${change_Stale.index} names no change; ${JSON.stringify(head?.proposed)}`)
      }
    }
    const read = modelOf__Saved_Shell({
      saved: JSON.parse(JSON.stringify(savedOf__Model_Shell({
        model_Shell: shell.model_Shell
      })))
    })
    if (read.kind !== "VALID") throw new Error(`${name}: after ${step.kind}, what's kept doesn't read back: ${JSON.stringify(read).slice(
      0,
      600
    )}`)
  }
  return {
    shell,
    id_Task,
    answers
  }
}

const path = "grown.txt"

const textOf = (text: string): _Text_Model_ => ({
  lines: parseTexts_Line(text),
  marks: []
})

interface _Span_Word_ {
  from: number
  to: number
}

// the words of a text, each a run of what isn't a space or a line break, by
// code points
function wordsOf(
  text: string
): Array<_Span_Word_> {
  const codePoints = Array.from(text)
  const spans: Array<_Span_Word_> = []
  let from = -1
  for (const [
    index,
    codePoint
  ] of [
    ...codePoints,
    " "
  ].entries()) {
    const isWord = codePoint !== " " && codePoint !== "\n"
    if (isWord && from < 0) from = index
    if (!isWord && from >= 0) {
      spans.push({
        from,
        to: index
      })
      from = -1
    }
  }
  return spans
}

// where a proposal's own words are in what a job was given, by code points
function spanOf(
  given: _Given_Job_,
  source: string
): _Span_Word_ | undefined {
  const pieces = piecesWith__Sources({
    model_TextEditor: {
      document: given.text_Document,
      proposed: given.proposed
    },
    sources: given.sources,
    isOpen_Start: false,
    isOpen_End: false,
    range: {
      from: {
        line: 0,
        offset: 0
      },
      to: {
        line: given.text_Document.lines.length - 1,
        offset: Array.from(given.text_Document.lines.at(-1) ?? "").length
      }
    }
  })
  let index = 0
  let span: _Span_Word_ | undefined
  for (const piece of pieces) {
    const length = Array.from(piece.text).length
    if (piece.kind === "CHANGE" && piece.source === source) {
      span = {
        from: span?.from ?? index,
        to: index + length
      }
    }
    index = index + length
  }
  return span
}
