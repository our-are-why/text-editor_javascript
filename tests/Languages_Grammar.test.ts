import {
  expect,
  test
} from "bun:test"
import fc from "fast-check"
import { join } from "node:path"
import { grammars } from "tm-grammars"
import {
  _Languages_Grammar_,
  engineOf__Oniguruma,
  themeOf__ColorTheme,
  type _ColorTheme_,
  type _Grammar_,
  type _State_Grammar_,
  cssOf__Inks,
  grammarOf__Text
} from "../source/ui/languages/index.ts"
import { stretchesOf__Tokens } from "../source/ui/languages/Languages_Grammar.ts"
import { checkedFuzz } from "./fuzzing.ts"
import type {
  _Module_Language_,
  _Syntax_Line_
} from "../source/ui/editor/index.ts"
import { parseTexts_Line } from "../source/core/documents/index.ts"

// language modules made from TextMate grammars, as VS Code colours its
// editor: TypeScript's and Markdown's grammars, bundled for the tests, and
// VS Code's Light+ theme; each line's stretches carrying its ink and font,
// the state a line leaves carried to the next, a grammar embedded in
// another; each line's work kept, so an editor drawing every line again
// works out only what's changed, the same as working it all out afresh

const dir_Modules = join(import.meta.dir, "..", "node_modules")
const grammarOf = async (scopeName: string): Promise<_Grammar_ | undefined> => {
  const info = grammars.find((grammar) => grammar.scopeName === scopeName)
  return info === undefined ? undefined : await Bun.file(join(dir_Modules, "tm-grammars", "grammars", `${info.name}.json`)).json()
}
const engine = engineOf__Oniguruma({
  wasm: await Bun.file(join(dir_Modules, "vscode-oniguruma", "release", "onig.wasm")).arrayBuffer()
})
const lightPlus: _ColorTheme_ = await Bun.file(join(dir_Modules, "tm-themes", "themes", "light-plus.json")).json()
const languages = new _Languages_Grammar_({
  engine,
  grammarOf,
  theme: themeOf__ColorTheme({
    colorTheme: lightPlus
  })
})
const module_TypeScript = await languages.moduleOf("source.ts")
const module_Markdown = await languages.moduleOf("text.html.markdown")

// each line of a text worked out in turn, as the editor does, from the state
// the line before it left
const syntaxesOf = <State>(module_Language: _Module_Language_<State>, text: string): Array<_Syntax_Line_<State>> => {
  const syntaxes: Array<_Syntax_Line_<State>> = []
  let state_Before = module_Language.state_Start
  for (const line of parseTexts_Line(text)) {
    const syntax_Line = module_Language.syntaxOf__Line({
      text: line,
      state_Before
    })
    syntaxes.push(syntax_Line)
    state_Before = syntax_Line.state_After
  }
  return syntaxes
}

// each stretch of a line as what it holds, its ink as the theme has it, and
// its font
const inkedOf = (text: string, syntax_Line: _Syntax_Line_<_State_Grammar_>) => syntax_Line.stretches.map((stretch) => [
  text.slice(stretch.from, stretch.to),
  languages.inks[Number(stretch.attributes["data-ink"])] ?? "text",
  stretch.attributes["data-font"] ?? ""
])

test("a line of TypeScript in the theme's inks: a keyword, a string, a number and a comment, each its own; what's in the text's own ink, nothing", () => {
  const text = "const n = \"a\" + 1 // count"
  const [syntax_Line] = syntaxesOf(module_TypeScript, text)
  if (syntax_Line === undefined) throw new Error("no line")
  const inked = inkedOf(text, syntax_Line)
  expect(inked).toContainEqual(["const", "#0000FF", ""])
  expect(inked).toContainEqual(["\"a\"", "#A31515", ""])
  expect(inked).toContainEqual(["1", "#098658", ""])
  expect(inked).toContainEqual(["// count", "#008000", ""])
  expect(inked.map(([part]) => part)).not.toContain(" = ")
  expect(syntax_Line.stretches.every((stretch) => stretch.from < stretch.to && stretch.to <= text.length)).toBe(true)
})

test("the state a line leaves carried to the next: a block comment opened on one line, the next inside it, and code again after it's shut", () => {
  const syntaxes = syntaxesOf(module_TypeScript, "/* open\nstill inside\n*/ const x = 1")
  expect(inkedOf("still inside", syntaxes[1] ?? { stretches: [], state_After: module_TypeScript.state_Start })).toEqual([["still inside", "#008000", ""]])
  expect(inkedOf("*/ const x = 1", syntaxes[2] ?? { stretches: [], state_After: module_TypeScript.state_Start })).toContainEqual(["const", "#0000FF", ""])
})

test("a grammar embedded in another: TypeScript fenced in Markdown worked out by TypeScript's grammar, found by its scope name", () => {
  const syntaxes = syntaxesOf(module_Markdown, "# Retry\n\n```ts\nconst x = 1\n```\n")
  expect(inkedOf("const x = 1", syntaxes[3] ?? { stretches: [], state_After: module_Markdown.state_Start })).toContainEqual(["const", "#0000FF", ""])
})

