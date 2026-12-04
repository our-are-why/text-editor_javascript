import fc from "fast-check"
import {
  readOf__Structure,
  type _Reading_Structure_,
  type _Role_Part_
} from "../source/core/documents/index.ts"
import { MODULE_STRUCTURE as module_JavaScript } from "../structures/javascript.ts"
import { issuesOf } from "./held.ts"

export {
  arbitrary_Planted,
  type _Input_Planted_,
  issuesOf__Planted,
  type _Api___issuesOf__Planted_,
  plantedOf,
  type _Planted_
}

// ideas planted in a JavaScript file, each known for what it touched, so a
// reading of the file before and after can be held to the truth: a file of
// blocks, named functions and unnamed callbacks, each a list of statements,
// every statement's text its own and long enough to be a move; then ideas
// applied in turn, a statement put in, taken out, moved into another block,
// its number edited, a name renamed through the file, a statement wrapped in
// an if, or a run of them taken out into a new function, its call put in
// their place. Plain data, so a failure's input is kept as it is

interface _Input_Planted_ {
  blocks: Array<_Block_Input_>
  ideas: Array<_Idea_Input_>
}

interface _Block_Input_ {
  kind: _Kind_Block_
  count: number
}

type _Kind_Block_ = "FUNCTION" | "CALLBACK"

type _Idea_Input_ = [
  kind: _Kind_Idea_,
  first: number,
  second: number,
  third: number
]

type _Kind_Idea_ = "ADD" | "REMOVE" | "MOVE" | "NUMBER" | "RENAME" | "WRAP" | "EXTRACT"

const arbitrary_Planted: fc.Arbitrary<_Input_Planted_> = fc.record({
  blocks: fc.array(
    fc.record({
      kind: fc.constantFrom<_Kind_Block_>(
        "FUNCTION",
        "CALLBACK"
      ),
      count: fc.integer({
        min: 1,
        max: 5
      })
    }),
    {
      minLength: 2,
      maxLength: 4
    }
  ),
  ideas: fc.array(
    fc.tuple(
      fc.constantFrom<_Kind_Idea_>(
        "ADD",
        "REMOVE",
        "MOVE",
        "NUMBER",
        "RENAME",
        "WRAP",
        "EXTRACT"
      ),
      fc.nat(),
      fc.nat(),
      fc.nat()
    ),
    {
      minLength: 1,
      maxLength: 4
    }
  )
})

interface _Api___issuesOf__Planted_ {
  input: _Input_Planted_
}

// what a reading of the planted file gets wrong, each said: what any
// reading must hold; nothing marked on a line no idea touched; a statement
// moved into another block read as moved, never taken out and put in, nor
// kept while what it passed is moved; a statement wrapped neither taken out
// nor put in, its if put in
function issuesOf__Planted({
  input
}: _Api___issuesOf__Planted_): Array<string> {
  const planted = plantedOf({
    input
  })
  const reading = readOf__Structure({
    module_Structure: module_JavaScript,
    text_Before: planted.text_Before,
    text_After: planted.text_After
  })
  const issues_Held = issuesOf(
    planted.text_Before,
    planted.text_After,
    reading
  )
  if (issues_Held.length > 0) return issues_Held
  const roles_Before = rolesOf__Reading({
    reading,
    side: "BEFORE",
    count: Array.from(planted.text_Before).length
  })
  const roles_After = rolesOf__Reading({
    reading,
    side: "AFTER",
    count: Array.from(planted.text_After).length
  })
  return [
    ...issuesOf__Side({
      lines: planted.lines_Before,
      roles: roles_Before,
      side: "BEFORE",
      planted
    }),
    ...issuesOf__Side({
      lines: planted.lines_After,
      roles: roles_After,
      side: "AFTER",
      planted
    })
  ]
}

interface _Planted_ {
  text_Before: string
  text_After: string
  lines_Before: Array<_Line_Rendered_>
  lines_After: Array<_Line_Rendered_>
  statements_Before: Map<number, _Statement_Placed_>
  statements_After: Map<number, _Statement_Placed_>
  heads_Before: Map<number, string>
  heads_After: Map<number, string>
  ids_Moved: Set<number>
}

interface _Statement_Placed_ {
  id_Block: number
  text: string
  isWrapped: boolean
}

interface _Api___plantedOf_ {
  input: _Input_Planted_
}

