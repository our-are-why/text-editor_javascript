import {
  afterAll,
  expect,
  test
} from "bun:test"
import { openExample } from "./harness.ts"

// a new task drafted from the switcher, in the JavaScript example: beside
// its heading, folded, New task, in the revision's plum, as Add request
// is, and View board, neutral; View board showing the board, then saying
// Close board, pressed again hiding it, as the footer's figures toggle it,
// their chevron saying which, down while it's shut, up while it's open;
// New task
// opening a new task's form in the card, the keyboard in its box, Cancel
// putting the keyboard back on New task, the card open; written and
// added, a draft asked for, the editor moved into it, the switcher shut as
// on a choice, the keyboard in the text; and, the board shown, a task
// chosen from the keyboard, the switcher shut, the board's own New task,
// pressed from the keyboard, the pointer not moved, so nothing's released
// the switcher, opening the same form, the card shown, the keyboard in its
// box, Escape putting it back on New task, the card still shown

const opened = await openExample(
  "javascript",
  1
)
afterAll(() => opened.close())

const SELECTOR_CARD = ".card_Switcher_htmlView"

// an action beside the switcher's heading pressed as a person would: the
// card opened, the pointer on the heading's ellipsis, unfolding its
// actions, then on the action
const pressedInFold = async (selector: string) => {
  await opened.page.mouse.move(2, 2)
  await opened.settled()
  await opened.page.hover(".trigger_Switcher_htmlView")
  await opened.settled()
  const box = await opened.page.locator(`${SELECTOR_CARD} > .head_Card_htmlView .more_htmlView`).boundingBox()
  if (box === null) throw new Error("no ellipsis beside the switcher's heading")
  await opened.page.mouse.move(box.x + box.width / 2, box.y + box.height / 2, { steps: 4 })
  await opened.page.click(`${SELECTOR_CARD} ${selector}`)
}

// whether the board's shown, and the switcher's card, what's in it, where
// the keyboard is
const seen = () => opened.page.evaluate((selector_Card) => {
  const card = document.querySelector(selector_Card)
  const board = document.querySelector(".htmlView_board")?.parentElement
  return {
    isShown_Board: board instanceof HTMLElement && !board.hidden,
    expanded_Footer: document.querySelector(".tasks_Footer_htmlView")?.getAttribute("aria-expanded") ?? null,
    isShown_Card: card !== null && getComputedStyle(card).visibility === "visible",
    isShut: document.querySelector(".switcher_Header_htmlView")?.hasAttribute("data-shut") ?? false,
    isForm: (card?.querySelector(".asking_htmlView") ?? null) !== null,
    focused: document.activeElement?.getAttribute("data-ask") ?? document.activeElement?.className ?? null
  }
}, SELECTOR_CARD)

