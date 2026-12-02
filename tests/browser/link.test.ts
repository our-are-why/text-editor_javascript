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
  addressesOf__Program
} from "../../source/program/index.ts"

// doctor's page over a slow link, every message on its socket held back
// 150ms each way, in order, as a link keeps them, and a file asked for 600ms
// in opening, longer than the page takes to settle its own drawing before
// it asks: the page's settled still waits for what's on its way, as it asks
// the program to echo, and the echo comes back behind everything sent
// before it, the program answering only once a file asked for is open; so
// a line typed reaches the file on disk, a task drafted in the program
// shows in the footer, and a file picked is shown, each once the page says
// it's settled, with no guess at how long the link takes

const MS_LINK = 150

const MS_OPENING = 600

const dir_Demos = await mkdtemp(join(tmpdir(), "doctor-link-"))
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
const kept_Program = program.kept.bind(program)
program.kept = async (path: string) => {
  await Bun.sleep(MS_OPENING)
  await kept_Program(path)
}
const connected_Program = program.pages.connected.bind(program.pages)
program.pages.connected = (socket) => {
  const send = socket.send.bind(socket)
  let sending = Promise.resolve()
  socket.send = (data) => {
    sending = sending.then(() => Bun.sleep(MS_LINK)).then(() => {
      send(data)
    })
    return 0
  }
  connected_Program(socket)
}
const addresses = addressesOf__Program({
  program,
  uri_Proxy: undefined
})
const browser = await chromium.launch({ executablePath: "/usr/bin/chromium" })
const page = await browser.newPage({
  viewport: {
    width: 1280,
    height: 800
  }
})
await page.addInitScript((ms) => {
  const send = WebSocket.prototype.send
  const sendings = new WeakMap<WebSocket, Promise<void>>()
  WebSocket.prototype.send = function (data) {
    const sending = (sendings.get(this) ?? Promise.resolve()).then(() => new Promise((resolve) => setTimeout(resolve, ms))).then(() => {
      if (this.readyState === WebSocket.OPEN) send.call(this, data)
    })
    sendings.set(
      this,
      sending
    )
  }
}, MS_LINK)
const errors: Array<string> = []
page.on("pageerror", (error) => errors.push(error.message))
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
await page.goto(addresses.page)
await page.waitForSelector(".htmlView_editor .line_htmlView")
await page.click(".line_htmlView")
await page.keyboard.press("Control+Home")
await page.keyboard.type("Hi. ")
await settled()
await program.settled()
const text_Typed = await Bun.file(join(dir_Demo, "README.md")).text()
program.shell.handle({
  kind: "DRAFT",
  request: {
    id: "r-1",
    notes: "Say what it retries.",
    aim: {
      kind: "DOCUMENT",
      path: "README.md",
      words: {
        kind: "ALL"
      }
    }
  },
  isStarting: false,
  path: "README.md"
})
await settled()
const footer_Drafted = await page.evaluate(() => document.querySelector(".tasks_Footer_htmlView")?.getAttribute("title") ?? null)
await page.hover(".trigger_Picker_htmlView")
await settled()
await page.click(".choice_Picker_htmlView[data-path=\"retry.js\"]")
await page.mouse.move(5, 5)
await settled()
const picked = await page.evaluate(() => ({
  document: document.querySelector(".name_Document_htmlView")?.textContent ?? null,
  first: document.querySelector(".text_Line_htmlView, .line_htmlView")?.textContent ?? null
}))
await browser.close()
await program.stop()
await rm(
  dir_Demos,
  {
    recursive: true
  }
)

test("over a slow link, a line typed reaches the file on disk once the page says it's settled and the program has", () => {
  expect(text_Typed.startsWith("Hi. # retry\n")).toBe(true)
})

test("over a slow link, a task drafted in the program shows in the footer once the page says it's settled", () => {
  expect(footer_Drafted).toBe("1 task: 1 draft")
})

test("over a slow link, a file picked, slow to open, is shown, its text, once the page says it's settled", () => {
  expect(picked).toEqual({
    document: "retry.js",
    first: "1// Retries a flaky async call, backing off each time, until it"
  })
  expect(errors).toEqual([])
})
