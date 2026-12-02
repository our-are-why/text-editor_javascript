import {
  mock,
  test
} from "bun:test"
import fc from "fast-check"
import {
  mkdtemp,
  mkdir,
  rm,
  writeFile
} from "node:fs/promises"
import { tmpdir } from "node:os"
import { join } from "node:path"
import {
  STANDIN_VSCODE,
  configured,
  defaulted,
  languaged,
  keptOf__StandIn,
  restored__StandIn
} from "./StandIn_VsCode.ts"
import { checkedFuzz_Async } from "./fuzzing.ts"
import { jsoncOf__Value } from "./jsonc.ts"

// what doctor's page asks VS Code's adapter, answered from the extensions
// installed and your settings, VS Code stood in for, as tests/Adapter.test.ts
// stands it in: extensions drawn at random, each a folder of its own, its
// manifest contributing themes, by an id or only a label, and grammars, for
// a language or none, among contributions VS Code wouldn't read as either;
// its themes' files written as VS Code's are, JSON with comments, one maybe
// including another of the extension's, itself, one that includes it back,
// or one that isn't there, now and then a file that isn't JSON, and a theme
// contributed whose file isn't there; your settings naming a theme, by an
// id, an old id VS Code has renamed, a label, or one none installed has,
// followed or not as your system's light or dark; the window's theme of any
// kind; and your token colour customizations, shorthands, rules and [Theme]
// keys, or any JSON at all, as a setting may hold anything. Then the page's
// asks, its theme, a file's language, a grammar by its scope name. What must
// hold: each ask answered, once, as asked, within two seconds, and nothing
// thrown, whatever its themes' files; the theme a setting names exactly,
// where it's found by that alone and not followed as light or dark, told
// with its own colours over those of the theme it includes, or, its file not
// read, none of its own; your comments' colour, set for every theme, told
// after all the theme's own rules; a language told the first grammar
// contributed for it, or none; a grammar told the file contributed for its
// scope name, read whole, or none

mock.module(
  "vscode",
  () => STANDIN_VSCODE
)
const { HANDLERMAP__ASKED_FRAME } = await import("../vscode/Adapter.ts")

// a theme's file: its name, the file of the extension's it includes, if
// any, one past its last being one not there, its colours and its token
// colours; and whether it's written whole, or as what isn't JSON
interface _Theme_Drawn_ {
  name: string | null
  include: number | null
  colors: Record<string, string>
  tokenColors: Array<_Rule_Drawn_>
  isWhole: boolean
}

interface _Rule_Drawn_ {
  scope: string
  settings: {
    foreground: string
  }
}

// an extension: its themes and grammars, each naming one of its files, and
// contributions VS Code wouldn't read as either
interface _Extension_Drawn_ {
  themes: Array<_ThemeContributed_Drawn_>
  grammars: Array<_GrammarContributed_Drawn_>
  junk: Array<unknown>
  files_Theme: Array<_Theme_Drawn_>
  picks: Array<number>
}

interface _ThemeContributed_Drawn_ {
  id: string | null
  label: string
  file: number
}

interface _GrammarContributed_Drawn_ {
  language: string | null
  scopeName: string
  file: number
}

type _Ask_Drawn_ = _THEME_Ask_Drawn_ | _LANGUAGE_Ask_Drawn_ | _GRAMMAR_Ask_Drawn_

interface _THEME_Ask_Drawn_ {
  kind: "THEME"
}

interface _LANGUAGE_Ask_Drawn_ {
  kind: "LANGUAGE"
  id_Language: string
}

interface _GRAMMAR_Ask_Drawn_ {
  kind: "GRAMMAR"
  scopeName: string
}

interface _Adapted_Drawn_ {
  extensions: Array<_Extension_Drawn_>
  name_Theme: string
  isDetected: boolean
  kind_Theme: number
  customizations: unknown
  asks: Array<_Ask_Drawn_>
}

const countFiles = 3

const colorsDrawn = fc.constantFrom(
  "#111111",
  "#aa0000",
  "#00aa00"
)

