import {
  orderOf__Positions,
  landedOf__Move,
  type _Model_TextEditor_,
  type _Change_,
  type _MOVE_Change_,
  type _Position_Text_,
  type _Range_Text_,
  piecesWith__Sources,
  sourcesOf__Proposed,
  textWith__Sources,
  flatOf__Text,
  type _Piece_Applied_
} from "./Model_TextEditor.ts"

export {
  type _Applied_Change_,
  type _Api___grownOf__Frames_,
  grownOf__Frames,
  type _Sourced_Change_,
  type _Api___framesOf__Changes_,
  type _Frame_Drawn_,
  type _End_Drawn_,
  type _Kind_End_Drawn_,
  framesOf__Changes,
  type _Api___linesOf__Span_,
  type _Lines_End_,
  linesOf__Span,
  type _Api___linesOf__Point_,
  linesOf__Point,
  countOf__CodePoints,
  type _Api___linesOf__Landing_,
  linesOf__Landing,
  mergedOf__Frames_Drawn,
  type _Api___indexOf__Sharing_,
  indexOf__Sharing,
  type _Api___isSharing__Frames_,
  isSharing__Frames,
  lineOf__Point,
  type _Api___isAt__Frame_,
  isAt__Frame,
  type _Api___yoursJoinedOf__Frames_,
  yoursJoinedOf__Frames,
  type _Api___joinedOf__Frames_,
  joinedOf__Frames,
  type _Api___proposedOf__Frame_Drawn_,
  type _Proposed_Frame_Drawn_,
  proposedOf__Frame_Drawn,
  type _Api___sourcesOf__Frame_,
  sourcesOf__Frame,
  type _Api___outerOf__Change_,
  outerOf__Change,
  type _Api___isInside__Span_,
  isInside__Span
}

interface _Applied_Change_ extends _Sourced_Change_ {
  isApplied: boolean
}

interface _Api___grownOf__Frames_<Placed extends _Applied_Change_> {
  model_TextEditor: _Model_TextEditor_
  changes_Placed: Array<Placed>
  sources_Applied: Array<string>
  ranges_Frame: Array<_Lines_End_>
  source_Yours: string
}

function grownOf__Frames<Placed extends _Applied_Change_>({
  model_TextEditor,
  changes_Placed,
  sources_Applied,
  ranges_Frame,
  source_Yours
}: _Api___grownOf__Frames_<Placed>): Array<_Frame_Drawn_<Placed>> {
  const framesWith = (ranges_Grown: Array<_Lines_End_>) => framesOf__Changes({
    model_TextEditor,
    changes_Placed,
    sources_Applied,
    ranges_Frame,
    ranges_Grown,
    source_Yours
  })
  const linesOf = (frames_Model: Array<_Frame_Drawn_<Placed>>) => frames_Model.map((frame_Model) => `${frame_Model.first}-${frame_Model.last}`).join(" ")
  const line_Last = model_TextEditor.document.lines.length - 1
  let ranges_Grown: Array<_Lines_End_> = []
  let frames_Model = framesWith(ranges_Grown)
  for (;;) {
    const ranges_More = frames_Model.flatMap((frame_Model) => {
      const lines_Grown = proposedOf__Frame_Drawn({
        model_TextEditor,
        frame_Model,
        changes_Placed,
        sources_Applied
      }).lines_Grown
      return lines_Grown === null
        ? []
        : [
          {
            first: Math.max(
              0,
              lines_Grown.first
            ),
            last: Math.min(
              line_Last,
              lines_Grown.last
            )
          }
        ]
    }).filter((range_More) => range_More.first <= range_More.last)
    if (ranges_More.length === 0) return frames_Model
    const frames_Before = frames_Model
    ranges_Grown = [
      ...ranges_Grown,
      ...ranges_More
    ]
    frames_Model = framesWith(ranges_Grown)
    if (linesOf(frames_Model) === linesOf(frames_Before)) return frames_Model
  }
}

interface _Sourced_Change_ {
  source: string
  change: _Change_
}

