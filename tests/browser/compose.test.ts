import {
  afterAll,
  expect,
  test
} from "bun:test"
import { openExample } from "./harness.ts"

// an input method's composition, through Chromium's own input method
// events, as an input method's window sends them, in the Markdown example:
// a dead key's, ´ then é, as macOS's Option+E then E, and a Japanese one,
// n, ni, に, にほ, 日本, each committed; typed into the document's words, as
// yours, where every update after the first had been refused, its range
// one of a text it had left, or landed a character on, "the" becoming
// "´éhe"; over a selection across two lines, the EditContext told both, so
// its first update takes the selection out as the editor does, where, told
// only the caret's line, every update after it was refused; and into words
// an open proposal replaces, as they are, locked, nothing changed, the
// EditContext told the line again once it's done. One undo takes a whole
// composition back, as typing run together is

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
  await opened.settled()
}

// each text composed in turn, then the last committed
const composed = async (texts: Array<string>) => {
  const session = await opened.page.context().newCDPSession(opened.page)
  for (const text of texts) {
    await session.send(
      "Input.imeSetComposition",
      {
        text,
        selectionStart: text.length,
        selectionEnd: text.length
      }
    )
  }
  await session.send(
    "Input.insertText",
    {
      text: texts.at(-1) ?? ""
    }
  )
  await session.detach()
  await opened.settled()
}

const contextOf = () => opened.page.evaluate(() => {
  const element_Input = document.querySelector(".htmlView_editor > .input_htmlView")
  return element_Input instanceof HTMLElement && element_Input.editContext !== null
    ? element_Input.editContext.text
    : null
})

await opened.settled()
// the dead key, before "the" in the README's first paragraph, as proposed
const line_Prose = (await linesOf("frame-3-proposed"))[0] ?? ""
const offset_The = line_Prose.indexOf("or the caller") + 3
await clickAt(
  "frame-3-proposed",
  0,
  offset_The
)
const count_Dead = (await opened.logged()).length
await composed([
  "´",
  "é"
])
const edits_Dead = (await opened.logged()).slice(count_Dead).filter((entry) => entry["edited"] === "TEXT").length
const line_Dead = (await linesOf("frame-3-proposed"))[0] ?? ""
const context_Dead = await contextOf()
await opened.page.keyboard.press("Control+z")
await opened.settled()
const line_Dead_Undone = (await linesOf("frame-3-proposed"))[0] ?? ""
// the Japanese, at the same place
await clickAt(
  "frame-3-proposed",
  0,
  offset_The
)
await composed([
  "n",
  "ni",
  "に",
  "にほ",
  "日本"
])
const line_Japanese = (await linesOf("frame-3-proposed"))[0] ?? ""
// over a selection from the third character of a line of the document's
// to the fifth of the next
const lines_Document = await linesOf("lines-4")
const index_Pair = lines_Document.findIndex((line, index) => line.length > 4 && (lines_Document[index + 1]?.length ?? 0) > 4)
const pair = lines_Document.slice(
  index_Pair,
  index_Pair + 2
)
await clickAt(
  "lines-4",
  index_Pair,
  2
)
await opened.page.keyboard.down("Shift")
await clickAt(
  "lines-4",
  index_Pair + 1,
  4
)
await opened.page.keyboard.up("Shift")
const context_Selected = await contextOf()
await composed([
  "´",
  "é"
])
const line_Joined = `${pair[0]?.slice(0, 2) ?? ""}é${pair[1]?.slice(4) ?? ""}`
const text_Joined = await opened.page.evaluate(() => [...document.querySelectorAll(".htmlView_editor .run_htmlView")].filter((element_Run) => !(element_Run.getAttribute("data-run") ?? "").endsWith("-current")).flatMap((element_Run) => [...element_Run.querySelectorAll(":scope > .line_htmlView > .text_htmlView")].map((element_Text) => [...element_Text.childNodes].filter((node) => !(node instanceof Element && node.classList.contains("note_htmlView"))).map((node) => node.textContent).join(""))))
const context_Joined = await contextOf()
// locked: words an open proposal replaces, as they are
const line_Current = (await linesOf("frame-23-current"))[1] ?? ""
await clickAt(
  "frame-23-current",
  1,
  line_Current.indexOf("waiting") + 2
)
const count_Logged = (await opened.logged()).length
await composed([
  "´",
  "é"
])
const line_Current_After = (await linesOf("frame-23-current"))[1] ?? ""
const logged_Current = (await opened.logged()).slice(count_Logged)
const context_Current = await contextOf()

test("a dead key's composition, ´ then é, puts in é where the caret was, nothing beside it touched, the EditContext told the line as it's drawn", () => {
  expect(line_Prose.slice(offset_The, offset_The + 3)).toBe("the")
  expect(line_Dead).toBe(`${line_Prose.slice(0, offset_The)}é${line_Prose.slice(offset_The)}`)
  expect(context_Dead).toBe(line_Dead)
})

test("each update that changes the text is an edit, the commit, which repeats the last, none", () => {
  expect(edits_Dead).toBe(2)
})

test("one undo takes the whole composition back", () => {
  expect(line_Dead_Undone).toBe(line_Prose)
})

test("a Japanese composition, n to 日本, puts in 日本", () => {
  expect(line_Japanese).toBe(`${line_Prose.slice(0, offset_The)}日本${line_Prose.slice(offset_The)}`)
})

test("over a selection across two lines, the EditContext's told both; ´ then é takes the selection out and puts in é, the lines joined", () => {
  expect(pair.length).toBe(2)
  expect(context_Selected).toBe(pair.join("\n"))
  expect(text_Joined).toContain(line_Joined)
  expect(text_Joined).not.toContain(pair[0])
  expect(context_Joined).toBe(line_Joined)
})

test("composed into words an open proposal replaces, locked, nothing's changed or asked, and the EditContext's told the line again", () => {
  expect(line_Current).toContain("waiting")
  expect(line_Current_After).toBe(line_Current)
  expect(logged_Current).toEqual([])
  expect(context_Current).toBe(line_Current)
  expect(opened.errors).toEqual([])
})
