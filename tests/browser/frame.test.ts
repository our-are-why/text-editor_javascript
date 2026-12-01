import {
  expect,
  mock,
  test
} from "bun:test"
import {
  mkdtemp,
  rm
} from "node:fs/promises"
import { tmpdir } from "node:os"
import { join } from "node:path"
import { chromium } from "playwright-core"
import { grammars } from "tm-grammars"
import { madeOf__Demo } from "../../scripts/demo.ts"
import {
  filesOf__Project,
  openedOf__Program,
  addressesOf__Program
} from "../../source/program/index.ts"
import {
  variablesOf__Scheme,
  meaningsOf__Manifest,
  colorsOf__Palette,
  pointsOf__Palette,
  SCHEMEMAP__KIND_WEBVIEW
} from "../../vscode/Palette_VsCode.ts"
import { STANDIN_VSCODE } from "../StandIn_VsCode.ts"

// doctor's page in VS Code's panel, the very panel the adapter writes, VS
// Code stood in for: its webview's API, whose answers come back as VS
// Code's extension sends them, from the bundled grammars and themes; and
// its theme, its colours on the panel's root and its kind on its body, as
// VS Code sets them. The panel answers the page's scheme itself, from those
// colours, and again as they change; everything else it passes to the
// extension, and the extension's answers to the page. The page's file
// drawn in the theme's syntax inks, its neutrals and doctor's palette as
// the theme colours them, dark; the theme changed to a light one, all of it
// again, light, what the dark one set and the light one doesn't taken
// away; typed in then, what's typed kept; a message neither the page's nor
// asked for, ignored; and a page nothing frames, plain text, as before

// VS Code's own module, stood in for as every test loading the adapter
// stands it in
mock.module(
  "vscode",
  () => STANDIN_VSCODE
)
const { htmlOf__Panel } = await import("../../vscode/Adapter.ts")

const dir_Demos = await mkdtemp(join(tmpdir(), "doctor-frame-"))
const dir_Demo = await madeOf__Demo({
  name_Sample: "retry",
  dir_Demos
})
const program = await openedOf__Program({
  dir_Project: dir_Demo,
  files: await filesOf__Project({
    dir_Project: dir_Demo
  }),
  path_First: "README.md",
  dir_Copies: join(dir_Demos, "copies"),
  port: 0
})
const addresses = addressesOf__Program({
  program,
  uri_Proxy: undefined
})
const dir_Modules = join(import.meta.dir, "..", "..", "node_modules")
const url_Page = `${addresses.page}&editor=file:retry.js&path=retry.js&frame=answers`
const server_Panel = Bun.serve({
  hostname: "127.0.0.1",
  port: 0,
  routes: {
    "/": new Response(
      htmlOf__Panel({
        url_Page,
        variableMap_Scheme: variablesOf__Scheme({
          meanings: meaningsOf__Manifest({
            manifest: {
              contributes: {
                colors: colorsOf__Palette({
                  points: pointsOf__Palette({
                    text_Css: await Bun.file(join(import.meta.dir, "..", "..", "source", "ui", "palette", "Palette.css")).text()
                  })
                })
              }
            }
          })
        }),
        schemeMap_Kind: SCHEMEMAP__KIND_WEBVIEW
      }),
      {
        headers: {
          "content-type": "text/html;charset=utf-8"
        }
      }
    )
  }
})

// VS Code's themes as the stand-in has them: the theme its grammars colour
// by, and the colours it sets on the panel, Dark Modern's and Light
// Modern's, doctor's indigo given its own shade in the dark one, as a theme
// may give it, and an input's edge the dark one alone has; a selection's
// ground in each, the light one giving its selected words their own ink, as
// high contrast does
const colorThemeOf = async (name: string) => await Bun.file(join(dir_Modules, "tm-themes", "themes", `${name}.json`)).json()
const THEMES_VSCODE = {
  dark: {
    kind: "vscode-dark",
    colorTheme: "dark-plus",
    variables: {
      "--vscode-editor-background": "#1f1f1f",
      "--vscode-editor-foreground": "#cccccc",
      "--vscode-editorLineNumber-foreground": "#6e7681",
      "--vscode-input-border": "#3c3c3c",
      "--vscode-editor-selectionBackground": "#264f78",
      "--vscode-editor-font-family": "\"Fira Code\", monospace",
      "--vscode-doctor-proposals": "#b8b5ff"
    }
  },
  light: {
    kind: "vscode-light",
    colorTheme: "light-plus",
    variables: {
      "--vscode-editor-background": "#ffffff",
      "--vscode-editor-foreground": "#3b3b3b",
      "--vscode-editorLineNumber-foreground": "#6e7681",
      "--vscode-editor-selectionBackground": "#ffffff",
      "--vscode-editor-selectionForeground": "#000000",
      "--vscode-editor-font-family": "\"Fira Code\", monospace",
      "--vscode-doctor-proposals": "#4b48c8"
    }
  }
}
let theme_VsCode: keyof typeof THEMES_VSCODE = "dark"
const asks_Extension: Array<string> = []