// the file before and after the ideas, its lines each tagged with what they
// are, and what each statement and block was either side
function plantedOf({
  input
}: _Api___plantedOf_): _Planted_ {
  const model_Before = modelOf__Input({
    blocks: input.blocks
  })
  const ids_Moved = new Set<number>()
  const model_After = input.ideas.reduce(
    (
      model,
      idea,
      index
    ) => appliedOf__Idea({
      model,
      idea,
      index,
      ids_Moved
    }),
    model_Before
  )
  const rendered_Before = renderedOf__Model({
    model: model_Before
  })
  const rendered_After = renderedOf__Model({
    model: model_After
  })
  return {
    text_Before: rendered_Before.text,
    text_After: rendered_After.text,
    lines_Before: rendered_Before.lines,
    lines_After: rendered_After.lines,
    statements_Before: rendered_Before.statements,
    statements_After: rendered_After.statements,
    heads_Before: rendered_Before.heads,
    heads_After: rendered_After.heads,
    ids_Moved
  }
}

interface _Model_Planted_ {
  names: _Names_Model_
  blocks: Array<_Block_Model_>
  count_Made: number
}

interface _Names_Model_ {
  value: string
  options: string
}

interface _Block_Model_ {
  id: number
  kind: _Kind_Block_
  name: string
  statements: Array<_Statement_Model_>
}

// a statement's text with its names to fill, {value} and {options}, so a
// rename's the file's names changed, every statement drawn with them
interface _Statement_Model_ {
  id: number
  template: string
  wrap: _Wrap_Statement_
}

type _Wrap_Statement_ = _BARE_Wrap_Statement_ | _WRAPPED_Wrap_Statement_

interface __BASE_Wrap_Statement_<Kind extends string> {
  kind: Kind
}

interface _BARE_Wrap_Statement_ extends __BASE_Wrap_Statement_<"BARE"> {}

interface _WRAPPED_Wrap_Statement_ extends __BASE_Wrap_Statement_<"WRAPPED"> {
  condition: string
}

interface _Api___modelOf__Input_ {
  blocks: Array<_Block_Input_>
}

function modelOf__Input({
  blocks
}: _Api___modelOf__Input_): _Model_Planted_ {
  let count_Made = 0
  return {
    names: {
      value: "value",
      options: "options"
    },
    blocks: blocks.map((block, index) => ({
      id: index,
      kind: block.kind,
      name: block.kind === "FUNCTION" ? `load${index}` : `step${index}`,
      statements: Array.from(
        {
          length: block.count
        },
        () => {
          count_Made += 1
          return {
            id: count_Made,
            template: templateOf__Statement(count_Made),
            wrap: WRAP_BARE
          }
        }
      )
    })),
    count_Made: count_Made + blocks.length
  }
}

// a statement of the file's own, of one of three shapes, its number its
// own, so no two statements are alike
function templateOf__Statement(
  index: number
): string {
  const shapes = [
    `record${index}({value}, ${10 + index});`,
    `const total${index} = compute${index}({options}, ${20 + index});`,
    `{options}.items${index}.push({value} * ${30 + index});`
  ]
  return shapes[index % shapes.length] ?? ""
}

const WRAP_BARE: _Wrap_Statement_ = {
  kind: "BARE"
}

interface _Api___appliedOf__Idea_ {
  model: _Model_Planted_
  idea: _Idea_Input_
  index: number
  ids_Moved: Set<number>
}

// an idea applied to the file's model, its targets picked by its numbers,
// nothing done where it can't be, a block left with no statement
function appliedOf__Idea({
  model,
  idea,
  index,
  ids_Moved
}: _Api___appliedOf__Idea_): _Model_Planted_ {
  const next: _Model_Planted_ = structuredClone(model)
  const [
    kind,
    first,
    second,
    third
  ] = idea
  const block = next.blocks[first % next.blocks.length]
  if (block === undefined) return next
  const id_New = next.count_Made + 1
  next.count_Made = id_New
  if (kind === "ADD") {
    block.statements.splice(
      second % (block.statements.length + 1),
      0,
      {
        id: id_New,
        template: `added${index}({value}, ${200 + index});`,
        wrap: WRAP_BARE
      }
    )
  }
  if (kind === "REMOVE" && block.statements.length > 1) {
    block.statements.splice(
      second % block.statements.length,
      1
    )
  }
  if (kind === "MOVE" && block.statements.length > 0 && next.blocks.length > 1) {
    const others = next.blocks.filter((block_Other) => block_Other !== block)
    const target = others[third % others.length]
    const [statement] = block.statements.splice(
      second % block.statements.length,
      1
    )
    if (target !== undefined && statement !== undefined) {
      target.statements.splice(
        (second + third) % (target.statements.length + 1),
        0,
        statement
      )
      ids_Moved.add(statement.id)
    }
  }
  if (kind === "NUMBER" && block.statements.length > 0) {
    const statement = block.statements[second % block.statements.length]
    if (statement !== undefined) statement.template = statement.template.replace(/(\d+)\);$/, (_match, number: string) => `${Number(number) + 100});`)
  }
  if (kind === "RENAME") {
    if (second % 2 === 0) next.names.value = "input"
    else next.names.options = "settings"
  }
  if (kind === "WRAP" && block.statements.length > 0) {
    const statement = block.statements[second % block.statements.length]
    if (statement !== undefined && statement.wrap.kind === "BARE") {
      statement.wrap = {
        kind: "WRAPPED",
        condition: `ready${index}`
      }
    }
  }
  if (kind === "EXTRACT" && block.statements.length > 0) {
    const from = second % block.statements.length
    const count = 1 + third % Math.min(
      3,
      block.statements.length - from
    )
    const statements = block.statements.splice(
      from,
      count,
      {
        id: id_New,
        template: `helper${index}({value}, {options});`,
        wrap: WRAP_BARE
      }
    )
    for (const statement of statements) ids_Moved.add(statement.id)
    next.blocks.splice(
      next.blocks.indexOf(block) + 1,
      0,
      {
        id: 100 + index,
        kind: "FUNCTION",
        name: `helper${index}`,
        statements
      }
    )
  }
  return next
}