interface _Api___framesOf__Changes_<Placed extends _Sourced_Change_> {
  model_TextEditor: _Model_TextEditor_
  changes_Placed: Array<Placed>
  sources_Applied: Array<string>
  ranges_Frame: Array<_Lines_End_>
  ranges_Grown: Array<_Lines_End_>
  source_Yours: string
}

interface _Frame_Drawn_<Placed extends _Sourced_Change_> {
  first: number
  last: number
  ends: Array<_End_Drawn_<Placed>>
}

interface _End_Drawn_<Placed extends _Sourced_Change_> {
  change_Placed: Placed
  kind: _Kind_End_Drawn_
}

type _Kind_End_Drawn_ = "SPAN" | "LANDING"

function framesOf__Changes<Placed extends _Sourced_Change_>({
  model_TextEditor,
  changes_Placed,
  sources_Applied,
  ranges_Frame,
  ranges_Grown,
  source_Yours
}: _Api___framesOf__Changes_<Placed>): Array<_Frame_Drawn_<Placed>> {
  return yoursJoinedOf__Frames({
    frames_Model: mergedOf__Frames_Drawn([
      ...changes_Placed.flatMap((change_Placed): Array<_Frame_Drawn_<Placed>> => {
        const change = change_Placed.change
        return [
          {
            ...linesOf__Span({
              model_TextEditor,
              change,
              sources_Applied
            }),
            ends: [
              {
                change_Placed,
                kind: "SPAN"
              }
            ]
          },
          ...(change.kind === "MOVE"
            ? [
              {
                ...linesOf__Landing({
                  model_TextEditor,
                  change
                }),
                ends: [
                  {
                    change_Placed,
                    kind: "LANDING" as const
                  }
                ]
              }
            ]
            : [])
        ]
      }),
      ...ranges_Frame.map((range_Frame) => ({
        first: range_Frame.first - 1,
        last: range_Frame.last - 1,
        ends: []
      })),
      ...ranges_Grown.map((range_Grown) => ({
        first: range_Grown.first,
        last: range_Grown.last,
        ends: []
      }))
    ]).filter((frame_Model) => frame_Model.ends.length > 0),
    ranges_Frame,
    source_Yours
  })
}

interface _Api___linesOf__Span_ {
  model_TextEditor: _Model_TextEditor_
  change: _Change_
  sources_Applied: Array<string>
}

interface _Lines_End_ {
  first: number
  last: number
}

function linesOf__Span({
  model_TextEditor,
  change,
  sources_Applied
}: _Api___linesOf__Span_): _Lines_End_ {
  const from = change.range.from
  const to = change.range.to
  const text = change.kind === "REPLACE"
    ? flatOf__Text(textWith__Sources({
      model_TextEditor: {
        document: change.next,
        proposed: change.within
      },
      sources: sources_Applied
    }))
    : ""
  if (orderOf__Positions({
    position: from,
    position_Other: to
  }) === 0) return linesOf__Point({
    model_TextEditor,
    at: from,
    text
  })
  const lines_Text = text.split("\n")
  const isBroken = lines_Text.length > 1
  const count_From = countOf__CodePoints(model_TextEditor.document.lines[from.line] ?? "")
  const isUntouched_First = count_From > 0 && from.offset === count_From && to.line > from.line && lines_Text[0] === "" && (isBroken || to.offset === countOf__CodePoints(model_TextEditor.document.lines[to.line] ?? ""))
  const isUntouched_Last = to.offset === 0 && to.line > from.line && lines_Text.at(-1) === "" && (isBroken || from.offset === 0)
  const first = isUntouched_First ? from.line + 1 : from.line
  const last = isUntouched_Last ? to.line - 1 : to.line
  return first > last
    ? {
      first: from.line,
      last: to.line
    }
    : {
      first,
      last
    }
}

interface _Api___linesOf__Point_ {
  model_TextEditor: _Model_TextEditor_
  at: _Position_Text_
  text: string
}

