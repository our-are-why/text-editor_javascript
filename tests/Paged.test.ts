import { test } from "bun:test"
import fc from "fast-check"
import {
  chromium,
  type Browser,
  type Page
} from "playwright-core"
import { addressesOf__Program } from "../source/program/index.ts"
import {
  runsWorld,
  fraction
} from "./events.ts"
import { checkedFuzz_Async } from "./fuzzing.ts"
import {
  servedOf__Run,
  type _Beside_Served_,
  type _Api___happened__Beside_Served_,
  type _World_Served_
} from "./served.ts"

// the page doctor's program serves, source/ui/page/, as it runs in a
// browser, fuzzed beside the world tests/served.ts runs through the real
// program: the same runs, the world's pages, its agent at the endpoint, its
// disk and its restarts, and Chromium on the program's own page, opened as
// you'd open it, in manual on the file the program shows first; among the
// world's events, a person's on the page, clicking a line, typing words, an
// accented letter or a tab, pressing a key that moves, breaks a line,
// deletes, undoes or redoes; after a restart, the page opened again at the
// program's new address and token. What must hold, besides what the served
// world holds: nothing thrown on the page; and at every quiet moment, the
// page in manual, its editor draws just the text the core keeps of its file.
// A run opens a browser and costs about three hundred of a quick property's,
// so the suite runs a few

// what a person does on the page, and where among the world's events, as a
// fraction of the way through
type _Action_Paged_ = _CLICK_Action_Paged_ | _TYPE_Action_Paged_ | _KEY_Action_Paged_

interface _CLICK_Action_Paged_ {
  kind: "CLICK"
  at: number
  line: number
}

interface _TYPE_Action_Paged_ {
  kind: "TYPE"
  at: number
  text: string
}

interface _KEY_Action_Paged_ {
  kind: "KEY"
  at: number
  key: string
}

const actionsPaged = fc.array(
  fc.oneof(
    fc.record({
      kind: fc.constant("CLICK" as const),
      at: fraction,
      line: fraction
    }),
    fc.record({
      kind: fc.constant("TYPE" as const),
      at: fraction,
      text: fc.constantFrom(
        "a",
        "two words",
        "é",
        "\t"
      )
    }),
    fc.record({
      kind: fc.constant("KEY" as const),
      at: fraction,
      key: fc.constantFrom(
        "Enter",
        "Backspace",
        "Delete",
        "ArrowLeft",
        "ArrowDown",
        "End",
        "Control+z",
        "Control+y",
        "Control+Shift+z"
      )
    })
  ),
  {
    maxLength: 12
  }
)

// Debian's Chromium, which .environment/Containerfile installs
const executablePath = "/usr/bin/chromium"

interface _Api__Browser_Paged_ {
  actions: Array<_Action_Paged_>
  browser: Browser
  page: Page
}

// Chromium on the program's page, beside the world's pages: what it throws
// kept, its person's actions done among the world's events, and the page
// held to the core at every quiet moment
class _Browser_Paged_ implements _Beside_Served_ {
  actions: Array<_Action_Paged_>
  browser: Browser
  page: Page
  errors: Array<string>

  constructor({
    actions,
    browser,
    page
  }: _Api__Browser_Paged_) {
    this.actions = actions
    this.browser = browser
    this.page = page
    this.errors = []
    this.page.on(
      "pageerror",
      (error) => this.errors.push(error.message)
    )
  }

  async opened(
    world: _World_Served_
  ): Promise<void> {
    await this.page.goto(addressesOf__Program({
      program: world.program,
      uri_Proxy: undefined
    }).page)
    await this.page.waitForSelector(
      ".htmlView_editor .line_htmlView",
      {
        timeout: 5000
      }
    )
    await this.settled()
  }

  async happened({
    index,
    count_Events
  }: _Api___happened__Beside_Served_): Promise<void> {
    for (const action of this.actions) {
      if (Math.min(
        count_Events - 1,
        Math.floor(action.at * count_Events)
      ) !== index) continue
      await this.done(action)
    }
  }

