import {
  expect,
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

// doctor's page framed as VS Code's panel frames it, by a page of another
// origin, told it answers for languages: asked the theme, the file's
// language and each grammar, it answers from the bundled grammars and
// themes, as VS Code answers from those installed. The page's file drawn in
// the theme's inks; the theme changed, the editor made again in the new
// one's; typed in then, what's typed kept; and a page nothing frames, plain
// text, as before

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
const url_Page = `${addresses.page}&editor=file:retry.js&path=retry.js&host=vscode&languages=frame`

// the frame: its page, the page it frames in it, answering what it's asked,
// keeping each ask; and the grammars and themes it answers from
const html_Frame = `<!doctype html>
<html lang="en">
  <head>
    <link rel="icon" href="data:," />
  </head>
  <body style="margin: 0">
    <iframe id="page" src="${url_Page}" style="width: 1200px; height: 760px; border: 0"></iframe>
    <script>
      const element_Page = document.getElementById("page")
      const told = (message) => element_Page.contentWindow.postMessage(message, "*")
      const scopes = { js: "source.js", md: "text.html.markdown" }
      window.asks = []
      window.theme = "light-plus"
      window.themed = async (name) => {
        window.theme = name
        told({ kind: "THEME", colorTheme: await (await fetch("/themes/" + name)).json() })
      }
      window.addEventListener("message", async (event) => {
        if (event.source !== element_Page.contentWindow) return
        const asked = event.data
        window.asks.push([asked.kind, asked.path ?? asked.scopeName ?? ""].join(" ").trim())
        if (asked.kind === "THEME") await window.themed(window.theme)
        if (asked.kind === "LANGUAGE") {
          const scopeName = scopes[asked.path.split(".").at(-1)]
          told({ kind: "LANGUAGE", path: asked.path, language: scopeName === undefined ? { kind: "NONE" } : { kind: "GRAMMAR", scopeName } })
        }
        if (asked.kind === "GRAMMAR") {
          const response = await fetch("/grammars/" + encodeURIComponent(asked.scopeName))
          told({ kind: "GRAMMAR", scopeName: asked.scopeName, grammar: response.status === 200 ? { kind: "FOUND", text: await response.text(), path: asked.scopeName + ".json" } : { kind: "NONE" } })
        }
      })
    </script>
  </body>
</html>`
const server_Frame = Bun.serve({
  hostname: "127.0.0.1",
  port: 0,
  routes: {
    "/": new Response(
      html_Frame,
      {
        headers: {
          "content-type": "text/html;charset=utf-8"
        }
      }
    ),
    "/grammars/:scopeName": (request) => {
      const grammar = grammars.find((each) => each.scopeName === request.params.scopeName)
      return grammar === undefined
        ? new Response(null, { status: 204 })
        : new Response(Bun.file(join(dir_Modules, "tm-grammars", "grammars", `${grammar.name}.json`)))
    },
    "/themes/:name": (request) => new Response(Bun.file(join(dir_Modules, "tm-themes", "themes", `${request.params.name}.json`)))
  }
})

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
await tab.goto(server_Frame.url.href)
const frame_Page = await (await tab.waitForSelector("#page")).contentFrame()
if (frame_Page === null) throw new Error("no page in the frame")
await frame_Page.waitForSelector(".htmlView_editor [data-ink]")
// each word's ink as drawn, for the first of the words drawn so
const inksOf = (words: Array<string>) => frame_Page.evaluate((words) => words.map((word) => {
  const element = [...document.querySelectorAll(".htmlView_editor [data-ink]")].find((each) => each.textContent === word)
  return element === undefined ? null : getComputedStyle(element).color
}), words)
const words = [
  "const",
  "// Retries a flaky async call, backing off each time, until it",
  "5"
]
const inks_Light = await inksOf(words)
const asks_Opened = await tab.evaluate(() => (window as unknown as { asks: Array<string> }).asks)
await tab.evaluate(() => (window as unknown as { themed: (name: string) => Promise<void> }).themed("dark-plus"))
await frame_Page.waitForFunction(() => {
  const element = [...document.querySelectorAll(".htmlView_editor [data-ink]")].find((each) => each.textContent === "const")
  return element !== undefined && getComputedStyle(element).color === "rgb(86, 156, 214)"
}, undefined, { timeout: 5000 })
const inks_Dark = await inksOf(words)
await frame_Page.click(".htmlView_editor .line_htmlView")
await tab.keyboard.press("Control+Home")
await tab.keyboard.type("// typed\n")
await frame_Page.evaluate(() => window.settled())
await program.settled()
const text_Typed = await Bun.file(join(dir_Demo, "retry.js")).text()
const tab_Alone = await browser.newPage()
await tab_Alone.goto(`${addresses.page}&path=retry.js`)
await tab_Alone.waitForSelector(".htmlView_editor .line_htmlView")
const count_Inked_Alone = await tab_Alone.evaluate(() => document.querySelectorAll(".htmlView_editor [data-ink]").length)
await browser.close()
await server_Frame.stop(true)
await program.stop()
await rm(
  dir_Demos,
  {
    recursive: true
  }
)

test("framed and told it answers for languages, the page asks its frame the theme, its file's language and that language's grammar, and draws the file in the theme's inks", () => {
  expect(asks_Opened.slice(0, 2)).toEqual(["THEME", "LANGUAGE retry.js"])
  expect(asks_Opened).toContain("GRAMMAR source.js")
  expect(inks_Light).toEqual(["rgb(0, 0, 255)", "rgb(0, 128, 0)", "rgb(9, 134, 88)"])
})

test("the theme changed, the editor made again in the new theme's inks; typed in then, what's typed kept", () => {
  expect(inks_Dark).toEqual(["rgb(86, 156, 214)", "rgb(106, 153, 85)", "rgb(181, 206, 168)"])
  expect(text_Typed.startsWith("// typed\n// Retries a flaky async call")).toBe(true)
  expect(errors).toEqual([])
})

test("a page nothing frames draws its file as plain text, as before", () => {
  expect(count_Inked_Alone).toBe(0)
})
