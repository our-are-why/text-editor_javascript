import {
  opsOf__Lines,
  type _Reading_Change_,
  type _Range_Text_,
  type _Text_Model_,
  type _Position_Text_,
  type _Boxed_Change_,
  type _Box_Change_,
  type _Kind_Box_,
  BOXED_UNREAD,
  VERSION_BOXES
} from "./Model_TextEditor.ts"
import { narrowedOf__Run } from "./Model_Documents.ts"
import { countOf__CodePoints } from "./Frames_TextEditor.ts"
import {
  type _Reading_Structure_,
  type _Slot_Structure_,
  type _Side_Part_,
  type _Role_Part_
} from "./Structure_Documents.ts"

export {
  type _Unit_Reading_,
  type _Lines_Unit_,
  type _Api___unitsOf__Lines_,
  unitsOf__Lines,
  type _Api___issuesOf__Units_,
  issuesOf__Units,
  nameOf__Lines_Unit,
  type _Api___keptOf__Units_,
  type _Pair_Kept_,
  keptOf__Units,
  type _Api___composedOf__Units_,
  composedOf__Units,
  aloneOf__Units,
  type _Api___changesOf__Units_,
  type _Change_Unit_,
  changesOf__Units,
  type _Api___changesOf__Reading_,
  type _Changes_Reading_,
  changesOf__Reading,
  type _Api___boxedOf__Span_,
  boxedOf__Span
}

interface _Unit_Reading_ {
  before: _Lines_Unit_
  after: _Lines_Unit_
  reading: _Reading_Change_
}

interface _Lines_Unit_ {
  first: number
  last: number
}

interface _Api___unitsOf__Lines_ {
  lines_Before: Array<string>
  lines_After: Array<string>
}

function unitsOf__Lines({
  lines_Before,
  lines_After
}: _Api___unitsOf__Lines_): Array<_Unit_Reading_> {
  const ops = opsOf__Lines({
    lines_Before,
    lines_After
  })
  const units: Array<_Unit_Reading_> = []
  let line_Before = 0
  let line_After = 0
  let unit_Open: _Unit_Reading_ | null = null
  for (const op of ops) {
    if (op.kind === "KEEP") {
      if (unit_Open !== null) units.push(unit_Open)
      unit_Open = null
      line_Before = (op.line_Before ?? line_Before) + 1
      line_After = (op.line_After ?? line_After) + 1
      continue
    }
    unit_Open ??= {
      before: {
        first: line_Before,
        last: line_Before - 1
      },
      after: {
        first: line_After,
        last: line_After - 1
      },
      reading: "EDITED"
    }
    if (op.line_Before !== null) {
      unit_Open.before.last = op.line_Before
      line_Before = op.line_Before + 1
    }
    if (op.line_After !== null) {
      unit_Open.after.last = op.line_After
      line_After = op.line_After + 1
    }
  }
  if (unit_Open !== null) units.push(unit_Open)
  return units
}

interface _Api___issuesOf__Units_ {
  units: Array<_Unit_Reading_>
  lines_Before: Array<string>
  lines_After: Array<string>
}

function issuesOf__Units({
  units,
  lines_Before,
  lines_After
}: _Api___issuesOf__Units_): Array<string> {
  const issues_Bounds = units.flatMap((unit) => [
    ...isWithin__Lines({
      lines: unit.before,
      count: lines_Before.length
    })
      ? []
      : [`${nameOf__Lines_Unit(unit.before)} isn't lines of the file as you were given it, 1 to ${lines_Before.length}`],
    ...isWithin__Lines({
      lines: unit.after,
      count: lines_After.length
    })
      ? []
      : [`${nameOf__Lines_Unit(unit.after)} isn't lines of your copy, 1 to ${lines_After.length}`],
    ...unit.before.last < unit.before.first && unit.after.last < unit.after.first
      ? [`a unit ${nameOf__Lines_Unit(unit.before)} has no lines either side`]
      : []
  ])
  if (issues_Bounds.length > 0) return issues_Bounds
  const units_Ordered = orderedOf__Units(units)
  const breaks = breaksOf__Units({
    units: units_Ordered,
    count_Before: lines_Before.length,
    count_After: lines_After.length
  })
  const issues: Array<string> = []
  let line_Before = 0
  let line_After = 0
  for (const [
    index,
    unit
  ] of units_Ordered.entries()) {
    if (unit.before.first < line_Before || unit.after.first < line_After) {
      issues.push(`the unit at ${nameOf__Lines_Unit(unit.before)} overlaps another, or comes out of order in your copy, at ${nameOf__Lines_Unit(unit.after)}: units don't overlap, and are in the same order either side`)
      line_Before = Math.max(
        line_Before,
        unit.before.last + 1
      )
      line_After = Math.max(
        line_After,
        unit.after.last + 1
      )
      continue
    }
    issues.push(...issuesOf__Kept({
      lines_Before,
      lines_After,
      from_Before: line_Before,
      to_Before: unit.before.first,
      from_After: line_After,
      to_After: unit.after.first
    }))
    const text_Before = lines_Before.slice(
      unit.before.first,
      unit.before.last + 1
    ).join("\n")
    const text_After = lines_After.slice(
      unit.after.first,
      unit.after.last + 1
    ).join("\n")
    const isEmpty_Before = unit.before.last < unit.before.first
    const isEmpty_After = unit.after.last < unit.after.first
    if (isEmpty_Before === isEmpty_After && text_Before === text_After) issues.push(`the unit at ${nameOf__Lines_Unit(unit.before)} changes nothing: its lines are the same in your copy`)
    if (breaks[index] === "UNPLACEABLE") issues.push(`the unit at ${nameOf__Lines_Unit(unit.before)} takes out or puts in whole lines with no line beside it either side to take a line break from: read it with the unit next to it, as one`)
    line_Before = unit.before.last + 1
    line_After = unit.after.last + 1
  }
  issues.push(...issuesOf__Kept({
    lines_Before,
    lines_After,
    from_Before: line_Before,
    to_Before: lines_Before.length,
    from_After: line_After,
    to_After: lines_After.length
  }))
  return issues
}

