import { expect, test } from "bun:test"
import { openExample } from "./harness.ts"

// a frame's edges and cuts in the JavaScript example, its task's frames as
// the editor draws them: the frame at line 8's top edge dragged up a line,
// taking line 7 in; the frame of lines 31 to 34 cut before line 32, in two;
// the lower one's bottom edge moved down a line by the arrow key; each asked
// of the host, which sets the task's frames, drawn again; and the frame at
// line 10's top edge dragged down past its change, held at it, nothing asked;
// before all that, backoff's frame, yours reshaped by the agent, kept at
// its lines now, and, the example opened again, set back to the lines you set
const opened = await openExample(
  "javascript",
  1
)
const page = opened.page
const settled = () => page.evaluate(() => new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve))))
const labelsOf = () => page.evaluate(() => [...document.querySelectorAll(".frame_htmlView")].flatMap((frame) => frame.getAttribute("aria-label") ?? []))
const draggedBy = async (selector: string, count_Lines: number) => {
  const grip = page.locator(selector)
  await grip.scrollIntoViewIfNeeded()
  const box = await grip.boundingBox()
  const height_Line = await page.evaluate(() => document.querySelector(".line_htmlView")?.getBoundingClientRect().height ?? 0)
  if (box === null) throw new Error(`no ${selector}`)
  const x = box.x + box.width / 2
  const y = box.y + box.height / 2
  await page.mouse.move(x, y)
  await page.mouse.down()
  for (let step = 1; step <= Math.abs(count_Lines) * 2; step += 1) await page.mouse.move(x, y + Math.sign(count_Lines) * step * height_Line / 2)
  const guide = await page.evaluate(() => [...document.querySelectorAll(".line_htmlView[data-guide]")].map((line) => `${line.getAttribute("data-guide")} ${line.getAttribute("data-line")}`))
  await page.mouse.up()
  await settled()
  return guide
}
await settled()
const labels_Before = await labelsOf()
const reshaped_Before = await page.evaluate(() => [...document.querySelectorAll(".reshaped_Frame_htmlView")].map((part) => `${part.closest(".frame_htmlView")?.getAttribute("aria-label")}: ${part.querySelector(".label_Reshaped_htmlView")?.textContent} | ${[...part.querySelectorAll("button")].map((button) => button.textContent).join(", ")}`))
await page.locator(".reshaped_Frame_htmlView [data-keep-frame]").click()
await settled()
const count_Kept = await page.locator(".reshaped_Frame_htmlView").count()
const guide_Dragged = await draggedBy(".frame_htmlView[aria-label=\"line 8\"] > .edge_htmlView[data-edge=\"FIRST\"]", -1)
const labels_Dragged = await labelsOf()
await page.locator(".frame_htmlView[aria-label=\"lines 31 to 34\"] > .cut_htmlView[data-cut-line=\"32\"]").click()
await settled()
const labels_Cut = await labelsOf()
await page.locator(".frame_htmlView[aria-label=\"lines 32 to 34\"] > .edge_htmlView[data-edge=\"LAST\"]").focus()
await page.keyboard.press("ArrowDown")
await settled()
const labels_Nudged = await labelsOf()
const guide_Held = await draggedBy(".frame_htmlView[aria-label=\"line 10\"] > .edge_htmlView[data-edge=\"FIRST\"]", 2)
const labels_Held = await labelsOf()
await page.locator(".frame_htmlView[aria-label=\"lines 36 to 40\"] > .bar_htmlView").click({ position: { x: 4, y: 40 } })
await settled()
const isFolded_Before = await page.evaluate(() => document.querySelector(".frame_htmlView[aria-label=\"lines 36 to 40\"]")?.hasAttribute("data-folded") === true)
const grip_Folded = await page.locator(".frame_htmlView[aria-label=\"lines 36 to 40\"] > .edge_htmlView[data-edge=\"LAST\"]").boundingBox()
const height_Line = await page.evaluate(() => document.querySelector(".line_htmlView")?.getBoundingClientRect().height ?? 0)
if (grip_Folded === null) throw new Error("no grip on the folded frame")
await page.mouse.move(grip_Folded.x + grip_Folded.width * 0.4, grip_Folded.y + grip_Folded.height / 2)
await page.mouse.down()
await settled()
const isFolded_Grabbed = await page.evaluate(() => document.querySelector(".frame_htmlView[aria-label=\"lines 36 to 40\"]")?.hasAttribute("data-folded") === true)
const grip_Open = await page.locator(".frame_htmlView[aria-label=\"lines 36 to 40\"] > .edge_htmlView[data-edge=\"LAST\"]").boundingBox()
if (grip_Open !== null) for (let step = 1; step <= 4; step += 1) await page.mouse.move(grip_Open.x + grip_Open.width * 0.4, grip_Open.y + grip_Open.height / 2 - step * height_Line / 4)
await page.mouse.up()
await settled()
const frames_Folded = await page.evaluate(() => [...document.querySelectorAll(".frame_htmlView")].flatMap((frame) => (frame.getAttribute("aria-label") ?? "").startsWith("lines 36") ? [`${frame.getAttribute("aria-label")} ${frame.hasAttribute("data-folded") ? "folded" : "open"}`] : []))
const logged_Framed = (await opened.logged()).filter((entry) => "framed" in entry)
const guide_After = await page.evaluate(() => document.querySelectorAll(".line_htmlView[data-guide]").length)
await page.reload()
await page.waitForSelector(".reshaped_Frame_htmlView")
await settled()
await page.locator(".reshaped_Frame_htmlView [data-restore-frame]").click()
await settled()
const labels_Restored = await labelsOf()
const count_Restored = await page.locator(".reshaped_Frame_htmlView").count()
await opened.close()

