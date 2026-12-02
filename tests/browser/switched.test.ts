import {
  afterAll,
  expect,
  test
} from "bun:test"
import { openExample } from "./harness.ts"

// an editor's undoing is its task's, or its manual's, its file's: in the
// JavaScript example's task a letter typed, then the switcher's No task
// pressed, the editor in manual, then undo pressed. Nothing's undone, as
// what was typed is the task's, not the file's, and nothing's thrown, where
// undoing a change of yours with no proposal of yours to draw it in had
// thrown, found by the browser's fuzz, Tab taking the focus to a button and
// a space pressing it

const opened = await openExample(
  "javascript",
  1
)
afterAll(() => opened.close())

const linesShown = () => opened.page.evaluate(() => [...document.querySelectorAll(".htmlView_editor .run_htmlView:not([data-run$=\"-current\"]) > .line_htmlView > .text_htmlView")].map((element_Text) => [...element_Text.childNodes].filter((node) => !(node instanceof Element && node.classList.contains("note_htmlView"))).map((node) => node.textContent).join("")))

// the start of a line drawn as proposed, found by its text
const pointOf = (text_Line: string) => opened.page.evaluate((text_Wanted) => {
  const element = [...document.querySelectorAll(".htmlView_editor .run_htmlView:not([data-run$=\"-current\"]) > .line_htmlView > .text_htmlView")].find((each) => each.textContent === text_Wanted)
  if (!(element instanceof HTMLElement)) throw new Error(`no line ${text_Wanted}`)
  element.scrollIntoView({
    block: "center"
  })
  const rect = element.getBoundingClientRect()
  return {
    x: rect.left + 2,
    y: rect.top + rect.height / 2
  }
}, text_Line)

await opened.page.waitForSelector(".note_htmlView")
await opened.settled()
const point_Task = await pointOf("const DELAY_MS = 250;")
await opened.page.mouse.click(
  point_Task.x,
  point_Task.y
)
await opened.settled()
await opened.page.keyboard.type("Q")
await opened.settled()
const lines_Typed = await linesShown()
await opened.page.hover(".trigger_Switcher_htmlView")
await opened.settled()
await opened.page.click(".choice_Switcher_htmlView[data-switch=\"MANUAL\"]")
await opened.page.mouse.move(
  5,
  5
)
await opened.settled()
const lines_Manual = await linesShown()
await opened.page.click(
  ".line_htmlView .text_htmlView",
  {
    position: {
      x: 2,
      y: 5
    }
  }
)
await opened.settled()
await opened.page.keyboard.press("Control+z")
await opened.settled()
const lines_Undone = await linesShown()

test("undo in manual, after typing in the task, undoes nothing, and throws nothing", () => {
  expect(lines_Typed).toContain("Qconst DELAY_MS = 250;")
  expect(lines_Undone).toEqual(lines_Manual)
  expect(opened.errors).toEqual([])
})