interface _Api___isWithin__Lines_ {
  lines: _Lines_Unit_
  count: number
}

function orderedOf__Units(
  units: Array<_Unit_Reading_>
): Array<_Unit_Reading_> {
  return units.toSorted((
    unit,
    unit_Other
  ) => unit.before.first - unit_Other.before.first || unit.after.first - unit_Other.after.first)
}

interface _Api___breaksOf__Units_ {
  units: Array<_Unit_Reading_>
  count_Before: number
  count_After: number
}

type _Break_Unit_ = "NONE" | "TRAILING" | "LEADING" | "UNPLACEABLE"

function breaksOf__Units({
  units,
  count_Before,
  count_After
}: _Api___breaksOf__Units_): Array<_Break_Unit_> {
  const runs: Array<Array<number>> = []
  for (const [
    index,
    unit
  ] of units.entries()) {
    const unit_Before = units[index - 1]
    const run = runs.at(-1)
    if (run !== undefined && unit_Before !== undefined && unit.before.first === unit_Before.before.last + 1 && unit.after.first === unit_Before.after.last + 1) run.push(index)
    else runs.push([
      index
    ])
  }
  const breaks: Array<_Break_Unit_> = units.map(() => "NONE")
  for (const run of runs) {
    const indexes_Empty = run.filter((index) => {
      const unit = units[index]
      return unit !== undefined && (unit.before.last < unit.before.first || unit.after.last < unit.after.first)
    })
    const isTrailing = indexes_Empty.every((index) => {
      const unit = units[index]
      return unit !== undefined && unit.before.last + 1 < count_Before && unit.after.last + 1 < count_After
    })
    const isLeading = indexes_Empty.every((index) => {
      const unit = units[index]
      return unit !== undefined && unit.before.first > 0 && unit.after.first > 0
    })
    for (const index of indexes_Empty) breaks[index] = isTrailing ? "TRAILING" : isLeading ? "LEADING" : "UNPLACEABLE"
  }
  return breaks
}

function isWithin__Lines({
  lines,
  count
}: _Api___isWithin__Lines_): boolean {
  return Number.isInteger(lines.first) && Number.isInteger(lines.last) && lines.first >= 0 && lines.last >= lines.first - 1 && lines.last < count && lines.first <= count
}

interface _Api___issuesOf__Kept_ {
  lines_Before: Array<string>
  lines_After: Array<string>
  from_Before: number
  to_Before: number
  from_After: number
  to_After: number
}

function issuesOf__Kept({
  lines_Before,
  lines_After,
  from_Before,
  to_Before,
  from_After,
  to_After
}: _Api___issuesOf__Kept_): Array<string> {
  if (to_Before - from_Before !== to_After - from_After) {
    return [
      `lines no unit holds are ${to_Before - from_Before} as you were given them, ${nameOf__Lines_Unit({
        first: from_Before,
        last: to_Before - 1
      })}, and ${to_After - from_After} in your copy, ${nameOf__Lines_Unit({
        first: from_After,
        last: to_After - 1
      })}: a line that changed is in no unit`
    ]
  }
  const index_Differing = lines_Before.slice(
    from_Before,
    to_Before
  ).findIndex((line, index) => line !== lines_After[from_After + index])
  return index_Differing === -1
    ? []
    : [`line ${from_Before + index_Differing + 1}, as you were given it, changed as line ${from_After + index_Differing + 1} of your copy, but it's in no unit`]
}

function nameOf__Lines_Unit(
  lines: _Lines_Unit_
): string {
  return lines.last < lines.first
    ? `before line ${lines.first + 1}`
    : lines.first === lines.last
      ? `line ${lines.first + 1}`
      : `lines ${lines.first + 1}–${lines.last + 1}`
}

interface _Api___keptOf__Units_ {
  units: Array<_Unit_Reading_>
  count_Before: number
}

type _Pair_Kept_ = [
  number,
  number
]

function keptOf__Units({
  units,
  count_Before
}: _Api___keptOf__Units_): Array<_Pair_Kept_> {
  const units_Ordered = orderedOf__Units(units)
  const pairs: Array<_Pair_Kept_> = []
  let line_Before = 0
  let line_After = 0
  for (const unit of [
    ...units_Ordered,
    null
  ]) {
    const to_Before = unit === null ? count_Before : unit.before.first
    for (let line = line_Before; line < to_Before; line = line + 1) pairs.push([
      line,
      line_After + line - line_Before
    ])
    if (unit === null) break
    line_After = unit.after.last + 1
    line_Before = unit.before.last + 1
  }
  return pairs
}

interface _Api___composedOf__Units_ {
  units_First: Array<_Unit_Reading_>
  units_Second: Array<_Unit_Reading_>
  lines_Before: Array<string>
  lines_Middle: Array<string>
  lines_After: Array<string>
}

