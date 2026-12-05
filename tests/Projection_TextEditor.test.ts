import { expect, test } from "bun:test"
import { parseModel_TextEditor, parseTexts_Line, type _Changes_Host_, type _Change_Host_, type _Model_TextEditor_, type _Boxed_Change_, VERSION_BOXES, type _Box_Change_ } from "../source/core/documents/Model_TextEditor.ts"
import { type _Over_Change_ } from "../source/core/documents/Model_Documents.ts"
import { viewModelOf__Model, type _Proposal_Host_, type _Task_Host_, type _Mode_Host_, type _Standing_Task_, type _Counts_Proposals_, type _Counts_Requests_ } from "../source/ui/editor/Projection_TextEditor.ts"
import { MODULE_READING_TEXT } from "../source/ui/editor/readings/text.ts"
import { MODULE_PLAINTEXT, isLines__Part_Frame, pointedAt__ViewModel, sectionOf__Run, textOf__Line, type _State_Task_, type _Header_ViewModel_, type _Decision_Proposal_, type _Status_Request_, type _Range_Lines_, type _ViewModel_TextEditor_, type _Line_Run_, type _Underlay_Text_, type _Run_Lines_ } from "../source/ui/editor/ViewModel_TextEditor.ts"
import { ACTIONS_REVIEW, roundsOf__Stale } from "../source/ui/host/index.ts"
import { model_retry, proposals_retry, stale_retry, ranges_retry, setup_retry } from "../playground/examples/javascript.ts"
import { model_readme, proposals_readme, stale_readme, ranges_readme, setup_readme } from "../playground/examples/markdown.ts"
import { perspective_Markdown } from "../playground/readings.ts"
import { PERSPECTIVE_CHANGES } from "../source/ui/editor/perspectives/changes.ts"
import { changes } from "../playground/documents/changes.ts"
import { proposalsCode } from "../playground/scenes/proposalsCode.ts"
import { proposalsNewFile, proposalsDeletedFile } from "../playground/scenes/proposalsFiles.ts"
import { proposalsThread } from "../playground/scenes/proposalsThread.ts"
import { proposalsProse } from "../playground/scenes/proposalsProse.ts"
import type {
  _Piece_Text_
} from "../source/core/documents/index.ts"

// a model from a document and its changes as a host writes them, the test
// failing, with why, if it's refused
function modelOf(
  multilineText: string,
  proposed: Array<_Changes_Host_>
): _Model_TextEditor_ {
  const result = parseModel_TextEditor({ multilineText, marks: [], proposed })
  if (result.kind === "REFUSED") throw new Error(result.refusals.map((refusal) => `${refusal.source}: ${refusal.reason}`).join("\n"))
  return result.model_TextEditor
}

// a whole line, or lines, replaced, as an agent quotes them and writes what
// they become
function linesOf(
  multilineText: string,
  first: number,
  last: number,
  next: string
): _Change_Host_ {
  const lines = multilineText.split("\n")
  return { boxed: { kind: "COMPARED" as const }, kind: "REPLACE", reading: "EDITED", within: [], range: { from: { line: first, offset: 0 }, to: { line: last, offset: (lines[last] ?? "").length } }, multilineText: next, marks: [] }
}

// what the playground, as host, says of a proposal
function proposalOf(
  source: string,
  title: string,
  rationale: string
): _Proposal_Host_ {
  return { source, title, state: "OPEN", effect: { kind: "CHANGE" as const }, status: "", rationale, requests: [], actions: ACTIONS_REVIEW, attributes: {}, questions: [] }
}

const round = proposalOf("round", "Call the attempt counter round", "n says nothing; round says what it counts.")
// a span of text, from one position to another, and what it becomes
function spanOf(
  from: [number, number],
  to: [number, number],
  next: string
): _Change_Host_ {
  return { boxed: { kind: "COMPARED" as const }, kind: "REPLACE", reading: "EDITED", within: [], range: { from: { line: from[0], offset: from[1] }, to: { line: to[0], offset: to[1] } }, multilineText: next, marks: [] }
}

