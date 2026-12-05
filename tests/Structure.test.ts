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
import { MODULE_STRUCTURE as module_Markdown } from "../structures/markdown.ts"
import { checkedFuzz } from "./fuzzing.ts"
import { structuresReady } from "./structures.ts"
import { costOf__Reading } from "./cost.ts"
import { issuesOf } from "./held.ts"
import {
  plantedOf,
  type _Input_Planted_
} from "./planted.ts"
import { drawingOf__Change } from "./drawn.ts"

// a change read by its syntax, both sides' trees matched: each unit a
// construct, new, removed, edited, rewritten or moved, its parts the runs
// of its own text taken out, put in, moved out or moved in

const readOf = (
  text_Before: string,
  text_After: string
): Array<string> => {
  const reading = readOf__Structure({
    module_Structure: module_JavaScript,
    text_Before,
    text_After
  })
  // held to what any reading must hold, besides what the example says
  expect(issuesOf(
    text_Before,
    text_After,
    reading
  )).toEqual([])
  return summariesOf(reading, text_Before, text_After)
}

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

test("sleep, from the retry demo, read by its syntax: the guard new; the listener's arrow function moved, whole, out of the call into a new declaration, const onAbort; the timer edited where it is, resolve its callback no longer, a new arrow function put in its place whole, its statements with it; the call edited where it is, onAbort where the arrow function was; where a line comparison had paired the guard with the timer, and the call's last line with six, and the new arrow function had been its braces in the timer and its statements new of their own", () => {
  expect(readOf(SLEEP_BEFORE, SLEEP_AFTER)).toEqual([
    `EDITED expression_statement: PUT_IN "onAbort"`,
    `EDITED lexical_declaration: TAKEN_OUT "resolve", PUT_IN "() => {\\n      signal?.removeEventListener(\\"abort\\", onAbort);\\n      resolve();\\n    }"`,
    `MOVED arrow_function: MOVED_OUT "() => {\\n      clearTimeout(timer);\\n      reject(signal.reason);\\n    }", MOVED_IN "() => {\\n      clearTimeout(timer);\\n      reject(signal.reason);\\n    }"`,
    `NEW if_statement: PUT_IN "if (signal?.aborted) return reject(signal.reason);"`,
    `NEW lexical_declaration: PUT_IN "const onAbort =", PUT_IN ";"`
  ])
})

const WAIT_BEFORE = `function wait(ms) {
  return new Promise((resolve) => {
    setTimeout(resolve, ms);
  });
}
`

const WAIT_AFTER = `function wait(ms) {
  return new Promise((resolve) => {
    setTimeout(() => {
      console.log("waited");
      resolve();
    }, ms);
  });
}
`

test("a construct put in whole that isn't a unit, a callback for a call's argument, is put in whole in the unit around it, its statements with it, so the argument reads as replaced; where its braces had been the call's and its statements new units of their own, the retry demo's timer showing it", () => {
  expect(readOf(WAIT_BEFORE, WAIT_AFTER)).toEqual([
    `EDITED expression_statement: TAKEN_OUT "resolve", PUT_IN "() => {\\n      console.log(\\"waited\\");\\n      resolve();\\n    }"`
  ])
})

test("a construct taken out whole that isn't a unit, a callback for a call's argument, is taken out whole from the unit around it, its statements with it; where its braces had been the call's and its statements removed units of their own", () => {
  expect(readOf(WAIT_AFTER, WAIT_BEFORE)).toEqual([
    `EDITED expression_statement: TAKEN_OUT "() => {\\n      console.log(\\"waited\\");\\n      resolve();\\n    }", PUT_IN "resolve"`
  ])
})

test("an object put in whole as an argument is put in whole in the call, its pairs with it; where its braces and commas had been the call's and its pairs new units of their own", () => {
  expect(readOf("configure(name);\n", "configure(name, { retries: 3, verbose: true });\n")).toEqual([
    `EDITED expression_statement: PUT_IN ", { retries: 3, verbose: true }"`
  ])
})

test("a construct new around what's kept isn't new whole: a statement put in a block given to an if that had none is a unit of its own, the block's opening brace the if's, its closing one read with the statement beside it, as a mark beside a new unit is", () => {
  expect(readOf("if (ready) startEngine(config, options);\n", "if (ready) {\n  startEngine(config, options);\n  log();\n}\n")).toEqual([
    `EDITED if_statement: PUT_IN "{"`,
    `NEW expression_statement: PUT_IN "log();\\n}"`
  ])
})

// a change's slots, what's drawn: each run of what changed by the gap it
// fills between two children of its deepest stable ancestor, its kind, its
// side, its text, and which are one change, numbered in order of first met
const slotsOf = (
  text_Before: string,
  text_After: string
): Array<string> => {
  const reading = readOf__Structure({
    module_Structure: module_JavaScript,
    text_Before,
    text_After
  })
  const keys = [...new Set(reading.slots.map((slot) => slot.key))]
  return reading.slots.map((slot) => `${slot.kind} ${slot.side} ${JSON.stringify([...(slot.side === "BEFORE" ? text_Before : text_After)].slice(slot.from, slot.to).join(""))} #${keys.indexOf(slot.key)}`)
}

interface _Mirrored_Kind_ {
  [kind: string]: string
}

const mirrored: _Mirrored_Kind_ = {
  REPLACED: "REPLACED",
  INSERTED: "REMOVED",
  REMOVED: "INSERTED"
}

test("a change read by the slot it fills, not by runs of text, by the rules the user set judging doctor's drawings: a slot that held something and holds something replaced whole either side, the timer's argument, resolve, by the callback; the return's value, the sum, by Math.min round it, the sum carried inside, and its mirror; an option put in, with its comma; an argument taken out, with its comma; a rename; an array made a name; an if's body given a block, the statement it held kept inside, log() put in, a statement of its own, the braces their own, together; an edit inside the statement kept, what it was and what it became one replacement; two statements put in one after another one thing, nothing kept between them; the handler moved out, the new declaration put in whole, the handler's slot replaced by onAbort, the move inside it drawn as the slot is; every kind read backwards its mirror; where Math.min( and , maxDelayMs) had been pieces of a replacement with nothing across from them, the braces one with log(), and the new declaration's pieces round what moved", () => {
  const cases: Array<[string, string, Array<string>]> = [
    ["setTimeout(resolve, ms);\n", "setTimeout(() => {\n  done.abort();\n  resolve();\n}, ms);\n", [`REPLACED BEFORE "resolve" #0`, `REPLACED AFTER "() => {\\n  done.abort();\\n  resolve();\\n}" #0`]],
    ["function b() {\n  return delay + Math.random() * (delay / 2);\n}\n", "function b() {\n  return Math.min(delay + Math.random() * (delay / 2), maxDelayMs);\n}\n", [`REPLACED BEFORE "delay + Math.random() * (delay / 2)" #0`, `REPLACED AFTER "Math.min(delay + Math.random() * (delay / 2), maxDelayMs)" #0`]],
    ["function b() {\n  return Math.min(delay + Math.random() * (delay / 2), maxDelayMs);\n}\n", "function b() {\n  return delay + Math.random() * (delay / 2);\n}\n", [`REPLACED BEFORE "Math.min(delay + Math.random() * (delay / 2), maxDelayMs)" #0`, `REPLACED AFTER "delay + Math.random() * (delay / 2)" #0`]],
    ["f({ once: true });\n", "f({ once: true, signal: done.signal });\n", [`INSERTED AFTER ", signal: done.signal" #0`]],
    ["f(a, b);\n", "f(a);\n", [`REMOVED BEFORE ", b" #0`]],
    ["done.abort();\n", "listening.abort();\n", [`REPLACED BEFORE "done" #0`, `REPLACED AFTER "listening" #0`]],
    ["throw new AggregateError([lastError], m);\n", "throw new AggregateError(errors, m);\n", [`REPLACED BEFORE "[lastError]" #0`, `REPLACED AFTER "errors" #0`]],
    ["if (ready) startEngine(config, options);\n", "if (ready) {\n  startEngine(config, options);\n  log();\n}\n", [`INSERTED AFTER "{" #0`, `INSERTED AFTER "log();" #1`, `INSERTED AFTER "}" #0`]],
    ["if (ready) startEngine(config, options);\n", "if (ready) {\n  startEngine(config, opts);\n  log();\n}\n", [`REPLACED BEFORE "options" #0`, `REPLACED AFTER "opts" #0`, `INSERTED AFTER "{" #1`, `INSERTED AFTER "log();" #2`, `INSERTED AFTER "}" #1`]],
    ["function s() {\n  go();\n}\n", "function s() {\n  if (x) return;\n  const y = 1;\n  go();\n}\n", [`INSERTED AFTER "if (x) return;\\n  const y = 1;" #0`]],
    ["s.on(\"abort\", () => {\n  clearTimeout(timer);\n  reject(signal.reason);\n}, { once: true });\n", "const onAbort = () => {\n  clearTimeout(timer);\n  reject(signal.reason);\n};\ns.on(\"abort\", onAbort, { once: true });\n", [`INSERTED AFTER "const onAbort = () => {\\n  clearTimeout(timer);\\n  reject(signal.reason);\\n};" #0`, `REPLACED BEFORE "() => {\\n  clearTimeout(timer);\\n  reject(signal.reason);\\n}" #1`, `REPLACED AFTER "onAbort" #1`]]
  ]
  for (const [before, after, slots] of cases) {
    expect(slotsOf(before, after)).toEqual(slots)
    const kinds = (lines: Array<string>) => lines.map((line) => line.split(" ")[0] ?? "").toSorted()
    expect(kinds(slotsOf(after, before))).toEqual(kinds(slots).map((kind) => mirrored[kind] ?? kind).toSorted())
  }
})

// a file's changes, as an agent's given them to group into proposals, cut by
// its reading: between tokens kept, each run that differs, cut again where
// no unit crosses the cut, a run put in at one point one change

