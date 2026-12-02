import {
  expect,
  test
} from "bun:test"
import fc from "fast-check"
import {
  extensionOf__Manifest,
  languageOf__Id,
  grammarOf__Scope,
  settingsIdOf__Name,
  themeOf__Name,
  parsedOf__Jsonc,
  customizedOf__Theme,
  isMatch__Scope_Theme,
  type _Extension_VsCode_
} from "../vscode/Languages_VsCode.ts"
import { checkedFuzz } from "./fuzzing.ts"
import { jsoncOf__Value } from "./jsonc.ts"

// what doctor's page asks VS Code of its languages, answered from the
// extensions installed, here extensions written for the test, their files
// held in a map: a file's language made its grammar's scope name; a grammar
// read by its scope name; the theme VS Code's set to, by id or label, its
// includes followed, its own colours over theirs, its token colours after,
// or a .tmTheme's; theme files read as JSON with comments; and a theme as
// your editor.tokenColorCustomizations change it, as VS Code changes it

const files = new Map<string, string>([
  ["/ext/ts/syntaxes/TypeScript.tmLanguage.json", "{ \"scopeName\": \"source.ts\" }"],
  ["/ext/themes/themes/base.json", `{
    // the theme the others include
    "name": "Base",
    "colors": { "editor.foreground": "#111111", "editor.background": "#ffffff", },
    "tokenColors": [
      { "scope": "comment", "settings": { "foreground": "#008000" } },
    ],
  }`],
  ["/ext/themes/themes/child.json", `{
    "include": "./base.json",
    /* its own ink, over the base's */
    "colors": { "editor.foreground": "#222222" },
    "tokenColors": [
      { "scope": "keyword", "settings": { "foreground": "#0000ff", "fontStyle": "bold" } }
    ]
  }`],
  ["/ext/themes/themes/classic.json", "{ \"name\": \"Classic\", \"tokenColors\": \"./classic.tmTheme\" }"],
  ["/ext/themes/themes/classic.tmTheme", `<?xml version="1.0" encoding="UTF-8"?>
<plist version="1.0"><dict><key>name</key><string>Classic</string><key>settings</key><array>
<dict><key>scope</key><string>string</string><key>settings</key><dict><key>foreground</key><string>#A31515</string></dict></dict>
</array></dict></plist>`]
])
const textOf = async (path: string) => {
  const text = files.get(path)
  if (text === undefined) throw new Error(`no file ${path}`)
  return text
}
const extensions: Array<_Extension_VsCode_> = [
  extensionOf__Manifest({
    path: "/ext/ts",
    manifest: {
      contributes: {
        grammars: [
          { language: "typescript", scopeName: "source.ts", path: "./syntaxes/TypeScript.tmLanguage.json" },
          { scopeName: "missing.path" },
          "not a grammar"
        ]
      }
    }
  }),
  extensionOf__Manifest({
    path: "/ext/themes",
    manifest: {
      contributes: {
        themes: [
          { id: "Child Theme", label: "%childLabel%", path: "./themes/child.json" },
          { label: "Classic", path: "./themes/classic.json" }
        ]
      }
    }
  }),
  extensionOf__Manifest({
    path: "/ext/nothing",
    manifest: null
  })
]

test("an extension's manifest read for its grammars and themes, those it gives fully, any other left out", () => {
  expect(extensions.map((extension) => extension.contributes)).toEqual([
    {
      grammars: [{ language: "typescript", scopeName: "source.ts", path: "./syntaxes/TypeScript.tmLanguage.json" }],
      themes: []
    },
    {
      grammars: [],
      themes: [
        { id: "Child Theme", label: "%childLabel%", path: "./themes/child.json" },
        { id: undefined, label: "Classic", path: "./themes/classic.json" }
      ]
    },
    {
      grammars: [],
      themes: []
    }
  ])
})

test("a file's language made its grammar's scope name; a language with no grammar, plain text", () => {
  expect(languageOf__Id({ extensions, id_Language: "typescript" })).toEqual({ kind: "GRAMMAR", scopeName: "source.ts" })
  expect(languageOf__Id({ extensions, id_Language: "plaintext" })).toEqual({ kind: "NONE" })
})

