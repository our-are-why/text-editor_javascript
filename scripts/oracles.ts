import fc from "fast-check"
import {
  readOf__Structure,
  type _Reading_Structure_,
  type _Slot_Structure_,
  type _Unit_Structure_,
  type _Part_Unit_,
  type _Role_Part_
} from "../source/core/documents/index.ts"
import { MODULE_STRUCTURE as moduleJavaScript } from "../structures/javascript.ts"
import {
  arbitrary_Planted,
  plantedOf,
  issuesOf__Reading_Planted,
  type _Input_Planted_,
  type _Planted_,
  type _Line_Rendered_
} from "../tests/planted.ts"

// how much the planted checks can be trusted, both ways, tests/planted.ts:
// for planted files drawn by seed, the reading the truth itself makes,
// which every check must take, any it doesn't a check crying wolf; that
// reading corrupted, an untouched statement marked, a move read as taken
// out and put in, a wrapped statement replaced, a part dropped, each of
// which a check must say, any it doesn't a check blind to what it's for;
// and doctor's reading of the file with its words renamed throughout, and
// with its indents doubled, which no check's verdict may change. Not part of
// bun test: a campaign, run now and then, notes/CONFIDENCE.md.
//
// bun scripts/oracles.ts [count] [seed]

interface _Found_Oracles_ {
  kind: string
  input: _Input_Planted_
  issues: Array<string>
}

interface _Counts_Oracles_ {
  tried: number
  wrong: number
}

// a reading made by hand, the truth's and its corruptions, has no slots: the
// planted checks read its units, what the agent's told, not what's drawn
const slotsNone: Array<_Slot_Structure_> = []

const count = Number(process.argv[2] ?? "300")
const seed = Number(process.argv[3] ?? "1")
// the words a rename puts in for the file's own, longer and shorter
const wordsRenamed = new Map([
  ["record", "writeEntry"],
  ["compute", "derive"],
  ["total", "sum"],
  ["items", "entriesOfTheList"],
  ["push", "add"],
  ["added", "putIn"],
  ["helper", "fn"]
])
const inputs = fc.sample(
  arbitrary_Planted,
  {
    numRuns: count,
    seed
  }
)
const counts = new Map<string, _Counts_Oracles_>()
const founds: Array<_Found_Oracles_> = []
for (const input of inputs) {
  const planted = plantedOf({
    input,
    isApart: false
  })
  if (planted.text_Before === planted.text_After) continue
  const truth = truthOf({
    planted
  })
  const issues_Truth = issuesOf__Reading_Planted({
    planted,
    reading: truth.reading
  })
  counted({
    kind: "the truth's reading complained of, a check crying wolf",
    isWrong: issues_Truth.length > 0,
    input,
    issues: issues_Truth
  })
  if (issues_Truth.length > 0) continue
  for (const corruption of corruptionsOf({
    planted,
    truth
  })) {
    const issues = issuesOf__Reading_Planted({
      planted,
      reading: corruption.reading
    })
    counted({
      kind: `${corruption.kind}, not said, a check blind to it`,
      isWrong: issues.length === 0,
      input,
      issues
    })
  }
  const isClear = issuesOf__Reading_Planted({
    planted,
    reading: readingOf({
      planted
    })
  }).length === 0
  for (const rewriting of [
    {
      kind: "words renamed",
      rewrite: (text: string) => text.replace(
        /\b(record|compute|total|items|push|added|helper)(\d*)/g,
        (
          _match,
          word: string,
          number: string
        ) => `${wordsRenamed.get(word) ?? word}${number}`
      )
    },
    {
      kind: "indents doubled",
      rewrite: (text: string) => text.replace(
        /^( +)/gm,
        (spaces) => `${spaces}${spaces}`
      )
    }
  ]) {
    const rewritten = rewrittenOf({
      planted,
      rewrite: rewriting.rewrite
    })
    const issues = issuesOf__Reading_Planted({
      planted: rewritten,
      reading: readingOf({
        planted: rewritten
      })
    })
    counted({
      kind: `${rewriting.kind}, the verdict changed`,
      isWrong: (issues.length === 0) !== isClear,
      input,
      issues
    })
  }
}
console.log(JSON.stringify(
  {
    seed,
    count,
    counts: Object.fromEntries(counts)
  },
  null,
  1
))
for (const found of founds) console.log(`\n${found.kind}:\n  ${JSON.stringify(found.input)}\n  ${found.issues.slice(0, 3).join("\n  ")}`)