const themesFile = fc.array(
  fc.record({
    name: fc.option(fc.constantFrom(
      "Fancy",
      "Plain"
    )),
    include: fc.option(fc.nat({
      max: countFiles
    })),
    colors: fc.dictionary(
      fc.constantFrom(
        "editor.foreground",
        "editor.background",
        "focusBorder"
      ),
      colorsDrawn
    ),
    tokenColors: fc.array(
      fc.record({
        scope: fc.constantFrom(
          "comment",
          "string",
          "keyword"
        ),
        settings: fc.record({
          foreground: colorsDrawn
        })
      }),
      {
        maxLength: 2
      }
    ),
    isWhole: fc.oneof(
      {
        weight: 4,
        arbitrary: fc.constant(true)
      },
      {
        weight: 1,
        arbitrary: fc.constant(false)
      }
    )
  }),
  {
    minLength: countFiles,
    maxLength: countFiles
  }
)

const extensionsDrawn = fc.array(
  fc.record({
    themes: fc.array(
      fc.record({
        id: fc.option(fc.constantFrom(
          "Dark Modern",
          "Light Modern",
          "Fancy",
          "Dark 2026"
        )),
        label: fc.constantFrom(
          "Fancy",
          "%label%",
          "Dark Modern",
          "Plain"
        ),
        file: fc.nat({
          max: countFiles
        })
      }),
      {
        maxLength: 3
      }
    ),
    grammars: fc.array(
      fc.record({
        language: fc.option(fc.constantFrom(
          "javascript",
          "markdown"
        )),
        scopeName: fc.constantFrom(
          "source.js",
          "text.md",
          "source.x"
        ),
        file: fc.nat({
          max: countFiles - 1
        })
      }),
      {
        maxLength: 3
      }
    ),
    junk: fc.array(
      fc.jsonValue({
        maxDepth: 2
      }),
      {
        maxLength: 2
      }
    ),
    files_Theme: themesFile,
    picks: fc.array(
      fc.nat({
        max: 64
      }),
      {
        minLength: 1,
        maxLength: 8
      }
    )
  }),
  {
    minLength: 1,
    maxLength: 2
  }
)

const colorsCustomized = fc.constantFrom(
  "#ff0000",
  "#0000ff"
)

const valuesCustomization = fc.oneof(
  fc.oneof(
    colorsCustomized,
    fc.constant("")
  ),
  fc.record({
    foreground: fc.oneof(
      colorsCustomized,
      fc.constant(5)
    ),
    fontStyle: fc.constantFrom(
      "bold",
      ""
    )
  }),
  fc.array(
    fc.record({
      scope: fc.oneof(
        fc.constantFrom(
          "string",
          "comment"
        ),
        fc.array(
          fc.constantFrom(
            "string",
            "keyword"
          ),
          {
            maxLength: 2
          }
        )
      ),
      settings: fc.record({
        foreground: colorsCustomized
      })
    }),
    {
      maxLength: 2
    }
  ),
  fc.jsonValue({
    maxDepth: 1
  })
)

const keysCustomization = fc.constantFrom(
  "comments",
  "strings",
  "keywords",
  "numbers",
  "textMateRules"
)

const customizationsDrawn = fc.oneof(
  fc.dictionary(
    fc.oneof(
      keysCustomization,
      fc.constantFrom(
        "[Fancy]",
        "[Dark*]",
        "[*Modern]",
        "[Dark Modern][Fancy]"
      )
    ),
    fc.oneof(
      valuesCustomization,
      fc.dictionary(
        keysCustomization,
        valuesCustomization,
        {
          maxKeys: 3
        }
      )
    ),
    {
      maxKeys: 4
    }
  ),
  fc.jsonValue({
    maxDepth: 2
  })
)