const changesOf = (
  text_Before: string,
  text_After: string
): Array<[string, string]> => {
  const textOf = (text: string) => ({ lines: parseTexts_Line(text), marks: [] })
  const reading = readOf__Structure({
    module_Structure: module_JavaScript,
    text_Before,
    text_After
  })
  // held to what any reading must hold, besides what the example says
  expect(issuesOf(
    text_Before,
    text_After,
    reading
  )).toEqual([])
  const changes = changesOf__Reading({
    text_Before: textOf(text_Before),
    text_After: textOf(text_After),
    reading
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

test("sleep's changes, as its agent's given them, cut by its reading: the guard and the new declaration put in before the timer, one change, as both go in at one point; resolve made the new callback; the arrow function replaced by onAbort where it was, one change, the slot replaced whole, the user's rule, judging doctor's drawings, that a move inside a change is drawn as that change; where the arrow function taken out had been a change of its own and onAbort put in another, each drawn a replacement with nothing across from it; and before that, where the line comparison had given two rewritten runs of lines", () => {
  expect(changesOf(SLEEP_BEFORE, SLEEP_AFTER)).toEqual([
    ["", "if (signal?.aborted) return reject(signal.reason);\n    const onAbort = () => {\n      clearTimeout(timer);\n      reject(signal.reason);\n    };\n    "],
    ["resolve", "() => {\n      signal?.removeEventListener(\"abort\", onAbort);\n      resolve();\n    }"],
    ["() => {\n      clearTimeout(timer);\n      reject(signal.reason);\n    }", "onAbort"]
  ])
})

test("a call wrapped where it stands, a log moved up past it: the log put in at the call's point and the wrap's head one change, as what goes in at one point is, joined with the call round which the wrap's put, the slot's replacement whole; the log's old place its own change; config made started; where the reading had moved the call, and its slot's sides apart had left it three changes", () => {
  expect(changesOf("function start(config) {\n  startEngine(config);\n  log(\"starting\");\n  return config;\n}\n", "function start(config) {\n  log(\"starting\");\n  queueMicrotask(() => startEngine(config));\n  return started;\n}\n")).toEqual([
    [
      "startEngine(config)",
      "log(\"starting\");\n  queueMicrotask(() => startEngine(config))"
    ],
    [
      "log(\"starting\");\n  ",
      ""
    ],
    [
      "config",
      "started"
    ]
  ])
})

test("a slot replaced whole joins the changes it touches only where what's kept between them is in the slot either side: a reading whose slot's sides are apart, one word before and three after, its two changes kept apart, the word kept between them in no slot before; where joining had taken in what's kept outside the slot, in one change no box held", () => {
  const text_Before = "go(a, b, c)\n"
  const text_After = "go(x, b, y)\n"
  const reading: _Reading_Structure_ = {
    units: [
      {
        kind: "EDITED",
        type: "call_expression",
        isMoved: false,
        parts: [
          {
            side: "BEFORE",
            role: "TAKEN_OUT",
            from: 3,
            to: 4
          },
          {
            side: "AFTER",
            role: "PUT_IN",
            from: 3,
            to: 4
          }
        ]
      },
      {
        kind: "EDITED",
        type: "call_expression",
        isMoved: false,
        parts: [
          {
            side: "BEFORE",
            role: "TAKEN_OUT",
            from: 9,
            to: 10
          },
          {
            side: "AFTER",
            role: "PUT_IN",
            from: 9,
            to: 10
          }
        ]
      }
    ],
    slots: [
      {
        side: "BEFORE",
        from: 3,
        to: 4,
        key: "apart",
        kind: "REPLACED"
      },
      {
        side: "AFTER",
        from: 3,
        to: 10,
        key: "apart",
        kind: "REPLACED"
      }
    ]
  }
  const textOf = (text: string) => ({
    lines: parseTexts_Line(text),
    marks: []
  })
  const changes = changesOf__Reading({
    text_Before: textOf(text_Before),
    text_After: textOf(text_After),
    reading
  })
  expect(changes.kind === "READ" ? changes.changes.map((change) => [
    text_Before.slice(change.range_Before.from.offset, change.range_Before.to.offset),
    text_After.slice(change.range_After.from.offset, change.range_After.to.offset)
  ]) : changes.kind).toEqual([
    ["a", "x"],
    ["c", "y"]
  ])
})

test("a function moved past one edited where it is: the one moved is what's moved, the one edited read in place, its edit put in, what's put in after the move put in on its own; where the gaps had been bounded by what came first in reading order, the moved function kept, the one edited read as replaced by what was put in after the move, found piloting the retry demo", () => {
  expect(drawingOf__Change({
    module_Structure: module_JavaScript,
    text_Before: "export function backoff(n) {\n  return n * 2;\n}\n\nfunction isRetryable(status) {\n  return status === 429;\n}\n\nfunction sleep(ms) {\n  return ms;\n}\n",
    text_After: "function isRetryable(status) {\n  return status === 408 || status === 429;\n}\n\nexport function backoff(n) {\n  return n * 2;\n}\n\nconst SPREADS = { full: 1 };\n\nfunction sleep(ms) {\n  return ms;\n}\n"
  })).toEqual({
    before: "⟪M:export function backoff(n) {\n  return n * 2;\n}⟫\n\nfunction isRetryable(status) {\n  return status === 429;\n}\n\nfunction sleep(ms) {\n  return ms;\n}\n",
    after: "function isRetryable(status) {\n  return ⟪I:status === 408 ||⟫ status === 429;\n}\n\n⟪M:export function backoff(n) {\n  return n * 2;\n}⟫\n\n⟪I:const SPREADS = { full: 1 };⟫\n\nfunction sleep(ms) {\n  return ms;\n}\n",
    unread: []
  })
})

test("a function moved with its comment and edited inside it is taken out as one change, the comment with it, and put in as one, so a move can be said of the two and drawn round them whole, the edit inside; where the edit had kept it from counting as moving, its comment taken out a change apart, so no move was offered and its edit wasn't drawn inside the move, found piloting the retry demo: \"what happened to all of our styling where separate changes are embedded inside a move\"", () => {
  expect(changesOf(
    "// half of n, then some\nexport function backoff(n) {\n  return n / 2;\n}\n\nfunction isRetryable(status) {\n  const code = status ?? 0;\n  return code === 429 || code >= 500;\n}\n",
    "function isRetryable(status) {\n  const code = status ?? 0;\n  return code === 429 || code >= 500;\n}\n\n// half of n, then some\nexport function backoff(n) {\n  return n * 2;\n}\n"
  )).toEqual([
    [
      "// half of n, then some\nexport function backoff(n) {\n  return n / 2;\n}\n\n",
      ""
    ],
    [
      "",
      "\n// half of n, then some\nexport function backoff(n) {\n  return n * 2;\n}\n"
    ]
  ])
})

test("no change is the same either side: where the reading takes text out and puts the same back, a call's parameters put one to a line and a term put in after it, the stretch that reads the same either side once its edges are trimmed isn't offered as a change, which would change nothing", () => {
  const text_Before = "function appliedOf__Changes_Copy({\n}: _Api___appliedOf__Changes_Copy_): string {\n  changes.toSorted((change, change_Other) => indexOf__Position({\n    position: change_Other.range.from\n  }) - indexOf__Position({\n  })).reduce(\n    (codePoints, change) => [\n      ...codePoints.slice(\n        indexOf__Position({\n        })\n      ),\n      ...codePoints.slice(indexOf__Position({\n      }))\n    ],\n  ).join(\"\")\n}"
  const text_After = "function appliedOf__Changes_Copy({\n}: _Api___appliedOf__Changes_Copy_): string {\n  changes.toSorted((\n  ) => indexOf__Position({\n    position: change_Other.range.from\n  }) - indexOf__Position({\n  }) - change.unit.after.first).reduce(\n    (codePoints, change) => [\n      ...codePoints.slice(\n        indexOf__Position({\n        })\n      ),\n      ...codePoints.slice(indexOf__Position({\n      }))\n    ],\n  ).join(\"\")\n}"
  expect(issuesOf(
    text_Before,
    text_After,
    readOf__Structure({
      module_Structure: structuresReady["ts"]!,
      text_Before,
      text_After
    })
  )).toEqual([])
})

test("two statements side by side taken out are a change each, cut where one ends and the other begins, so each can go in a proposal of its own; two put in at one point are one change, as both go in there", () => {
  expect(changesOf("const a = 1;\nlog(a);\ndrop();\nconst c = 3;\n", "const a = 1;\nconst c = 3;\n")).toEqual([
    ["log(a);", ""],
    ["\ndrop();\n", ""]
  ])
  expect(changesOf("const a = 1;\nconst c = 3;\n", "const a = 1;\nlog(a);\ndrop();\nconst c = 3;\n")).toEqual([
    ["", "log(a);\ndrop();\n"]
  ])
})

test("no run of changes side by side is the same either side together: a declaration taken out round a pair that stays, a new object put in round it, the object's end taken out with the one and put back with the other at the same point, so the stretch reading the same either side isn't offered as changes, one undoing the other, though neither alone is the same either side", () => {
  const text_Before = "const order = evaluate((rings) => {\n  const list =  {\n    ring_Away: rings[0],\n  }\n})\n"
  const text_After = "const order = evaluate((rings) => {\n  {\n    isInline: rows.length > 1,\n    ring_Away: rings[0],\n  }\n})\n"
  expect(issuesOf(
    text_Before,
    text_After,
    readOf__Structure({
      module_Structure: structuresReady["ts"]!,
      text_Before,
      text_After
    })
  )).toEqual([])
})

test("no run of changes side by side is the same either side together, in Markdown: a quote's last line made a quote of its own, its sentence too short to be a move, read as taken out of the one and put in the other, isn't offered as a line taken out and the same put back at the same point", () => {
  const text_Before = "Retry attempts.\n\n> attempts.\n> It"
  const text_After = "> attempts.\n\nRetry attempts.\n\n\n> It"
  expect(issuesOf(
    text_Before,
    text_After,
    readOf__Structure({
      module_Structure: module_Markdown,
      text_Before,
      text_After
    })
  )).toEqual([])
})

test("no change is the same either side, though a unit takes text out and puts the same back where it stood: a call rewritten round its untouched first argument, the statement after it taken into it, the comma after that argument taken out with the call and put back with it, in no change that reads the same either side, where it had been one, a comma for a comma; held as that, since the cut follows the slots, where the changes it gave had been pinned", () => {
  const text_Before = "const documents = new Documents({\n  model: {\n    a: []\n  },\n  observers: []\n})\ndocuments.handle({\n  kind: \"OPEN\",\n  text\n})\n"
  const text_After = "const opened = after({\n  model: {\n    a: []\n  },\n  command: {\n    kind: \"OPEN\",\n    text\n  }\n})\n"
  const changes = changesOf(
    text_Before,
    text_After
  )
  expect(changes.length).toBeGreaterThan(0)
  expect(changes.filter(([
    before,
    after
  ]) => before === after)).toEqual([])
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

test("what doesn't parse is named by its text, cut at forty characters with an ellipsis, forty whole and forty-one cut, its first character kept", () => {
  expect(problemsOf(`const a = 1;\n@@ ${"a".repeat(37)}\n`)).toEqual([
    `doesn't parse: "@@ ${"a".repeat(37)}" at 13–53`
  ])
  expect(problemsOf(`const a = 1;\n@@ ${"a".repeat(38)}\n`)).toEqual([
    `doesn't parse: "@@ ${"a".repeat(37)}…" at 13–54`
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
  edits: Array<_Edit_Structured_>,
  lines_New: Array<string>,
  names: Array<string>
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
    else if (edit[0] === "PUT") lines.splice(at(edit[1]), 0, lines_New[edit[2] % lines_New.length] ?? "")
    else lines = lines.map((line) => line.replaceAll(names[edit[1] % names.length]!, names[edit[2] % names.length]!))
  }
  return lines.join("\n")
}

const shapeOf = (node: _Node_Structure_): string => node.children.length === 0
  ? node.type
  : `(${node.type} ${node.children.map(shapeOf).join(" ")})`

// a function untouched either side, of words no base text has
const ASIDE = "function asideQx(zetaQx) {\n  return zetaQx + 7\n}\n"

test("structured: a JavaScript text edited at random by its lines, what's outside every part the same either side, spacing aside; its changes, cut by its reading, in order, none two at one point, rebuilding the copy exactly; an untouched function of its own words put first, and last, either side, every other unit read the same; and the proposed side indented again reading the same", () => {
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
      const text_After = editedOf(text_Before, edits, STATEMENTS_NEW.map((statement) => `  ${statement}`), NAMES)
      const reading = readOf__Structure({
        module_Structure: module_JavaScript,
        text_Before,
        text_After
      })
      expectHeld(text_Before, text_After, reading)
      const spaceless = (summaries: Array<string>) => summaries.map((summary) => summary.replace(/\\n|\s+/g, "")).toSorted()
      // unrelated text the same either side changes nothing: where a
      // construct sits, and how long the file is, never sway what's said
      // of the rest; where both sides parse, as doctor reads a file by its
      // syntax only then, a broken one's tree the parser's recovery
      const summaries = spaceless(readOf(text_Before, text_After))
      const isParsed = module_JavaScript.problemsOf(text_Before).length === 0 && module_JavaScript.problemsOf(text_After).length === 0
      if (isParsed) {
        expect(spaceless(readOf(`${ASIDE}${text_Before}`, `${ASIDE}${text_After}`))).toEqual(summaries)
        expect(spaceless(readOf(`${text_Before}\n${ASIDE}`, `${text_After}\n${ASIDE}`))).toEqual(summaries)
      }
      const text_Indented = text_After
        .split("\n")
        .map((line, index) => indents[index] === true ? `  ${line}` : line)
        .join("\n")
      if (shapeOf(module_JavaScript.treeOf(text_Indented)) !== shapeOf(module_JavaScript.treeOf(text_After))) return
      expect(spaceless(readOf(text_Before, text_Indented))).toEqual(summaries)
    },
    numRuns: 300
  })
})

// what any reading must hold, whatever the kind of file, as tests/held.ts
// says it, none of it found wanting
const expectHeld = (
  text_Before: string,
  text_After: string,
  reading: _Reading_Structure_
) => expect(issuesOf(text_Before, text_After, reading)).toEqual([])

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
    await Bun.write(join(dir, "tools", "words.ts"), "export { MODULE_STRUCTURE }\nconst MODULE_STRUCTURE = { treeOf: (text: string) => ({ type: \"document\", from: 0, to: [...text].length, children: [] }), isUnit: () => false, isNamed: () => false, isTransparent: () => false, problemsOf: () => [] }\n")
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
      "gives no MODULE_STRUCTURE with treeOf, isUnit, isNamed, isTransparent and problemsOf",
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

test("names put in the middle of a list read as one edit of what holds it, its commas in order with its names, none moved; where each comma after them had been paired with the one before it, out of order, and read as moved, found measuring this repository's own history, a name put in an index's export list moving every comma after it", () => {
  expect(readOf("import {\n  alpha,\n  beta,\n  gamma,\n  delta\n} from \"./m.js\"\n", "import {\n  alpha,\n  omega,\n  epsilon,\n  beta,\n  gamma,\n  delta\n} from \"./m.js\"\n")).toEqual([
    `EDITED import_statement: PUT_IN "omega,\\n  epsilon,"`
  ])
})

test("copies of a statement paired in order, under the block that holds them: a statement put in after three copies of another, only it new, nothing moved; where copies had been paired by how near they sat, nearest first, so the second took the first's and one read as moved, found measuring this repository's history, its tests' runs of near-identical lines", () => {
  expect(readOf("test(\"a\", () => {\n  checkAll(values)\n  expect(value).toBe(1)\n  checkAll(values)\n  checkAll(values)\n})\n", "test(\"a\", () => {\n  checkAll(values)\n  expect(value).toBe(1)\n  checkAll(values)\n  checkAll(values)\n  unique0(0)\n})\n").map((summary) => summary.split(":")[0])).toEqual([
    "NEW expression_statement"
  ])
})

test("a move too short to be one read as an edit of what holds it: words swapped in a sentence, the sentence edited, each taken out where it was and put in where it is; a function moved and edited still a move; where each word, a comma, a bracket, had been a move of its own, found measuring this repository's history, thousands of them", () => {
  expect(readOf__Markdown("It waits a while and then it retries the call.\n", "It retries a while and then it waits the call.\n")).toEqual([
    `EDITED sentence: TAKEN_OUT "waits", TAKEN_OUT "retries", PUT_IN "retries", PUT_IN "waits"`
  ])
  expect(readOf("function a() {\n  return compute(1, 2, 3);\n}\n\nfunction b() {\n  return 2;\n}\n\nfunction c() {\n  return 3;\n}\n", "function b() {\n  return 2;\n}\n\nfunction c() {\n  return 3;\n}\n\nfunction a() {\n  return compute(1, 2, 4);\n}\n").map((summary) => summary.split(":")[0])).toEqual([
    "EDITED and moved function_declaration"
  ])
})

test("statements moved out of one callback into another read as moved, whatever they outweigh: what stays in its parent kept before what's moved to another, the other callback's own statement and its call round them untouched; where the longer had been kept, and the call and its statement read as rewritten and moved round them", () => {
  expect(readOf("run(() => {\n  setup(config);\n  check(config, values);\n  report(values);\n});\n\nfinish(() => {\n  close(handle);\n});\n", "run(() => {\n  setup(config);\n});\n\nfinish(() => {\n  close(handle);\n  check(config, values);\n  report(values);\n});\n")).toEqual([
    `MOVED expression_statement: MOVED_OUT "check(config, values);", MOVED_IN "check(config, values);"`,
    `MOVED expression_statement: MOVED_OUT "report(values);", MOVED_IN "report(values);"`
  ])
})

test("a call chain taken out of a function into a new one read as moved there, whole: the function paired with the one of its name, its body its own, its declaration edited where the new call's put in, the new function new; where the function had been paired with the new one, as it held most of the same, and itself read as new, its own return read as moved, the chain in pieces", () => {
  expect(readOf("function measure(context) {\n  const origin = context.origin.measuredFrom(context.container)\n  const rows = context.lines.slice(1, 4).flatMap((line) => line.split(\" \"))\n  return {\n    layer: \"MARKS\",\n    rows\n  }\n}\n", "function measure(context) {\n  const origin = context.origin.measuredFrom(context.container)\n  const rows = rowsOf(context)\n  return {\n    layer: \"MARKS\",\n    rows\n  }\n}\n\nfunction rowsOf(context) {\n  return context.lines.slice(1, 4).flatMap((line) => line.split(\" \"))\n}\n")).toEqual([
    `EDITED lexical_declaration: PUT_IN "rowsOf(context)"`,
    `MOVED call_expression: MOVED_OUT "context.lines.slice(1, 4).flatMap((line) => line.split(\\" \\"))", MOVED_IN "context.lines.slice(1, 4).flatMap((line) => line.split(\\" \\"))"`,
    `NEW function_declaration: PUT_IN "function rowsOf(context) {\\n  return", PUT_IN "}"`
  ])
})

// ideas planted in a file, tests/planted.ts, read as what was planted: what
// the planted property found, each a case of its own

const readPlanted = (
  input: _Input_Planted_
): Array<string> => {
  const planted = plantedOf({
    input,
    isApart: false
  })
  return readOf(
    planted.text_Before,
    planted.text_After
  )
}

test("a container kept in its place, not where what it held went: a statement wrapped in an if, the if put in round it, the function untouched; a function's one statement taken into a new one, moved there, the function's body its own; two functions' statements swapped, each moved, the bodies their own; three moved round, every body its own; where each body had been matched where what it held went, the same but for its spacing, its function's braces read as taken out and put in, the statements as kept", () => {
  expect(readPlanted({ blocks: [{ kind: "FUNCTION", count: 1 }, { kind: "FUNCTION", count: 1 }], ideas: [["WRAP", 0, 0, 0]] })).toEqual([
    `NEW if_statement: PUT_IN "if (ready0) {", PUT_IN "}"`
  ])
  expect(readPlanted({ blocks: [{ kind: "FUNCTION", count: 1 }, { kind: "FUNCTION", count: 1 }], ideas: [["EXTRACT", 0, 0, 0]] })).toEqual([
    `MOVED lexical_declaration: MOVED_OUT "const total1 = compute1(options, 21);", MOVED_IN "const total1 = compute1(options, 21);"`,
    `NEW expression_statement: PUT_IN "helper0(value, options);"`,
    `NEW function_declaration: PUT_IN "function helper0(value, options) {", PUT_IN "}"`
  ])
  expect(readPlanted({ blocks: [{ kind: "FUNCTION", count: 1 }, { kind: "FUNCTION", count: 1 }], ideas: [["MOVE", 378741699, 0, 0], ["MOVE", 0, 1067756841, 0]] })).toEqual([
    `MOVED expression_statement: MOVED_OUT "options.items2.push(value * 32);", MOVED_IN "options.items2.push(value * 32);"`,
    `MOVED lexical_declaration: MOVED_OUT "const total1 = compute1(options, 21);", MOVED_IN "const total1 = compute1(options, 21);"`
  ])
  expect(readPlanted({ blocks: [{ kind: "FUNCTION", count: 1 }, { kind: "FUNCTION", count: 1 }, { kind: "FUNCTION", count: 1 }], ideas: [["MOVE", 380197061, 0, 0], ["MOVE", 726321910, 0, 140332843]] })).toEqual([
    `MOVED expression_statement: MOVED_OUT "options.items2.push(value * 32);", MOVED_IN "options.items2.push(value * 32);"`,
    `MOVED expression_statement: MOVED_OUT "record3(value, 13);", MOVED_IN "record3(value, 13);"`
  ])
})

test("a callback most of whose body went into a new function is still itself where it is, what went moved, the call put in its place, its own braces round what stayed; so too its whole body gone", () => {
  expect(readIn(
    "js",
    "items.forEach((item) => {\n  const total = compute(item, 21)\n  record(item, total)\n  log(item)\n})\n",
    "items.forEach((item) => {\n  handle(item)\n  log(item)\n})\n\nfunction handle(item) {\n  const total = compute(item, 21)\n  record(item, total)\n}\n"
  )).toEqual([
    `MOVED lexical_declaration: MOVED_OUT "const total = compute(item, 21)", MOVED_IN "const total = compute(item, 21)"`,
    `MOVED expression_statement: MOVED_OUT "record(item, total)", MOVED_IN "record(item, total)"`,
    `NEW expression_statement: PUT_IN "handle(item)"`,
    `NEW function_declaration: PUT_IN "function handle(item) {", PUT_IN "}"`
  ])
  expect(readIn(
    "js",
    "items.forEach((item) => {\n  const total = compute(item, 21)\n  record(item, total)\n})\n",
    "items.forEach((item) => {\n  handle(item)\n})\n\nfunction handle(item) {\n  const total = compute(item, 21)\n  record(item, total)\n}\n"
  )).toEqual([
    `MOVED lexical_declaration: MOVED_OUT "const total = compute(item, 21)", MOVED_IN "const total = compute(item, 21)"`,
    `MOVED expression_statement: MOVED_OUT "record(item, total)", MOVED_IN "record(item, total)"`,
    `NEW expression_statement: PUT_IN "handle(item)"`,
    `NEW function_declaration: PUT_IN "function handle(item) {", PUT_IN "}"`
  ])
})

test("a construct only added to is an edit of it, what's added put in, never what it held taken out and put back: a condition put after an if's, only it put in; an expression wrapped in a call, only the call put in round it; where a container matched elsewhere had been taken back to whichever of its parent's counterpart's children of its type held most of what it had, by weight, the if read as rewritten, its terms taken out and put in again, and the expression's words taken out and put back", () => {
  expect(readIn(
    "ts",
    "function automatic(task, state) {\n  if (task === undefined || task.kind !== \"OPEN\") return\n  start(task)\n}\n",
    "function automatic(task, state) {\n  if (task === undefined || task.kind !== \"OPEN\" || state.problems.some((problems) => problems.id === task.id)) return\n  start(task)\n}\n"
  )).toEqual([
    `EDITED if_statement: PUT_IN "|| state.problems.some((problems) => problems.id === task.id)"`
  ])
  expect(readIn(
    "ts",
    "const threads = sources.flatMap(([source, changes]) => {\n  return changes.map((change) => ({ source, change }))\n})\n",
    "const threads = threadedOf({\n  proposed: sources.flatMap(([source, changes]) => {\n    return changes.map((change) => ({ source, change }))\n  }),\n  thread\n})\n"
  )).toEqual([
    `EDITED lexical_declaration: PUT_IN "threadedOf({", PUT_IN ",\\n  thread\\n})"`,
    `NEW pair: PUT_IN "proposed:"`
  ])
})

// a tangled reading pinned by what it costs, tests/cost.ts: where neither
// of two readings is plainly right, the one that explains the change the
// more cheaply is the better, so each test holds a real change, shrunk,
// to cost no more than it does now; it fails only if the reading gets
// dearer, never when it gets better. Each mechanism's own, found when
// scoring the mutation campaign's survivors, its mutant reading it dearer

const costIn = (
  extension: string,
  text_Before: string,
  text_After: string
): number => costOf__Reading({
  reading: readOf__Structure({
    module_Structure: structuresReady[extension]!,
    text_Before,
    text_After
  }),
  text_Before,
  text_After
}).cost

test("the bottom-up pass pairs a construct with the one it shares most with, by its children matched in it: an expression wrapped in a conditional, the call it was the else branch, its reading no dearer than it is, 107, though tangled, as its empty object matches the new call's; where a node's descendants had been counted from the wrong end, the reading dearer", () => {
  expect(costIn(
    "ts",
    "function nodeOf__Tree({\n}: _Api___nodeOf__Tree_): _Node_Structure_ {\n  {\n    node.children.flatMap((child) => child === null\n      ? []\n      : [\n        nodeOf__Tree({\n        })\n      ])\n  }\n}",
    "function nodeOf__Tree({\n}: _Api___nodeOf__Tree_): _Node_Structure_ {\n  {\n    node.childCount === 0 && isProse(node.type)\n      ? wordsOf__Span({\n      })\n      : node.children.flatMap((child) => child === null\n        ? []\n        : [\n          nodeOf__Tree({\n                       text,\n          })\n        ])\n  }\n}"
  )).toBeLessThanOrEqual(107)
})

test("the bottom-up pass weighs a pair by what's matched in it against all either side holds: an expression wrapped in a conditional and its call given more arguments, its reading no dearer than it is, 93; where what's matched away had been added to the count, not taken from it, the reading dearer", () => {
  expect(costIn(
    "ts",
    "function nodeOf__Tree({\n}: _Api___nodeOf__Tree_): _Node_Structure_ {\n  {\n    node.children.flatMap((child) => child === null\n      ? []\n      : [\n        nodeOf__Tree({\n          node: child,\n        })\n      ])\n  }\n}",
    "function nodeOf__Tree({\n}: _Api___nodeOf__Tree_): _Node_Structure_ {\n  {\n    node.childCount === 0 && isProse(node.type)\n      ? wordsOf__Span({\n      })\n      : node.children.flatMap((child) => child === null\n        ? []\n        : [\n          nodeOf__Tree({\n            node: child,\n            text,\n            indices_CodePoint,\n            isProse\n          })\n        ])\n  }\n}"
  )).toBeLessThanOrEqual(93)
})

test("the top-down pass pairs what's the same down to the least height, two: an expression wrapped in a conditional, its call's one argument renamed, its reading no dearer than it is, 108, though tangled; where only what's taller had been paired top-down, the reading dearer", () => {
  expect(costIn(
    "ts",
    "function nodeOf__Tree({\n}: _Api___nodeOf__Tree_): _Node_Structure_ {\n  {\n    node.children.flatMap((child) => child === null\n      ? []\n      : [\n        nodeOf__Tree({\n        })\n      ])\n  }\n}",
    "function nodeOf__Tree({\n}: _Api___nodeOf__Tree_): _Node_Structure_ {\n  {\n    node.childCount === 0 && isProse(node.type)\n      ? wordsOf__Span({\n      })\n      : node.children.flatMap((child) => child === null\n        ? []\n        : [\n          nodeOf__Tree({\n            child,\n          })\n        ])\n  }\n}"
  )).toBeLessThanOrEqual(108)
})

test("recovery weighs what's unmatched by its words, a word found once either side weighing more: an import's list given a name and a type, its reading no dearer than it is, 27, a name and a keyword put in; where nothing had been weighed, the list's names read as taken out and put in again", () => {
  expect(costIn(
    "ts",
    "import {\n  _Box_Reading_\n} from \"s1\"\nimport {\n} from \"s2\"",
    "import {\n  _Module_Reading_,\n  type _Box_Reading_,\n} from \"s1\"\nimport {\n} from \"s2\""
  )).toBeLessThanOrEqual(27)
})

test("a construct wrapped where it is, with an exact copy put in elsewhere, is edited in place, its wrapping put in, the copy new, as a move is something that left its place and its place, the pair under its key, still holds it, only wrapped; where the original had been paired with its exact copy, it was read as moved there, the wrapped one new", () => {
  const item = "[{ kind: \"REPLACE\", next: \"200\" }]"
  expect(readIn(
    "js",
    `hand({ changes: ${item} })\n`,
    `hand({ changes: onFile(${item}) })\nconst typed = { changes: ${item} }\n`
  )).toEqual([
    `EDITED pair: PUT_IN "onFile(", PUT_IN ")"`,
    `NEW lexical_declaration: PUT_IN "const typed = { changes: [{ kind: \\"REPLACE\\", next: \\"200\\" }] }"`
  ])
  expect(readIn(
    "js",
    `hand({ changes: ${item}, id: 1 })\n`,
    `hand({ id: 1 })\nconst typed = { changes: ${item} }\n`
  ).filter((line) => line.startsWith("MOVED "))).toEqual([
    `MOVED pair: MOVED_OUT "changes: [{ kind: \\"REPLACE\\", next: \\"200\\" }]", MOVED_IN "changes: [{ kind: \\"REPLACE\\", next: \\"200\\" }]"`
  ])
})

test("a construct known by its own words and its parts, not what it holds: two callbacks, a statement moved from one into the other, only it moved, each callback its own by its label; a statement taken into a new function and edited, moved and edited there, not the call put in its place; a statement moved, its number and a name in it changed, still moved; a function's parameters renamed and its statement replaced, its parameters and body its own; a callback's statement moved into another's in place of one removed, each callback's function and parameters its own; where callbacks had been paired crosswise, statements read as taken out and put in, and parameters as moved", () => {
  expect(readPlanted({ blocks: [{ kind: "CALLBACK", count: 1 }, { kind: "CALLBACK", count: 1 }], ideas: [["MOVE", 1236325663, 0, 0]] })).toEqual([
    `MOVED expression_statement: MOVED_OUT "options.items2.push(value * 32);", MOVED_IN "options.items2.push(value * 32);"`
  ])
  expect(readPlanted({ blocks: [{ kind: "FUNCTION", count: 1 }, { kind: "FUNCTION", count: 1 }], ideas: [["EXTRACT", 246670697, 0, 0], ["NUMBER", 1548538661, 0, 0]] })).toEqual([
    `EDITED and moved expression_statement: MOVED_OUT "options.items2.push(value *", TAKEN_OUT "32", MOVED_OUT ");", MOVED_IN "options.items2.push(value *", PUT_IN "132", MOVED_IN ");"`,
    `NEW expression_statement: PUT_IN "helper0(value, options);"`,
    `NEW function_declaration: PUT_IN "function helper0(value, options) {", PUT_IN "}"`
  ])
  expect(readPlanted({ blocks: [{ kind: "FUNCTION", count: 2 }, { kind: "FUNCTION", count: 5 }, { kind: "FUNCTION", count: 2 }, { kind: "FUNCTION", count: 1 }], ideas: [["NUMBER", 196658418, 1227978533, 0], ["MOVE", 926612642, 1467273533, 0], ["RENAME", 0, 0, 0]] }).filter((summary) => summary.includes("record9"))).toEqual([
    `EDITED and moved expression_statement: MOVED_OUT "record9(", TAKEN_OUT "value", MOVED_OUT ",", TAKEN_OUT "19", MOVED_OUT ");", MOVED_IN "record9(", PUT_IN "input", MOVED_IN ",", PUT_IN "119", MOVED_IN ");"`
  ])
  expect(readPlanted({ blocks: [{ kind: "FUNCTION", count: 1 }, { kind: "FUNCTION", count: 1 }], ideas: [["RENAME", 0, 0, 0], ["ADD", 0, 0, 0], ["RENAME", 0, 705420667, 0], ["REMOVE", 0, 1960658277, 0]] })).toEqual([
    `EDITED expression_statement: TAKEN_OUT "options", TAKEN_OUT "value", PUT_IN "settings", PUT_IN "input"`,
    `EDITED function_declaration: TAKEN_OUT "value", TAKEN_OUT "options", PUT_IN "input", PUT_IN "settings"`,
    `EDITED function_declaration: TAKEN_OUT "value", TAKEN_OUT "options", PUT_IN "input", PUT_IN "settings"`,
    `NEW expression_statement: PUT_IN "added1(input, 201);"`,
    `REMOVED lexical_declaration: TAKEN_OUT "const total1 = compute1(options, 21);"`
  ])
  expect(readPlanted({ blocks: [{ kind: "CALLBACK", count: 1 }, { kind: "FUNCTION", count: 1 }, { kind: "CALLBACK", count: 1 }], ideas: [["MOVE", 0, 605706565, 167299755], ["REMOVE", 860211923, 21338925, 0], ["ADD", 0, 0, 0]] })).toEqual([
    `MOVED lexical_declaration: MOVED_OUT "const total1 = compute1(options, 21);", MOVED_IN "const total1 = compute1(options, 21);"`,
    `NEW expression_statement: PUT_IN "added2(value, 202);"`,
    `REMOVED expression_statement: TAKEN_OUT "record3(value, 13);"`
  ])
})

test("statements moved together out of a callback into a new function, the call put in their place: the statements and the call one change, the slot they filled replaced whole, by the user's rule, judging doctor's drawings, that a move inside a change is drawn as that change, as the handler moved out to a name is; the new function its own; where the statements taken out had been one change, so one move was said of them, and the call another, and before that, each statement a change of its own, into the one change the function's put in by, two moves offered that couldn't both be said, found by planted-grouped", () => {
  const planted = plantedOf({
    input: { blocks: [{ kind: "CALLBACK", count: 2 }, { kind: "FUNCTION", count: 1 }, { kind: "FUNCTION", count: 1 }, { kind: "FUNCTION", count: 1 }], ideas: [["EXTRACT", 0, 0, 166357341]] },
    isApart: true
  })
  const textOf = (text: string) => ({ lines: parseTexts_Line(text), marks: [] })
  const changes = changesOf__Reading({
    text_Before: textOf(planted.text_Before),
    text_After: textOf(planted.text_After),
    reading: readOf__Structure({ module_Structure: module_JavaScript, text_Before: planted.text_Before, text_After: planted.text_After })
  })
  const offsetOf = (text: string, line: number, offset: number) => text.split("\n").slice(0, line).reduce((sum, each) => sum + [...each].length + 1, 0) + offset
  const textIn = (text: string, range: _Range_Text_) => [...text].slice(offsetOf(text, range.from.line, range.from.offset), offsetOf(text, range.to.line, range.to.offset)).join("")
  expect(changes.kind === "READ" ? changes.changes.map((change) => [textIn(planted.text_Before, change.range_Before), textIn(planted.text_After, change.range_After)]) : changes.kind).toEqual([
    ["const total1 = compute1(options, 21);\n  options.items2.push(value * 32);", "helper0(value, options);"],
    ["", "function helper0(value, options) {\n  const total1 = compute1(options, 21);\n  options.items2.push(value * 32);\n}\n\n"]
  ])
})

test("a whole line taken out is before the line after it in what's proposed, no line of its own there, and a whole line put in before the line after it in what was, as a change read by lines says them; a statement replaced by another in its slot one change, on its line either side; where the side with nothing had been given the next line, unchanged, said to be the change's, found by planted-threaded", () => {
  const textOf = (text: string) => ({ lines: parseTexts_Line(text), marks: [] })
  const linesOf = (text_Before: string, text_After: string) => {
    const changes = changesOf__Reading({
      text_Before: textOf(text_Before),
      text_After: textOf(text_After),
      reading: readOf__Structure({ module_Structure: module_JavaScript, text_Before, text_After })
    })
    return changes.kind === "READ" ? changes.changes.map((change) => [change.unit.before, change.unit.after]) : changes.kind
  }
  expect(linesOf("const a = 1;\nconst b = compute(a, 2);\nconst c = 3;\n", "const a = 1;\nconst c = 3;\n")).toEqual([
    [{ first: 1, last: 1 }, { first: 1, last: 0 }]
  ])
  expect(linesOf("const a = 1;\nconst c = 3;\n", "const a = 1;\nconst b = compute(a, 2);\nconst c = 3;\n")).toEqual([
    [{ first: 1, last: 0 }, { first: 1, last: 1 }]
  ])
})

test("a change within a line is on that line either side, though one side has nothing: a word put in mid-line, or taken out, its line either side; a line's statement rewritten, its line either side, each of its changes; only a side with nothing at a line's start, across from whole lines, has no line of its own", () => {
  const textOf = (text: string) => ({ lines: parseTexts_Line(text), marks: [] })
  const linesOf = (text_Before: string, text_After: string) => {
    const changes = changesOf__Reading({
      text_Before: textOf(text_Before),
      text_After: textOf(text_After),
      reading: readOf__Structure({ module_Structure: module_JavaScript, text_Before, text_After })
    })
    return changes.kind === "READ" ? changes.changes.map((change) => [change.unit.before, change.unit.after]) : changes.kind
  }
  const line = { first: 1, last: 1 }
  expect(linesOf("const a = 1;\nconst b = compute(a, 2);\nconst c = 3;\n", "const a = 1;\nconst b = compute(a, 2, true);\nconst c = 3;\n")).toEqual([[line, line]])
  expect(linesOf("const a = 1;\nconst b = compute(a, 2, true);\nconst c = 3;\n", "const a = 1;\nconst b = compute(a, 2);\nconst c = 3;\n")).toEqual([[line, line]])
  expect(linesOf("const a = 1;\nconst b = compute(a, 2);\nconst c = 3;\n", "const a = 1;\nlog(a);\nconst c = 3;\n")).toEqual([
    [line, line]
  ])
  expect(linesOf("const a = 1;\n", "const a = 1;\nconst b = 2;\n")).toEqual([
    [{ first: 1, last: 0 }, line]
  ])
})

test("an item put in at a list's end, the file's, is one change, nothing taken out, its lines put in after the last: what's the same either side at the region's end, its last line's break, trimmed by its last character, where the character past the end had been looked at, and the last line's break was taken out, a change of its own", () => {
  const textOf = (text: string) => ({ lines: parseTexts_Line(text), marks: [] })
  const linesOf = (text_Before: string, text_After: string) => {
    const changes = changesOf__Reading({
      text_Before: textOf(text_Before),
      text_After: textOf(text_After),
      reading: readOf__Structure({ module_Structure: module_Markdown, text_Before, text_After })
    })
    return changes.kind === "READ" ? changes.changes.map((change) => [change.unit.before, change.unit.after]) : changes.kind
  }
  expect(linesOf("- one, a\n  thing.\n- two, its\n  end.\n", "- one, a\n  thing.\n- two, its\n  end.\n- three, a\n  new one.\n")).toEqual([
    [{ first: 4, last: 3 }, { first: 4, last: 5 }]
  ])
  expect(linesOf("- **one:** the first\n  of them.\n", "- **one:** the first\n  of them.\n- **two:** the second,\n  put in.\n")).toEqual([
    [{ first: 2, last: 1 }, { first: 2, last: 3 }]
  ])
})

test("Markdown's blocks aren't paired by their first word, as a declaration is by its name: a sentence split, its first word starting the new one, read as the same sentence kept where its words are, its reading no dearer than it is, 33; where its blocks had been named, paired with the new one by the word, its own words taken out and put back as another", () => {
  const text_Before = "checks:** tree it pass,"
  const text_After = "checks,** the\n  tree it pass;"
  expect(costOf__Reading({
    reading: readOf__Structure({
      module_Structure: module_Markdown,
      text_Before,
      text_After
    }),
    text_Before,
    text_After
  }).cost).toBeLessThanOrEqual(33)
})

test("a sentence run on past its line's end, in Markdown, cut where its words change: its full stop made a comma and its words on its line, then the rest put in at its line's end, onto the next, each change on the lines its text is on", () => {
  const textOf = (text: string) => ({ lines: parseTexts_Line(text), marks: [] })
  const text_Before = "- **The layers**: models in\n  `a.ts`, JSON in `b.ts`.\n- **The world**, next.\n"
  const text_After = "- **The layers**: models in\n  `a.ts`, JSON in `b.ts`, an agent's\n  readings in `c.ts`.\n- **The world**, next.\n"
  const changes = changesOf__Reading({
    text_Before: textOf(text_Before),
    text_After: textOf(text_After),
    reading: readOf__Structure({ module_Structure: module_Markdown, text_Before, text_After })
  })
  const offsetOf = (text: string, line: number, offset: number) => text.split("\n").slice(0, line).reduce((sum, each) => sum + [...each].length + 1, 0) + offset
  const textIn = (text: string, range: _Range_Text_) => [...text].slice(offsetOf(text, range.from.line, range.from.offset), offsetOf(text, range.to.line, range.to.offset)).join("")
  expect(changes.kind === "READ" ? changes.changes.map((change) => [textIn(text_Before, change.range_Before), textIn(text_After, change.range_After), change.unit.before, change.unit.after]) : changes.kind).toEqual([
    [".", ", an agent's", { first: 1, last: 1 }, { first: 1, last: 1 }],
    ["", "\n  readings in `c.ts`.", { first: 1, last: 1 }, { first: 1, last: 2 }]
  ])
})

// TypeScript's, TSX's and JSON's structures, doctor:typescript, doctor:tsx
// and doctor:json, each read as JavaScript's is

const readIn = (
  extension: string,
  text_Before: string,
  text_After: string
): Array<string> => {
  const module_Structure = structuresReady[extension]
  if (module_Structure === undefined) throw new Error(`no module for .${extension}`)
  expect([module_Structure.problemsOf(text_Before), module_Structure.problemsOf(text_After)]).toEqual([[], []])
  const reading = readOf__Structure({
    module_Structure,
    text_Before,
    text_After
  })
  // every example's reading held to what any reading must hold, as the
  // properties' and the history's are, besides what the example says
  expect(issuesOf(
    text_Before,
    text_After,
    reading
  )).toEqual([])
  return reading.units.map((unit) => `${unit.kind} ${unit.type}: ${unit.parts.map((part) => `${part.role} ${JSON.stringify([...(part.side === "BEFORE" ? text_Before : text_After)].slice(part.from, part.to).join(""))}`).join(", ")}`)
}

test("TypeScript, TSX and JSON read by their structure, as JavaScript is: an interface's member put in, new on its own, a return type wrapped in its function, Promise< and > put in round void, kept, a call made a return; an enum's member edited, a type literal's member put in; a component's prop and an element put in, in their own constructs; a JSON value edited in its pair, a pair put in; a separator put in beside what's new read with it, where a comma had been a ring of its own round it, read as an edit of what holds it", () => {
  expect(readIn("ts", "interface Options {\n  attempts: number\n  delay: number\n}\n\nfunction retry(options: Options): void {\n  run(options)\n}\n", "interface Options {\n  attempts: number\n  delay: number\n  jitter: boolean\n}\n\nfunction retry(options: Options): Promise<void> {\n  return run(options)\n}\n")).toEqual([
    `NEW property_signature: PUT_IN "jitter: boolean"`,
    `EDITED function_declaration: PUT_IN "Promise<", PUT_IN ">"`,
    `NEW return_statement: PUT_IN "return"`
  ])
  expect(readIn("ts", "enum Kind {\n  A = 1,\n  B = 2\n}\ntype X = { a: string }\n", "enum Kind {\n  A = 1,\n  B = 3\n}\ntype X = { a: string, b: number }\n")).toEqual([
    `EDITED enum_assignment: TAKEN_OUT "2", PUT_IN "3"`,
    `NEW property_signature: PUT_IN ", b: number"`
  ])
  expect(readIn("tsx", "function Card({ title }: Props) {\n  return <div class=\"card\">{title}</div>\n}\n", "function Card({ title, note }: Props) {\n  return <div class=\"card\">{title}<p>{note}</p></div>\n}\n")).toEqual([
    `EDITED function_declaration: PUT_IN ", note"`,
    `EDITED return_statement: PUT_IN "<p>{note}</p>"`
  ])
  expect(readIn("json", "{\n  \"name\": \"retry\",\n  \"version\": \"1.0.0\",\n  \"scripts\": {\n    \"test\": \"bun test\"\n  }\n}\n", "{\n  \"name\": \"retry\",\n  \"version\": \"1.1.0\",\n  \"scripts\": {\n    \"test\": \"bun test\",\n    \"check\": \"tsc\"\n  }\n}\n")).toEqual([
    `EDITED pair: TAKEN_OUT "1.0.0", PUT_IN "1.1.0"`,
    `NEW pair: PUT_IN ",\\n    \\"check\\": \\"tsc\\""`
  ])
  expect(readIn("json", "{\n  \"a\": 1,\n  \"b\": 2\n}\n", "{\n  \"a\": 1\n}\n")).toEqual([
    `REMOVED pair: TAKEN_OUT ",\\n  \\"b\\": 2"`
  ])
})

test("a separator joins what's new or removed beside it, never what's edited beside it, touching it as well as across spacing: a comma put in between a value edited and a pair put in joins the pair, the value's edit keeping only its own words; minified JSON's comma joins the pair put in after it, taken out after it, or put in before it", () => {
  expect(readIn(
    "json",
    "{\"a\": 1}\n",
    "{\"a\": 2, \"b\": 3}\n"
  )).toEqual([
    `EDITED pair: TAKEN_OUT "1", PUT_IN "2"`,
    `NEW pair: PUT_IN ", \\"b\\": 3"`
  ])
  expect(readIn(
    "json",
    "{\"a\":1}\n",
    "{\"a\":1,\"b\":2}\n"
  )).toEqual([`NEW pair: PUT_IN ",\\"b\\":2"`])
  expect(readIn(
    "json",
    "{\"a\":1,\"b\":2}\n",
    "{\"a\":1}\n"
  )).toEqual([`REMOVED pair: TAKEN_OUT ",\\"b\\":2"`])
  expect(readIn(
    "json",
    "{\"a\":1}\n",
    "{\"b\":2,\"a\":1}\n"
  )).toEqual([`NEW pair: PUT_IN "\\"b\\":2,"`])
})

test("a word says where its unit went only when it's found once either side: a pair whose value was taken out into a constant stays edited in its place, its key put in again in a new object after it, where a key found once before and twice after had paired it with the new object's, read as moved there", () => {
  expect(readIn(
    "ts",
    "const report = {\n  file: pathFile,\n  commit: (await head()).trim(),\n  tests\n}\n",
    "const commitHead = (await head()).trim()\nconst report = {\n  file: pathFile,\n  commit: commitHead,\n  tests\n}\nconst key = {\n  mode: \"sample\",\n  commit: commitHead\n}\n"
  )).toEqual([
    `MOVED call_expression: MOVED_OUT "(await head()).trim()", MOVED_IN "(await head()).trim()"`,
    `NEW lexical_declaration: PUT_IN "const commitHead ="`,
    `EDITED pair: PUT_IN "commitHead"`,
    `NEW lexical_declaration: PUT_IN "const key = {\\n  mode: \\"sample\\",\\n  commit: commitHead\\n}"`
  ])
})

test("a declaration's paired by its name only where the name's found once either side, a string's text read by its words, more put in: of two objects' pairs of one key, one taken out and the other rewritten, each read as itself, where the first had been paired with the one left after, read as moved into the other object, the other's own taken out", () => {
  expect(readIn(
    "js",
    "const fast = {\n  mode: \"quick\",\n  size: 1\n}\nconst slow = {\n  mode: \"careful\",\n  size: 2\n}\n",
    "const fast = {\n  size: 1\n}\nconst slow = {\n  mode: \"more careful\",\n  size: 2\n}\n"
  )).toEqual([
    `REMOVED pair: TAKEN_OUT "mode: \\"quick\\","`,
    `EDITED pair: PUT_IN "more"`
  ])
})

test("a function whose body was taken out into a new one is still itself, paired by its name, its body moved into the new one, though its name's found twice after, in its export too, so no word says which is which; where the old function had been paired with the new one, as it held its body, read as renamed, and itself read as new", () => {
  expect(readIn(
    "js",
    "export { problemsOf }\nfunction problemsOf({ task, textOf }) {\n  return task.heads.flatMap((head) => {\n    const text = textOf(head)\n    return check(text)\n  })\n}\n",
    "export { problemsOf }\nfunction problemsOf({ task, textOf }) {\n  const problems = problemsIn({ task, textOf })\n  return { id: task.id, problems }\n}\nfunction problemsIn({ task, textOf }) {\n  return task.heads.flatMap((head) => {\n    const text = textOf(head)\n    return check(text)\n  })\n}\n"
  )).toEqual([
    `MOVED return_statement: MOVED_OUT "return task.heads.flatMap((head) => {\\n    const text = textOf(head)\\n    return check(text)\\n  })", MOVED_IN "return task.heads.flatMap((head) => {\\n    const text = textOf(head)\\n    return check(text)\\n  })"`,
    `NEW lexical_declaration: PUT_IN "const problems = problemsIn({ task, textOf })"`,
    `NEW return_statement: PUT_IN "return { id: task.id, problems }"`,
    `NEW function_declaration: PUT_IN "function problemsIn({ task, textOf }) {", PUT_IN "}"`
  ])
})

test("TypeScript's and JSON's declarations are paired by their names too, an interface by its name, a pair by its key: an interface's members taken into a new one, the interface still itself, its members moved; a pair's value taken into a new pair, the pair still itself, its value moved; where TypeScript's own declarations or JSON's pairs hadn't been named, each had been read as renamed to the new one, and a new one of its name put in", () => {
  expect(readIn(
    "ts",
    "export type { Options }\ninterface Options {\n  attempts: number\n  delay: number\n}\n",
    "export type { Options }\ninterface Options {\n  retry: Retry\n  verbose: boolean\n}\ninterface Retry {\n  attempts: number\n  delay: number\n}\n"
  )).toEqual([
    `MOVED property_signature: MOVED_OUT "attempts: number", MOVED_IN "attempts: number"`,
    `MOVED property_signature: MOVED_OUT "delay: number", MOVED_IN "delay: number"`,
    `NEW property_signature: PUT_IN "retry: Retry"`,
    `NEW property_signature: PUT_IN "verbose: boolean"`,
    `NEW interface_declaration: PUT_IN "interface Retry {", PUT_IN "}"`
  ])
  const read = readIn(
    "json",
    "{\n  \"retry\": { \"attempts\": 3, \"delay\": 100 },\n  \"notes\": \"retry\"\n}\n",
    "{\n  \"retry\": \"policy\",\n  \"policy\": { \"attempts\": 3, \"delay\": 100 },\n  \"notes\": \"retry\"\n}\n"
  )
  expect(read).toContain(`MOVED object: MOVED_OUT "{ \\"attempts\\": 3, \\"delay\\": 100 }", MOVED_IN "{ \\"attempts\\": 3, \\"delay\\": 100 }"`)
  expect(read.filter((line) => line.includes(`TAKEN_OUT "\\"retry\\""`))).toEqual([])
})

test("the tallest of what's the same either side is matched first, from the whole file's height down: an array wrapped in a call where it is, a copy of it put in after, and no unit taken out and put back unchanged, whatever's said of the copy; where the top-down pass had begun at the first statement's height, the array's pairs were each read as taken out and put in again", () => {
  const item = "{ kind: \"REPLACE\", range: { from: { line: 1, offset: 17 }, to: { line: 1, offset: 20 } }, next: textOf(\"200\") }"
  const read = readIn(
    "ts",
    `x\nhand({ changes: [${item}] })\n`,
    `x\nhand({ changes: onFile([${item}]) })\nconst typed = { changes: [${item}] }\n`
  )
  const texts_Removed = read.flatMap((line) => line.startsWith("REMOVED ") ? [line.slice("REMOVED ".length).replace(": TAKEN_OUT ", ": ")] : [])
  expect(read.filter((line) => line.startsWith("NEW ") && texts_Removed.includes(line.slice("NEW ".length).replace(": PUT_IN ", ": ")))).toEqual([])
})

test("a condition's terms grouped round a new clause, the term before them kept, a chain of one operator its terms' siblings, the group a wrap round its terms, replaced whole, no box inside another, no move: where the kept term had read as part of what was regrouped, the chain nested as it's parsed, and before that a slot of a node kept inside the replacement had been a box of its own inside it, and before that the terms read as a move with the operator joining them, and before that each of the move's pieces a move of its own, found by planted-grouped", () => {
  const text_Before = "const isUnsaved = (key, parent) => {\n  return key === \"reading\" || (key === \"on\" && (parent.kind === \"CHANGE\" || parent.kind === \"SOURCE\") && \"source\" in parent)\n}\n"
  const text_After = "const isUnsaved = (key, parent) => {\n  return key === \"reading\" || (key === \"on\" && (((parent.kind === \"CHANGE\" || parent.kind === \"SOURCE\") && \"source\" in parent) || (\"index\" in parent && \"over\" in parent)))\n}\n"
  expect(drawingOf__Change({
    module_Structure: module_JavaScript,
    text_Before,
    text_After
  })).toEqual({
    before: "const isUnsaved = (key, parent) => {\n  return key === \"reading\" || (key === \"on\" && ⟪R:(parent.kind === \"CHANGE\" || parent.kind === \"SOURCE\") && \"source\" in parent⟫)\n}\n",
    after: "const isUnsaved = (key, parent) => {\n  return key === \"reading\" || (key === \"on\" && ⟪R:(((parent.kind === \"CHANGE\" || parent.kind === \"SOURCE\") && \"source\" in parent) || (\"index\" in parent && \"over\" in parent))⟫)\n}\n",
    unread: []
  })
})

test("an argument taken out of a list is taken out with its comma, every other comma kept where it is, the children found once either side anchoring the list's copies, its commas, though the same names are in another list: where only the siblings matched already had anchored them, a comma was taken out and put in again", () => {
  expect(readIn(
    "js",
    "document.body.append(\n  status,\n  editor,\n  board\n)\nconst page = open({\n  editor,\n  board,\n  status,\n  host: \"ALONE\"\n})\n",
    "document.body.append(\n  editor,\n  board\n)\nconst page = open({\n  editor,\n  board,\n  host: \"ALONE\"\n})\n"
  )).toEqual([
    `EDITED expression_statement: TAKEN_OUT "status,"`,
    `EDITED lexical_declaration: TAKEN_OUT "status,"`
  ])
})

test("a comment edited is a comment edited, read by its words as prose is: a word changed in it, that word taken out and another put in, where its one leaf, its whole text, shared no word with itself edited, so it had been read as taken out and another put in; a word in a comment never a declaration's name", () => {
  expect(readIn(
    "ts",
    "// doctor's palette in VS Code: its seven points read from its styles\nconst palette = read()\n",
    "// doctor's palette in VS Code: its eight points read from its styles\nconst palette = read()\n"
  )).toEqual([
    `EDITED comment: TAKEN_OUT "seven", PUT_IN "eight"`
  ])
  expect(readIn(
    "ts",
    "const /* the */ attempts = 3\n",
    "const /* the */ tries = 3\n"
  )).toEqual([
    `EDITED lexical_declaration: TAKEN_OUT "attempts", PUT_IN "tries"`
  ])
})

test("a comment's place yields to the code's: where a comment and code cross, the comment moved, gone with what it tells of, a function's comment gone with its body into a new one, the function still itself where it was; where the comment's words had outweighed the function's name and parameters, the function read as rewritten round them, its body never moved", () => {
  expect(readIn(
    "ts",
    "// what applying a task leaves in each file it has a head on, by its kind of file's own check\nfunction problemsOf({ task, textOf }) {\n  return task.heads.flatMap((head) => check(textOf(head)))\n}\n",
    "function problemsOf({ task, textOf }) {\n  const problems = problemsIn({ task, textOf })\n  return { id: task.id, problems }\n}\n\n// what applying a task leaves in each file it has a head on, with these accepted, by its kind of file's own check\nfunction problemsIn({ task, textOf }) {\n  return task.heads.flatMap((head) => check(textOf(head)))\n}\n"
  )).toEqual([
    `EDITED comment: MOVED_OUT "// what applying a task leaves in each file it has a head on, by its kind of file's own check", MOVED_IN "// what applying a task leaves in each file it has a head on,", PUT_IN "with these accepted,", MOVED_IN "by its kind of file's own check"`,
    `MOVED return_statement: MOVED_OUT "return task.heads.flatMap((head) => check(textOf(head)))", MOVED_IN "return task.heads.flatMap((head) => check(textOf(head)))"`,
    `NEW lexical_declaration: PUT_IN "const problems = problemsIn({ task, textOf })"`,
    `NEW return_statement: PUT_IN "return { id: task.id, problems }"`,
    `NEW function_declaration: PUT_IN "function problemsIn({ task, textOf }) {", PUT_IN "}"`
  ])
})

test("a mark's never a word, though a word has its text: an untouched pair stays untouched beside one put in, where a template's colon, a word found once either side, had made every pair's colon vote for the last pair after, so the untouched pair was read as taken out and put in again", () => {
  const before = "const at = `${line}:${offset}`\nconst one = make({\n  rounds: [],\n})\n"
  const after = "const at = `${line}:${offset}`\nconst one = make({\n  toasts: [],\n  rounds: [],\n})\nconst two = make({ rounds: [], notice: { kind: \"NONE\" } })\n"
  const read = readIn(
    "ts",
    before,
    after
  )
  expect(read).toEqual([
    `NEW pair: PUT_IN "toasts: [],"`,
    `NEW lexical_declaration: PUT_IN "const two = make({ rounds: [], notice: { kind: \\"NONE\\" } })"`
  ])
  expect(readIn(
    "ts",
    before.replace(":${", "-${"),
    after.replace(":${", "-${")
  )).toEqual(read)
})

// Markdown's structure, doctor:markdown: its blocks, a paragraph's
// sentences, a code block's lines, and their words, every mark a word of
// its own, so every character but spacing is in one

const MARKDOWN = "# Retry\n\nIt waits between attempts. It gives up after five.\n\n- one\n- two\n  - nested\n\n| a | b |\n|---|---|\n| 1 | 2 |\n\n```js\nconst a = 1\n```\n\n> Quoted, *with* [a link](https://example.com).\n"

const leavesOf = (node: _Node_Structure_): Array<_Node_Structure_> => node.children.length === 0 ? [node] : node.children.flatMap(leavesOf)

const typesOf = (node: _Node_Structure_, depth: number): Array<string> => [
  `${"  ".repeat(depth)}${node.type}`,
  ...node.children.filter((child) => child.children.length > 0).flatMap((child) => typesOf(child, depth + 1))
]

test("Markdown's structure, doctor:markdown, what wraps words in a sentence, emphasis and a link, a node of its own: its blocks as micromark finds them, a list's items, a table's rows, a quote's paragraphs; a paragraph's sentences; a code block's lines; and the words of each, every other mark one of its own, a list item's marker, a table's pipes, a fence's backticks too; so every character but spacing is in exactly one, in order; and no problems, as Markdown always parses", () => {
  const tree = module_Markdown.treeOf(MARKDOWN)
  expect(typesOf(tree, 0)).toEqual([
    "root",
    "  heading",
    "  paragraph",
    "    sentence",
    "    sentence",
    "  list",
    "    listItem",
    "      paragraph",
    "        sentence",
    "    listItem",
    "      paragraph",
    "        sentence",
    "      list",
    "        listItem",
    "          paragraph",
    "            sentence",
    "  table",
    "    tableRow",
    "      tableCell",
    "      tableCell",
    "    tableRow",
    "      tableCell",
    "      tableCell",
    "  code",
    "    line",
    "    line",
    "    line",
    "  blockquote",
    "    paragraph",
    "      sentence",
    "        emphasis",
    "        link"
  ])
  const leaves = leavesOf(tree)
  const codePoints = [...MARKDOWN]
  expect(leaves.map((leaf) => codePoints.slice(leaf.from, leaf.to).join("")).join("")).toBe(MARKDOWN.replace(/\s+/g, ""))
  leaves.slice(1).forEach((leaf, index) => expect(leaves[index]!.to <= leaf.from).toBe(true))
  expect(leaves.filter((leaf) => leaf.type === "word").map((leaf) => codePoints.slice(leaf.from, leaf.to).join("")).slice(0, 6)).toEqual(["Retry", "It", "waits", "between", "attempts", "It"])
  expect(module_Markdown.problemsOf("# not closed *\n\n```\nno fence's end\n")).toEqual([])
})

const readOf__Markdown = (
  text_Before: string,
  text_After: string
) => {
  const reading = readOf__Structure({
    module_Structure: module_Markdown,
    text_Before,
    text_After
  })
  // held to what any reading must hold, besides what the example says
  expect(issuesOf(
    text_Before,
    text_After,
    reading
  )).toEqual([])
  return reading.units.map((unit) => `${unit.kind} ${unit.type}${unit.isMoved ? " moved" : ""}: ${unit.parts.map((part) => `${part.role} ${JSON.stringify([...(part.side === "BEFORE" ? text_Before : text_After)].slice(part.from, part.to).join(""))}`).join(", ")}`)
}

test("Markdown read by its structure: a few words put in a sentence, that sentence edited; a sentence rewritten, in a paragraph that keeps another, that sentence rewritten, one unit; a list item put in, new on its own; a code block's line changed, that line; a table's cell, its row; a sentence moved to another paragraph, moved; a paragraph put in whole, one unit; the same text, nothing; where a paragraph with one of its two sentences rewritten had read as the paragraph taken out and another put in, the words of the sentence it kept not counted as what the two share", () => {
  const base = "# Retry\n\nIt waits between attempts. It gives up after five.\n\n- one\n- two\n\nThe delay doubles each time, from a tenth of a second.\n\n| a | b |\n|---|---|\n| 1 | 2 |\n\n```js\nconst a = 1\n```\n"
  expect(readOf__Markdown(base, base)).toEqual([])
  expect(readOf__Markdown(base, base.replace("It waits between", "It waits a while between"))).toEqual([
    `EDITED sentence: PUT_IN "a while"`
  ])
  expect(readOf__Markdown(base, base.replace("It waits between attempts.", "Between tries, a pause is taken."))).toEqual([
    `REWRITTEN sentence: TAKEN_OUT "It waits between attempts", PUT_IN "Between tries, a pause is taken"`
  ])
  expect(readOf__Markdown(base, base.replace("- one\n", "- one\n- three\n"))).toEqual([
    `NEW listItem: PUT_IN "- three"`
  ])
  expect(readOf__Markdown(base, base.replace("const a = 1", "const a = 2"))).toEqual([
    `EDITED line: TAKEN_OUT "1", PUT_IN "2"`
  ])
  expect(readOf__Markdown(base, base.replace("| 1 | 2 |", "| 1 | 3 |"))).toEqual([
    `EDITED tableRow: TAKEN_OUT "2", PUT_IN "3"`
  ])
  expect(readOf__Markdown(base, base.replace(" It gives up after five.", "").replace("from a tenth of a second.", "from a tenth of a second. It gives up after five."))).toEqual([
    `MOVED sentence moved: MOVED_OUT "It gives up after five.", MOVED_IN "It gives up after five."`
  ])
  expect(readOf__Markdown(base, base.replace("- one", "A paragraph put in. With two sentences.\n\n- one"))).toEqual([
    `NEW paragraph: PUT_IN "A paragraph put in. With two sentences."`
  ])
})

test("a statement replaced in its place by another of its type, the only one between the same two statements either side, read as rewritten, one unit, however little they share; two put in where one was, nothing guessed, one taken out and each put in new; where a lone one had been one taken out and another put in", () => {
  expect(readOf("const a = 1;\nfoo();\nconst b = 2;\n", "const a = 1;\nx = y + z * w;\nconst b = 2;\n").map((summary) => summary.split(":")[0])).toEqual([
    "REWRITTEN expression_statement"
  ])
  expect(readOf("const a = 1;\nfoo();\nconst b = 2;\n", "const a = 1;\nif (ready) return;\nx = y + z * w;\nconst b = 2;\n").map((summary) => summary.split(":")[0])).toEqual([
    "NEW expression_statement",
    "NEW if_statement",
    "REMOVED expression_statement"
  ])
})

// a property: a Markdown text edited at random, by lines, as an agent's
// change is, lines taken out, copied, moved, swapped, lines put in, words
// changed; every character but spacing in exactly one of its tree's words,
// either side, and every reading held as any is

const TEXTS_BASE__MARKDOWN = [
  MARKDOWN,
  `# Notes

Retry waits before each attempt. The delay doubles each time! Does it stop? It gives up after five attempts.

1. Read the config.
2. Retry the call:
   - with backoff
   - with jitter

- [ ] write the tests
- [x] name the delay

> The delay is the time between attempts.
> It isn't the timeout.

| attempt | delay |
| ------: | ----- |
| 1 | 100 |
| 2 | 200 |

Some \`inline code\` and **strong** words, and a [link][ref].

[ref]: https://example.com
`
]

const LINES_NEW__MARKDOWN = [
  "A sentence put in. And another one.",
  "- an item put in",
  "## A heading put in",
  "| 7 | 8 |",
  "> a quote put in",
  "```",
  "1. a numbered one",
  ""
]

const WORDS__MARKDOWN = [
  "delay",
  "attempts",
  "Retry",
  "the",
  "It"
]

// a paragraph untouched either side, of words no base text has
const ASIDE__MARKDOWN = "Qxorb wends zeltry plums.\n\n"

test("structured-markdown: a Markdown text edited at random by its lines, every character but spacing in exactly one of its tree's words, in order, either side; what's outside every part the same either side, spacing aside; its changes, cut by its reading, in order, none two at one point, rebuilding what's proposed; a paragraph of its own words put first either side, every other unit read the same", () => {
  checkedFuzz({
    name: "structured-markdown",
    arbitrary: fc.tuple(
      fc.nat({ max: TEXTS_BASE__MARKDOWN.length - 1 }),
      fc.array(editStructured, { minLength: 1, maxLength: 6 })
    ),
    predicate: ([
      index_Base,
      edits
    ]) => {
      const text_Before = TEXTS_BASE__MARKDOWN[index_Base]!
      const text_After = editedOf(text_Before, edits, LINES_NEW__MARKDOWN, WORDS__MARKDOWN)
      for (const text of [text_Before, text_After]) {
        const leaves = leavesOf(module_Markdown.treeOf(text))
        const codePoints = [...text]
        expect(leaves.map((leaf) => codePoints.slice(leaf.from, leaf.to).join("")).join("")).toBe(text.replace(/\s+/g, ""))
        leaves.slice(1).forEach((leaf, index) => expect(leaves[index]!.to <= leaf.from).toBe(true))
      }
      expectHeld(text_Before, text_After, readOf__Structure({
        module_Structure: module_Markdown,
        text_Before,
        text_After
      }))
      // unrelated text the same either side changes nothing: a paragraph
      // of words of its own put first, every other unit read the same, as
      // where a block sits never sways what's said of the rest. First only:
      // put last, it isn't unrelated, as a code fence left open runs to the
      // text's end and takes it in
      const spaceless = (summaries: Array<string>) => summaries.map((summary) => summary.replace(/\\n|\s+/g, "")).toSorted()
      expect(spaceless(readOf__Markdown(`${ASIDE__MARKDOWN}${text_Before}`, `${ASIDE__MARKDOWN}${text_After}`))).toEqual(spaceless(readOf__Markdown(text_Before, text_After)))
    },
    numRuns: 300
  })
})
