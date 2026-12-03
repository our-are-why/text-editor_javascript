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
// still open, the pointer on its actions, as the fold kept their room
// folded; where the room it opened into had been the line's next, its
// actions jumped away from the pointer and the fold shut again. And an
// action pressed with the pointer, Start all, in a frame's head: the fold
// shut at once, though the pointer's still on it, its ellipsis back under
// it, so a second click there does nothing, not Stop all, which took Start
// all's place; the keyboard on its action opening it, as ever; and, once
// the pointer's left the folds and come back, open again, Stop all under
// it

const opened = await openExample(
  "javascript",
  1
)
afterAll(() => opened.close())

interface _Opening_Fold_ {
  where: string
  isStill: boolean
  isOpen: boolean
  isOnActions: boolean
}

const openingsOf = async (selector_Folds: string): Promise<Array<_Opening_Fold_>> => {
  const count = await opened.page.evaluate((selector) => document.querySelectorAll(selector).length, selector_Folds)
  const openings: Array<_Opening_Fold_> = []
  for (let index = 0; index < count; index += 1) {
    // onto a card's fold's line first, as a person reaches one, so an
    // ellipsis shown only while its line's pointed at, a document's row's
    // in Proposals, shows
    const box_Line = await opened.page.evaluate(({
      selector,
      index
    }) => {
      const fold = document.querySelectorAll(selector)[index]
      return fold === undefined || fold.closest(".card_htmlView") === null ? null : fold.parentElement?.getBoundingClientRect().toJSON() ?? null
    }, {
      selector: selector_Folds,
      index
    })
    if (box_Line !== null) {
      await opened.page.mouse.move(box_Line.x + 2, box_Line.y + box_Line.height / 2)
      await opened.page.evaluate(() => new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve))))
    }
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
        isOnActions: document.elementFromPoint(x, y)?.closest(".folded_htmlView") !== null,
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
      isOnActions: after.isOnActions
    })
    await opened.page.mouse.move(2, 2)
  }
  return openings
}

const FOLDS__DOCUMENT = ".htmlView_editor :is(.head_Proposals_htmlView, .scope_Head_htmlView, .head_Request_htmlView) > .fold_Action_htmlView"
const FOLDS__CARD = ".htmlView_editor .card_Task_htmlView .fold_Action_htmlView:not(.row_Said_htmlView > *)"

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
const selector_Scope = ".scope_Head_htmlView > .fold_Action_htmlView:has(.start_htmlView)"
await opened.page.evaluate((selector) => document.querySelector(selector)?.scrollIntoView({ block: "center" }), selector_Scope)
await opened.settled()
const ellipsis_Scope = await opened.page.locator(`${selector_Scope} > .more_htmlView`).first().boundingBox()
if (ellipsis_Scope === null) throw new Error("no Start all behind an ellipsis")
const point_Scope = {
  x: ellipsis_Scope.x + ellipsis_Scope.width / 2,
  y: ellipsis_Scope.y + ellipsis_Scope.height / 2
}
// what's under the pointer, the ellipsis or an action's words, and whether
// the fold there shows its actions
const foldAt = () => opened.page.evaluate((point) => {
  const under = document.elementFromPoint(point.x, point.y)
  const actions = under?.closest(".fold_Action_htmlView")?.querySelector(":scope > .folded_htmlView")
  return {
    under: under?.matches(".more_htmlView") === true ? "ellipsis" : under?.closest("button")?.textContent ?? "nothing",
    isShown: actions !== null && actions !== undefined && getComputedStyle(actions).opacity !== "0"
  }
}, point_Scope)
// a frame head's scope: what it shows, its ellipsis folded or its actions
// open, at the head's end, and how many are staged hugging it, the scope's
// gap before it
const hugOf_Scope = () => opened.page.evaluate((selector) => {
  const fold = document.querySelector(selector)
  const head = fold?.parentElement
  const frame = head?.closest(".head_Proposals_htmlView")
  const value = head?.querySelector(":scope > .value_Scope_htmlView")
  const shown = fold?.querySelector(fold.matches(":hover") ? ":scope > .folded_htmlView" : ":scope > .more_htmlView")
  if (head === null || head === undefined || frame === null || frame === undefined || value === null || value === undefined || shown === null || shown === undefined) return null
  const right_Frame = frame.getBoundingClientRect().right - parseFloat(getComputedStyle(frame).paddingRight)
  return {
    isAtEnd: Math.abs(shown.getBoundingClientRect().right - right_Frame) < 0.5,
    isHugging: Math.abs(shown.getBoundingClientRect().left - value.getBoundingClientRect().right - parseFloat(getComputedStyle(head).columnGap)) < 0.5
  }
}, selector_Scope)
const clickedAt = async () => {
  await opened.page.mouse.down()
  await opened.page.mouse.up()
  await opened.settled()
}
const hug_Folded = await hugOf_Scope()
await opened.page.mouse.move(point_Scope.x, point_Scope.y)
const fold_Opened = await foldAt()
const hug_Open = await hugOf_Scope()
const count_Opened = (await opened.logged()).length
await clickedAt()
const count_Pressed = (await opened.logged()).length
const fold_Pressed = await foldAt()
await clickedAt()
const count_Again = (await opened.logged()).length
const fold_Again = await foldAt()
const isShown_Keyboard = await opened.page.evaluate((selector) => {
  const action = document.querySelector(`${selector} .folded_htmlView > button`)
  if (!(action instanceof HTMLElement)) return false
  action.focus({ focusVisible: true } as FocusOptions)
  const isShown = getComputedStyle(action.closest(".folded_htmlView") ?? action).opacity !== "0"
  action.blur()
  return isShown
}, ".scope_Head_htmlView > .fold_Action_htmlView:has(.stop_htmlView)")
await opened.page.mouse.move(2, 2)
await opened.page.mouse.move(point_Scope.x, point_Scope.y)
const fold_Back = await foldAt()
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