test("a frame's top edge dragged up a line takes that line in, the line it'd start at marked while it's dragged, the host told the task's frames and the frame drawn again", () => {
  expect([labels_Before.includes("line 8"), labels_Before.includes("lines 7 to 8")]).toEqual([true, false])
  expect(guide_Dragged).toEqual(["BEFORE 7"])
  expect([labels_Dragged.includes("line 8"), labels_Dragged.includes("lines 7 to 8")]).toEqual([false, true])
  expect(guide_After).toBe(0)
})

test("a frame cut between two of its changes is two frames; the lower one's bottom edge, moved down by the arrow key, takes in the line below", () => {
  expect([labels_Cut.includes("line 31"), labels_Cut.includes("lines 32 to 34"), labels_Cut.includes("lines 31 to 34")]).toEqual([true, true, false])
  expect([labels_Nudged.includes("lines 32 to 35"), labels_Nudged.includes("lines 32 to 34")]).toEqual([true, false])
})

test("an edge dragged past the change it holds stays at it, nothing asked of the host; each move that did change the frames asked as the task's frames", () => {
  expect(guide_Held).toEqual(["BEFORE 10"])
  expect(labels_Held).toEqual(labels_Nudged)
  expect(logged_Framed.map((entry) => entry["framed"])).toEqual([
    "1–2, 4–5, 8–8, 10–10, 13–27, 31–34, 36–40, 41–50",
    "1–2, 4–5, 7–8, 10–10, 13–27, 31–34, 36–40, 41–50",
    "1–2, 4–5, 7–8, 10–10, 13–27, 31–31, 32–34, 36–40, 41–50",
    "1–2, 4–5, 7–8, 10–10, 13–27, 31–31, 32–35, 36–40, 41–50",
    "1–2, 4–5, 7–8, 10–10, 13–27, 31–31, 32–35, 36–39, 41–50"
  ])
  expect(opened.errors).toEqual([])
})

test("a frame of yours the agent reshaped shows which it was, under the frame's head, and the lines to use, each named: its lines now, kept, yours, or the lines you set, set back, the change it no longer holds framed by itself", () => {
  expect(reshaped_Before).toEqual(["lines 31 to 34: Your frame of lines 31–32, reshaped by the agent | Use lines 31–32, Use lines 31–34"])
  expect(count_Kept).toBe(0)
  expect([labels_Restored.includes("lines 31 to 32"), labels_Restored.includes("line 33"), labels_Restored.includes("lines 31 to 34"), count_Restored]).toEqual([true, true, false, 0])
})

test("a folded frame's edge grabbed opens it while it's dragged, so its lines as they are show and it can let one go; let go, it's folded again at its new range", () => {
  expect([isFolded_Before, isFolded_Grabbed]).toEqual([true, false])
  expect(frames_Folded).toEqual(["lines 36 to 39 folded"])
})
