import fc from "fast-check"
import {
  parseModel_TextEditor,
  type _Model_TextEditor_,
  type _Change_Host_,
  type _Reading_Change_,
  type _Changes_Host_,
  type _Position_Text_
} from "../source/core/documents/Model_TextEditor.ts"
import {
  viewModelOf__Model,
  type _Proposal_Host_
} from "../source/ui/editor/Projection_TextEditor.ts"
import { MODULE_READING_TEXT } from "../source/ui/editor/readings/text.ts"
import {
  MODULE_PLAINTEXT,
  type _ViewModel_TextEditor_,
  type _Decision_Proposal_
} from "../source/ui/editor/ViewModel_TextEditor.ts"
import { ACTIONS_REVIEW } from "../source/ui/host/index.ts"

export {
  type _Proposed_Model_,
  modelsProposed,
  viewModelOf__Proposed,
  SOURCE_YOURS
}

// what the fuzzing of the editor's model draws on: documents and the
// proposals over them, small and tricky, so every case is quick and every
// shape comes up. A document a few short lines, empty ones among them,
// words, spaces, an accented letter and an emoji of two code points; over
// it, up to two proposals, each in any decision, and yours, each with a
// change or two: a stretch replaced, anywhere, its words maybe running over
// a line break, or nothing, or whole lines moved elsewhere; now and then a
// third threaded through one of theirs, a change stated on the text a
// replacement puts in. Only what the
// editor can come to hold: what the model's own parser refuses, changes
// crossing, isn't a case; nor two sources' replacements overlapping, as
// none is ever written into another's words, though one may sit inside
// what a move carries; nor a change of nothing to nothing but yours, as
// only a change of yours goes back to what the document says, drawn as
// nothing while the caret's in it; nor a move of yours, as what you type
// only ever replaces. Yours is listed first among the proposals, open, with
// changes or none, as a host lists it in a task

const SOURCE_YOURS = "yours"

interface _Proposed_Model_ {
  model_TextEditor: _Model_TextEditor_
  proposals: Array<_Proposal_Host_>
}

const lineOfText = fc.array(
  fc.constantFrom(
    "a",
    "b",
    " ",
    "é",
    "👍🏽"
  ),
  {
    maxLength: 5
  }
).map((units) => units.join(""))

const textNext = fc.array(
  fc.constantFrom(
    "x",
    "y",
    " ",
    "\n"
  ),
  {
    maxLength: 4
  }
).map((units) => units.join(""))

const decisions: Array<_Decision_Proposal_> = [
  "OPEN",
  "ACCEPTED",
  "REJECTED",
  "WITHDRAWN"
]

interface _Api___changeOf__Lines_ {
  lines: Array<string>
}

// a change over the document's lines: a stretch replaced, read as edited
// or as rewritten, or whole lines moved before another line
function changeOf__Lines({
  lines
}: _Api___changeOf__Lines_): fc.Arbitrary<_Change_Host_> {
  const position = fc.nat({
    max: lines.length - 1
  }).chain((line) => fc.nat({
    max: Array.from(lines[line] ?? "").length
  }).map((offset) => ({
    line,
    offset
  })))
  const replaced = fc.tuple(
    position,
    position,
    textNext,
    fc.constantFrom<_Reading_Change_>(
      "EDITED",
      "REWRITTEN"
    )
  ).map(([one, other, next, reading]): _Change_Host_ => {
    const isOrdered = one.line < other.line || (one.line === other.line && one.offset <= other.offset)
    return {
      boxed: { kind: "COMPARED" as const },
      kind: "REPLACE",
      reading,
      within: [],
      range: {
        from: isOrdered ? one : other,
        to: isOrdered ? other : one
      },
      multilineText: next,
      marks: []
    }
  })
  if (lines.length < 3) return replaced
  const moved = fc.tuple(
    fc.nat({
      max: lines.length - 2
    }),
    fc.nat({
      max: lines.length - 2
    }),
    fc.nat({
      max: lines.length - 1
    })
  ).filter(([first, last, at]) => first <= last && (at <= first || at > last + 1)).map(([first, last, at]): _Change_Host_ => ({
    kind: "MOVE",
    range: {
      from: {
        line: first,
        offset: 0
      },
      to: {
        line: last + 1,
        offset: 0
      }
    },
    at: {
      line: at,
      offset: 0
    }
  }))
  return fc.oneof(
    {
      arbitrary: replaced,
      weight: 4
    },
    {
      arbitrary: moved,
      weight: 1
    }
  )
}

