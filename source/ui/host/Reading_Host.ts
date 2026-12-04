import type {
  _Module_Reading_,
  _Box_Reading_
} from "../editor/index.ts"
import type {
  _Task_Tasks_,
  _Change_Reading_,
  _Part_Reading_
} from "../../core/tasks/index.ts"
import type {
  _Text_Model_,
  _Range_Text_,
  _Position_Text_
} from "../../core/documents/index.ts"

export {
  type _Api___moduleOf__Reading_Host_,
  moduleOf__Reading_Host
}

interface _Api___moduleOf__Reading_Host_ {
  tasksOf: () => Array<_Task_Tasks_>
  module_Reading: _Module_Reading_
}

function moduleOf__Reading_Host({
  tasksOf,
  module_Reading
}: _Api___moduleOf__Reading_Host_): _Module_Reading_ {
  return {
    boxesOf__Replacement: (api_Replacement) => {
      const before = flatOf__Text(api_Replacement.text_Before)
      const after = flatOf__Text(api_Replacement.text_After)
      const change = changeOf__Reading({
        tasks: tasksOf(),
        before,
        after
      })
      return change === undefined
        ? module_Reading.boxesOf__Replacement(api_Replacement)
        : boxesOf__Change({
          change,
          text_Before: api_Replacement.text_Before,
          text_After: api_Replacement.text_After,
          word_Move: module_Reading.word_Move
        })
    },
    word_Move: module_Reading.word_Move
  }
}

function flatOf__Text(text: _Text_Model_): string {
  return text.lines.map((line) => `${line}`).join("\n")
}

interface _Api___changeOf__Reading_ {
  tasks: Array<_Task_Tasks_>
  before: string
  after: string
}

function changeOf__Reading({
  tasks,
  before,
  after
}: _Api___changeOf__Reading_): _Change_Reading_ | undefined {
  for (const task of tasks) {
    for (const proposal of task.proposals) {
      if (proposal.reading.kind !== "READ") continue
      const change = proposal.reading.changes.find((change_Each) => change_Each.before === before && change_Each.after === after && change_Each.parts.length > 0)
      if (change !== undefined) return change
    }
  }
  return undefined
}

interface _Api___boxesOf__Change_ {
  change: _Change_Reading_
  text_Before: _Text_Model_
  text_After: _Text_Model_
  word_Move: string
}

function boxesOf__Change({
  change,
  text_Before,
  text_After,
  word_Move
}: _Api___boxesOf__Change_): Array<_Box_Reading_> {
  const length_Before = [...change.before].length
  const length_After = [...change.after].length
  const partners = partnersOf__Parts({
    parts: change.parts,
    length_Before,
    length_After
  })
  const partners_Put = new Set(partners.values())
  return change.parts
    .toSorted((
      part,
      part_Other
    ) => part.side === part_Other.side ? part.from - part_Other.from : part.side === "BEFORE" ? -1 : 1)
    .flatMap((part): Array<_Box_Reading_> => {
      if (partners_Put.has(part)) return []
      const partner = partners.get(part)
      if (partner !== undefined) {
        return [
          {
            range_Before: rangeOf__Offsets({
              text: text_Before,
              from: part.from,
              to: part.to
            }),
            range_After: rangeOf__Offsets({
              text: text_After,
              from: partner.from,
              to: partner.to
            }),
            word: wordOf__Part({
              part,
              word_Move
            }),
            group: {
              kind: "UNIT" as const,
              key: `${part.unit}`
            }
          }
        ]
      }
      const isBefore = part.side === "BEFORE"
      const point_Other = part.from === 0 ? 0 : isBefore ? length_After : length_Before
      const box: _Box_Reading_ = {
        range_Before: isBefore
          ? rangeOf__Offsets({
            text: text_Before,
            from: part.from,
            to: part.to
          })
          : rangeOf__Offsets({
            text: text_Before,
            from: point_Other,
            to: point_Other
          }),
        range_After: isBefore
          ? rangeOf__Offsets({
            text: text_After,
            from: point_Other,
            to: point_Other
          })
          : rangeOf__Offsets({
            text: text_After,
            from: part.from,
            to: part.to
          }),
        word: wordOf__Part({
          part,
          word_Move
        }),
        group: {
          kind: "UNIT" as const,
          key: `${part.unit}`
        }
      }
      return [box]
    })
}

