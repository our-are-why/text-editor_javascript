import {
  textWith__Sources,
  readOf__Structure,
  type _Head_Document_,
  type _Text_Model_,
  type _Module_Structure_,
  type _Side_Part_
} from "../documents/index.ts"
import type {
  _Reading_Proposal_,
  _Change_Reading_,
  _Part_Reading_
} from "../tasks/index.ts"

export {
  type _Api___readingOf__Proposal_,
  readingOf__Proposal
}

interface _Api___readingOf__Proposal_ {
  head: _Head_Document_
  text_Document: _Text_Model_
  id_Proposal: string
  module_Structure: _Module_Structure_
}

function readingOf__Proposal({
  head,
  text_Document,
  id_Proposal,
  module_Structure
}: _Api___readingOf__Proposal_): _Reading_Proposal_ {
  const changes_Source = head.proposed.find((changes) => changes.source === id_Proposal)
  if (changes_Source === undefined || changes_Source.changes.some((change) => change.kind !== "REPLACE" || change.within.length > 0)) return READING_UNREADABLE
  const text_After = textWith__Sources({
    model_TextEditor: {
      document: text_Document,
      proposed: [changes_Source]
    },
    sources: [id_Proposal]
  })
  const flat_Before = flatOf__Text(text_Document)
  const flat_After = flatOf__Text(text_After)
  if (module_Structure.problemsOf(flat_Before).length > 0 || module_Structure.problemsOf(flat_After).length > 0) return READING_UNREADABLE
  const reading = readOf__Structure({
    module_Structure,
    text_Before: flat_Before,
    text_After: flat_After
  })
  const codePoints_Before = [...flat_Before]
  const starts_Before = startsOf__Lines(text_Document)
  let delta = 0
  const changes = changes_Source.changes.map((change): _Change_Reading_ => {
    const from_Before = (starts_Before[change.range.from.line] ?? 0) + change.range.from.offset
    const to_Before = (starts_Before[change.range.to.line] ?? 0) + change.range.to.offset
    const after = change.kind === "REPLACE" ? flatOf__Text(change.next) : ""
    const from_After = from_Before + delta
    const to_After = from_After + [...after].length
    delta += [...after].length - (to_Before - from_Before)
    const before = codePoints_Before.slice(from_Before, to_Before).join("")
    const parts = reading.units.flatMap((unit, index) => unit.parts.flatMap((part) => {
      const from_Change = part.side === "BEFORE" ? from_Before : from_After
      const to_Change = part.side === "BEFORE" ? to_Before : to_After
      const from = Math.max(part.from, from_Change)
      const to = Math.min(part.to, to_Change)
      return to <= from
        ? []
        : [
          {
            unit: index,
            kind: unit.kind,
            isMoved: unit.isMoved,
            side: part.side,
            role: part.role,
            from: from - from_Change,
            to: to - from_Change
          }
        ]
    }))
    return {
      before,
      after,
      parts: isHeld__Text({
        text: before,
        parts,
        side: "BEFORE"
      }) && isHeld__Text({
        text: after,
        parts,
        side: "AFTER"
      })
        ? parts
        : []
    }
  })
  return {
    kind: "READ",
    changes
  }
}

interface _Api___isHeld__Text_ {
  text: string
  parts: Array<_Part_Reading_>
  side: _Side_Part_
}

// every character of a change's text that isn't spacing in one of its
// parts, as in a change cut by its file's reading; one cut by lines may hold
// tokens the reading keeps, which it takes out and puts back, so its parts
// alone would leave them unboxed, read as untouched
function isHeld__Text({
  text,
  parts,
  side
}: _Api___isHeld__Text_): boolean {
  const codePoints = [...text]
  const isInPart = new Array<boolean>(codePoints.length).fill(false)
  for (const part of parts) {
    if (part.side !== side) continue
    for (let index = part.from; index < part.to; index += 1) isInPart[index] = true
  }
  return codePoints.every((codePoint, index) => isInPart[index] === true || /^\s$/u.test(codePoint))
}

const READING_UNREADABLE: _Reading_Proposal_ = {
  kind: "UNREADABLE"
}

function flatOf__Text(text: _Text_Model_): string {
  return text.lines.map((line) => `${line}`).join("\n")
}

function startsOf__Lines(text: _Text_Model_): Array<number> {
  const starts: Array<number> = []
  let start = 0
  for (const line of text.lines) {
    starts.push(start)
    start += [...`${line}`].length + 1
  }
  return starts
}
