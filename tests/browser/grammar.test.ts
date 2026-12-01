import {
  expect,
  test
} from "bun:test"
import { openExample } from "./harness.ts"

// the playground's Grammars example, as Chromium draws it: TypeScript, and
// Markdown with TypeScript fenced in it, coloured by VS Code's own grammars
// in its Light+ theme, each stretch in the ink and font the theme gives it,
// the editor given only a language module made from a grammar

const opened = await openExample(
  "grammar",
  1
)
await opened.page.waitForFunction(() => window.logged.some((entry) => "drawn" in entry || "failed" in entry))
const logged = await opened.logged()
const drawn = await opened.page.evaluate(() => Object.fromEntries([...document.querySelectorAll(".drawn_Grammar")].map((section) => [
  section.getAttribute("data-name") ?? "",
  Object.fromEntries([...section.querySelectorAll("[data-ink], [data-font]")].map((element) => {
    const style = getComputedStyle(element)
    return [
      element.textContent ?? "",
      `${style.color} ${style.fontWeight} ${style.fontStyle} ${style.textDecorationLine}`
    ]
  }))
])))
await opened.close()

test("a TypeScript file in Light+'s inks: a comment green, a keyword blue, an export purple, a string red, a function's name brown", () => {
  expect(logged).toEqual([{ drawn: "readingTime.ts, notes.md" }])
  expect(drawn["readingTime.ts"]).toMatchObject({
    "// counts the words in a text, as a person reading it would": "rgb(0, 128, 0) 400 normal none",
    "function": "rgb(0, 0, 255) 400 normal none",
    "export": "rgb(175, 0, 219) 400 normal none",
    "\"en\"": "rgb(163, 21, 21) 400 normal none",
    "countWords": "rgb(121, 94, 38) 400 normal none"
  })
})

test("a Markdown file in Light+'s inks and fonts: a heading maroon and bold, a link underlined, words in italics; the TypeScript fenced in it coloured by TypeScript's grammar", () => {
  expect(drawn["notes.md"]).toMatchObject({
    "# Reading time": "rgb(128, 0, 0) 700 normal none",
    "_whole minutes_": expect.stringContaining("italic"),
    "https://example.com/reading": expect.stringContaining("underline"),
    "const": "rgb(0, 0, 255) 400 normal none"
  })
  expect(opened.errors).toEqual([])
})