function composedOf__Units({
  units_First,
  units_Second,
  lines_Before,
  lines_Middle,
  lines_After
}: _Api___composedOf__Units_): Array<_Unit_Reading_> {
  const middleOf = new Map(keptOf__Units({
    units: units_First,
    count_Before: lines_Before.length
  }))
  const afterOf = new Map(keptOf__Units({
    units: units_Second,
    count_Before: lines_Middle.length
  }))
  const pairs = [
    ...[...middleOf].flatMap(([
      line_Before,
      line_Middle
    ]): Array<_Pair_Kept_> => {
      const line_After = afterOf.get(line_Middle)
      return line_After === undefined
        ? []
        : [
          [
            line_Before,
            line_After
          ]
        ]
    }),
    [
      lines_Before.length,
      lines_After.length
    ] as _Pair_Kept_
  ]
  const units: Array<_Unit_Reading_> = []
  let line_Before = 0
  let line_After = 0
  for (const [
    line_Before_Kept,
    line_After_Kept
  ] of pairs) {
    const unit: _Unit_Reading_ = {
      before: {
        first: line_Before,
        last: line_Before_Kept - 1
      },
      after: {
        first: line_After,
        last: line_After_Kept - 1
      },
      reading: units_Second.some((unit_Second) => unit_Second.reading === "REWRITTEN" && unit_Second.after.first <= line_After_Kept - 1 && line_After <= unit_Second.after.last) ? "REWRITTEN" : "EDITED"
    }
    const isChanged = lines_Before.slice(
      unit.before.first,
      unit.before.last + 1
    ).join("\n") !== lines_After.slice(
      unit.after.first,
      unit.after.last + 1
    ).join("\n") || (unit.before.last < unit.before.first) !== (unit.after.last < unit.after.first)
    if ((unit.before.last >= unit.before.first || unit.after.last >= unit.after.first) && isChanged) units.push(unit)
    line_Before = line_Before_Kept + 1
    line_After = line_After_Kept + 1
  }
  return units
}

function aloneOf__Units(
  units: Array<_Unit_Reading_>
): Array<_Unit_Reading_> {
  let count_Grown = 0
  return orderedOf__Units(units).map((unit) => {
    const first = unit.before.first + count_Grown
    count_Grown = count_Grown + (unit.after.last - unit.after.first) - (unit.before.last - unit.before.first)
    return {
      ...unit,
      after: {
        first,
        last: first + unit.after.last - unit.after.first
      }
    }
  })
}

interface _Api___changesOf__Units_ {
  text_Before: _Text_Model_
  text_After: _Text_Model_
  units: Array<_Unit_Reading_>
}

interface _Change_Unit_ {
  unit: _Unit_Reading_
  range_Before: _Range_Text_
  range_After: _Range_Text_
}

function changesOf__Units({
  text_Before,
  text_After,
  units
}: _Api___changesOf__Units_): Array<_Change_Unit_> {
  const lines_Before = text_Before.lines.map((line) => `${line}`)
  const lines_After = text_After.lines.map((line) => `${line}`)
  const units_Ordered = orderedOf__Units(units)
  const breaks = breaksOf__Units({
    units: units_Ordered,
    count_Before: lines_Before.length,
    count_After: lines_After.length
  })
  return units_Ordered.flatMap((
    unit,
    index
  ) => {
    const ranges = rangesOf__Unit({
      unit,
      break_Unit: breaks[index] ?? "NONE",
      lines_Before,
      lines_After
    })
    if (unit.reading === "REWRITTEN") {
      return [
        {
          unit,
          range_Before: ranges.before,
          range_After: ranges.after
        }
      ]
    }
    return narrowedOf__Run({
      run: {
        kind: "CHANGED",
        range_Before: ranges.before,
        range_After: ranges.after
      },
      text_Before,
      text_After
    }).flatMap((run) => run.kind === "CHANGED"
      ? [
        {
          unit,
          range_Before: run.range_Before,
          range_After: run.range_After
        }
      ]
      : [])
  })
}

interface _Api___rangesOf__Unit_ {
  unit: _Unit_Reading_
  break_Unit: _Break_Unit_
  lines_Before: Array<string>
  lines_After: Array<string>
}

interface _Ranges_Unit_ {
  before: _Range_Text_
  after: _Range_Text_
}

function rangesOf__Unit({
  unit,
  break_Unit,
  lines_Before,
  lines_After
}: _Api___rangesOf__Unit_): _Ranges_Unit_ {
  const isBreak_Leading = break_Unit === "LEADING"
  const isBreak_Trailing = break_Unit === "TRAILING"
  return {
    before: rangeOf__Lines({
      lines: lines_Before,
      unit_Lines: unit.before,
      isBreak_Leading,
      isBreak_Trailing
    }),
    after: rangeOf__Lines({
      lines: lines_After,
      unit_Lines: unit.after,
      isBreak_Leading,
      isBreak_Trailing
    })
  }
}

interface _Api___rangeOf__Lines_ {
  lines: Array<string>
  unit_Lines: _Lines_Unit_
  isBreak_Leading: boolean
  isBreak_Trailing: boolean
}

function rangeOf__Lines({
  lines,
  unit_Lines,
  isBreak_Leading,
  isBreak_Trailing
}: _Api___rangeOf__Lines_): _Range_Text_ {
  const endOf = (line: number): _Position_Text_ => ({
    line,
    offset: countOf__CodePoints(lines[line] ?? "")
  })
  const isEmpty = unit_Lines.last < unit_Lines.first
  if (isBreak_Leading) {
    return {
      from: endOf(unit_Lines.first - 1),
      to: isEmpty ? endOf(unit_Lines.first - 1) : endOf(unit_Lines.last)
    }
  }
  const from: _Position_Text_ = {
    line: unit_Lines.first,
    offset: 0
  }
  if (isBreak_Trailing) {
    return {
      from,
      to: isEmpty
        ? from
        : {
          line: unit_Lines.last + 1,
          offset: 0
        }
    }
  }
  return {
    from,
    to: endOf(unit_Lines.last)
  }
}

interface _Api___changesOf__Reading_ {
  text_Before: _Text_Model_
  text_After: _Text_Model_
  reading: _Reading_Structure_
}

type _Changes_Reading_ = _READ_Changes_Reading_ | _UNREAD_Changes_Reading_

interface __BASE_Changes_Reading_<Kind extends string> {
  kind: Kind
}

interface _READ_Changes_Reading_ extends __BASE_Changes_Reading_<"READ"> {
  changes: Array<_Change_Unit_>
}

interface _UNREAD_Changes_Reading_ extends __BASE_Changes_Reading_<"UNREAD"> {}