const browser = await chromium.launch({ executablePath: "/usr/bin/chromium" })
const tab = await browser.newPage({
  viewport: {
    width: 1280,
    height: 800
  }
})
const errors: Array<string> = []
tab.on("pageerror", (error) => errors.push(error.message))
tab.on("console", (message) => {
  if (message.type() === "error") errors.push(message.text())
})
// the extension: each ask the panel passes it answered, as the adapter's
// handlers would, from the bundled grammars and themes
await tab.exposeFunction("answerOf_Extension", async (asked: { kind: string, path?: string, scopeName?: string }) => {
  asks_Extension.push([asked.kind, asked.path ?? asked.scopeName ?? ""].join(" ").trim())
  if (asked.kind === "THEME") return { kind: "THEME", colorTheme: await colorThemeOf(THEMES_VSCODE[theme_VsCode].colorTheme) }
  if (asked.kind === "LANGUAGE") {
    const scopeName = ({ js: "source.js", md: "text.html.markdown" } as Record<string, string>)[asked.path?.split(".").at(-1) ?? ""]
    return { kind: "LANGUAGE", path: asked.path, language: scopeName === undefined ? { kind: "NONE" } : { kind: "GRAMMAR", scopeName } }
  }
  if (asked.kind === "GRAMMAR") {
    const grammar = grammars.find((each) => each.scopeName === asked.scopeName)
    return { kind: "GRAMMAR", scopeName: asked.scopeName, grammar: grammar === undefined ? { kind: "NONE" } : { kind: "FOUND", text: await Bun.file(join(dir_Modules, "tm-grammars", "grammars", `${grammar.name}.json`)).text(), path: `${grammar.name}.json` } }
  }
  return null
})
// the webview, the panel alone, not the page it frames: its API posting to
// the extension, whose answer comes back to the panel's window as VS Code
// sends it; and the theme's colours on the panel's root and its kind on its
// body, once there's a document to set them on
await tab.addInitScript((theme) => {
  if (window !== window.top) return
  const window_Panel = window as unknown as { acquireVsCodeApi: () => unknown, answerOf_Extension: (asked: unknown) => Promise<unknown> }
  window_Panel.acquireVsCodeApi = () => ({
    postMessage: async (asked: unknown) => {
      const answer = await window_Panel.answerOf_Extension(asked)
      if (answer !== null) window.postMessage(answer, "*")
    }
  })
  document.addEventListener("DOMContentLoaded", () => {
    for (const [name, value] of Object.entries(theme.variables)) document.documentElement.style.setProperty(name, value)
    document.body.dataset["vscodeThemeKind"] = theme.kind
  })
}, THEMES_VSCODE.dark)
await tab.goto(server_Panel.url.href)
const frame_Page = await (await tab.waitForSelector("iframe")).contentFrame()
if (frame_Page === null) throw new Error("no page in the panel")
await frame_Page.waitForSelector(".htmlView_editor [data-ink]")
// how the page's drawn: a word's ink, the editor's ground and font, the
// proposals' indigo, the colour scheme, the variables the frame set, the
// text's ink, and its selected words', as their highlight's drawn, and the
// contrast the page asks of its views
const drawnOf = () => frame_Page.evaluate(() => {
  const inkOf = (word: string) => {
    const element = [...document.querySelectorAll(".htmlView_editor [data-ink]")].find((each) => each.textContent === word)
    return element === undefined ? null : getComputedStyle(element).color
  }
  const editor = document.querySelector(".htmlView_editor")
  const text = document.querySelector(".htmlView_editor .text_htmlView")
  const probe = document.createElement("i")
  probe.style.color = "var(--accent_proposals_htmlView)"
  editor?.append(probe)
  const drawn = {
    inks: ["const", "// Retries a flaky async call, backing off each time, until it"].map(inkOf),
    ground: editor === null ? null : getComputedStyle(editor).backgroundColor,
    font: editor === null ? null : getComputedStyle(editor).fontFamily,
    indigo: getComputedStyle(probe).color,
    scheme: getComputedStyle(document.body).colorScheme,
    variables: [...document.body.style].filter((name) => name.startsWith("--view-")).toSorted(),
    ink_Text: text === null ? null : getComputedStyle(text).color,
    ink_Selected: text === null ? null : getComputedStyle(text, "::highlight(words_Selected_htmlView)").color,
    contrast: document.body.dataset["contrast"] ?? null
  }
  probe.remove()
  return drawn
})
await frame_Page.waitForFunction(() => document.body.style.getPropertyValue("--view-ground") !== "")
const drawn_Dark = await drawnOf()
const asks_Opened = [...asks_Extension]
// a line selected, in the editor as it's made, and again once it's made
// anew; the page's highlight of selected words holding, each time, the
// words selected, as it then holds them
const selectedOf = async () => {
  await frame_Page.click(".htmlView_editor .line_htmlView >> nth=3")
  await frame_Page.press(".htmlView_editor .input_htmlView", "Home")
  await frame_Page.press(".htmlView_editor .input_htmlView", "Shift+End")
  await frame_Page.evaluate(() => window.settled())
  return await frame_Page.evaluate(() => [...(CSS.highlights.get("words_Selected_htmlView") ?? [])].map((range) => range instanceof Range ? range.toString() : "").join(""))
}
const selected_Dark = await selectedOf()
// the theme changed in VS Code: its colours and kind on the panel, and the
// extension telling the page the theme its grammars colour by
theme_VsCode = "light"
await tab.evaluate(async (theme) => {
  for (const name of [...document.documentElement.style].filter((each) => each.startsWith("--vscode-"))) document.documentElement.style.removeProperty(name)
  for (const [name, value] of Object.entries(theme.variables)) document.documentElement.style.setProperty(name, value)
  document.body.dataset["vscodeThemeKind"] = theme.kind
}, THEMES_VSCODE.light)
await tab.evaluate(async (colorTheme) => window.postMessage({ kind: "THEME", colorTheme }, "*"), await colorThemeOf("light-plus"))
await frame_Page.waitForFunction(() => {
  const element = [...document.querySelectorAll(".htmlView_editor [data-ink]")].find((each) => each.textContent === "const")
  return element !== undefined && getComputedStyle(element).color === "rgb(0, 0, 255)" && getComputedStyle(document.body).colorScheme === "light"
}, undefined, { timeout: 5000 })
const drawn_Light = await drawnOf()
const selected_Light = await selectedOf()
await tab.evaluate(() => window.postMessage({ kind: "NOT_THE_PAGES" }, "*"))
await frame_Page.click(".htmlView_editor .line_htmlView")
await tab.keyboard.press("Control+Home")
await tab.keyboard.type("// typed\n")
await frame_Page.evaluate(() => window.settled())
await program.settled()
const text_Typed = await Bun.file(join(dir_Demo, "retry.js")).text()
// VS Code's theme changed to high contrast, and to its light one, its kind
// on the panel; the page's colour scheme and contrast as the panel says
// them for it
const schemedOf = async (kind: string) => {
  await tab.evaluate((kind) => {
    document.body.dataset["vscodeThemeKind"] = kind
  }, kind)
  await frame_Page.waitForFunction((kind) => document.body.dataset["contrast"] === "more" && getComputedStyle(document.body).colorScheme === (kind === "vscode-high-contrast" ? "dark" : "light"), kind, { timeout: 5000 }).catch(() => {})
  return await frame_Page.evaluate(() => `${getComputedStyle(document.body).colorScheme} ${document.body.dataset["contrast"] ?? null}`)
}
const scheme_High = await schemedOf("vscode-high-contrast")
const scheme_High_Light = await schemedOf("vscode-high-contrast-light")
const tab_Alone = await browser.newPage()
await tab_Alone.goto(`${addresses.page}&path=retry.js`)
await tab_Alone.waitForSelector(".htmlView_editor .line_htmlView")
const count_Inked_Alone = await tab_Alone.evaluate(() => document.querySelectorAll(".htmlView_editor [data-ink]").length)
// the contrast a page nothing frames asks of its views, as the system asks:
// for none, for more contrast, and forcing its colours
const contrastOf__Alone = async (contrast: "more" | "no-preference") => {
  await tab_Alone.waitForFunction((contrast) => document.body.dataset["contrast"] === contrast, contrast, { timeout: 5000 }).catch(() => {})
  return await tab_Alone.evaluate(() => document.body.dataset["contrast"] ?? null)
}
const contrast_Alone = await contrastOf__Alone("no-preference")
await tab_Alone.emulateMedia({
  contrast: "more"
})
const contrast_Alone_More = await contrastOf__Alone("more")
await tab_Alone.emulateMedia({
  contrast: "no-preference"
})
const contrast_Alone_Less = await contrastOf__Alone("no-preference")
await tab_Alone.emulateMedia({
  forcedColors: "active"
})
const contrast_Alone_Forced = await contrastOf__Alone("more")
await browser.close()
await server_Panel.stop(true)
await program.stop()
await rm(
  dir_Demos,
  {
    recursive: true
  }
)

