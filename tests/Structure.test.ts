import {
  expect,
  test,
  spyOn
} from "bun:test"
import {
  mkdtempSync,
  mkdirSync,
  rmSync
} from "node:fs"
import { tmpdir } from "node:os"
import { join } from "node:path"
import fc from "fast-check"
import {
  readOf__Structure,
  type _Reading_Structure_,
  type _Node_Structure_,
  parseTexts_Line,
  changesOf__Reading,
  type _Range_Text_
} from "../source/core/documents/index.ts"
import {
  problemsOf__Copy,
  structuresOf__Project
} from "../source/program/Structures_Program.ts"
import { MODULE_STRUCTURE as module_JavaScript } from "../structures/javascript.ts"
import { checkedFuzz } from "./fuzzing.ts"
import { structuresReady } from "./structures.ts"

// a change read by its syntax, both sides' trees matched: each unit a
// construct, new, removed, edited, rewritten or moved, its parts the runs
// of its own text taken out, put in, moved out or moved in

const readOf = (
  text_Before: string,
  text_After: string
): Array<string> => summariesOf(readOf__Structure({
  module_Structure: module_JavaScript,
  text_Before,
  text_After
}), text_Before, text_After)

const summariesOf = (
  reading: _Reading_Structure_,
  text_Before: string,
  text_After: string
): Array<string> => reading.units
  .map((unit) => `${unit.kind}${unit.isMoved && unit.kind !== "MOVED" ? " and moved" : ""} ${unit.type}: ${unit.parts
    .map((part) => `${part.role} ${JSON.stringify([...(part.side === "BEFORE" ? text_Before : text_After)].slice(part.from, part.to).join(""))}`)
    .join(", ")}`)
  .toSorted()

const SLEEP_BEFORE = `function sleep(ms, signal) {
  return new Promise((resolve, reject) => {
    const timer = setTimeout(resolve, ms);
    signal?.addEventListener("abort", () => {
      clearTimeout(timer);
      reject(signal.reason);
    }, { once: true });
  });
}
`

const SLEEP_AFTER = `function sleep(ms, signal) {
  return new Promise((resolve, reject) => {
    if (signal?.aborted) return reject(signal.reason);
    const onAbort = () => {
      clearTimeout(timer);
      reject(signal.reason);
    };
    const timer = setTimeout(() => {
      signal?.removeEventListener("abort", onAbort);
      resolve();
    }, ms);
    signal?.addEventListener("abort", onAbort, { once: true });
  });
}
`

test("sleep, from the retry demo, read by its syntax: the guard new; the listener's arrow function moved, whole, out of the call into a new declaration, const onAbort; the timer edited where it is, resolve its callback no longer, a new arrow function round two new statements; the call edited where it is, onAbort where the arrow function was; where a line comparison had paired the guard with the timer, and the call's last line with six", () => {
  expect(readOf(SLEEP_BEFORE, SLEEP_AFTER)).toEqual([
    `EDITED expression_statement: PUT_IN "onAbort"`,
    `EDITED lexical_declaration: TAKEN_OUT "resolve", PUT_IN "() => {", PUT_IN "}"`,
    `MOVED arrow_function: MOVED_OUT "() => {\\n      clearTimeout(timer);\\n      reject(signal.reason);\\n    }", MOVED_IN "() => {\\n      clearTimeout(timer);\\n      reject(signal.reason);\\n    }"`,
    `NEW expression_statement: PUT_IN "resolve();"`,
    `NEW expression_statement: PUT_IN "signal?.removeEventListener(\\"abort\\", onAbort);"`,
    `NEW if_statement: PUT_IN "if (signal?.aborted) return reject(signal.reason);"`,
    `NEW lexical_declaration: PUT_IN "const onAbort =", PUT_IN ";"`
  ])
})

// a file's changes, as an agent's given them to group into proposals, cut by
// its reading: between tokens kept, each run that differs, cut again where
// no unit crosses the cut, a run put in at one point one change

const changesOf = (
  text_Before: string,
  text_After: string
): Array<[string, string]> => {
  const textOf = (text: string) => ({ lines: parseTexts_Line(text), marks: [] })
  const changes = changesOf__Reading({
    text_Before: textOf(text_Before),
    text_After: textOf(text_After),
    reading: readOf__Structure({
      module_Structure: module_JavaScript,
      text_Before,
      text_After
    })
  })
  if (changes.kind === "UNREAD") return []
  const sliceOf = (text: string, range: _Range_Text_) => {
    const lines = text.split("\n")
    const offsetOf = (line: number, offset: number) => lines.slice(0, line).reduce((sum, each) => sum + [...each].length + 1, 0) + offset
    return [...text].slice(offsetOf(range.from.line, range.from.offset), offsetOf(range.to.line, range.to.offset)).join("")
  }
  return changes.changes.map((change) => [
    sliceOf(text_Before, change.range_Before),
    sliceOf(text_After, change.range_After)
  ])
}