test("a theme's font: comments in italics carry it, beside their ink", async () => {
  const languages_Italic = new _Languages_Grammar_({
    engine,
    grammarOf,
    theme: themeOf__ColorTheme({
      colorTheme: {
        tokenColors: [
          {
            scope: "comment",
            settings: {
              foreground: "#888888",
              fontStyle: "italic"
            }
          }
        ]
      }
    })
  })
  const module_Italic = await languages_Italic.moduleOf("source.ts")
  const [syntax_Line] = syntaxesOf(module_Italic, "x // why")
  expect(syntax_Line?.stretches.map((stretch) => [stretch.from, stretch.to, languages_Italic.inks[Number(stretch.attributes["data-ink"])], stretch.attributes["data-font"]])).toEqual([[2, 8, "#888888", "italic"]])
})

test("a line longer than VS Code works out, left as it is, its state passed on", () => {
  const text = `const s = "${"a".repeat(20_001)}"`
  const syntax_Line = module_TypeScript.syntaxOf__Line({
    text: parseTexts_Line(text)[0],
    state_Before: module_TypeScript.state_Start
  })
  expect(syntax_Line).toEqual({
    stretches: [],
    state_After: module_TypeScript.state_Start
  })
})

test("each line's work kept: worked out again, every line found as it was; one line edited without changing where it leaves its grammar, only it worked out again, the lines after it found as they were", () => {
  const text = "const a = 1\nfunction f() {\n  return `x${a}`\n}\n// done"
  const first = syntaxesOf(module_TypeScript, text)
  const again = syntaxesOf(module_TypeScript, text)
  expect(again.every((syntax_Line, index) => syntax_Line === first[index])).toBe(true)
  const edited = syntaxesOf(module_TypeScript, text.replace("const a = 1", "const b = 2"))
  expect(edited.map((syntax_Line, index) => syntax_Line === first[index])).toEqual([false, true, true, true, true])
})

// lines of TypeScript that open and shut what a line can be inside of, a
// comment, a string, a template, a block, so random documents leave every
// kind of state
const fragments = [
  "const n = 1",
  "/* open",
  "inside */ const m = 2",
  "let s = `a",
  "b ${n} c`",
  "function f() {",
  "}",
  "// a comment",
  "\"a string\"",
  "x = /re+gex/.test(s)",
  "",
  "type T = { a: string }"
]

test("each line's work kept, edit after edit, the same as working the whole text out afresh, every stretch and every state", async () => {
  const grammar = await languages.registry.loadGrammar("source.ts")
  if (grammar === null) throw new Error("no TypeScript")
  const afresh = (lines: Array<string>) => {
    let state_Before: _State_Grammar_ = module_TypeScript.state_Start
    return lines.map((line) => {
      const result = grammar.tokenizeLine2(line, state_Before)
      state_Before = result.ruleStack
      return {
        stretches: stretchesOf__Tokens({
          tokens: result.tokens,
          text: line
        }),
        state_After: result.ruleStack
      }
    })
  }
  checkedFuzz({
    name: "highlighted",
    arbitrary: fc.tuple(
      fc.array(fc.constantFrom(...fragments), { minLength: 1, maxLength: 12 }),
      fc.array(fc.tuple(fc.nat(), fc.constantFrom(...fragments)), { maxLength: 8 })
    ),
    predicate: ([lines_Start, edits]) => {
      const lines = [...lines_Start]
      for (const [at, fragment] of [[0, lines[0] ?? ""] as const, ...edits]) {
        lines[at % lines.length] = fragment
        const kept = syntaxesOf(module_TypeScript, lines.join("\n"))
        const made = afresh(lines)
        expect(kept.map((syntax_Line) => syntax_Line.stretches)).toEqual(made.map((syntax_Line) => syntax_Line.stretches))
        expect(kept.every((syntax_Line, index) => made[index] !== undefined && syntax_Line.state_After.equals(made[index].state_After))).toBe(true)
      }
    },
    numRuns: 200
  })
})

test("a grammar read from its file, the plist TextMate first wrote them in as well as JSON; a scope with no grammar refused", async () => {
  const grammar_Plist = grammarOf__Text({
    path: "demo.tmLanguage",
    text: "<?xml version=\"1.0\" encoding=\"UTF-8\"?><plist version=\"1.0\"><dict><key>scopeName</key><string>source.demo</string><key>patterns</key><array><dict><key>match</key><string>\\bdemo\\b</string><key>name</key><string>keyword.demo</string></dict></array></dict></plist>"
  })
  expect(grammar_Plist.scopeName).toBe("source.demo")
  const languages_Demo = new _Languages_Grammar_({
    engine,
    grammarOf: async (scopeName) => scopeName === "source.demo" ? grammar_Plist : undefined,
    theme: themeOf__ColorTheme({
      colorTheme: lightPlus
    })
  })
  const [syntax_Line] = syntaxesOf(await languages_Demo.moduleOf("source.demo"), "a demo here")
  expect(syntax_Line?.stretches.map((stretch) => [stretch.from, stretch.to, languages_Demo.inks[Number(stretch.attributes["data-ink"])]])).toEqual([[2, 6, "#0000FF"]])
  await expect(languages_Demo.moduleOf("source.none")).rejects.toThrow("source.none")
})

test("the stylesheet for the inks and fonts: each ink by its index, but the text's own; each font's word", () => {
  const css = cssOf__Inks({
    inks: languages.inks,
    selector_Container: ".htmlView_editor"
  })
  const index_Keyword = languages.inks.indexOf("#0000FF")
  expect(css).toContain(`.htmlView_editor [data-ink="${index_Keyword}"] { color: #0000FF; }`)
  expect(css).not.toContain("[data-ink=\"1\"]")
  expect(css).toContain(".htmlView_editor [data-font~=\"italic\"] { font-style: italic; }")
})
