import type { HTMLBundle } from "bun"
import { chromium, type Page } from "playwright-core"
import type { _Entry_Log_ } from "../../playground/example.ts"
import {
  servePlayground,
  type _Serving_Playground_
} from "../../scripts/servePlayground.ts"
import {
  createCoverageMap,
  type CoverageMap,
  type CoverageMapData
} from "istanbul-lib-coverage"
import { kept__Coverage } from "../../scripts/instrumentCoverage.ts"
import {
  _Tally_Paths_,
  type _Page_Paths_
} from "../../scripts/tracePaths.ts"

export {
  type _Opened_Example_,
  openExample,
  settledOn,
  type _Opened_Document_,
  openDocument,
  type _Opened_Fixture_,
  openFixture
}

// Debian's Chromium, which .environment/Containerfile installs
const executablePath = "/usr/bin/chromium"

// the playground as it's served to the browser tests, its source counted or
// traced where what's counted is kept, under `bun run coverage`, as
// COVERAGE_KIND says
const servingPlayground: _Serving_Playground_ = servingOf__Env()

function servingOf__Env(): _Serving_Playground_ {
  const kind = process.env["COVERAGE_KIND"]
  if (process.env["COVERAGE_DIR"] === undefined) return "testing"
  if (kind === "COUNTED") return "covering"
  if (kind === "TRACED") return "tracing"
  throw new Error(`COVERAGE_DIR's set, but COVERAGE_KIND says neither COUNTED nor TRACED: ${kind}`)
}

interface _Opened_Example_ {
  page: Page
  // what the example has reported so far, as the playground logs it
  logged: () => Promise<Array<_Entry_Log_>>
  // once everything drawn has settled, as the playground says: every editor
  // drawn, still and done animating, the page's transitions done
  settled: () => Promise<void>
  // once every editor's drawn and come to rest, nothing scrolling, though
  // what's drawn may still be animating
  stilled: () => Promise<void>
  // the example's stand-in agent, held from the moment the page opens, so a
  // job it takes stays under way however long a test takes to look at it,
  // let go till it's handed back every job it's taken, or could take, then
  // held again, once everything drawn has settled after
  letGo: () => Promise<void>
  // the wheel turned where the pointer is, as the browser's own input, once
  // the page has heard it and any scroll it set going has ended: none seen
  // within two frames of it, none set going
  wheeled: (
    delta_X: number,
    delta_Y: number
  ) => Promise<void>
  // what the page's source has counted or traced so far, under `bun run
  // coverage`, put with what it did before, as a page reloaded counts and
  // traces afresh, all of it kept as the example's closed; nothing where it
  // isn't counted or traced
  covered: () => Promise<void>
  // every error the page reports, in order, from the moment it was opened:
  // what it throws, and what the browser reports to it, as a resize
  // observer's loop
  errors: Array<string>
  close: () => Promise<void>
}