test("in VS Code's panel, the page's scheme answered by the panel itself, never the extension; its theme, its file's language and that language's grammar by the extension", () => {
  expect(asks_Opened.slice(0, 2)).toEqual(["THEME", "LANGUAGE retry.js"])
  expect(asks_Opened).toContain("GRAMMAR source.js")
  expect(asks_Extension.some((ask) => ask.startsWith("SCHEME"))).toBe(false)
})

test("drawn as VS Code's dark theme colours it: the file's syntax in its inks, the editor's ground and font, doctor's indigo the theme's own shade of it, dark; its selected words their own colours, as the theme gives them no ink", () => {
  expect(drawn_Dark).toEqual({
    inks: ["rgb(86, 156, 214)", "rgb(106, 153, 85)"],
    ground: "rgb(31, 31, 31)",
    font: "\"Fira Code\", monospace",
    indigo: "rgb(184, 181, 255)",
    scheme: "dark",
    variables: ["--view-font", "--view-ground", "--view-gutter-ink", "--view-ink", "--view-input-edge", "--view-proposals-accent", "--view-selection"],
    ink_Text: drawn_Dark.ink_Text,
    ink_Selected: drawn_Dark.ink_Text,
    contrast: "no-preference"
  })
  expect(drawn_Dark.ink_Text).not.toBeNull()
})