function changesOf__Reading({
  text_Before,
  text_After,
  reading
}: _Api___changesOf__Reading_): _Changes_Reading_ {
  const side_Before = sideOf__Reading({
    text: text_Before,
    reading,
    side: "BEFORE"
  })
  const side_After = sideOf__Reading({
    text: text_After,
    reading,
    side: "AFTER"
  })
  if (side_Before.outside.length !== side_After.outside.length || side_Before.outside.some((index, position) => side_Before.chars[index] !== side_After.chars[side_After.outside[position]!])) {
    return {
      kind: "UNREAD"
    }
  }
  const cuts: Array<_Cut_Region_> = []
  for (let gap = 0; gap <= side_Before.outside.length; gap += 1) {
    let from_Before = gap === 0 ? 0 : side_Before.outside[gap - 1]! + 1
    let to_Before = gap === side_Before.outside.length ? side_Before.chars.length : side_Before.outside[gap]!
    let from_After = gap === 0 ? 0 : side_After.outside[gap - 1]! + 1
    let to_After = gap === side_After.outside.length ? side_After.chars.length : side_After.outside[gap]!
    while (from_Before < to_Before && from_After < to_After && side_Before.chars[from_Before] === side_After.chars[from_After] && side_Before.units[from_Before] === -1 && side_After.units[from_After] === -1) {
      from_Before += 1
      from_After += 1
    }
    while (to_Before > from_Before && to_After > from_After && side_Before.chars[to_Before - 1] === side_After.chars[to_After - 1] && side_Before.units[to_Before - 1] === -1 && side_After.units[to_After - 1] === -1) {
      to_Before -= 1
      to_After -= 1
    }
    cuts.push(...cutOf__Region({
      side_Before,
      side_After,
      from_Before,
      to_Before,
      from_After,
      to_After,
      reading
    }))
  }
  return {
    kind: "READ",
    changes: joinedOf__Slots({
      cuts,
      slots: reading.slots,
      chars_Before: side_Before.chars,
      chars_After: side_After.chars
    }).map((cut) => changeOf__Cut({
      cut,
      side_Before,
      side_After
    }))
  }
}

interface _Side_Reading_ {
  chars: Array<string>
  units: Int32Array
  outside: Array<number>
  starts: Array<number>
}

interface _Api___sideOf__Reading_ {
  text: _Text_Model_
  reading: _Reading_Structure_
  side: "BEFORE" | "AFTER"
}

function sideOf__Reading({
  text,
  reading,
  side
}: _Api___sideOf__Reading_): _Side_Reading_ {
  const lines = text.lines.map((line) => `${line}`)
  const chars = [...lines.join("\n")]
  const units = new Int32Array(chars.length).fill(-1)
  reading.units.forEach((unit, index) => {
    for (const part of unit.parts) {
      if (part.side !== side) continue
      for (let position = part.from; position < part.to; position += 1) units[position] = index
    }
  })
  const starts: Array<number> = []
  let start = 0
  for (const line of lines) {
    starts.push(start)
    start += countOf__CodePoints(line) + 1
  }
  return {
    chars,
    units,
    outside: chars.flatMap((char, index) => units[index] === -1 && !REGEXP_SPACE.test(char) ? [index] : []),
    starts
  }
}

const REGEXP_SPACE = /^\s$/u

interface _Api___cutOf__Region_ {
  side_Before: _Side_Reading_
  side_After: _Side_Reading_
  from_Before: number
  to_Before: number
  from_After: number
  to_After: number
  reading: _Reading_Structure_
}

interface _Cut_Region_ {
  span_Before: _Span_Side_
  span_After: _Span_Side_
  reading: _Reading_Change_
}

interface _Segment_Region_ {
  unit: number
  from: number
  to: number
}