test("a grammar read by its scope name from the extension contributing it; one no extension contributes, none", async () => {
  expect(await grammarOf__Scope({ extensions, scopeName: "source.ts", textOf })).toEqual({
    kind: "FOUND",
    text: "{ \"scopeName\": \"source.ts\" }",
    path: "/ext/ts/syntaxes/TypeScript.tmLanguage.json"
  })
  expect(await grammarOf__Scope({ extensions, scopeName: "source.rust", textOf })).toEqual({ kind: "NONE" })
})

test("the theme by the id its setting names it by: the theme it includes read first, its own colours over that one's, its own token colours after; JSON with comments and trailing commas", async () => {
  expect(await themeOf__Name({ extensions, name: "Child Theme", textOf })).toEqual({
    name: "Base",
    colors: {
      "editor.foreground": "#222222",
      "editor.background": "#ffffff"
    },
    tokenColors: [
      { scope: "comment", settings: { foreground: "#008000" } },
      { scope: "keyword", settings: { foreground: "#0000ff", fontStyle: "bold" } }
    ]
  })
})

test("the theme by its label, its token colours a .tmTheme's; a theme no extension contributes, a theme of nothing", async () => {
  expect(await themeOf__Name({ extensions, name: "Classic", textOf })).toMatchObject({
    name: "Classic",
    tokenColors: [
      { scope: "string", settings: { foreground: "#A31515" } }
    ]
  })
  expect(await themeOf__Name({ extensions, name: "Nowhere", textOf })).toEqual({})
})

test("a theme with an id not found by its label, as VS Code finds it only by its id", async () => {
  expect(await themeOf__Name({ extensions, name: "%childLabel%", textOf })).toEqual({})
})

// themes that don't read as they should, an extension of their own: one
// including itself; two including each other; one including a file that
// isn't there, one a file that isn't JSON, which is itself contributed; one
// whose file isn't there; and one whose .tmTheme isn't. Each read through a
// count, so a theme read without end fails rather than hangs
const filesBroken = new Map<string, string>([
  ["/ext/broken/themes/self.json", `{ "include": "./self.json", "colors": { "editor.foreground": "#333333" }, "tokenColors": [{ "scope": "string", "settings": { "foreground": "#aa0000" } }] }`],
  ["/ext/broken/themes/ping.json", `{ "include": "./pong.json", "colors": { "editor.foreground": "#444444" }, "tokenColors": [{ "scope": "keyword", "settings": { "foreground": "#0000aa" } }] }`],
  ["/ext/broken/themes/pong.json", `{ "include": "./ping.json", "colors": { "editor.foreground": "#000000", "editor.background": "#ffffff" }, "tokenColors": [{ "scope": "comment", "settings": { "foreground": "#00aa00" } }] }`],
  ["/ext/broken/themes/orphan.json", `{ "include": "./gone.json", "colors": { "editor.foreground": "#555555" }, "tokenColors": [{ "scope": "string", "settings": { "foreground": "#aa0000" } }] }`],
  ["/ext/broken/themes/broken.json", `{ "colors": { "editor.foreground": `],
  ["/ext/broken/themes/child-of-broken.json", `{ "include": "./broken.json", "colors": { "editor.foreground": "#666666" } }`],
  ["/ext/broken/themes/lost-classic.json", `{ "name": "Lost Classic", "colors": { "editor.foreground": "#777777" }, "tokenColors": "./lost.tmTheme" }`]
])
const extensionBroken = extensionOf__Manifest({
  path: "/ext/broken",
  manifest: {
    contributes: {
      themes: [
        { id: "Self", label: "Self", path: "./themes/self.json" },
        { id: "Ping", label: "Ping", path: "./themes/ping.json" },
        { id: "Orphan", label: "Orphan", path: "./themes/orphan.json" },
        { id: "Broken", label: "Broken", path: "./themes/broken.json" },
        { id: "Child Of Broken", label: "Child Of Broken", path: "./themes/child-of-broken.json" },
        { id: "Gone", label: "Gone", path: "./themes/gone.json" },
        { id: "Lost Classic", label: "Lost Classic", path: "./themes/lost-classic.json" }
      ]
    }
  }
})
const brokenRead = async (name: string) => {
  const paths: Array<string> = []
  const theme = await themeOf__Name({
    extensions: [extensionBroken],
    name,
    textOf: async (path) => {
      paths.push(path)
      if (paths.length > 100) throw new Error(`${name} read ${paths.length} times, without end`)
      const text = filesBroken.get(path)
      if (text === undefined) throw new Error(`no file ${path}`)
      return text
    }
  })
  return { theme, paths }
}