await opened.settled()
await opened.page.hover(".trigger_Switcher_htmlView")
await opened.settled()
const actions = await opened.page.evaluate((selector_Card) => {
  const editor = document.querySelector(".htmlView_editor")
  if (editor === null) throw new Error("no editor")
  const colorOf = (value: string) => {
    const probe = document.createElement("i")
    probe.style.color = value
    editor.append(probe)
    const color = getComputedStyle(probe).color
    probe.remove()
    return color
  }
  return {
    labels: [...document.querySelectorAll(`${selector_Card} .actions_Card_htmlView > .action_htmlView`)].map((element) => element.textContent),
    ink_Draft: getComputedStyle(document.querySelector(`${selector_Card} [data-ask="NEW_TASK"]`)!).color,
    ink_Board: getComputedStyle(document.querySelector(`${selector_Card} [data-board]`)!).color,
    // each heading's actions on the baseline of the words before them,
    // measured by zero height probes, folded, as they're laid out folded
    // as open, and its ellipsis on the middle of their capitals, their
    // baseline less half a 1cap probe, in the page's font and in another
    isOnBaseline: (() => {
      const baselineOf = (element: Element) => {
        const probe = document.createElement("span")
        probe.style.cssText = "display: inline-block; width: 0; height: 0; vertical-align: baseline"
        element.append(probe)
        const y = probe.getBoundingClientRect().top
        probe.remove()
        return y
      }
      const capOf = (element: Element) => {
        const probe = document.createElement("span")
        probe.style.cssText = "display: inline-block; width: 0; height: 1cap; vertical-align: baseline"
        element.append(probe)
        const height = probe.getBoundingClientRect().height
        probe.remove()
        return height
      }
      const placesOf = () => [
        [`${selector_Card} > .head_Card_htmlView > .label_Card_htmlView`, `${selector_Card} > .head_Card_htmlView .folded_htmlView > button`],
        [".card_Task_htmlView > .head_Card_htmlView > .state_Card_htmlView", ".card_Task_htmlView > .head_Card_htmlView .folded_htmlView > button"],
        ['.card_Document_htmlView [aria-label="Scope Revisions"] > .line_Card_htmlView > .value_Card_htmlView', '.card_Document_htmlView [aria-label="Scope Revisions"] > .line_Card_htmlView .folded_htmlView > button'],
        ['.card_Document_htmlView [aria-label="Proposals"] > .head_Card_htmlView > .label_Card_htmlView', '.card_Document_htmlView [aria-label="Proposals"] > .head_Card_htmlView .folded_htmlView > button'],
        ['.card_Task_htmlView [aria-label="Proposals"] > .head_Card_htmlView > .label_Card_htmlView', '.card_Task_htmlView [aria-label="Proposals"] > .head_Card_htmlView .folded_htmlView > button'],
        [".card_Task_htmlView .head_Request_htmlView > .label_Request_htmlView", ".card_Task_htmlView .head_Request_htmlView .folded_htmlView > button"]
      ].map(([words, action]) => {
        const element_Words = document.querySelector(words ?? "")
        const element_Action = document.querySelector(action ?? "")
        const box_More = element_Action?.closest(".fold_Action_htmlView")?.querySelector(".more_htmlView")?.getBoundingClientRect()
        if (element_Words === null || element_Action === null || box_More === undefined) return null
        const baseline = baselineOf(element_Words)
        const elements_Action = [...element_Action.parentElement?.querySelectorAll(":scope > button") ?? []]
        return {
          isActionOnBaseline: elements_Action.every((element) => Math.abs(baseline - baselineOf(element)) <= 0.25),
          isEllipsisOnMiddle: Math.abs((box_More.top + box_More.bottom) / 2 - (baseline - capOf(element_Words) / 2)) <= 0.25
        }
      })
      const places = placesOf()
      const style = document.createElement("style")
      style.textContent = '.htmlView_editor, .htmlView_editor * { font-family: "Liberation Serif", serif }'
      document.head.append(style)
      const places_Serif = placesOf()
      style.remove()
      return [
        ...places,
        ...places_Serif
      ]
    })(),
    hug: [
      [`${selector_Card} > .head_Card_htmlView`, ":scope > .label_Card_htmlView"],
      [".card_Task_htmlView > .head_Card_htmlView", ":scope > .state_Card_htmlView"],
      ['.card_Document_htmlView [aria-label="Scope Revisions"] > .line_Card_htmlView', ":scope > .value_Card_htmlView"],
      ['.card_Document_htmlView [aria-label="Proposals"] > .head_Card_htmlView', ":scope > .label_Card_htmlView"],
      ['.card_Task_htmlView [aria-label="Proposals"] > .head_Card_htmlView', ":scope > .label_Card_htmlView"],
      [".card_Task_htmlView .head_Request_htmlView", ":scope > .label_Request_htmlView"]
    ].map(([selector_Head, selector_Words]) => {
      const head = document.querySelector(selector_Head ?? "")
      const words = head?.querySelector(selector_Words ?? "")?.getBoundingClientRect()
      const more = head?.querySelector(".more_htmlView")?.getBoundingClientRect()
      const actions = head?.querySelector(".folded_htmlView")?.getBoundingClientRect()
      if (head === null || head === undefined || words === undefined || more === undefined || actions === undefined) return null
      return {
        isAfterWords: Math.abs(more.left - words.right - 0.45 * parseFloat(getComputedStyle(document.documentElement).fontSize)) <= 0.5,
        isOpeningFromIt: Math.abs(actions.left - more.left) <= 0.5
      }
    }),
    revision: colorOf("var(--accent_revision_htmlView)"),
    neutral: colorOf("var(--view-action-ink, light-dark(#3b3b3b, #cccccc))")
  }
}, SELECTOR_CARD)
// View board, then Close board, then the footer's figures, twice
await pressedInFold("[data-board]")
await opened.settled()
const seen_Board = await seen()
const label_Shown = await opened.page.evaluate((selector_Card) => document.querySelector(`${selector_Card} [data-board]`)?.textContent ?? null, SELECTOR_CARD)
await pressedInFold("[data-board]")
await opened.settled()
const seen_Again = await seen()
const label_Hidden = await opened.page.evaluate((selector_Card) => document.querySelector(`${selector_Card} [data-board]`)?.textContent ?? null, SELECTOR_CARD)
await opened.page.mouse.move(2, 2)
await opened.page.click(".tasks_Footer_htmlView")
await opened.settled()
const seen_Footer = await seen()
await opened.page.click(".tasks_Footer_htmlView")
await opened.settled()
const seen_Footer_Again = await seen()
// New task, then Cancel
await pressedInFold('[data-ask="NEW_TASK"]')
await opened.settled()
const seen_Form = await seen()
await opened.page.click(`${SELECTOR_CARD} [data-request="CLOSE"]`)
await opened.settled()
const seen_Canceled = await seen()
// New task, written and added
await pressedInFold('[data-ask="NEW_TASK"]')
await opened.settled()
const count_Before = (await opened.logged()).length
await opened.page.keyboard.type("Log every retry's delay")
await opened.page.click(`${SELECTOR_CARD} [data-request="ADD"]`)
await opened.settled()
const logged_Added = (await opened.logged()).slice(count_Before)
const seen_Added = await seen()
const name_Task = await opened.page.evaluate(() => document.querySelector(".name_Task_htmlView")?.textContent ?? null)
// the board shown, a task chosen from the keyboard, then the board's Draft
// task, the pointer left where it is, on the footer
await opened.page.click(".tasks_Footer_htmlView")
await opened.settled()
await opened.page.focus(".trigger_Switcher_htmlView")
// past the heading's New task and Close board, to the tasks
await opened.page.keyboard.press("Tab")
await opened.page.keyboard.press("Tab")
await opened.page.keyboard.press("Tab")
await opened.page.keyboard.press("Tab")
await opened.page.keyboard.press("Enter")
await opened.settled()
const seen_Chosen = await seen()
await opened.page.focus(".htmlView_board .new_Board_htmlView")
await opened.page.keyboard.press("Enter")
await opened.settled()
const seen_FromBoard = await seen()
await opened.page.keyboard.type("Say how long the whole retry can take")
await opened.page.keyboard.press("Escape")
await opened.settled()
const seen_Escaped = await seen()
// No task's card: switched to No task, its name pointed at, its card's
// Level Revisions alone; Add request, written and added, drafting a new
// task, the request its own
await opened.page.keyboard.press("Escape")
await opened.page.mouse.move(2, 2)
await opened.settled()
await opened.page.hover(".trigger_Switcher_htmlView")
await opened.settled()
await opened.page.click(`${SELECTOR_CARD} .choice_Switcher_htmlView[data-switch="MANUAL"]`)
await opened.page.mouse.move(2, 2)
await opened.settled()
await opened.page.hover(".manual_Header_htmlView > .trigger_Task_htmlView")
await opened.settled()
const card_NoTask = await opened.page.evaluate(() => {
  const card = document.querySelector(".manual_Header_htmlView > .card_Task_htmlView")
  return {
    isShown: card !== null && getComputedStyle(card).visibility === "visible",
    sections: [...card?.querySelectorAll(".section_Card_htmlView") ?? []].map((section) => section.getAttribute("aria-label")),
    actions: [...card?.querySelectorAll("button") ?? []].map((button) => button.textContent)
  }
})
await opened.page.click('.manual_Header_htmlView [data-ask="TASK"]')
await opened.settled()
const form_NoTask = await opened.page.evaluate(() => ({
  label: document.querySelector(".manual_Header_htmlView .asking_htmlView")?.getAttribute("aria-label") ?? null,
  focused: document.activeElement?.className ?? null
}))
const count_Before_NoTask = (await opened.logged()).length
await opened.page.keyboard.type("Say what a call gives retry")
await opened.page.click('.manual_Header_htmlView [data-request="ADD"]')
await opened.settled()
const logged_NoTask = (await opened.logged()).slice(count_Before_NoTask)
const drafted_NoTask = await opened.page.evaluate(() => ({
  name: document.querySelector(".name_Task_htmlView")?.textContent ?? null,
  requests_Task: [...document.querySelectorAll('.card_Task_htmlView [aria-label="Level Revisions"] .notes_Said_htmlView')].map((notes) => notes.textContent),
  requests_Document: [...document.querySelectorAll('.card_Document_htmlView [aria-label="Level Revisions"] .notes_Said_htmlView')].map((notes) => notes.textContent)
}))
// the file's card's form, opened, left empty by a click in the text: the
// form and the card gone in the next frame, not the card a moment after;
// then the file's name pointed at again, its card shown again
await opened.page.mouse.move(2, 2)
await opened.settled()
await opened.page.hover(".trigger_Document_htmlView")
await opened.settled()
await opened.page.click('.card_Document_htmlView [data-ask="DOCUMENT"]')
await opened.settled()
const isOpen_Form = await opened.page.evaluate(() => document.querySelector(".card_Document_htmlView .asking_htmlView") !== null)
const box_Text = await opened.page.locator(".document_htmlView .text_htmlView").nth(2).boundingBox()
if (box_Text === null) throw new Error("no text to click")
await opened.page.mouse.click(box_Text.x + 4, box_Text.y + box_Text.height / 2)
const left_Card = await opened.page.evaluate(async () => {
  await new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve)))
  const card = document.querySelector(".card_Document_htmlView")
  return {
    isForm: card === null ? null : card.querySelector(".asking_htmlView") !== null,
    visibility: card === null ? null : getComputedStyle(card).visibility
  }
})
await opened.page.hover(".trigger_Document_htmlView")
await opened.settled()
const visibility_Back = await opened.page.evaluate(() => {
  const card = document.querySelector(".card_Document_htmlView")
  return card === null ? null : getComputedStyle(card).visibility
})
// No task again, its card's form: Add, Start, Draft and Cancel, Draft as
// neutral as Cancel, Add filled with the plum; written and drafted, a new
// task made and set aside, the editor still in No task
await opened.page.mouse.move(2, 2)
await opened.settled()
await opened.page.hover(".trigger_Switcher_htmlView")
await opened.settled()
await opened.page.click(`${SELECTOR_CARD} .choice_Switcher_htmlView[data-switch="MANUAL"]`)
await opened.page.mouse.move(2, 2)
await opened.settled()
await opened.page.hover(".manual_Header_htmlView > .trigger_Task_htmlView")
await opened.settled()
await opened.page.click('.manual_Header_htmlView [data-ask="TASK"]')
await opened.settled()
const form_Ways = await opened.page.evaluate(() => {
  const buttons = [...document.querySelectorAll<HTMLElement>(".manual_Header_htmlView .asking_htmlView > .actions_htmlView > button")]
  const inkOf = (kind: string) => {
    const button = buttons.find((element) => element.getAttribute("data-request") === kind)
    return button === undefined ? null : getComputedStyle(button).color
  }
  const add = buttons.find((element) => element.getAttribute("data-request") === "ADD")
  const draft = buttons.find((element) => element.getAttribute("data-request") === "DRAFT")
  return {
    labels: buttons.map((button) => button.textContent),
    isDraftAsCancel: inkOf("DRAFT") !== null && inkOf("DRAFT") === inkOf("CLOSE"),
    isAddFilled: add !== undefined && draft !== undefined && getComputedStyle(add).backgroundColor !== getComputedStyle(draft).backgroundColor
  }
})
await opened.page.keyboard.type("Say how retry gives up")
await opened.page.click('.manual_Header_htmlView [data-request="DRAFT"]')
await opened.settled()
const drafted_Aside = await opened.page.evaluate(() => ({
  in: document.querySelector(".header_htmlView .name_Manual_htmlView, .header_htmlView .name_Task_htmlView")?.textContent ?? null,
  tasks: [...document.querySelectorAll('.choice_Switcher_htmlView[data-switch="TASK"] .label_Option_htmlView')].map((label) => label.textContent).filter((label) => label === "Say how retry gives up")
}))
// the switcher's New task opened, then No task's name pointed at, another
// of the header's cards: left empty, the form put away and the switcher's
// card shut, No task's shown; written in, the form kept, its words too
const switcherWhenOver = async (typed: string) => {
  await pressedInFold('[data-ask="NEW_TASK"]')
  await opened.settled()
  if (typed !== "") await opened.page.keyboard.type(typed)
  await opened.page.hover(".manual_Header_htmlView > .trigger_Task_htmlView")
  await opened.settled()
  return opened.page.evaluate(() => {
    const card_Switcher = document.querySelector(".card_Switcher_htmlView")
    const card_Over = document.querySelector(".manual_Header_htmlView > .card_Task_htmlView")
    const notes = card_Switcher?.querySelector<HTMLTextAreaElement>(".asking_htmlView > .notes_htmlView")
    return {
      form: notes === null || notes === undefined ? null : notes.value,
      isShown_Switcher: card_Switcher !== null && getComputedStyle(card_Switcher).visibility === "visible",
      isShown_Over: card_Over !== null && getComputedStyle(card_Over).visibility === "visible"
    }
  })
}
const over_Empty = await switcherWhenOver("")
const over_Written = await switcherWhenOver("Say what retry logs")
// the switcher's chevron clicked, its card kept open by the keyboard on
// it, the pointer gone; then No task's name pointed at: the switcher's
// card shut at once, the keyboard out of it, and still shut once the
// pointer's left No task's
await opened.page.keyboard.press("Escape")
await opened.page.mouse.move(2, 2)
await opened.settled()
await opened.page.click(".trigger_Switcher_htmlView")
await opened.page.mouse.move(2, 2)
await opened.settled()
const shownOf = () => opened.page.evaluate(async () => {
  await new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve)))
  const visibilityOf = (selector: string) => {
    const card = document.querySelector(selector)
    return card === null ? null : getComputedStyle(card).visibility
  }
  return {
    switcher: visibilityOf(".card_Switcher_htmlView"),
    noTask: visibilityOf(".manual_Header_htmlView > .card_Task_htmlView"),
    isKeyboardInSwitcher: document.activeElement?.closest(".switcher_Header_htmlView") !== null && document.activeElement?.closest(".switcher_Header_htmlView") !== undefined
  }
})
const persisted_Held = await shownOf()
await opened.page.hover(".manual_Header_htmlView > .trigger_Task_htmlView")
const persisted_Over = await shownOf()
await opened.page.mouse.move(2, 2)
await opened.settled()
const persisted_After = await shownOf()

