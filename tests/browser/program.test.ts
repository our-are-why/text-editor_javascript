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
import { madeOf__Demo } from "../../scripts/demo.ts"
import {
  filesOf__Project,
  openedOf__Program,
  addressesOf__Program,
  DIR_DOCTOR,
  NAME_ENDPOINT,
  type _Endpoint_Program_
} from "../../source/program/index.ts"

// doctor open on a fresh demo of the retry sample, its page opened in
// Chromium as you'd open it, and used as you'd use it: the file it shows
// first, typed into in manual, which moves the file on disk; a request on
// the file, which drafts a task, the editor in it; the request started with
// no agent listening, drawn waiting, then an agent calling, and taking its
// job, drawn running, over the program's own endpoint; another of the project's
// files opened from the picker; and the page reloaded, which comes back as
// it was left, the shell holding it. The socket shut to a caller without
// the page's token, the page served under a proxy's prefix as at its root,
// and the endpoint's file gone once doctor's stopped

const dir_Demos = await mkdtemp(join(tmpdir(), "doctor-test-"))
const dir_Demo = await madeOf__Demo({
  name_Sample: "retry",
  dir_Demos
})
const files = await filesOf__Project({
  dir_Project: dir_Demo
})
const program = await openedOf__Program({
  dir_Project: dir_Demo,
  files,
  path_First: "README.md",
  dir_Copies: join(dir_Demos, "copies"),
  port: 0
})
const addresses = addressesOf__Program({
  program,
  uri_Proxy: undefined
})
const endpoint: _Endpoint_Program_ = await Bun.file(join(dir_Demo, DIR_DOCTOR, NAME_ENDPOINT)).json()
const status_Unasked = (await fetch(`${addresses.address}socket`)).status
const status_Prefixed = (await fetch(`${addresses.address}proxy/4004/start.js`)).status

const browser = await chromium.launch({ executablePath: "/usr/bin/chromium" })
const page = await browser.newPage({
  viewport: {
    width: 1280,
    height: 800
  }
})
const errors: Array<string> = []
page.on("pageerror", (error) => errors.push(error.message))
// the page settled, as it says, every message the program sent before
// heard; failing in five seconds if it never is, rather than hanging
const settled = async () => {
  const isSettled = await page.evaluate(() => Promise.race([
    window.settled().then(() => true),
    new Promise<boolean>((resolve) => setTimeout(
      () => resolve(false),
      5000
    ))
  ]))
  if (!isSettled) throw new Error("the page never settled")
}
const shownOf = () => page.evaluate(() => ({
  task: document.querySelector(".name_Task_htmlView")?.textContent ?? null,
  document: document.querySelector(".name_Document_htmlView")?.textContent ?? null,
  first: document.querySelector(".text_Line_htmlView, .line_htmlView")?.textContent ?? null
}))
await page.goto(addresses.page)
await page.waitForSelector(".htmlView_editor .line_htmlView")
const shown_Opened = await shownOf()
await page.click(".line_htmlView")
await page.keyboard.press("Control+Home")
await page.keyboard.type("Hi. ")
await settled()
await program.settled()
const text_Typed = await Bun.file(join(dir_Demo, "README.md")).text()
await page.hover(".trigger_Document_htmlView")
await settled()
await page.locator(".card_Document_htmlView [data-ask=\"DOCUMENT\"]").click()
await settled()
await page.keyboard.type("Say what it retries.")
await page.keyboard.press("Control+Enter")
await page.mouse.move(5, 5)
await settled()
const shown_Requested = await shownOf()
const agentOf = () => page.evaluate(() => ({
  footer: document.querySelector(".agent_Footer_htmlView")?.textContent ?? null,
  state_Document: document.querySelector(".trigger_Document_htmlView")?.getAttribute("data-state") ?? null,
  progress: [...document.querySelectorAll(".progress_Said_htmlView")].map((said) => said.textContent)
}))
const calledAgent = (
  path: string,
  method: string
) => fetch(
  `${addresses.address}agent/${path}`,
  {
    method,
    headers: {
      authorization: `Bearer ${program.token_Agent}`
    },
    body: method === "POST"
      ? JSON.stringify({
        note: "starting"
      })
      : null
  }
)
await page.hover(".trigger_Document_htmlView")
await settled()
// the file's Start all, folded behind its group's ellipsis, opened by
// pointing at the ellipsis, as a person does
const start_Document = page.locator(".card_Document_htmlView [data-scope=\"DOCUMENT\"][data-work=\"START\"]")
const box_More = await start_Document.locator("xpath=ancestor::*[contains(concat(' ', @class, ' '), ' fold_Action_htmlView ')][1]").locator(":scope > .more_htmlView").boundingBox()
if (box_More === null) throw new Error("no ellipsis over the file's Start all")
await page.mouse.move(
  box_More.x + box_More.width / 2,
  box_More.y + box_More.height / 2
)
await settled()
const box_Start = await start_Document.boundingBox()
if (box_Start === null) throw new Error("no Start all for the file")
await page.mouse.click(
  box_Start.x + box_Start.width / 2,
  box_Start.y + box_Start.height / 2
)
await page.mouse.move(5, 5)
await settled()
const shown_Waiting = await agentOf()
await calledAgent("take", "GET")
await settled()
const shown_Listening = await agentOf()
await calledAgent("job/j-1/check", "POST")
await settled()
const shown_Running = await agentOf()
await page.hover(".trigger_Picker_htmlView")
await settled()
const choices_Picker = await page.evaluate(() => [...document.querySelectorAll(".choice_Picker_htmlView")].map((choice) => choice.getAttribute("data-path")))
await page.click(".choice_Picker_htmlView[data-path=\"retry.js\"]")
await page.mouse.move(5, 5)
await settled()
const shown_Picked = await shownOf()
await page.reload()
await page.waitForSelector(".htmlView_editor .line_htmlView")
const shown_Reloaded = await shownOf()
await program.stop()
await page.waitForFunction(() => document.querySelector(".agent_Footer_htmlView")?.textContent === "doctor off")
const shown_Stopped = await page.evaluate(() => ({
  isInert_Editor: document.querySelector<HTMLElement>(".editor_page")?.inert ?? null,
  isInert_Board: document.querySelector<HTMLElement>(".board_page")?.inert ?? null,
  status: document.querySelector(".agent_Footer_htmlView")?.textContent ?? null,
  title: document.querySelector(".agent_Footer_htmlView")?.getAttribute("title") ?? null,
  isBanner: document.body.firstElementChild?.matches(":not(.editor_page)") ?? null
}))
await browser.close()
const isEndpoint_Stopped = await Bun.file(join(dir_Demo, DIR_DOCTOR, NAME_ENDPOINT)).exists()
const text_Ignore = await Bun.file(join(dir_Demo, DIR_DOCTOR, ".gitignore")).text()
await rm(
  dir_Demos,
  {
    recursive: true
  }
)

