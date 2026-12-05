import {
  readOf__Structure,
  changesOf__Reading,
  parseTexts_Line,
  boxedOf__Span,
  type _Module_Structure_
} from "../source/core/documents/index.ts"

export {
  type _Box_Drawn_,
  drawingOf__Markup,
  markupOf__Boxes,
  drawingOf__Change
}

// a drawing written as text, the way the user judged doctor's: each box
// ⟪K: … ⟫ round what it holds, K its kind, R replaced, I put in, D taken
// out, M moved; boxes may nest. Read into the text and its boxes, and
// doctor's own drawing of a change written the same way, so the two read
// side by side
interface _Box_Drawn_ {
  side: "BEFORE" | "AFTER"
  from: number
  to: number
  kind: string
}

interface _Api___drawingOf__Markup_ {
  markup: string
  side: "BEFORE" | "AFTER"
}

interface _Drawing_Markup_ {
  text: string
  boxes: Array<_Box_Drawn_>
}

function drawingOf__Markup({
  markup,
  side
}: _Api___drawingOf__Markup_): _Drawing_Markup_ {
  const codePoints: Array<string> = []
  const boxes: Array<_Box_Drawn_> = []
  const open: Array<_Box_Drawn_> = []
  const chars = Array.from(markup)
  for (let index = 0; index < chars.length; index += 1) {
    const char = chars[index]!
    if (char === "⟪") {
      const box = {
        side,
        from: codePoints.length,
        to: -1,
        kind: chars[index + 1]!
      }
      open.push(box)
      boxes.push(box)
      index += 2
      continue
    }
    if (char === "⟫") {
      const box = open.pop()
      if (box === undefined) throw new Error(`a box closed that wasn't opened: ${markup}`)
      box.to = codePoints.length
      continue
    }
    codePoints.push(char)
  }
  if (open.length > 0) throw new Error(`a box opened that wasn't closed: ${markup}`)
  return {
    text: codePoints.join(""),
    boxes
  }
}

interface _Api___markupOf__Boxes_ {
  text: string
  boxes: Array<_Box_Drawn_>
}

// a text with its boxes written in, each box's ends moved in past spacing,
// so only what's boxed counts, two boxes the same written once
function markupOf__Boxes({
  text,
  boxes
}: _Api___markupOf__Boxes_): string {
  const codePoints = Array.from(text)
  const kept = boxes.flatMap((box) => {
    let from = box.from
    let to = box.to
    while (from < to && REGEXP_SPACE.test(codePoints[from]!)) from += 1
    while (to > from && REGEXP_SPACE.test(codePoints[to - 1]!)) to -= 1
    return from === to
      ? []
      : [
        {
          ...box,
          from,
          to
        }
      ]
  }).filter((
    box,
    index,
    all
  ) => all.findIndex((other) => other.from === box.from && other.to === box.to && other.kind === box.kind) === index)
  const opens = new Map<number, Array<_Box_Drawn_>>()
  const closes = new Map<number, number>()
  for (const box of kept.toSorted((
    box_One,
    box_Other
  ) => box_One.from - box_Other.from || (box_Other.to - box_Other.from) - (box_One.to - box_One.from))) {
    opens.set(
      box.from,
      [
        ...opens.get(box.from) ?? [],
        box
      ]
    )
    closes.set(
      box.to,
      (closes.get(box.to) ?? 0) + 1
    )
  }
  let markup = ""
  for (let at = 0; at <= codePoints.length; at += 1) {
    markup += "⟫".repeat(closes.get(at) ?? 0)
    for (const box of opens.get(at) ?? []) markup += `⟪${box.kind}:`
    if (at < codePoints.length) markup += codePoints[at]
  }
  return markup
}

const REGEXP_SPACE = /\s/u

interface _Api___drawingOf__Change_ {
  module_Structure: _Module_Structure_
  text_Before: string
  text_After: string
}

interface _Drawing_Change_ {
  before: string
  after: string
  unread: Array<string>
}

// doctor's drawing of a file's change: the reading cut into the changes an
// agent's told of, each boxed by the core, every box placed in the whole
// text either side, and what's left unread said
function drawingOf__Change({
  module_Structure,
  text_Before,
  text_After
}: _Api___drawingOf__Change_): _Drawing_Change_ {
  const textOf = (text: string) => ({
    lines: parseTexts_Line(text),
    marks: []
  })
  const reading = readOf__Structure({
    module_Structure,
    text_Before,
    text_After
  })
  const cut = changesOf__Reading({
    text_Before: textOf(text_Before),
    text_After: textOf(text_After),
    reading
  })
  if (cut.kind !== "READ") {
    return {
      before: text_Before,
      after: text_After,
      unread: ["the whole file"]
    }
  }
  const startsOf = (text: string) => [
    0,
    ...Array.from(text).flatMap((
      codePoint,
      index
    ) => codePoint === "\n" ? [index + 1] : [])
  ]
  const starts_Before = startsOf(text_Before)
  const starts_After = startsOf(text_After)
  const codePoints_Before = Array.from(text_Before)
  const codePoints_After = Array.from(text_After)
  const boxes: Array<_Box_Drawn_> = []
  const unread: Array<string> = []
  for (const change of cut.changes) {
    const from_Before = starts_Before[change.range_Before.from.line]! + change.range_Before.from.offset
    const to_Before = starts_Before[change.range_Before.to.line]! + change.range_Before.to.offset
    const from_After = starts_After[change.range_After.from.line]! + change.range_After.from.offset
    const to_After = starts_After[change.range_After.to.line]! + change.range_After.to.offset
    const before = codePoints_Before.slice(
      from_Before,
      to_Before
    ).join("")
    const after = codePoints_After.slice(
      from_After,
      to_After
    ).join("")
    const boxed = boxedOf__Span({
      reading,
      from_Before,
      to_Before,
      from_After,
      to_After,
      before,
      after,
      reading_Change: change.unit.reading,
      key: ""
    })
    if (boxed.kind !== "READ") {
      unread.push(`${boxed.kind} ${JSON.stringify(before)} → ${JSON.stringify(after)}`)
      continue
    }
    for (const box of boxed.boxes) {
      if (box.to_Before > box.from_Before) {
        boxes.push({
          side: "BEFORE",
          from: from_Before + box.from_Before,
          to: from_Before + box.to_Before,
          kind: letterOf__Kind[box.kind]
        })
      }
      if (box.to_After > box.from_After) {
        boxes.push({
          side: "AFTER",
          from: from_After + box.from_After,
          to: from_After + box.to_After,
          kind: letterOf__Kind[box.kind]
        })
      }
    }
  }
  return {
    before: markupOf__Boxes({
      text: text_Before,
      boxes: boxes.filter((box) => box.side === "BEFORE")
    }),
    after: markupOf__Boxes({
      text: text_After,
      boxes: boxes.filter((box) => box.side === "AFTER")
    }),
    unread
  }
}

interface _Letters_Kind_ {
  REPLACED: string
  INSERTED: string
  REMOVED: string
  MOVED: string
}

const letterOf__Kind: _Letters_Kind_ = {
  REPLACED: "R",
  INSERTED: "I",
  REMOVED: "D",
  MOVED: "M"
}