test("beside the switcher's heading, folded as a task card's ends are, New task, in the revision's plum, as Add request is, and View board, neutral, where they'd sat under its tasks, and View board had been All tasks…", () => {
  expect(actions.labels).toEqual([
    "New task",
    "View board"
  ])
  expect(actions.ink_Draft).toBe(actions.revision)
  expect(actions.ink_Board).toBe(actions.neutral)
})

test("a card heading's actions hug the words before them, the switcher's Switch task, a task card's where it stands, a section's its label, Proposals', a task's listing its files as a file's lists none, Scope Revisions' its figure, a group of requests' its label, each a heading's gap, 0.45rem, after them, where a group of requests' had been 0.6rem: its ellipsis the heading's gap after them, the actions, Apply, Cancel and the like, opening from it, where they sat at the card's right edge, opening back from it", () => {
  expect(actions.hug).toEqual(Array.from({ length: 6 }, () => ({
    isAfterWords: true,
    isOpeningFromIt: true
  })))
})

test("a card heading's actions on the baseline of the words before them, the switcher's on Switch task's, a task card's on where it stands, a section's on its label's, Scope Revisions' on its figure's, a group of requests' on its label's, where, centred on the heading's ellipsis, their larger letters had sat 0.73px under; and its ellipsis on the middle of those words' capitals, in the page's font and in another, where, centred on its actions, it had sat 1.13px under a task card's and apart in another font", () => {
  expect(actions.isOnBaseline).toEqual(Array.from({ length: 12 }, () => ({
    isActionOnBaseline: true,
    isEllipsisOnMiddle: true
  })))
})