function linesOf__Point({
  model_TextEditor,
  at,
  text
}: _Api___linesOf__Point_): _Lines_End_ {
  if (at.offset === 0 && text.endsWith("\n")) return {
    first: at.line,
    last: at.line - 1
  }
  if (at.offset === countOf__CodePoints(model_TextEditor.document.lines[at.line] ?? "") && text.startsWith("\n")) return {
    first: at.line + 1,
    last: at.line
  }
  return {
    first: at.line,
    last: at.line
  }
}

function countOf__CodePoints(
  text: string
): number {
  return Array.from(text).length
}

interface _Api___linesOf__Landing_ {
  model_TextEditor: _Model_TextEditor_
  change: _MOVE_Change_
}

function linesOf__Landing({
  model_TextEditor,
  change
}: _Api___linesOf__Landing_): _Lines_End_ {
  return linesOf__Point({
    model_TextEditor,
    at: change.at,
    text: landedOf__Move({
      model_TextEditor,
      change
    })
  })
}

function mergedOf__Frames_Drawn<Placed extends _Sourced_Change_>(
  frames_Model: Array<_Frame_Drawn_<Placed>>
): Array<_Frame_Drawn_<Placed>> {
  const frames_Merged: Array<_Frame_Drawn_<Placed>> = []
  for (const frame_Model of frames_Model) {
    let frame_Joined = frame_Model
    let index = indexOf__Sharing({
      frames_Model: frames_Merged,
      frame_Model: frame_Joined
    })
    while (index !== -1) {
      const frame_Sharing = frames_Merged.splice(
        index,
        1
      )[0]
      if (frame_Sharing !== undefined) frame_Joined = joinedOf__Frames({
        frame_Model: frame_Sharing,
        frame_Other: frame_Joined
      })
      index = indexOf__Sharing({
        frames_Model: frames_Merged,
        frame_Model: frame_Joined
      })
    }
    frames_Merged.push(frame_Joined)
  }
  return frames_Merged.toSorted((
    frame_One,
    frame_Other
  ) => frame_One.first - frame_Other.first || frame_One.last - frame_Other.last)
}

interface _Api___indexOf__Sharing_<Placed extends _Sourced_Change_> {
  frames_Model: Array<_Frame_Drawn_<Placed>>
  frame_Model: _Frame_Drawn_<Placed>
}

function indexOf__Sharing<Placed extends _Sourced_Change_>({
  frames_Model,
  frame_Model
}: _Api___indexOf__Sharing_<Placed>): number {
  return frames_Model.findIndex((frame_Other) => isSharing__Frames({
    frame_Model,
    frame_Other
  }))
}

interface _Api___isSharing__Frames_<Placed extends _Sourced_Change_> {
  frame_Model: _Frame_Drawn_<Placed>
  frame_Other: _Frame_Drawn_<Placed>
}

function isSharing__Frames<Placed extends _Sourced_Change_>({
  frame_Model,
  frame_Other
}: _Api___isSharing__Frames_<Placed>): boolean {
  const isPoint = frame_Model.last < frame_Model.first
  const isPoint_Other = frame_Other.last < frame_Other.first
  if (isPoint && isPoint_Other) return frame_Model.first === frame_Other.first || isMeeting__Point({
    frame_Point: frame_Model,
    frame_Other
  })
  if (isPoint) return linesOf__Ends(frame_Model).some((line) => isAt__Frame({
    line,
    frame_Model: frame_Other
  })) || isMeeting__Point({
    frame_Point: frame_Model,
    frame_Other
  })
  if (isPoint_Other) return linesOf__Ends(frame_Other).some((line) => isAt__Frame({
    line,
    frame_Model
  })) || isMeeting__Point({
    frame_Point: frame_Other,
    frame_Other: frame_Model
  })
  return Math.max(
    frame_Model.first,
    frame_Other.first
  ) <= Math.min(
    frame_Model.last,
    frame_Other.last
  ) || isReaching__Frame({
    frame_Model,
    frame_Other
  }) || isReaching__Frame({
    frame_Model: frame_Other,
    frame_Other: frame_Model
  })
}

interface _Api___isMeeting__Point_<Placed extends _Sourced_Change_> {
  frame_Point: _Frame_Drawn_<Placed>
  frame_Other: _Frame_Drawn_<Placed>
}