function cutOf__Region({
  side_Before,
  side_After,
  from_Before,
  to_Before,
  from_After,
  to_After,
  reading
}: _Api___cutOf__Region_): Array<_Cut_Region_> {
  const segments_Before = segmentsOf__Region({
    units: side_Before.units,
    from: from_Before,
    to: to_Before
  })
  const segments_After = segmentsOf__Region({
    units: side_After.units,
    from: from_After,
    to: to_After
  })
  const lastOf = (
    segments: Array<_Segment_Region_>,
    unit: number
  ): number => segments.findLastIndex((segment) => segment.unit === unit)
  const groups: Array<{
    first_Before: number
    end_Before: number
    first_After: number
    end_After: number
  }> = []
  let index_Before = 0
  let index_After = 0
  while (index_Before < segments_Before.length || index_After < segments_After.length) {
    let end_Before = index_Before
    let end_After = index_After
    const seed = () => {
      if (end_Before < segments_Before.length) end_Before += 1
      else end_After += 1
    }
    seed()
    while ((segments_Before[end_Before - 1]?.unit === -1 && end_Before > index_Before && end_Before < segments_Before.length) || (end_Before === index_Before && segments_After[end_After - 1]?.unit === -1 && end_After < segments_After.length)) seed()
    for (;;) {
      const units = new Set([
        ...segments_Before.slice(index_Before, end_Before),
        ...segments_After.slice(index_After, end_After)
      ].map((segment) => segment.unit).filter((unit) => unit !== -1))
      let end_Before_Next = end_Before
      let end_After_Next = end_After
      for (const unit of units) {
        end_Before_Next = Math.max(end_Before_Next, lastOf(segments_Before, unit) + 1)
        end_After_Next = Math.max(end_After_Next, lastOf(segments_After, unit) + 1)
      }
      if (end_Before_Next === end_Before && end_After_Next === end_After) break
      end_Before = end_Before_Next
      end_After = end_After_Next
    }
    groups.push({
      first_Before: index_Before,
      end_Before,
      first_After: index_After,
      end_After
    })
    index_Before = end_Before
    index_After = end_After
  }
  // a unit that moves, whole or edited, a function moved with a number in
  // it changed: its parts put in where it lands
  const isMoving = (unit: number) => reading.units[unit]?.parts.some((part) => part.role === "MOVED_IN") === true
  // the units a group takes out, each moving, edited or not, and where the
  // first of them lands and the last ends, in what's proposed; none if it
  // puts anything in, or takes out what isn't moving. Where a function moved
  // and edited inside hadn't counted, so its comment, moved with it, was a
  // change apart and no move could be said of the two
  const landingOf = (group: (typeof groups)[number]) => {
    if (group.end_After !== group.first_After || group.end_Before === group.first_Before) return undefined
    const units = [...new Set(segments_Before.slice(group.first_Before, group.end_Before).map((segment) => segment.unit).filter((unit) => unit !== -1))]
    const parts_In = units.flatMap((unit) => {
      const unit_Reading = reading.units[unit]
      return unit_Reading === undefined || !isMoving(unit) ? [undefined] : unit_Reading.parts.filter((part) => part.role === "MOVED_IN")
    })
    if (parts_In.length === 0 || parts_In.some((part) => part === undefined)) return undefined
    return {
      from: Math.min(...parts_In.map((part) => part!.from)),
      to: Math.max(...parts_In.map((part) => part!.to))
    }
  }
  const merged = groups.reduce<typeof groups>((done, group) => {
    const last = done.at(-1)
    const isSpace = (segments: Array<_Segment_Region_>, first: number, end: number) => segments.slice(first, end).every((segment) => segment.unit === -1)
    // what's put in at one point one change, as two there would have no
    // order between them
    const isAtOnePoint = last !== undefined && last.end_Before === last.first_Before && group.end_Before === group.first_Before
    // two taken out side by side, each only moves, landing side by side in
    // the same order, one stretch moved, so one change, as a move's said of
    // one change each side; where an extraction's statements had been a
    // change each, into the one change their new function's put in by, so
    // no move could be said of them, two offered that couldn't both be
    const landing_Last = last === undefined ? undefined : landingOf(last)
    const landing = landingOf(group)
    const isMovedTogether = landing_Last !== undefined && landing !== undefined && landing_Last.to <= landing.from && side_After.chars.slice(landing_Last.to, landing.from).every((char) => char.trim() === "")
    if (last !== undefined && (isMovedTogether || isAtOnePoint || (isSpace(segments_Before, group.first_Before, group.end_Before) && isSpace(segments_After, group.first_After, group.end_After)))) {
      last.end_Before = group.end_Before
      last.end_After = group.end_After
      return done
    }
    return [
      ...done,
      {
        ...group
      }
    ]
  }, [])
  const span = (
    segments: Array<_Segment_Region_>,
    first: number,
    end: number,
    from_Region: number
  ) => first === end
    ? {
      from: first === 0 ? from_Region : segments[first - 1]!.to,
      to: first === 0 ? from_Region : segments[first - 1]!.to
    }
    : {
      from: segments[first]!.from,
      to: segments[end - 1]!.to
    }
  const spans = merged.map((group) => ({
    group,
    span_Before: span(segments_Before, group.first_Before, group.end_Before, from_Before),
    span_After: span(segments_After, group.first_After, group.end_After, from_After)
  }))
  const isSame = sameOf__Spans({
    spans,
    side_Before,
    side_After
  })
  return spans.flatMap(({
    group,
    span_Before,
    span_After
  }, index) => {
    if (isSame[index] === true) return []
    const units = new Set([
      ...segments_Before.slice(group.first_Before, group.end_Before),
      ...segments_After.slice(group.first_After, group.end_After)
    ].map((segment) => segment.unit))
    return [{
      span_Before,
      span_After,
      reading: [...units].some((unit) => reading.units[unit]?.kind === "REWRITTEN") ? "REWRITTEN" : "EDITED"
    }]
  })
}

interface _Api___sameOf__Spans_ {
  spans: Array<_Spans_Group_>
  side_Before: _Side_Reading_
  side_After: _Side_Reading_
}

interface _Spans_Group_ {
  span_Before: _Span_Side_
  span_After: _Span_Side_
}

interface _Span_Side_ {
  from: number
  to: number
}

// which of a region's groups, side by side, one's end the next one's
// start, change nothing: each in the shortest run from it that reads the
// same either side together, one group alone among them, as where a unit
// takes a separator out and puts the same back where it stood, a call
// rewritten round its untouched first argument and the comma after it; or
// two, one unit taking a stretch out and another putting it back at the
// same point, a quote's last line made a quote of its own, too short to be
// a move. Where they had been changes, a comma for a comma, or a line
// taken out and the same put back, for an agent to propose
function sameOf__Spans({
  spans,
  side_Before,
  side_After
}: _Api___sameOf__Spans_): Array<boolean> {
  const isSame = spans.map(() => false)
  for (let first = 0; first < spans.length; first += 1) {
    for (let last = first; last < spans.length; last += 1) {
      const from_Before = spans[first]!.span_Before.from
      const to_Before = spans[last]!.span_Before.to
      const from_After = spans[first]!.span_After.from
      const to_After = spans[last]!.span_After.to
      if (to_Before - from_Before !== to_After - from_After || side_Before.chars.slice(from_Before, to_Before).join("") !== side_After.chars.slice(from_After, to_After).join("")) continue
      isSame.fill(
        true,
        first,
        last + 1
      )
      first = last
      break
    }
  }
  return isSame
}

interface _Api___segmentsOf__Region_ {
  units: Int32Array
  from: number
  to: number
}

function segmentsOf__Region({
  units,
  from,
  to
}: _Api___segmentsOf__Region_): Array<_Segment_Region_> {
  const segments: Array<_Segment_Region_> = []
  for (let position = from; position < to; position += 1) {
    const unit = units[position]!
    const last = segments.at(-1)
    if (last !== undefined && last.unit === unit) last.to = position + 1
    else segments.push({
      unit,
      from: position,
      to: position + 1
    })
  }
  return segments
}

interface _Api___joinedOf__Slots_ {
  cuts: Array<_Cut_Region_>
  slots: Array<_Slot_Structure_>
  chars_Before: Array<string>
  chars_After: Array<string>
}