  // a person's action, done with the browser's own input
  async done(
    action: _Action_Paged_
  ): Promise<void> {
    if (action.kind === "TYPE") {
      await this.page.keyboard.type(action.text)
      return
    }
    if (action.kind === "KEY") {
      await this.page.keyboard.press(action.key)
      return
    }
    const lines = await this.page.$$(".htmlView_editor .line_htmlView")
    const line = lines[Math.floor(action.line * lines.length)]
    const box = await line?.boundingBox()
    if (box === null || box === undefined) return
    await this.page.mouse.click(
      box.x + Math.min(
        24,
        box.width / 2
      ),
      box.y + box.height / 2
    )
  }

  async drained(): Promise<void> {
    await this.settled()
  }

  // the page settled, as it says, every message the program sent before
  // heard; failing in five seconds if it never is
  async settled(): Promise<void> {
    const isSettled = await this.page.evaluate(() => typeof window.settled !== "function" || Promise.race([
      window.settled().then(() => true),
      new Promise<boolean>((resolve) => setTimeout(
        () => resolve(false),
        5000
      ))
    ]))
    if (!isSettled) throw new Error("the page never settled")
  }

  async held(
    world: _World_Served_
  ): Promise<void> {
    if (this.errors.length > 0) world.issues.push(`the page threw: ${this.errors.slice(
      0,
      3
    ).join("; ")}`)
    const shown = await this.page.evaluate(() => ({
      task: document.querySelector(".name_Task_htmlView")?.textContent ?? null,
      document: document.querySelector(".name_Document_htmlView")?.textContent ?? null,
      text: [...document.querySelectorAll(".htmlView_editor .run_htmlView")].filter((element_Run) => !(element_Run.getAttribute("data-run") ?? "").endsWith("-current")).flatMap((element_Run) => [...element_Run.querySelectorAll(":scope > .line_htmlView > .text_htmlView")].map((element_Text) => [...element_Text.childNodes].filter((node) => !(node instanceof Element && node.classList.contains("note_htmlView"))).map((node) => node.textContent).join(""))).join("\n")
    }))
    if (shown.task !== null || shown.document === null || !world.shell.isKept(shown.document)) return
    const document_Core = world.shell.documentOf(shown.document)
    if (!document_Core.isPresent) return
    const text_Core = document_Core.text.lines.join("\n")
    if (shown.text !== text_Core) world.issues.push(`the page draws ${shown.document} as ${JSON.stringify(shown.text)} where the core keeps ${JSON.stringify(text_Core)}`)
  }

  async restarted(
    world: _World_Served_
  ): Promise<void> {
    await this.opened(world)
  }

  async closed(): Promise<void> {
    await this.browser.close()
  }
}

interface _Api___browserPagedOf_ {
  actions: Array<_Action_Paged_>
}

// Chromium launched, a page open in it, not yet on the program's
async function browserPagedOf({
  actions
}: _Api___browserPagedOf_): Promise<_Browser_Paged_> {
  const browser = await chromium.launch({
    executablePath
  })
  const page = await browser.newPage({
    viewport: {
      width: 1024,
      height: 700
    }
  })
  return new _Browser_Paged_({
    actions,
    browser,
    page
  })
}

test("whatever a person does on the page the program serves, among whatever happens through the real program, nothing's thrown on the page, and in manual its editor draws just the text the core keeps", async () => {
  await checkedFuzz_Async({
    name: "paged",
    arbitrary: fc.record({
      run: runsWorld,
      actions: actionsPaged
    }),
    predicate: async (paged) => {
      const beside = await browserPagedOf({
        actions: paged.actions
      })
      try {
        await servedOf__Run({
          run: paged.run,
          faults: [],
          besides: [
            beside
          ]
        })
      } finally {
        await beside.closed().catch(() => {})
      }
    },
    numRuns: 3,
    cost_Run: 300
  })
}, 600_000)