// a view model as text, for its snapshot: every field of it, a line of text
// for each line drawn, and under it where its text is from, each stretch of
// it the document's or a change's, from a line and a character in it, and
// where it's drawn in the line; its rings after its lines, its list after
// its runs.
// Run ids, and each proposal's places, are numbered as they come, as what a
// scene calls them is no part of what's drawn. A field it doesn't know is a
// mistake in it, and throws, so nothing's left out unseen
function drawnAs(
  viewModel: _ViewModel_TextEditor_
): string {
  const ids = new Map<string, string>()
  const places = new Map<string, string>()
  const idOf = (id: string) => {
    if (!ids.has(id)) ids.set(id, `run ${ids.size + 1}`)
    return ids.get(id)
  }
  const placeOf = (source: string, place: string) => {
    const key = `${source} ${place}`
    if (!places.has(key)) places.set(key, String([...places.keys()].filter((each) => each.startsWith(`${source} `)).length + 1))
    return places.get(key)
  }
  // an object's fields, each one it's known to have, or a mistake
  const known = (object: object, fields: Array<string>, what: string) => {
    for (const field of Object.keys(object)) if (!fields.includes(field)) throw new Error(`a ${what} has a field the snapshot doesn't draw: ${field}`)
  }
  const attributesOf = (attributes: Record<string, string>) => {
    const entries = Object.entries(attributes).toSorted(([one], [other]) => one.localeCompare(other))
    return entries.length === 0 ? "" : `{${entries.map(([name, value]) => `${name}=${name === "data-place" ? placeOf(attributes["data-source"] ?? "", value) : value}`).join(" ")}}`
  }
  // an item as JSON, its fields in order of their names, as the order a
  // host writes them in is no part of what it says
  const sortedOf = (item: object) => JSON.stringify(item, (_, value: unknown) => value !== null && typeof value === "object" && !Array.isArray(value) ? Object.fromEntries(Object.entries(value).toSorted(([one], [other]) => one.localeCompare(other))) : value)
  const lineOf = (line: _Line_Run_) => {
    known(line, ["layer", "gutter", "note", "segments", "origins"], "line")
    for (const origin of line.origins) known(origin, ["from", "to", "id_Text", "position"], "origin")
    known(line.gutter, ["label", "marker", "pointed"], "gutter")
    if (line.note !== null) known(line.note, ["label", "target"], "note")
    for (const segment of line.segments) known(segment, ["text", "attributes"], "segment")
    const note = line.note === null ? "" : ` (${line.note.label} → ${line.note.target.source} ${line.note.target.side})`
    const origins = line.origins.map((origin) => `${origin.id_Text.kind === "DOCUMENT" ? "document" : `${origin.id_Text.source}#${origin.id_Text.index}`} ${origin.position.line}:${origin.position.offset} [${origin.from},${origin.to})`).join(" | ")
    return [
      `    ${JSON.stringify(line.gutter.label)} ${line.gutter.marker} ${line.gutter.pointed}${line.layer === "DOCUMENT" ? "" : ` ${line.layer}`}${note}: ${line.segments.map((segment) => `${JSON.stringify(segment.text)}${attributesOf(segment.attributes)}`).join(" ")}`,
      `      ⟵ ${origins}`
    ]
  }
  const underlayOf = (underlay: _Underlay_Text_) => {
    const attributes = attributesOf(underlay.attributes)
    if (underlay.kind === "STRETCH") {
      known(underlay, ["kind", "from", "to", "attributes"], "ring")
      return `      STRETCH ${underlay.from.line}:${underlay.from.offset}-${underlay.to.line}:${underlay.to.offset} ${attributes}`
    }
    if (underlay.kind === "POINT") {
      known(underlay, ["kind", "at", "attributes"], "notch")
      return `      POINT ${underlay.at.line}:${underlay.at.offset} ${attributes}`
    }
    if (underlay.kind === "UNDERLINE" || underlay.kind === "SQUIGGLE") {
      known(underlay, ["kind", "from", "to", "attributes"], "underline")
      return `      ${underlay.kind} ${underlay.from.line}:${underlay.from.offset}-${underlay.to.line}:${underlay.to.offset} ${attributes}`
    }
    known(underlay, ["kind", "line", "attributes"], "notch")
    return `      BOUNDARY ${underlay.line} ${attributes}`
  }
  const runOf = (kind: string, run: _Run_Lines_) => {
    known(run, ["id", "lines", "groups"], "run")
    for (const group of run.groups) known(group, ["attributes", "underlays"], "group")
    return [
      `  ${kind} ${idOf(run.id)}`,
      ...run.lines.flatMap(lineOf),
      ...run.groups.flatMap((group) => [`    ring ${attributesOf(group.attributes)}`, ...group.underlays.map(underlayOf)])
    ]
  }
  known(viewModel, ["charCount_Max__Label_Gutter", "blocks", "runs", "selection", "menu", "request", "header", "footer"], "view model")
  if (viewModel.selection !== null) throw new Error("the projection draws no selection; the viewer does, from its state")
  if (viewModel.menu !== null || viewModel.request !== null) throw new Error("the projection draws no menu or request; the viewer does, from its state")
  return [
    `label width ${viewModel.charCount_Max__Label_Gutter}`,
    `header ${viewModel.header === null ? "none" : sortedOf(viewModel.header)}`,
    ...viewModel.blocks.flatMap((block) => {
      if (block.kind === "LINES") {
        known(block, ["kind", "run"], "block")
        return runOf("LINES", block.run)
      }
      if (block.kind === "FOLDED") {
        known(block, ["kind", "range", "run"], "block")
        return [`FOLDED ${block.range.first}-${block.range.last}`, ...runOf("FOLDED", block.run)]
      }
      known(block, ["kind", "range", "edges", "parts"], "block")
      known(block.edges, ["first_Least", "first_Most", "last_Least", "last_Most", "cuts"], "frame's edges")
      return [
        `FRAME ${block.range.first}-${block.range.last}`,
        `  edges: top ${block.edges.first_Least}–${block.edges.first_Most}, bottom ${block.edges.last_Least}–${block.edges.last_Most}, cuts before ${block.edges.cuts.length === 0 ? "none" : block.edges.cuts.join(", ")}`,
        ...block.parts.flatMap((part) => part.kind === "PROPOSAL_LIST"
          ? [`  PROPOSAL_LIST`, ...part.items.map((item) => `    ${sortedOf(item)}`)]
          : part.kind === "PROPOSAL_HEAD"
            ? [`  PROPOSAL_HEAD ${sortedOf(part)}`]
            : part.kind === "RESHAPED"
              ? [`  RESHAPED ${sortedOf(part)}`]
              : runOf(part.kind, part.run))
      ]
    })
  ].join("\n")
}

// the runs a view model lists beside its blocks: the runs in its blocks,
// the same ones, in the same order
function runsIn(
  viewModel: _ViewModel_TextEditor_
): Array<_Run_Lines_> {
  return viewModel.blocks.flatMap((block) => block.kind === "FRAME" ? block.parts.flatMap((part) => isLines__Part_Frame(part) ? [part.run] : []) : [block.run])
}

test("a unit's boxes, a reading's boxes grouped as one unit, in two changes of one proposal, lit as one, their rings one place either side, and counted as one, so a frame holding it says nothing of changes elsewhere, where its runs had been counted, two; each box its own place where a reading groups none, as the text reading's, each frame one of two", () => {
  const text = "a\nb\nc\nd\ne"
  const placesOf = (module_Reading: typeof MODULE_READING_TEXT) => {
    const viewModel = viewModelOf__Model({
      isListening_Agent: false,
      isShown_Board: false,
      state_Program: "RUNNING",
      toasts: [],
      model_TextEditor: modelOf(text, [{ source: "one", changes: [linesOf(text, 1, 1, "B"), linesOf(text, 3, 3, "D")] }]),
      name_Document: "notes/digits.txt",
      proposals: [proposalOf("one", "One", "")],
      source_Yours: "yours",
      rounds_Landed: [],
      mode: { kind: "MANUAL" },
      tasks: [],
      files: [],
      ranges_Frame: [],
      reshapes_Frame: [],
      module_Language: MODULE_PLAINTEXT,
      module_Reading,
      notice: { kind: "NONE" }
    })
    const places = new Set<string>()
    const counts: Array<string> = []
    const walk = (value: unknown): void => {
      if (Array.isArray(value)) value.forEach(walk)
      else if (typeof value === "object" && value !== null) {
        const record = value as Record<string, unknown>
        if (record["data-source"] === "one" && typeof record["data-place"] === "string") places.add(record["data-place"])
        if (record["kind"] === "COUNT" && typeof record["count_All"] === "number") counts.push(`${String(record["count_Here"])} of ${record["count_All"]}`)
        Object.values(record).forEach(walk)
      }
    }
    walk(viewModel)
    return { places: places.size, counts }
  }
  const module_Unit: typeof MODULE_READING_TEXT = {
    boxesOf__Replacement: ({ text_Before, text_After }) => [{
      range_Before: { from: { line: 0, offset: 0 }, to: { line: text_Before.lines.length - 1, offset: [...`${text_Before.lines.at(-1) ?? ""}`].length } },
      range_After: { from: { line: 0, offset: 0 }, to: { line: text_After.lines.length - 1, offset: [...`${text_After.lines.at(-1) ?? ""}`].length } },
      word: "replaced",
      group: { kind: "UNIT", key: "0" }
    }],
    word_Move: "moved"
  }
  expect(placesOf(module_Unit)).toEqual({ places: 1, counts: [] })
  expect(placesOf(MODULE_READING_TEXT)).toEqual({ places: 2, counts: ["1 of 2", "1 of 2"] })
})

test("a change the core has read drawn from its boxes as it states them, never compared by its words: resolve replaced by the arrow function put in its place, one box, so every line of the arrow function is marked changed, none put in; the same change compared by its words keeping resolve as the resolve in resolve(), the line of what's put in before it marked put in, as the retry demo drew it", () => {
  const text = "setTimeout(resolve, ms)"
  const next = "() => {\n  done.abort();\n  resolve();\n}"
  const markersOf = (boxed: _Boxed_Change_) => {
    const viewModel = viewModelOf__Model({
      isListening_Agent: false,
      isShown_Board: false,
      state_Program: "RUNNING",
      toasts: [],
      model_TextEditor: modelOf(text, [{ source: "one", changes: [{ boxed, kind: "REPLACE", reading: "EDITED", within: [], range: { from: { line: 0, offset: 11 }, to: { line: 0, offset: 18 } }, multilineText: next, marks: [] }] }]),
      name_Document: "timer.js",
      proposals: [proposalOf("one", "One", "")],
      source_Yours: "yours",
      rounds_Landed: [],
      mode: { kind: "MANUAL" },
      tasks: [],
      files: [],
      ranges_Frame: [],
      reshapes_Frame: [],
      module_Language: MODULE_PLAINTEXT,
      module_Reading: MODULE_READING_TEXT,
      notice: { kind: "NONE" }
    })
    const markers: Array<string> = []
    const walk = (value: unknown): void => {
      if (Array.isArray(value)) value.forEach(walk)
      else if (typeof value === "object" && value !== null) {
        const record = value as Record<string, unknown>
        if (typeof record["marker"] === "string" && "label" in record && record["marker"] !== "none") markers.push(String(record["marker"]))
        Object.values(record).forEach(walk)
      }
    }
    walk(viewModel)
    return [...new Set(markers)].toSorted()
  }
  expect(markersOf({ kind: "READ", boxes: [{ kind: "REPLACED", from_Before: 0, to_Before: 7, from_After: 0, to_After: [...next].length, unit: "0" }], version: VERSION_BOXES })).toEqual(["changed"])
  expect(markersOf({ kind: "COMPARED" })).toContain("inserted")
})

test("a line put in whole at its indent marked put in, the indent no part of what it is: log() put in on a line of its own in a block, its box from its first character, its line put in; a line with what's kept on it beside what's put in, changed; where the indent outside the box had made a statement put in alone on its line changed, as the frames of an if given a block drew it", () => {
  const text = "if (ready) {\n  start();\n}"
  const next = "  log(\"started\");\n"
  const markersOf = (boxes: Array<_Box_Change_>, range: { from: { line: number, offset: number }, to: { line: number, offset: number } }, multilineText: string) => {
    const viewModel = viewModelOf__Model({
      isListening_Agent: false,
      isShown_Board: false,
      state_Program: "RUNNING",
      toasts: [],
      model_TextEditor: modelOf(text, [{ source: "one", changes: [{ boxed: { kind: "READ", boxes, version: VERSION_BOXES }, kind: "REPLACE", reading: "EDITED", within: [], range, multilineText, marks: [] }] }]),
      name_Document: "start.js",
      proposals: [proposalOf("one", "One", "")],
      source_Yours: "yours",
      rounds_Landed: [],
      mode: { kind: "MANUAL" },
      tasks: [],
      files: [],
      ranges_Frame: [],
      reshapes_Frame: [],
      module_Language: MODULE_PLAINTEXT,
      module_Reading: MODULE_READING_TEXT,
      notice: { kind: "NONE" }
    })
    const markers: Array<string> = []
    const walk = (value: unknown): void => {
      if (Array.isArray(value)) value.forEach(walk)
      else if (typeof value === "object" && value !== null) {
        const record = value as Record<string, unknown>
        if (typeof record["marker"] === "string" && "label" in record && record["marker"] !== "none") markers.push(String(record["marker"]))
        Object.values(record).forEach(walk)
      }
    }
    walk(viewModel)
    return [...new Set(markers)].toSorted()
  }
  const at = { line: 2, offset: 0 }
  expect(markersOf([{ kind: "INSERTED", from_Before: 0, to_Before: 0, from_After: 2, to_After: 17, unit: "0" }], { from: at, to: at }, next)).toEqual(["inserted"])
  const after = { line: 1, offset: 10 }
  expect(markersOf([{ kind: "INSERTED", from_Before: 0, to_Before: 0, from_After: 1, to_After: 16, unit: "0" }], { from: after, to: after }, " log(\"started\");")).toEqual(["changed"])
})

test("a line a reading reads as moved, inside a change that moves it past two others, marked moved in the gutter either side, where it had been taken out and put in; the text reading marking no line moved", () => {
  const text = "a\nb\nc\nd\ne"
  const markersOf = (module_Reading: typeof MODULE_READING_TEXT) => {
    const viewModel = viewModelOf__Model({
      isListening_Agent: false,
      isShown_Board: false,
      state_Program: "RUNNING",
      toasts: [],
      model_TextEditor: modelOf(text, [{ source: "one", changes: [linesOf(text, 1, 3, "c\nd\nb")] }]),
      name_Document: "notes/digits.txt",
      proposals: [proposalOf("one", "One", "")],
      source_Yours: "yours",
      rounds_Landed: [],
      mode: { kind: "MANUAL" },
      tasks: [],
      files: [],
      ranges_Frame: [],
      reshapes_Frame: [],
      module_Language: MODULE_PLAINTEXT,
      module_Reading,
      notice: { kind: "NONE" }
    })
    const markers: Array<string> = []
    const walk = (value: unknown): void => {
      if (Array.isArray(value)) value.forEach(walk)
      else if (typeof value === "object" && value !== null) {
        const record = value as Record<string, unknown>
        if (typeof record["marker"] === "string" && "label" in record && record["marker"] !== "none") markers.push(`${record["marker"]} ${JSON.stringify(record["label"])}`)
        Object.values(record).forEach(walk)
      }
    }
    walk(viewModel)
    return [...new Set(markers.filter((marker) => marker.startsWith("moved ")))]
  }
  const module_Moved: typeof MODULE_READING_TEXT = {
    boxesOf__Replacement: () => [
      {
        range_Before: { from: { line: 0, offset: 0 }, to: { line: 0, offset: 1 } },
        range_After: { from: { line: 0, offset: 0 }, to: { line: 0, offset: 0 } },
        word: "moved",
        group: { kind: "UNIT", key: "0" }
      },
      {
        range_Before: { from: { line: 2, offset: 1 }, to: { line: 2, offset: 1 } },
        range_After: { from: { line: 2, offset: 0 }, to: { line: 2, offset: 1 } },
        word: "moved",
        group: { kind: "UNIT", key: "0" }
      }
    ],
    word_Move: "moved"
  }
  expect(markersOf(module_Moved)).toEqual(["moved \"2\"", "moved \"→\""])
  expect(markersOf(MODULE_READING_TEXT)).toEqual([])
})

test("a task's problem squiggled where it's drawn, by the text it's in: one in the document's own words on its line, a token missing given the character before it; one in an edit of yours, as applying the task would leave it, where the edit's words are drawn, as proposed, an edit at the document's very start or end too, where one there had been left out of the text, the line's problems squiggled on the wrong characters or none", () => {
  const squigglesOf = (text: string, proposed: Array<_Changes_Host_>, range: { from: { line: number, offset: number }, to: { line: number, offset: number } }, proposals: Array<_Proposal_Host_>) => {
    const viewModel = viewModelOf__Model({
      isListening_Agent: false,
      isShown_Board: false,
      state_Program: "RUNNING",
      toasts: [],
      model_TextEditor: modelOf(text, proposed),
      name_Document: "notes/digits.js",
      proposals,
      source_Yours: "yours",
      rounds_Landed: [],
      mode: { kind: "TASK", task: { id: "T-1", name: "Tidy", state: "YOUR_TURN", summary: "", reason: "", documents: [], summary_Document: "", requests: [], questions: [], actions: [], actions_Document: [], problems: [{ path: "notes/digits.js", line: range.from.line + 1, range, label: "missing \")\"" }] } },
      tasks: [],
      files: [],
      ranges_Frame: [],
      reshapes_Frame: [],
      module_Language: MODULE_PLAINTEXT,
      module_Reading: MODULE_READING_TEXT,
      notice: { kind: "NONE" }
    })
    // each run's squiggles, by the run's id, as the view model holds a
    // run more than once
    const squiggles = new Map<string, string>()
    const walk = (value: unknown): void => {
      if (Array.isArray(value)) value.forEach(walk)
      else if (typeof value === "object" && value !== null) {
        const record = value as Record<string, unknown>
        if (Array.isArray(record["lines"]) && Array.isArray(record["groups"])) {
          const lines = record["lines"] as Array<{ segments: Array<{ text: string }> }>
          for (const group of record["groups"] as Array<{ underlays: Array<Record<string, unknown>> }>) {
            for (const underlay of group.underlays) {
              if (underlay["kind"] !== "SQUIGGLE") continue
              const from = underlay["from"] as { line: number, offset: number }
              const to = underlay["to"] as { line: number, offset: number }
              squiggles.set(`${String(record["id"])} ${from.line}:${from.offset}`, `"${(lines[from.line]?.segments.map((segment) => segment.text).join("") ?? "").slice(from.offset, to.offset)}"`)
            }
          }
          return
        }
        Object.values(record).forEach(walk)
      }
    }
    walk(viewModel)
    return [...squiggles.values()]
  }
  const yours = [proposalOf("yours", "Your edits", "")]
  expect(squigglesOf("const a = f(1;\nconst b = 2;\n", [], { from: { line: 0, offset: 13 }, to: { line: 0, offset: 13 } }, yours)).toEqual(['"1"'])
  const text_Edited = "const a = f(1);\nconst b = 2;\n"
  expect(squigglesOf(text_Edited, [{ source: "yours", changes: [linesOf(text_Edited, 0, 0, "const a = g(1;")] }], { from: { line: 0, offset: 13 }, to: { line: 0, offset: 13 } }, yours)).toEqual(['"1"'])
  // in the text applying the task would leave, yours and what's accepted,
  // never an undecided proposal's, which would move it
  const text_Proposed = "const a = f(1;\nconst b = 2;\n"
  const proposed_Round = [{ source: "round", changes: [linesOf(text_Proposed, 0, 0, "const xx = f(1;")] }]
  expect(squigglesOf(text_Proposed, proposed_Round, { from: { line: 0, offset: 13 }, to: { line: 0, offset: 13 } }, [proposalOf("yours", "Your edits", ""), proposalOf("round", "Round", "")])).toEqual(['"1"'])
  // the same proposal accepted, its words are what applying the task leaves
  expect(squigglesOf(text_Proposed, proposed_Round, { from: { line: 0, offset: 13 }, to: { line: 0, offset: 13 } }, [proposalOf("yours", "Your edits", ""), { ...proposalOf("round", "Round", ""), state: "ACCEPTED" }])).toEqual(['"("'])
  // the whole of what applying the task leaves, an edit of yours put in at
  // the document's first position or past its last too, where one there had
  // been left out of the text the problem's range is in, so the line's
  // problems were squiggled on the wrong characters, or on none
  expect(squigglesOf("f(1;\n", [{ source: "yours", changes: [{ boxed: { kind: "COMPARED" as const }, kind: "REPLACE", reading: "EDITED", within: [], range: { from: { line: 0, offset: 0 }, to: { line: 0, offset: 0 } }, multilineText: "let a = ", marks: [] }] }], { from: { line: 0, offset: 9 }, to: { line: 0, offset: 11 } }, yours)).toEqual(['"(1"', '"(1"'])
  expect(squigglesOf("f(1;\n", [{ source: "yours", changes: [{ boxed: { kind: "COMPARED" as const }, kind: "REPLACE", reading: "EDITED", within: [], range: { from: { line: 0, offset: 0 }, to: { line: 0, offset: 0 } }, multilineText: "let a = ", marks: [] }] }], { from: { line: 0, offset: 0 }, to: { line: 0, offset: 3 } }, yours)).toEqual(['"let"'])
  expect(squigglesOf("f(1);\n", [{ source: "yours", changes: [{ boxed: { kind: "COMPARED" as const }, kind: "REPLACE", reading: "EDITED", within: [], range: { from: { line: 1, offset: 0 }, to: { line: 1, offset: 0 } }, multilineText: "g(2;", marks: [] }] }], { from: { line: 1, offset: 0 }, to: { line: 1, offset: 3 } }, yours)).toEqual(['"g(2"'])
  expect(squigglesOf("f(1);\nh(3);", [{ source: "yours", changes: [{ boxed: { kind: "COMPARED" as const }, kind: "REPLACE", reading: "EDITED", within: [], range: { from: { line: 1, offset: 5 }, to: { line: 1, offset: 5 } }, multilineText: " g(2;", marks: [] }] }], { from: { line: 1, offset: 6 }, to: { line: 1, offset: 9 } }, yours)).toEqual(['"g(2"'])
  // one ending where the next stretch starts, an edit of yours, squiggled
  // in what it's in, and nothing in the stretch after it
  expect(squigglesOf("const a = f(1);\nconst b = 2;\n", [{ source: "yours", changes: [linesOf("const a = f(1);\nconst b = 2;\n", 1, 1, "const b = g(2;")] }], { from: { line: 0, offset: 10 }, to: { line: 1, offset: 0 } }, yours)).toEqual(['"f(1);"'])
  // one on a line after the first, found by where the lines start
  expect(squigglesOf("const a = 1;\n@@ x\n", [], { from: { line: 1, offset: 0 }, to: { line: 1, offset: 4 } }, yours)).toEqual(['"@@ x"'])
  // a token missing at the text's very start given the character after it,
  // one just after the first character given that character
  expect(squigglesOf("(const a = 1;\n", [], { from: { line: 0, offset: 0 }, to: { line: 0, offset: 0 } }, yours)).toEqual(['"("'])
  expect(squigglesOf("const a = 1;\n", [], { from: { line: 0, offset: 1 }, to: { line: 0, offset: 1 } }, yours)).toEqual(['"c"'])
  // one crossing from the document's words into an edit of yours, squiggled
  // in each, each where it is in its own text
  expect(squigglesOf("const a = f(1);\nconst b = 2;\n", [{ source: "yours", changes: [linesOf("const a = f(1);\nconst b = 2;\n", 1, 1, "const b = g(2;")] }], { from: { line: 0, offset: 10 }, to: { line: 1, offset: 11 } }, yours)).toEqual(['"f(1);"', '"const b = g"'])
})

test("frames are the lines changes touch, run together only where they share a line, so frames back to back stay two; a host's range joins the frames it shares a line with, and widens them, but makes none where nothing changes, and never cuts a change", () => {
  const text = "a\nb\nc\nd\ne"
  const framesOf = (proposed: Array<_Changes_Host_>, ranges_Frame: Array<_Range_Lines_>) => viewModelOf__Model({
    isListening_Agent: false,
    isShown_Board: false,
    state_Program: "RUNNING",
    toasts: [],
    model_TextEditor: modelOf(text, proposed),
    name_Document: "notes/digits.txt",
    proposals: [proposalOf("one", "One", ""), proposalOf("other", "Other", "")],
    source_Yours: "yours",
    rounds_Landed: [],
    mode: { kind: "MANUAL" },
    tasks: [],
    files: [],
    ranges_Frame,
    reshapes_Frame: [],
    module_Language: MODULE_PLAINTEXT,
    module_Reading: MODULE_READING_TEXT,
    notice: { kind: "NONE" }
  }).blocks.flatMap((block) => block.kind === "FRAME" ? [`${block.range.first}-${block.range.last}`] : [])
  const backToBack: Array<_Changes_Host_> = [{ source: "one", changes: [linesOf(text, 1, 1, "B")] }, { source: "other", changes: [linesOf(text, 2, 2, "C")] }]
  expect(framesOf(backToBack, [])).toEqual(["2-2", "3-3"])
  expect(framesOf(backToBack, [{ first: 2, last: 3 }])).toEqual(["2-3"])
  expect(framesOf(backToBack, [{ first: 1, last: 4 }])).toEqual(["1-4"])
  expect(framesOf(backToBack, [{ first: 5, last: 5 }])).toEqual(["2-2", "3-3"])
  expect(framesOf([{ source: "one", changes: [linesOf(text, 1, 2, "B\nC")] }], [{ first: 3, last: 3 }])).toEqual(["2-3"])
})

test("lines put in at a frame's first line's start, or at its last line's end, are the frame's, as proposed, where they were typed; ones put in by a line no frame holds are a frame of their own, named for that line, so no two runs share a name", () => {
  const text = "a\nb\nc\nd\ne"
  const drawnWith = (insert: _Change_Host_) => {
    const viewModel = viewModelOf__Model({
      isListening_Agent: false,
      isShown_Board: false,
      state_Program: "RUNNING",
      toasts: [],
      model_TextEditor: modelOf(text, [{ source: "one", changes: [spanOf([1, 0], [1, 1], "B")] }, { source: "other", changes: [insert] }]),
      name_Document: "notes/digits.txt",
      proposals: [proposalOf("one", "One", ""), proposalOf("other", "Other", "")],
      source_Yours: "yours",
      rounds_Landed: [],
      mode: { kind: "MANUAL" },
      tasks: [],
      files: [],
      ranges_Frame: [],
      reshapes_Frame: [],
      module_Language: MODULE_PLAINTEXT,
      module_Reading: MODULE_READING_TEXT,
      notice: { kind: "NONE" }
    })
    return viewModel.runs.filter((run_Lines) => run_Lines.id.startsWith("frame")).map((run_Lines) => `${run_Lines.id} ${run_Lines.lines.map((line_Run) => line_Run.segments.map((segment) => segment.text).join("")).join("/")}`)
  }
  expect(drawnWith(spanOf([1, 0], [1, 0], "x\n"))).toEqual(["frame-2-current b", "frame-2-proposed x/B"])
  expect(drawnWith(spanOf([1, 0], [1, 0], "\n"))).toEqual(["frame-2-current b", "frame-2-proposed /B"])
  expect(drawnWith(spanOf([1, 1], [1, 1], "\ny"))).toEqual(["frame-2-current b", "frame-2-proposed B/y"])
  expect(drawnWith(spanOf([2, 1], [2, 1], "\nz"))).toEqual(["frame-2-current b", "frame-2-proposed B", "frame-3-after-proposed z"])
  // lines put in both before a line no frame holds and after it: two frames,
  // two names, where both had been named for the line, one run's id twice
  const model_Both = modelOf("éb", [{ source: "one", changes: [spanOf([0, 0], [0, 0], "\n"), spanOf([0, 2], [0, 2], "\nx")] }])
  const ids_Both = viewModelOf__Model({
    isListening_Agent: false,
    isShown_Board: false,
    state_Program: "RUNNING",
    toasts: [],
    model_TextEditor: model_Both,
    name_Document: "notes/digits.txt",
    proposals: [proposalOf("one", "One", "")],
    source_Yours: "yours",
    rounds_Landed: [],
    mode: { kind: "MANUAL" },
    tasks: [],
    files: [],
    ranges_Frame: [],
    reshapes_Frame: [],
    module_Language: MODULE_PLAINTEXT,
    module_Reading: MODULE_READING_TEXT,
    notice: { kind: "NONE" }
  }).runs.map((run_Lines) => run_Lines.id)
  expect(ids_Both).toEqual(["frame-1-proposed", "lines-1", "frame-1-after-proposed"])
})

test("a change ending at a line's very start, its words running on to that line, takes the line into its frame, drawn as one line, where its words had been drawn as a line of their own and the rest after the frame; and one starting at a line's very end, its words running on from it, takes that line in; ending, or starting, with a line break, the line's left out, as before", () => {
  const text = "a\nb\nc\nd\ne"
  const drawnWith = (change: _Change_Host_) => viewModelOf__Model({
    isListening_Agent: false,
    isShown_Board: false,
    state_Program: "RUNNING",
    toasts: [],
    model_TextEditor: modelOf(text, [{ source: "one", changes: [change] }]),
    name_Document: "notes/digits.txt",
    proposals: [proposalOf("one", "One", "")],
    source_Yours: "yours",
    rounds_Landed: [],
    mode: { kind: "MANUAL" },
    tasks: [],
    files: [],
    ranges_Frame: [],
    reshapes_Frame: [],
    module_Language: MODULE_PLAINTEXT,
    module_Reading: MODULE_READING_TEXT,
    notice: { kind: "NONE" }
  }).runs.map((run_Lines) => `${run_Lines.id} ${run_Lines.lines.map((line_Run) => line_Run.segments.map((segment) => segment.text).join("")).join("/")}`)
  expect(drawnWith(spanOf([1, 0], [2, 0], "x"))).toEqual(["lines-1 a", "frame-2-current b/c", "frame-2-proposed xc", "lines-4 d/e"])
  expect(drawnWith(spanOf([1, 0], [2, 0], "x\n"))).toEqual(["lines-1 a", "frame-2-current b", "frame-2-proposed x", "lines-3 c/d/e"])
  expect(drawnWith(spanOf([1, 1], [2, 1], "y"))).toEqual(["lines-1 a", "frame-2-current b/c", "frame-2-proposed by", "lines-4 d/e"])
  expect(drawnWith(spanOf([1, 1], [2, 1], "\ny"))).toEqual(["lines-1 a/b", "frame-3-current c", "frame-3-proposed y", "lines-4 d/e"])
})

test("what a frame leaves of its changes on the line after it is all there, each change's in turn: a line of yours taken out where a move lands, and a change of yours ending the moved line with a line break of its own, both at the start of the line after the frame, where only the first had been, and the caret after the line taken out drawn nowhere", () => {
  const model = modelOf("l0\nl1\nl2\nl3\nl4\nl5\nl6\nl7", [
    { source: "order", changes: [{ kind: "MOVE", range: { from: { line: 5, offset: 0 }, to: { line: 6, offset: 0 } }, at: { line: 2, offset: 0 } }] },
    { source: "yours", changes: [spanOf([2, 0], [3, 0], ""), spanOf([5, 1], [6, 0], "x\n")] }
  ])
  const viewModel = viewModelOf__Model({
    isListening_Agent: false,
    isShown_Board: false,
    state_Program: "RUNNING",
    toasts: [],
    model_TextEditor: model,
    name_Document: "notes/lines.txt",
    proposals: [proposalOf("order", "Order", ""), proposalOf("yours", "Your edits", "")],
    source_Yours: "yours",
    rounds_Landed: [],
    mode: { kind: "MANUAL" },
    tasks: [],
    files: [],
    ranges_Frame: [],
    reshapes_Frame: [],
    module_Language: MODULE_PLAINTEXT,
    module_Reading: MODULE_READING_TEXT,
    notice: { kind: "NONE" }
  })
  const drawn = viewModel.runs.map((run_Lines) => `${run_Lines.id} ${run_Lines.lines.map((line_Run) => `${line_Run.segments.map((segment) => segment.text).join("")} ${line_Run.origins.map((origin) => `${origin.id_Text.kind === "CHANGE" ? `${origin.id_Text.source}#${origin.id_Text.index}` : "document"} ${origin.position.line}:${origin.position.offset} [${origin.from},${origin.to})`).join(" | ")}`).join(" / ")}`)
  expect(drawn.slice(1, 4)).toEqual([
    "frame-3-current l2 document 2:0 [0,2)",
    "frame-3-proposed lx document 5:0 [0,1) | yours#1 0:0 [1,2)",
    "lines-4 l3 yours#1 1:0 [0,0) | yours#0 0:0 [0,0) | document 3:0 [0,2) / l4 document 4:0 [0,2)"
  ])
})

test("a change inside another's span, where the other keeps its words, is no condition of it: on the lines as proposed it's in the other's text, ringed as its own, and its item says nothing of the other", () => {
  const line = "      if (n === attempts) break;"
  const viewModel = viewModelOf__Model({
    isListening_Agent: false,
    isShown_Board: false,
    state_Program: "RUNNING",
    toasts: [],
    model_TextEditor: modelOf(line, [
      { source: "loop", changes: [linesOf(line, 0, 0, "      if (n === attempts) return;")] },
      { source: "round", changes: [spanOf([0, 10], [0, 11], "round")] }
    ]),
    name_Document: "notes/digits.txt",
    proposals: [proposalOf("loop", "Return, don't break", ""), round],
    source_Yours: "yours",
    rounds_Landed: [],
    mode: { kind: "MANUAL" },
    tasks: [],
    files: [],
    ranges_Frame: [],
    reshapes_Frame: [],
    module_Language: MODULE_PLAINTEXT,
    module_Reading: MODULE_READING_TEXT,
    notice: { kind: "NONE" }
  })
  const frame = viewModel.blocks.find((block) => block.kind === "FRAME")
  const parts = frame?.kind === "FRAME" ? frame.parts : []
  const proposed = parts.find((part) => part.kind === "PROPOSAL_LINES")
  const list = parts.find((part) => part.kind === "PROPOSAL_LIST")
  expect(proposed?.kind === "PROPOSAL_LINES" ? proposed.run.lines.map((each) => each.segments.map((segment) => `${segment.attributes["data-source"] ?? "-"}:${segment.text}`).join("|")) : []).toEqual(["-:      if (|round:round|-: === attempts) |loop:return|-:;"])
  expect(list?.kind === "PROPOSAL_LIST" ? list.items.map((item) => `${item.source} ${item.places.kind}`) : []).toEqual(["loop NONE", "round NONE"])
})

test("a change inside words another restyles is no condition of it either, as the other keeps them: on the lines as proposed it's in the other's text, and the other's ring goes round what's left of them", () => {
  const line = "one two three"
  const viewModel = viewModelOf__Model({
    isListening_Agent: false,
    isShown_Board: false,
    state_Program: "RUNNING",
    toasts: [],
    model_TextEditor: modelOf(line, [
      { source: "bold", changes: [{ boxed: { kind: "COMPARED" as const }, kind: "REPLACE", reading: "EDITED", within: [], range: { from: { line: 0, offset: 0 }, to: { line: 0, offset: 13 } }, multilineText: line, marks: [{ range: { from: { line: 0, offset: 4 }, to: { line: 0, offset: 13 } }, data: { "data-marks": "bold" } }] }] },
      { source: "digit", changes: [spanOf([0, 4], [0, 7], "2")] }
    ]),
    name_Document: "notes/digits.txt",
    proposals: [proposalOf("bold", "Stress the last two", ""), proposalOf("digit", "Write two as a digit", "")],
    source_Yours: "yours",
    rounds_Landed: [],
    mode: { kind: "MANUAL" },
    tasks: [],
    files: [],
    ranges_Frame: [],
    reshapes_Frame: [],
    module_Language: MODULE_PLAINTEXT,
    module_Reading: MODULE_READING_TEXT,
    notice: { kind: "NONE" }
  })
  const frame = viewModel.blocks.find((block) => block.kind === "FRAME")
  const parts = frame?.kind === "FRAME" ? frame.parts : []
  const proposed = parts.find((part) => part.kind === "PROPOSAL_LINES")
  const list = parts.find((part) => part.kind === "PROPOSAL_LIST")
  expect(proposed?.kind === "PROPOSAL_LINES" ? proposed.run.lines.map((each) => each.segments.map((segment) => `${segment.attributes["data-source"] ?? "-"}:${segment.text}`).join("|")) : []).toEqual(["-:one |digit:2|bold: three"])
  expect(list?.kind === "PROPOSAL_LIST" ? list.items.map((item) => `${item.source} ${item.places.kind}`) : []).toEqual(["bold NONE", "digit NONE"])
})

// what the editor draws of the JavaScript example, and of each of the
// changes document's cases: each what was drawn by hand before the editor
// drew it, kept when it was, but for a removal's notch right after a
// replacement's ring, which the hand-drawn cases' stand-in for the
// projection put before the ring, counting only the text left unchanged,
// and which is after it, where the words taken out were
// each example as the editor draws it, put together as the example puts it:
// the JavaScript one in its one perspective, the editor's changes; the
// Markdown one in that, and read as Markdown
const viewModel_retry = viewModelOf__Model({ isListening_Agent: false, isShown_Board: false, state_Program: "RUNNING", toasts: [], model_TextEditor: model_retry, name_Document: "notes/digits.txt", proposals: proposals_retry, source_Yours: "yours", rounds_Landed: roundsOf__Stale({ stale: stale_retry }), mode: { kind: "MANUAL" }, tasks: [], files: [], ranges_Frame: ranges_retry, reshapes_Frame: [], module_Language: setup_retry.module_Language, module_Reading: setup_retry.perspectives[0].module_Reading, notice: { kind: "NONE" } })
const viewModel_readme = viewModelOf__Model({ isListening_Agent: false, isShown_Board: false, state_Program: "RUNNING", toasts: [], model_TextEditor: model_readme, name_Document: "notes/digits.txt", proposals: proposals_readme, source_Yours: "yours", rounds_Landed: roundsOf__Stale({ stale: stale_readme }), mode: { kind: "MANUAL" }, tasks: [], files: [], ranges_Frame: ranges_readme, reshapes_Frame: [], module_Language: setup_readme.module_Language, module_Reading: PERSPECTIVE_CHANGES.module_Reading, notice: { kind: "NONE" } })
const viewModel_readme_Markdown = viewModelOf__Model({ isListening_Agent: false, isShown_Board: false, state_Program: "RUNNING", toasts: [], model_TextEditor: model_readme, name_Document: "notes/digits.txt", proposals: proposals_readme, source_Yours: "yours", rounds_Landed: roundsOf__Stale({ stale: stale_readme }), mode: { kind: "MANUAL" }, tasks: [], files: [], ranges_Frame: ranges_readme, reshapes_Frame: [], module_Language: setup_readme.module_Language, module_Reading: perspective_Markdown.module_Reading, notice: { kind: "NONE" } })

test("the JavaScript example draws as it was drawn by hand", () => {
  expect(viewModel_retry.runs).toEqual(runsIn(viewModel_retry))
  expect(drawnAs(viewModel_retry)).toMatchSnapshot()
})

// what the editor draws of the Markdown example, drawn by the editor from the
// first, so kept as it was when it was looked over
test("the Markdown example draws as it did when it was looked over", () => {
  expect(viewModel_readme.runs).toEqual(runsIn(viewModel_readme))
  expect(drawnAs(viewModel_readme)).toMatchSnapshot()
})

test("the Markdown example, its changes read as Markdown, draws as it did when it was looked over", () => {
  expect(viewModel_readme_Markdown.runs).toEqual(runsIn(viewModel_readme_Markdown))
  expect(drawnAs(viewModel_readme_Markdown)).toMatchSnapshot()
})

for (const each of changes.sections.flatMap((section) => section.cases)) {
  if (each.viewModel_TextEditor === null) continue
  const viewModel_TextEditor = each.viewModel_TextEditor
  test(`the changes document's ${each.name} draws as it was drawn by hand`, () => {
    expect(viewModel_TextEditor.runs).toEqual(runsIn(viewModel_TextEditor))
    expect(drawnAs(viewModel_TextEditor)).toMatchSnapshot()
  })
}

for (const scene of [proposalsCode, proposalsThread, proposalsProse, proposalsNewFile, proposalsDeletedFile]) {
  test(`the scene ${scene.name} draws as it was drawn by hand`, () => {
    expect(scene.viewModel_TextEditor.runs).toEqual(runsIn(scene.viewModel_TextEditor))
    expect(drawnAs(scene.viewModel_TextEditor)).toMatchSnapshot()
  })
}

const underlinedIn = (run: _Run_Lines_) => run.groups.flatMap((group) => "data-requested" in group.attributes ? group.underlays.flatMap((underlay): Array<string> => underlay.kind === "UNDERLINE" ? [(run.lines[underlay.from.line]?.segments.map((segment) => segment.text).join("") ?? "").slice(underlay.from.offset, underlay.to.offset)] : []) : [])

test("what's asked of a proposal: each request listed on its item, the words it was sent with quoted after what it says, and where they are, the lines of the change they're in, each with its own status, staged or running; the item shown requested while some are staged, waiting for an agent while one's started and no agent has it yet, where it had said revising before any agent had it, revising while one's running, in the editor's words, whatever the host says of it open, decided as the host says; each staged one, and the proposal's, startable only while it's open and no round of it's under way; and the words a request was sent with underlined, behind the text, where they're proposed, the document's and the proposal's own, each in its frame's lines as proposed, not as they are", () => {
  const parsed = parseModel_TextEditor({
    multilineText: "one two three",
    marks: [],
    proposed: [{ source: "digit", changes: [{ boxed: { kind: "COMPARED" as const }, kind: "REPLACE", reading: "EDITED", within: [], range: { from: { line: 0, offset: 4 }, to: { line: 0, offset: 7 } }, multilineText: "2", marks: [] }] }]
  })
  if (parsed.kind === "REFUSED") throw new Error("refused")
  const reference = { pieces: [{ id_Text: { kind: "DOCUMENT" as const }, range: { from: { line: 0, offset: 0 }, to: { line: 0, offset: 3 } } }, { id_Text: { kind: "CHANGE" as const, source: "digit", index: 0 , on: { kind: "DOCUMENT" as const } }, range: { from: { line: 0, offset: 0 }, to: { line: 0, offset: 1 } } }] as [_Piece_Text_, ...Array<_Piece_Text_>], text: "one 2", side: "PROPOSED" as const }
  const viewModelIn = (state: _Decision_Proposal_, status: string, statuses: [_Status_Request_, _Status_Request_]) => viewModelOf__Model({
    isListening_Agent: false,
    isShown_Board: false,
    state_Program: "RUNNING",
    toasts: [],
    model_TextEditor: parsed.model_TextEditor,
    name_Document: "notes/digits.txt",
    proposals: [{ source: "digit", title: "Write two as a digit", state, effect: { kind: "CHANGE" as const }, status, rationale: "", requests: [{ minutes_Quiet: 0, isAwaited: false, turns: [], id: "both", notes: "Both.", reference, status: statuses[0], isBehind_Question: false }, { minutes_Quiet: 0, isAwaited: false, turns: [], id: "this", notes: "And this.", reference: null, status: statuses[1], isBehind_Question: false }], actions: ACTIONS_REVIEW, attributes: {}, questions: [] }],
    source_Yours: "yours",
    rounds_Landed: [],
    mode: { kind: "MANUAL" },
    tasks: [],
    files: [],
    ranges_Frame: [],
    reshapes_Frame: [],
    module_Language: MODULE_PLAINTEXT,
    module_Reading: MODULE_READING_TEXT,
    notice: { kind: "NONE" }
  })
  const partsOf = (viewModel: _ViewModel_TextEditor_) => viewModel.blocks.flatMap((block) => block.kind === "FRAME" ? block.parts : [])
  const requestedIn = (viewModel: _ViewModel_TextEditor_, kind: "PROPOSAL_LINES" | "CURRENT_LINES") => partsOf(viewModel).flatMap((part) => part.kind === kind ? underlinedIn(part.run) : [])
  const itemsIn = (viewModel: _ViewModel_TextEditor_) => partsOf(viewModel).flatMap((part) => part.kind === "PROPOSAL_LIST" ? part.items.map((item) => ({ state: item.state, status: item.status, isRunning: item.isRunning, isStartable: item.isStartable, requests: item.requests })) : [])
  const staged = viewModelIn("OPEN", "", ["STAGED", "STAGED"])
  expect(requestedIn(staged, "PROPOSAL_LINES")).toEqual(["one", "2"])
  expect(requestedIn(staged, "CURRENT_LINES")).toEqual([])
  expect(itemsIn(staged)).toEqual([{ state: "REQUESTED", status: "Revision requested", isRunning: false, isStartable: true, requests: [{ id: "both", notes: "Both.", reference: { side: "PROPOSED", head: "one 2", size: null, lines: "line 1", peek: null, pieces: reference.pieces }, turn$_Earlier: [], label_Earlier: "", isUnfolded: false, turn$: [], status: "STAGED", progress: "staged", isRunning: false, isStartable: true, isRemovable: true, isEditing: false, isStoppable: false, detail_Progress: null, isDismissable: false, isAwaited: false, isAnswerable: false, isAnswering: false }, { id: "this", notes: "And this.", reference: null, turn$_Earlier: [], label_Earlier: "", isUnfolded: false, turn$: [], status: "STAGED", progress: "staged", isRunning: false, isStartable: true, isRemovable: true, isEditing: false, isStoppable: false, detail_Progress: null, isDismissable: false, isAwaited: false, isAnswerable: false, isAnswering: false }] }])
  expect(itemsIn(viewModelIn("OPEN", "", ["RUNNING", "STAGED"]))).toEqual([{ state: "REVISING", status: "Revising", isRunning: true, isStartable: false, requests: [{ id: "both", notes: "Both.", reference: { side: "PROPOSED", head: "one 2", size: null, lines: "line 1", peek: null, pieces: reference.pieces }, turn$_Earlier: [], label_Earlier: "", isUnfolded: false, turn$: [], status: "RUNNING", progress: "running", isRunning: true, isStartable: false, isRemovable: false, isEditing: false, isStoppable: false, detail_Progress: null, isDismissable: false, isAwaited: false, isAnswerable: false, isAnswering: false }, { id: "this", notes: "And this.", reference: null, turn$_Earlier: [], label_Earlier: "", isUnfolded: false, turn$: [], status: "STAGED", progress: "staged", isRunning: false, isStartable: false, isRemovable: true, isEditing: false, isStoppable: false, detail_Progress: null, isDismissable: false, isAwaited: false, isAnswerable: false, isAnswering: false }] }])
  expect(itemsIn(viewModelIn("OPEN", "", ["WAITING", "STAGED"])).map((item) => [item.state, item.status, item.isRunning, item.isStartable])).toEqual([["WAITING", "Waiting for an agent", false, false]])
  expect(itemsIn(viewModelIn("ACCEPTED", "Accepted", ["STAGED", "STAGED"])).map((item) => [item.state, item.status, item.isStartable, item.requests.map((request) => request.isStartable)])).toEqual([["ACCEPTED", "Accepted", false, [false, false]]])
})

test("the header over the document: how many of its proposals are decided, how many requests are staged, how many in progress, each only when there are some, with the host's task, if it gives one; startable while a proposal still open has requests staged and none running; spinning for what's in progress only where the task doesn't already; always there, with only what's decided to say where there's no task and nothing asked; each card asking for a change by Revise once the task's proposals are in front of you, anywhere it touches, or this document's, with no task, and by Add request till then; for the task's card, its id, why it was canceled, if it was, and its proposals: how far they've got across the documents it touches, and, where it touches more than one, how many, and each of them, the one shown first, the rest in the host's order, its folder and its name apart, how far its own have got, and whether it has nothing left to decide, the one shown counted by the editor, the others as the host counts them, each figure's breakdown, by where each stands, those still open to review, one with revisions staged requested, one being revised revising, the decided by their decisions; what the agent says of this document; and the host's actions for the document beside its actions for the task", () => {
  const parsed = parseModel_TextEditor({
    multilineText: "one two three",
    marks: [],
    proposed: [
      { source: "digit", changes: [{ boxed: { kind: "COMPARED" as const }, kind: "REPLACE", reading: "EDITED", within: [], range: { from: { line: 0, offset: 4 }, to: { line: 0, offset: 7 } }, multilineText: "2", marks: [] }] },
      { source: "first", changes: [{ boxed: { kind: "COMPARED" as const }, kind: "REPLACE", reading: "EDITED", within: [], range: { from: { line: 0, offset: 0 }, to: { line: 0, offset: 3 } }, multilineText: "1", marks: [] }] },
      { source: "unseen", changes: [] }
    ]
  })
  if (parsed.kind === "REFUSED") throw new Error("refused")
  const task = (state: _State_Task_): _Task_Host_ => ({ id: "tidy", name: "Tidy", state, summary: "Tidies it.", reason: state === "CANCELED" ? "Not needed." : "", documents: [{ name: "digits.txt", counts_Proposals: { OPEN: 0, REQUESTED: 0, WAITING: 0, REVISING: 0, ACCEPTED: 0, REJECTED: 0, WITHDRAWN: 0 }, counts_Requests: { QUIET: 0, WAITING: 0, STAGED: 0, RUNNING: 0, QUESTION: 0 }, isShown: true, actions: [] }, { name: "README.md", counts_Proposals: { OPEN: 2, REQUESTED: 1, WAITING: 0, REVISING: 0, ACCEPTED: 1, REJECTED: 1, WITHDRAWN: 0 }, counts_Requests: { QUIET: 0, WAITING: 0, STAGED: 1, RUNNING: 0, QUESTION: 0 }, isShown: false, actions: [] }], summary_Document: "Here, the digits.", requests: [], actions: [], problems: [], actions_Document: [{ command: "accept-here", label: "Accept the ones waiting here", section: "PROPOSALS" }], questions: [] })
  const header_Task = (state: _State_Task_, label_State: string, figure_Task: { value: string, more: string }, here: { value: string, more: string }) => ({ id: "tidy", name: "Tidy", state, label_State, ends: state === "DRAFT" ? [{ kind: "DISCARD" as const, label: "Cancel", title: "Lets the draft go, its requests and any edits made in it" }] : state === "CANCELED" ? [] : [{ kind: "CANCEL" as const, label: "Cancel", title: "Lets the task go, what's accepted in it and your edits in it, stopping what's running" }], summary: "Tidies it.", reason: state === "CANCELED" ? "Not needed." : "", problems: [], proposals: { figure: figure_Task, documents: [{ path: "digits.txt", folder: "", name: "digits.txt", ...here, isShown: true, isDecided: false, label_Open: "Open here", actions: [] }, { path: "README.md", folder: "", name: "README.md", value: "2 of 5 decided", more: "2 to review · 1 revision requested · 1 accepted · 1 rejected", isShown: false, isDecided: false, label_Open: "Open here", actions: [] }], actions: [] }, revisions_Scope: { figure: { value: "1 staged", more: "" }, start_All: { label: "Start all (1)", title: "Starts everything staged in the task, in every file it touches" }, stop_All: null, actions: [] }, revisions_Level: { requests: [], isStartable_Requests: false, isStoppable_Requests: false, ask: { label: "Revise", label_Form: "Revise the task" } }, questions_Level: [] })
  const header_Document = (figure_Here: { value: string, more: string }, value_Revisions: string | null, count_Startable: number, count_Running: number, isTasked: boolean, state: "YOUR_TURN" | "WORKING", label_State: string) => ({ folder: "notes/", name: "digits.txt", state, label_State, summary: isTasked ? "Here, the digits." : "", proposals: { figure: figure_Here, documents: [], actions: isTasked ? [{ command: "accept-here", label: "Accept the ones waiting here", section: "PROPOSALS" as const }] : [] }, revisions_Scope: { figure: value_Revisions === null ? null : { value: value_Revisions, more: "" }, start_All: count_Startable === 0 ? null : { label: `Start all (${count_Startable})`, title: `Starts all ${count_Startable} requests staged in this file, its own and its proposals'` }, stop_All: count_Running === 0 ? null : { label: `Stop all (${count_Running})`, title: `Stops all ${count_Running} with the agent in this file, its own and its proposals', staging them again` }, actions: [] }, revisions_Level: { requests: [], isStartable_Requests: false, isStoppable_Requests: false, ask: { label: "Revise", label_Form: "Revise this file" } }, questions_Level: [] })
  const MANUAL: _Mode_Host_ = { kind: "MANUAL" }
  const inTask = (task_Host: _Task_Host_): _Mode_Host_ => ({ kind: "TASK", task: task_Host })
  const taskIn = (header: _Header_ViewModel_) => {
    if (header.mode.kind !== "TASK") throw new Error("not in a task")
    return header.mode.task
  }
  const mode_Manual = { kind: "MANUAL" as const, label: "No task", revisions_Level: { requests: [], isStartable_Requests: false, isStoppable_Requests: false, ask: { label: "Add request", label_Form: "New task" } } }
  const switcher_None = { label: "Switch task", label_Here: "this editor", label_None: "None", options: [], ask: { label: "New task", label_Form: "New task" }, label_Board: "View board" }
  const picker_None = { label: "Open a file", label_Here: "this editor", sections: [] }
  const picker_Task = (figure_Here: string) => ({ label: "Open a file", label_Here: "this editor", sections: [{ label: "Files in task", files: [{ path: "digits.txt", folder: "", name: "digits.txt", figure: figure_Here, isHere: true }, { path: "README.md", folder: "", name: "README.md", figure: "2 of 5 decided", isHere: false }] }] })
  const headerOf = (statuses_Digit: Array<_Status_Request_>, decision_First: _Decision_Proposal_, mode_Host: _Mode_Host_) => viewModelOf__Model({
    isListening_Agent: false,
    isShown_Board: false,
    state_Program: "RUNNING",
    toasts: [],
    model_TextEditor: parsed.model_TextEditor,
    name_Document: "notes/digits.txt",
    proposals: [
      { source: "digit", title: "Write two as a digit", state: "OPEN", effect: { kind: "CHANGE" as const }, status: "", rationale: "", requests: statuses_Digit.map((status, index) => ({ id: `digit-${index}`, notes: "Say it.", reference: null, status, minutes_Quiet: 0, isBehind_Question: false, isAwaited: false, turns: [] })), actions: ACTIONS_REVIEW, attributes: {}, questions: [] },
      { source: "first", title: "Write one as a digit", state: decision_First, effect: { kind: "CHANGE" as const }, status: "", rationale: "", requests: [], actions: ACTIONS_REVIEW, attributes: {}, questions: [] },
      { source: "unseen", title: "Nothing here", state: "OPEN", effect: { kind: "CHANGE" as const }, status: "", rationale: "", requests: [{ minutes_Quiet: 0, isAwaited: false, turns: [], id: "unseen-0", notes: "Never drawn.", reference: null, status: "STAGED", isBehind_Question: false }], actions: ACTIONS_REVIEW, attributes: {}, questions: [] }
    ],
    mode: mode_Host,
    tasks: [],
    files: [],
    source_Yours: "yours",
    rounds_Landed: [],
    ranges_Frame: [],
    reshapes_Frame: [],
    module_Language: MODULE_PLAINTEXT,
    module_Reading: MODULE_READING_TEXT,
    notice: { kind: "NONE" }
  }).header
  expect(headerOf([], "OPEN", MANUAL)).toEqual({ mode: mode_Manual, switcher: switcher_None, parts: [{ text: "0 of 2 decided", isBusy: false }], document: header_Document({ value: "0 of 2 decided", more: "2 to review" }, null, 0, 0, false, "YOUR_TURN", "Your turn"), picker: picker_None })
  expect(headerOf([], "ACCEPTED", inTask(task("YOUR_TURN")))).toEqual({ mode: { kind: "TASK", task: header_Task("YOUR_TURN", "Your turn", { value: "3 of 7 decided", more: "3 to review · 1 revision requested · 2 accepted · 1 rejected" }, { value: "1 of 2 decided", more: "1 to review · 1 accepted" }) }, switcher: switcher_None, parts: [], document: header_Document({ value: "1 of 2 decided", more: "1 to review · 1 accepted" }, null, 0, 0, true, "YOUR_TURN", "Your turn"), picker: picker_Task("1 of 2 decided") })
  expect(headerOf(["STAGED", "STAGED"], "OPEN", MANUAL)).toEqual({ mode: mode_Manual, switcher: switcher_None, parts: [{ text: "0 of 2 decided", isBusy: false }, { text: "2 requests staged", isBusy: false }], document: header_Document({ value: "0 of 2 decided", more: "1 to review · 1 revision requested" }, "2 staged", 2, 0, false, "YOUR_TURN", "Your turn"), picker: picker_None })
  expect(headerOf(["RUNNING", "STAGED"], "OPEN", MANUAL)).toEqual({ mode: mode_Manual, switcher: switcher_None, parts: [{ text: "0 of 2 decided", isBusy: false }, { text: "1 request staged", isBusy: false }, { text: "1 running", isBusy: true }], document: header_Document({ value: "0 of 2 decided", more: "1 to review · 1 revising" }, "1 staged · 1 running", 0, 1, false, "WORKING", "Working"), picker: picker_None })
  const task_Open = { value: "2 of 7 decided", more: "4 to review · 1 revision requested · 1 accepted · 1 rejected" }
  const here_Open = { value: "0 of 2 decided", more: "2 to review" }
  expect(taskIn(headerOf([], "OPEN", inTask(task("DRAFT"))))).toEqual(header_Task("DRAFT", "Draft", task_Open, here_Open))
  expect(taskIn(headerOf([], "OPEN", inTask(task("CANCELED"))))).toEqual(header_Task("CANCELED", "Canceled", task_Open, here_Open))
  const parsed_Unproposed = parseModel_TextEditor({ multilineText: "one two three", marks: [], proposed: [] })
  if (parsed_Unproposed.kind === "REFUSED") throw new Error("refused")
  const headerOf_Unproposed = (mode_Host: _Mode_Host_) => viewModelOf__Model({ isListening_Agent: false, isShown_Board: false, state_Program: "RUNNING", toasts: [], model_TextEditor: parsed_Unproposed.model_TextEditor, name_Document: "notes/digits.txt", proposals: [], mode: mode_Host, tasks: [], files: [], source_Yours: "yours", rounds_Landed: [], ranges_Frame: [], reshapes_Frame: [], module_Language: MODULE_PLAINTEXT, module_Reading: MODULE_READING_TEXT, notice: { kind: "NONE" } }).header
  const header_Draft = headerOf_Unproposed(inTask({ ...task("DRAFT"), documents: [{ name: "notes/digits.txt", counts_Proposals: { OPEN: 0, REQUESTED: 0, WAITING: 0, REVISING: 0, ACCEPTED: 0, REJECTED: 0, WITHDRAWN: 0 }, counts_Requests: { QUIET: 0, WAITING: 0, STAGED: 0, RUNNING: 0, QUESTION: 0 }, isShown: true, actions: [] }] }))
  expect([taskIn(header_Draft).revisions_Level.ask, header_Draft.document.revisions_Level.ask, headerOf_Unproposed(MANUAL).document.revisions_Level.ask]).toEqual([
    { label: "Add request", label_Form: "Add a request to the task" },
    { label: "Add request", label_Form: "Request a change to this file" },
    { label: "Add request", label_Form: "Request a change to this file" }
  ])
  const header_Elsewhere = headerOf_Unproposed(inTask({ ...task("YOUR_TURN"), documents: [{ name: "notes/digits.txt", counts_Proposals: { OPEN: 0, REQUESTED: 0, WAITING: 0, REVISING: 0, ACCEPTED: 0, REJECTED: 0, WITHDRAWN: 0 }, counts_Requests: { QUIET: 0, WAITING: 0, STAGED: 0, RUNNING: 0, QUESTION: 0 }, isShown: true, actions: [] }, { name: "README.md", counts_Proposals: { OPEN: 1, REQUESTED: 0, WAITING: 0, REVISING: 0, ACCEPTED: 0, REJECTED: 0, WITHDRAWN: 0 }, counts_Requests: { QUIET: 0, WAITING: 0, STAGED: 0, RUNNING: 0, QUESTION: 0 }, isShown: false, actions: [] }] }))
  expect([taskIn(header_Elsewhere).revisions_Level.ask.label, header_Elsewhere.document.revisions_Level.ask.label]).toEqual(["Revise", "Revise"])
  const task_Here: _Task_Host_ = { ...task("YOUR_TURN"), documents: [{ name: "digits.txt", counts_Proposals: { OPEN: 0, REQUESTED: 0, WAITING: 0, REVISING: 0, ACCEPTED: 0, REJECTED: 0, WITHDRAWN: 0 }, counts_Requests: { QUIET: 0, WAITING: 0, STAGED: 0, RUNNING: 0, QUESTION: 0 }, isShown: true, actions: [] }] }
  expect([taskIn(headerOf([], "OPEN", inTask(task_Here))).proposals.figure, taskIn(headerOf([], "OPEN", inTask(task_Here))).proposals.documents]).toEqual([{ value: "0 of 2 decided", more: "2 to review" }, []])
  const task_Spread: _Task_Host_ = {
    ...task("YOUR_TURN"),
    documents: [
      { name: "docs/guide/retries.md", counts_Proposals: { OPEN: 0, REQUESTED: 0, WAITING: 0, REVISING: 0, ACCEPTED: 2, REJECTED: 1, WITHDRAWN: 1 }, counts_Requests: { QUIET: 0, WAITING: 0, STAGED: 0, RUNNING: 0, QUESTION: 0 }, isShown: false, actions: [] },
      { name: "source/numbers/digits.txt", counts_Proposals: { OPEN: 0, REQUESTED: 0, WAITING: 0, REVISING: 0, ACCEPTED: 0, REJECTED: 0, WITHDRAWN: 0 }, counts_Requests: { QUIET: 0, WAITING: 0, STAGED: 0, RUNNING: 0, QUESTION: 0 }, isShown: true, actions: [] },
      { name: "CHANGELOG.md", counts_Proposals: { OPEN: 1, REQUESTED: 0, WAITING: 0, REVISING: 0, ACCEPTED: 0, REJECTED: 0, WITHDRAWN: 0 }, counts_Requests: { QUIET: 0, WAITING: 0, STAGED: 0, RUNNING: 0, QUESTION: 0 }, isShown: false, actions: [] }
    ]
  }
  expect(taskIn(headerOf([], "OPEN", inTask(task_Spread))).proposals.documents.map((document_Card) => [document_Card.folder, document_Card.name, document_Card.value, document_Card.isShown, document_Card.isDecided])).toEqual([
    ["source/numbers/", "digits.txt", "0 of 2 decided", true, false],
    ["docs/guide/", "retries.md", "4 of 4 decided", false, true],
    ["", "CHANGELOG.md", "0 of 1 decided", false, false]
  ])
  expect(headerOf(["RUNNING"], "OPEN", inTask(task("WORKING"))).parts).toEqual([])
  // a task's problems shown first, each where it is and what it is
  const problem_Digit = { path: "digits.txt", line: 2, range: { from: { line: 1, offset: 0 }, to: { line: 1, offset: 1 } }, label: "missing \")\"" }
  const mode_Problems = headerOf([], "ACCEPTED", inTask({ ...task("YOUR_TURN"), problems: [problem_Digit] })).mode
  const mode_Clear = headerOf([], "ACCEPTED", inTask(task("YOUR_TURN"))).mode
  expect(mode_Problems.kind === "TASK" ? mode_Problems.task.problems : null).toEqual([{ where: "digits.txt · line 2", label: "missing \")\"" }])
  expect(mode_Clear.kind === "TASK" ? mode_Clear.task.problems : null).toEqual([])
})

test("a task's own actions, at the end of its card's heading, the ways it ends: Apply, only once nothing's left on either side, nothing to decide, conflicted, being revised, staged or running, and Cancel, always, a draft's discarding it; a draft's Start all where every task's is, its starts never in its heading; none for a resolved task", () => {
  const parsed = parseModel_TextEditor({ multilineText: "one two three", marks: [], proposed: [] })
  if (parsed.kind === "REFUSED") throw new Error("refused")
  const counts_None: _Counts_Proposals_ = { OPEN: 0, REQUESTED: 0, WAITING: 0, REVISING: 0, ACCEPTED: 0, REJECTED: 0, WITHDRAWN: 0 }
  const taskOf = (state: _State_Task_, counts_Proposals: _Counts_Proposals_, counts_Requests: _Counts_Requests_): _Task_Host_ => ({ id: "tidy", name: "Tidy", state, summary: "", reason: "", documents: [{ name: "README.md", counts_Proposals, counts_Requests, isShown: false, actions: [] }], summary_Document: "", requests: [], actions: [], problems: [], actions_Document: [], questions: [] })
  const headOf = (task_Host: _Task_Host_, count_Conflicts: number) => {
    const header = viewModelOf__Model({ isListening_Agent: false, isShown_Board: false, state_Program: "RUNNING", toasts: [], model_TextEditor: parsed.model_TextEditor, name_Document: "notes/digits.txt", proposals: [], mode: { kind: "TASK", task: task_Host }, tasks: [{ count_Questions: 0, count_Awaited: 0, count_Quiet: 0, count_Waiting: 0, id: "tidy", name: "Tidy", state: task_Host.state, isOnDocument: false, count_Undecided: 0, count_Conflicts, count_Staged: 0, count_Running: 0 }], files: [], source_Yours: "yours", rounds_Landed: [], ranges_Frame: [], reshapes_Frame: [], module_Language: MODULE_PLAINTEXT, module_Reading: MODULE_READING_TEXT, notice: { kind: "NONE" } }).header
    if (header.mode.kind !== "TASK") throw new Error("not in a task")
    return [...header.mode.task.ends.map((end_Task) => `${end_Task.label} ${end_Task.kind}`), header.mode.task.revisions_Scope.start_All?.label ?? null]
  }
  expect(headOf(taskOf("DRAFT", counts_None, { QUIET: 0, WAITING: 0, STAGED: 2, RUNNING: 0, QUESTION: 0 }), 0)).toEqual(["Cancel DISCARD", "Start all (2)"])
  expect(headOf(taskOf("DRAFT", counts_None, { QUIET: 0, WAITING: 0, STAGED: 0, RUNNING: 0, QUESTION: 0 }), 0)).toEqual(["Apply APPLY", "Cancel DISCARD", null])
  expect(headOf(taskOf("YOUR_TURN", counts_None, { QUIET: 0, WAITING: 0, STAGED: 2, RUNNING: 0, QUESTION: 0 }), 0)).toEqual(["Cancel CANCEL", "Start all (2)"])
  expect(headOf(taskOf("YOUR_TURN", { ...counts_None, OPEN: 1, ACCEPTED: 1 }, { QUIET: 0, WAITING: 0, STAGED: 0, RUNNING: 0, QUESTION: 0 }), 0)).toEqual(["Cancel CANCEL", null])
  expect(headOf(taskOf("WORKING", { ...counts_None, REVISING: 1 }, { QUIET: 0, WAITING: 0, STAGED: 0, RUNNING: 1, QUESTION: 0 }), 0)).toEqual(["Cancel CANCEL", null])
  expect(headOf(taskOf("YOUR_TURN", { ...counts_None, ACCEPTED: 2, REJECTED: 1, WITHDRAWN: 1 }, { QUIET: 0, WAITING: 0, STAGED: 0, RUNNING: 0, QUESTION: 0 }), 0)).toEqual(["Apply APPLY", "Cancel CANCEL", null])
  expect(headOf(taskOf("YOUR_TURN", { ...counts_None, ACCEPTED: 2 }, { QUIET: 0, WAITING: 0, STAGED: 0, RUNNING: 0, QUESTION: 0 }), 1)).toEqual(["Cancel CANCEL", null])
  expect(headOf(taskOf("APPLIED", counts_None, { QUIET: 0, WAITING: 0, STAGED: 0, RUNNING: 0, QUESTION: 0 }), 0)).toEqual([null])
})

test("a round that landed after your edits: open, it's stale, said under its title, written before your edits, and how many dropped, their text gone, with Run again while it's open and no round of it's under way; accepted, a conflict, what the file did said, and its ways out, Keep yours, a replacement's, Take the file's, and Run again; its stale change drawn as the line it was written on, numbered, its ring there, whole, and under it the line as it is, unnumbered, ringed for what the file did, the stale proposal's marks off its words, and in the proposed line the file's words ringed teal; the others not; none said of a round that landed clean", () => {
  const parsed = parseModel_TextEditor({
    multilineText: "let failures; done",
    marks: [],
    proposed: [{ source: "errors", changes: [{ boxed: { kind: "COMPARED" as const }, kind: "REPLACE", reading: "EDITED", within: [], range: { from: { line: 0, offset: 0 }, to: { line: 0, offset: 4 } }, multilineText: "const errors = []", marks: [] }, { boxed: { kind: "COMPARED" as const }, kind: "REPLACE", reading: "EDITED", within: [], range: { from: { line: 0, offset: 14 }, to: { line: 0, offset: 18 } }, multilineText: "end", marks: [] }] }]
  })
  if (parsed.kind === "REFUSED") throw new Error("refused")
  const over: _Over_Change_ = { kind: "RANGE", version: "written", text: { lines: parseTexts_Line("let lastError"), marks: [] }, written: { lines: { lines: parseTexts_Line("let lastError; done"), marks: [] }, change: { boxed: { kind: "COMPARED" as const }, kind: "REPLACE", reading: "EDITED", within: [], kept: { kind: "COMPARED" as const }, range: { from: { line: 0, offset: 0 }, to: { line: 0, offset: 13 } }, next: { lines: parseTexts_Line("const errors = []"), marks: [] } } } }
  const viewModelOf = (indexes_Stale: Array<number>, count_Dropped: number, status: _Status_Request_ | null, state: "OPEN" | "ACCEPTED") => viewModelOf__Model({
    isListening_Agent: false,
    isShown_Board: false,
    state_Program: "RUNNING",
    toasts: [],
    model_TextEditor: parsed.model_TextEditor,
    name_Document: "retry.js",
    proposals: [{ source: "errors", title: "Keep every error", state, effect: { kind: "CHANGE" as const }, status: "", rationale: "", requests: status === null ? [] : [{ id: "again", notes: "Again.", reference: null, status, minutes_Quiet: 0, isBehind_Question: false, isAwaited: false, turns: [] }], actions: ACTIONS_REVIEW, attributes: {}, questions: [] }],
    source_Yours: "yours",
    rounds_Landed: [{ source: "errors", changes_Stale: indexes_Stale.map((index) => ({ on: { kind: "DOCUMENT" as const }, index, over })), count_Dropped }],
    mode: { kind: "MANUAL" },
    tasks: [],
    files: [],
    ranges_Frame: [],
    reshapes_Frame: [],
    module_Language: MODULE_PLAINTEXT,
    module_Reading: MODULE_READING_TEXT,
    notice: { kind: "NONE" }
  })
  const staleOf = (viewModel: _ViewModel_TextEditor_) => viewModel.blocks.flatMap((block) => block.kind === "FRAME" ? block.parts : []).flatMap((part) => part.kind === "PROPOSAL_LIST" ? part.items.map((item) => item.stale) : [])
  const runOf = (viewModel: _ViewModel_TextEditor_, side: string) => viewModel.runs.find((run) => run.id.endsWith(side))
  const underlaysOf = (viewModel: _ViewModel_TextEditor_, side: string, name: string) => (runOf(viewModel, side)?.groups ?? []).flatMap((group) => group.underlays.flatMap((underlay) => name in underlay.attributes ? [underlay.kind === "POINT" ? { at: underlay.at, change: underlay.attributes["data-change"] ?? null } : underlay.kind === "STRETCH" ? { from: underlay.from, to: underlay.to, change: underlay.attributes["data-change"] ?? null } : null] : []))
  const sourcesOf = (viewModel: _ViewModel_TextEditor_, layer: string) => (runOf(viewModel, "-current")?.lines ?? []).filter((line) => line.layer === layer).flatMap((line) => line.segments.flatMap((segment) => segment.attributes["data-source"] === undefined ? [] : [String(segment.text)]))
  const landed = viewModelOf([0], 0, null, "OPEN")
  expect(staleOf(landed)).toEqual([{ kind: "STALE", head: "Stale", label: "written before your edits", isRerunnable: true, ways: [] }])
  expect(runOf(landed, "-current")?.lines.map((line) => [line.layer, line.gutter.label, line.segments.map((segment) => segment.text).join("")])).toEqual([["WRITTEN_ON", "1", "let lastError; done"], ["MOVED_SINCE", "", "let failures; done"]])
  expect(underlaysOf(landed, "-current", "data-stale")).toEqual([{ from: { line: 0, offset: 0 }, to: { line: 0, offset: 13 }, change: "replaced" }])
  expect(underlaysOf(landed, "-current", "data-source").filter((underlay) => underlay !== null && "from" in underlay && underlay.from.line === 1)).toEqual([{ from: { line: 1, offset: 14 }, to: { line: 1, offset: 18 }, change: "replaced" }])
  expect(underlaysOf(landed, "-current", "data-since")).toEqual([{ from: { line: 1, offset: 4 }, to: { line: 1, offset: 12 }, change: "replaced" }])
  expect([sourcesOf(landed, "WRITTEN_ON"), sourcesOf(landed, "MOVED_SINCE")]).toEqual([["let lastError"], ["done"]])
  expect(underlaysOf(landed, "-proposed", "data-file")).toEqual([{ from: { line: 0, offset: 17 }, to: { line: 0, offset: 25 }, change: null }])
  expect(staleOf(viewModelOf([0], 1, null, "OPEN"))).toEqual([{ kind: "STALE", head: "Stale", label: "written before your edits · 1 dropped, its text gone", isRerunnable: true, ways: [] }])
  expect(staleOf(viewModelOf([], 2, "STAGED", "OPEN"))).toEqual([{ kind: "STALE", head: "Stale", label: "2 dropped, their text gone", isRerunnable: true, ways: [] }])
  expect(staleOf(viewModelOf([0], 0, "RUNNING", "OPEN"))).toEqual([{ kind: "STALE", head: "Stale", label: "written before your edits", isRerunnable: false, ways: [] }])
  expect(staleOf(viewModelOf([0], 0, null, "ACCEPTED"))).toEqual([{ kind: "CONFLICT", head: "Conflict", label: "the file changed “lastError” to “failures” in line 1", isRerunnable: false, ways: [{ kind: "KEEP", label: "Keep yours" }, { kind: "TAKE", label: "Take the file's" }, { kind: "RERUN", label: "Run again" }] }])
  expect(staleOf(viewModelOf([], 0, null, "OPEN"))).toEqual([null])
  expect(underlaysOf(viewModelOf([], 0, null, "OPEN"), "-current", "data-stale")).toEqual([])
  expect(runOf(viewModelOf([], 0, null, "OPEN"), "-current")?.lines.map((line) => line.layer)).toEqual(["DOCUMENT"])
})

test("your edits in a task: frames of only yours on lines next to each other, a line put in between too, one frame, small, its lines as they are and as yours and no head or list, as there's nothing to decide; never joined to a proposal's frame beside it; each edit of yours its own group, so pointing at one points at it alone, and at your edits as a whole, all of them", () => {
  const parsed = parseModel_TextEditor({
    multilineText: "one\ntwo\nthree\nfour",
    marks: [],
    proposed: [
      { source: "yours", changes: [{ boxed: { kind: "COMPARED" as const }, kind: "REPLACE", reading: "EDITED", within: [], range: { from: { line: 0, offset: 3 }, to: { line: 0, offset: 3 } }, multilineText: "\nhalf", marks: [] }, { boxed: { kind: "COMPARED" as const }, kind: "REPLACE", reading: "EDITED", within: [], range: { from: { line: 1, offset: 0 }, to: { line: 1, offset: 3 } }, multilineText: "2", marks: [] }, { boxed: { kind: "COMPARED" as const }, kind: "REPLACE", reading: "EDITED", within: [], range: { from: { line: 2, offset: 0 }, to: { line: 2, offset: 5 } }, multilineText: "3", marks: [] }] },
      { source: "digits", changes: [{ boxed: { kind: "COMPARED" as const }, kind: "REPLACE", reading: "EDITED", within: [], range: { from: { line: 3, offset: 0 }, to: { line: 3, offset: 4 } }, multilineText: "4", marks: [] }] }
    ]
  })
  if (parsed.kind === "REFUSED") throw new Error("refused")
  const viewModel = viewModelOf__Model({
    isListening_Agent: false,
    isShown_Board: false,
    state_Program: "RUNNING",
    toasts: [],
    model_TextEditor: parsed.model_TextEditor,
    name_Document: "notes/digits.txt",
    proposals: [
      { source: "yours", title: "Your edits", state: "OPEN", effect: { kind: "CHANGE" as const }, status: "", rationale: "", requests: [], actions: [], attributes: {}, questions: [] },
      { source: "digits", title: "Write them as digits", state: "OPEN", effect: { kind: "CHANGE" as const }, status: "", rationale: "", requests: [], actions: ACTIONS_REVIEW, attributes: {}, questions: [] }
    ],
    rounds_Landed: [],
    source_Yours: "yours",
    mode: { kind: "MANUAL" },
    tasks: [],
    files: [],
    ranges_Frame: [],
    reshapes_Frame: [],
    module_Language: MODULE_PLAINTEXT,
    module_Reading: MODULE_READING_TEXT,
    notice: { kind: "NONE" }
  })
  const frames = viewModel.blocks.flatMap((block) => block.kind === "FRAME" ? [block] : [])
  expect(frames.map((frame) => ({ range: frame.range, parts: frame.parts.map((part) => part.kind) }))).toEqual([
    { range: { first: 2, last: 3 }, parts: ["CURRENT_LINES", "PROPOSAL_LINES"] },
    { range: { first: 4, last: 4 }, parts: ["CURRENT_LINES", "PROPOSAL_LINES", "PROPOSAL_HEAD", "PROPOSAL_LIST"] }
  ])
  const run_Yours = viewModel.runs.find((run) => run.id === "frame-2-proposed")
  expect(run_Yours?.lines.map((line) => line.segments.map((segment) => segment.text).join(""))).toEqual(["half", "2", "3"])
  const places = (run_Yours?.groups ?? []).flatMap((group) => group.attributes["data-source"] === "yours" ? [group.attributes["data-place"] ?? ""] : [])
  expect(new Set(places).size).toBe(3)
  const pointedOf = (place: string | null) => pointedAt__ViewModel({ viewModel_TextEditor: viewModel, source: "yours", place: place === null ? null : { place, side: "after" }, target_Note: null }).runs.flatMap((run) => run.groups.flatMap((group) => "data-pointed" in group.attributes ? [group.attributes["data-place"] ?? ""] : []))
  expect(new Set(pointedOf(places[0] ?? ""))).toEqual(new Set([places[0] ?? ""]))
  expect(new Set(pointedOf(null))).toEqual(new Set(places))
})

test("your edits on lines next to each other, each held by a frame of the task's own, as a cut leaves them, two frames, never joined; one held and the next not, as a line of yours typed under a framed one, one frame", () => {
  const parsed = parseModel_TextEditor({
    multilineText: "one\ntwo\nthree\nfour",
    marks: [],
    proposed: [
      { source: "yours", changes: [{ boxed: { kind: "COMPARED" as const }, kind: "REPLACE", reading: "EDITED", within: [], range: { from: { line: 0, offset: 3 }, to: { line: 0, offset: 3 } }, multilineText: "\nhalf", marks: [] }, { boxed: { kind: "COMPARED" as const }, kind: "REPLACE", reading: "EDITED", within: [], range: { from: { line: 1, offset: 0 }, to: { line: 1, offset: 3 } }, multilineText: "2", marks: [] }, { boxed: { kind: "COMPARED" as const }, kind: "REPLACE", reading: "EDITED", within: [], range: { from: { line: 2, offset: 0 }, to: { line: 2, offset: 5 } }, multilineText: "3", marks: [] }] },
      { source: "digits", changes: [{ boxed: { kind: "COMPARED" as const }, kind: "REPLACE", reading: "EDITED", within: [], range: { from: { line: 3, offset: 0 }, to: { line: 3, offset: 4 } }, multilineText: "4", marks: [] }] }
    ]
  })
  if (parsed.kind === "REFUSED") throw new Error("refused")
  const model_TextEditor = parsed.model_TextEditor
  const rangesOf = (ranges_Frame: Array<{ first: number, last: number }>) => viewModelOf__Model({
    isListening_Agent: false,
    isShown_Board: false,
    state_Program: "RUNNING",
    toasts: [],
    model_TextEditor,
    name_Document: "notes/digits.txt",
    proposals: [
      { source: "yours", title: "Your edits", state: "OPEN", effect: { kind: "CHANGE" as const }, status: "", rationale: "", requests: [], actions: [], attributes: {}, questions: [] },
      { source: "digits", title: "Write them as digits", state: "OPEN", effect: { kind: "CHANGE" as const }, status: "", rationale: "", requests: [], actions: ACTIONS_REVIEW, attributes: {}, questions: [] }
    ],
    rounds_Landed: [],
    source_Yours: "yours",
    mode: { kind: "MANUAL" },
    tasks: [],
    files: [],
    ranges_Frame,
    reshapes_Frame: [],
    module_Language: MODULE_PLAINTEXT,
    module_Reading: MODULE_READING_TEXT,
    notice: { kind: "NONE" }
  }).blocks.flatMap((block) => block.kind === "FRAME" ? [block.range] : [])
  expect(rangesOf([{ first: 2, last: 2 }, { first: 3, last: 3 }, { first: 4, last: 4 }])).toEqual([{ first: 2, last: 2 }, { first: 3, last: 3 }, { first: 4, last: 4 }])
  expect(rangesOf([{ first: 2, last: 2 }, { first: 4, last: 4 }])).toEqual([{ first: 2, last: 3 }, { first: 4, last: 4 }])
  expect(rangesOf([{ first: 2, last: 3 }, { first: 4, last: 4 }])).toEqual([{ first: 2, last: 3 }, { first: 4, last: 4 }])
})

test("a proposal renaming the file, with no change on its lines: a frame of its own at the file's top, before line 1, its head saying it's the file's, its card saying where the file goes, no places; the file's other frames as they were", () => {
  const parsed = parseModel_TextEditor({
    multilineText: "one\ntwo\nthree\nfour",
    marks: [],
    proposed: [
      { source: "digits", changes: [{ boxed: { kind: "COMPARED" as const }, kind: "REPLACE", reading: "EDITED", within: [], range: { from: { line: 3, offset: 0 }, to: { line: 3, offset: 4 } }, multilineText: "4", marks: [] }] }
    ]
  })
  if (parsed.kind === "REFUSED") throw new Error("refused")
  const viewModel = viewModelOf__Model({
    isListening_Agent: false,
    isShown_Board: false,
    state_Program: "RUNNING",
    toasts: [],
    model_TextEditor: parsed.model_TextEditor,
    name_Document: "notes/digits.txt",
    proposals: [
      { source: "move", title: "Keep it with the numbers", state: "OPEN", effect: { kind: "RENAME", path_To: "notes/numbers/digits.txt" }, status: "", rationale: "It's one of them.", requests: [], actions: ACTIONS_REVIEW, attributes: {}, questions: [] },
      { source: "digits", title: "Write them as digits", state: "OPEN", effect: { kind: "CHANGE" }, status: "", rationale: "", requests: [], actions: ACTIONS_REVIEW, attributes: {}, questions: [] }
    ],
    rounds_Landed: [],
    source_Yours: "yours",
    mode: { kind: "MANUAL" },
    tasks: [],
    files: [],
    ranges_Frame: [],
    reshapes_Frame: [],
    module_Language: MODULE_PLAINTEXT,
    module_Reading: MODULE_READING_TEXT,
    notice: { kind: "NONE" }
  })
  const frames = viewModel.blocks.flatMap((block) => block.kind === "FRAME" ? [block] : [])
  expect(frames.map((frame) => ({ range: frame.range, parts: frame.parts.map((part) => part.kind) }))).toEqual([
    { range: { first: 1, last: 0 }, parts: ["PROPOSAL_HEAD", "PROPOSAL_LIST"] },
    { range: { first: 4, last: 4 }, parts: ["CURRENT_LINES", "PROPOSAL_LINES", "PROPOSAL_HEAD", "PROPOSAL_LIST"] }
  ])
  expect(viewModel.blocks[0]?.kind).toBe("FRAME")
  const head = frames[0]?.parts.find((part) => part.kind === "PROPOSAL_HEAD")
  const items = frames[0]?.parts.flatMap((part) => part.kind === "PROPOSAL_LIST" ? part.items : []) ?? []
  expect(head?.kind === "PROPOSAL_HEAD" ? head.label_Range : null).toBe("the file")
  expect(items.map((item) => [item.source, item.label_Effect, item.title, item.places])).toEqual([["move", "Renames it to notes/numbers/digits.txt", "Keep it with the numbers", { kind: "NONE" }]])
})

test("a frame of yours the agent reshaped: under the frame's head, before its list, which frame of yours it was, the agent's why, and which lines to use, the ones you set or the frame's now, each named; a frame no reshape's on, none", () => {
  const parsed = parseModel_TextEditor({
    multilineText: "one\ntwo\nthree\nfour",
    marks: [],
    proposed: [
      { source: "digits", changes: [{ boxed: { kind: "COMPARED" as const }, kind: "REPLACE", reading: "EDITED", within: [], range: { from: { line: 3, offset: 0 }, to: { line: 3, offset: 4 } }, multilineText: "4", marks: [] }, { boxed: { kind: "COMPARED" as const }, kind: "REPLACE", reading: "EDITED", within: [], range: { from: { line: 0, offset: 0 }, to: { line: 0, offset: 3 } }, multilineText: "1", marks: [] }] }
    ]
  })
  if (parsed.kind === "REFUSED") throw new Error("refused")
  const viewModel = viewModelOf__Model({
    isListening_Agent: false,
    isShown_Board: false,
    state_Program: "RUNNING",
    toasts: [],
    model_TextEditor: parsed.model_TextEditor,
    name_Document: "notes/digits.txt",
    proposals: [
      { source: "digits", title: "Write them as digits", state: "OPEN", effect: { kind: "CHANGE" as const }, status: "", rationale: "", requests: [], actions: ACTIONS_REVIEW, attributes: {}, questions: [] }
    ],
    rounds_Landed: [],
    source_Yours: "yours",
    mode: { kind: "MANUAL" },
    tasks: [],
    files: [],
    ranges_Frame: [{ first: 1, last: 1 }, { first: 3, last: 4 }],
    reshapes_Frame: [{ range: { first: 3, last: 4 }, range_Yours: { first: 4, last: 4 }, why: "Three and four are read together." }],
    module_Language: MODULE_PLAINTEXT,
    module_Reading: MODULE_READING_TEXT,
    notice: { kind: "NONE" }
  })
  const frames = viewModel.blocks.flatMap((block) => block.kind === "FRAME" ? [block] : [])
  expect(frames.map((frame) => ({ range: frame.range, parts: frame.parts.map((part) => part.kind) }))).toEqual([
    { range: { first: 1, last: 1 }, parts: ["CURRENT_LINES", "PROPOSAL_LINES", "PROPOSAL_HEAD", "PROPOSAL_LIST"] },
    { range: { first: 3, last: 4 }, parts: ["CURRENT_LINES", "PROPOSAL_LINES", "PROPOSAL_HEAD", "RESHAPED", "PROPOSAL_LIST"] }
  ])
  expect(frames[1]?.parts.find((part) => part.kind === "RESHAPED")).toEqual({
    kind: "RESHAPED",
    label: "Your frame of line 4, reshaped by the agent",
    why: "Three and four are read together.",
    range_Yours: { first: 4, last: 4 },
    restore: { label: "Use line 4", title: "Sets the frame back to line 4, as you set it" },
    keep: { label: "Use lines 3–4", title: "Keeps the frame at lines 3–4, as the agent reshaped it, as yours" }
  })
})

test("requests' words underlined with one line however many requests are on them: dotted where one is, dashed where more than one overlap, each stretch as long as the words it's on", () => {
  const parsed = parseModel_TextEditor({
    multilineText: "one two three four",
    marks: [],
    proposed: []
  })
  if (parsed.kind === "REFUSED") throw new Error("refused")
  const requestOf = (id: string, from: number, to: number) => ({ id, notes: "Say it.", aim: { kind: "DOCUMENT" as const, reference: { pieces: [{ id_Text: { kind: "DOCUMENT" as const }, range: { from: { line: 0, offset: from }, to: { line: 0, offset: to } } }] as [_Piece_Text_, ...Array<_Piece_Text_>], text: "", side: "CURRENT" as const } }, status: "STAGED" as const, minutes_Quiet: 0, isBehind_Question: false, isAwaited: false, turns: [], sources_Answering: [] })
  const viewModel = viewModelOf__Model({
    isListening_Agent: false,
    isShown_Board: false,
    state_Program: "RUNNING",
    toasts: [],
    model_TextEditor: parsed.model_TextEditor,
    name_Document: "notes/count.txt",
    proposals: [],
    mode: { kind: "TASK", task: { id: "T-3", name: "Tidy", state: "WORKING", summary: "", requests: [requestOf("a", 0, 7), requestOf("b", 4, 13), requestOf("c", 14, 18), requestOf("d", 14, 18)], reason: "", documents: [], summary_Document: "", actions: [], problems: [], actions_Document: [], questions: [] } },
    tasks: [],
    files: [],
    source_Yours: "yours",
    rounds_Landed: [],
    ranges_Frame: [],
    reshapes_Frame: [],
    module_Language: MODULE_PLAINTEXT,
    module_Reading: MODULE_READING_TEXT,
    notice: { kind: "NONE" }
  })
  const text = "one two three four"
  expect(viewModel.runs.flatMap((run) => run.groups.flatMap((group) => group.underlays.flatMap((underlay) => underlay.kind === "UNDERLINE" ? [`${text.slice(underlay.from.offset, underlay.to.offset)}|${"data-many" in underlay.attributes ? "dashed" : "dotted"}`] : [])))).toEqual(["one |dotted", "two|dashed", " three|dotted", "four|dashed"])
})

test("a level's questions, each a question of its own: the task's on the task's card, the file's on the file's, a proposal's on its item; its question leading it, your answer under it; one open, answerable, awaited while its agent waits, its agent's quiet minutes beside it once it's quiet, nothing changed by them; answered, no status line; lapsed, unanswered, not answerable", () => {
  const parsed = parseModel_TextEditor({
    multilineText: "one two three\nfour five",
    marks: [],
    proposed: [{ source: "digit", changes: [{ boxed: { kind: "COMPARED" as const }, kind: "REPLACE", reading: "EDITED", within: [], range: { from: { line: 0, offset: 4 }, to: { line: 0, offset: 7 } }, multilineText: "2", marks: [] }] }]
  })
  if (parsed.kind === "REFUSED") throw new Error("refused")
  const A = (text: string) => ({ kind: "ANSWER" as const, text })
  const viewModel = viewModelOf__Model({
    isListening_Agent: true,
    isShown_Board: false,
    state_Program: "RUNNING",
    toasts: [],
    model_TextEditor: parsed.model_TextEditor,
    name_Document: "notes/digits.txt",
    proposals: [{ source: "digit", title: "Write two as a digit", state: "OPEN", effect: { kind: "CHANGE" as const }, status: "", rationale: "", requests: [], actions: ACTIONS_REVIEW, attributes: {}, questions: [{ id: "q-3", text: "Three too?", turns: [], status: "UNANSWERED", minutes_Quiet: 0, isAwaited: false }] }],
    mode: {
      kind: "TASK",
      task: {
        id: "count",
        name: "Count them",
        state: "WORKING",
        summary: "",
        requests: [],
        reason: "",
        documents: [{ name: "notes/digits.txt", counts_Proposals: { OPEN: 1, REQUESTED: 0, WAITING: 0, REVISING: 0, ACCEPTED: 0, REJECTED: 0, WITHDRAWN: 0 }, counts_Requests: { QUIET: 0, WAITING: 0, STAGED: 0, RUNNING: 0, QUESTION: 0 }, isShown: true, actions: [] }],
        summary_Document: "",
        actions: [],
        problems: [], actions_Document: [],
        questions: [
          { id: "q-1", level: "DOCUMENT", text: "Digits for all of them?", turns: [], status: "QUESTION", minutes_Quiet: 14, isAwaited: false },
          { id: "q-2", level: "TASK", text: "Is the README this task's?", turns: [A("No.")], status: "ANSWERED", minutes_Quiet: 0, isAwaited: false }
        ]
      }
    },
    tasks: [],
    files: [],
    source_Yours: "yours",
    rounds_Landed: [],
    ranges_Frame: [],
    reshapes_Frame: [],
    module_Language: MODULE_PLAINTEXT,
    module_Reading: MODULE_READING_TEXT,
    notice: { kind: "NONE" }
  })
  const items = viewModel.blocks.flatMap((block_ViewModel) => block_ViewModel.kind === "FRAME" ? block_ViewModel.parts.flatMap((part_Frame) => part_Frame.kind === "PROPOSAL_LIST" ? part_Frame.items : []) : [])
  expect(viewModel.header.document.questions_Level).toEqual([{ id: "q-1", question: "Digits for all of them?", turn$: [], status: "QUESTION", progress: "question", detail_Progress: "agent quiet 14 min", isAwaited: false, isAnswerable: true, isAnswering: false }])
  expect(viewModel.header.mode.kind === "TASK" ? viewModel.header.mode.task.questions_Level : null).toEqual([{ id: "q-2", question: "Is the README this task's?", turn$: [A("No.")], status: "ANSWERED", progress: "", detail_Progress: null, isAwaited: false, isAnswerable: false, isAnswering: false }])
  expect(items.find((item) => item.source === "digit")?.questions).toEqual([{ id: "q-3", question: "Three too?", turn$: [], status: "UNANSWERED", progress: "unanswered", detail_Progress: null, isAwaited: false, isAnswerable: false, isAnswering: false }])
})

test("a task's own requests, on no proposal, aimed at the whole document or the task itself, with words for reference or none: those aimed here listed for this document, those at the task for the task, the words one's sent with quoted, and where they are while it waits or is under way, not once it's done with, all counted, each startable and removable while it's staged, in progress while it's worked on, and, addressed, saying by how many proposals, or that nothing needed changing; listed in the document's card, counted with the rest, its Start there while one's staged; the words one was sent with underlined, behind the text, while it's waiting or under way, wherever the document's text is drawn, outside frames, and in a frame's lines as they are, where they were selected, not as proposed too; and the agent's last words on each, its note as it handed it back, what it said before folded behind a count of it", () => {
  const parsed = parseModel_TextEditor({
    multilineText: "one two three\nfour five",
    marks: [],
    proposed: [{ source: "digit", changes: [{ boxed: { kind: "COMPARED" as const }, kind: "REPLACE", reading: "EDITED", within: [], range: { from: { line: 0, offset: 4 }, to: { line: 0, offset: 7 } }, multilineText: "2", marks: [] }] }]
  })
  if (parsed.kind === "REFUSED") throw new Error("refused")
  const viewModel = viewModelOf__Model({
    isListening_Agent: false,
    isShown_Board: false,
    state_Program: "RUNNING",
    toasts: [],
    model_TextEditor: parsed.model_TextEditor,
    name_Document: "notes/digits.txt",
    proposals: [{ source: "digit", title: "Write two as a digit", state: "OPEN", effect: { kind: "CHANGE" as const }, status: "", rationale: "", requests: [], actions: ACTIONS_REVIEW, attributes: {}, questions: [] }],
    mode: {
      kind: "TASK",
      task: {
        id: "count",
        name: "Count them",
        state: "WORKING",
        summary: "",
        requests: [
          { minutes_Quiet: 0, isAwaited: false, turns: [], id: "both", notes: "Say what they count.", aim: { kind: "DOCUMENT", reference: { pieces: [{ id_Text: { kind: "DOCUMENT" }, range: { from: { line: 0, offset: 0 }, to: { line: 0, offset: 3 } } }, { id_Text: { kind: "DOCUMENT" }, range: { from: { line: 1, offset: 0 }, to: { line: 1, offset: 4 } } }], text: "one four", side: "CURRENT" } }, status: "STAGED", sources_Answering: [], isBehind_Question: false },
          { minutes_Quiet: 0, isAwaited: false, turns: [], id: "all", notes: "Number them all.", aim: { kind: "DOCUMENT", reference: null }, status: "RUNNING", sources_Answering: [], isBehind_Question: false },
          { minutes_Quiet: 0, isAwaited: false, turns: [], id: "whole", notes: "Tidy it all.", aim: { kind: "TASK", reference: null }, status: "STAGED", sources_Answering: [], isBehind_Question: false },
          { minutes_Quiet: 0, isAwaited: false, turns: [{ kind: "NOTE", text: "Five's a word, not a digit: written as 5." }, { kind: "NOTE", text: "Two's a digit now." }], id: "digit", notes: "Write two as a digit.", aim: { kind: "DOCUMENT", reference: { pieces: [{ id_Text: { kind: "DOCUMENT" }, range: { from: { line: 1, offset: 5 }, to: { line: 1, offset: 9 } } }], text: "five", side: "CURRENT" } }, status: "ADDRESSED", sources_Answering: ["digit"], isBehind_Question: false },
          { minutes_Quiet: 0, isAwaited: false, turns: [{ kind: "NOTE", text: "The rest's in digits already." }], id: "none", notes: "Check the rest.", aim: { kind: "DOCUMENT", reference: null }, status: "ADDRESSED", sources_Answering: [], isBehind_Question: false }
        ],
        reason: "",
        documents: [{ name: "count.txt", counts_Proposals: { OPEN: 0, REQUESTED: 0, WAITING: 0, REVISING: 0, ACCEPTED: 0, REJECTED: 0, WITHDRAWN: 0 }, counts_Requests: { QUIET: 0, WAITING: 0, STAGED: 0, RUNNING: 0, QUESTION: 0 }, isShown: true, actions: [] }],
        summary_Document: "Counts them here.",
        actions: [],
        problems: [], actions_Document: [{ command: "accept-here", label: "Accept the ones waiting here", section: "PROPOSALS" }],
        questions: []
      }
    },
    tasks: [],
    files: [],
    source_Yours: "yours",
    rounds_Landed: [],
    ranges_Frame: [],
    reshapes_Frame: [],
    module_Language: MODULE_PLAINTEXT,
    module_Reading: MODULE_READING_TEXT,
    notice: { kind: "NONE" }
  })
  const request_Whole = { id: "whole", notes: "Tidy it all.", reference: null, turn$_Earlier: [], label_Earlier: "", isUnfolded: false, turn$: [], status: "STAGED" as const, progress: "staged", isRunning: false, isStartable: true, isRemovable: true, isEditing: false, isStoppable: false, detail_Progress: null, isDismissable: false, isAwaited: false, isAnswerable: false, isAnswering: false }
  expect(viewModel.header).toEqual({
    mode: {
      kind: "TASK",
      task: {
        id: "count",
        name: "Count them",
        state: "WORKING",
        label_State: "Working",
        ends: [{ kind: "CANCEL" as const, label: "Cancel", title: "Lets the task go, what's accepted in it and your edits in it, stopping what's running" }],
        summary: "",
        reason: "",
        problems: [],
        proposals: { figure: { value: "0 of 1 decided", more: "1 to review" }, documents: [], actions: [] },
        revisions_Scope: {
          figure: { value: "2 staged · 1 running", more: "" },
          start_All: { label: "Start all (2)", title: "Starts everything staged in the task, in every file it touches" },
          stop_All: { label: "Stop all (1)", title: "Stops everything with the agent in the task, in every file it touches, staging it again" },
          actions: []
        },
        revisions_Level: {
          requests: [request_Whole],
          isStartable_Requests: true,
          isStoppable_Requests: false,
          ask: { label: "Revise", label_Form: "Revise the task" }
        },
        questions_Level: []
      }
    },
    switcher: { label: "Switch task", label_Here: "this editor", label_None: "None", options: [], ask: { label: "New task", label_Form: "New task" }, label_Board: "View board" },
    parts: [],
    document: {
      folder: "notes/",
      name: "digits.txt",
      state: "WORKING",
      label_State: "Working",
      summary: "Counts them here.",
      proposals: {
        figure: { value: "0 of 1 decided", more: "1 to review" },
        documents: [],
        actions: [{ command: "accept-here", label: "Accept the ones waiting here", section: "PROPOSALS" }]
      },
      revisions_Scope: {
        figure: { value: "1 staged · 1 running", more: "" },
        start_All: { label: "Start all (1)", title: "Starts all 1 request staged in this file, its own and its proposals'" },
        stop_All: { label: "Stop all (1)", title: "Stops all 1 with the agent in this file, its own and its proposals', staging them again" },
        actions: []
      },
      revisions_Level: {
        requests: [
          { id: "both", notes: "Say what they count.", reference: { side: "CURRENT", head: "one four", size: null, lines: "lines 1–2", peek: null, pieces: [{ id_Text: { kind: "DOCUMENT" }, range: { from: { line: 0, offset: 0 }, to: { line: 0, offset: 3 } } }, { id_Text: { kind: "DOCUMENT" }, range: { from: { line: 1, offset: 0 }, to: { line: 1, offset: 4 } } }] }, turn$_Earlier: [], label_Earlier: "", isUnfolded: false, turn$: [], status: "STAGED", progress: "staged", isRunning: false, isStartable: true, isRemovable: true, isEditing: false, isStoppable: false, detail_Progress: null, isDismissable: false, isAwaited: false, isAnswerable: false, isAnswering: false },
          { id: "all", notes: "Number them all.", reference: null, turn$_Earlier: [], label_Earlier: "", isUnfolded: false, turn$: [], status: "RUNNING", progress: "running", isRunning: true, isStartable: false, isRemovable: false, isEditing: false, isStoppable: true, detail_Progress: null, isDismissable: false, isAwaited: false, isAnswerable: false, isAnswering: false },
          { id: "digit", notes: "Write two as a digit.", reference: { side: "CURRENT", head: "five", size: null, lines: null, peek: null, pieces: null }, turn$_Earlier: [{ kind: "NOTE", text: "Five's a word, not a digit: written as 5." }], label_Earlier: "1 earlier note", isUnfolded: false, turn$: [{ kind: "NOTE", text: "Two's a digit now." }], status: "ADDRESSED", progress: "done", isRunning: false, isStartable: false, isRemovable: false, isEditing: false, isStoppable: false, detail_Progress: "1 proposal", isDismissable: true, isAwaited: false, isAnswerable: false, isAnswering: false },
          { id: "none", notes: "Check the rest.", reference: null, turn$_Earlier: [], label_Earlier: "", isUnfolded: false, turn$: [{ kind: "NOTE", text: "The rest's in digits already." }], status: "ADDRESSED", progress: "done", isRunning: false, isStartable: false, isRemovable: false, isEditing: false, isStoppable: false, detail_Progress: "nothing to change", isDismissable: true, isAwaited: false, isAnswerable: false, isAnswering: false }
        ],
        isStartable_Requests: true,
        isStoppable_Requests: true,
        ask: { label: "Revise", label_Form: "Revise this file" }
      },
      questions_Level: []
    },
    picker: { label: "Open a file", label_Here: "this editor", sections: [{ label: "Files in task", files: [{ path: "count.txt", folder: "", name: "count.txt", figure: "0 of 1 decided", isHere: true }] }] }
  })
  expect(viewModel.blocks.map((block) => block.kind === "FRAME" ? block.parts.map((part) => isLines__Part_Frame(part) ? underlinedIn(part.run) : []) : underlinedIn(block.run))).toEqual([[["one"], [], [], []], ["four"]])
})

test("the tasks a host gives: in the header, a switcher listing them, the one the editor's in first, then those on its document, then the rest, then No task, each its parts, the most pressing of yours, a conflict over the rest, then the agent's, or a draft's requests; in the footer, counted by part, a task under each it has; none given, neither; View board in the switcher whether there are tasks or not, where it was gone with none, and Close board while the board's shown", () => {
  const parsed = parseModel_TextEditor({ multilineText: "one two three", marks: [], proposed: [] })
  if (parsed.kind === "REFUSED") throw new Error("refused")
  const standing = (id: string, name: string, state: _State_Task_, isOnDocument: boolean, counts: [number, number, number, number]): _Standing_Task_ => ({ count_Questions: 0, count_Awaited: 0, count_Quiet: 0, count_Waiting: 0, id, name, state, isOnDocument, count_Undecided: counts[0], count_Conflicts: counts[1], count_Staged: counts[2], count_Running: counts[3] })
  const tasks = [
    standing("T-14", "Say what the README promises", "YOUR_TURN", false, [3, 0, 0, 0]),
    standing("T-12", "Tidy the retry loop", "WORKING", true, [14, 0, 8, 3]),
    standing("T-15", "Rename attempts to tries", "YOUR_TURN", true, [2, 1, 0, 0]),
    standing("T-16", "Add a timeout option", "DRAFT", true, [0, 0, 2, 0])
  ]
  const task_Here: _Task_Host_ = { id: "T-12", name: "Tidy the retry loop", state: "WORKING", summary: "", reason: "", documents: [], summary_Document: "", requests: [], actions: [], problems: [], actions_Document: [], questions: [] }
  const viewModelIn = (mode_Host: _Mode_Host_, tasks_Given: Array<_Standing_Task_>, isShown_Board: boolean) => viewModelOf__Model({ isListening_Agent: false, isShown_Board, state_Program: "RUNNING", toasts: [], model_TextEditor: parsed.model_TextEditor, name_Document: "retry.js", proposals: [], mode: mode_Host, tasks: tasks_Given, files: [], source_Yours: "yours", rounds_Landed: [], ranges_Frame: [], reshapes_Frame: [], module_Language: MODULE_PLAINTEXT, module_Reading: MODULE_READING_TEXT, notice: { kind: "NONE" } })
  const optionsOf = (viewModel: _ViewModel_TextEditor_) => viewModel.header.switcher.options.map((option) => option.kind === "TASK" ? `${option.label} | ${option.parts.map((part) => `${part.kind} ${part.text}`).join(", ")}${option.isHere ? " | here" : ""}` : `${option.label}${option.isHere ? " | here" : ""}`)
  const inTask = viewModelIn({ kind: "TASK", task: task_Here }, tasks, false)
  expect(optionsOf(inTask)).toEqual([
    "Tidy the retry loop | YOURS 14 to decide, AGENT 3 running | here",
    "Rename attempts to tries | CONFLICT 1 conflict",
    "Add a timeout option | STAGED 2 staged",
    "Say what the README promises | YOURS 3 to decide",
    "No task"
  ])
  const inManual = viewModelIn({ kind: "MANUAL" }, tasks, false)
  expect(optionsOf(inManual)).toEqual([
    "Tidy the retry loop | YOURS 14 to decide, AGENT 3 running",
    "Rename attempts to tries | CONFLICT 1 conflict",
    "Add a timeout option | STAGED 2 staged",
    "Say what the README promises | YOURS 3 to decide",
    "No task | here"
  ])
  expect(inManual.header.mode).toEqual({ kind: "MANUAL", label: "No task", revisions_Level: { requests: [], isStartable_Requests: false, isStoppable_Requests: false, ask: { label: "Add request", label_Form: "New task" } } })
  expect(inManual.footer).toEqual({
    title: "4 tasks: 3 need you, 1 conflict, 1 working, 1 draft",
    counts: [{ kind: "YOURS", count: 3 }, { kind: "CONFLICTS", count: 1 }, { kind: "WORKING", count: 1 }, { kind: "DRAFTS", count: 1 }],
    isShown_Board: false,
    agent: { isListening: false, label: "No agent listening", title: "" },
    notice: { kind: "NONE" },
    toasts: []
  })
  const none = viewModelIn({ kind: "MANUAL" }, [], false)
  expect([none.header.switcher.options, none.footer]).toEqual([[], { title: "No tasks", counts: [], isShown_Board: false, agent: { isListening: false, label: "", title: "" }, notice: { kind: "NONE" }, toasts: [] }])
  expect([none.header.switcher.label_Board, viewModelIn({ kind: "MANUAL" }, tasks, false).header.switcher.label_Board, viewModelIn({ kind: "MANUAL" }, [], true).header.switcher.label_Board, viewModelIn({ kind: "MANUAL" }, tasks, true).header.switcher.label_Board]).toEqual(["View board", "View board", "Close board", "Close board"])
})

test("a request with the agent, its job queued and no agent on it yet, waits: drawn waiting, never running, still stoppable, counted waiting in the file's figure and in its Stop; the file Waiting, and the task Waiting in the switcher, its part still; counted in the footer apart from the tasks at work; and the footer saying whether an agent's listening whenever there are tasks", () => {
  const parsed = parseModel_TextEditor({ multilineText: "one two three", marks: [], proposed: [] })
  if (parsed.kind === "REFUSED") throw new Error("refused")
  const task_Here: _Task_Host_ = { id: "T-1", name: "Say it", state: "WAITING", summary: "", reason: "", documents: [], summary_Document: "", requests: [{ minutes_Quiet: 0, isAwaited: false, turns: [], id: "r-1", notes: "Say it.", aim: { kind: "DOCUMENT", reference: null }, status: "WAITING", sources_Answering: [], isBehind_Question: false }], actions: [], problems: [], actions_Document: [], questions: [] }
  const standing_Here: _Standing_Task_ = { count_Quiet: 0, id: "T-1", name: "Say it", state: "WAITING", count_Questions: 0, count_Awaited: 0, isOnDocument: true, count_Undecided: 0, count_Conflicts: 0, count_Staged: 0, count_Running: 0, count_Waiting: 1 }
  const standing_Working: _Standing_Task_ = { ...standing_Here, id: "T-2", name: "Tidy", state: "WORKING", count_Running: 1, count_Waiting: 1 }
  const viewModelOf = (isListening_Agent: boolean, tasks: Array<_Standing_Task_>) => viewModelOf__Model({ isListening_Agent, isShown_Board: false, state_Program: "RUNNING", toasts: [], model_TextEditor: parsed.model_TextEditor, name_Document: "retry.js", proposals: [], mode: { kind: "TASK", task: task_Here }, tasks, files: [], source_Yours: "yours", rounds_Landed: [], ranges_Frame: [], reshapes_Frame: [], module_Language: MODULE_PLAINTEXT, module_Reading: MODULE_READING_TEXT, notice: { kind: "NONE" } })
  const viewModel = viewModelOf(false, [standing_Here, standing_Working])
  const document_Header = viewModel.header.document
  const item = document_Header.revisions_Level.requests[0]
  expect([item?.status, item?.progress, item?.isRunning, item?.isStoppable, item?.isStartable]).toEqual(["WAITING", "waiting", false, true, false])
  expect([document_Header.state, document_Header.label_State, document_Header.revisions_Scope.figure?.value, document_Header.revisions_Scope.stop_All?.label]).toEqual(["WAITING", "Waiting", "1 waiting", "Stop all (1)"])
  expect(viewModel.header.switcher.options.flatMap((option) => option.kind === "TASK" ? [`${option.label} | ${option.state} | ${option.parts.map((part) => `${part.kind} ${part.text}`).join(", ")}`] : [])).toEqual([
    "Say it | WAITING | WAITING 1 waiting",
    "Tidy | WORKING | AGENT 1 running, WAITING 1 waiting"
  ])
  expect(viewModel.footer).toEqual({
    title: "2 tasks: 1 working, 1 waiting",
    counts: [{ kind: "WORKING", count: 1 }, { kind: "WAITING", count: 1 }],
    isShown_Board: false,
    agent: { isListening: false, label: "No agent listening", title: "" },
    notice: { kind: "NONE" },
    toasts: []
  })
  expect([viewModelOf(true, [standing_Here]).footer.agent, viewModelOf(true, []).footer.agent]).toEqual([{ isListening: true, label: "Agent listening", title: "" }, { isListening: true, label: "", title: "" }])
})

test("a question waiting counted as needing you: its request said question, still stoppable, counted in the file's figure first and in its Stop; the file your turn; the task's part its questions, before anything else of yours, in the switcher, so the footer counts it as needing you; agents waiting on you said beside whether one's listening; a request queued behind it waiting, behind a question", () => {
  const parsed = parseModel_TextEditor({ multilineText: "one two three", marks: [], proposed: [] })
  if (parsed.kind === "REFUSED") throw new Error("refused")
  const requestOf = (id: string, status: "QUESTION" | "WAITING", isBehind_Question: boolean) => ({ minutes_Quiet: 0, isBehind_Question, isAwaited: status === "QUESTION", turns: status === "QUESTION" ? [{ kind: "QUESTION" as const, text: "Every one?" }] : [], id, notes: "Say it.", aim: { kind: "DOCUMENT" as const, reference: null }, status, sources_Answering: [] })
  const task_Here: _Task_Host_ = { id: "T-1", name: "Say it", state: "YOUR_TURN", summary: "", reason: "", documents: [], summary_Document: "", requests: [requestOf("r-1", "QUESTION", false), requestOf("r-2", "WAITING", true)], actions: [], problems: [], actions_Document: [], questions: [] }
  const standing_Here: _Standing_Task_ = { id: "T-1", name: "Say it", state: "YOUR_TURN", count_Questions: 2, count_Awaited: 1, isOnDocument: true, count_Undecided: 3, count_Conflicts: 0, count_Staged: 0, count_Running: 0, count_Quiet: 0, count_Waiting: 1 }
  const viewModelOf = (isListening_Agent: boolean, tasks: Array<_Standing_Task_>) => viewModelOf__Model({ isListening_Agent, isShown_Board: false, state_Program: "RUNNING", toasts: [], model_TextEditor: parsed.model_TextEditor, name_Document: "retry.js", proposals: [], mode: { kind: "TASK", task: task_Here }, tasks, files: [], source_Yours: "yours", rounds_Landed: [], ranges_Frame: [], reshapes_Frame: [], module_Language: MODULE_PLAINTEXT, module_Reading: MODULE_READING_TEXT, notice: { kind: "NONE" } })
  const viewModel = viewModelOf(false, [standing_Here])
  const document_Header = viewModel.header.document
  expect(document_Header.revisions_Level.requests.map((request_Item) => [request_Item.status, request_Item.progress, request_Item.detail_Progress, request_Item.isStoppable, request_Item.isAnswerable])).toEqual([["QUESTION", "question", null, true, true], ["WAITING", "waiting", "behind a question", true, false]])
  expect([document_Header.state, document_Header.label_State, document_Header.revisions_Scope.figure?.value, document_Header.revisions_Scope.stop_All?.label]).toEqual(["YOUR_TURN", "Your turn", "1 question · 1 waiting", "Stop all (2)"])
  expect(viewModel.header.switcher.options.flatMap((option) => option.kind === "TASK" ? [`${option.label} | ${option.state} | ${option.parts.map((part) => `${part.kind} ${part.text}`).join(", ")}`] : [])).toEqual(["Say it | YOUR_TURN | YOURS 2 questions, WAITING 1 waiting"])
  expect(viewModel.footer).toEqual({
    title: "1 task: 1 needs you, 1 waiting",
    counts: [{ kind: "YOURS", count: 1 }, { kind: "WAITING", count: 1 }],
    isShown_Board: false,
    agent: { isListening: false, label: "No agent listening · 1 waiting on you", title: "" },
    notice: { kind: "NONE" },
    toasts: []
  })
  expect(viewModelOf(true, [{ ...standing_Here, count_Awaited: 2 }]).footer.agent).toEqual({ isListening: true, label: "Agent listening · 2 waiting on you", title: "" })
})

test("a request whose job's gone quiet, nothing heard of it a while: drawn quiet, its minutes after it, never running, still stoppable, counted quiet in the file's figure and in its Stop; the file Quiet, the task Quiet in the switcher, its part muted; counted in the footer apart from the tasks at work and those waiting", () => {
  const parsed = parseModel_TextEditor({ multilineText: "one two three", marks: [], proposed: [] })
  if (parsed.kind === "REFUSED") throw new Error("refused")
  const task_Here: _Task_Host_ = { id: "T-1", name: "Say it", state: "QUIET", summary: "", reason: "", documents: [], summary_Document: "", requests: [{ id: "r-1", notes: "Say it.", aim: { kind: "DOCUMENT", reference: null }, status: "QUIET", minutes_Quiet: 14, isAwaited: false, turns: [], sources_Answering: [], isBehind_Question: false }], actions: [], problems: [], actions_Document: [], questions: [] }
  const standing_Here: _Standing_Task_ = { id: "T-1", name: "Say it", state: "QUIET", count_Questions: 0, count_Awaited: 0, isOnDocument: true, count_Undecided: 0, count_Conflicts: 0, count_Staged: 0, count_Running: 0, count_Quiet: 1, count_Waiting: 1 }
  const standing_Waiting: _Standing_Task_ = { ...standing_Here, id: "T-2", name: "Tidy", state: "WAITING", count_Quiet: 0 }
  const viewModel = viewModelOf__Model({ isListening_Agent: false, isShown_Board: false, state_Program: "RUNNING", toasts: [], model_TextEditor: parsed.model_TextEditor, name_Document: "retry.js", proposals: [], mode: { kind: "TASK", task: task_Here }, tasks: [standing_Here, standing_Waiting], files: [], source_Yours: "yours", rounds_Landed: [], ranges_Frame: [], reshapes_Frame: [], module_Language: MODULE_PLAINTEXT, module_Reading: MODULE_READING_TEXT, notice: { kind: "NONE" } })
  const document_Header = viewModel.header.document
  const item = document_Header.revisions_Level.requests[0]
  expect([item?.status, item?.progress, item?.detail_Progress, item?.isRunning, item?.isStoppable]).toEqual(["QUIET", "quiet", "14 min", false, true])
  expect([document_Header.state, document_Header.label_State, document_Header.revisions_Scope.figure?.value, document_Header.revisions_Scope.stop_All?.label]).toEqual(["QUIET", "Quiet", "1 quiet", "Stop all (1)"])
  expect(viewModel.header.switcher.options.flatMap((option) => option.kind === "TASK" ? [`${option.label} | ${option.state} | ${option.parts.map((part) => `${part.kind} ${part.text}`).join(", ")}`] : [])).toEqual([
    "Say it | QUIET | QUIET 1 quiet, WAITING 1 waiting",
    "Tidy | WAITING | WAITING 1 waiting"
  ])
  expect([viewModel.footer.title, viewModel.footer.counts]).toEqual(["2 tasks: 1 quiet, 1 waiting", [{ kind: "QUIET", count: 1 }, { kind: "WAITING", count: 1 }]])
})

test("the files a host gives: in a task, the picker lists the task's files, how far each has got, the one shown here, then the project's others; in manual, the project's files; none given, and no task's, no picker", () => {
  const parsed = parseModel_TextEditor({ multilineText: "one two three", marks: [], proposed: [] })
  if (parsed.kind === "REFUSED") throw new Error("refused")
  const counts = (open: number, accepted: number) => ({ OPEN: open, REQUESTED: 0, WAITING: 0, REVISING: 0, ACCEPTED: accepted, REJECTED: 0, WITHDRAWN: 0 })
  const task_Here: _Task_Host_ = { id: "T-12", name: "Tidy the retry loop", state: "WORKING", summary: "", reason: "", documents: [{ name: "retry.js", counts_Proposals: counts(0, 0), counts_Requests: { QUIET: 0, WAITING: 0, STAGED: 0, RUNNING: 0, QUESTION: 0 }, isShown: true, actions: [] }, { name: "README.md", counts_Proposals: counts(4, 2), counts_Requests: { QUIET: 0, WAITING: 0, STAGED: 0, RUNNING: 0, QUESTION: 0 }, isShown: false, actions: [] }], summary_Document: "", requests: [], actions: [], problems: [], actions_Document: [], questions: [] }
  const files_Project = ["retry.js", "README.md", "CHANGELOG.md", "source/backoff.js"]
  const pickerIn = (mode_Host: _Mode_Host_, files_Given: Array<string>) => viewModelOf__Model({ isListening_Agent: false, isShown_Board: false, state_Program: "RUNNING", toasts: [], model_TextEditor: parsed.model_TextEditor, name_Document: "retry.js", proposals: [], mode: mode_Host, tasks: [], files: files_Given, source_Yours: "yours", rounds_Landed: [], ranges_Frame: [], reshapes_Frame: [], module_Language: MODULE_PLAINTEXT, module_Reading: MODULE_READING_TEXT, notice: { kind: "NONE" } }).header.picker.sections.map((section) => [section.label, ...section.files.map((file) => `${file.folder}|${file.name}${file.figure === "" ? "" : ` ${file.figure}`}${file.isHere ? " here" : ""}`)])
  expect(pickerIn({ kind: "TASK", task: task_Here }, files_Project)).toEqual([
    ["Files in task", "|retry.js here", "|README.md 2 of 6 decided"],
    ["Other files", "|CHANGELOG.md", "source/|backoff.js"]
  ])
  expect(pickerIn({ kind: "MANUAL" }, files_Project)).toEqual([
    ["Files", "|retry.js here", "|README.md", "|CHANGELOG.md", "source/|backoff.js"]
  ])
  expect(pickerIn({ kind: "MANUAL" }, [])).toEqual([])
})

test("a frame's edges: its top may go up to the document's first line and down to its first change, its bottom down to the document's end and up to its last change, never past a change; and it may be cut between two of its changes, no change across the cut, only where there's a change either side", () => {
  const model_TextEditor = modelOf("one\ntwo\nthree\nfour\nfive\nsix\n", [{ source: "s", changes: [
    { boxed: { kind: "COMPARED" as const }, kind: "REPLACE", reading: "EDITED", within: [], range: { from: { line: 1, offset: 0 }, to: { line: 1, offset: 3 } }, multilineText: "2", marks: [] },
    { boxed: { kind: "COMPARED" as const }, kind: "REPLACE", reading: "EDITED", within: [], range: { from: { line: 3, offset: 0 }, to: { line: 4, offset: 4 } }, multilineText: "4 and 5", marks: [] }
  ] }])
  const viewModel = viewModelOf__Model({
    isListening_Agent: false,
    isShown_Board: false,
    state_Program: "RUNNING",
    toasts: [],
    model_TextEditor,
    name_Document: "numbers.txt",
    proposals: [{ source: "s", title: "Digits", state: "OPEN", effect: { kind: "CHANGE" as const }, status: "", rationale: "", requests: [], actions: ACTIONS_REVIEW, attributes: {}, questions: [] }],
    source_Yours: "yours",
    rounds_Landed: [],
    mode: { kind: "MANUAL" },
    tasks: [],
    files: [],
    ranges_Frame: [{ first: 1, last: 6 }],
    reshapes_Frame: [],
    module_Language: MODULE_PLAINTEXT,
    module_Reading: MODULE_READING_TEXT,
    notice: { kind: "NONE" }
  })
  expect(viewModel.blocks.flatMap((block) => block.kind === "FRAME" ? [[block.range, block.edges]] : [])).toEqual([[{ first: 1, last: 6 }, { first_Least: 1, first_Most: 2, last_Least: 5, last_Most: 7, cuts: [3, 4] }]])
})

test("a frame given past the end of the text, as a host gives one from the core's newer state while its editor's ahead with an older text, grows only as far as the text's last line, so drawing ends, where its growing had gone on a line past the end every time round, without end, and the page froze", () => {
  const model_TextEditor = modelOf("\né👍🏽\nfrom disk\n", [
    { source: "one", changes: [{ boxed: { kind: "COMPARED" as const }, kind: "REPLACE", reading: "EDITED", within: [], range: { from: { line: 3, offset: 0 }, to: { line: 3, offset: 0 } }, multilineText: "\n changed", marks: [] }] },
    { source: "other", changes: [{ boxed: { kind: "COMPARED" as const }, kind: "REPLACE", reading: "EDITED", within: [], range: { from: { line: 0, offset: 0 }, to: { line: 3, offset: 0 } }, multilineText: "", marks: [] }] }
  ])
  const viewModel = viewModelOf__Model({
    isListening_Agent: false,
    isShown_Board: false,
    state_Program: "RUNNING",
    toasts: [],
    model_TextEditor,
    name_Document: "world.txt",
    proposals: [proposalOf("one", "One", ""), proposalOf("other", "Other", "")],
    source_Yours: "yours",
    rounds_Landed: [],
    mode: { kind: "MANUAL" },
    tasks: [],
    files: [],
    ranges_Frame: [{ first: 1, last: 5 }],
    reshapes_Frame: [],
    module_Language: MODULE_PLAINTEXT,
    module_Reading: MODULE_READING_TEXT,
    notice: { kind: "NONE" }
  })
  const frames = viewModel.blocks.flatMap((block) => block.kind === "FRAME" ? [block.range] : [])
  expect(frames.length).toBeGreaterThan(0)
  expect(frames.every((range) => range.last <= 5)).toBe(true)
})

// a change stated on the text of a change a move carries, drawn where the
// move lands: the frame there takes in what's within what the move carries,
// as it takes in what's within its own changes, where it had drawn the carried
// change's words without the change within them, as the typing fuzz found
test("a change stated on the text of a change a move carries drawn where the move lands, the lines as proposed the text as proposed, where they had shown the carried change's words without the change within them", () => {
  const viewModel = viewModelOf__Model({
    isListening_Agent: false,
    isShown_Board: false,
    state_Program: "RUNNING",
    toasts: [],
    model_TextEditor: modelOf("a\nbb\nc", [{ source: "word", changes: [{ boxed: { kind: "COMPARED" as const }, kind: "REPLACE", reading: "EDITED", within: [{ source: "letter", changes: [{ boxed: { kind: "COMPARED" as const }, kind: "REPLACE", reading: "EDITED", within: [], range: { from: { line: 0, offset: 0 }, to: { line: 0, offset: 1 } }, multilineText: "z", marks: [] }] }], range: { from: { line: 1, offset: 0 }, to: { line: 1, offset: 2 } }, multilineText: "xy", marks: [] }] }, { source: "up", changes: [{ kind: "MOVE", range: { from: { line: 1, offset: 0 }, to: { line: 2, offset: 0 } }, at: { line: 0, offset: 0 } }] }]),
    name_Document: "moved.txt",
    proposals: ["word", "letter", "up"].map((source) => ({ source, title: source, state: "OPEN" as const, effect: { kind: "CHANGE" as const }, status: "", rationale: "", requests: [], actions: ACTIONS_REVIEW, attributes: {}, questions: [] })),
    source_Yours: "yours",
    rounds_Landed: [],
    mode: { kind: "MANUAL" },
    tasks: [],
    files: [],
    ranges_Frame: [],
    reshapes_Frame: [],
    module_Language: MODULE_PLAINTEXT,
    module_Reading: MODULE_READING_TEXT,
    notice: { kind: "NONE" }
  })
  const lines_Proposed = viewModel.runs.filter((run) => sectionOf__Run({ viewModel_TextEditor: viewModel, id_Run: run.id }) !== "CURRENT_LINES").flatMap((run) => run.lines.map(textOf__Line))
  expect(lines_Proposed).toEqual(["zy", "a", "c"])
})

// a change framed by its words as drawn, what's within them applied: where
// they end in a line break only once a change within is, framed as a line of
// its own, where its frame had been placed by its own words, a line short, as
// the drawing fuzz found
test("a change framed by its words as drawn, what's within them applied: words that end in a line break only with a change within them framed so, the lines as proposed the text as proposed, where its frame had been placed by its own words, a line short", () => {
  const viewModel = viewModelOf__Model({
    isListening_Agent: false,
    isShown_Board: false,
    state_Program: "RUNNING",
    toasts: [],
    model_TextEditor: modelOf("", [{ source: "put", changes: [{ boxed: { kind: "COMPARED" as const }, kind: "REPLACE", reading: "EDITED", within: [{ source: "broken", changes: [{ boxed: { kind: "COMPARED" as const }, kind: "REPLACE", reading: "EDITED", within: [], range: { from: { line: 1, offset: 0 }, to: { line: 1, offset: 1 } }, multilineText: "\n", marks: [] }] }], range: { from: { line: 0, offset: 0 }, to: { line: 0, offset: 0 } }, multilineText: "\nx", marks: [] }] }]),
    name_Document: "empty.txt",
    proposals: ["put", "broken"].map((source) => ({ source, title: source, state: "OPEN" as const, effect: { kind: "CHANGE" as const }, status: "", rationale: "", requests: [], actions: ACTIONS_REVIEW, attributes: {}, questions: [] })),
    source_Yours: "yours",
    rounds_Landed: [],
    mode: { kind: "MANUAL" },
    tasks: [],
    files: [],
    ranges_Frame: [],
    reshapes_Frame: [],
    module_Language: MODULE_PLAINTEXT,
    module_Reading: MODULE_READING_TEXT,
    notice: { kind: "NONE" }
  })
  const lines_Proposed = viewModel.runs.filter((run) => sectionOf__Run({ viewModel_TextEditor: viewModel, id_Run: run.id }) !== "CURRENT_LINES").flatMap((run) => run.lines.map(textOf__Line))
  expect(lines_Proposed).toEqual(["", "", ""])
})

// the test drive's case drawn: the cap's rewrite of a line, and the base
// delay renamed, a change stated on the cap's text: drawn on the lines as
// proposed inside the cap's ring, ringed as its own, its item in the cap's
// frame saying its places apply only with the cap; on the lines as they are,
// not at all, its text not there yet; with the cap rejected, not drawn
test("a change stated on another proposal's text drawn on the lines as proposed inside that change's ring, as a ring of its own, marked threaded; its proposal listed in that change's frame, its places said to apply only with it; on the lines as they are, nothing of it; with the change it's within rejected, nothing of it drawn", () => {
  const capped = "const delay = Math.min(DELAY_MS * 2 ** (n - 1), MAX_DELAY_MS);"
  const at = capped.indexOf("DELAY_MS")
  const drawnWith = (state_Cap: "OPEN" | "REJECTED") => {
    const viewModel = viewModelOf__Model({
      isListening_Agent: false,
      isShown_Board: false,
      state_Program: "RUNNING",
      toasts: [],
      model_TextEditor: modelOf("function backoff(n) {\n  const delay = DELAY_MS * 2 ** (n - 1);\n}", [{ source: "cap", changes: [{ boxed: { kind: "COMPARED" as const }, kind: "REPLACE", reading: "REWRITTEN", within: [{ source: "rename", changes: [{ boxed: { kind: "COMPARED" as const }, kind: "REPLACE", reading: "EDITED", within: [], range: { from: { line: 0, offset: at }, to: { line: 0, offset: at + 8 } }, multilineText: "BASE_DELAY_MS", marks: [] }] }], range: { from: { line: 1, offset: 2 }, to: { line: 1, offset: 40 } }, multilineText: capped, marks: [] }] }]),
      name_Document: "retry.js",
      proposals: [
        { source: "cap", title: "Cap the delay", state: state_Cap, effect: { kind: "CHANGE" as const }, status: "", rationale: "", requests: [], actions: ACTIONS_REVIEW, attributes: {}, questions: [] },
        { source: "rename", title: "Name the base delay", state: "OPEN", effect: { kind: "CHANGE" as const }, status: "", rationale: "", requests: [], actions: ACTIONS_REVIEW, attributes: {}, questions: [] }
      ],
      source_Yours: "yours",
      rounds_Landed: [],
      mode: { kind: "MANUAL" },
      tasks: [],
      files: [],
      ranges_Frame: [],
      reshapes_Frame: [],
      module_Language: MODULE_PLAINTEXT,
      module_Reading: MODULE_READING_TEXT,
      notice: { kind: "NONE" }
    })
    const stretchesOf = (side: string) => viewModel.runs.filter((run) => run.id.endsWith(side)).flatMap((run) => run.groups.flatMap((group) => group.underlays.flatMap((underlay) => underlay.kind === "STRETCH" && "data-change" in underlay.attributes ? [`${underlay.attributes["data-source"]} ${underlay.from.line}:${underlay.from.offset}-${underlay.to.line}:${underlay.to.offset} ${underlay.attributes["data-change"]}${"data-threaded" in underlay.attributes ? ` threaded in ${underlay.attributes["data-threaded"]}` : ""}`] : [])))
    const lines_Proposed = viewModel.runs.filter((run) => run.id.endsWith("-proposed")).flatMap((run) => run.lines.map((line) => line.segments.map((segment) => segment.text).join("")))
    const items = viewModel.blocks.flatMap((block) => block.kind === "FRAME" ? block.parts.flatMap((part) => part.kind === "PROPOSAL_LIST" ? part.items.map((item) => [item.source, item.places.kind === "COUNT" ? item.places.conditions.map((condition) => `${condition.kind} ${condition.count} ${condition.title}`) : item.places.kind]) : []) : [])
    return { current: stretchesOf("-current"), proposed: stretchesOf("-proposed"), lines_Proposed, items }
  }
  const open = drawnWith("OPEN")
  const rejected = drawnWith("REJECTED")
  expect(open.current).toEqual(["cap 0:2-0:40 replaced"])
  expect(open.proposed).toEqual(["cap 0:2-0:69 replaced", "rename 0:25-0:38 replaced threaded in cap"])
  expect(open.lines_Proposed[0]).toBe("  const delay = Math.min(BASE_DELAY_MS * 2 ** (n - 1), MAX_DELAY_MS);")
  expect(open.items).toEqual([["cap", "NONE"], ["rename", ["THREADED 1 Cap the delay"]]])
  expect(rejected.proposed.filter((stretch) => stretch.startsWith("rename"))).toEqual([])
})

test("a replacement read as rewritten drawn as one box each side, all it takes out and all it puts in, as marking a rewrite's words scatters it into fragments; one read as edited marking only the words that differ inside it, as every one was drawn before the agent said how its changes read", () => {
  const stretchesOf = (reading: "EDITED" | "REWRITTEN", side: string) => {
    const viewModel = viewModelOf__Model({
      isListening_Agent: false,
      isShown_Board: false,
      state_Program: "RUNNING",
      toasts: [],
      model_TextEditor: modelOf("function backoff(n) {\n  const delay = DELAY_MS * 2 ** (n - 1);\n}", [{ source: "cap", changes: [{ boxed: { kind: "COMPARED" as const }, kind: "REPLACE", reading, within: [], range: { from: { line: 1, offset: 2 }, to: { line: 1, offset: 40 } }, multilineText: "const delay = BASE_DELAY_MS * 2 ** (m - 1);", marks: [] }] }]),
      name_Document: "retry.js",
      proposals: [{ source: "cap", title: "Cap", state: "OPEN", effect: { kind: "CHANGE" as const }, status: "", rationale: "", requests: [], actions: ACTIONS_REVIEW, attributes: {}, questions: [] }],
      source_Yours: "yours",
      rounds_Landed: [],
      mode: { kind: "MANUAL" },
      tasks: [],
      files: [],
      ranges_Frame: [],
      reshapes_Frame: [],
      module_Language: MODULE_PLAINTEXT,
      module_Reading: MODULE_READING_TEXT,
      notice: { kind: "NONE" }
    })
    return viewModel.runs.filter((run) => run.id.endsWith(side)).flatMap((run) => run.groups.flatMap((group) => group.underlays.flatMap((underlay) => underlay.kind === "STRETCH" && "data-change" in underlay.attributes ? [`${underlay.from.line}:${underlay.from.offset}-${underlay.to.line}:${underlay.to.offset} ${underlay.attributes["data-change"]}`] : [])))
  }
  expect([stretchesOf("EDITED", "-current"), stretchesOf("EDITED", "-proposed")]).toEqual([["0:16-0:24 replaced", "0:33-0:34 replaced"], ["0:16-0:29 replaced", "0:38-0:39 replaced"]])
  expect([stretchesOf("REWRITTEN", "-current"), stretchesOf("REWRITTEN", "-proposed")]).toEqual([["0:2-0:40 replaced"], ["0:2-0:45 replaced"]])
})

// each side of a model's one proposal as drawn: each ring's text and word,
// and each line's mark in the gutter
function sidesOf(
  model_TextEditor: _Model_TextEditor_
) {
  const viewModel = viewModelOf__Model({
    isListening_Agent: false,
    isShown_Board: false,
    state_Program: "RUNNING",
    toasts: [],
    model_TextEditor,
    name_Document: "README.md",
    proposals: [proposalOf("signal", "Say a call gives retry its signal and onRetry", "")],
    source_Yours: "yours",
    rounds_Landed: [],
    mode: { kind: "MANUAL" },
    tasks: [],
    files: [],
    ranges_Frame: [],
    reshapes_Frame: [],
    module_Language: MODULE_PLAINTEXT,
    module_Reading: MODULE_READING_TEXT,
    notice: { kind: "NONE" }
  })
  const sideOf = (side: string) => viewModel.runs.filter((run) => run.id.endsWith(side)).map((run) => {
    const texts = run.lines.map((line) => line.segments.map((segment) => segment.text).join(""))
    const textOf = (from: { line: number, offset: number }, to: { line: number, offset: number }) => texts.slice(from.line, to.line + 1).map((text, index) => text.slice(index === 0 ? from.offset : 0, from.line + index === to.line ? to.offset : undefined)).join("\n")
    return {
      rings: run.groups.flatMap((group) => group.underlays.flatMap((underlay) => underlay.kind === "STRETCH" && "data-change" in underlay.attributes ? [`${JSON.stringify(textOf(underlay.from, underlay.to))} ${underlay.attributes["data-change"]}`] : [])),
      marks: run.lines.map((line) => line.gutter.marker)
    }
  })
  return {
    current: sideOf("-current"),
    proposed: sideOf("-proposed")
  }
}

test("a call broken onto lines, a comma and two lines put in round what it keeps: the comma and the lines one ring, put in, the spacing round them, an indent and a line break, ringed nowhere, its lines marked changed, where the old space before } had been read as replaced by the comma, both lines and the line break, one ring, replaced, and the old space after { by the indent, another", () => {
  const line = "const user = await retry(() => fetchUser(id), { attempts: 3 });"
  const from = line.indexOf("{") + 1
  const to = line.indexOf("}")
  expect(sidesOf(modelOf(line, [{ source: "signal", changes: [spanOf([0, from], [0, to], "\n  attempts: 3,\n  signal: controller.signal,\n  onRetry: (error, n) => console.warn(`try ${n} failed`, error),\n")] }]))).toEqual({
    current: [{ rings: [], marks: ["changed"] }],
    proposed: [{
      rings: ["\",\\n  signal: controller.signal,\\n  onRetry: (error, n) => console.warn(`try ${n} failed`, error),\" inserted"],
      marks: ["none", "changed", "inserted", "inserted", "none"]
    }]
  })
})

test("spacing ringed where it's all a change is, a line indented and nothing else; beside what else a change does, as lines wrapped in a block, their indents, ringed nowhere, their lines marked changed, where each indent had been ringed, or read into what was put in before it", () => {
  const indented = sidesOf(modelOf("if (x) {\nfoo();\n}", [{ source: "signal", changes: [spanOf([1, 0], [1, 0], "  ")] }]))
  expect(indented.proposed).toEqual([{ rings: ["\"  \" inserted"], marks: ["changed"] }])
  const wrapped = sidesOf(modelOf("foo();\nbar();", [{ source: "signal", changes: [spanOf([0, 0], [1, 6], "if (x) {\n  foo();\n  bar();\n}")] }]))
  expect(wrapped).toEqual({
    current: [{ rings: [], marks: ["none", "none"] }],
    proposed: [{ rings: ["\"if (x) {\" inserted", "\"}\" inserted"], marks: ["inserted", "changed", "changed", "inserted"] }]
  })
})

test("a change stated on another's words, stale against them, as the change it's on was revised over its words: drawn stale where it's drawn, its proposal's change of that index on the file not, and above it in the proposed lines the pair, the words it was written on, it ringed whole on them, and those words now, ringed for what changed, its item saying whose words it was written on, and, accepted, a conflict saying what they changed in its words, not a line of the file's, where a stale entry was matched by its index alone, on the file", () => {
  const text = (multilineText: string) => ({ lines: parseTexts_Line(multilineText), marks: [] })
  const parsed = parseModel_TextEditor({
    multilineText: "const DELAY_MS = 100;\nlet d = DELAY_MS * 2;",
    marks: [],
    proposed: [
      { source: "cap", changes: [{ boxed: { kind: "COMPARED" as const }, kind: "REPLACE", reading: "EDITED", within: [{ source: "rename", changes: [{ boxed: { kind: "COMPARED" as const }, kind: "REPLACE", reading: "EDITED", within: [], range: { from: { line: 0, offset: 9 }, to: { line: 0, offset: 14 } }, multilineText: "BASE_DELAY_MS", marks: [] }] }], range: { from: { line: 1, offset: 8 }, to: { line: 1, offset: 20 } }, multilineText: "Math.min(DELAY * 2, MAX)", marks: [] }] },
      { source: "rename", changes: [{ boxed: { kind: "COMPARED" as const }, kind: "REPLACE", reading: "EDITED", within: [], range: { from: { line: 0, offset: 6 }, to: { line: 0, offset: 14 } }, multilineText: "BASE_DELAY_MS", marks: [] }] }
    ]
  })
  if (parsed.kind === "REFUSED") throw new Error(`refused: ${JSON.stringify(parsed)}`)
  const over: _Over_Change_ = { kind: "RANGE", version: "", text: text("DELAY_MS"), written: { lines: text("Math.min(DELAY_MS * 2, MAX)"), change: { boxed: { kind: "COMPARED" as const }, kind: "REPLACE", reading: "EDITED", within: [], kept: { kind: "COMPARED" as const }, range: { from: { line: 0, offset: 9 }, to: { line: 0, offset: 17 } }, next: text("BASE_DELAY_MS") } } }
  const viewModelOf = (state: "OPEN" | "ACCEPTED") => viewModelOf__Model({
    isListening_Agent: false,
    isShown_Board: false,
    state_Program: "RUNNING",
    toasts: [],
    model_TextEditor: parsed.model_TextEditor,
    name_Document: "backoff.js",
    proposals: [["cap", "Cap the delay"], ["rename", "Name the base delay"]].map(([source, title]) => ({ source: source!, title: title!, state, effect: { kind: "CHANGE" as const }, status: "", rationale: "", requests: [], actions: ACTIONS_REVIEW, attributes: {}, questions: [] })),
    source_Yours: "yours",
    rounds_Landed: [{ source: "rename", changes_Stale: [{ on: { kind: "CHANGE" as const, source: "cap", index: 0, on: { kind: "DOCUMENT" as const } }, index: 0, over }], count_Dropped: 0 }],
    mode: { kind: "MANUAL" },
    tasks: [],
    files: [],
    ranges_Frame: [],
    reshapes_Frame: [],
    module_Language: MODULE_PLAINTEXT,
    module_Reading: MODULE_READING_TEXT,
    notice: { kind: "NONE" }
  })
  const staleOf = (viewModel: _ViewModel_TextEditor_) => viewModel.blocks.flatMap((block) => block.kind === "FRAME" ? block.parts : []).flatMap((part) => part.kind === "PROPOSAL_LIST" ? part.items.flatMap((item) => item.stale === null ? [] : [[item.source, item.stale.kind, item.stale.label]]) : [])
  const staleDrawnOf = (viewModel: _ViewModel_TextEditor_) => viewModel.runs.flatMap((run) => run.groups.flatMap((group) => group.underlays.flatMap((underlay) => "data-stale" in underlay.attributes && underlay.kind === "STRETCH" ? [[run.id.split("-").at(-1), underlay.attributes["data-source"], underlay.from.line, underlay.from.offset, underlay.to.offset]] : [])))
  const open = viewModelOf("OPEN")
  expect([...new Set(staleOf(open).map((stale) => JSON.stringify(stale)))]).toEqual([JSON.stringify(["rename", "STALE", "written on “Cap the delay” as it was"])])
  expect(staleDrawnOf(open)).toEqual([["proposed", "rename", 2, 17, 30], ["proposed", "rename", 0, 17, 25]])
  const proposed = open.runs.find((run) => run.id === "frame-2-proposed")
  expect(proposed?.lines.map((line) => [line.layer, line.segments.map((segment) => segment.text).join("")])).toEqual([["WRITTEN_ON", "let d = Math.min(DELAY_MS * 2, MAX);"], ["MOVED_SINCE", "let d = Math.min(DELAY * 2, MAX);"], ["DOCUMENT", "let d = Math.min(BASE_DELAY_MS * 2, MAX);"]])
  expect(proposed?.groups.flatMap((group) => group.underlays.flatMap((underlay) => "data-since" in underlay.attributes && underlay.kind === "STRETCH" ? [[underlay.from, underlay.to, underlay.attributes["data-change"]]] : []))).toEqual([[{ line: 1, offset: 17 }, { line: 1, offset: 22 }, "replaced"]])
  const accepted = viewModelOf("ACCEPTED")
  expect([...new Set(staleOf(accepted).map((stale) => JSON.stringify(stale)))]).toEqual([JSON.stringify(["rename", "CONFLICT", "“Cap the delay” changed “DELAY_MS” to “DELAY” in its words"])])
  expect(staleDrawnOf(accepted)).toEqual([["proposed", "rename", 2, 17, 30], ["proposed", "rename", 0, 17, 25]])
})

test("a toast the host raises said over the footer in words: a task applied by itself, Applied, its name, and why, everything decided; none raised, none said", () => {
  const parsed = parseModel_TextEditor({ multilineText: "one", marks: [], proposed: [] })
  if (parsed.kind === "REFUSED") throw new Error("refused")
  const footerOf = (toasts: Array<{ kind: "APPLIED", id_Task: string, name: string }>) => viewModelOf__Model({ isListening_Agent: false, isShown_Board: false, state_Program: "RUNNING", toasts, model_TextEditor: parsed.model_TextEditor, name_Document: "retry.js", proposals: [], mode: { kind: "MANUAL" }, tasks: [], files: [], source_Yours: "yours", rounds_Landed: [], ranges_Frame: [], reshapes_Frame: [], module_Language: MODULE_PLAINTEXT, module_Reading: MODULE_READING_TEXT, notice: { kind: "NONE" } }).footer
  expect(footerOf([{ kind: "APPLIED", id_Task: "T-1", name: "Say what retry logs" }]).toasts).toEqual([{ kind: "APPLIED", label: "Applied", name: "Say what retry logs", reason: "everything decided" }])
  expect(footerOf([]).toasts).toEqual([])
})