interface _Api___counted_ {
  kind: string
  isWrong: boolean
  input: _Input_Planted_
  issues: Array<string>
}

// a check of the checks counted, and the first few of each kind gone wrong
// kept, with their inputs, to be run again
function counted({
  kind,
  isWrong,
  input,
  issues
}: _Api___counted_): void {
  const counts_Kind = counts.get(kind) ?? {
    tried: 0,
    wrong: 0
  }
  counts_Kind.tried += 1
  if (isWrong) {
    counts_Kind.wrong += 1
    if (founds.filter((found) => found.kind === kind).length < 3) {
      founds.push({
        kind,
        input,
        issues
      })
    }
  }
  counts.set(
    kind,
    counts_Kind
  )
}

interface _Api___readingOf_ {
  planted: _Planted_
}

function readingOf({
  planted
}: _Api___readingOf_): _Reading_Structure_ {
  return readOf__Structure({
    module_Structure: moduleJavaScript,
    text_Before: planted.text_Before,
    text_After: planted.text_After
  })
}

interface _Api___rewrittenOf_ {
  planted: _Planted_
  rewrite: (text: string) => string
}

// the planted file with its text rewritten the same way everywhere, each
// line, each statement's text and each block's head, so what's the same
// stays the same
function rewrittenOf({
  planted,
  rewrite
}: _Api___rewrittenOf_): _Planted_ {
  const linesOf = (lines: Array<_Line_Rendered_>) => lines.map((line) => ({
    ...line,
    text: rewrite(line.text)
  }))
  const lines_Before = linesOf(planted.lines_Before)
  const lines_After = linesOf(planted.lines_After)
  const statementsOf = (statements: _Planted_["statements_Before"]) => new Map([...statements].map(([
    id,
    statement
  ]) => [
    id,
    {
      ...statement,
      text: rewrite(statement.text)
    }
  ]))
  const headsOf = (heads: _Planted_["heads_Before"]) => new Map([...heads].map(([
    id,
    head
  ]) => [
    id,
    rewrite(head)
  ]))
  return {
    ...planted,
    text_Before: `${lines_Before.map((line) => line.text).join("\n")}\n`,
    text_After: `${lines_After.map((line) => line.text).join("\n")}\n`,
    lines_Before,
    lines_After,
    statements_Before: statementsOf(planted.statements_Before),
    statements_After: statementsOf(planted.statements_After),
    heads_Before: headsOf(planted.heads_Before),
    heads_After: headsOf(planted.heads_After)
  }
}

interface _Truth_ {
  reading: _Reading_Structure_
  units_Statement: Map<number, _Unit_Structure_>
}

interface _Api___truthOf_ {
  planted: _Planted_
}

type _Side_ = "BEFORE" | "AFTER"

interface _Place_Line_ {
  side: _Side_
  index: number
}

interface _Api___unitOf_ {
  key: string
  kind: _Unit_Structure_["kind"]
  isMoved: boolean
}

interface _Api___partsOf_ {
  place: _Place_Line_
  tokens: Array<_Token_>
  role: _Role_Part_
}

interface _Api___diffed_ {
  unit: _Unit_Structure_
  key_Before: string
  key_After: string
  isMoved: boolean
}

