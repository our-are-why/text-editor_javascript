import {
  expect,
  test
} from "bun:test"
import { openExample } from "./harness.ts"

// a jump's end told by what happens, not by waiting to see if the scroll's
// still: on a display of twice the density, a move's note pressed, its jump
// up making room above the first line; a scrollend arriving a moment into
// it, short of where it's headed, as Chromium has sent one for the instant
// first step that makes the room, passed over, so the jump goes on and lands
// its other end at the height the one pressed was; then back down, and the
// note pressed up again, the wheel turned a moment into its jump, you taking
// the scroll over: the jump over then, so the scrollend that ends your
// scroll settles it at once, the room above the first line it made, not
// shown where you've scrolled, taken back in that same scrollend. Each
// end read where it is: the jump's, the first trusted scrollend once it's
// moved on from the room it made, not one Chromium may send for that first
// step, which it does or doesn't as its frames fall; your scroll's, the
// first after the wheel's turned

const opened = await openExample(
  "javascript",
  2
)
const page = opened.page
await page.waitForSelector(".note_htmlView")
const note_Moved = ".note_htmlView[data-target-source=\"sleep\"][data-target-side=\"after\"]"
const note_From = ".note_htmlView[data-target-source=\"sleep\"][data-target-side=\"before\"]"
const msBound = 3000
const stilled = () => opened.settled()
const awaitedIn = async (name: string) => await page.evaluate(({
  name,
  ms
}) => Promise.race([
  (window as unknown as Record<string, Promise<unknown>>)[name],
  new Promise((resolve) => setTimeout(() => resolve("NEVER"), ms))
]), {
  name,
  ms: msBound
})
const pressed = async (note: string) => {
  const box = await page.locator(note).first().boundingBox()
  if (box === null) throw new Error(`${note} isn't drawn`)
  await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2)
  await page.mouse.down()
  await page.mouse.up()
  return box
}
await page.locator(note_Moved).scrollIntoViewIfNeeded()
await stilled()
await page.evaluate(() => {
  const scroller = document.querySelector(".document_htmlView")
  if (scroller === null) return
  const window_Probe = window as unknown as { ended_Probe: Promise<void> }
  scroller.addEventListener(
    "scroll",
    () => scroller.dispatchEvent(new Event("scrollend")),
    {
      once: true
    }
  )
  window_Probe.ended_Probe = new Promise<void>((resolve) => {
    let count_Scrolled = 0
    scroller.addEventListener("scroll", () => {
      count_Scrolled += 1
    })
    const ended = (event: Event) => {
      if (!event.isTrusted || count_Scrolled < 2) return
      scroller.removeEventListener("scrollend", ended)
      resolve()
    }
    scroller.addEventListener("scrollend", ended)
  })
})
const box_Up = await pressed(note_Moved)
const ended_Up = await awaitedIn("ended_Probe")
const top_Up = await page.evaluate((note) => document.querySelector(note)?.getBoundingClientRect().top ?? null, note_From)
await stilled()
await pressed(note_From)
await stilled()

await page.evaluate(() => {
  const scroller = document.querySelector(".document_htmlView")
  if (scroller === null) return
  const window_Probe = window as unknown as { started_Probe: Promise<void>, ended_Probe: Promise<Record<string, number>> }
  window_Probe.started_Probe = new Promise<void>((resolve) => scroller.addEventListener(
    "scroll",
    () => resolve(),
    {
      once: true
    }
  ))
  window_Probe.ended_Probe = new Promise((resolve) => scroller.addEventListener(
    "wheel",
    () => scroller.addEventListener(
      "scrollend",
      () => resolve({
        top: scroller.scrollTop,
        room_Above: parseFloat(getComputedStyle(scroller, "::before").height)
      }),
      {
        once: true
      }
    ),
    {
      once: true
    }
  ))
})
await pressed(note_Moved)
const started_Wheeled = await awaitedIn("started_Probe")
const room_Jumped = await page.evaluate(() => {
  const scroller = document.querySelector(".document_htmlView")
  return scroller === null ? 0 : parseFloat(getComputedStyle(scroller, "::before").height)
})
await page.mouse.wheel(0, 300)
const ended_Wheeled = await awaitedIn("ended_Probe") as Record<string, number> | "NEVER"
const top_Target = await page.evaluate((note) => {
  const scroller = document.querySelector(".document_htmlView")
  const element_Note = document.querySelector(note)
  return scroller === null || element_Note === null ? 0 : element_Note.getBoundingClientRect().top
}, note_From)
const errors = opened.errors
await opened.close()

test("a scrollend a moment into a jump, short of where it's headed, passed over: the jump goes on, landing its other end at the height the one pressed was", () => {
  expect(ended_Up).not.toBe("NEVER")
  expect(Math.abs((top_Up ?? Number.NaN) - box_Up.y)).toBeLessThan(1)
  expect(errors).toEqual([])
})

test("the wheel turned a moment into a jump: the jump over, the scrollend ending your scroll settling it at once, the room it made above the first line taken back there, the note it was headed for left above where you scrolled", () => {
  expect(started_Wheeled).not.toBe("NEVER")
  expect(room_Jumped).toBeGreaterThan(0)
  expect(ended_Wheeled === "NEVER" ? "NEVER" : ended_Wheeled["room_Above"]).toBe(0)
  expect(top_Target).toBeLessThan(0)
  expect(errors).toEqual([])
})
