import {
  afterAll,
  expect,
  test
} from "bun:test"
import { openExample } from "./harness.ts"

// a selection across texts typed over where a change of yours meets an
// applied proposal's move, in the Markdown example, as the input's fuzz
// found it: 漢字 typed at the start of "## Options", a change of yours where
// the move meets the line; then from inside the heading, "## Opti|ons", back
// up into the table above, a proposal's words, "y|es", selected and deleted.
// The stretch holding 漢字 and the heading after it is one change of yours,
// 漢字 taken in, as the edit's end is in it, where the move meeting it there
// had kept it apart, and the edit threw, nothing deleted

const opened = await openExample(
  "markdown",
  1
)
afterAll(() => opened.close())

// where a line's character is, the line found by what it says, in whichever
// run draws it
const pointOf = (
  text_Line: string,
  offset: number
) => opened.page.evaluate(({
  text_Line_Asked,
  offset_Asked
}) => {
  const textOf = (element: Element) => [...element.childNodes].filter((node) => !(node instanceof Element && node.classList.contains("note_htmlView"))).map((node) => node.textContent).join("")
  const element = [...document.querySelectorAll(".htmlView_editor .run_htmlView:not([data-run$=\"-current\"]) > .line_htmlView > .text_htmlView")].find((each) => textOf(each) === text_Line_Asked)
  if (!(element instanceof HTMLElement)) throw new Error(`no line ${text_Line_Asked}`)
  element.scrollIntoView({
    block: "center"
  })
  const walker = document.createTreeWalker(
    element,
    NodeFilter.SHOW_TEXT
  )
  let start = 0
  for (let node = walker.nextNode(); node instanceof Text; node = walker.nextNode()) {
    if (node.parentElement?.closest(".note_htmlView") !== null) continue
    if (offset_Asked < start + node.length) {
      const range = document.createRange()
      range.setStart(
        node,
        offset_Asked - start
      )
      range.setEnd(
        node,
        offset_Asked - start + 1
      )
      const rect = range.getBoundingClientRect()
      return {
        x: rect.left + 1,
        y: rect.top + rect.height / 2,
        run: element.closest(".run_htmlView")?.getAttribute("data-run") ?? null
      }
    }
    start = start + node.length
  }
  throw new Error(`no character at ${offset_Asked}`)
}, {
  text_Line_Asked: text_Line,
  offset_Asked: offset
})

const linesShown = () => opened.page.evaluate(() => [...document.querySelectorAll(".htmlView_editor .run_htmlView")].filter((element_Run) => !(element_Run.getAttribute("data-run") ?? "").endsWith("-current")).flatMap((element_Run) => [...element_Run.querySelectorAll(":scope > .line_htmlView > .text_htmlView")].map((element_Text) => [...element_Text.childNodes].filter((node) => !(node instanceof Element && node.classList.contains("note_htmlView"))).map((node) => node.textContent).join(""))))

await opened.settled()
const point_Heading = await pointOf(
  "## Options",
  0
)
await opened.page.mouse.click(
  point_Heading.x,
  point_Heading.y
)
await opened.settled()
await opened.page.keyboard.insertText("漢字")
await opened.settled()
const lines_Typed = await linesShown()
const index_Heading = lines_Typed.indexOf("漢字## Options")
const line_Row = lines_Typed.slice(
  0,
  index_Heading
).findLast((line) => /^\| 408 +\| yes +\|$/.test(line)) ?? ""
// from "## Opti|ons" back to "y|es", each point clicked as it's found, as
// finding one scrolls its line into view
const point_From = await pointOf(
  "漢字## Options",
  "漢字## Opti".length
)
await opened.page.mouse.click(
  point_From.x,
  point_From.y
)
const point_To = await pointOf(
  line_Row,
  line_Row.indexOf("yes") + 1
)
await opened.page.keyboard.down("Shift")
await opened.page.mouse.click(
  point_To.x,
  point_To.y
)
await opened.page.keyboard.up("Shift")
await opened.settled()
const count_Logged = (await opened.logged()).length
await opened.page.keyboard.press("Backspace")
await opened.settled()
const logged_Deleted = (await opened.logged()).slice(count_Logged)
const lines_Deleted = await linesShown()

test("typed at the heading's start, 漢字's drawn there, the line after the table it follows", () => {
  expect(index_Heading).toBeGreaterThan(0)
  expect(line_Row).not.toBe("")
  expect(point_From.run).toBe(point_To.run)
})

test("the selection, from inside the heading back into the table's row, deleted as one edit, the row kept to y, the heading from ons, everything between gone; and nothing thrown", () => {
  expect(opened.errors).toEqual([])
  expect(logged_Deleted).toMatchObject([
    {
      edited: "ACROSS"
    }
  ])
  expect(lines_Deleted).toContain(`${line_Row.slice(0, line_Row.indexOf("yes") + 1)}ons`)
  expect(lines_Deleted.some((line) => line.includes("漢字") || line.includes("## Opti"))).toBe(false)
  expect(lines_Deleted.length).toBe(lines_Typed.length - (index_Heading - lines_Typed.indexOf(line_Row)))
})