// opens one of the playground's examples in Chromium, as you'd open it to
// play with, from localhost, a secure origin, as the clipboard needs. What's
// sent through the page's keyboard and mouse is the browser's own input,
// trusted and with its default actions, which events a test dispatches
// itself don't have. In a laptop's window, the size an example's laid out
// for, an app the window's height, its editor beside what it's about; at
// the display's density given, as many device pixels to a CSS pixel, 1 or,
// as a laptop's, 2, scroll positions rounded to them.
async function openExample(
  name: string,
  scale_Device: number
): Promise<_Opened_Example_> {
  const server = servePlayground(0, servingPlayground)
  const kept_Example = keptOf__Nothing()
  const browser = await openedOrClosed({
    opening: () => chromium.launch({ executablePath }),
    close: () => server.stop(true)
  })
  const close = async () => {
    await browser.close()
    await server.stop(true)
  }
  return await openedOrClosed({
    opening: async () => {
      const page = await browser.newPage({
        viewport: {
          width: 1440,
          height: 900
        },
        deviceScaleFactor: scale_Device
      })
      const errors: Array<string> = []
      await page.exposeFunction("reportError_Page", (message: string) => errors.push(message))
      await page.addInitScript(() => window.addEventListener("error", (event) => (window as unknown as { reportError_Page: (message: string) => void }).reportError_Page(event.message)))
      await named__Input({
        page,
        name: `browser ${name}`
      })
      await page.goto(`http://localhost:${server.port}/?example=${encodeURIComponent(name)}&held`)
      const covered = () => coveredOf__Page({
        page,
        kept: kept_Example
      })
      return {
        page,
        logged: () => page.evaluate(() => window.logged),
        settled: () => settledOn(page),
        stilled: async () => {
          await page.evaluate(() => Promise.race([
            window.stilled(),
            new Promise((_resolve, reject) => setTimeout(
              () => reject(new Error("the page never came to rest")),
              5000
            ))
          ]))
        },
        letGo: async () => {
          const at_Caller = new Error().stack?.split("\n").find((line) => line.includes(".test.ts")) ?? ""
          const isHandedBack = await page.evaluate(() => Promise.race([
            window.letGo().then(() => true),
            new Promise<boolean>((resolve) => setTimeout(
              () => resolve(false),
              20_000
            ))
          ]))
          if (!isHandedBack) throw new Error(`the stand-in agent never handed back, let go on ${at_Caller.trim()}`)
          await settledOn(page)
        },
        wheeled: async (
          delta_X: number,
          delta_Y: number
        ) => {
          const at_Caller = new Error().stack?.split("\n").find((line) => line.includes(".test.ts")) ?? ""
          const heard = await page.evaluateHandle(() => {
            let isScrolling = false
            let isEnded = false
            const scrolled = () => {
              isScrolling = true
            }
            const ended = () => {
              isEnded = true
            }
            addEventListener(
              "scroll",
              scrolled,
              true
            )
            addEventListener(
              "scrollend",
              ended,
              true
            )
            return {
              done: new Promise<void>((resolve) => {
                const finished = () => {
                  removeEventListener(
                    "scroll",
                    scrolled,
                    true
                  )
                  removeEventListener(
                    "scrollend",
                    ended,
                    true
                  )
                  resolve()
                }
                addEventListener(
                  "wheel",
                  () => requestAnimationFrame(() => requestAnimationFrame(() => {
                    if (!isScrolling || isEnded) {
                      finished()
                      return
                    }
                    addEventListener(
                      "scrollend",
                      finished,
                      {
                        capture: true,
                        once: true
                      }
                    )
                  })),
                  {
                    capture: true,
                    once: true
                  }
                )
              })
            }
          })
          await page.mouse.wheel(
            delta_X,
            delta_Y
          )
          const isHeard = await Promise.race([
            heard.evaluate((heard_Page) => heard_Page.done).then(() => true),
            Bun.sleep(5000).then(() => false)
          ])
          await heard.dispose()
          if (!isHeard) throw new Error(`the wheel was never heard, or its scroll never ended, turned on ${at_Caller.trim()}`)
        },
        covered,
        errors,
        close: () => closedOf__Covered({
          covered,
          kept: kept_Example,
          close
        })
      }
    },
    close
  })
}

// what a page's source has counted or traced, put together across its
// loads, as each counts and traces afresh
interface _Kept_Page_ {
  coverage: CoverageMap
  tally: _Tally_Paths_
}

function keptOf__Nothing(): _Kept_Page_ {
  return {
    coverage: createCoverageMap({}),
    tally: new _Tally_Paths_()
  }
}

interface _Api___named__Input_ {
  page: Page
  name: string
}

// where it's traced, each load of the page traced as one input of the
// property named, from before any of its own script runs
async function named__Input({
  page,
  name
}: _Api___named__Input_): Promise<void> {
  if (servingPlayground !== "tracing") return
  await page.addInitScript(
    (name_Input) => {
      (globalThis as { __paths_input__?: string }).__paths_input__ = name_Input
    },
    name
  )
}

interface _Api___coveredOf__Page_ {
  page: Page
  kept: _Kept_Page_
}

// what a page's source has counted, or traced, its input ended, put with
// what was before; nothing where the playground's served neither way
async function coveredOf__Page({
  page,
  kept
}: _Api___coveredOf__Page_): Promise<void> {
  if (servingPlayground === "covering") {
    kept.coverage.merge(await page.evaluate(() => (globalThis as { __coverage__?: CoverageMapData }).__coverage__ ?? {}))
  }
  if (servingPlayground === "tracing") {
    const paths = await page.evaluate(() => (globalThis as { __paths__?: { endedOf__Page: () => _Page_Paths_ } }).__paths__?.endedOf__Page())
    if (paths === undefined) return
    if (paths.name !== "") {
      kept.tally.counted({
        name: paths.name,
        keys: paths.keys
      })
    }
    kept.tally.seenAll(paths.decisions)
  }
}