// the reading the truth makes, statement by statement: one taken out,
// taken out; one put in, put in; one moved, or moved round in its block,
// moved, its words that changed taken out and put in; one edited where it
// is, its words that changed; an if new round one, put in; a head renamed,
// its words that changed; a new function's head and end, put in
function truthOf({
  planted
}: _Api___truthOf_): _Truth_ {
  const units = new Map<string, _Unit_Structure_>()
  const unitOf = ({
    key,
    kind,
    isMoved
  }: _Api___unitOf_) => {
    const unit = units.get(key) ?? {
      kind,
      type: "statement",
      isMoved,
      parts: []
    }
    units.set(
      key,
      unit
    )
    return unit
  }
  const linesOf = (side: _Side_) => side === "BEFORE" ? planted.lines_Before : planted.lines_After
  const placeOf = (
    side: _Side_,
    key: string
  ): _Place_Line_ => ({
    side,
    index: linesOf(side).findIndex((line) => line.key === key)
  })
  const tokensAt = (place: _Place_Line_) => tokensOf(linesOf(place.side)[place.index]?.text ?? "")
  const partsOf = ({
    place,
    tokens,
    role
  }: _Api___partsOf_): Array<_Part_Unit_> => {
    const start = startOf({
      lines: linesOf(place.side),
      index: place.index
    })
    return tokens.map((token) => ({
      side: place.side,
      role,
      from: start + token.from,
      to: start + token.to
    }))
  }
  const wholeOf = (
    unit: _Unit_Structure_,
    place: _Place_Line_,
    role: _Role_Part_
  ) => {
    if (place.index === -1) return
    unit.parts.push(...partsOf({
      place,
      tokens: tokensAt(place),
      role
    }))
  }
  // a line either side, its words paired by their longest run in common:
  // the same moved, or kept, the rest taken out and put in
  const diffed = ({
    unit,
    key_Before,
    key_After,
    isMoved
  }: _Api___diffed_) => {
    const place_Before = placeOf(
      "BEFORE",
      key_Before
    )
    const place_After = placeOf(
      "AFTER",
      key_After
    )
    const tokens_Before = tokensAt(place_Before)
    const tokens_After = tokensAt(place_After)
    const common = commonOf({
      before: tokens_Before.map((token) => token.text),
      after: tokens_After.map((token) => token.text)
    })
    const kept_Before = new Set(common.map((pair) => pair[0]))
    const kept_After = new Set(common.map((pair) => pair[1]))
    const tokensWhere = (
      tokens: Array<_Token_>,
      kept: Set<number>,
      isKept: boolean
    ) => tokens.filter((_token, position) => kept.has(position) === isKept)
    unit.parts.push(
      ...partsOf({
        place: place_Before,
        tokens: tokensWhere(
          tokens_Before,
          kept_Before,
          false
        ),
        role: "TAKEN_OUT"
      }),
      ...partsOf({
        place: place_After,
        tokens: tokensWhere(
          tokens_After,
          kept_After,
          false
        ),
        role: "PUT_IN"
      })
    )
    if (isMoved) {
      unit.parts.push(
        ...partsOf({
          place: place_Before,
          tokens: tokensWhere(
            tokens_Before,
            kept_Before,
            true
          ),
          role: "MOVED_OUT"
        }),
        ...partsOf({
          place: place_After,
          tokens: tokensWhere(
            tokens_After,
            kept_After,
            true
          ),
          role: "MOVED_IN"
        })
      )
    }
    if (unit.kind === "MOVED" && unit.parts.some((part) => part.role === "TAKEN_OUT" || part.role === "PUT_IN")) unit.kind = "EDITED"
  }
  const units_Statement = new Map<number, _Unit_Structure_>()
  for (const [id, before] of planted.statements_Before) {
    const after = planted.statements_After.get(id)
    const keys_Wrap = [
      `WRAP_OPEN:${id}`,
      `WRAP_CLOSE:${id}`
    ]
    if (after === undefined) {
      const unit = unitOf({
        key: `statement:${id}`,
        kind: "REMOVED",
        isMoved: false
      })
      for (const key of [
        `STATEMENT:${id}`,
        ...keys_Wrap
      ]) {
        wholeOf(
          unit,
          placeOf(
            "BEFORE",
            key
          ),
          "TAKEN_OUT"
        )
      }
      units_Statement.set(
        id,
        unit
      )
      continue
    }
    const isMoved = planted.ids_Moved.has(id)
    if (isMoved || before.text !== after.text) {
      const unit = unitOf({
        key: `statement:${id}`,
        kind: isMoved ? "MOVED" : "EDITED",
        isMoved
      })
      diffed({
        unit,
        key_Before: `STATEMENT:${id}`,
        key_After: `STATEMENT:${id}`,
        isMoved
      })
      if (isMoved && before.isWrapped && after.isWrapped) {
        for (const key of keys_Wrap) {
          diffed({
            unit,
            key_Before: key,
            key_After: key,
            isMoved: true
          })
        }
      }
      else if (isMoved && before.isWrapped) {
        for (const key of keys_Wrap) {
          wholeOf(
            unit,
            placeOf(
              "BEFORE",
              key
            ),
            "TAKEN_OUT"
          )
        }
      }
      units_Statement.set(
        id,
        unit
      )
    }
    if (after.isWrapped && (!before.isWrapped || isMoved) && !(before.isWrapped && isMoved)) {
      const unit = unitOf({
        key: `wrap:${id}`,
        kind: "NEW",
        isMoved: false
      })
      for (const key of keys_Wrap) {
        wholeOf(
          unit,
          placeOf(
            "AFTER",
            key
          ),
          "PUT_IN"
        )
      }
    }
  }
  for (const [id, after] of planted.statements_After) {
    if (planted.statements_Before.has(id)) continue
    const unit = unitOf({
      key: `statement:${id}`,
      kind: "NEW",
      isMoved: false
    })
    for (const key of [
      `STATEMENT:${id}`,
      ...after.isWrapped
        ? [
          `WRAP_OPEN:${id}`,
          `WRAP_CLOSE:${id}`
        ]
        : []
    ]) {
      wholeOf(
        unit,
        placeOf(
          "AFTER",
          key
        ),
        "PUT_IN"
      )
    }
    units_Statement.set(
      id,
      unit
    )
  }
  for (const [id, head_After] of planted.heads_After) {
    const head_Before = planted.heads_Before.get(id)
    if (head_Before === undefined) {
      const unit = unitOf({
        key: `block:${id}`,
        kind: "NEW",
        isMoved: false
      })
      for (const key of [
        `HEAD:${id}`,
        `FOOT:${id}`
      ]) {
        wholeOf(
          unit,
          placeOf(
            "AFTER",
            key
          ),
          "PUT_IN"
        )
      }
      continue
    }
    if (head_Before !== head_After) {
      diffed({
        unit: unitOf({
          key: `head:${id}`,
          kind: "EDITED",
          isMoved: false
        }),
        key_Before: `HEAD:${id}`,
        key_After: `HEAD:${id}`,
        isMoved: false
      })
    }
  }
  return {
    reading: {
      units: [...units.values()].filter((unit) => unit.parts.length > 0),
      slots: slotsNone
    },
    units_Statement
  }
}

