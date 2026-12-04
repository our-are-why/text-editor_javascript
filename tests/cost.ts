import type { _Reading_Structure_ } from "../source/core/documents/index.ts"

export {
  type _Api___costOf__Reading_,
  type _Cost_Reading_,
  costOf__Reading,
  costUnit,
  costMove
}

interface _Api___costOf__Reading_ {
  reading: _Reading_Structure_
  text_Before: string
  text_After: string
}

interface _Cost_Reading_ {
  chars: number
  cost: number
}

// what a reading costs, so where neither of two readings is plainly right,
// a tangled rewrite, which explains the change the more cheaply is
// measured, never judged by eye: what it marks taken out or put in, spacing
// aside, its characters; and that with each unit it says, costUnit, and
// each move, costMove, weighed in. A test pins a tangled reading by it,
// costing no more than it does, so it fails only if the reading gets worse.
// The mutation campaign's effect scores survivors by it too,
// scripts/mutants.ts
function costOf__Reading({
  reading,
  text_Before,
  text_After
}: _Api___costOf__Reading_): _Cost_Reading_ {
  const codePoints = {
    BEFORE: Array.from(text_Before),
    AFTER: Array.from(text_After)
  }
  let chars = 0
  let moves = 0
  for (const unit of reading.units) {
    if (unit.isMoved) moves += 1
    for (const part of unit.parts) {
      if (part.role === "TAKEN_OUT" || part.role === "PUT_IN") chars += codePoints[part.side].slice(part.from, part.to).filter((char) => char.trim() !== "").length
    }
  }
  return {
    chars,
    cost: chars + costUnit * reading.units.length + costMove * moves
  }
}

const costUnit = 5

const costMove = 10