test("sleep's changes, as its agent's given them, cut by its reading: the guard and the new declaration put in before the timer, one change, as both go in at one point; resolve made the new callback; the arrow function taken out of the call, a change of its own, so it can be moved; onAbort put in where it was; where the line comparison had given two rewritten runs of lines", () => {
  expect(changesOf(SLEEP_BEFORE, SLEEP_AFTER)).toEqual([
    ["", "if (signal?.aborted) return reject(signal.reason);\n    const onAbort = () => {\n      clearTimeout(timer);\n      reject(signal.reason);\n    };\n    "],
    ["resolve", "() => {\n      signal?.removeEventListener(\"abort\", onAbort);\n      resolve();\n    }"],
    ["() => {\n      clearTimeout(timer);\n      reject(signal.reason);\n    }", ""],
    ["", "onAbort"]
  ])
})

test("a text the same either side reads as no units", () => {
  expect(readOf(SLEEP_BEFORE, SLEEP_BEFORE)).toEqual([])
})

test("a change of spacing alone, a block indented again and a line broken, reads as no units, as what's matched is the syntax's tokens, never the space between them", () => {
  const text_After = SLEEP_BEFORE
    .replaceAll("\n  ", "\n      ")
    .replace("setTimeout(resolve, ms)", "setTimeout(\n  resolve,\n  ms\n)")
  expect(readOf(SLEEP_BEFORE, text_After)).toEqual([])
})

test("a function moved whole, past another, reads as one move, not one taken out and one put in", () => {
  const first = `function first(a) {\n  return a + 1;\n}\n`
  const second = `function second(b) {\n  const c = b * 2;\n  return c - 1;\n}\n`
  expect(readOf(`${first}\n${second}`, `${second}\n${first}`)).toEqual([
    `MOVED function_declaration: MOVED_OUT "function first(a) {\\n  return a + 1;\\n}", MOVED_IN "function first(a) {\\n  return a + 1;\\n}"`
  ])
})

// a text's problems, as the grammar finds them: where it doesn't parse, and
// what's missing, each where it is

const problemsOf = (text: string): Array<string> => module_JavaScript.problemsOf(text)
  .map((problem) => `${problem.label} at ${problem.from}–${problem.to}`)

test("a text that parses has no problems; one with a call never closed has what's missing, where it's missing; one with a stray token has what doesn't parse, where it is", () => {
  expect(problemsOf(SLEEP_BEFORE)).toEqual([])
  expect(problemsOf(SLEEP_AFTER)).toEqual([])
  expect(problemsOf("const a = f(1, 2;\nconst b = 3;\n")).toEqual([
    `missing ")" at 16–16`
  ])
  expect(problemsOf("const a = 1;\nconst b = = 2;\n")).toEqual([
    `doesn't parse: "=" at 21–22`
  ])
})

test("an agent's copy's problems, each changed file's by the module for its kind, its extension's, each by its file and line: none for one that parses, none for a kind with no module, as Markdown here, none for a file removed", async () => {
  const structures = structuresReady
  const textOf = (text: string) => ({ lines: parseTexts_Line(text), marks: [] })
  const fileOf = (path: string, text_Copy: string, kind: "CHANGE" | "REMOVE") => ({
    given: { path, version: "", text_Document: textOf(""), ending: "LF" as const, proposed: [], sources: [], text: textOf(""), isPresent: true, frames: [] },
    effect: { kind },
    text_Copy: textOf(text_Copy)
  })
  expect(problemsOf__Copy({
    files: [
      fileOf("retry.js", "const a = 1;\n\nconst b = f(2;\n", "CHANGE"),
      fileOf("sleep.ts", "const ms: number = 1\n", "CHANGE"),
      fileOf("README.md", "# retry\n\n(unclosed\n", "CHANGE"),
      fileOf("old.js", "", "REMOVE")
    ],
    structures
  })).toEqual([
    { path: "retry.js", line: 3, label: "missing \")\"" }
  ])
})

// a property: a JavaScript text edited at random, by lines, as an agent's
// change is, lines taken out, copied, moved, swapped, statements put in,
// names changed; whatever's matched, what's outside every part reads the
// same either side, spacing aside, so the parts hold every change; and the
// proposed side indented again reads the same, so spacing never changes
// what's matched, where its tree's the same: a grammar recovering from
// broken syntax may recover otherwise once it's spaced otherwise, as
// tree-sitter does, and what's matched can only answer to the trees

