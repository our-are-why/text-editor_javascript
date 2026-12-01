import {
  afterAll,
  expect,
  test
} from "bun:test"
import { openExample } from "./harness.ts"

// a change of yours ending at a line's very start, its words running on to
// that line, in the Markdown example: "```sh" selected, from its start to
// the next line's, and ´ typed over it, which joins no word, so the change
// is what was typed, ending where "bun add" starts. In the text it's one
// line, "´bun add @tools/retry", and it's drawn so, in its frame, where ´
// had been drawn as a line of its own, the frame's last, and the rest of
// the line after the frame; the EditContext, told the line, holding it
// whole, so a composition there keeps its updates

const opened = await openExample(
  "markdown",
  1
)
afterAll(() => opened.close())

// a click at the start of a line found by what it says
const clickedAtStart = async (text_Line: string) => {
  const point = await opened.page.evaluate((text_Line_Asked) => {
    const element = [...document.querySelectorAll(".htmlView_editor .run_htmlView:not([data-run$=\"-current\"]) > .line_htmlView > .text_htmlView")].find((each) => each.textContent === text_Line_Asked)
    if (!(element instanceof HTMLElement)) throw new Error(`no line ${text_Line_Asked}`)
    element.scrollIntoView({
      block: "center"
    })
    const walker = document.createTreeWalker(
      element,
      NodeFilter.SHOW_TEXT
    )
    const node = walker.nextNode()
    if (!(node instanceof Text)) throw new Error(`no text in ${text_Line_Asked}`)
    const range = document.createRange()
    range.setStart(
      node,
      0
    )
    range.setEnd(
      node,
      1
    )
    const rect = range.getBoundingClientRect()
    return {
      x: rect.left + 1,
      y: rect.top + rect.height / 2
    }
  }, text_Line)
  await opened.page.mouse.click(
    point.x,
    point.y
  )
}

const linesShown = () => opened.page.evaluate(() => [...document.querySelectorAll(".htmlView_editor .run_htmlView")].filter((element_Run) => !(element_Run.getAttribute("data-run") ?? "").endsWith("-current")).flatMap((element_Run) => [...element_Run.querySelectorAll(":scope > .line_htmlView > .text_htmlView")].map((element_Text) => [...element_Text.childNodes].filter((node) => !(node instanceof Element && node.classList.contains("note_htmlView"))).map((node) => node.textContent).join(""))))

await opened.settled()
const lines_Before = await linesShown()
await clickedAtStart("```sh")
await opened.page.keyboard.down("Shift")
await clickedAtStart("bun add @tools/retry")
await opened.page.keyboard.up("Shift")
await opened.settled()
await opened.page.keyboard.insertText("´")
await opened.settled()
const logged_Typed = (await opened.logged()).at(-1)
const lines_Typed = await linesShown()
const context_Typed = await opened.page.evaluate(() => {
  const element_Input = document.querySelector(".htmlView_editor > .input_htmlView")
  return element_Input instanceof HTMLElement && element_Input.editContext !== null
    ? element_Input.editContext.text
    : null
})

test("typed over a line, from its start to the next's, what's typed and the next line are one line, drawn so, the EditContext holding it whole", () => {
  expect(lines_Before).toContain("```sh")
  expect(logged_Typed).toMatchObject({
    edited: "TEXT",
    proposals: "yours"
  })
  expect(lines_Typed).toContain("´bun add @tools/retry")
  expect(lines_Typed).not.toContain("´")
  expect(lines_Typed.length).toBe(lines_Before.length - 1)
  expect(context_Typed).toBe("´bun add @tools/retry")
  expect(opened.errors).toEqual([])
})