test("View board shows the board, then says Close board, and pressed hides it, where pressed again it had still shown it; the footer's figures toggle it too, their chevron up while it's shown and down once it's shut, the host holding whether it's shown", () => {
  expect(seen_Board.isShown_Board).toBe(true)
  expect(seen_Board.expanded_Footer).toBe("true")
  expect(label_Shown).toBe("Close board")
  expect(seen_Again.isShown_Board).toBe(false)
  expect(seen_Again.expanded_Footer).toBe("false")
  expect(label_Hidden).toBe("View board")
  expect(seen_Footer.isShown_Board).toBe(true)
  expect(seen_Footer.expanded_Footer).toBe("true")
  expect(seen_Footer_Again.isShown_Board).toBe(false)
  expect(seen_Footer_Again.expanded_Footer).toBe("false")
})

test("New task opens a new task's form in the card, the keyboard in its box; Cancel puts the keyboard back on New task, the card open", () => {
  expect(seen_Form).toMatchObject({
    isShown_Card: true,
    isForm: true,
    focused: "notes_htmlView"
  })
  expect(seen_Canceled).toMatchObject({
    isShown_Card: true,
    isForm: false,
    focused: "NEW_TASK"
  })
})

test("written and added, a draft asked for, the editor moved into it, the switcher shut as on a choice, the keyboard in the text", () => {
  expect(logged_Added).toEqual([
    {
      drafted: "Log every retry's delay",
      words: null,
      way: "ADD"
    }
  ])
  expect(name_Task).toBe("Log every retry's delay")
  expect(seen_Added).toMatchObject({
    isShown_Card: false,
    isShut: true,
    isForm: false,
    focused: "input_htmlView"
  })
})

