import type { _Unit_Reading_ } from "../source/core/documents/index.ts"

export {
  joinedOf__Units
}

// what the readings' properties draw on, shared: a reading made from another,
// as an agent reads doctor's blocks its own way, by joining runs of
// neighbouring units, with the lines kept between them, each read as the
// picks say, edited or rewritten

function joinedOf__Units(
  units: Array<_Unit_Reading_>,
  picks: Array<number>
): Array<_Unit_Reading_> {
  const units_Joined: Array<_Unit_Reading_> = []
  for (const [index, unit] of units.entries()) {
    const pick = picks[index % Math.max(
      1,
      picks.length
    )] ?? 0
    const unit_Last = units_Joined.at(-1)
    const reading = pick % 2 === 0 ? "EDITED" : "REWRITTEN"
    if (unit_Last !== undefined && pick % 3 === 0) {
      units_Joined[units_Joined.length - 1] = {
        before: {
          first: unit_Last.before.first,
          last: unit.before.last
        },
        after: {
          first: unit_Last.after.first,
          last: unit.after.last
        },
        reading
      }
      continue
    }
    units_Joined.push({
      ...unit,
      reading
    })
  }
  return units_Joined
}