const TEXTS_BASE = [
  SLEEP_BEFORE,
  SLEEP_AFTER,
  `class Queue {
  #items = [];
  // the oldest first
  push(item) {
    this.#items.push(item);
    return this;
  }
  shift() {
    return this.#items.shift();
  }
}
const options = { attempts: 3, delay: 100, onRetry: null };
export default new Queue();
`,
  `import { retry } from "./retry.js";
for (const id of ids) {
  if (id < 0) continue;
  try {
    await retry(() => fetchUser(id), { attempts: 3 });
  } catch (error) {
    console.error(error);
  }
}
`
]

const STATEMENTS_NEW = [
  "const extra = compute(1, 2);",
  "if (ready) return;",
  "// a note",
  "console.log(\"done\");",
  "let count = 0;"
]

const NAMES = [
  "timer",
  "signal",
  "item",
  "id",
  "resolve"
]

type _Edit_Structured_ =
  | [kind: "REMOVE", at: number]
  | [kind: "COPY", from: number, to: number]
  | [kind: "MOVE", from: number, to: number]
  | [kind: "SWAP", at: number, other: number]
  | [kind: "PUT", at: number, statement: number]
  | [kind: "RENAME", name: number, name_Other: number]

const editStructured: fc.Arbitrary<_Edit_Structured_> = fc.oneof(
  fc.tuple(fc.constant("REMOVE" as const), fc.nat()),
  fc.tuple(fc.constant("COPY" as const), fc.nat(), fc.nat()),
  fc.tuple(fc.constant("MOVE" as const), fc.nat(), fc.nat()),
  fc.tuple(fc.constant("SWAP" as const), fc.nat(), fc.nat()),
  fc.tuple(fc.constant("PUT" as const), fc.nat(), fc.nat({ max: STATEMENTS_NEW.length - 1 })),
  fc.tuple(fc.constant("RENAME" as const), fc.nat({ max: NAMES.length - 1 }), fc.nat({ max: NAMES.length - 1 }))
)

const editedOf = (
  text: string,
  edits: Array<_Edit_Structured_>
): string => {
  let lines = text.split("\n")
  for (const edit of edits) {
    const at = (index: number) => index % Math.max(1, lines.length)
    if (edit[0] === "REMOVE") lines.splice(at(edit[1]), 1)
    else if (edit[0] === "COPY") lines.splice(at(edit[2]), 0, lines[at(edit[1])] ?? "")
    else if (edit[0] === "MOVE") {
      const [line] = lines.splice(at(edit[1]), 1)
      lines.splice(at(edit[2]), 0, line ?? "")
    }
    else if (edit[0] === "SWAP") {
      const index = at(edit[1])
      const index_Other = at(edit[2])
      const line = lines[index] ?? ""
      lines[index] = lines[index_Other] ?? ""
      lines[index_Other] = line
    }
    else if (edit[0] === "PUT") lines.splice(at(edit[1]), 0, `  ${STATEMENTS_NEW[edit[2]]}`)
    else lines = lines.map((line) => line.replaceAll(NAMES[edit[1]]!, NAMES[edit[2]]!))
  }
  return lines.join("\n")
}

const shapeOf = (node: _Node_Structure_): string => node.children.length === 0
  ? node.type
  : `(${node.type} ${node.children.map(shapeOf).join(" ")})`

const outsideOf = (
  text: string,
  reading: _Reading_Structure_,
  side: "BEFORE" | "AFTER"
): string => {
  const codePoints = [...text]
  for (const part of reading.units.flatMap((unit) => unit.parts)) {
    if (part.side !== side) continue
    for (let index = part.from; index < part.to; index += 1) codePoints[index] = ""
  }
  return codePoints.join("").replace(/\s+/g, "")
}