function isMeeting__Point<Placed extends _Sourced_Change_>({
  frame_Point,
  frame_Other
}: _Api___isMeeting__Point_<Placed>): boolean {
  const positionsOf = (frame_Model: _Frame_Drawn_<Placed>, isPoint: boolean) => frame_Model.ends.flatMap((end_Change) => {
    const change = end_Change.change_Placed.change
    return end_Change.kind === "LANDING" && change.kind === "MOVE"
      ? [
        change.at
      ]
      : isPoint
        ? [
          change.range.from
        ]
        : [
          change.range.from,
          change.range.to
        ]
  })
  const positions_Point = positionsOf(
    frame_Point,
    true
  )
  return positionsOf(
    frame_Other,
    false
  ).some((position) => positions_Point.some((position_Point) => position.line === position_Point.line && position.offset === position_Point.offset))
}

interface _Api___isReaching__Frame_<Placed extends _Sourced_Change_> {
  frame_Model: _Frame_Drawn_<Placed>
  frame_Other: _Frame_Drawn_<Placed>
}

function isReaching__Frame<Placed extends _Sourced_Change_>({
  frame_Model,
  frame_Other
}: _Api___isReaching__Frame_<Placed>): boolean {
  return frame_Model.ends.some((end_Change) => end_Change.kind === "SPAN" && [
    end_Change.change_Placed.change.range.from.line,
    end_Change.change_Placed.change.range.to.line
  ].some((line) => frame_Other.first <= line && line <= frame_Other.last))
}

function lineOf__Point<Placed extends _Sourced_Change_>(
  frame_Model: _Frame_Drawn_<Placed>
): number {
  const end_Change = frame_Model.ends[0]
  const change = end_Change?.change_Placed.change
  return end_Change === undefined || change === undefined
    ? frame_Model.first
    : end_Change.kind === "LANDING" && change.kind === "MOVE"
      ? change.at.line
      : change.range.from.line
}

function linesOf__Ends<Placed extends _Sourced_Change_>(
  frame_Model: _Frame_Drawn_<Placed>
): Array<number> {
  return frame_Model.ends.length === 0
    ? [
      frame_Model.first
    ]
    : frame_Model.ends.map((end_Change) => {
      const change = end_Change.change_Placed.change
      return end_Change.kind === "LANDING" && change.kind === "MOVE"
        ? change.at.line
        : change.range.from.line
    })
}

interface _Api___isAt__Frame_<Placed extends _Sourced_Change_> {
  line: number
  frame_Model: _Frame_Drawn_<Placed>
}

function isAt__Frame<Placed extends _Sourced_Change_>({
  line,
  frame_Model
}: _Api___isAt__Frame_<Placed>): boolean {
  return frame_Model.first <= line && line <= frame_Model.last
}

interface _Api___yoursJoinedOf__Frames_<Placed extends _Sourced_Change_> {
  frames_Model: Array<_Frame_Drawn_<Placed>>
  ranges_Frame: Array<_Lines_End_>
  source_Yours: string
}

function yoursJoinedOf__Frames<Placed extends _Sourced_Change_>({
  frames_Model,
  ranges_Frame,
  source_Yours
}: _Api___yoursJoinedOf__Frames_<Placed>): Array<_Frame_Drawn_<Placed>> {
  const isYours = (frame_Model: _Frame_Drawn_<Placed>): boolean => frame_Model.ends.every((end_Change) => end_Change.change_Placed.source === source_Yours)
  const isHeld = (frame_Model: _Frame_Drawn_<Placed>): boolean => ranges_Frame.some((range_Frame) => range_Frame.first - 1 <= frame_Model.last && frame_Model.first <= range_Frame.last - 1)
  return frames_Model.reduce(
    (
      frames_Joined: Array<_Frame_Drawn_<Placed>>,
      frame_Model
    ) => {
      const frame_Last = frames_Joined.at(-1)
      return frame_Last !== undefined && isYours(frame_Last) && isYours(frame_Model) && frame_Last.last + 1 === frame_Model.first && !(isHeld(frame_Last) && isHeld(frame_Model))
        ? [
          ...frames_Joined.slice(
            0,
            -1
          ),
          joinedOf__Frames({
            frame_Model: frame_Last,
            frame_Other: frame_Model
          })
        ]
        : [
          ...frames_Joined,
          frame_Model
        ]
    },
    []
  )
}

