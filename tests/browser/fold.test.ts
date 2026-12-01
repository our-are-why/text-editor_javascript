import {
  afterAll,
  expect,
  test
} from "bun:test"
import { openExample } from "./harness.ts"

// a fold, an ellipsis and the actions it folds, opened as the pointer opens
// it, on its ellipsis' disc, in the JavaScript example: every one in a
// frame's head, the label's and the scope's, and a request group's
// heading, and, the task's card open, every one there, its head's, a
// document row's, a line's; at the example's width and at one narrow
// enough that a head's words fill its line. Nothing on the fold's line, nor
// after it, moved as it opened, nothing wrapped, and, frames later, it's
// still open, as the fold kept their room folded, where the room it opened
// into had been the line's next, its actions jumped away and the fold shut
// again; and the pointer's on its ellipsis, clear in its place, not on an
// action, as its actions open beside it, never over it, so a click meant
// for the ellipsis presses nothing, where, opened over it, they'd come up
// under the pointer, Cancel on the task's card, and the click pressed it.
// And in a frame's head: a click on the ellipsis, the fold open, pressing
// nothing; Start all pressed where it is, the fold shut at once though the
// pointer's still on it, so a second click there does nothing, not Stop
// all, which took Start all's place; the keyboard on its action opening
// it, as ever; and, once the pointer's left the folds and come back, open
// again, Stop all where Start all was

const opened = await openExample(
  "javascript",
  1
)
afterAll(() => opened.close())

interface _Opening_Fold_ {
  where: string
  isStill: boolean
  isOpen: boolean
  isOnEllipsis: boolean
}

const openingsOf = async (selector_Folds: string): Promise<Array<_Opening_Fold_>> => {
  const count = await opened.page.evaluate((selector) => document.querySelectorAll(selector).length, selector_Folds)
  const openings: Array<_Opening_Fold_> = []
  for (let index = 0; index < count; index += 1) {
    // a request's own ellipsis shown only while its request's pointed at:
    // pointed at first, as a person points at a request to reach its actions
    const text_Request = await opened.page.evaluate(({
      selector,
      index
    }) => {
      const text = document.querySelectorAll(selector)[index]?.closest(".row_Said_htmlView")?.querySelector(":scope > .text_Said_htmlView")
      if (text === null || text === undefined) return null
      if (text.closest(".card_htmlView") === null) text.scrollIntoView({ block: "center" })
      const rect = text.getBoundingClientRect()
      return {
        x: rect.x + 8,
        y: rect.y + rect.height / 2
      }
    }, {
      selector: selector_Folds,
      index
    })
    if (text_Request !== null) await opened.page.mouse.move(text_Request.x, text_Request.y, { steps: 3 })
    const before = await opened.page.evaluate(({
      selector,
      index
    }) => {
      const fold = document.querySelectorAll(selector)[index]
      const more = fold?.querySelector(":scope > .more_htmlView")
      if (fold === undefined || more === null || more === undefined || getComputedStyle(more).display === "none" || getComputedStyle(more).visibility === "hidden") return null
      if (fold.closest(".card_htmlView") === null) more.scrollIntoView({ block: "center" })
      const holder = fold.parentElement
      const after = holder?.nextElementSibling ?? holder?.parentElement?.nextElementSibling ?? null
      const rect = more.getBoundingClientRect()
      return {
        where: holder?.className.split(" ")[0] ?? "",
        x: rect.x + rect.width / 2,
        y: rect.y + rect.height / 2,
        holder: holder?.getBoundingClientRect().toJSON(),
        after: after?.getBoundingClientRect().toJSON() ?? null
      }
    }, {
      selector: selector_Folds,
      index
    })
    if (before === null) continue
    await opened.page.mouse.move(before.x, before.y)
    const after = await opened.page.evaluate(async ({
      selector,
      index,
      x,
      y
    }) => {
      for (let frame = 0; frame < 4; frame += 1) await new Promise((resolve) => requestAnimationFrame(resolve))
      const fold = document.querySelectorAll(selector)[index]
      const holder = fold?.parentElement
      const after = holder?.nextElementSibling ?? holder?.parentElement?.nextElementSibling ?? null
      return {
        isOpen: fold?.matches(":hover") ?? false,
        isOnEllipsis: document.elementFromPoint(x, y)?.matches(".fold_Action_htmlView > .more_htmlView") === true,
        holder: holder?.getBoundingClientRect().toJSON(),
        after: after?.getBoundingClientRect().toJSON() ?? null
      }
    }, {
      selector: selector_Folds,
      index,
      x: before.x,
      y: before.y
    })
    const isSame = (a: DOMRect | undefined | null, b: DOMRect | undefined | null) => a === b || (a !== undefined && b !== undefined && a !== null && b !== null && Math.abs(a.x - b.x) < 0.5 && Math.abs(a.y - b.y) < 0.5 && Math.abs(a.width - b.width) < 0.5 && Math.abs(a.height - b.height) < 0.5)
    openings.push({
      where: before.where,
      isStill: isSame(before.holder, after.holder) && isSame(before.after, after.after),
      isOpen: after.isOpen,
      isOnEllipsis: after.isOnEllipsis
    })
    await opened.page.mouse.move(2, 2)
  }
  return openings
}