interface _Rendered_ {
  text: string
  lines: Array<_Line_Rendered_>
  statements: Map<number, _Statement_Placed_>
  heads: Map<number, string>
}

interface _Line_Rendered_ {
  text: string
  tag: _Tag_Line_
}

type _Tag_Line_ = _HEAD_Tag_Line_ | _FOOT_Tag_Line_ | _STATEMENT_Tag_Line_ | _WRAP_Tag_Line_ | _BLANK_Tag_Line_

interface __BASE_Tag_Line_<Kind extends string> {
  kind: Kind
}

interface _HEAD_Tag_Line_ extends __BASE_Tag_Line_<"HEAD"> {
  id: number
}

interface _FOOT_Tag_Line_ extends __BASE_Tag_Line_<"FOOT"> {
  id: number
}

interface _STATEMENT_Tag_Line_ extends __BASE_Tag_Line_<"STATEMENT"> {
  id: number
}

interface _WRAP_Tag_Line_ extends __BASE_Tag_Line_<"WRAP"> {
  id: number
}

interface _BLANK_Tag_Line_ extends __BASE_Tag_Line_<"BLANK"> {}

interface _Api___renderedOf__Model_ {
  model: _Model_Planted_
}

function renderedOf__Model({
  model
}: _Api___renderedOf__Model_): _Rendered_ {
  const lines: Array<_Line_Rendered_> = []
  const statements = new Map<number, _Statement_Placed_>()
  const heads = new Map<number, string>()
  const parameters = `${model.names.value}, ${model.names.options}`
  model.blocks.forEach((block, index) => {
    if (index > 0) {
      lines.push({
        text: "",
        tag: TAG_BLANK
      })
    }
    const head = block.kind === "FUNCTION"
      ? `function ${block.name}(${parameters}) {`
      : `register("${block.name}", (${parameters}) => {`
    heads.set(
      block.id,
      head
    )
    lines.push({
      text: head,
      tag: {
        kind: "HEAD",
        id: block.id
      }
    })
    for (const statement of block.statements) {
      const text = statement.template.replaceAll("{value}", model.names.value).replaceAll("{options}", model.names.options)
      statements.set(
        statement.id,
        {
          id_Block: block.id,
          text,
          isWrapped: statement.wrap.kind === "WRAPPED"
        }
      )
      if (statement.wrap.kind === "WRAPPED") {
        lines.push({
          text: `  if (${statement.wrap.condition}) {`,
          tag: {
            kind: "WRAP",
            id: statement.id
          }
        })
        lines.push({
          text: `    ${text}`,
          tag: {
            kind: "STATEMENT",
            id: statement.id
          }
        })
        lines.push({
          text: "  }",
          tag: {
            kind: "WRAP",
            id: statement.id
          }
        })
      }
      else {
        lines.push({
          text: `  ${text}`,
          tag: {
            kind: "STATEMENT",
            id: statement.id
          }
        })
      }
    }
    lines.push({
      text: block.kind === "FUNCTION" ? "}" : "});",
      tag: {
        kind: "FOOT",
        id: block.id
      }
    })
  })
  return {
    text: `${lines.map((line) => line.text).join("\n")}\n`,
    lines,
    statements,
    heads
  }
}

const TAG_BLANK: _Tag_Line_ = {
  kind: "BLANK"
}

type _Role_Char_ = _Role_Part_ | "KEPT"

interface _Api___rolesOf__Reading_ {
  reading: _Reading_Structure_
  side: "BEFORE" | "AFTER"
  count: number
}

