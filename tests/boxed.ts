import {
  boxedOf__Head
} from "../source/core/shell/index.ts"
import {
  flatOf__Text,
  textIn__Range,
  type _Head_Document_,
  type _Text_Model_,
  type _Module_Structure_,
  type _Changes_Source_,
  type _Box_Change_
} from "../source/core/documents/index.ts"

export {
  type _Api___issuesOf__Boxed_,
  issuesOf__Boxed
}

interface _Api___issuesOf__Boxed_ {
  head: _Head_Document_
  text_Document: _Text_Model_
  module_Structure: _Module_Structure_
}

// what's drawn is the core's facts, held at the test boundary: a head read
// as the program reads it, the core's own reading of whatever's unread,
// leaves no change unread, what's stated on another's words too; and each
// change read is boxed within its texts, its boxes holding every word of
// it, so the editor draws it from them alone, never comparing its words
// in their place
function issuesOf__Boxed({
  head,
  text_Document,
  module_Structure
}: _Api___issuesOf__Boxed_): Array<string> {
  return issuesOf__Proposed({
    proposed: boxedOf__Head({
      head,
      text_Document,
      module_Structure
    }),
    text_On: text_Document,
    path: head.path
  })
}

interface _Api___issuesOf__Proposed_ {
  proposed: Array<_Changes_Source_>
  text_On: _Text_Model_
  path: string
}

function issuesOf__Proposed({
  proposed,
  text_On,
  path
}: _Api___issuesOf__Proposed_): Array<string> {
  return proposed.flatMap((changes_Source) => changes_Source.changes.flatMap((
    change,
    index
  ) => {
    if (change.kind === "MOVE") return []
    const name = `${path}: ${changes_Source.source}'s change ${index}`
    const issues_Own = change.boxed.kind === "UNREAD"
      ? [`${name} is still unread once its head's been read`]
      : change.boxed.kind === "COMPARED"
        ? []
        : issuesOf__Boxes({
          boxes: change.boxed.boxes,
          before: Array.from(flatOf__Text(textIn__Range({
            text_Model: text_On,
            range: change.range
          }))),
          after: Array.from(flatOf__Text(change.next)),
          name
        })
    return [
      ...issues_Own,
      ...issuesOf__Proposed({
        proposed: change.within,
        text_On: change.next,
        path
      })
    ]
  }))
}

interface _Api___issuesOf__Boxes_ {
  boxes: Array<_Box_Change_>
  before: Array<string>
  after: Array<string>
  name: string
}

function issuesOf__Boxes({
  boxes,
  before,
  after,
  name
}: _Api___issuesOf__Boxes_): Array<string> {
  const isOut = boxes.some((box) => box.from_Before < 0 || box.to_Before > before.length || box.from_Before > box.to_Before || box.from_After < 0 || box.to_After > after.length || box.from_After > box.to_After)
  if (isOut) return [`${name} has a box outside its texts`]
  return [
    ...isHeld__Side({
      codePoints: before,
      spans: boxes.map((box) => ({
        from: box.from_Before,
        to: box.to_Before
      }))
    })
      ? []
      : [`${name}'s boxes don't hold every word it takes out: ${JSON.stringify(before.join(""))}`],
    ...isHeld__Side({
      codePoints: after,
      spans: boxes.map((box) => ({
        from: box.from_After,
        to: box.to_After
      }))
    })
      ? []
      : [`${name}'s boxes don't hold every word it puts in: ${JSON.stringify(after.join(""))}`]
  ]
}

interface _Api___isHeld__Side_ {
  codePoints: Array<string>
  spans: Array<_Span_Box_>
}

interface _Span_Box_ {
  from: number
  to: number
}

// every character of a side that isn't spacing in one of its boxes
function isHeld__Side({
  codePoints,
  spans
}: _Api___isHeld__Side_): boolean {
  return codePoints.every((codePoint, index) => /^\s$/u.test(codePoint) || spans.some((span) => span.from <= index && index < span.to))
}
