import fc from "fast-check"
import {
  readOf__Structure,
  type _Reading_Structure_,
  type _Role_Part_,
  parseTexts_Line,
  type _Text_Model_,
  flatOf__Text,
  indexOf__Position,
  textWith__Sources
} from "../source/core/documents/index.ts"
import { MODULE_STRUCTURE as module_JavaScript } from "../structures/javascript.ts"
import { issuesOf } from "./held.ts"
import {
  _Shell_,
  changesOf__Copy,
  type _File_Copy_
} from "../source/core/shell/index.ts"
import {
  _Agent_,
  type _Copy_Agent_
} from "../source/agent/protocol/index.ts"
import { readingsOf__Copy } from "../source/program/Structures_Program.ts"
import { structuresReady } from "./structures.ts"

export {
  arbitrary_Planted,
  arbitrary_Apart,
  issuesOf__Grouped,
  type _Api___issuesOf__Grouped_,
  type _Input_Planted_,
  issuesOf__Planted,
  type _Api___issuesOf__Planted_,
  plantedOf,
  type _Api___plantedOf_,
  type _Planted_,
  textOf__Idea,
  type _Api___textOf__Idea_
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

// ideas apart: enough blocks for each idea its own, and no rename, as it
// touches every block
const arbitrary_Apart: fc.Arbitrary<_Input_Planted_> = fc.record({
  blocks: fc.array(
    fc.record({
      kind: fc.constantFrom<_Kind_Block_>(
        "FUNCTION",
        "CALLBACK"
      ),
      count: fc.integer({
        min: 1,
        max: 4
      })
    }),
    {
      minLength: 3,
      maxLength: 6
    }
  ),
  ideas: fc.array(
    fc.tuple(
      fc.constantFrom<_Kind_Idea_>(
        "ADD",
        "REMOVE",
        "MOVE",
        "NUMBER",
        "WRAP",
        "EXTRACT"
      ),
      fc.nat(),
      fc.nat(),
      fc.nat()
    ),
    {
      minLength: 1,
      maxLength: 3
    }
  )
})

interface _Api___issuesOf__Grouped_ {
  input: _Input_Planted_
}

// ideas planted apart, handed back by an agent that knows them, through
// the protocol itself: `doctor changes`, each change known by the blocks
// its words are in, either side, so by its idea; one proposal for each
// idea, the moves found between its own changes, a frame over the file;
// `doctor verify`, `doctor done`. What's wrong said: a change holding two
// ideas, which no agent could part; a grouping verify or done won't take;
// an idea's proposal that, applied alone, isn't the file with that idea
// alone; all of them applied together not the copy
function issuesOf__Grouped({
  input
}: _Api___issuesOf__Grouped_): Array<string> {
  const planted = plantedOf({
    input,
    isApart: true
  })
  if (planted.text_Before === planted.text_After) return []
  const textOf = (text: string): _Text_Model_ => ({
    lines: parseTexts_Line(text),
    marks: []
  })
  const shell = new _Shell_({
    model_Shell: {
      model_Tasks: {
        tasks: []
      },
      model_Documents: {
        documents: []
      },
      jobs: [],
      renames: [],
      bases_Edit: new Map(),
      problems_Task: new Map()
    },
    clock: () => 0,
    observers: [
      {
        changed: () => {},
        effected: () => {}
      }
    ]
  })
  const agent = new _Agent_({
    modelOf: () => shell.model_Shell,
    observers: [
      {
        sent: (command_Shell) => shell.handle(command_Shell)
      }
    ]
  })
  shell.handle({
    kind: "OPEN_DOCUMENT",
    ending: "LF",
    path: PATH_PLANTED,
    text: textOf(planted.text_Before),
    isPresent: true
  })
  shell.handle({
    kind: "DRAFT",
    request: {
      id: "r-1",
      notes: "Plant the ideas.",
      aim: {
        kind: "DOCUMENT",
        path: PATH_PLANTED,
        words: {
          kind: "ALL"
        }
      }
    },
    isStarting: true,
    path: PATH_PLANTED
  })
  agent.offeredOf({
    from: {
      kind: "ANY"
    },
    at: 0,
    command_Agent: "doctor",
    command_Wait: "doctor wait"
  })
  const calledOf = (
    kind_Call: "CHECK" | "CHANGES" | "VERIFY" | "DONE",
    said: object,
    copy: _Copy_Agent_
  ) => agent.called({
    kind_Call,
    id_Job: "j-1",
    note: "",
    said,
    copy,
    clashesOf: () => [],
    at: 1,
    command_Agent: "doctor"
  })
  calledOf(
    "CHECK",
    {},
    {
      path: "/copy",
      files: [],
      unplaceables: [],
      problems: [],
      readings: []
    }
  )
  const document = shell.documentOf(PATH_PLANTED)
  const files: Array<_File_Copy_> = [
    {
      given: {
        path: PATH_PLANTED,
        version: document.version,
        text_Document: document.text,
        ending: document.ending,
        proposed: [],
        sources: [],
        text: document.text,
        isPresent: true,
        frames: []
      },
      effect: {
        kind: "CHANGE"
      },
      text_Copy: textOf(planted.text_After)
    }
  ]
  const copy: _Copy_Agent_ = {
    path: "/copy",
    files,
    unplaceables: [],
    problems: [],
    readings: readingsOf__Copy({
      files,
      structures: structuresReady
    })
  }
  const answer_Changes = calledOf(
    "CHANGES",
    {},
    copy
  )
  if (answer_Changes.kind !== "CHANGES") return [`doctor changes answered ${answer_Changes.kind}`]
  const ideas_Change = ideasOf__Changes({
    planted,
    changes: changesOf__Copy({
      files,
      readings: copy.readings
    }),
    given: document.text
  })
  const issues_Fused = [...ideas_Change].flatMap(([
    number,
    ideas
  ]) => ideas.length === 1 && ideas[0] !== -1
    ? []
    : ideas.includes(-1)
      ? [`change ${number} holds words of a block no idea touched`]
      : [`change ${number} holds the words of ideas ${ideas.join(" and ")}, which no agent could part`])
  if (issues_Fused.length > 0) return issues_Fused
  const indices_Idea = [...new Set([...ideas_Change.values()].flat())].toSorted((index, index_Other) => index - index_Other)
  const ideaOf = (number: number) => ideas_Change.get(number)?.[0] ?? -1
  const said = {
    stamp: answer_Changes.stamp,
    moves: answer_Changes.moves.filter((move) => ideaOf(move.from) === ideaOf(move.to)),
    frames: [
      {
        path: PATH_PLANTED,
        first: 1,
        last: document.text.lines.length
      }
    ],
    proposals: indices_Idea.map((index) => ({
      title: `Idea ${index}`,
      why: "Planted.",
      changes: [...ideas_Change].flatMap(([
        number,
        ideas
      ]) => ideas[0] === index ? [number] : []),
      answers: ["r-1"]
    })),
    notes: [
      {
        request: "r-1",
        note: "Each idea its own proposal."
      }
    ]
  }
  const answer_Verified = calledOf(
    "VERIFY",
    said,
    copy
  )
  if (answer_Verified.kind !== "VERIFIED" || answer_Verified.issues.length > 0) return [`doctor verify: ${answer_Verified.kind === "VERIFIED" ? answer_Verified.issues.join("; ") : answer_Verified.kind}`]
  const answer_Done = calledOf(
    "DONE",
    said,
    copy
  )
  if (answer_Done.kind !== "HANDED_BACK") return [`doctor done: ${answer_Done.kind === "REFUSED" ? answer_Done.issues.join("; ") : answer_Done.kind}`]
  const task = shell.taskOf("T-1")
  const head = task?.kind === "OPEN" ? task.heads.find((head_Each) => head_Each.path === PATH_PLANTED) : undefined
  if (task === undefined || head === undefined) return ["no head landed on the task"]
  const textWith = (sources: Array<string>) => flatOf__Text(textWith__Sources({
    model_TextEditor: {
      document: shell.documentOf(PATH_PLANTED).text,
      proposed: head.proposed
    },
    sources
  }))
  const ids_Proposal = indices_Idea.map((index) => task.proposals.find((proposal) => proposal.title === `Idea ${index}`)?.id ?? "")
  return [
    ...indices_Idea.flatMap((index, position) => textWith([ids_Proposal[position] ?? ""]) === textOf__Idea({
      planted,
      index
    })
      ? []
      : [`idea ${index}'s proposal, applied alone, isn't the file with that idea alone`]),
    ...textWith(ids_Proposal) === planted.text_After ? [] : ["every idea's proposal applied isn't the copy"]
  ]
}

const PATH_PLANTED = "planted.js"

interface _Api___ideasOf__Changes_ {
  planted: _Planted_
  changes: ReturnType<typeof changesOf__Copy>
  given: _Text_Model_
}

// each change's ideas, by the blocks of the words it takes out and puts
// in, its spans placed on both texts in order, each after where the ones
// before it leave the copy
function ideasOf__Changes({
  planted,
  changes,
  given
}: _Api___ideasOf__Changes_): Map<number, Array<number>> {
  const ideaOf__Block = new Map<number, number>()
  planted.ids_Block__Idea.forEach((ids_Block, index) => {
    for (const id_Block of ids_Block) {
      ideaOf__Block.set(
        id_Block,
        index
      )
    }
  })
  const blockOf__Line = (
    lines: Array<_Line_Rendered_>,
    statements: Map<number, _Statement_Placed_>,
    line: number
  ) => {
    const tag = lines[line]?.tag
    if (tag === undefined || tag.kind === "BLANK") return -1
    return tag.kind === "HEAD" || tag.kind === "FOOT" ? tag.id : statements.get(tag.id)?.id_Block ?? -1
  }
  const linesOf = (text: string) => {
    const starts = [0]
    Array.from(text).forEach((codePoint, index) => {
      if (codePoint === "\n") starts.push(index + 1)
    })
    return (offset: number) => {
      let line = 0
      while (line + 1 < starts.length && (starts[line + 1] ?? 0) <= offset) line += 1
      return line
    }
  }
  const lineOf__Before = linesOf(planted.text_Before)
  const lineOf__After = linesOf(planted.text_After)
  const ideas = new Map<number, Array<number>>()
  let delta = 0
  for (const change of changes.toSorted((change, change_Other) => change.number - change_Other.number)) {
    const from = indexOf__Position({
      text_Model: given,
      position: change.range.from
    })
    const before = Array.from(change.before)
    const after = Array.from(change.after)
    const ideas_Here = new Set<number>()
    before.forEach((codePoint, offset) => {
      if (codePoint.trim() === "") return
      const idea = ideaOf__Block.get(blockOf__Line(planted.lines_Before, planted.statements_Before, lineOf__Before(from + offset)))
      ideas_Here.add(idea ?? -1)
    })
    after.forEach((codePoint, offset) => {
      if (codePoint.trim() === "") return
      const idea = ideaOf__Block.get(blockOf__Line(planted.lines_After, planted.statements_After, lineOf__After(from + delta + offset)))
      ideas_Here.add(idea ?? -1)
    })
    delta += after.length - before.length
    ideas.set(
      change.number,
      [...ideas_Here].toSorted((idea, idea_Other) => idea - idea_Other)
    )
  }
  return ideas
}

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
    input,
    isApart: false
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
  model_Before: _Model_Planted_
  model_After: _Model_Planted_
  ids_Block__Idea: Array<Set<number>>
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
  isApart: boolean
}