const FOLDS__DOCUMENT = ".htmlView_editor :is(.head_Proposals_htmlView, .scope_Head_htmlView, .head_Request_htmlView) > .fold_Action_htmlView"
const FOLDS__CARD = ".htmlView_editor .card_Task_htmlView .fold_Action_htmlView"

await opened.settled()
const openings_Wide = await openingsOf(FOLDS__DOCUMENT)
await opened.page.setViewportSize({
  width: 800,
  height: 900
})
await opened.settled()
const openings_Narrow = await openingsOf(FOLDS__DOCUMENT)
await opened.page.setViewportSize({
  width: 1440,
  height: 900
})
await opened.settled()
// the one fold, held by its place among the scopes', as Start all pressed
// becomes Stop all in it
const index_Scope = await opened.page.evaluate(() => [...document.querySelectorAll(".scope_Head_htmlView > .fold_Action_htmlView")].findIndex((fold) => fold.querySelector(".start_htmlView") !== null))
await opened.page.evaluate((index) => document.querySelectorAll(".scope_Head_htmlView > .fold_Action_htmlView")[index]?.scrollIntoView({ block: "center" }), index_Scope)
await opened.settled()
const ellipsis_Scope = await opened.page.locator(".scope_Head_htmlView > .fold_Action_htmlView > .more_htmlView").nth(index_Scope).boundingBox()
if (ellipsis_Scope === null) throw new Error("no Start all behind an ellipsis")
const point_Scope = {
  x: ellipsis_Scope.x + ellipsis_Scope.width / 2,
  y: ellipsis_Scope.y + ellipsis_Scope.height / 2
}
// what's under the pointer, the ellipsis or an action's words, and whether
// the fold there shows its actions
const foldAt = (point = point_Scope) => opened.page.evaluate(({ point, index }) => {
  const under = document.elementFromPoint(point.x, point.y)
  const actions = document.querySelectorAll(".scope_Head_htmlView > .fold_Action_htmlView")[index]?.querySelector(":scope > .folded_htmlView")
  return {
    under: under?.matches(".more_htmlView") === true ? "ellipsis" : under?.closest("button")?.textContent ?? "nothing",
    isShown: actions !== null && actions !== undefined && getComputedStyle(actions).opacity !== "0"
  }
}, { point, index: index_Scope })
const clickedAt = async () => {
  await opened.page.mouse.down()
  await opened.page.mouse.up()
  await opened.settled()
}
await opened.page.mouse.move(point_Scope.x, point_Scope.y)
const fold_Opened = await foldAt()
const count_Opened = (await opened.logged()).length
await clickedAt()
const count_OnEllipsis = (await opened.logged()).length
const fold_OnEllipsis = await foldAt()
const start = await opened.page.locator(".scope_Head_htmlView > .fold_Action_htmlView").nth(index_Scope).locator(".start_htmlView").boundingBox()
if (start === null) throw new Error("no Start all")
const point_Start = {
  x: start.x + start.width / 2,
  y: start.y + start.height / 2
}
await opened.page.mouse.move(point_Start.x, point_Start.y, { steps: 4 })
const fold_OnStart = await foldAt(point_Start)
await clickedAt()
const count_Pressed = (await opened.logged()).length
const fold_Pressed = await foldAt(point_Start)
await clickedAt()
const count_Again = (await opened.logged()).length
const fold_Again = await foldAt(point_Start)
const isShown_Keyboard = await opened.page.evaluate((index) => {
  const action = document.querySelectorAll(".scope_Head_htmlView > .fold_Action_htmlView")[index]?.querySelector(".folded_htmlView > button")
  if (!(action instanceof HTMLElement)) return false
  action.focus({ focusVisible: true } as FocusOptions)
  const isShown = getComputedStyle(action.closest(".folded_htmlView") ?? action).opacity !== "0"
  action.blur()
  return isShown
}, index_Scope)
await opened.page.mouse.move(2, 2)
await opened.page.mouse.move(point_Scope.x, point_Scope.y)
await opened.page.mouse.move(point_Start.x, point_Start.y, { steps: 4 })
const fold_Back = await foldAt(point_Start)
await opened.page.mouse.move(2, 2)
await opened.page.evaluate(() => document.querySelector(".document_htmlView")?.scrollTo(0, 0))
await opened.page.click(".trigger_Task_htmlView")
await opened.settled()
const openings_Card = await openingsOf(FOLDS__CARD)
// the card in an editor too narrow for its rows' things on one line, the
// example's at a window 800 wide: what of it runs past its edge, cut off
await opened.page.setViewportSize({
  width: 800,
  height: 900
})
await opened.settled()
const isOpen_Card = await opened.page.evaluate(() => getComputedStyle(document.querySelector(".card_Task_htmlView")!).visibility === "visible")
if (!isOpen_Card) {
  await opened.page.click(".trigger_Task_htmlView")
  await opened.settled()
}
const overrun_Narrow = await opened.page.evaluate(() => {
  const card = document.querySelector(".card_Task_htmlView")
  if (card === null) return ["no card"]
  const right = card.getBoundingClientRect().right - parseFloat(getComputedStyle(card).borderRightWidth)
  return [...card.querySelectorAll("*")]
    .filter((element) => element.getBoundingClientRect().width > 0 && getComputedStyle(element).visibility !== "hidden" && element.getBoundingClientRect().right > right + 0.5)
    .map((element) => element.className.toString())
})
const openings_Card_Narrow = await openingsOf(FOLDS__CARD)

