import {
  expect,
  test
} from "bun:test"
import fc from "fast-check"
import {
  parseTexts_Line,
  indexOf__Position,
  unitsOf__Lines,
  issuesOf__Units,
  composedOf__Units,
  changesOf__Units,
  type _Unit_Reading_,
  type _Text_Model_
} from "../source/core/documents/index.ts"
import { checkedFuzz } from "./fuzzing.ts"

// a reading of what changed between two texts, the documents part's, as an
// agent says what its changes are: units, each lines of the text before and
// lines of the text after, read as edited or rewritten. Drawn at random: two
// texts of a few short lines, some alike, the second the first edited a line
// at a time or another altogether. What must hold, against what the units'
// changes do applied to the first text, worked out here apart: the reading
// the line pass gives passes the check and gives the second text exactly;
// so does any made from it by joining neighbouring units over the lines kept
// between them, as an agent reads a function that's new whole, either way;
// a reading the check takes, however it was drawn, gives the second text
// exactly, so the check never takes one that doesn't; and two readings, the
// first text to the second and the second to a third, composed, a revision's
// next version, pass the check and give the third

const linesText = fc.array(
  fc.constantFrom(
    "a",
    "b",
    "",
    "  x = 1;",
    "}",
    "return y;"
  ),
  {
    minLength: 1,
    maxLength: 8
  }
)

const linesEdited = (lines: Array<string>) => fc.array(
  fc.record({
    at: fc.nat(),
    count_Out: fc.nat({
      max: 2
    }),
    lines_In: fc.array(
      fc.constantFrom(
        "a",
        "c",
        "",
        "  x = 2;",
        "}"
      ),
      {
        maxLength: 2
      }
    )
  }),
  {
    maxLength: 3
  }
).map((edits) => {
  const lines_After = edits.reduce(
    (lines_Each, edit) => {
      const at = edit.at % (lines_Each.length + 1)
      return [
        ...lines_Each.slice(
          0,
          at
        ),
        ...edit.lines_In,
        ...lines_Each.slice(at + edit.count_Out)
      ]
    },
    lines
  )
  return lines_After.length === 0
    ? [
      ""
    ]
    : lines_After
})

const pairsText = linesText.chain((lines_Before) => fc.tuple(
  fc.constant(lines_Before),
  fc.oneof(
    linesEdited(lines_Before),
    linesText
  )
))

// a text's lines as the documents part holds them
function textOf(
  lines: Array<string>
): _Text_Model_ {
  return {
    lines: parseTexts_Line(lines.join("\n")),
    marks: []
  }
}

interface _Api___appliedOf_ {
  lines_Before: Array<string>
  lines_After: Array<string>
  units: Array<_Unit_Reading_>
}

// the units' changes applied to the text before, in the units' order where
// two are at one place, as doctor applies a proposal's, from the last back,
// as flat text, its characters one code unit each here
function appliedOf({
  lines_Before,
  lines_After,
  units
}: _Api___appliedOf_): string {
  const text_Before = textOf(lines_Before)
  const text_After = textOf(lines_After)
  const flat_After = lines_After.join("\n")
  return changesOf__Units({
    text_Before,
    text_After,
    units
  })
    .map((change) => ({
      from: indexOf__Position({
        text_Model: text_Before,
        position: change.range_Before.from
      }),
      to: indexOf__Position({
        text_Model: text_Before,
        position: change.range_Before.to
      }),
      text: flat_After.slice(
        indexOf__Position({
          text_Model: text_After,
          position: change.range_After.from
        }),
        indexOf__Position({
          text_Model: text_After,
          position: change.range_After.to
        })
      )
    }))
    .toSorted((change, change_Other) => change.from - change_Other.from)
    .reduceRight(
      (flat, change) => `${flat.slice(
        0,
        change.from
      )}${change.text}${flat.slice(change.to)}`,
      lines_Before.join("\n")
    )
}