// a document and the proposals over it, as the editor's model, refused
// ones left out
interface _Range_Flat_ {
  from: number
  to: number
}

// whether two ranges overlap, more than meeting at an end; an empty one
// overlaps another it's strictly inside
function isOverlapping__Ranges(
  one: _Range_Flat_,
  other: _Range_Flat_
): boolean {
  return one.from < other.to && other.from < one.to || (one.from === one.to && other.from < one.from && one.from < other.to) || (other.from === other.to && one.from < other.from && other.from < one.to)
}

interface _Api___isWritable__Changes_ {
  lines: Array<string>
  proposed: Array<_Changes_Host_>
}

// whether the editor could come to hold these changes
function isWritable__Changes({
  lines,
  proposed
}: _Api___isWritable__Changes_): boolean {
  const indexOf = (position: _Position_Text_) => lines.slice(
    0,
    position.line
  ).reduce(
    (index, line) => index + Array.from(line).length + 1,
    position.offset
  )
  const replaced = proposed.flatMap((changes_Source) => changes_Source.changes.flatMap((change) => change.kind !== "REPLACE"
    ? []
    : [
      {
        source: changes_Source.source,
        range: {
          from: indexOf(change.range.from),
          to: indexOf(change.range.to)
        },
        isNothing: change.multilineText === "" && indexOf(change.range.from) === indexOf(change.range.to)
      }
    ]))
  return proposed.every((changes_Source) => changes_Source.source !== SOURCE_YOURS || changes_Source.changes.every((change) => change.kind === "REPLACE")) && replaced.every((one) => (!one.isNothing || one.source === SOURCE_YOURS) && replaced.every((other) => one.source === other.source || !isOverlapping__Ranges(
    one.range,
    other.range
  )))
}

// a proposal threaded through another's, now and then: a change stated on
// the text one of the others' replacements puts in, another proposal's, in
// any decision, read as edited, applying only with the change it's within
const SOURCE_THREADED = "p3"

interface _Thread_Drawn_ {
  decision: _Decision_Proposal_
  outer: number
  at: number
  length: number
  text: string
}

const threadDrawn: fc.Arbitrary<_Thread_Drawn_> = fc.record({
  decision: fc.constantFrom(...decisions),
  outer: fc.nat({
    max: 5
  }),
  at: fc.nat({
    max: 8
  }),
  length: fc.nat({
    max: 3
  }),
  text: textNext
})

interface _Api___threadedOf_ {
  proposed: Array<_Changes_Host_>
  thread: _Thread_Drawn_ | null
}

// the changes with the thread stated on one of the proposals' replacements,
// yours not among them, where there's one, and it changes something
function threadedOf({
  proposed,
  thread
}: _Api___threadedOf_): Array<_Changes_Host_> {
  const outers = proposed.flatMap((changes_Source, index_Source) => changes_Source.source === SOURCE_YOURS
    ? []
    : changes_Source.changes.flatMap((change, index_Change) => change.kind === "REPLACE"
      ? [
        {
          index_Source,
          index_Change,
          change
        }
      ]
      : []))
  const outer = thread === null ? undefined : outers[thread.outer % Math.max(
    1,
    outers.length
  )]
  if (thread === null || outer === undefined) return proposed
  const codePoints = Array.from(outer.change.multilineText)
  const from = thread.at % (codePoints.length + 1)
  const to = Math.min(
    codePoints.length,
    from + thread.length
  )
  if (from === to && thread.text === "") return proposed
  const positionOf = (index: number) => {
    const before = codePoints.slice(
      0,
      index
    ).join("").split("\n")
    return {
      line: before.length - 1,
      offset: Array.from(before.at(-1) ?? "").length
    }
  }
  return proposed.map((changes_Source, index_Source) => index_Source !== outer.index_Source
    ? changes_Source
    : {
      source: changes_Source.source,
      changes: changes_Source.changes.map((change, index_Change) => index_Change !== outer.index_Change || change.kind !== "REPLACE"
        ? change
        : {
          ...change,
          within: [
            {
              source: SOURCE_THREADED,
              changes: [
                {
                  boxed: { kind: "COMPARED" as const },
                  kind: "REPLACE",
                  reading: "EDITED",
                  within: [],
                  range: {
                    from: positionOf(from),
                    to: positionOf(to)
                  },
                  multilineText: thread.text,
                  marks: []
                }
              ]
            }
          ]
        })
    })
}