test("a theme including itself, or one that includes it back, each file read once, the include back passed over: its own colours over the other's, its rules after; where it had been read without end, and the page never told its theme", async () => {
  expect(await brokenRead("Self")).toEqual({
    theme: { colors: { "editor.foreground": "#333333" }, tokenColors: [{ scope: "string", settings: { foreground: "#aa0000" } }] },
    paths: ["/ext/broken/themes/self.json"]
  })
  expect(await brokenRead("Ping")).toEqual({
    theme: {
      colors: { "editor.foreground": "#444444", "editor.background": "#ffffff" },
      tokenColors: [{ scope: "comment", settings: { foreground: "#00aa00" } }, { scope: "keyword", settings: { foreground: "#0000aa" } }]
    },
    paths: ["/ext/broken/themes/ping.json", "/ext/broken/themes/pong.json"]
  })
})

test("a theme read as far as it reads: its include not there, or not JSON, read as nothing, its own colours and rules kept; its own file not there, or not JSON, a theme of nothing of its own; its .tmTheme not there, no rules from it; where each had thrown, and the page was told no theme", async () => {
  expect((await brokenRead("Orphan")).theme).toEqual({ colors: { "editor.foreground": "#555555" }, tokenColors: [{ scope: "string", settings: { foreground: "#aa0000" } }] })
  expect((await brokenRead("Child Of Broken")).theme).toEqual({ colors: { "editor.foreground": "#666666" }, tokenColors: [] })
  expect((await brokenRead("Broken")).theme).toEqual({ colors: {}, tokenColors: [] })
  expect((await brokenRead("Gone")).theme).toEqual({ colors: {}, tokenColors: [] })
  expect((await brokenRead("Lost Classic")).theme).toEqual({ name: "Lost Classic", colors: { "editor.foreground": "#777777" }, tokenColors: [] })
})

test("the theme a setting names by an id VS Code has renamed found by its new one where a theme has it, as in this VS Code; by its old one where none does, as in an older VS Code, its themes keeping theirs; any other name as it's written; a name no theme installed has, old or new, the theme VS Code falls back to", () => {
  const extensionOf = (id: string) => extensionOf__Manifest({
    path: "/ext/defaults",
    manifest: {
      contributes: {
        themes: [
          { id, label: "%label%", path: "./theme.json" }
        ]
      }
    }
  })
  expect(settingsIdOf__Name({ extensions: [extensionOf("Dark Modern")], name: "Default Dark Modern", id_Fallback: "Dark 2026" })).toBe("Dark Modern")
  expect(settingsIdOf__Name({ extensions: [extensionOf("Dark 2026")], name: "VS Code Dark", id_Fallback: "Light 2026" })).toBe("Dark 2026")
  expect(settingsIdOf__Name({ extensions: [extensionOf("Default Dark Modern")], name: "Default Dark Modern", id_Fallback: "Dark 2026" })).toBe("Default Dark Modern")
  expect(settingsIdOf__Name({ extensions: [extensionOf("Monokai")], name: "Monokai", id_Fallback: "Dark 2026" })).toBe("Monokai")
  expect(settingsIdOf__Name({ extensions: [extensionOf("Dark 2026")], name: "Nowhere", id_Fallback: "Dark 2026" })).toBe("Dark 2026")
  expect(settingsIdOf__Name({ extensions: [extensionOf("Dark 2026")], name: "Default Dark Modern", id_Fallback: "Dark 2026" })).toBe("Dark 2026")
})

test("JSON with comments read as the JSON it holds: any value written with space, line comments and block comments between any two of its tokens, a comma left before some closing brackets, read back the same, its strings left as they are, slashes, stars, quotes and brackets in them too", () => {
  checkedFuzz({
    name: "jsonc",
    arbitrary: fc.tuple(
      fc.jsonValue(),
      fc.array(
        fc.nat({
          max: 64
        }),
        {
          minLength: 1,
          maxLength: 16
        }
      )
    ),
    predicate: ([
      value,
      picks
    ]) => {
      const text = jsoncOf__Value({
        value,
        picks
      })
      const text_Read = JSON.stringify(parsedOf__Jsonc({
        text
      }))
      if (text_Read !== JSON.stringify(value)) throw new Error(`${JSON.stringify(text)} read as ${text_Read}, not ${JSON.stringify(value)}`)
    },
    numRuns: 500
  })
  expect(parsedOf__Jsonc({ text: "{ \"a\": \"// not a comment, /* nor this */ ,]\" /* but this is */, }" })).toEqual({ a: "// not a comment, /* nor this */ ,]" })
})