const isWell = (opening: _Opening_Fold_) => opening.isStill && opening.isOpen && opening.isOnEllipsis

test("in the document, at the example's width, every fold in a frame's head, its label's and its scope's, and in a request group's heading, opens with nothing moving, and stays open, the pointer on its ellipsis, clear in its place, not on an action", () => {
  expect(openings_Wide.length).toBeGreaterThan(6)
  expect(new Set(openings_Wide.map((opening) => opening.where))).toEqual(new Set([
    "head_Proposals_htmlView",
    "scope_Head_htmlView",
    "head_Request_htmlView"
  ]))
  expect(openings_Wide.filter((opening) => !isWell(opening))).toEqual([])
})

test("narrow enough that a head's words fill its line, the same: nothing wraps as a fold opens", () => {
  expect(openings_Narrow.length).toBe(openings_Wide.length)
  expect(openings_Narrow.filter((opening) => !isWell(opening))).toEqual([])
})

test("a click on the ellipsis, the fold opened under the pointer, presses nothing, its actions beside it; Start all pressed where it is, the fold shut at once though the pointer's still on it, so a second click there does nothing; the keyboard on its action opening it; once the pointer's left the folds and come back, open again, Stop all where Start all was", () => {
  expect(fold_Opened).toEqual({ under: "ellipsis", isShown: true })
  expect(count_OnEllipsis).toBe(count_Opened)
  expect(fold_OnEllipsis).toEqual({ under: "ellipsis", isShown: true })
  expect(fold_OnStart).toEqual({ under: "Start all (2)", isShown: true })
  expect(count_Pressed).toBeGreaterThan(count_OnEllipsis)
  expect(fold_Pressed.isShown).toBe(false)
  expect(fold_Pressed.under).not.toStartWith("St")
  expect(count_Again).toBe(count_Pressed)
  expect(fold_Again.isShown).toBe(false)
  expect(isShown_Keyboard).toBe(true)
  expect(fold_Back).toEqual({ under: "Stop all (2)", isShown: true })
})

test("the task's card in an editor too narrow for its rows' things on one line: its rows wrapping, nothing past its edge, cut off, and every fold in it opening as ever, the pointer on its ellipsis", () => {
  expect(overrun_Narrow).toEqual([])
  expect(openings_Card_Narrow.length).toBe(openings_Card.length)
  expect(openings_Card_Narrow.filter((opening) => !isWell(opening))).toEqual([])
})

test("in the task's card, its head's fold, its Cancel beside the ellipsis, never under it, a document row's, a line's, and a request's own, the same", () => {
  expect(new Set(openings_Card.map((opening) => opening.where))).toEqual(new Set([
    "head_Card_htmlView",
    "document_Card_htmlView",
    "line_Card_htmlView",
    "head_Request_htmlView",
    "row_Said_htmlView"
  ]))
  expect(openings_Card.filter((opening) => !isWell(opening))).toEqual([])
})
