import {
  afterAll,
  expect,
  test
} from "bun:test"
import { openExample } from "./harness.ts"

// doctor's high contrast, asked for by a host as doctor's page asks for it,
// data-contrast="more" on the views' containers, with VS Code's high
// contrast colours set there, as its panel gives them: its grammar kept,
// every colour still saying what it said, a fill or a tint of one an edge
// in it, the main buttons' fills kept; what's neutral an edge in the ink
// mixed with the ground, never the host's light blue edge, which is the
// file's teal by another name; the lines as they are a rule beside the
// frame's bar, no stripes behind their words; a hover a dashed edge in the
// thing's own colour, the keyboard's ring as it was; every edge an outline
// or a border, so a system forcing its colours keeps it; and none of it
// where no host asks

const opened = await openExample(
  "javascript",
  1
)
afterAll(() => opened.close())

// VS Code's high contrast colours, as its panel sets them on the page
const COLORS__HIGH_CONTRAST = {
  "--view-ground": "#000000",
  "--view-ink": "#ffffff",
  "--view-menu-edge": "#6fc3df",
  "--view-input-edge": "#6fc3df",
  "--view-action-ink": "#ffffff"
}

const contrasted = (contrast: string | null) => opened.page.evaluate(({
  contrast,
  colors
}) => {
  for (const element of document.querySelectorAll(".htmlView_editor, .htmlView_board")) {
    const container = element.parentElement
    if (container === null) continue
    for (const [name, value] of Object.entries(colors)) container.style.setProperty(name, value)
    if (contrast === null) delete container.dataset["contrast"]
    else container.dataset["contrast"] = contrast
    container.hidden = false
  }
}, {
  contrast,
  colors: COLORS__HIGH_CONTRAST
})

// how each thing's drawn: its ground, its edge, its words, read where the
// page draws it, an element of the kind a test needs made where none is
const drawnOf = () => opened.page.evaluate(() => {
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
  const styleOf = (selector: string) => {
    const element = document.querySelector(selector)
    if (element === null) throw new Error(`nothing at ${selector}`)
    return getComputedStyle(element)
  }
  // the edge of what's drawn behind an element, its ::before
  const edgeOf_Before = (selector: string) => {
    const element = document.querySelector(selector)
    if (element === null) throw new Error(`nothing at ${selector}`)
    const style = getComputedStyle(element, "::before")
    return {
      ground: style.backgroundColor,
      outline: style.outlineStyle === "none" ? "none" : `${style.outlineStyle} ${style.outlineColor}`,
      ink: style.color
    }
  }
  const edgeOf = (selector: string) => {
    const style = styleOf(selector)
    return {
      ground: style.backgroundColor,
      outline: style.outlineStyle === "none" ? "none" : `${style.outlineStyle} ${style.outlineColor}`,
      ink: style.color
    }
  }
  // a Start where it sits among buttons, as in a form, made in an open
  // item's actions, as none's drawn in the example
  const actions = document.querySelector(".item_htmlView[data-state=\"OPEN\"] .actions_htmlView")
  const start = document.createElement("button")
  start.className = "action_htmlView start_htmlView"
  start.dataset["stateAfter"] = "REVISING"
  actions?.append(start)
  const start_Buttons = edgeOf(".item_htmlView[data-state=\"OPEN\"] .actions_htmlView > .start_htmlView")
  start.remove()
  const current = styleOf(".current_htmlView")
  const stale = styleOf(".line_htmlView[data-layer=\"MOVED_SINCE\"]")
  const head = styleOf(".head_Proposals_htmlView")
  return {
    proposals: colorOf("var(--accent_proposals_htmlView)"),
    revision: colorOf("var(--accent_revision_htmlView)"),
    file: colorOf("var(--accent_file_htmlView)"),
    edge: colorOf("var(--edge_htmlView)"),
    reject: edgeOf(".item_htmlView[data-state=\"OPEN\"] .action_htmlView[data-state-after=\"REJECTED\"]"),
    accept: edgeOf(".item_htmlView[data-state=\"OPEN\"] .action_htmlView:first-child"),
    fill: colorOf("var(--fill_proposals_htmlView)"),
    start_Buttons,
    start_Card: edgeOf(".actions_Card_htmlView > .start_htmlView"),
    more_Proposals: edgeOf(".head_Proposals_htmlView > .fold_Action_htmlView > .more_htmlView"),
    more_Request: edgeOf(".request_htmlView:not(.files_Proposals_htmlView) .more_htmlView"),
    more_Files: edgeOf(".files_Proposals_htmlView > .head_Request_htmlView .more_htmlView"),
    outline_Document_Current: styleOf(".document_Card_htmlView[aria-current]").outlineStyle,
    document_Current: edgeOf_Before(".document_Card_htmlView[aria-current] > .row_Said_htmlView"),
    chip: edgeOf(".value_Head_htmlView"),
    header: styleOf(".header_htmlView").borderBottomColor,
    head: `${head.borderTopStyle} ${head.borderTopColor} ${head.backgroundColor}`,
    proposed: [...document.querySelectorAll(".proposed_htmlView")].slice(0, 2).map((element) => {
      const style = getComputedStyle(element)
      return `${element.querySelector(".line_htmlView") === null ? "empty" : "lines"} ${style.borderTopStyle} ${style.borderBottomStyle}`
    }),
    current: `${current.backgroundImage} ${current.backgroundSize}`,
    stale: `${stale.backgroundImage} ${stale.backgroundSize}`,
    count: edgeOf(".htmlView_board [data-kind=\"YOURS\"] .count_Column_htmlView"),
    more_Tile: edgeOf(".htmlView_board .trigger_More_htmlView"),
    ink_More_Tile: colorOf("var(--view-placeholder-ink, color-mix(in srgb, CanvasText 58%, transparent))"),
    new_Board: edgeOf(".htmlView_board .new_Board_htmlView")
  }
})

