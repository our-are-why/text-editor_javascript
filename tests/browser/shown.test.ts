import {
  expect,
  test
} from "bun:test"
import { openExample } from "./harness.ts"

// a request's words shown, its "line N" pressed from the document's card:
// shown as long as the line under them blinks, the stylesheet alone saying
// how long, no longer shown the moment its blinks end, not at a clock of
// the editor's own: its time set to 0.6s, shown for that and the redraw
// ending it, not for the 1.8s a clock of the editor's would; and where
// motion's asked to be reduced, the line solid, shown for as long, ended
// the same way

interface _Shown_Words_ {
  ms_Shown: number
  isEnded: boolean
}

const opened = await openExample(
  "javascript",
  1
)
const page = opened.page
await page.waitForSelector(".note_htmlView")
await page.addStyleTag({
  content: ".htmlView_editor { --time_shown_htmlView: 0.6s; }"
})
const shownOf = async (): Promise<_Shown_Words_ | "NEVER"> => {
  await page.evaluate(() => {
    const window_Probe = window as unknown as { shown_Probe: Promise<_Shown_Words_ | "NEVER"> }
    window_Probe.shown_Probe = new Promise((resolve) => {
      let at_Shown = 0
      let at_End = 0
      const ended = (event: Event) => {
        if (event.target instanceof Element && event.target.matches(".underlay_htmlView[data-underline][data-shown]")) at_End = performance.now()
      }
      document.addEventListener(
        "animationend",
        ended,
        {
          capture: true
        }
      )
      const observer = new MutationObserver(() => {
        const isShown = document.querySelector(".text_htmlView > [data-shown]") !== null
        if (isShown && at_Shown === 0) at_Shown = performance.now()
        if (isShown || at_Shown === 0) return
        observer.disconnect()
        document.removeEventListener(
          "animationend",
          ended,
          {
            capture: true
          }
        )
        resolve({
          ms_Shown: performance.now() - at_Shown,
          isEnded: at_End !== 0
        })
      })
      observer.observe(
        document.body,
        {
          subtree: true,
          attributes: true,
          childList: true
        }
      )
      setTimeout(
        () => resolve("NEVER"),
        5000
      )
    })
  })
  await page.hover(".trigger_Document_htmlView")
  await opened.settled()
  await page.locator(".card_Document_htmlView .said_htmlView .show_Said_htmlView").first().click()
  const shown = await page.evaluate(() => (window as unknown as { shown_Probe: Promise<_Shown_Words_ | "NEVER"> }).shown_Probe)
  await page.mouse.move(5, 5)
  await opened.settled()
  return shown
}
const shown_Moving = await shownOf()
await page.emulateMedia({
  reducedMotion: "reduce"
})
const shown_Still = await shownOf()
const errors = opened.errors
await opened.close()

test("a request's words shown as long as the line under them blinks, the stylesheet alone saying how long, no longer shown as its blinks end", () => {
  expect(shown_Moving).not.toBe("NEVER")
  if (shown_Moving === "NEVER") return
  expect(shown_Moving.isEnded).toBe(true)
  expect(shown_Moving.ms_Shown).toBeGreaterThan(550)
  expect(shown_Moving.ms_Shown).toBeLessThan(1200)
  expect(errors).toEqual([])
})

test("where motion's asked to be reduced, the line solid, the words shown for as long, ended the same way", () => {
  expect(shown_Still).not.toBe("NEVER")
  if (shown_Still === "NEVER") return
  expect(shown_Still.isEnded).toBe(true)
  expect(shown_Still.ms_Shown).toBeGreaterThan(550)
  expect(shown_Still.ms_Shown).toBeLessThan(1200)
  expect(errors).toEqual([])
})