// a reading made from another by joining runs of neighbouring units, with
// the lines kept between them, each read as the picks say
function joinedOf(
  units: Array<_Unit_Reading_>,
  picks: Array<number>
): Array<_Unit_Reading_> {
  const units_Joined: Array<_Unit_Reading_> = []
  for (const [index, unit] of units.entries()) {
    const pick = picks[index % Math.max(1, picks.length)] ?? 0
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

test("the line pass's reading of any two texts passes the check and gives the second exactly; so does one made from it by joining neighbouring units over the lines kept between them, read either way", () => {
  checkedFuzz({
    name: "read",
    arbitrary: fc.tuple(
      pairsText,
      fc.array(
        fc.nat({
          max: 60
        }),
        {
          minLength: 1,
          maxLength: 6
        }
      )
    ),
    predicate: ([
      [
        lines_Before,
        lines_After
      ],
      picks
    ]) => {
      const units = unitsOf__Lines({
        lines_Before,
        lines_After
      })
      for (const units_Read of [
        units,
        joinedOf(
          units,
          picks
        )
      ]) {
        const issues = issuesOf__Units({
          units: units_Read,
          lines_Before,
          lines_After
        })
        if (issues.length > 0) throw new Error(`${JSON.stringify(lines_Before)} to ${JSON.stringify(lines_After)}, read ${JSON.stringify(units_Read)}, refused: ${issues.join("; ")}`)
        const applied = appliedOf({
          lines_Before,
          lines_After,
          units: units_Read
        })
        if (applied !== lines_After.join("\n")) throw new Error(`${JSON.stringify(lines_Before)} to ${JSON.stringify(lines_After)}, read ${JSON.stringify(units_Read)}, gives ${JSON.stringify(applied)}`)
      }
    },
    numRuns: 500
  })
})

test("a reading the check takes, units drawn at random anywhere, gives the second text exactly, so the check never takes one that doesn't", () => {
  checkedFuzz({
    name: "read-checked",
    arbitrary: pairsText.chain(([
      lines_Before,
      lines_After
    ]) => fc.tuple(
      fc.constant(lines_Before),
      fc.constant(lines_After),
      fc.array(
        fc.record({
          before: fc.tuple(
            fc.nat({
              max: lines_Before.length
            }),
            fc.nat({
              max: 3
            })
          ),
          after: fc.tuple(
            fc.nat({
              max: lines_After.length
            }),
            fc.nat({
              max: 3
            })
          ),
          isRewritten: fc.boolean()
        }),
        {
          maxLength: 3
        }
      )
    )),
    predicate: ([
      lines_Before,
      lines_After,
      drawns
    ]) => {
      const units = drawns.map((drawn): _Unit_Reading_ => ({
        before: {
          first: drawn.before[0],
          last: Math.min(
            lines_Before.length - 1,
            drawn.before[0] + drawn.before[1] - 1
          )
        },
        after: {
          first: drawn.after[0],
          last: Math.min(
            lines_After.length - 1,
            drawn.after[0] + drawn.after[1] - 1
          )
        },
        reading: drawn.isRewritten ? "REWRITTEN" : "EDITED"
      }))
      const issues = issuesOf__Units({
        units,
        lines_Before,
        lines_After
      })
      if (issues.length > 0) return
      const applied = appliedOf({
        lines_Before,
        lines_After,
        units
      })
      if (applied !== lines_After.join("\n")) throw new Error(`${JSON.stringify(lines_Before)} to ${JSON.stringify(lines_After)}, read ${JSON.stringify(units)}, taken, gives ${JSON.stringify(applied)}`)
    },
    numRuns: 1000
  })
})

test("two readings, the first text to the second and the second to a third, composed, as a revision's next version is, pass the check and give the third exactly", () => {
  checkedFuzz({
    name: "read-composed",
    arbitrary: pairsText.chain(([
      lines_Before,
      lines_Middle
    ]) => fc.tuple(
      fc.constant(lines_Before),
      fc.constant(lines_Middle),
      fc.oneof(
        linesEdited(lines_Middle),
        linesText
      ),
      fc.array(
        fc.nat({
          max: 60
        }),
        {
          minLength: 1,
          maxLength: 6
        }
      )
    )),
    predicate: ([
      lines_Before,
      lines_Middle,
      lines_After,
      picks
    ]) => {
      const units = composedOf__Units({
        units_First: unitsOf__Lines({
          lines_Before,
          lines_After: lines_Middle
        }),
        units_Second: joinedOf(
          unitsOf__Lines({
            lines_Before: lines_Middle,
            lines_After
          }),
          picks
        ),
        lines_Before,
        lines_Middle,
        lines_After
      })
      const issues = issuesOf__Units({
        units,
        lines_Before,
        lines_After
      })
      if (issues.length > 0) throw new Error(`${JSON.stringify(lines_Before)} to ${JSON.stringify(lines_Middle)} to ${JSON.stringify(lines_After)}, composed ${JSON.stringify(units)}, refused: ${issues.join("; ")}`)
      const applied = appliedOf({
        lines_Before,
        lines_After,
        units
      })
      if (applied !== lines_After.join("\n")) throw new Error(`${JSON.stringify(lines_Before)} to ${JSON.stringify(lines_Middle)} to ${JSON.stringify(lines_After)}, composed ${JSON.stringify(units)}, gives ${JSON.stringify(applied)}`)
    },
    numRuns: 500
  })
})

test("backoff's last lines rewritten as one, and withJitter new, read so: the check takes it, the line pass having kept the line withJitter's body shares with backoff's old last; the old line removed with backoff's, the function new whole", () => {
  const lines_Before = [
    "export function backoff(n) {",
    "  const delay = BASE_DELAY_MS * 2 ** (n - 1);",
    "  return delay + Math.random() * (delay / 2);",
    "}"
  ]
  const lines_After = [
    "export function backoff(n) {",
    "  return withJitter(Math.min(BASE_DELAY_MS * 2 ** (n - 1), MAX_DELAY_MS));",
    "}",
    "",
    "function withJitter(delay) {",
    "  return delay + Math.random() * (delay / 2);",
    "}"
  ]
  const units_Line = unitsOf__Lines({
    lines_Before,
    lines_After
  })
  const units_Read: Array<_Unit_Reading_> = [
    {
      before: {
        first: 1,
        last: 2
      },
      after: {
        first: 1,
        last: 1
      },
      reading: "REWRITTEN"
    },
    {
      before: {
        first: 4,
        last: 3
      },
      after: {
        first: 3,
        last: 6
      },
      reading: "REWRITTEN"
    }
  ]
  expect(units_Line.map((unit) => [unit.before.first, unit.before.last, unit.after.first, unit.after.last])).toEqual([[1, 1, 1, 4]])
  expect(issuesOf__Units({
    units: units_Read,
    lines_Before,
    lines_After
  })).toEqual([])
  expect(appliedOf({
    lines_Before,
    lines_After,
    units: units_Read
  })).toBe(lines_After.join("\n"))
  expect(issuesOf__Units({
    units: [
      {
        ...units_Read[0]!,
        before: {
          first: 1,
          last: 1
        }
      },
      units_Read[1]!
    ],
    lines_Before,
    lines_After
  })).toEqual(["lines no unit holds are 2 as you were given them, lines 3–4, and 1 in your copy, line 3: a line that changed is in no unit"])
})