const asksDrawn = fc.array(
  fc.oneof(
    fc.constant<_Ask_Drawn_>({
      kind: "THEME"
    }),
    fc.record({
      kind: fc.constant("LANGUAGE" as const),
      id_Language: fc.constantFrom(
        "javascript",
        "markdown",
        "plaintext"
      )
    }),
    fc.record({
      kind: fc.constant("GRAMMAR" as const),
      scopeName: fc.constantFrom(
        "source.js",
        "text.md",
        "source.x",
        "source.none"
      )
    })
  ),
  {
    minLength: 1,
    maxLength: 4
  }
)

const adaptedsDrawn: fc.Arbitrary<_Adapted_Drawn_> = fc.record({
  extensions: extensionsDrawn,
  name_Theme: fc.constantFrom(
    "Dark Modern",
    "Default Dark Modern",
    "Light Modern",
    "Fancy",
    "%label%",
    "Plain",
    "Nowhere"
  ),
  isDetected: fc.boolean(),
  kind_Theme: fc.integer({
    min: 1,
    max: 4
  }),
  customizations: customizationsDrawn,
  asks: asksDrawn
})

interface _Api___adaptedIn__Folder_ {
  adapted: _Adapted_Drawn_
  dir: string
}

// a run: the extensions written in their folders and installed, your
// settings set, and each ask answered, held to what must hold
async function adaptedIn__Folder({
  adapted,
  dir
}: _Api___adaptedIn__Folder_): Promise<void> {
  const extensions = []
  for (const [
    index_Extension,
    extension
  ] of adapted.extensions.entries()) {
    const path = join(
      dir,
      `extension-${index_Extension}`
    )
    await mkdir(
      join(
        path,
        "themes"
      ),
      {
        recursive: true
      }
    )
    await mkdir(
      join(
        path,
        "syntaxes"
      ),
      {
        recursive: true
      }
    )
    for (const [
      index,
      theme
    ] of extension.files_Theme.entries()) {
      await writeFile(
        join(
          path,
          "themes",
          `t${index}.json`
        ),
        (theme.isWhole ? "" : "not JSON ") + jsoncOf__Value({
          value: {
            ...theme.name === null
              ? {}
              : {
                name: theme.name
              },
            ...theme.include === null
              ? {}
              : {
                include: `./t${theme.include}.json`
              },
            colors: theme.colors,
            tokenColors: theme.tokenColors
          },
          picks: [
            index,
            ...extension.picks
          ]
        })
      )
      await writeFile(
        join(
          path,
          "syntaxes",
          `g${index}.json`
        ),
        `{"scopeName": "grammar ${index_Extension}.${index}"}`
      )
    }
    extensions.push({
      extensionPath: path,
      packageJSON: {
        contributes: {
          themes: [
            ...extension.themes.map((theme) => ({
              ...theme.id === null
                ? {}
                : {
                  id: theme.id
                },
              label: theme.label,
              path: `./themes/t${theme.file}.json`
            })),
            ...extension.junk
          ],
          grammars: [
            ...extension.grammars.map((grammar) => ({
              ...grammar.language === null
                ? {}
                : {
                  language: grammar.language
                },
              scopeName: grammar.scopeName,
              path: `./syntaxes/g${grammar.file}.json`
            })),
            ...extension.junk
          ]
        }
      }
    })
  }
  STANDIN_VSCODE.extensions.all = extensions
  STANDIN_VSCODE.window.activeColorTheme.kind = adapted.kind_Theme
  configured(
    "workbench.colorTheme",
    adapted.name_Theme
  )
  configured(
    "window.autoDetectColorScheme",
    adapted.isDetected
  )
  configured(
    "editor.tokenColorCustomizations",
    adapted.customizations
  )
  defaulted(
    "workbench.preferredDarkColorTheme",
    "Dark Modern"
  )
  defaulted(
    "workbench.preferredLightColorTheme",
    "Light Modern"
  )
  defaulted(
    "workbench.preferredHighContrastColorTheme",
    "Dark 2026"
  )
  defaulted(
    "workbench.preferredHighContrastLightColorTheme",
    "Plain"
  )
  const folder = {
    uri: {
      fsPath: dir
    }
  }
  for (const ask of adapted.asks) {
    const posted: Array<Record<string, unknown>> = []
    const panel = {
      webview: {
        postMessage: async (message: Record<string, unknown>) => {
          posted.push(message)
          return true
        }
      },
      onDidDispose: () => ({
        dispose: () => {}
      })
    }
    const asked = askedOf__Drawn({
      ask,
      dir
    })
    await boundedOf(HANDLERMAP__ASKED_FRAME[ask.kind]({
      panel: panel as never,
      folder: folder as never,
      asked_Frame: asked as never
    }))
    const told = posted[0]
    if (posted.length !== 1 || told?.["kind"] !== ask.kind) throw new Error(`asked ${JSON.stringify(asked)}, the page was told ${JSON.stringify(posted).slice(
      0,
      300
    )}`)
    heldOf__Told({
      adapted,
      ask,
      told,
      dir
    })
  }
}