// a slot replaced whole, what it held and what it holds, one change: every
// change touching it, either side, joined, and grown into the text kept
// round them as far as the slot reaches either side, as far both sides,
// what's kept between two changes the same text either side, so the
// changes still rebuild what's proposed; then any slot the joined change
// touches joined the same way. Only where what's kept between the changes
// it joins is in the slot either side, its spacing aside, the line break
// after a statement an if's put round: a slot whose sides are apart, a
// statement moved past another, its call wrapped, joined nothing, where it
// had taken in the statement it moved past, kept, in one change no box
// held. So Math.min( and , maxDelayMs), put round
// the sum they keep, are one change with the sum, what it replaced; where
// the cut, by the text kept either side, had made them two changes, each a
// piece of a replacement with nothing across from it
function joinedOf__Slots({
  cuts,
  slots,
  chars_Before,
  chars_After
}: _Api___joinedOf__Slots_): Array<_Cut_Region_> {
  const counts = new Map<string, number>()
  for (const slot of slots) counts.set(
    `${slot.side}${slot.key}`,
    (counts.get(`${slot.side}${slot.key}`) ?? 0) + 1
  )
  const wholes = slots.flatMap((slot): Array<_Spans_Group_> => {
    if (slot.side !== "BEFORE" || slot.kind !== "REPLACED" || counts.get(`BEFORE${slot.key}`) !== 1 || counts.get(`AFTER${slot.key}`) !== 1) return []
    const slot_After = slots.find((other) => other.side === "AFTER" && other.key === slot.key)
    return slot_After === undefined || slot_After.kind !== "REPLACED"
      ? []
      : [
        {
          span_Before: {
            from: slot.from,
            to: slot.to
          },
          span_After: {
            from: slot_After.from,
            to: slot_After.to
          }
        }
      ]
  })
  // a change touches a slot where what it holds, a side not empty, shares
  // some of it; a side with nothing, a point, touches nothing, so a
  // statement taken out after a call isn't joined to the call's replacement
  // for its point falling inside the call put in, as the second of two
  // statements made one call had been, its closing brackets paired with the
  // call's: "documents.handle and command: are two different beast"
  const isOverlapping = (
    span: _Span_Side_,
    span_Other: _Span_Side_
  ) => span.from < span.to && span.from < span_Other.to && span_Other.from < span.to
  let joined = cuts
  let isJoining = true
  while (isJoining) {
    isJoining = false
    for (const whole of wholes) {
      const touching = joined.flatMap((cut, index) => isOverlapping(
        cut.span_Before,
        whole.span_Before
      ) || isOverlapping(
        cut.span_After,
        whole.span_After
      ) ? [index] : [])
      const first = touching[0]
      const last = touching.at(-1)
      if (first === undefined || last === undefined) continue
      const isIn = (
        from_Kept: number,
        to_Kept: number,
        span: _Span_Side_,
        chars: Array<string>
      ) => {
        let from = from_Kept
        let to = to_Kept
        while (from < to && REGEXP_SPACE.test(chars[from] ?? "")) from += 1
        while (to > from && REGEXP_SPACE.test(chars[to - 1] ?? "")) to -= 1
        return to <= from || (span.from <= from && to <= span.to)
      }
      const isKeptIn = joined.slice(
        first,
        last
      ).every((cut, offset) => {
        const cut_Following = joined[first + offset + 1]!
        return isIn(
          cut.span_Before.to,
          cut_Following.span_Before.from,
          whole.span_Before,
          chars_Before
        ) && isIn(
          cut.span_After.to,
          cut_Following.span_After.from,
          whole.span_After,
          chars_After
        )
      })
      if (!isKeptIn) continue
      const cut_First = joined[first]!
      const cut_Last = joined[last]!
      const cut_Previous = joined[first - 1]
      const cut_Next = joined[last + 1]
      const kept_Leading = cut_First.span_Before.from - (cut_Previous?.span_Before.to ?? 0)
      const kept_Trailing = cut_Next === undefined ? Infinity : cut_Next.span_Before.from - cut_Last.span_Before.to
      const grown_Leading = Math.min(
        kept_Leading,
        Math.max(
          0,
          cut_First.span_Before.from - whole.span_Before.from,
          cut_First.span_After.from - whole.span_After.from
        )
      )
      const grown_Trailing = Math.min(
        kept_Trailing,
        Math.max(
          0,
          whole.span_Before.to - cut_Last.span_Before.to,
          whole.span_After.to - cut_Last.span_After.to
        )
      )
      if (first === last && grown_Leading === 0 && grown_Trailing === 0) continue
      const cut_Joined = joinedOf__Cuts(joined.slice(
        first,
        last + 1
      ))
      joined = [
        ...joined.slice(
          0,
          first
        ),
        {
          span_Before: {
            from: cut_Joined.span_Before.from - grown_Leading,
            to: cut_Joined.span_Before.to + grown_Trailing
          },
          span_After: {
            from: cut_Joined.span_After.from - grown_Leading,
            to: cut_Joined.span_After.to + grown_Trailing
          },
          reading: cut_Joined.reading
        },
        ...joined.slice(last + 1)
      ]
      isJoining = true
    }
  }
  return joined
}

// cuts side by side as one, from the first's start to the last's end
// either side, rewritten where any of them is
function joinedOf__Cuts(
  cuts: Array<_Cut_Region_>
): _Cut_Region_ {
  return {
    span_Before: {
      from: Math.min(...cuts.map((cut) => cut.span_Before.from)),
      to: Math.max(...cuts.map((cut) => cut.span_Before.to))
    },
    span_After: {
      from: Math.min(...cuts.map((cut) => cut.span_After.from)),
      to: Math.max(...cuts.map((cut) => cut.span_After.to))
    },
    reading: cuts.some((cut) => cut.reading === "REWRITTEN") ? "REWRITTEN" : "EDITED"
  }
}

interface _Api___changeOf__Cut_ {
  cut: _Cut_Region_
  side_Before: _Side_Reading_
  side_After: _Side_Reading_
}