test("the theme changed to a light one: all of it again, light, what the dark theme set and the light one doesn't taken away, its selection and its selected words' ink, black on its white selection, as the light one gives them, taken by the words' highlight; typed in then, what's typed kept; a message neither the page's nor asked for ignored", () => {
  expect(drawn_Light).toEqual({
    inks: ["rgb(0, 0, 255)", "rgb(0, 128, 0)"],
    ground: "rgb(255, 255, 255)",
    font: "\"Fira Code\", monospace",
    indigo: "rgb(75, 72, 200)",
    scheme: "light",
    variables: ["--view-font", "--view-ground", "--view-gutter-ink", "--view-ink", "--view-proposals-accent", "--view-selection", "--view-selection-ink"],
    ink_Text: drawn_Light.ink_Text,
    ink_Selected: "rgb(0, 0, 0)",
    contrast: "no-preference"
  })
  expect(drawn_Light.ink_Text).not.toBe("rgb(0, 0, 0)")
  expect(text_Typed.startsWith("// typed\n// Retries a flaky async call")).toBe(true)
  expect(errors).toEqual([])
})

test("the page's highlight of selected words holding a line selected, and once the theme's made the editor anew, that line alone, none of the editor that's gone", () => {
  expect(selected_Dark).toBe("const ATTEMPTS = 5;")
  expect(selected_Light).toBe(selected_Dark)
})

test("VS Code's theme changed to high contrast, then to its light one: the page dark, then light, as the panel says, asking its views for more contrast both times, doctor's high contrast", () => {
  expect([
    scheme_High,
    scheme_High_Light
  ]).toEqual([
    "dark more",
    "light more"
  ])
})

test("a page nothing frames asks its views for the contrast the system asks for: none, more where it asks for more contrast, none again as it stops, more where it forces its colours", () => {
  expect([
    contrast_Alone,
    contrast_Alone_More,
    contrast_Alone_Less,
    contrast_Alone_Forced
  ]).toEqual([
    "no-preference",
    "more",
    "no-preference",
    "more"
  ])
})

test("a page nothing frames draws its file as plain text, as before", () => {
  expect(count_Inked_Alone).toBe(0)
})