const COLORTHEME__CUSTOMIZED = {
  colors: {
    "editor.foreground": "#dddddd"
  },
  tokenColors: [
    {
      scope: "comment",
      settings: {
        foreground: "#00aa00"
      }
    }
  ]
}

test("a theme named by a [Theme] key: by its id, or a * at its start, its end or both standing for the rest; another, not", () => {
  const isMatchOf = (scope: string) => isMatch__Scope_Theme({
    scope,
    id_Theme: "Default Dark Modern"
  })
  expect([
    "Default Dark Modern",
    "*Dark Modern",
    "Default Dark*",
    "*Dark*",
    "*"
  ].map(isMatchOf)).toEqual([
    true,
    true,
    true,
    true,
    true
  ])
  expect([
    "Dark Modern",
    "Default Dark",
    "*Light*",
    "Default Dark Modern*Extra",
    "default dark modern"
  ].map(isMatchOf)).toEqual([
    false,
    false,
    false,
    false,
    false
  ])
})

test("your customizations after the theme's own rules: each shorthand the scopes it stands for, a colour alone its foreground, a rule's settings kept to its colours and font style; then those for the theme by name, two keys naming it their lists joined, a key naming two themes one of them this", () => {
  const colorTheme = customizedOf__Theme({
    colorTheme: COLORTHEME__CUSTOMIZED,
    customizations: {
      numbers: "#0000ff",
      functions: {
        foreground: "#ff00ff",
        fontStyle: "italic",
        unknown: "dropped",
        background: 3
      },
      textMateRules: [
        {
          scope: [
            "markup.bold",
            "markup.heading"
          ],
          settings: {
            fontStyle: "bold"
          }
        }
      ],
      "[Light Modern][Fixture*]": {
        textMateRules: [
          {
            scope: "string",
            settings: {
              foreground: "#ffff00"
            }
          }
        ]
      },
      "[*Dark]": {
        comments: "#ff0000",
        textMateRules: [
          {
            scope: "constant",
            settings: {
              foreground: "#00ffff"
            }
          }
        ]
      },
      "[Other Theme]": {
        keywords: "#123456"
      }
    },
    id_Theme: "Fixture Dark"
  })
  expect(colorTheme.colors).toEqual(COLORTHEME__CUSTOMIZED.colors)
  expect(colorTheme.tokenColors).toEqual([
    { scope: "comment", settings: { foreground: "#00aa00" } },
    { scope: "constant.numeric", settings: { foreground: "#0000ff" } },
    { scope: "entity.name.function", settings: { foreground: "#ff00ff", fontStyle: "italic" } },
    { scope: "support.function", settings: { foreground: "#ff00ff", fontStyle: "italic" } },
    { scope: ["markup.bold", "markup.heading"], settings: { fontStyle: "bold" } },
    { scope: "comment", settings: { foreground: "#ff0000" } },
    { scope: "punctuation.definition.comment", settings: { foreground: "#ff0000" } },
    { scope: "string", settings: { foreground: "#ffff00" } },
    { scope: "constant", settings: { foreground: "#00ffff" } }
  ])
})

test("what isn't a customization passed over: no setting, an empty colour, a rule without a scope, without settings or with a scope that isn't text, a [Theme] key whose value isn't an object; the theme as it was", () => {
  expect(customizedOf__Theme({
    colorTheme: COLORTHEME__CUSTOMIZED,
    customizations: undefined,
    id_Theme: "Fixture Dark"
  })).toEqual(COLORTHEME__CUSTOMIZED)
  expect(customizedOf__Theme({
    colorTheme: COLORTHEME__CUSTOMIZED,
    customizations: {
      comments: "",
      strings: null,
      types: {
        unknown: "#ffffff"
      },
      textMateRules: [
        {
          settings: {
            foreground: "#ffffff"
          }
        },
        {
          scope: "string"
        },
        {
          scope: 3,
          settings: {
            foreground: "#ffffff"
          }
        },
        "string"
      ],
      "[Fixture Dark]": [
        "not an object"
      ]
    },
    id_Theme: "Fixture Dark"
  })).toEqual(COLORTHEME__CUSTOMIZED)
})