const modelsProposed: fc.Arbitrary<_Proposed_Model_> = fc.array(
  lineOfText,
  {
    minLength: 1,
    maxLength: 6
  }
).chain((lines) => fc.tuple(
  fc.constant(lines),
  fc.array(
    fc.tuple(
      fc.constantFrom(
        "p1",
        "p2",
        SOURCE_YOURS
      ),
      fc.constantFrom(...decisions),
      fc.array(
        changeOf__Lines({
          lines
        }),
        {
          minLength: 1,
          maxLength: 2
        }
      )
    ),
    {
      maxLength: 3
    }
  ),
  fc.option(threadDrawn)
)).map(([lines, sources, thread]): _Proposed_Model_ | null => {
  const sources_Unique = sources.filter((source, index) => sources.findIndex((source_Other) => source_Other[0] === source[0]) === index)
  const proposed: Array<_Changes_Host_> = threadedOf({
    proposed: sources_Unique.flatMap(([source, _decision, changes]) => {
      const [
        change_First,
        ...changes_Rest
      ] = changes.toSorted((one, other) => one.range.from.line - other.range.from.line || one.range.from.offset - other.range.from.offset)
      return change_First === undefined
        ? []
        : [
          {
            source,
            changes: [
              change_First,
              ...changes_Rest
            ]
          }
        ]
    }),
    thread
  })
  const decisions_Threaded = thread === null || !proposed.some((changes_Source) => changes_Source.changes.some((change) => change.kind === "REPLACE" && change.within.length > 0))
    ? []
    : [
      [
        SOURCE_THREADED,
        thread.decision,
        []
      ] as const
    ]
  if (!isWritable__Changes({
    lines,
    proposed
  })) return null
  const result = parseModel_TextEditor({
    multilineText: lines.join("\n"),
    marks: [],
    proposed
  })
  return result.kind === "REFUSED"
    ? null
    : {
      model_TextEditor: result.model_TextEditor,
      proposals: [
        [
          SOURCE_YOURS,
          "OPEN" as const
        ] as const,
        ...sources_Unique.filter(([source]) => source !== SOURCE_YOURS),
        ...decisions_Threaded
      ].map(([source, decision]) => ({
        source,
        title: source,
        state: decision,
        effect: {
          kind: "CHANGE" as const
        },
        status: "",
        rationale: "",
        requests: [],
        actions: ACTIONS_REVIEW,
        attributes: {},
        questions: []
      }))
    }
}).filter((proposed_Model): proposed_Model is _Proposed_Model_ => proposed_Model !== null)

// the editor's view model of a proposed model, as a host would show it
function viewModelOf__Proposed(
  proposed_Model: _Proposed_Model_
): _ViewModel_TextEditor_ {
  return viewModelOf__Model({
    isListening_Agent: false,
    isShown_Board: false,
    state_Program: "RUNNING",
    toasts: [],
    model_TextEditor: proposed_Model.model_TextEditor,
    name_Document: "fuzzed.txt",
    proposals: proposed_Model.proposals,
    source_Yours: SOURCE_YOURS,
    rounds_Landed: [],
    mode: {
      kind: "MANUAL"
    },
    tasks: [],
    files: [],
    ranges_Frame: [],
    reshapes_Frame: [],
    module_Language: MODULE_PLAINTEXT,
    module_Reading: MODULE_READING_TEXT,
    notice: {
      kind: "NONE"
    }
  })
}