// a colour with no hue, its red, green and blue the same, however it's
// written, rgb() or color(srgb)
const isNeutral = (color: string) => {
  const [red, green, blue] = color.match(/[\d.]+/g) ?? []
  return red !== undefined && red === green && green === blue
}

await contrasted("more")
await opened.settled()
const drawn = await drawnOf()
// pointed at, and then the keyboard on it
const reject = opened.page.locator(".item_htmlView[data-state=\"OPEN\"] .action_htmlView[data-state-after=\"REJECTED\"]").first()
await reject.scrollIntoViewIfNeeded()
await reject.hover()
const hovered = await reject.evaluate((element) => `${getComputedStyle(element).outlineStyle} ${getComputedStyle(element).outlineColor}`)
await opened.page.mouse.move(0, 0)
await reject.evaluate((element) => (element as HTMLElement).focus({ focusVisible: true } as FocusOptions))
const focused = await reject.evaluate((element) => `${getComputedStyle(element).outlineStyle} ${getComputedStyle(element).outlineWidth} ${getComputedStyle(element).outlineOffset}`)
await reject.evaluate((element) => (element as HTMLElement).blur())
// a system forcing its colours, as Windows' contrast themes do
await opened.page.emulateMedia({
  forcedColors: "active"
})
const forced = await opened.page.evaluate(() => {
  const outlineOf = (selector: string) => {
    const element = document.querySelector(selector)
    return element === null ? "none" : `${getComputedStyle(element).outlineStyle} ${getComputedStyle(element).outlineColor}`
  }
  return {
    reject: outlineOf(".item_htmlView[data-state=\"OPEN\"] .action_htmlView[data-state-after=\"REJECTED\"]"),
    accept: outlineOf(".item_htmlView[data-state=\"OPEN\"] .action_htmlView:first-child")
  }
})
await opened.page.emulateMedia({
  forcedColors: "none"
})
// and then no host asking
await contrasted(null)
await opened.settled()
const drawn_Off = await drawnOf()