function changeOf__Cut({
  cut,
  side_Before,
  side_After
}: _Api___changeOf__Cut_): _Change_Unit_ {
  // a side with nothing, at a line's start, across from whole lines taken
  // out or put in, is before that line, no line of its own, as a change
  // read by lines says it; where it had been given that line, the next,
  // unchanged, said to be the change's in the copy, a whole line taken
  // out said to be on the line after it
  const linesOf = (
    side: _Side_Reading_,
    span_Side: {
      from: number
      to: number
    },
    side_Other: _Side_Reading_,
    span_Other: {
      from: number
      to: number
    }
  ) => {
    const lines = linesOf__Span({
      starts: side.starts,
      from: span_Side.from,
      to: span_Side.to
    })
    const isLineStart = span_Side.from === 0 || side.chars[span_Side.from - 1] === "\n"
    return span_Side.from === span_Side.to && isLineStart && span_Other.to > span_Other.from && side_Other.chars[span_Other.to - 1] === "\n"
      ? {
        first: lines.first,
        last: lines.first - 1
      }
      : lines
  }
  return {
    unit: {
      before: linesOf(
        side_Before,
        cut.span_Before,
        side_After,
        cut.span_After
      ),
      after: linesOf(
        side_After,
        cut.span_After,
        side_Before,
        cut.span_Before
      ),
      reading: cut.reading
    },
    range_Before: rangeOf__Span({
      starts: side_Before.starts,
      from: cut.span_Before.from,
      to: cut.span_Before.to
    }),
    range_After: rangeOf__Span({
      starts: side_After.starts,
      from: cut.span_After.from,
      to: cut.span_After.to
    })
  }
}

interface _Api___linesOf__Span_ {
  starts: Array<number>
  from: number
  to: number
}

function linesOf__Span({
  starts,
  from,
  to
}: _Api___linesOf__Span_): _Lines_Unit_ {
  const first = lineOf__Offset({
    starts,
    offset: from
  })
  return {
    first,
    last: to > from
      ? lineOf__Offset({
        starts,
        offset: to - 1
      })
      : first
  }
}

interface _Api___rangeOf__Span_ {
  starts: Array<number>
  from: number
  to: number
}

function rangeOf__Span({
  starts,
  from,
  to
}: _Api___rangeOf__Span_): _Range_Text_ {
  return {
    from: positionOf__Offset({
      starts,
      offset: from
    }),
    to: positionOf__Offset({
      starts,
      offset: to
    })
  }
}

interface _Api___lineOf__Offset_ {
  starts: Array<number>
  offset: number
}

function lineOf__Offset({
  starts,
  offset
}: _Api___lineOf__Offset_): number {
  let line = 0
  while (line + 1 < starts.length && starts[line + 1]! <= offset) line += 1
  return line
}

interface _Api___positionOf__Offset_ {
  starts: Array<number>
  offset: number
}

function positionOf__Offset({
  starts,
  offset
}: _Api___positionOf__Offset_): _Position_Text_ {
  const line = lineOf__Offset({
    starts,
    offset
  })
  return {
    line,
    offset: offset - starts[line]!
  }
}

interface _Api___boxedOf__Span_ {
  reading: _Reading_Structure_
  from_Before: number
  to_Before: number
  from_After: number
  to_After: number
  before: string
  after: string
  reading_Change: _Reading_Change_
  key: string
}

interface _Piece_Span_ {
  group: string
  kind: _Kind_Box_
  side: _Side_Part_
  from: number
  to: number
}

