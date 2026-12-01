import {
  expect,
  mock,
  test
} from "bun:test"
import {
  mkdtemp,
  rm,
  writeFile,
  mkdir
} from "node:fs/promises"
import { tmpdir } from "node:os"
import { join } from "node:path"
import {
  STANDIN_VSCODE,
  configured,
  defaulted,
  themeChanged
} from "./StandIn_VsCode.ts"

// VS Code's adapter telling the page the theme its grammars colour by, VS
// Code stood in for, an extension written for the test contributing it:
// the theme your settings set, workbench.colorTheme, by the id VS Code
// finds it by, with your token colour customizations after its own rules,
// those for every theme and those for it by that id; told again as the
// theme changes and as the customizations do, not as another setting does;
// no more once the panel's gone; and a setting naming a theme none
// installed has, VS Code's own theme of the kind it draws, its default

mock.module(
  "vscode",
  () => STANDIN_VSCODE
)
const {
  HANDLERMAP__ASKED_FRAME,
  listenedFor__Theme
} = await import("../vscode/Adapter.ts")

const dir_Extension = await mkdtemp(join(tmpdir(), "doctor-adapter-"))
await mkdir(join(dir_Extension, "themes"))
await writeFile(join(dir_Extension, "themes", "fixture.json"), JSON.stringify({
  colors: {
    "editor.foreground": "#dddddd",
    "editor.background": "#111111"
  },
  tokenColors: [
    {
      scope: "comment",
      settings: {
        foreground: "#00aa00"
      }
    }
  ]
}))
await writeFile(join(dir_Extension, "themes", "light.json"), JSON.stringify({
  tokenColors: [
    {
      scope: "comment",
      settings: {
        foreground: "#aa0000"
      }
    }
  ]
}))
STANDIN_VSCODE.extensions.all = [
  {
    extensionPath: dir_Extension,
    packageJSON: {
      contributes: {
        themes: [
          {
            id: "Dark Modern",
            label: "%fixture%",
            path: "./themes/fixture.json"
          },
          {
            id: "Light Modern",
            label: "%light%",
            path: "./themes/light.json"
          }
        ]
      }
    }
  }
]
configured("workbench.colorTheme", "Default Dark Modern")
configured("window.autoDetectColorScheme", false)
defaulted("workbench.preferredDarkColorTheme", "Dark Modern")
defaulted("workbench.preferredLightColorTheme", "Light Modern")

// a panel as the adapter has one: what's posted to its page kept, and its
// disposal told to those waiting on it
const posted: Array<{ kind: string, colorTheme?: { tokenColors?: Array<unknown> } }> = []
const disposals: Array<() => void> = []
const panel = {
  webview: {
    postMessage: async (message: { kind: string }) => {
      posted.push(message)
      return true
    }
  },
  onDidDispose: (listener: () => void) => {
    disposals.push(listener)
    return {
      dispose: () => {}
    }
  }
}
const folder = {
  uri: {
    fsPath: dir_Extension
  }
}
// the theme the page was last told
const toldOf = () => posted.filter((message) => message.kind === "THEME").at(-1)?.colorTheme?.tokenColors
// each time the adapter sets about telling the page the theme, counted as
// it does, as a change it hears of decides it there and then, and the
// telling's own promise kept, to wait on it, not on a guess at its time
const theme_Telling = HANDLERMAP__ASKED_FRAME.THEME
let count_Telling = 0
let telling: Promise<void> = Promise.resolve()
HANDLERMAP__ASKED_FRAME.THEME = (api_Handler) => {
  count_Telling += 1
  telling = theme_Telling(api_Handler)
  return telling
}

configured("editor.tokenColorCustomizations", {
  comments: "#ff0000",
  "[Dark*]": {
    textMateRules: [
      {
        scope: "string",
        settings: {
          foreground: "#ffff00"
        }
      }
    ]
  },
  "[Default Dark Modern]": {
    numbers: "#0000ff"
  }
})
await HANDLERMAP__ASKED_FRAME.THEME({
  panel: panel as never,
  folder: folder as never,
  asked_Frame: {
    kind: "THEME"
  }
})
const told_Asked = toldOf()
listenedFor__Theme({
  panel: panel as never,
  folder: folder as never
})
const count_Listening = count_Telling
configured("editor.fontSize", 15)
const count_Unrelated = count_Telling
configured("editor.tokenColorCustomizations", {
  keywords: {
    foreground: "#123456",
    fontStyle: "bold"
  }
})
const count_Customized = count_Telling
await telling
const told_Customized = toldOf()
themeChanged()
const count_Themed = count_Telling
await telling
for (const dispose of disposals) dispose()
configured("editor.tokenColorCustomizations", {})
themeChanged()
const count_Disposed = count_Telling
configured("workbench.colorTheme", "Nowhere Theme")
configured("editor.tokenColorCustomizations", {
  "[Dark Modern]": {
    comments: "#ff0000"
  }
})
const toldFallenBackOf = async () => {
  await HANDLERMAP__ASKED_FRAME.THEME({
    panel: panel as never,
    folder: folder as never,
    asked_Frame: {
      kind: "THEME"
    }
  })
  return toldOf()
}
const told_Dark = await toldFallenBackOf()
STANDIN_VSCODE.window.activeColorTheme.kind = STANDIN_VSCODE.ColorThemeKind.Light
const told_Light = await toldFallenBackOf()
STANDIN_VSCODE.window.activeColorTheme.kind = STANDIN_VSCODE.ColorThemeKind.Dark
await rm(
  dir_Extension,
  {
    recursive: true
  }
)

test("the page told the theme your settings set, by its old id, Default Dark Modern, VS Code's Dark Modern now; your customizations after its own rules: for every theme, and for it by its id, a * standing for the rest of it; by its old id, not, as VS Code doesn't", () => {
  expect(told_Asked).toEqual([
    { scope: "comment", settings: { foreground: "#00aa00" } },
    { scope: "comment", settings: { foreground: "#ff0000" } },
    { scope: "punctuation.definition.comment", settings: { foreground: "#ff0000" } },
    { scope: "string", settings: { foreground: "#ffff00" } }
  ])
})

test("told again as the customizations change, not as another setting does; and as the theme changes", () => {
  expect(count_Unrelated).toBe(count_Listening)
  expect(count_Customized).toBe(count_Listening + 1)
  expect(told_Customized?.slice(1)).toEqual([
    "keyword - keyword.operator",
    "keyword.control",
    "storage",
    "storage.type"
  ].map((scope) => ({ scope, settings: { foreground: "#123456", fontStyle: "bold" } })))
  expect(count_Themed).toBe(count_Customized + 1)
})

test("the panel gone, the page told nothing more", () => {
  expect(count_Disposed).toBe(count_Themed)
})

test("a setting naming a theme none installed has: VS Code's own theme of the kind it draws, as VS Code falls back to it, your customizations for that theme by its id; dark, then light", () => {
  expect(told_Dark).toEqual([
    { scope: "comment", settings: { foreground: "#00aa00" } },
    { scope: "comment", settings: { foreground: "#ff0000" } },
    { scope: "punctuation.definition.comment", settings: { foreground: "#ff0000" } }
  ])
  expect(told_Light).toEqual([
    { scope: "comment", settings: { foreground: "#aa0000" } }
  ])
})