test("every colour still says what it said: an open item's Reject in the proposals' colour, on no ground, a neutral edge round it; the main one, Accept, keeping its fill, its edge as clear as the ground", () => {
  expect(drawn.reject.ink).toBe(drawn.proposals)
  expect(drawn.reject.ground).toBe("rgba(0, 0, 0, 0)")
  expect(isNeutral(drawn.edge)).toBe(true)
  expect(drawn.reject.outline).toBe(`solid ${drawn.edge}`)
  expect(drawn.accept.ground).toBe(drawn.fill)
  expect(drawn.accept.outline).toBe("solid rgba(0, 0, 0, 0)")
})

test("a tint of a meaning an edge in it: Start among buttons edged in its plum, on a card's line words alone; each ellipsis ringed in its meaning, the proposals' indigo, a request's plum; the card's open document edged in indigo; a column's count edged in its column's colour, a task's ⋮ in its ink", () => {
  expect(drawn.start_Buttons.ground).toBe("rgba(0, 0, 0, 0)")
  expect(drawn.start_Buttons.outline).toBe(`solid ${drawn.revision}`)
  expect(drawn.start_Card.outline).toBe("none")
  expect(drawn.more_Proposals).toMatchObject({ ground: "rgba(0, 0, 0, 0)", outline: `solid ${drawn.proposals}` })
  expect(drawn.more_Request.outline).toBe(`solid ${drawn.revision}`)
  expect(drawn.more_Files.outline).toBe(`solid ${drawn.proposals}`)
  expect(drawn.document_Current).toMatchObject({ ground: "rgba(0, 0, 0, 0)", outline: `solid ${drawn.proposals}` })
  expect(drawn.outline_Document_Current).toBe("none")
  expect(drawn.count.outline).toBe(`solid ${drawn.count.ink}`)
  expect(drawn.count.ground).toBe("rgba(0, 0, 0, 0)")
  expect(drawn.more_Tile.outline).toBe(`solid ${drawn.ink_More_Tile}`)
})

test("what's neutral stays neutral: a chip and New edged in the ink mixed with the ground, on no ground; the header's edge and the list's start neutral too, though the host's edge is a light blue; the bands gone", () => {
  expect(drawn.chip).toMatchObject({ ground: "rgba(0, 0, 0, 0)", outline: `solid ${drawn.edge}` })
  expect(drawn.new_Board.outline).toBe(`solid ${drawn.edge}`)
  expect(isNeutral(drawn.header)).toBe(true)
  expect(drawn.head).toBe(`solid ${drawn.edge} rgba(0, 0, 0, 0)`)
})

test("the lines as they are a rule beside the frame's bar, as wide as it, no stripes; under a stale change the file's lines a rule in its teal; the lines as proposed between dashed edges, none where a proposal only takes lines out", () => {
  expect(drawn.current).toBe(`linear-gradient(${drawn.edge}, ${drawn.edge}) 3px 100%`)
  expect(drawn.stale).toBe(`linear-gradient(${drawn.file}, ${drawn.file}), none 3px 100%, auto`)
  expect(drawn.proposed).toEqual([
    "empty none none",
    "lines dashed dashed"
  ])
})

test("pointed at, a dashed edge in its own colour, Reject's indigo; the keyboard on it, its ring as it was", () => {
  expect(hovered).toBe(`dashed ${drawn.proposals}`)
  expect(focused).toBe("solid 2px 2px")
})

test("a system forcing its colours keeps the edges, drawn as outlines, the main one's too, its fill dropped", () => {
  expect(forced.reject).toStartWith("solid ")
  expect(forced.accept).toStartWith("solid ")
  expect(forced.accept).not.toBe("solid rgba(0, 0, 0, 0)")
})

test("where no host asks, none of it: Reject on its grey again, no edge, its words as they were; the lines as they are hatched", () => {
  expect(drawn_Off.reject.outline).toBe("none")
  expect(drawn_Off.reject.ground).not.toBe("rgba(0, 0, 0, 0)")
  expect(drawn_Off.reject.ink).toBe(drawn_Off.proposals)
  expect(drawn_Off.current).toContain("45deg")
})