// a change's boxes, the core's to say, from the reading of the texts it's
// in, by code points into the text it replaces, before, and its next text,
// after, none the same either side, as a comma re-paired either side had
// been boxed replacing a comma: each run the reading's slots say changed, clipped to it, its kind
// the slot's, replaced, inserted or removed, and each part the reading
// moves, moved; a slot's pieces one group, lit together, a replaced slot
// with one piece either side one box, what it was and what it became,
// resolve and the arrow function put in its place. Its kinds the slots',
// read by the trees, where they'd been guessed from runs of text, which
// piece taken out went with which put in by the text kept before each,
// and what was put in round what's kept, Math.min( and , maxDelayMs),
// called inserted. A change read as rewritten is one box, whole. Unread
// where the reading's pieces don't hold every word of it, as a change cut
// by lines can hold words the reading keeps, so it's read as it stands
function boxedOf__Span({
  reading,
  from_Before,
  to_Before,
  from_After,
  to_After,
  before,
  after,
  reading_Change,
  key
}: _Api___boxedOf__Span_): _Boxed_Change_ {
  const length_Before = to_Before - from_Before
  const length_After = to_After - from_After
  if (reading_Change === "REWRITTEN") {
    return {
      kind: "READ",
      boxes: [
        {
          kind: length_Before === 0 ? "INSERTED" : length_After === 0 ? "REMOVED" : "REPLACED",
          from_Before: 0,
          to_Before: length_Before,
          from_After: 0,
          to_After: length_After,
          unit: `${key}whole`
        }
      ],
      version: VERSION_BOXES
    }
  }
  const clip = (
    side: _Side_Part_,
    from_Run: number,
    to_Run: number
  ): _Span_Clipped_ | null => {
    const from_Span = side === "BEFORE" ? from_Before : from_After
    const to_Span = side === "BEFORE" ? to_Before : to_After
    const from = Math.max(
      from_Run,
      from_Span
    )
    const to = Math.min(
      to_Run,
      to_Span
    )
    return to <= from
      ? null
      : {
        from: from - from_Span,
        to: to - from_Span
      }
  }
  const pieces_Slot = reading.slots.flatMap((slot): Array<_Piece_Span_> => {
      const clipped = clip(
        slot.side,
        slot.from,
        slot.to
      )
      return clipped === null
        ? []
        : [
          {
            group: `s${slot.key}`,
            kind: slot.kind,
            side: slot.side,
            ...clipped
          }
        ]
  })
  // what moves drawn as one box either side, round all of it, from its
  // first moved part to its last, what's edited inside it boxed within it,
  // a function moved and a number in it changed the move round the whole
  // function, the number's replacement inside: judged by the user on
  // doctor's drawings, "the move change box around the whole function
  // block.. with the replacement nested embedded within it", and, piloting,
  // that doctor's own reading draws it so whether an agent says the move or
  // not; where the move had been pieces cut round each edit. A move inside
  // what a slot draws, a new statement holding what moved, a replacement
  // that lost it, is drawn as that slot is, so dropped where a slot holds it
  const isHeld__Slot = (piece: _Piece_Span_) => pieces_Slot.some((piece_Slot) => piece_Slot.side === piece.side && piece_Slot.from <= piece.from && piece.to <= piece_Slot.to)
  const pieces_Move = reading.units.flatMap((
    unit,
    index
  ) => (["BEFORE", "AFTER"] as const).flatMap((side): Array<_Piece_Span_> => {
    const clipped = unit.parts
      .filter((part) => part.side === side && (part.role === "MOVED_OUT" || part.role === "MOVED_IN"))
      .flatMap((part) => {
        const each = clip(
          part.side,
          part.from,
          part.to
        )
        return each === null ? [] : [each]
      })
    const first = clipped[0]
    return first === undefined
      ? []
      : [
        {
          group: `m${index}`,
          kind: "MOVED",
          side,
          from: Math.min(...clipped.map((each) => each.from)),
          to: Math.max(...clipped.map((each) => each.to))
        }
      ]
  }))
  const pieces: Array<_Piece_Span_> = [
    ...pieces_Slot,
    ...pieces_Move.filter((piece) => !isHeld__Slot(piece))
  ]
  if (!isHeld__Side({
    text: before,
    pieces,
    side: "BEFORE"
  }) || !isHeld__Side({
    text: after,
    pieces,
    side: "AFTER"
  })) return BOXED_UNREAD
  const groups = new Map<string, Array<_Piece_Span_>>()
  for (const piece of pieces) groups.set(
    piece.group,
    [
      ...groups.get(piece.group) ?? [],
      piece
    ]
  )
  const codePoints_Before = Array.from(before)
  const codePoints_After = Array.from(after)
  const textOf = (
    codePoints: Array<string>,
    from: number,
    to: number
  ) => codePoints.slice(
    from,
    to
  ).join("")
  return {
    kind: "READ",
    boxes: [...groups.values()]
      .flatMap((group) => boxesOf__Group({
        group,
        length_Before,
        length_After,
        key
      }))
      .filter((box) => box.to_Before === box.from_Before || box.to_After === box.from_After || textOf(
        codePoints_Before,
        box.from_Before,
        box.to_Before
      ) !== textOf(
        codePoints_After,
        box.from_After,
        box.to_After
      ))
      .toSorted((
        box,
        box_Other
      ) => orderOf__Boxes({
        box,
        box_Other
      })),
    version: VERSION_BOXES
  }
}

interface _Span_Clipped_ {
  from: number
  to: number
}

interface _Api___boxesOf__Group_ {
  group: Array<_Piece_Span_>
  length_Before: number
  length_After: number
  key: string
}

// a group's boxes: a replaced slot of one piece either side one box, both
// sides; every other piece a box of its own, the other side a point at the
// change's start or end
function boxesOf__Group({
  group,
  length_Before,
  length_After,
  key
}: _Api___boxesOf__Group_): Array<_Box_Change_> {
  const pieces_Before = group.filter((piece) => piece.side === "BEFORE")
  const pieces_After = group.filter((piece) => piece.side === "AFTER")
  const [
    piece_Before
  ] = pieces_Before
  const [
    piece_After
  ] = pieces_After
  if (piece_Before !== undefined && piece_After !== undefined && pieces_Before.length === 1 && pieces_After.length === 1 && piece_Before.kind === "REPLACED") {
    return [
      {
        kind: "REPLACED",
        from_Before: piece_Before.from,
        to_Before: piece_Before.to,
        from_After: piece_After.from,
        to_After: piece_After.to,
        unit: `${key}${piece_Before.group}`
      }
    ]
  }
  return group.map((piece) => {
    const isBefore = piece.side === "BEFORE"
    const point_Other = piece.from === 0 ? 0 : isBefore ? length_After : length_Before
    return {
      kind: piece.kind,
      from_Before: isBefore ? piece.from : point_Other,
      to_Before: isBefore ? piece.to : point_Other,
      from_After: isBefore ? point_Other : piece.from,
      to_After: isBefore ? point_Other : piece.to,
      unit: `${key}${piece.group}`
    }
  })
}

interface _Api___orderOf__Boxes_ {
  box: _Box_Change_
  box_Other: _Box_Change_
}

// boxes in the order they're drawn: what was there by where it starts,
// then what's there now by where it starts
function orderOf__Boxes({
  box,
  box_Other
}: _Api___orderOf__Boxes_): number {
  const isBefore = box.to_Before > box.from_Before
  const isBefore_Other = box_Other.to_Before > box_Other.from_Before
  if (isBefore !== isBefore_Other) return isBefore ? -1 : 1
  return isBefore ? box.from_Before - box_Other.from_Before : box.from_After - box_Other.from_After
}

interface _Api___isHeld__Side_ {
  text: string
  pieces: Array<_Piece_Span_>
  side: _Side_Part_
}

// every character of a side of a change that isn't spacing in a piece
function isHeld__Side({
  text,
  pieces,
  side
}: _Api___isHeld__Side_): boolean {
  const isInPiece = new Array<boolean>(Array.from(text).length).fill(false)
  for (const piece of pieces) {
    if (piece.side !== side) continue
    for (let index = piece.from; index < piece.to; index += 1) isInPiece[index] = true
  }
  return Array.from(text).every((
    codePoint,
    index
  ) => isInPiece[index] === true || /^\s$/u.test(codePoint))
}