const isWell = (opening: _Opening_Fold_) => opening.isStill && opening.isOpen && opening.isOnActions

test("in the document, at the example's width, every fold in a frame's head, its label's and its scope's, and in a request group's heading, opens with nothing moving, and stays open, the pointer on its actions", () => {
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

test("an action pressed with the pointer, Start all, the fold shut at once though the pointer's still on it, its ellipsis back under it, so a second click there does nothing; the keyboard on its action opening it; once the pointer's left the folds and come back, open again, Stop all, which took Start all's place, under it", () => {
  expect(fold_Opened).toEqual({ under: "Start all (2)", isShown: true })
  expect(count_Pressed).toBeGreaterThan(count_Opened)
  expect(fold_Pressed).toEqual({ under: "ellipsis", isShown: false })
  expect(count_Again).toBe(count_Pressed)
  expect(fold_Again).toEqual({ under: "ellipsis", isShown: false })
  expect(isShown_Keyboard).toBe(true)
  expect(fold_Back).toEqual({ under: "Stop all (2)", isShown: true })
})

test("a frame head's scope, folded, its ellipsis at the head's end, how many are staged hugging it; open, its actions opening back from there, leftward, the figure beside them, hugging them, as before every fold kept its actions' room, which it still keeps, so nothing wraps as it opens; where its ellipsis had sat at the start of that room, the actions opening rightward", () => {
  expect(hug_Folded).toEqual({ isAtEnd: true, isHugging: true })
  expect(hug_Open).toEqual({ isAtEnd: true, isHugging: true })
})

test("the task's card in an editor too narrow for its rows' things on one line: its rows wrapping, nothing past its edge, cut off, and every fold in it opening as ever, the pointer on its actions", () => {
  expect(overrun_Narrow).toEqual([])
  expect(openings_Card_Narrow.length).toBe(openings_Card.length)
  expect(openings_Card_Narrow.filter((opening) => !isWell(opening))).toEqual([])
})

test("in the task's card, its head's fold, Scope Revisions' on its figure's line, and a group's, its requests' and its files', the same, a file's fold, in its row, as a request's is, tested with them", () => {
  expect(new Set(openings_Card.map((opening) => opening.where))).toEqual(new Set([
    "head_Card_htmlView",
    "line_Card_htmlView",
    "head_Request_htmlView"
  ]))
  expect(openings_Card.filter((opening) => !isWell(opening))).toEqual([])
})