interface _Api___askedOf__Drawn_ {
  ask: _Ask_Drawn_
  dir: string
}

// what the page asks, as it asks it; a file's language set where VS Code
// would give it
function askedOf__Drawn({
  ask,
  dir
}: _Api___askedOf__Drawn_): Record<string, unknown> {
  if (ask.kind === "LANGUAGE") {
    languaged(
      join(
        dir,
        "file.x"
      ),
      ask.id_Language
    )
    return {
      kind: "LANGUAGE",
      path: "file.x"
    }
  }
  if (ask.kind === "GRAMMAR") {
    return {
      kind: "GRAMMAR",
      scopeName: ask.scopeName
    }
  }
  return {
    kind: "THEME"
  }
}

interface _Api___heldOf__Told_ {
  adapted: _Adapted_Drawn_
  ask: _Ask_Drawn_
  told: Record<string, unknown>
  dir: string
}

// what the page's told held to what must hold of it
function heldOf__Told({
  adapted,
  ask,
  told,
  dir
}: _Api___heldOf__Told_): void {
  const grammars = adapted.extensions.flatMap((
    extension,
    index_Extension
  ) => extension.grammars.map((grammar) => ({
    ...grammar,
    path: join(
      dir,
      `extension-${index_Extension}`,
      "syntaxes",
      `g${grammar.file}.json`
    ),
    text: `{"scopeName": "grammar ${index_Extension}.${grammar.file}"}`
  })))
  if (ask.kind === "LANGUAGE") {
    const grammar = grammars.find((grammar_Each) => grammar_Each.language === ask.id_Language)
    const language_Expected = grammar === undefined
      ? {
        kind: "NONE"
      }
      : {
        kind: "GRAMMAR",
        scopeName: grammar.scopeName
      }
    if (JSON.stringify(told["language"]) !== JSON.stringify(language_Expected) || told["path"] !== "file.x") throw new Error(`a file in ${ask.id_Language} was told ${JSON.stringify(told)}, not ${JSON.stringify(language_Expected)}`)
    return
  }
  if (ask.kind === "GRAMMAR") {
    const grammar = grammars.find((grammar_Each) => grammar_Each.scopeName === ask.scopeName)
    const grammar_Expected = grammar === undefined
      ? {
        kind: "NONE"
      }
      : {
        kind: "FOUND",
        text: grammar.text,
        path: grammar.path
      }
    if (JSON.stringify(told["grammar"]) !== JSON.stringify(grammar_Expected) || told["scopeName"] !== ask.scopeName) throw new Error(`the grammar ${ask.scopeName} was told ${JSON.stringify(told)}, not ${JSON.stringify(grammar_Expected)}`)
    return
  }
  const colorTheme = told["colorTheme"] as {
    colors?: Record<string, string>
    tokenColors?: Array<unknown>
  }
  const tokenColors = colorTheme.tokenColors ?? []
  const contributeds = adapted.extensions.flatMap((extension) => extension.themes.map((theme) => ({
    key: theme.id ?? theme.label,
    file: extension.files_Theme[theme.file]
  })))
  const named = contributeds.filter((contributed) => contributed.key === adapted.name_Theme)
  const isNamed_Alone = !adapted.isDetected && named.length > 0 && !(adapted.name_Theme in renamedThemes)
  const file_Named = named[0]?.file
  if (isNamed_Alone && (file_Named === undefined || !file_Named.isWhole) && Object.keys(colorTheme.colors ?? {}).length > 0) throw new Error(`the theme ${adapted.name_Theme}, its file not read, was told colours of its own, ${JSON.stringify(colorTheme.colors)}`)
  if (isNamed_Alone && file_Named !== undefined && file_Named.isWhole) {
    for (const [
      key,
      color
    ] of Object.entries(file_Named.colors)) {
      if (colorTheme.colors?.[key] !== color) throw new Error(`the theme ${adapted.name_Theme} was told with ${key} ${JSON.stringify(colorTheme.colors?.[key])}, not its own ${color}`)
    }
    if (file_Named.include === null && JSON.stringify(tokenColors.slice(
      0,
      file_Named.tokenColors.length
    )) !== JSON.stringify(file_Named.tokenColors)) throw new Error(`the theme ${adapted.name_Theme} was told rules ${JSON.stringify(tokenColors.slice(
      0,
      4
    ))}, not starting with its own ${JSON.stringify(file_Named.tokenColors)}`)
  }
  const customizations = adapted.customizations
  const comments = typeof customizations === "object" && customizations !== null && !Array.isArray(customizations) ? (customizations as Record<string, unknown>)["comments"] : undefined
  if (typeof comments === "string" && comments !== "") {
    const index_Comment = tokenColors.findIndex((tokenColor) => JSON.stringify(tokenColor) === JSON.stringify({
      scope: "comment",
      settings: {
        foreground: comments
      }
    }))
    if (index_Comment === -1) throw new Error(`your comments' colour, ${comments}, wasn't told: ${JSON.stringify(tokenColors).slice(
      0,
      300
    )}`)
    if (tokenColors.slice(
      0,
      index_Comment
    ).some(isCustomized) || !tokenColors.slice(index_Comment).every(isCustomized)) throw new Error(`the theme's own rules weren't all told before your customizations: ${JSON.stringify(tokenColors).slice(
      0,
      300
    )}`)
  }
}

