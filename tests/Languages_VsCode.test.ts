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

test("JSON with comments read as the JSON it holds: any value written with a comment on every line and a comma before every closing bracket, read back the same, its strings left as they are, slashes and brackets in them too", () => {
  fc.assert(
    fc.property(
      fc.jsonValue(),
      (value) => {
        const text = JSON.stringify(value, null, 2)
          .replace(/([^[{,\s])(\n\s*[}\]])/g, "$1,$2")
          .replace(/\n/g, " // a comment, with \"quotes\" and ] and }\n")
        expect(JSON.stringify(parsedOf__Jsonc({ text }))).toBe(JSON.stringify(value))
      }
    ),
    {
      numRuns: 500
    }
  )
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
