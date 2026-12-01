import type {
  _Example_,
  _Entry_Log_
} from "../example.ts"
import {
  _Viewer_TextEditor_,
  COMPONENTMAP__VIEW_TEXTEDITOR,
  MODULE_MOUSE,
  MODULE_KEYBOARD,
  MODULE_WORDS_TEXT,
  viewModelOf__Blocks
} from "../../source/ui/editor/index.ts"
import { cssOf__Inks } from "../../source/ui/languages/index.ts"
import { languagesOf__Playground } from "../languages.ts"
import { blocksOf__Text } from "../lines.ts"
import { readingTime } from "../scenes/code.ts"

export {
  grammar
}

// a Markdown file with TypeScript fenced in it, worked out by TypeScript's
// own grammar, embedded in Markdown's
const notes = `# Reading time

**How long** a text takes to read, in _whole minutes_:

- at least one
- at [230 words a minute](https://example.com/reading)

\`\`\`ts
const minutes = readingTime(text)
\`\`\`
`

// TypeScript and Markdown coloured by VS Code's own grammars, in its Light+
// theme, through the editor's seam for a language: each viewer given a
// module made from a grammar, as a host gives MODULE_PLAINTEXT, and a
// stylesheet for the theme's inks
const grammar: _Example_ = {
  name: "grammar",
  title: "Grammars",
  about: "TypeScript, and Markdown with TypeScript fenced in it, coloured by VS Code's own TextMate grammars in its Light+ theme. The editor knows no language: it's given a language module made from a grammar, as a host would give it plain text.",
  mount: (root, log) => {
    drawn(root, log).catch((error: unknown) => log({
      failed: error instanceof Error ? error.message : String(error)
    }))
  }
}

// each file drawn once its grammar's loaded, then said, for the browser tests
// to wait on
async function drawn(
  root: HTMLElement,
  log: (entry: _Entry_Log_) => void
): Promise<void> {
  const languages = await languagesOf__Playground("light-plus")
  const style = document.createElement("style")
  style.textContent = cssOf__Inks({
    inks: languages.inks,
    selector_Container: ".drawn_Grammar"
  })
  root.append(style)
  for (const [name, text, scopeName] of [
    ["readingTime.ts", readingTime, "source.ts"],
    ["notes.md", notes, "text.html.markdown"]
  ] as const) {
    const module_Language = await languages.moduleOf(scopeName)
    const section = document.createElement("section")
    section.className = "drawn_Grammar"
    section.dataset["name"] = name
    const heading = document.createElement("h2")
    heading.textContent = name
    const containerElement = document.createElement("div")
    new _Viewer_TextEditor_({
      containerElement,
      componentMap: {
        ...COMPONENTMAP__VIEW_TEXTEDITOR,
        header: () => null,
        footer: () => null
      },
      modules: [
        MODULE_MOUSE,
        MODULE_KEYBOARD
      ],
      module_Words: MODULE_WORDS_TEXT,
      viewModel_TextEditor: viewModelOf__Blocks(blocksOf__Text(text, module_Language)),
      edit: () => null,
      ask: () => {}
    })
    section.append(heading, containerElement)
    root.append(section)
  }
  log({
    drawn: "readingTime.ts, notes.md"
  })
}