// the ids VS Code has renamed, found by their new ones, as the adapter finds
// them, so a setting saying one isn't held to the theme by that name
const renamedThemes = {
  "Default Dark Modern": "Dark Modern"
}

// whether a rule's one your customizations made, as no theme's own here is
// in any of their colours
function isCustomized(
  tokenColor: unknown
): boolean {
  const text = JSON.stringify(tokenColor)
  return ![
    "#111111",
    "#aa0000",
    "#00aa00"
  ].some((color) => text.includes(color))
}

// a promise, or a failure saying an ask wasn't answered in two seconds
async function boundedOf(
  promise: Promise<void>
): Promise<void> {
  let timer: ReturnType<typeof setTimeout> | undefined
  try {
    await Promise.race([
      promise,
      new Promise<never>((
        _resolve,
        reject
      ) => {
        timer = setTimeout(
          () => reject(new Error("an ask wasn't answered in two seconds")),
          2000
        )
      })
    ])
  } finally {
    clearTimeout(timer)
  }
}

test("whatever extensions are installed and whatever your settings say, every ask of the page's answered, once, as asked: the theme a setting names with its own colours, your customizations after its rules, a language its first grammar, a grammar its file", async () => {
  const kept = keptOf__StandIn()
  try {
    await checkedFuzz_Async({
      name: "adapted",
      arbitrary: adaptedsDrawn,
      predicate: async (adapted) => {
        const dir = await mkdtemp(join(
          tmpdir(),
          "doctor-adapted-"
        ))
        try {
          await adaptedIn__Folder({
            adapted,
            dir
          })
        } finally {
          await rm(
            dir,
            {
              recursive: true,
              force: true
            }
          )
        }
      },
      numRuns: 100,
      cost_Run: 5
    })
  } finally {
    restored__StandIn(kept)
  }
}, 600_000)