interface _Api___joinedOf__Frames_<Placed extends _Sourced_Change_> {
  frame_Model: _Frame_Drawn_<Placed>
  frame_Other: _Frame_Drawn_<Placed>
}

function joinedOf__Frames<Placed extends _Sourced_Change_>({
  frame_Model,
  frame_Other
}: _Api___joinedOf__Frames_<Placed>): _Frame_Drawn_<Placed> {
  const ends = [
    ...frame_Model.ends,
    ...frame_Other.ends
  ]
  if (frame_Model.last < frame_Model.first) return {
    first: Math.min(
      frame_Other.first,
      frame_Model.first
    ),
    last: Math.max(
      frame_Other.last,
      frame_Model.first - 1
    ),
    ends
  }
  if (frame_Other.last < frame_Other.first) return {
    first: Math.min(
      frame_Model.first,
      frame_Other.first
    ),
    last: Math.max(
      frame_Model.last,
      frame_Other.first - 1
    ),
    ends
  }
  return {
    first: Math.min(
      frame_Model.first,
      frame_Other.first
    ),
    last: Math.max(
      frame_Model.last,
      frame_Other.last
    ),
    ends
  }
}

interface _Api___proposedOf__Frame_Drawn_<Placed extends _Applied_Change_> {
  model_TextEditor: _Model_TextEditor_
  frame_Model: _Frame_Drawn_<Placed>
  changes_Placed: Array<Placed>
  sources_Applied: Array<string>
}

interface _Proposed_Frame_Drawn_ {
  from: _Position_Text_
  to: _Position_Text_
  pieces: Array<_Piece_Applied_>
  text: string
  isBreak_Leading: boolean
  lines_Grown: _Lines_End_ | null
}

function proposedOf__Frame_Drawn<Placed extends _Applied_Change_>({
  model_TextEditor,
  frame_Model,
  changes_Placed,
  sources_Applied
}: _Api___proposedOf__Frame_Drawn_<Placed>): _Proposed_Frame_Drawn_ {
  const isPoint = frame_Model.last < frame_Model.first
  const isEnd_Document = frame_Model.last === model_TextEditor.document.lines.length - 1
  const positions_End = frame_Model.ends.flatMap((end_Drawn) => {
    const change = end_Drawn.change_Placed.change
    return end_Drawn.kind === "LANDING" && change.kind === "MOVE"
      ? [
        change.at
      ]
      : [
        change.range.from,
        change.range.to
      ]
  })
  const from = [
    ...(isPoint
      ? []
      : [
        {
          line: frame_Model.first,
          offset: 0
        }
      ]),
    ...positions_End
  ].reduce((
    position_Least,
    position
  ) => orderOf__Positions({
    position,
    position_Other: position_Least
  }) < 0 ? position : position_Least)
  const to = [
    ...(isPoint
      ? []
      : [
        isEnd_Document
          ? {
            line: frame_Model.last,
            offset: countOf__CodePoints(model_TextEditor.document.lines[frame_Model.last] ?? "")
          }
          : {
            line: frame_Model.last + 1,
            offset: 0
          }
      ]),
    ...positions_End
  ].reduce((
    position_Most,
    position
  ) => orderOf__Positions({
    position,
    position_Other: position_Most
  }) > 0 ? position : position_Most)
  const isPut_At = (position: _Position_Text_) => frame_Model.ends.some((end_Drawn) => {
    const change = end_Drawn.change_Placed.change
    const position_Put = end_Drawn.kind === "LANDING" && change.kind === "MOVE"
      ? change.at
      : orderOf__Positions({
        position: change.range.from,
        position_Other: change.range.to
      }) === 0
        ? change.range.from
        : null
    return position_Put !== null && orderOf__Positions({
      position: position_Put,
      position_Other: position
    }) === 0
  })
  const pieces = piecesWith__Sources({
    model_TextEditor,
    sources: sourcesOf__Frame({
      frame_Model,
      changes_Placed
    }).filter((source) => sources_Applied.includes(source)),
    isOpen_Start: !isPoint && !isPut_At(from),
    isOpen_End: !isPoint && !isEnd_Document && !isPut_At(to),
    range: {
      from,
      to
    }
  })
  const text = pieces.map((piece_Applied) => piece_Applied.text).join("")
  const isBreak_Leading = text.startsWith("\n") && from.line < frame_Model.first
  const text_Inner = isBreak_Leading ? text.slice(1) : text
  return {
    from,
    to,
    pieces,
    text,
    isBreak_Leading,
    lines_Grown: isPoint
      ? text !== "" && (frame_Model.first === from.line ? !text.endsWith("\n") : !text.startsWith("\n"))
        ? {
          first: from.line,
          last: from.line
        }
        : null
      : from.line < frame_Model.first && !isBreak_Leading && (text !== "" || !isEnd_Document)
        ? {
          first: from.line,
          last: frame_Model.last
        }
        : !isEnd_Document && text_Inner !== "" && !text_Inner.endsWith("\n")
          ? {
            first: frame_Model.first,
            last: frame_Model.last + 1
          }
          : null
  }
}