test("doctor open writes its endpoint to .doctor/, its address, the page's token and the agent's, kept out of git with its lock and the state it keeps", () => {
  expect(endpoint).toEqual({
    address: addresses.address,
    token_Page: program.token_Page,
    token_Agent: program.token_Agent,
    pid: process.pid
  })
  expect(text_Ignore).toBe(`${NAME_ENDPOINT}\n*.writing\nlock\nstate.json\nstate.json.unread-*\n`)
})

test("the socket's shut to a caller without the page's token, and the page's served under a proxy's prefix as at its root", () => {
  expect([status_Unasked, status_Prefixed]).toEqual([403, 200])
})

test("the page opens on the file it's told, in manual, nothing thrown throughout", () => {
  expect(shown_Opened.document).toBe("README.md")
  expect(shown_Opened.task).toBeNull()
  expect(errors).toEqual([])
})

test("typed into in manual, the file moves, on disk", () => {
  expect(text_Typed.startsWith("Hi. # retry\n")).toBe(true)
})

test("a request on the file, in manual, drafts a task named for it, the editor in it", () => {
  expect(shown_Requested.task).toBe("Say what it retries.")
})

test("a request started with no agent listening waits: drawn waiting, the file Waiting, the footer saying no agent's listening; an agent calling, the footer says one is, the job it's offered still waiting; taken, the request's running, the file Working", () => {
  expect(shown_Waiting).toEqual({
    footer: "No agent listening",
    state_Document: "WAITING",
    progress: ["waiting"]
  })
  expect(shown_Listening).toEqual({
    footer: "Agent listening",
    state_Document: "WAITING",
    progress: ["waiting"]
  })
  expect(shown_Running).toEqual({
    footer: "Agent listening",
    state_Document: "WORKING",
    progress: ["running"]
  })
})

test("the picker lists the project's text files, and one pressed is opened, the editor still in its task", () => {
  expect(choices_Picker).toEqual(["README.md", "package.json", "retry.js"])
  expect([shown_Picked.document, shown_Picked.task]).toEqual(["retry.js", "Say what it retries."])
})

test("reloaded, the page comes back as it was left, the shell holding it", () => {
  expect(shown_Reloaded).toEqual(shown_Picked)
})

test("doctor stopped with the page open, the page takes nothing more, its editor and board inert, and says so in the footer, short, doctor off, where the agent's status is, why in its title, where a banner over the header had said it in full", () => {
  expect(shown_Stopped).toEqual({
    isInert_Editor: true,
    isInert_Board: true,
    status: "doctor off",
    title: "doctor's stopped, so nothing typed or pressed here can be kept: start it again, then reload",
    isBanner: false
  })
})

test("stopped, doctor takes its endpoint away", () => {
  expect(isEndpoint_Stopped).toBe(false)
})