test("the board shown, a task chosen from the keyboard, the switcher shut, the board's New task, the pointer not moved, opens the same form, the card shown, the keyboard in its box; Escape puts it back on New task, the card still shown", () => {
  expect(seen_Chosen).toMatchObject({
    isShown_Board: true,
    isShut: true,
    focused: "input_htmlView"
  })
  expect(seen_FromBoard).toMatchObject({
    isShown_Board: true,
    isShown_Card: true,
    isForm: true,
    focused: "notes_htmlView"
  })
  expect(seen_Escaped).toMatchObject({
    isShown_Card: true,
    isForm: false,
    focused: "NEW_TASK"
  })
})

test("No task, pointed at, opens a card as a task's name does, of the task's level alone, its Level Revisions, Add request; its form says it drafts a new task; written and added, a draft made, the editor in it, the request the task's own, not the file's, where No task had opened no card", () => {
  expect(card_NoTask).toEqual({
    isShown: true,
    sections: ["Level Revisions"],
    actions: ["Add request"]
  })
  expect(form_NoTask).toEqual({
    label: "New task",
    focused: "notes_htmlView"
  })
  expect(logged_NoTask).toEqual([
    {
      requested: "Say what a call gives retry",
      words: null
    }
  ])
  expect(drafted_NoTask).toEqual({
    name: "Say what a call gives retry",
    requests_Task: ["Say what a call gives retry"],
    requests_Document: []
  })
})