interface _Api___sourcesOf__Frame_<Placed extends _Applied_Change_> {
  frame_Model: _Frame_Drawn_<Placed>
  changes_Placed: Array<Placed>
}

function sourcesOf__Frame<Placed extends _Applied_Change_>({
  frame_Model,
  changes_Placed
}: _Api___sourcesOf__Frame_<Placed>): Array<string> {
  const sourcesWith = (change_Placed: Placed) => [
    change_Placed.source,
    ...change_Placed.change.kind === "REPLACE"
      ? sourcesOf__Proposed(change_Placed.change.within)
      : []
  ]
  return [
    ...new Set([
      ...frame_Model.ends.flatMap((end_Drawn) => sourcesWith(end_Drawn.change_Placed)),
      ...changes_Placed
        .filter((change_Placed) => {
          const change_Outer = outerOf__Change({
            change_Placed,
            changes_Placed
          })
          return change_Outer !== null && change_Outer.change.kind === "MOVE" && frame_Model.ends.some((end_Drawn) => end_Drawn.kind === "LANDING" && end_Drawn.change_Placed.source === change_Outer.source)
        })
        .flatMap((change_Placed) => sourcesWith(change_Placed))
    ])
  ]
}

interface _Api___outerOf__Change_<Placed extends _Applied_Change_> {
  change_Placed: Placed
  changes_Placed: Array<Placed>
}

function outerOf__Change<Placed extends _Applied_Change_>({
  change_Placed,
  changes_Placed
}: _Api___outerOf__Change_<Placed>): Placed | null {
  const range = change_Placed.change.range
  return changes_Placed
    .filter((change_Other) => change_Other.isApplied && change_Other.source !== change_Placed.source && isInside__Span({
      range,
      range_Outer: change_Other.change.range
    }))
    .reduce<Placed | null>(
      (
        change_Innermost,
        change_Other
      ) => change_Innermost === null || orderOf__Positions({
        position: change_Other.change.range.from,
        position_Other: change_Innermost.change.range.from
      }) > 0
        ? change_Other
        : change_Innermost,
      null
    )
}

interface _Api___isInside__Span_ {
  range: _Range_Text_
  range_Outer: _Range_Text_
}

function isInside__Span({
  range,
  range_Outer
}: _Api___isInside__Span_): boolean {
  const order_From = orderOf__Positions({
    position: range_Outer.from,
    position_Other: range.from
  })
  const order_To = orderOf__Positions({
    position: range.to,
    position_Other: range_Outer.to
  })
  return orderOf__Positions({
    position: range.from,
    position_Other: range.to
  }) === 0
    ? order_From < 0 && orderOf__Positions({
      position: range.from,
      position_Other: range_Outer.to
    }) < 0
    : order_From <= 0 && order_To <= 0 && !(order_From === 0 && order_To === 0)
}