// each code point of a side's text, what the reading does with it
function rolesOf__Reading({
  reading,
  side,
  count
}: _Api___rolesOf__Reading_): Array<_Role_Char_> {
  const roles: Array<_Role_Char_> = Array.from(
    {
      length: count
    },
    (): _Role_Char_ => "KEPT"
  )
  for (const part of reading.units.flatMap((unit) => unit.parts)) {
    if (part.side !== side) continue
    for (let index = part.from; index < part.to; index += 1) roles[index] = part.role
  }
  return roles
}

interface _Api___issuesOf__Side_ {
  lines: Array<_Line_Rendered_>
  roles: Array<_Role_Char_>
  side: "BEFORE" | "AFTER"
  planted: _Planted_
}

// a side's lines held to what the ideas did to each
function issuesOf__Side({
  lines,
  roles,
  side,
  planted
}: _Api___issuesOf__Side_): Array<string> {
  const statements_Here = side === "BEFORE" ? planted.statements_Before : planted.statements_After
  const statements_There = side === "BEFORE" ? planted.statements_After : planted.statements_Before
  const heads_Here = side === "BEFORE" ? planted.heads_Before : planted.heads_After
  const heads_There = side === "BEFORE" ? planted.heads_After : planted.heads_Before
  const role_Moved: _Role_Part_ = side === "BEFORE" ? "MOVED_OUT" : "MOVED_IN"
  const role_Changed: _Role_Part_ = side === "BEFORE" ? "TAKEN_OUT" : "PUT_IN"
  // the blocks a statement was moved round in, ending where it began, its
  // order among the rest changed: there either side of the swap is fair,
  // one read as moved past the other, so the rest may read as moved
  const ids_Reordered = new Set([...planted.ids_Moved].flatMap((id) => {
    const before = planted.statements_Before.get(id)
    const after = planted.statements_After.get(id)
    return before !== undefined && after !== undefined && before.id_Block === after.id_Block ? [before.id_Block] : []
  }))
  const issues: Array<string> = []
  let start = 0
  lines.forEach((line, index) => {
    const codePoints = Array.from(line.text)
    const rolesOf = (role: _Role_Char_) => codePoints.filter((codePoint, offset) => codePoint.trim() !== "" && roles[start + offset] === role).length
    const count_Ink = codePoints.filter((codePoint) => codePoint.trim() !== "").length
    const count_Marked = count_Ink - rolesOf("KEPT")
    const where = `${side === "BEFORE" ? "before" : "after"}, line ${index + 1} ${JSON.stringify(line.text.trim())}`
    const tag = line.tag
    if (tag.kind === "HEAD" || tag.kind === "FOOT") {
      const isTouched = tag.kind === "HEAD" && heads_There.get(tag.id) !== heads_Here.get(tag.id)
      if (!isTouched && heads_There.has(tag.id) && count_Marked > 0) issues.push(`${where}: no idea touched its block's ${tag.kind === "HEAD" ? "head" : "end"}, but it's marked`)
    }
    if (tag.kind === "STATEMENT" || tag.kind === "WRAP") {
      const here = statements_Here.get(tag.id)
      const there = statements_There.get(tag.id)
      const isMoved = planted.ids_Moved.has(tag.id)
      const isChanged = there === undefined || here === undefined || isMoved || there.id_Block !== here.id_Block || there.text !== here.text
      const isWrapNew = here !== undefined && there !== undefined && here.isWrapped !== there.isWrapped
      const isReordered = here !== undefined && ids_Reordered.has(here.id_Block)
      if (!isChanged && !isWrapNew && count_Marked > 0 && !(isReordered && rolesOf(role_Moved) === count_Marked)) issues.push(`${where}: no idea touched it, but it's marked`)
      if (tag.kind === "STATEMENT" && !isChanged && isWrapNew && rolesOf(role_Changed) > 0) issues.push(`${where}: only wrapped, but it's ${role_Changed === "TAKEN_OUT" ? "taken out" : "put in"}`)
      if (tag.kind === "WRAP" && !isChanged && isWrapNew && side === "AFTER" && rolesOf("PUT_IN") !== count_Ink) issues.push(`${where}: its if is new, but it isn't all put in`)
      const isMovedAway = here !== undefined && there !== undefined && here.id_Block !== there.id_Block
      if (tag.kind === "STATEMENT" && isMovedAway && here.text === there.text && rolesOf(role_Moved) !== count_Ink) issues.push(`${where}: moved into another block, but it isn't all read as moved`)
      if (tag.kind === "STATEMENT" && isMovedAway && here.text !== there.text && (rolesOf(role_Moved) === 0 || rolesOf("KEPT") > 0)) issues.push(`${where}: moved into another block and edited, but it isn't read as moved`)
    }
    start += codePoints.length + 1
  })
  return issues
}
