import {
  opsOf__Lines,
  type _Reading_Change_,
  type _Range_Text_,
  type _Text_Model_,
  type _Position_Text_
} from "./Model_TextEditor.ts"
import { narrowedOf__Run } from "./Model_Documents.ts"
import { countOf__CodePoints } from "./Frames_TextEditor.ts"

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
  changesOf__Units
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