interface _Api___startOf_ {
  lines: Array<_Line_Rendered_>
  index: number
}

// where a line starts in its text, in code points
function startOf({
  lines,
  index
}: _Api___startOf_): number {
  return lines.slice(
    0,
    index
  ).reduce(
    (
      sum,
      line
    ) => sum + Array.from(line.text).length + 1,
    0
  )
}

interface _Token_ {
  text: string
  from: number
  to: number
}

// a line's words, as doctor's own are, a run of letters and digits a word,
// every other mark one of its own
function tokensOf(
  text: string
): Array<_Token_> {
  return [...text.matchAll(/[A-Za-z0-9_$]+|\S/g)].map((match) => ({
    text: match[0],
    from: match.index,
    to: match.index + match[0].length
  }))
}

interface _Api___commonOf_ {
  before: Array<string>
  after: Array<string>
}

// the longest run of words two lines have in common, in order, as pairs of
// their positions
function commonOf({
  before,
  after
}: _Api___commonOf_): Array<[number, number]> {
  const lengths = Array.from(
    {
      length: before.length + 1
    },
    () => new Array<number>(after.length + 1).fill(0)
  )
  for (let index = before.length - 1; index >= 0; index -= 1) {
    for (let index_Other = after.length - 1; index_Other >= 0; index_Other -= 1) {
      lengths[index]![index_Other] = before[index] === after[index_Other]
        ? lengths[index + 1]![index_Other + 1]! + 1
        : Math.max(
          lengths[index + 1]![index_Other]!,
          lengths[index]![index_Other + 1]!
        )
    }
  }
  const pairs: Array<[number, number]> = []
  let index = 0
  let index_Other = 0
  while (index < before.length && index_Other < after.length) {
    if (before[index] === after[index_Other]) {
      pairs.push([
        index,
        index_Other
      ])
      index += 1
      index_Other += 1
    }
    else if (lengths[index + 1]![index_Other]! >= lengths[index]![index_Other + 1]!) index += 1
    else index_Other += 1
  }
  return pairs
}