test("structured: a JavaScript text edited at random by its lines, what's outside every part the same either side, spacing aside; its changes, cut by its reading, in order, none two at one point, rebuilding the copy exactly; and the proposed side indented again reading the same", () => {
  checkedFuzz({
    name: "structured",
    arbitrary: fc.tuple(
      fc.nat({ max: TEXTS_BASE.length - 1 }),
      fc.array(editStructured, { minLength: 1, maxLength: 6 }),
      fc.array(fc.boolean(), { maxLength: 40 })
    ),
    predicate: ([
      index_Base,
      edits,
      indents
    ]) => {
      const text_Before = TEXTS_BASE[index_Base]!
      const text_After = editedOf(text_Before, edits)
      const reading = readOf__Structure({
        module_Structure: module_JavaScript,
        text_Before,
        text_After
      })
      expect(outsideOf(text_After, reading, "AFTER")).toBe(outsideOf(text_Before, reading, "BEFORE"))
      const textOf = (text: string) => ({ lines: parseTexts_Line(text), marks: [] })
      const changes = changesOf__Reading({
        text_Before: textOf(text_Before),
        text_After: textOf(text_After),
        reading
      })
      expect(changes.kind).toBe("READ")
      if (changes.kind === "READ") {
        const offsetOf = (text: string, line: number, offset: number) => text.split("\n").slice(0, line).reduce((sum, each) => sum + [...each].length + 1, 0) + offset
        const spans = changes.changes.map((change) => ({
          from: offsetOf(text_Before, change.range_Before.from.line, change.range_Before.from.offset),
          to: offsetOf(text_Before, change.range_Before.to.line, change.range_Before.to.offset),
          text: [...text_After].slice(offsetOf(text_After, change.range_After.from.line, change.range_After.from.offset), offsetOf(text_After, change.range_After.to.line, change.range_After.to.offset)).join("")
        }))
        spans.slice(1).forEach((span, index) => {
          const span_Before = spans[index]!
          expect(span_Before.to <= span.from && !(span_Before.from === span.from && span_Before.to === span.to)).toBe(true)
        })
        const rebuilt = [...text_Before]
        for (const span of spans.toReversed()) rebuilt.splice(span.from, span.to - span.from, span.text)
        expect(rebuilt.join("")).toBe(text_After)
      }
      const text_Indented = text_After
        .split("\n")
        .map((line, index) => indents[index] === true ? `  ${line}` : line)
        .join("\n")
      if (shapeOf(module_JavaScript.treeOf(text_Indented)) !== shapeOf(module_JavaScript.treeOf(text_After))) return
      const spaceless = (summaries: Array<string>) => summaries.map((summary) => summary.replace(/\\n|\s+/g, ""))
      expect(spaceless(readOf(text_Before, text_Indented))).toEqual(spaceless(readOf(text_Before, text_After)))
    },
    numRuns: 300
  })
})

test("a project's structure modules, given in, never fixed: named in its config, doctor's own by doctor: and its name, the project's own by a path from its folder, each kind of file by its extension, a module's file loaded once for every kind it's named for; with no config, none, every file read by its lines and words; what can't be used said and passed over, the rest used, and a config that isn't one, or isn't JSON, said, none used; where the program had fixed JavaScript's, TypeScript's and JSON's itself", async () => {
  const dir = mkdtempSync(join(tmpdir(), "doctor-structures-"))
  const path_Config = join(dir, ".doctor", "config.json")
  const said: Array<string> = []
  const spy = spyOn(console, "error").mockImplementation((...items: Array<unknown>) => {
    said.push(items.map(String).join(" "))
  })
  try {
    expect(await structuresOf__Project({ path_Config, dir_Project: dir })).toEqual({})
    expect(said).toEqual([])
    mkdirSync(join(dir, ".doctor"))
    mkdirSync(join(dir, "tools"))
    await Bun.write(join(dir, "tools", "words.ts"), "export { MODULE_STRUCTURE }\nconst MODULE_STRUCTURE = { treeOf: (text: string) => ({ type: \"document\", from: 0, to: [...text].length, children: [] }), isUnit: () => false, problemsOf: () => [] }\n")
    await Bun.write(join(dir, "tools", "nothing.ts"), "export { OTHER }\nconst OTHER = 1\n")
    await Bun.write(path_Config, JSON.stringify({ structures: { js: "doctor:javascript", mjs: "doctor:javascript", md: "./tools/words.ts", py: "doctor:python", txt: "./tools/nothing.ts", ".ts": "doctor:typescript", rb: "ruby" } }))
    const structures = await structuresOf__Project({ path_Config, dir_Project: dir })
    expect(Object.keys(structures).sort()).toEqual(["js", "md", "mjs"])
    expect(structures["js"]).toBe(module_JavaScript)
    expect(structures["mjs"]).toBe(module_JavaScript)
    expect(structures["md"]?.treeOf("a b")).toEqual({ type: "document", from: 0, to: 3, children: [] })
    expect(said.length).toBe(1)
    for (const part of [
      "config.structures.py: doctor:python is ",
      "which isn't there",
      "config.structures.txt: ./tools/nothing.ts, ",
      "gives no MODULE_STRUCTURE with treeOf, isUnit and problemsOf",
      "config.structures..ts: its extension's written without its dot",
      "config.structures.rb: ruby isn't one of doctor's own"
    ]) expect(said[0]).toContain(part)
    said.length = 0
    await Bun.write(path_Config, JSON.stringify({ structure: { js: "doctor:javascript" } }))
    expect(await structuresOf__Project({ path_Config, dir_Project: dir })).toEqual({})
    expect(said.length).toBe(1)
    expect(said[0]).toContain("config.structure isn't one of its fields")
    expect(said[0]).toContain("config.structures is missing")
    said.length = 0
    await Bun.write(path_Config, "{ structures")
    expect(await structuresOf__Project({ path_Config, dir_Project: dir })).toEqual({})
    expect(said.length).toBe(1)
    expect(said[0]).toContain("it isn't JSON")
  }
  finally {
    spy.mockRestore()
    rmSync(dir, { recursive: true, force: true })
  }
})
