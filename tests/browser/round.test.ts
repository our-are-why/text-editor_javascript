import {
  afterAll,
  expect,
  test
} from "bun:test"
import { openExample } from "./harness.ts"

// a proposal's own words typed into, in the Markdown example, "si|gnal" on
// line 18 as proposed: the proposal's next round, yours, kept by the
// program, so once another proposal's accepted, and the host's shown the
// editor again, the words are as typed, where they'd come back as the
// proposal had them; then a frame cut from its edge, shown again, still as
// typed; and undo, the history kept through both, takes the typing back,
// where, the proposal read as changed from outside, it had been dropped

const opened = await openExample(
  "markdown",
  1
)
afterAll(() => opened.close())

const linesOf = (id_Run: string) => opened.page.evaluate(async (id_Run_Asked) => {
  await new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve)))
  return [...document.querySelectorAll(`.run_htmlView[data-run="${id_Run_Asked}"] > .line_htmlView > .text_htmlView`)].map((element) => [...element.childNodes].filter((node) => !(node instanceof Element && node.classList.contains("note_htmlView"))).map((node) => node.textContent).join(""))
}, id_Run)

// a click on the character at an offset of a run's line, as a person's
const clickAt = async (
  id_Run: string,
  line: number,
  offset: number
) => {
  const point = await opened.page.evaluate(({
    id_Run_Asked,
    line_Asked,
    offset_Asked
  }) => {
    const element = [...document.querySelectorAll(`.run_htmlView[data-run="${id_Run_Asked}"] > .line_htmlView > .text_htmlView`)][line_Asked]
    if (!(element instanceof HTMLElement)) throw new Error(`no line ${line_Asked} in ${id_Run_Asked}`)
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
          y: rect.top + rect.height / 2
        }
      }
      start = start + node.length
    }
    throw new Error(`no character at ${offset_Asked}`)
  }, {
    id_Run_Asked: id_Run,
    line_Asked: line,
    offset_Asked: offset
  })
  await opened.page.mouse.click(
    point.x,
    point.y
  )
}

const textShown = () => opened.page.evaluate(() => [...document.querySelectorAll(".htmlView_editor .run_htmlView")].filter((element_Run) => !(element_Run.getAttribute("data-run") ?? "").endsWith("-current")).flatMap((element_Run) => [...element_Run.querySelectorAll(":scope > .line_htmlView > .text_htmlView")].map((element_Text) => [...element_Text.childNodes].filter((node) => !(node instanceof Element && node.classList.contains("note_htmlView"))).map((node) => node.textContent).join(""))).join("\n"))

await opened.settled()
const line_Signal = (await linesOf("frame-18-proposed"))[0] ?? ""
await clickAt(
  "frame-18-proposed",
  0,
  line_Signal.indexOf("signal") + 2
)
await opened.page.keyboard.type("Z")
await opened.settled()
const logged_Typed = (await opened.logged()).at(-1)
const source_Typed = String(logged_Typed?.["proposals"] ?? "")
const isTyped = (await textShown()).includes("siZgnal")
// another proposal's Accept
const source_Accepted = await opened.page.evaluate((source_Not) => [...document.querySelectorAll(".item_htmlView")].find((item) => item.getAttribute("data-source") !== source_Not && [...item.querySelectorAll(".actions_htmlView > .action_htmlView")].some((action) => action.textContent?.trim() === "Accept"))?.getAttribute("data-source") ?? null, source_Typed)
await opened.page.locator(
  `.item_htmlView[data-source="${source_Accepted}"] .actions_htmlView > .action_htmlView`,
  {
    hasText: "Accept"
  }
).first().click()
await opened.settled()
const logged_Accepted = (await opened.logged()).at(-1)
const isKept_Accepted = (await textShown()).includes("siZgnal")
// a frame cut from its edge, the pointer on it first, as its control shows
const cut = await opened.page.evaluate(() => {
  const element = document.querySelector(".htmlView_editor .cut_htmlView")
  if (!(element instanceof HTMLElement)) return null
  element.scrollIntoView({
    block: "center"
  })
  const rect = element.getBoundingClientRect()
  return {
    x: rect.left + rect.width / 2,
    y: rect.top + rect.height / 2
  }
})
if (cut === null) throw new Error("no frame to cut")
await opened.page.mouse.move(
  cut.x,
  cut.y
)
await opened.page.mouse.down()
await opened.page.mouse.up()
await opened.settled()
const logged_Cut = (await opened.logged()).at(-1)
const isKept_Cut = (await textShown()).includes("siZgnal")
// undone, from the keyboard in the editor
await opened.page.focus(".htmlView_editor > .input_htmlView")
await opened.page.keyboard.press("Control+z")
await opened.settled()
const text_Undone = await textShown()

test("typed into a proposal's own words, the proposal's edited", () => {
  expect(line_Signal).toContain("{ signal }")
  expect(logged_Typed).toMatchObject({
    edited: "TEXT",
    document: false
  })
  expect(source_Typed).not.toBe("yours")
  expect(isTyped).toBe(true)
})

test("another proposal accepted, and the editor shown again, the words are as typed, kept as the proposal's next round", () => {
  expect(source_Accepted).not.toBeNull()
  expect(logged_Accepted).toMatchObject({
    asked: "accept"
  })
  expect(isKept_Accepted).toBe(true)
})

test("a frame cut, and shown again, the words still as typed", () => {
  expect(logged_Cut).toHaveProperty("framed")
  expect(isKept_Cut).toBe(true)
})

test("undo, its history kept through both, takes the typing back; nothing's reported wrong", () => {
  expect(text_Undone).toContain("{ signal }")
  expect(text_Undone).not.toContain("siZgnal")
  expect(opened.errors).toEqual([])
})