interface _Api___corruptionsOf_ {
  planted: _Planted_
  truth: _Truth_
}

interface _Corruption_ {
  kind: string
  reading: _Reading_Structure_
}

// the truth's reading corrupted in ways a check is there to say: an
// untouched statement marked, taken out and put in; a statement moved into
// another block read as taken out and put in; a statement only wrapped read
// as taken out and put in; a part dropped from what changed
function corruptionsOf({
  planted,
  truth
}: _Api___corruptionsOf_): Array<_Corruption_> {
  const corruptions: Array<_Corruption_> = []
  const units = truth.reading.units
  // a statement's line either side, its text whole, but its indent
  const replacedOf = (id: number): _Unit_Structure_ => ({
    kind: "REWRITTEN",
    type: "statement",
    isMoved: false,
    parts: ([
      "BEFORE",
      "AFTER"
    ] as const).map((side) => {
      const lines = side === "BEFORE" ? planted.lines_Before : planted.lines_After
      const index = lines.findIndex((line) => line.key === `STATEMENT:${id}`)
      const text = lines[index]?.text ?? ""
      const start = startOf({
        lines,
        index
      })
      return {
        side,
        role: side === "BEFORE" ? "TAKEN_OUT" : "PUT_IN",
        from: start + text.length - text.trimStart().length,
        to: start + Array.from(text).length
      }
    })
  })
  const idOf = (isWanted: (
    before: _Statement_Truth_,
    after: _Statement_Truth_
  ) => boolean) => [...planted.statements_Before].find(([
    id,
    before
  ]) => {
    const after = planted.statements_After.get(id)
    return after !== undefined && isWanted(
      {
        ...before,
        isMoved: planted.ids_Moved.has(id)
      },
      {
        ...after,
        isMoved: planted.ids_Moved.has(id)
      }
    )
  })?.[0]
  const id_Untouched = idOf((
    before,
    after
  ) => !before.isMoved && after.id_Block === before.id_Block && after.text === before.text && after.isWrapped === before.isWrapped)
  if (id_Untouched !== undefined) {
    corruptions.push({
      kind: "an untouched statement marked",
      reading: {
        units: [
          ...units,
          replacedOf(id_Untouched)
        ],
        slots: slotsNone
      }
    })
  }
  const id_Moved = idOf((
    before,
    after
  ) => after.id_Block !== before.id_Block)
  const unit_Moved = id_Moved === undefined ? undefined : truth.units_Statement.get(id_Moved)
  if (unit_Moved !== undefined) {
    corruptions.push({
      kind: "a move read as taken out and put in",
      reading: {
        units: units.map((unit) => unit !== unit_Moved
          ? unit
          : {
            ...unit,
            kind: "REWRITTEN",
            isMoved: false,
            parts: unit.parts.map((part) => ({
              ...part,
              role: part.role === "MOVED_OUT" ? "TAKEN_OUT" : part.role === "MOVED_IN" ? "PUT_IN" : part.role
            }))
          }),
        slots: slotsNone
      }
    })
  }
  const id_Wrapped = idOf((
    before,
    after
  ) => !before.isMoved && after.text === before.text && after.isWrapped && !before.isWrapped)
  if (id_Wrapped !== undefined) {
    corruptions.push({
      kind: "a statement only wrapped read as taken out and put in",
      reading: {
        units: [
          ...units,
          replacedOf(id_Wrapped)
        ],
        slots: slotsNone
      }
    })
  }
  const unit_Changed = units.find((unit) => unit.parts.some((part) => part.role === "TAKEN_OUT" || part.role === "PUT_IN"))
  const part_Dropped = unit_Changed?.parts.find((part) => part.role === "TAKEN_OUT" || part.role === "PUT_IN")
  if (unit_Changed !== undefined && part_Dropped !== undefined) {
    corruptions.push({
      kind: "a part of what changed dropped",
      reading: {
        units: units.map((unit) => unit !== unit_Changed
          ? unit
          : {
            ...unit,
            parts: unit.parts.filter((part) => part !== part_Dropped)
          }),
        slots: slotsNone
      }
    })
  }
  return corruptions
}

// a statement as the truth has it either side, and whether an idea moved it
interface _Statement_Truth_ {
  id_Block: number
  text: string
  isWrapped: boolean
  isMoved: boolean
}
