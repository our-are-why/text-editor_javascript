import {
  afterAll,
  expect,
  test
} from "bun:test"
import { openExample } from "./harness.ts"

// keys pressed one straight after another, within a frame, before what the
// one before changed is drawn, in the Markdown example: a line put in after
// "## Install" and typed into, then ArrowUp, End and a letter, the page's
// frames held all the while, as one that's slow to come holds them, so
// none's drawn between the keys however fast they come. A move a line up
// measures where the caret's drawn, so the frame that's waiting is drawn
// first, where ArrowUp had measured what was drawn before the typing,
// found nothing, and didn't move, the letter going on the line it was
// meant to leave

const opened = await openExample(
  "markdown",
  1
)
afterAll(() => opened.close())

interface _Window_Held_ {
  frames_Held: Array<FrameRequestCallback | null>
  requestAnimationFrame_Real: typeof requestAnimationFrame
  cancelAnimationFrame_Real: typeof cancelAnimationFrame
}

// the page's frames held: each asked for kept, not drawn, till let go
const held = () => opened.page.evaluate(() => {
  const window_Held = window as unknown as _Window_Held_ & Window
  window_Held.frames_Held = []
  window_Held.requestAnimationFrame_Real = window.requestAnimationFrame
  window_Held.cancelAnimationFrame_Real = window.cancelAnimationFrame
  window.requestAnimationFrame = (callback) => {
    window_Held.frames_Held.push(callback)
    return -window_Held.frames_Held.length
  }
  window.cancelAnimationFrame = (id) => {
    if (id < 0) window_Held.frames_Held[-id - 1] = null
    else window_Held.cancelAnimationFrame_Real.call(
      window,
      id
    )
  }
})

const letGo = () => opened.page.evaluate(() => {
  const window_Held = window as unknown as _Window_Held_ & Window
  window.requestAnimationFrame = window_Held.requestAnimationFrame_Real
  window.cancelAnimationFrame = window_Held.cancelAnimationFrame_Real
  for (const callback of window_Held.frames_Held) {
    if (callback !== null) window.requestAnimationFrame(callback)
  }
})

const linesShown = () => opened.page.evaluate(() => [...document.querySelectorAll(".htmlView_editor .run_htmlView")].filter((element_Run) => !(element_Run.getAttribute("data-run") ?? "").endsWith("-current")).flatMap((element_Run) => [...element_Run.querySelectorAll(":scope > .line_htmlView > .text_htmlView")].map((element_Text) => [...element_Text.childNodes].filter((node) => !(node instanceof Element && node.classList.contains("note_htmlView"))).map((node) => node.textContent).join(""))))

await opened.settled()
const point = await opened.page.evaluate(() => {
  const element = [...document.querySelectorAll(".htmlView_editor .run_htmlView:not([data-run$=\"-current\"]) > .line_htmlView > .text_htmlView")].find((each) => each.textContent === "## Install")
  if (!(element instanceof HTMLElement)) throw new Error("no line ## Install")
  element.scrollIntoView({
    block: "center"
  })
  const rect = element.getBoundingClientRect()
  return {
    x: rect.left + 4,
    y: rect.top + rect.height / 2
  }
})
await opened.page.mouse.click(
  point.x,
  point.y
)
await opened.settled()
await held()
await opened.page.keyboard.press("End")
await opened.page.keyboard.press("Enter")
await opened.page.keyboard.insertText("new")
await opened.page.keyboard.press("ArrowUp")
await opened.page.keyboard.press("End")
await opened.page.keyboard.insertText("Z")
await letGo()
await opened.settled()
const lines = await linesShown()

test("ArrowUp straight after typing, before it's drawn, moves a line up, so what's typed next goes on the line above", () => {
  const index = lines.indexOf("## InstallZ")
  expect(lines.slice(
    index,
    index + 2
  )).toEqual([
    "## InstallZ",
    "new"
  ])
  expect(opened.errors).toEqual([])
})
