import {
  afterAll,
  expect,
  test
} from "bun:test"
import { openExample } from "./harness.ts"

// lines of yours put in, a frame of their own, and the lines either side of
// it, in the Markdown example, in its task: your words' empty edge, before
// the line break they start with, or after the one they end with, drawn on
// the line beside the frame, where it had been drawn nowhere. So Enter at a
// line's start leaves the caret at that line's start, drawn, what's typed
// next going in before the line's words, where no caret was drawn and
// nothing typed went anywhere; Enter on an empty line the same; and on an
// empty line just above a line of yours put in there, what's typed goes on
// that line, where it went on the end of yours below. Backspace on an empty
// line, taking its line break out, leaves the caret drawn at the end of the
// line above, where none was drawn, the frame of the line taken out holding
// no lines. And at the end of a line with words, just above your line, a
// letter still joins its last word, a comma still goes after it

const opened = await openExample(
  "markdown",
  1
)
afterAll(() => opened.close())

const linesShown = () => opened.page.evaluate(() => [...document.querySelectorAll(".htmlView_editor .run_htmlView")].filter((element_Run) => !(element_Run.getAttribute("data-run") ?? "").endsWith("-current")).flatMap((element_Run) => [...element_Run.querySelectorAll(":scope > .line_htmlView > .text_htmlView")].map((element_Text) => [...element_Text.childNodes].filter((node) => !(node instanceof Element && node.classList.contains("note_htmlView"))).map((node) => node.textContent).join(""))))

const isCaretShown = () => opened.page.evaluate(async () => {
  await new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve)))
  return document.querySelectorAll(".htmlView_editor .caret_htmlView").length === 1
})

// a click on a line found by what it says, its index among those that say
// so, and the lines around the first that says what's asked, after
const clickedOn = async (
  text_Line: string,
  index: number
) => {
  const point = await opened.page.evaluate(({
    text_Line_Asked,
    index_Asked
  }) => {
    const element = [...document.querySelectorAll(".htmlView_editor .run_htmlView:not([data-run$=\"-current\"]) > .line_htmlView > .text_htmlView")].filter((each) => each.textContent === text_Line_Asked)[index_Asked]
    if (!(element instanceof HTMLElement)) throw new Error(`no line ${text_Line_Asked}`)
    element.scrollIntoView({
      block: "center"
    })
    const rect = element.getBoundingClientRect()
    return {
      x: rect.left + 4,
      y: rect.top + rect.height / 2
    }
  }, {
    text_Line_Asked: text_Line,
    index_Asked: index
  })
  await opened.page.mouse.click(
    point.x,
    point.y
  )
  await opened.settled()
}

// the example as it opened, each part on its own
const reopened = async () => {
  await opened.page.reload()
  await opened.page.waitForSelector(".htmlView_editor .line_htmlView")
  await opened.settled()
}

const around = (
  lines: Array<string>,
  text_Line: string
) => {
  const index = lines.indexOf(text_Line)
  return lines.slice(
    index - 1,
    index + 3
  )
}

await opened.settled()
const lines_Start = await linesShown()
// Enter at the start of "## Install", then typed
await clickedOn(
  "## Install",
  0
)
await opened.page.keyboard.press("Home")
await opened.page.keyboard.press("Enter")
await opened.settled()
const isShown_Start = await isCaretShown()
await opened.page.keyboard.insertText("new")
await opened.settled()
const lines_Start_Typed = await linesShown()
for (let count = 0; count < 2; count = count + 1) await opened.page.keyboard.press("Control+z")
await opened.settled()
const lines_Start_Undone = await linesShown()
// Enter on the empty line after "## Install", typed, then back up on the
// empty line, typed
await reopened()
const index_Empty = lines_Start.indexOf("## Install") + 1
const count_Empty_Before = lines_Start.slice(
  0,
  index_Empty
).filter((line) => line === "").length
await clickedOn(
  "",
  count_Empty_Before
)
await opened.page.keyboard.press("Enter")
await opened.settled()
const isShown_Empty = await isCaretShown()
await opened.page.keyboard.insertText("new")
await opened.settled()
const lines_Empty_Typed = await linesShown()
await opened.page.keyboard.press("ArrowUp")
await opened.page.keyboard.insertText("Z")
await opened.settled()
const lines_Above_Typed = await linesShown()
await reopened()
// Backspace on the empty line after "## Install", then typed
await clickedOn(
  "",
  count_Empty_Before
)
await opened.page.keyboard.press("Backspace")
await opened.settled()
const isShown_Backspace = await isCaretShown()
await opened.page.keyboard.insertText("!")
await opened.settled()
const lines_Backspace = await linesShown()
await reopened()
// at the end of "## Install", just above a line of yours put in after it:
// a letter, then a comma
await clickedOn(
  "## Install",
  0
)
await opened.page.keyboard.press("End")
await opened.page.keyboard.press("Enter")
await opened.page.keyboard.insertText("new")
await opened.settled()
await opened.page.keyboard.press("ArrowUp")
await opened.page.keyboard.press("End")
await opened.page.keyboard.insertText("Z")
await opened.settled()
const lines_Letter = await linesShown()
await opened.page.keyboard.insertText(",")
await opened.settled()
const lines_Comma = await linesShown()

test("Enter at a line's start: the caret's drawn at that line's start, what's typed goes in before its words, the line pushed down; undone, as it was", () => {
  expect(isShown_Start).toBe(true)
  expect(around(lines_Start_Typed, "new## Install")).toEqual([
    "",
    "new## Install",
    "",
    "```sh"
  ])
  expect(lines_Start_Typed.length).toBe(lines_Start.length + 1)
  expect(lines_Start_Undone).toEqual(lines_Start)
})

test("Enter on an empty line: the caret's drawn, what's typed goes on the new line; then on the empty line just above it, what's typed goes on that line, not on the end of the line below", () => {
  expect(lines_Start[index_Empty]).toBe("")
  expect(isShown_Empty).toBe(true)
  expect(around(lines_Empty_Typed, "new")).toEqual([
    "",
    "new",
    "```sh",
    "bun add @tools/retry"
  ])
  expect(around(lines_Above_Typed, "Z")).toEqual([
    "## Install",
    "Z",
    "new",
    "```sh"
  ])
})

test("Backspace on an empty line: the line taken out, the caret's drawn at the end of the line above, what's typed going there", () => {
  expect(isShown_Backspace).toBe(true)
  expect(around(lines_Backspace, "## Install!")).toEqual([
    "",
    "## Install!",
    "```sh",
    "bun add @tools/retry"
  ])
  expect(lines_Backspace.length).toBe(lines_Start.length - 1)
})

test("at the end of a line with words, just above a line of yours put in after it, a letter joins its last word and a comma goes after it; and nothing's reported wrong", () => {
  expect(around(lines_Letter, "## InstallZ")).toEqual([
    "",
    "## InstallZ",
    "new",
    ""
  ])
  expect(lines_Comma).toContain("## InstallZ,")
  expect(opened.errors).toEqual([])
})