test("a card's empty form left by a click in the text: the form and the card gone together, in the next frame, where the form had gone and the card, held open no longer, faded a moment after, two steps; the file's name pointed at again, its card shown again", () => {
  expect(isOpen_Form).toBe(true)
  expect(left_Card).toEqual({
    isForm: false,
    visibility: "hidden"
  })
  expect(visibility_Back).toBe("visible")
})

test("No task's form offers Add, Start, Draft and Cancel, Draft as neutral as Cancel, Add filled in the plum; written and drafted, a new task's made and set aside, the editor still in No task, where a request sent from No task had always moved the editor into its new task", () => {
  expect(form_Ways).toEqual({
    labels: [
      "Add",
      "Start",
      "Draft",
      "Cancel"
    ],
    isDraftAsCancel: true,
    isAddFilled: true
  })
  expect(drafted_Aside).toEqual({
    in: "No task",
    tasks: ["Say how retry gives up"]
  })
})

test("a card's empty form left for another of the header's cards, pointed at, is put away and its card shut, the switcher's New task's for No task's, as clicking out of it does, where it had stayed open under the card pointed at and was still there coming back; one written in is kept, its words with it", () => {
  expect(over_Empty).toEqual({
    form: null,
    isShown_Switcher: false,
    isShown_Over: true
  })
  expect(over_Written).toMatchObject({
    form: "Say what retry logs",
    isShown_Over: true
  })
})

test("a card held open by the keyboard alone, its chevron clicked, gives it up as another of the header's cards is pointed at, shut at once, and stays shut once the pointer's left that one, where it had stayed open beside it and after", () => {
  expect(persisted_Held).toEqual({
    switcher: "visible",
    noTask: "hidden",
    isKeyboardInSwitcher: true
  })
  expect(persisted_Over).toEqual({
    switcher: "hidden",
    noTask: "visible",
    isKeyboardInSwitcher: false
  })
  expect(persisted_After).toEqual({
    switcher: "hidden",
    noTask: "hidden",
    isKeyboardInSwitcher: false
  })
})