interface _Api___partnersOf__Parts_ {
  parts: Array<_Part_Reading_>
  length_Before: number
  length_After: number
}

// a unit's part taken out and its part put in at one place, as much of the
// change kept before each, one replacement, what it was and what it became,
// boxed together: resolve, a call's argument, and the arrow function put
// in its place, where each had been a box of its own, the other side a
// point, so what replaced resolve was drawn as put in, its lines inserted
function partnersOf__Parts({
  parts,
  length_Before,
  length_After
}: _Api___partnersOf__Parts_): Map<_Part_Reading_, _Part_Reading_> {
  const kept_Before = keptOf__Side({
    parts,
    side: "BEFORE",
    length: length_Before
  })
  const kept_After = keptOf__Side({
    parts,
    side: "AFTER",
    length: length_After
  })
  const partners = new Map<_Part_Reading_, _Part_Reading_>()
  const partners_Put = new Set<_Part_Reading_>()
  for (const part of parts) {
    if (part.role !== "TAKEN_OUT") continue
    const partner = parts.find((part_Other) => part_Other.role === "PUT_IN" && part_Other.unit === part.unit && !partners_Put.has(part_Other) && kept_After[part_Other.from] === kept_Before[part.from])
    if (partner === undefined) continue
    partners.set(
      part,
      partner
    )
    partners_Put.add(partner)
  }
  return partners
}

interface _Api___keptOf__Side_ {
  parts: Array<_Part_Reading_>
  side: _Part_Reading_["side"]
  length: number
}

// how much of a side of a change no part holds, before each place on it
function keptOf__Side({
  parts,
  side,
  length
}: _Api___keptOf__Side_): Array<number> {
  const isInPart = new Array<boolean>(length).fill(false)
  for (const part of parts) {
    if (part.side !== side) continue
    for (let index = part.from; index < part.to; index += 1) isInPart[index] = true
  }
  const kept = [0]
  for (let index = 0; index < length; index += 1) kept.push((kept[index] ?? 0) + (isInPart[index] === true ? 0 : 1))
  return kept
}

interface _Api___wordOf__Part_ {
  part: _Part_Reading_
  word_Move: string
}

function wordOf__Part({
  part,
  word_Move
}: _Api___wordOf__Part_): string {
  if (part.role === "MOVED_OUT" || part.role === "MOVED_IN") return word_Move
  if (part.kind === "NEW") return "inserted"
  if (part.kind === "REMOVED") return "removed"
  return "replaced"
}

interface _Api___rangeOf__Offsets_ {
  text: _Text_Model_
  from: number
  to: number
}

function rangeOf__Offsets({
  text,
  from,
  to
}: _Api___rangeOf__Offsets_): _Range_Text_ {
  return {
    from: positionOf__Offset({
      text,
      offset: from
    }),
    to: positionOf__Offset({
      text,
      offset: to
    })
  }
}

interface _Api___positionOf__Offset_ {
  text: _Text_Model_
  offset: number
}

function positionOf__Offset({
  text,
  offset
}: _Api___positionOf__Offset_): _Position_Text_ {
  let rest = offset
  for (let line = 0; line < text.lines.length; line += 1) {
    const length = [...`${text.lines[line] ?? ""}`].length
    if (rest <= length) {
      return {
        line,
        offset: rest
      }
    }
    rest -= length + 1
  }
  const line = text.lines.length - 1
  return {
    line,
    offset: [...`${text.lines[line] ?? ""}`].length
  }
}