// the file before and after the ideas, its lines each tagged with what they
// are, and what each statement and block was either side; and the blocks
// each idea touched. Apart, each idea's given blocks no other's touched, a
// move two, an extraction its new function too, and no rename, as it
// touches every block, so no two ideas share a line
function plantedOf({
  input,
  isApart
}: _Api___plantedOf_): _Planted_ {
  const model_Before = modelOf__Input({
    blocks: input.blocks
  })
  const ids_Moved = new Set<number>()
  const ids_Block__Idea: Array<Set<number>> = []
  const model_After = input.ideas.reduce(
    (
      model,
      idea,
      index
    ) => appliedOf__Idea({
      model,
      idea,
      index,
      ids_Moved,
      ids_Block__Idea,
      isApart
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
    model_Before,
    model_After,
    ids_Block__Idea,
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
  ids_Block__Idea: Array<Set<number>>
  isApart: boolean
}

// an idea applied to the file's model, its targets picked by its numbers,
// nothing done where it can't be, a block left with no statement; apart,
// only among blocks no idea touched before it, and no rename. What blocks
// it touched kept by its index
function appliedOf__Idea({
  model,
  idea,
  index,
  ids_Moved,
  ids_Block__Idea,
  isApart
}: _Api___appliedOf__Idea_): _Model_Planted_ {
  const next: _Model_Planted_ = structuredClone(model)
  const [
    kind,
    first,
    second,
    third
  ] = idea
  const ids_Used = new Set(ids_Block__Idea.flatMap((ids_Block) => [...ids_Block]))
  const blocks_Free = isApart ? next.blocks.filter((block_Each) => !ids_Used.has(block_Each.id)) : next.blocks
  const ids_Touched = new Set<number>()
  ids_Block__Idea[index] = ids_Touched
  const block = blocks_Free[first % Math.max(1, blocks_Free.length)]
  if (block === undefined || (isApart && kind === "RENAME")) return next
  const statements_Before = JSON.stringify(block.statements)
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
  if (kind === "MOVE" && block.statements.length > 0 && blocks_Free.length > 1) {
    const others = blocks_Free.filter((block_Other) => block_Other !== block)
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
      ids_Touched.add(target.id)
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
    ids_Touched.add(100 + index)
  }
  if (JSON.stringify(block.statements) !== statements_Before || ids_Touched.size > 0) ids_Touched.add(block.id)
  return next
}

interface _Api___textOf__Idea_ {
  planted: _Planted_
  index: number
}

// the file with one idea alone, as it was where no other touched it: each
// block of the file as it was, but those the idea touched as they are now,
// and the function it made, none of another's; ideas apart, so the same as
// had it been the only one
function textOf__Idea({
  planted,
  index
}: _Api___textOf__Idea_): string {
  const ids_Touched = planted.ids_Block__Idea[index] ?? new Set<number>()
  const ids_Before = new Set(planted.model_Before.blocks.map((block) => block.id))
  return renderedOf__Model({
    model: {
      ...planted.model_After,
      names: planted.model_Before.names,
      blocks: planted.model_After.blocks.flatMap((block) => ids_Touched.has(block.id)
        ? [block]
        : ids_Before.has(block.id)
          ? planted.model_Before.blocks.filter((block_Before) => block_Before.id === block.id)
          : [])
    }
  }).text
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