interface _Api___closedOf__Covered_ {
  covered: () => Promise<void>
  kept: _Kept_Page_
  close: () => Promise<void>
}

// what was opened closed, once what its page counted or traced is kept,
// closed even where it can't be, as a page that's crashed
async function closedOf__Covered({
  covered,
  kept,
  close
}: _Api___closedOf__Covered_): Promise<void> {
  try {
    await covered()
    if (servingPlayground === "covering") {
      await kept__Coverage({
        kind: "COUNTED",
        where: "CHROMIUM",
        kept: kept.coverage.toJSON()
      })
    }
    if (servingPlayground === "tracing") {
      await kept__Coverage({
        kind: "TRACED",
        where: "CHROMIUM",
        kept: kept.tally.kept()
      })
    }
  } finally {
    await close()
  }
}

interface _Api___openedOrClosed_<Opened> {
  opening: () => Promise<Opened>
  close: () => Promise<void>
}

// what's opened, or, if opening it throws, as a page that never loads does,
// what was opened for it closed before it's thrown on: a browser that's
// launched, a server that's serving, so neither's left running for the rest
// of the run, as nothing else would close them
async function openedOrClosed<Opened>({
  opening,
  close
}: _Api___openedOrClosed_<Opened>): Promise<Opened> {
  try {
    return await opening()
  } catch (error) {
    await close()
    throw error
  }
}

interface _Opened_Document_ {
  page: Page
  // what the page threw, in order, from the moment it was opened
  errors: Array<string>
  close: () => Promise<void>
}

// waits on the playground saying everything drawn has settled, failing in
// five seconds if it never does, rather than hanging
async function settledOn(
  page: Page
): Promise<void> {
  const at_Caller = new Error().stack?.split("\n").find((line) => line.includes(".test.ts")) ?? ""
  const unsettled = await page.evaluate(() => Promise.race([
    window.settled().then(() => []),
    new Promise<Array<string>>((resolve) => setTimeout(
      () => resolve(window.unsettled()),
      5000
    ))
  ]))
  if (unsettled.length > 0) throw new Error(`the page never settled: ${unsettled.join("; ")}, waited on ${at_Caller.trim()}`)
}

// opens one of the playground's documents in Chromium, as you'd open it to
// read, keeping whatever the page throws
async function openDocument(
  name: string
): Promise<_Opened_Document_> {
  const server = servePlayground(0, servingPlayground)
  const kept_Document = keptOf__Nothing()
  const browser = await openedOrClosed({
    opening: () => chromium.launch({ executablePath }),
    close: () => server.stop(true)
  })
  const close = async () => {
    await browser.close()
    await server.stop(true)
  }
  return await openedOrClosed({
    opening: async () => {
      const page = await browser.newPage()
      const errors: Array<string> = []
      page.on("pageerror", (error) => errors.push(error.message))
      await named__Input({
        page,
        name: `browser document ${name}`
      })
      await page.goto(`http://localhost:${server.port}/?document=${encodeURIComponent(name)}`)
      return {
        page,
        errors,
        close: () => closedOf__Covered({
          covered: () => coveredOf__Page({
            page,
            kept: kept_Document
          }),
          kept: kept_Document,
          close
        })
      }
    },
    close
  })
}

interface _Opened_Fixture_ {
  page: Page
  close: () => Promise<void>
}

// opens a fixture, a page made for a test, in Chromium, served from localhost
// as the playground is, bundled once
async function openFixture(
  fixture: HTMLBundle
): Promise<_Opened_Fixture_> {
  const server = Bun.serve({ port: 0, development: false, routes: { "/": fixture } })
  const browser = await openedOrClosed({
    opening: () => chromium.launch({ executablePath }),
    close: () => server.stop(true)
  })
  const close = async () => {
    await browser.close()
    await server.stop(true)
  }
  return await openedOrClosed({
    opening: async () => {
      const page = await browser.newPage()
      await page.goto(`http://localhost:${server.port}/`)
      return {
        page,
        close
      }
    },
    close
  })
}
