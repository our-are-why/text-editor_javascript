import type { Page } from "playwright-core"
import {
  openExample,
  settledOn,
  type _Opened_Example_
} from "./harness.ts"

export {
  actionsOf__Seed,
  type _Action_Fuzz_,
  runOf__Actions,
  type _Kept_Browser_,
  type _Api___runOf__Actions_,
  type _Run_Fuzz_,
  type _Finding_Fuzz_,
  shrunkOf__Actions,
  type _Api___shrunkOf__Actions_,
  saidOf__Action
}

// the editor's input fuzzed, its keyboard's module and its mouse's,
// source/ui/editor/modules/, with the EditContext's text input beside them:
// a run of the browser's own input, trusted, as a person's is, drawn from a
// seed, on one of the playground's examples, keys with every modifier,
// text typed key by key and put in whole, compositions as an input method
// makes them, clicks, double and triple and with Shift, drags and the
// wheel; and, after each step, what must hold of an editor: nothing thrown,
// everything drawn settling, no two changes' rings meeting, nor a solid one
// left open where it isn't cut by a wrap, one caret, drawn after every edit, the caret
// in view once the keyboard has moved it or edited, the EditContext told
// the caret's line as drawn, its head where the caret is, what's typed
// landing just before it, a click on a line's text putting the caret on
// that row; and, at the run's end, from the keyboard, every edit left
// undone redone, then every edit undone giving back the document as
// proposed that the run began with, and every one redone giving back what
// it was at the top. A run that fails is shrunk to the fewest steps that
// fail the same way, each tried on the page opened again, and its steps
// given as said and as data, to run again. Kinds of step can be left out,
// as COMPOSE, while what it finds is known. Run on the JavaScript and
// Markdown examples: the grammar example draws its viewers with no host,
// so nothing typed into it is kept or undone
//
// Each run draws, from its seed, the few families of steps it draws from,
// a swarm, and the page's width, a laptop's, a smaller window's or a
// narrow one's; among its steps, bursts of keys pressed with the page's
// frames held, so none is drawn between them, and Tab and Escape.
//
// bun tests/browser/fuzz.ts <example> <first seed> <seeds> <steps> <shrink|keep> [kinds left out…]
// bun tests/browser/fuzz.ts <example> replay <a finding kept, tests/corpus/browser/…json>

type _Action_Fuzz_ =
  | _KEY_Action_Fuzz_
  | _TYPE_Action_Fuzz_
  | _COMPOSE_Action_Fuzz_
  | _CLICK_Action_Fuzz_
  | _DRAG_Action_Fuzz_
  | _WHEEL_Action_Fuzz_
  | _BURST_Action_Fuzz_
  | _REWIND_Action_Fuzz_

interface _KEY_Action_Fuzz_ {
  kind: "KEY"
  key: string
}

// typed key by key, as Playwright types what's on a US keyboard, or put in
// whole, as Chromium's own insertText, as a dictation or a paste from
// outside would
interface _TYPE_Action_Fuzz_ {
  kind: "TYPE"
  text: string
  isKeys: boolean
}

// an input method's composition, each text in turn, then committed, or put
// away with nothing
interface _COMPOSE_Action_Fuzz_ {
  kind: "COMPOSE"
  texts: Array<string>
  text_Committed: string | null
}

// a point on one of the lines in view, as fractions: which line of those in
// view, across its text, from its start to its last character's end, and
// down its box
interface _Point_Fuzz_ {
  line: number
  x: number
  y: number
}

interface _CLICK_Action_Fuzz_ {
  kind: "CLICK"
  point: _Point_Fuzz_
  count: number
  isShift: boolean
}

interface _DRAG_Action_Fuzz_ {
  kind: "DRAG"
  from: _Point_Fuzz_
  to: _Point_Fuzz_
  steps: number
}

interface _WHEEL_Action_Fuzz_ {
  kind: "WHEEL"
  delta_Y: number
}

// keys pressed one after another with the page's frames held, so none is
// drawn between them however fast a script presses, then let go
interface _BURST_Action_Fuzz_ {
  kind: "BURST"
  keys: Array<string>
}

// every edit redone, undone, then redone, from the keyboard
interface _REWIND_Action_Fuzz_ {
  kind: "REWIND"
}

interface _Api___actionsOf__Seed_ {
  seed: number
  count: number
  kinds_Left: Array<_Action_Fuzz_["kind"]>
}

// a run's steps, drawn from its seed: a click on a line first, so the
// keyboard's in the editor, and every edit undone and redone last; between,
// steps of the few families the run draws, a swarm, so a long run of one
// family, many deletes, many bursts, happens at all
function actionsOf__Seed({
  seed,
  count,
  kinds_Left
}: _Api___actionsOf__Seed_): Array<_Action_Fuzz_> {
  const random = randomOf__Seed(seed)
  const families_Drawn = families_Step.filter(() => random() < 0.6)
  const families_Run = families_Drawn.length === 0 ? families_Step : families_Drawn
  return [
    {
      kind: "CLICK",
      point: pointOf__Random(random),
      count: 1,
      isShift: false
    },
    ...Array.from(
      {
        length: count
      },
      () => actionOf__Random({
        random,
        families_Run,
        kinds_Left
      })
    ),
    {
      kind: "REWIND"
    }
  ]
}

// the page's width for a run, drawn from its seed apart from its steps: a
// laptop's most often, else a smaller window's, or a narrow one's
function widthOf__Seed(
  seed: number
): number {
  return pickOf__Random({
    random: randomOf__Seed(seed ^ 0x5bd1e995),
    items: [
      1440,
      1440,
      1024,
      640
    ]
  })
}

// a finding kept, as `bun run fuzz` keeps one, to run again
interface _Kept_Browser_ {
  width: number
  actions: Array<_Action_Fuzz_>
}

type _Random_ = () => number

// mulberry32
function randomOf__Seed(
  seed: number
): _Random_ {
  let state = seed >>> 0
  return () => {
    state = (state + 0x6D2B79F5) >>> 0
    let mixed = state
    mixed = Math.imul(
      mixed ^ (mixed >>> 15),
      mixed | 1
    )
    mixed ^= mixed + Math.imul(
      mixed ^ (mixed >>> 7),
      mixed | 61
    )
    return ((mixed ^ (mixed >>> 14)) >>> 0) / 4294967296
  }
}

interface _Api___pickOf__Random_<Item> {
  random: _Random_
  items: Array<Item>
}

function pickOf__Random<Item>({
  random,
  items
}: _Api___pickOf__Random_<Item>): Item {
  const item = items[Math.floor(random() * items.length)]
  if (item === undefined) throw new Error("nothing to pick from")
  return item
}

const keys_Move = [
  "ArrowLeft",
  "ArrowRight",
  "ArrowUp",
  "ArrowDown",
  "Home",
  "End"
]

const modifiers_Move = [
  "",
  "",
  "",
  "Shift+",
  "Shift+",
  "Alt+",
  "Control+",
  "Meta+",
  "Shift+Alt+",
  "Shift+Control+",
  "Shift+Meta+"
]

const keys_Edit = [
  "Backspace",
  "Backspace",
  "Delete",
  "Alt+Backspace",
  "Control+Backspace",
  "Meta+Backspace",
  "Alt+Delete",
  "Meta+Delete",
  "Enter",
  "Shift+Enter"
]

const keys_History = [
  "Control+z",
  "Control+z",
  "Control+Shift+z",
  "Control+y",
  "Meta+z",
  "Meta+Shift+z"
]

const keys_Clipboard = [
  "Control+c",
  "Control+x",
  "Control+v",
  "Control+v"
]

const texts_Typed = [
  "a",
  "x",
  "the ",
  "Hello, world",
  " ",
  "  ",
  "(",
  "}",
  "**",
  "`",
  "é",
  "e\u0301",
  "👍🏽",
  "👨‍👩‍👧",
  "漢字",
  "שלום",
  "مرحبا",
  "\n",
  "a\nb",
  "\t"
]

const compositions = [
  [
    "k",
    "か"
  ],
  [
    "n",
    "ni",
    "に",
    "にほ",
    "日本"
  ],
  [
    "´",
    "é"
  ],
  [
    "ㅎ",
    "하",
    "한"
  ]
]

interface _Api___actionOf__Random_ {
  random: _Random_
  families_Run: Array<_Family_Step_>
  kinds_Left: Array<_Action_Fuzz_["kind"]>
}

// a step drawn at random from the run's families, as each's weighed, drawn
// again while it's of a kind left out, a few times, then a click
function actionOf__Random({
  random,
  families_Run,
  kinds_Left
}: _Api___actionOf__Random_): _Action_Fuzz_ {
  const weight_All = families_Run.reduce(
    (weight, family) => weight + family.weight,
    0
  )
  for (let count = 0; count < 100; count = count + 1) {
    let roll = random() * weight_All
    const family = families_Run.find((family_Each) => {
      roll = roll - family_Each.weight
      return roll < 0
    }) ?? families_Step[0]
    const action = family?.made(random)
    if (action !== undefined && !kinds_Left.includes(action.kind)) return action
  }
  return {
    kind: "CLICK",
    point: pointOf__Random(random),
    count: 1,
    isShift: false
  }
}

// the families steps are drawn from, each weighed as often as it's drawn
// where every family is, and how a step of it's made
interface _Family_Step_ {
  name: string
  weight: number
  made: (random: _Random_) => _Action_Fuzz_
}

const families_Step: Array<_Family_Step_> = [
  {
    name: "move",
    weight: 34,
    made: (random) => ({
      kind: "KEY",
      key: pickOf__Random({
        random,
        items: modifiers_Move
      }) + pickOf__Random({
        random,
        items: keys_Move
      })
    })
  },
  {
    name: "edit",
    weight: 12,
    made: (random) => ({
      kind: "KEY",
      key: pickOf__Random({
        random,
        items: keys_Edit
      })
    })
  },
  {
    name: "history",
    weight: 7,
    made: (random) => ({
      kind: "KEY",
      key: pickOf__Random({
        random,
        items: keys_History
      })
    })
  },
  {
    name: "clipboard",
    weight: 4,
    made: (random) => ({
      kind: "KEY",
      key: pickOf__Random({
        random,
        items: keys_Clipboard
      })
    })
  },
  {
    name: "focus",
    weight: 2,
    made: (random) => ({
      kind: "KEY",
      key: pickOf__Random({
        random,
        items: keys_Focus
      })
    })
  },
  {
    name: "type",
    weight: 15,
    made: (random) => {
      const text = pickOf__Random({
        random,
        items: texts_Typed
      })
      return {
        kind: "TYPE",
        text,
        isKeys: /^[\x20-\x7e\n]*$/.test(text) && random() < 0.5
      }
    }
  },
  {
    name: "compose",
    weight: 3,
    made: (random) => {
      const texts = pickOf__Random({
        random,
        items: compositions
      })
      return {
        kind: "COMPOSE",
        texts,
        text_Committed: random() < 0.8 ? texts.at(-1) ?? null : null
      }
    }
  },
  {
    name: "click",
    weight: 13,
    made: (random) => {
      const roll_Count = random()
      return {
        kind: "CLICK",
        point: pointOf__Random(random),
        count: roll_Count < 0.8 ? 1 : roll_Count < 0.92 ? 2 : 3,
        isShift: random() < 0.2
      }
    }
  },
  {
    name: "drag",
    weight: 8,
    made: (random) => ({
      kind: "DRAG",
      from: pointOf__Random(random),
      to: pointOf__Random(random),
      steps: 1 + Math.floor(random() * 8)
    })
  },
  {
    name: "wheel",
    weight: 4,
    made: (random) => ({
      kind: "WHEEL",
      delta_Y: Math.round((random() - 0.5) * 1600)
    })
  },
  {
    name: "burst",
    weight: 5,
    made: (random) => ({
      kind: "BURST",
      keys: Array.from(
        {
          length: 2 + Math.floor(random() * 5)
        },
        () => pickOf__Random({
          random,
          items: keys_Burst
        })
      )
    })
  }
]

// what a burst presses: moves, edits, and letters, as fast as a script can
const keys_Burst = [
  "ArrowUp",
  "ArrowDown",
  "ArrowLeft",
  "ArrowRight",
  "End",
  "Home",
  "Enter",
  "Backspace",
  "Delete",
  "a",
  "x",
  "Space",
  "Shift+ArrowLeft",
  "Shift+ArrowDown"
]

// the keys that take the focus about: Tab out and back, and Escape, which
// closes what's open
const keys_Focus = [
  "Tab",
  "Shift+Tab",
  "Escape"
]

function pointOf__Random(
  random: _Random_
): _Point_Fuzz_ {
  return {
    line: random(),
    x: -0.15 + random() * 1.4,
    y: random() < 0.85 ? 0.1 + random() * 0.8 : random()
  }
}

// how a step's said, short, in a run's log and a shrunk run's steps
function saidOf__Action(
  action: _Action_Fuzz_
): string {
  return saidMap__Kind_Action[action.kind](action as never)
}

type _SaidMap__Kind_Action_ = {
  [Kind in _Action_Fuzz_["kind"]]: (action: Extract<_Action_Fuzz_, { kind: Kind }>) => string
}

const saidMap__Kind_Action: _SaidMap__Kind_Action_ = {
  KEY: (action) => `KEY ${action.key}`,
  TYPE: (action) => `TYPE ${JSON.stringify(action.text)}${action.isKeys ? " by keys" : ""}`,
  COMPOSE: (action) => `COMPOSE ${action.texts.join(" → ")}${action.text_Committed === null ? ", put away" : `, committed ${action.text_Committed}`}`,
  CLICK: (action) => `CLICK${action.isShift ? " Shift" : ""}${action.count === 1 ? "" : ` ×${action.count}`} ${saidOf__Point(action.point)}`,
  DRAG: (action) => `DRAG ${saidOf__Point(action.from)} → ${saidOf__Point(action.to)} in ${action.steps}`,
  WHEEL: (action) => `WHEEL ${action.delta_Y}`,
  BURST: (action) => `BURST ${action.keys.join(" ")}`,
  REWIND: () => "REWIND"
}

function isKind__Action(
  kind: string
): kind is _Action_Fuzz_["kind"] {
  return Object.hasOwn(
    saidMap__Kind_Action,
    kind
  )
}

function saidOf__Point(
  point: _Point_Fuzz_
): string {
  return `line ${point.line.toFixed(3)} x ${point.x.toFixed(3)} y ${point.y.toFixed(3)}`
}

interface _Finding_Fuzz_ {
  kind: string
  detail: string
  index: number
}

interface _Run_Fuzz_ {
  finding: _Finding_Fuzz_ | null
  count_Edited: number
}

interface _Api___runOf__Actions_ {
  opened: _Opened_Example_
  actions: Array<_Action_Fuzz_>
}

// a run of steps on the example opened again, as it was first opened, what its
// source counted before kept first, under `bun run coverage`, as the page
// counts afresh; stopped at the first that fails; the page kept on the example
// while its steps go, a link's click, by the mouse or by Enter, not followed,
// as Tab can take the focus to one of the playground's links, which are the
// playground's, not the editor's
async function runOf__Actions({
  opened,
  actions
}: _Api___runOf__Actions_): Promise<_Run_Fuzz_> {
  const page = opened.page
  await opened.covered()
  await page.reload()
  await page.waitForSelector(".htmlView_editor .line_htmlView")
  await settledOn(page)
  await page.evaluate(() => document.addEventListener(
    "click",
    (event) => {
      if (event.target instanceof Element && event.target.closest("a[href]") !== null) event.preventDefault()
    },
    true
  ))
  return await stepsOf__Run({
    opened,
    actions
  })
}

// the run's steps, each checked after it's done; what undoing everything
// should give back, the text the run began with, or as it was when the
// editor last moved to another task, mode or file, as Space on a button Tab
// reached can, its undoing starting afresh there
async function stepsOf__Run({
  opened,
  actions
}: _Api___runOf__Actions_): Promise<_Run_Fuzz_> {
  const page = opened.page
  await page.mouse.move(
    1,
    1
  )
  opened.errors.length = 0
  let text_Start = await textOf__Page(page)
  let count_Edited = 0
  let caret_Before: _Rect_Caret_ | null = null
  for (const [index, action] of actions.entries()) {
    const count_Logged = (await opened.logged()).length
    let point_Clicked: _Clicked_Point_ | null = null
    try {
      point_Clicked = await performed__Action({
        opened,
        action
      })
    } catch (error) {
      return {
        finding: {
          kind: "STEP_THREW",
          detail: error instanceof Error ? error.message : String(error),
          index
        },
        count_Edited
      }
    }
    try {
      await settledOn(page)
    } catch (error) {
      return {
        finding: {
          kind: "UNSETTLED",
          detail: error instanceof Error ? error.message : String(error),
          index
        },
        count_Edited
      }
    }
    const entries = (await opened.logged()).slice(count_Logged)
    const edits = entries.filter((entry) => typeof entry["edited"] === "string")
    count_Edited = count_Edited + edits.length
    if (entries.some((entry) => keys_Moved.some((key) => key in entry))) text_Start = await textOf__Page(page)
    const probe = await probeOf__Page(page)
    const detail = await brokenOf__Step({
      page,
      opened,
      action,
      probe,
      caret_Before,
      point_Clicked,
      edits: edits.length,
      edits_Text: edits.filter((entry) => entry["edited"] === "TEXT").length,
      text_Start
    })
    caret_Before = probe.caret
    if (detail !== null) {
      return {
        finding: {
          kind: detail.kind,
          detail: detail.detail,
          index
        },
        count_Edited
      }
    }
  }
  return {
    finding: null,
    count_Edited
  }
}

// what the playground logs where the editor's moved to another task, mode
// or file
const keys_Moved = [
  "switched",
  "ended",
  "opened",
  "drafted"
]

interface _Api___performed__Action_ {
  opened: _Opened_Example_
  action: _Action_Fuzz_
}

// the step done with the browser's own input; for a click, where it landed
// and what was under it, as a click on a line's text is checked
function performed__Action({
  opened,
  action
}: _Api___performed__Action_): Promise<_Clicked_Point_ | null> {
  return (performMap__Kind_Action[action.kind] as (api_Perform: _Api___perform__Kind_<_Action_Fuzz_["kind"]>) => Promise<_Clicked_Point_ | null>)({
    opened,
    page: opened.page,
    action
  })
}

type _PerformMap__Kind_Action_ = {
  [Kind in _Action_Fuzz_["kind"]]: (api_Perform: _Api___perform__Kind_<Kind>) => Promise<_Clicked_Point_ | null>
}

interface _Api___perform__Kind_<Kind extends _Action_Fuzz_["kind"]> {
  opened: _Opened_Example_
  page: Page
  action: Extract<_Action_Fuzz_, { kind: Kind }>
}

const performMap__Kind_Action: _PerformMap__Kind_Action_ = {
  KEY: async ({
    page,
    action
  }) => {
    await page.keyboard.press(action.key)
    return null
  },
  // by keys wherever the focus is, as keys go; put in whole only where the
  // editor has the focus, as a dictation or a paste from outside puts
  // nothing in a button
  TYPE: async ({
    page,
    action
  }) => {
    if (action.isKeys) {
      await page.keyboard.type(action.text)
      return null
    }
    const isFocused = await page.evaluate(() => document.activeElement?.classList.contains("input_htmlView") === true)
    if (isFocused) await page.keyboard.insertText(action.text)
    return null
  },
  // through Chromium's own input method events, as an input method's
  // window sends them; only where the editor has the focus, as an input
  // method composes nothing where what's focused can't be typed in, as a
  // button Tab reached, where Chromium's events had still put the words in
  // the editor and left it composing, every key after ignored
  COMPOSE: async ({
    page,
    action
  }) => {
    const isFocused = await page.evaluate(() => document.activeElement?.classList.contains("input_htmlView") === true)
    if (!isFocused) return null
    const session = await page.context().newCDPSession(page)
    for (const text of action.texts) {
      await session.send(
        "Input.imeSetComposition",
        {
          text,
          selectionStart: text.length,
          selectionEnd: text.length
        }
      )
    }
    if (action.text_Committed === null) {
      await session.send(
        "Input.imeSetComposition",
        {
          text: "",
          selectionStart: 0,
          selectionEnd: 0
        }
      )
    } else {
      await session.send(
        "Input.insertText",
        {
          text: action.text_Committed
        }
      )
    }
    await session.detach()
    return null
  },
  CLICK: async ({
    page,
    action
  }) => {
    const point = await screenOf__Point({
      page,
      point: action.point
    })
    if (point === null) return null
    await page.mouse.move(
      point.x,
      point.y
    )
    if (action.isShift) await page.keyboard.down("Shift")
    for (let count = 1; count <= action.count; count = count + 1) {
      await page.mouse.down({
        clickCount: count
      })
      await page.mouse.up({
        clickCount: count
      })
    }
    if (action.isShift) await page.keyboard.up("Shift")
    return point
  },
  DRAG: async ({
    page,
    action
  }) => {
    const from = await screenOf__Point({
      page,
      point: action.from
    })
    const to = await screenOf__Point({
      page,
      point: action.to
    })
    if (from === null || to === null) return null
    await page.mouse.move(
      from.x,
      from.y
    )
    await page.mouse.down()
    await page.mouse.move(
      to.x,
      to.y,
      {
        steps: action.steps
      }
    )
    await page.mouse.up()
    return null
  },
  // turned in the middle of the editor's document, till the scroll it set
  // going has ended, which settling doesn't wait on, so where a later step
  // lands is the same each run
  // turned only where the editor can scroll that way: at its end, the wheel
  // would scroll the page, where the playground stacks the editor below what
  // it's about in a narrow window, which isn't the editor's; and where the
  // harness can't say its scroll ended, left to the settling after every
  // step, which fails a scroll that never ends
  WHEEL: async ({
    opened,
    page,
    action
  }) => {
    const middle = await page.evaluate((delta_Y) => {
      const element = document.querySelector(".htmlView_editor .document_htmlView")
      const rect = element?.getBoundingClientRect()
      if (element === null || rect === undefined) return null
      const isRoom = delta_Y < 0 ? element.scrollTop > 0 : element.scrollTop < element.scrollHeight - element.clientHeight - 1
      return isRoom
        ? {
          x: rect.left + rect.width / 2,
          y: Math.min(
            rect.top + rect.height / 2,
            (rect.top + Math.min(
              rect.bottom,
              innerHeight
            )) / 2
          )
        }
        : null
    }, action.delta_Y)
    if (middle === null) return null
    await page.mouse.move(
      middle.x,
      middle.y
    )
    await opened.wheeled(
      0,
      action.delta_Y
    ).catch(() => {})
    return null
  },
  // the page's frames held, each asked for kept, not drawn, while the keys
  // go, then let go, as tests/browser/fast.test.ts holds them
  BURST: async ({
    page,
    action
  }) => {
    await page.evaluate(() => {
      const window_Held = window as unknown as _Window_Held_ & Window
      window_Held.frames_Held = []
      window_Held.requestAnimationFrame_Real = window.requestAnimationFrame
      window_Held.cancelAnimationFrame_Real = window.cancelAnimationFrame
      window.requestAnimationFrame = (callback) => {
        window_Held.frames_Held.push(callback)
        return -window_Held.frames_Held.length
      }
      window.cancelAnimationFrame = (id) => {
        if (id < 0) window_Held.frames_Held[-id - 1] = null
        else window_Held.cancelAnimationFrame_Real.call(
          window,
          id
        )
      }
    })
    try {
      for (const key of action.keys) await page.keyboard.press(key)
    } finally {
      await page.evaluate(() => {
        const window_Held = window as unknown as _Window_Held_ & Window
        window.requestAnimationFrame = window_Held.requestAnimationFrame_Real
        window.cancelAnimationFrame = window_Held.cancelAnimationFrame_Real
        for (const callback of window_Held.frames_Held) {
          if (callback !== null) window.requestAnimationFrame(callback)
        }
      })
    }
    return null
  },
  // checked as a whole, after it's done, by rewoundOf__Page
  REWIND: () => Promise.resolve(null)
}

interface _Window_Held_ {
  frames_Held: Array<FrameRequestCallback | null>
  requestAnimationFrame_Real: typeof requestAnimationFrame
  cancelAnimationFrame_Real: typeof cancelAnimationFrame
}

interface _Clicked_Point_ {
  x: number
  y: number
  // whether what's under the point is a line's own text, nothing else on it,
  // not a note, not a control, inside its text's extent
  isOnText: boolean
}

interface _Api___screenOf__Point_ {
  page: Page
  point: _Point_Fuzz_
}

// a point on the screen for a point on a line, among those in view: none
// where none's in view
function screenOf__Point({
  page,
  point
}: _Api___screenOf__Point_): Promise<_Clicked_Point_ | null> {
  return page.evaluate((point_Line) => {
    const element_Scroller = document.querySelector(".htmlView_editor .document_htmlView")
    if (!(element_Scroller instanceof HTMLElement)) return null
    const view = element_Scroller.getBoundingClientRect()
    const elements_Text = [...element_Scroller.querySelectorAll(".line_htmlView > .text_htmlView")].filter((element) => {
      const rect = element.getBoundingClientRect()
      return rect.height > 0 && rect.bottom > view.top + 4 && rect.top < view.bottom - 4
    })
    const element_Text = elements_Text[Math.floor(point_Line.line * elements_Text.length)]
    if (element_Text === undefined) return null
    const rect = element_Text.getBoundingClientRect()
    let right = rect.left
    const walker = document.createTreeWalker(
      element_Text,
      NodeFilter.SHOW_TEXT
    )
    for (let node = walker.nextNode(); node !== null; node = walker.nextNode()) {
      if (node.parentElement?.closest(".note_htmlView") !== null) continue
      const range = document.createRange()
      range.selectNodeContents(node)
      for (const rect_Each of range.getClientRects()) {
        right = Math.max(
          right,
          rect_Each.right
        )
      }
    }
    const top = Math.max(
      rect.top,
      view.top + 2
    )
    const bottom = Math.min(
      rect.bottom,
      view.bottom - 2
    )
    const width = Math.max(
      right - rect.left,
      8
    )
    const x = rect.left + point_Line.x * width
    const y = top + point_Line.y * (bottom - top)
    const element_At = document.elementFromPoint(
      x,
      y
    )
    const isOnText = point_Line.x > 0.02 && point_Line.x < 0.98 && point_Line.y > 0.1 && point_Line.y < 0.9 && right - rect.left > 8 && element_At !== null && element_At.closest(".text_htmlView") === element_Text && element_At.closest(".note_htmlView, button, a, [role], input, textarea") === null
    return {
      x,
      y,
      isOnText
    }
  }, point)
}

// the document as proposed: the lines every run draws but a frame's lines
// as they are, each line's own text, its notes left out, in order; so
// what's shown of it, a frame folded or reshaped, which isn't an edit, isn't
// in it, and every edit is
function textOf__Page(
  page: Page
): Promise<string> {
  return page.evaluate(() => [...document.querySelectorAll(".htmlView_editor .run_htmlView")].filter((element_Run) => !(element_Run.getAttribute("data-run") ?? "").endsWith("-current")).flatMap((element_Run) => [...element_Run.querySelectorAll(":scope > .line_htmlView > .text_htmlView")].map((element_Text) => [...element_Text.childNodes].filter((node) => !(node instanceof Element && node.classList.contains("note_htmlView"))).map((node) => node.textContent).join(""))).join("\n"))
}

interface _Probe_Fuzz_ {
  isFocused: boolean
  count_Caret: number
  caret: _Rect_Caret_ | null
  isInView_Caret: boolean
  line_Caret: string | null
  offset_Caret: number | null
  context: _Context_Edit_ | null
}

interface _Rect_Caret_ {
  left: number
  top: number
  bottom: number
  // its top in the document, wherever it's scrolled to
  top_Document: number
}

interface _Context_Edit_ {
  text: string
  selectionStart: number
  selectionEnd: number
}

// what's drawn of the caret, the line it's on and where on it, and what the
// EditContext's been told
function probeOf__Page(
  page: Page
): Promise<_Probe_Fuzz_> {
  return page.evaluate(async () => {
    await new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve)))
    const element_Input = document.querySelector(".htmlView_editor > .input_htmlView")
    const carets = [...document.querySelectorAll(".htmlView_editor .caret_htmlView")]
    const element_Caret = carets[0]
    const context = element_Input instanceof HTMLElement && element_Input.editContext !== null
      ? {
        text: element_Input.editContext.text,
        selectionStart: element_Input.editContext.selectionStart,
        selectionEnd: element_Input.editContext.selectionEnd
      }
      : null
    const isFocused = element_Input !== null && document.activeElement === element_Input
    if (element_Caret === undefined) {
      return {
        isFocused,
        count_Caret: 0,
        caret: null,
        isInView_Caret: false,
        line_Caret: null,
        offset_Caret: null,
        context
      }
    }
    const rect_Caret = element_Caret.getBoundingClientRect()
    const view = document.querySelector(".htmlView_editor .document_htmlView")?.getBoundingClientRect()
    const middle = (rect_Caret.top + rect_Caret.bottom) / 2
    const element_Text = [...element_Caret.closest(".run_htmlView")?.querySelectorAll(":scope > .line_htmlView > .text_htmlView") ?? []].find((element) => {
      const rect = element.getBoundingClientRect()
      return rect.top <= middle && middle <= rect.bottom
    })
    let line_Caret: string | null = null
    let offset_Caret: number | null = null
    if (element_Text !== undefined) {
      const nodes = [...element_Text.childNodes].filter((node) => !(node instanceof Element && node.classList.contains("note_htmlView")))
      line_Caret = nodes.map((node) => node.textContent).join("")
      // the grapheme boundary on the caret's row nearest the caret
      const texts: Array<Text> = []
      for (const node of nodes) {
        if (node instanceof Text) texts.push(node)
        else {
          const walker = document.createTreeWalker(
            node,
            NodeFilter.SHOW_TEXT
          )
          for (let each = walker.nextNode(); each !== null; each = walker.nextNode()) if (each instanceof Text) texts.push(each)
        }
      }
      let start = 0
      let distance_Best = Number.POSITIVE_INFINITY
      const segmenter = new Intl.Segmenter(
        undefined,
        {
          granularity: "grapheme"
        }
      )
      // where a boundary's drawn on the caret's row: before the character
      // after it, or, at the end, after the character before it
      const placeOf = (
        text: Text,
        offset: number,
        isEnd: boolean
      ) => {
        const range = document.createRange()
        range.setStart(
          text,
          isEnd ? offset - 1 : offset
        )
        range.setEnd(
          text,
          isEnd ? offset : offset + 1
        )
        const rects = [...range.getClientRects()].filter((rect) => rect.top <= middle && middle <= rect.bottom)
        const rect = rects[0]
        return rect === undefined ? null : isEnd ? rect.right : rect.left
      }
      for (const text of texts) {
        const boundaries = [...segmenter.segment(text.data)].map((segment) => segment.index)
        for (const boundary of [...boundaries, text.length]) {
          const x = boundary < text.length
            ? placeOf(
              text,
              boundary,
              false
            )
            : text.length > 0
              ? placeOf(
                text,
                text.length,
                true
              )
              : null
          if (x === null) continue
          const distance = Math.abs(x - rect_Caret.left)
          if (distance < distance_Best) {
            distance_Best = distance
            offset_Caret = start + boundary
          }
        }
        start = start + text.length
      }
      if (distance_Best > 3) offset_Caret = null
    }
    return {
      isFocused,
      count_Caret: carets.length,
      caret: {
        left: rect_Caret.left,
        top: rect_Caret.top,
        bottom: rect_Caret.bottom,
        top_Document: rect_Caret.top - (view?.top ?? 0) + (document.querySelector(".htmlView_editor .document_htmlView")?.scrollTop ?? 0)
      },
      isInView_Caret: view !== undefined && rect_Caret.top >= view.top - 1 && rect_Caret.bottom <= view.bottom + 1,
      line_Caret,
      offset_Caret,
      context
    }
  })
}

interface _Api___brokenOf__Step_ {
  page: Page
  opened: _Opened_Example_
  action: _Action_Fuzz_
  probe: _Probe_Fuzz_
  caret_Before: _Rect_Caret_ | null
  point_Clicked: _Clicked_Point_ | null
  edits: number
  edits_Text: number
  text_Start: string
}

interface _Broken_Fuzz_ {
  kind: string
  detail: string
}

const regexp_RightToLeft = /[\u0590-\u08ff]/

// what of what must hold doesn't, after a step, or nothing
async function brokenOf__Step({
  page,
  opened,
  action,
  probe,
  caret_Before,
  point_Clicked,
  edits,
  edits_Text,
  text_Start
}: _Api___brokenOf__Step_): Promise<_Broken_Fuzz_ | null> {
  if (opened.errors.length > 0) {
    return {
      kind: "ERROR",
      detail: opened.errors.join("; ")
    }
  }
  const broken_Rings = await ringsBrokenOf__Page(page)
  if (broken_Rings !== null) return broken_Rings
  if (action.kind === "REWIND") {
    return rewoundOf__Page({
      page,
      opened,
      text_Start
    })
  }
  if (probe.count_Caret > 1) {
    return {
      kind: "CARETS",
      detail: `${probe.count_Caret} carets drawn`
    }
  }
  if (probe.isFocused && probe.caret === null && edits > 0) {
    return {
      kind: "CARET_GONE",
      detail: `after ${saidOf__Action(action)}, which edited, the editor's focused with no caret drawn, so what's typed next goes nowhere`
    }
  }
  if (!probe.isFocused || probe.caret === null) {
    if (point_Clicked?.isOnText === true && action.kind === "CLICK" && action.count === 1 && !action.isShift) {
      return {
        kind: "CLICK_PLACES",
        detail: `a click on a line's text at ${Math.round(point_Clicked.x)}, ${Math.round(point_Clicked.y)} left the editor ${probe.isFocused ? "focused" : "unfocused"} with ${probe.count_Caret} carets`
      }
    }
    return null
  }
  if (point_Clicked?.isOnText === true && action.kind === "CLICK" && action.count === 1 && !action.isShift && (point_Clicked.y < probe.caret.top - 2 || point_Clicked.y > probe.caret.bottom + 2)) {
    return {
      kind: "CLICK_ROW",
      detail: `a click on a line's text at y ${Math.round(point_Clicked.y)} put the caret on the row ${Math.round(probe.caret.top)} to ${Math.round(probe.caret.bottom)}`
    }
  }
  const isMoved_Caret = caret_Before === null || Math.abs(caret_Before.left - probe.caret.left) > 0.5 || Math.abs(caret_Before.top_Document - probe.caret.top_Document) > 0.5
  if ((action.kind === "KEY" || action.kind === "TYPE" || action.kind === "COMPOSE" || action.kind === "BURST") && (edits > 0 || isMoved_Caret) && !probe.isInView_Caret) {
    return {
      kind: "CARET_VIEW",
      detail: `after ${saidOf__Action(action)} the caret's at ${Math.round(probe.caret.top)} to ${Math.round(probe.caret.bottom)}, out of view`
    }
  }
  if (probe.context !== null && probe.line_Caret !== null) {
    const context = probe.context
    if (context.selectionStart < 0 || context.selectionEnd < 0 || context.selectionStart > context.text.length || context.selectionEnd > context.text.length) {
      return {
        kind: "CONTEXT_SELECTION",
        detail: `the EditContext's selection ${context.selectionStart} to ${context.selectionEnd} is outside its text, ${JSON.stringify(context.text)}`
      }
    }
    // the EditContext holds the lines the selection covers, as drawn, a
    // line break between each: the one its head is on is the caret's
    const start_Head = context.selectionEnd === 0
      ? 0
      : context.text.lastIndexOf(
        "\n",
        context.selectionEnd - 1
      ) + 1
    const end_Head = context.text.indexOf(
      "\n",
      context.selectionEnd
    )
    const line_Head = context.text.slice(
      start_Head,
      end_Head === -1 ? undefined : end_Head
    )
    if (line_Head !== probe.line_Caret) {
      return {
        kind: "CONTEXT_TEXT",
        detail: `the EditContext's line at its head, ${JSON.stringify(line_Head)}, isn't the caret's, ${JSON.stringify(probe.line_Caret)}`
      }
    }
    if (probe.offset_Caret !== null && !regexp_RightToLeft.test(probe.line_Caret) && context.selectionEnd - start_Head !== probe.offset_Caret) {
      return {
        kind: "CONTEXT_CARET",
        detail: `the EditContext's head, ${context.selectionEnd - start_Head} into its line ${JSON.stringify(line_Head)}, isn't where the caret's drawn, ${probe.offset_Caret} into it`
      }
    }
  }
  const text_Typed = action.kind === "TYPE" ? action.text : action.kind === "COMPOSE" ? action.text_Committed : null
  if (text_Typed !== null && edits_Text > 0 && probe.line_Caret !== null && probe.offset_Caret !== null && !regexp_RightToLeft.test(probe.line_Caret) && !regexp_RightToLeft.test(text_Typed)) {
    const text_Last = text_Typed.split("\n").at(-1) ?? ""
    if (!probe.line_Caret.slice(0, probe.offset_Caret).endsWith(text_Last)) {
      return {
        kind: "TYPED_AT_CARET",
        detail: `typed ${JSON.stringify(text_Typed)}, the caret's ${probe.offset_Caret} into ${JSON.stringify(probe.line_Caret)}, not just after it`
      }
    }
  }
  return null
}

// rings that meet, or are left open, as never may be, in any run of lines:
// two changes' rings nearer than twice the block inset, or, one inside the
// other's stretch, nearer than the nest, measured between their fills, the
// straight shapes their dashes and waves are fitted to; and a solid ring
// with a side open where no wrap cuts it, its seams saying where one does,
// as room's made at every end a character presses on. What a ring's of,
// its source, its place and its side, says which it is
function ringsBrokenOf__Page(
  page: Page
): Promise<_Broken_Fuzz_ | null> {
  return page.evaluate(() => {
    interface _Point_ {
      x: number
      y: number
    }
    interface _Subpath_ {
      points: Array<_Point_>
      isClosed: boolean
    }
    const subpathsOf = (d: string): Array<_Subpath_> => d
      .split(/(?=M)/)
      .map((piece) => ({
        points: [...piece.matchAll(/(-?[\d.]+(?:e-?\d+)?)[ ,]+(-?[\d.]+(?:e-?\d+)?)/g)].map((match) => ({
          x: Number(match[1]),
          y: Number(match[2])
        })),
        isClosed: /Z\s*$/.test(piece.trim())
      }))
      .filter((subpath) => subpath.points.length > 0)
    const segmentsOf = (subpath: _Subpath_): Array<[_Point_, _Point_]> => subpath.points.flatMap((
      point,
      index
    ) => {
      const next = subpath.points[index + 1] ?? (subpath.isClosed ? subpath.points[0] : undefined)
      return next === undefined
        ? []
        : [[
          point,
          next
        ]]
    })
    const toSegment = (
      point: _Point_,
      [
        start,
        end
      ]: [_Point_, _Point_]
    ) => {
      const dx = end.x - start.x
      const dy = end.y - start.y
      const length = dx * dx + dy * dy
      const along = length === 0 ? 0 : Math.max(
        0,
        Math.min(
          1,
          ((point.x - start.x) * dx + (point.y - start.y) * dy) / length
        )
      )
      return Math.hypot(
        point.x - (start.x + along * dx),
        point.y - (start.y + along * dy)
      )
    }
    const betweenSegments = (
      one: [_Point_, _Point_],
      other: [_Point_, _Point_]
    ) => Math.min(
      toSegment(
        one[0],
        other
      ),
      toSegment(
        one[1],
        other
      ),
      toSegment(
        other[0],
        one
      ),
      toSegment(
        other[1],
        one
      )
    )
    const isInside = (
      point: _Point_,
      polygon: Array<_Point_>
    ) => polygon.reduce(
      (
        isIn,
        corner,
        index
      ) => {
        const before = polygon.at(index - 1) ?? corner
        return (corner.y > point.y) !== (before.y > point.y) && point.x < (before.x - corner.x) * (point.y - corner.y) / (before.y - corner.y) + corner.x ? !isIn : isIn
      },
      false
    )
    const nameOf = (element: Element) => `${element.hasAttribute("data-yours") ? "your " : ""}${element.getAttribute("data-source") ?? (element.hasAttribute("data-since") ? "what changed since" : "something")}'s change${element.hasAttribute("data-place") ? ` ${element.getAttribute("data-place")}` : ""}${element.hasAttribute("data-side") ? `, ${element.getAttribute("data-side")}` : ""}`
    const saidOf = (subpaths: Array<_Subpath_>) => subpaths.map((subpath) => subpath.points.map((point) => `${Math.round(point.x)},${Math.round(point.y)}`).join(" ")).join(" | ")
    for (const svgElement of document.querySelectorAll(".htmlView_editor svg.underlays_htmlView")) {
      const run = svgElement.closest(".run_htmlView")?.getAttribute("data-run") ?? "a run"
      const style = getComputedStyle(svgElement)
      const block = parseFloat(style.getPropertyValue("--insetBlock_underlay_htmlView"))
      const nest = parseFloat(style.getPropertyValue("--nest_underlay_htmlView"))
      const fills = [...svgElement.querySelectorAll("path.area_htmlView[data-change]:not([data-notch])")].map((element) => ({
        element,
        subpaths: subpathsOf(element.getAttribute("d") ?? "")
      }))
      for (const [index, one] of fills.entries()) {
        for (const other of fills.slice(index + 1)) {
          const isNested = [
            [
              one,
              other
            ],
            [
              other,
              one
            ]
          ].some(([outer, inner]) => outer !== undefined && inner !== undefined && outer.subpaths.some((subpath_Outer) => inner.subpaths.every((subpath_Inner) => subpath_Inner.points.every((point) => isInside(
            point,
            subpath_Outer.points
          )))))
          const least = isNested ? nest : 2 * block
          const distance = Math.min(...one.subpaths.flatMap((subpath_One) => segmentsOf(subpath_One).flatMap((segment_One) => other.subpaths.flatMap((subpath_Other) => segmentsOf(subpath_Other).map((segment_Other) => betweenSegments(
            segment_One,
            segment_Other
          ))))))
          if (distance < least - 0.05) {
            return {
              kind: "RINGS_MEET",
              detail: `in ${run}, the rings of ${nameOf(one.element)} and of ${nameOf(other.element)}${isNested ? ", one inside the other," : ""} are ${distance.toFixed(2)}px apart, nearer than ${least.toFixed(2)}: ${saidOf(one.subpaths)} and ${saidOf(other.subpaths)}`
            }
          }
        }
      }
      for (const element of svgElement.querySelectorAll("path.underlay_htmlView[data-change]:not([data-notch])")) {
        const style_Ring = getComputedStyle(element)
        // dashed, its dashes fitted into its path, which says so, as the
        // view puts its dash array aside; or waved
        const isSolid = style_Ring.strokeDasharray === "none" && !(element instanceof SVGElement && element.style.getPropertyValue("stroke-dasharray") === "none") && !(Number(style_Ring.getPropertyValue("--length_Wave_htmlView").trim()) > 0 && Number(style_Ring.getPropertyValue("--amplitude_Wave_htmlView").trim()) > 0)
        const isCut = element.nextElementSibling?.classList.contains("seam_htmlView") === true
        const subpaths = subpathsOf(element.getAttribute("d") ?? "")
        if (isSolid && !isCut && subpaths.some((subpath) => !subpath.isClosed)) {
          return {
            kind: "RING_OPEN",
            detail: `in ${run}, the ring of ${nameOf(element)} is left open, where no wrap cuts it: ${saidOf(subpaths)}`
          }
        }
      }
    }
    return null
  })
}

interface _Api___rewoundOf__Page_ {
  page: Page
  opened: _Opened_Example_
  text_Start: string
}

// from the keyboard, every edit the run left undone redone, to the top of
// its history; then every edit undone: the text the run began with; then
// every one redone again: the text at the top. Pressed till a press changes
// nothing, neither what's drawn nor what's reported
async function rewoundOf__Page({
  page,
  opened,
  text_Start
}: _Api___rewoundOf__Page_): Promise<_Broken_Fuzz_ | null> {
  await page.focus(".htmlView_editor > .input_htmlView")
  const pressed = async (key: string) => {
    for (let count = 0; count < 500; count = count + 1) {
      const count_Logged = (await opened.logged()).length
      const text_Before = await textOf__Page(page)
      await page.keyboard.press(key)
      await settledOn(page)
      if ((await opened.logged()).length === count_Logged && await textOf__Page(page) === text_Before) return count
    }
    return 500
  }
  await pressed("Control+Shift+z")
  const text_End = await textOf__Page(page)
  const count_Undone = await pressed("Control+z")
  const text_Undone = await textOf__Page(page)
  if (opened.errors.length > 0) {
    return {
      kind: "ERROR",
      detail: `undoing: ${opened.errors.join("; ")}`
    }
  }
  if (text_Undone !== text_Start) {
    return {
      kind: "UNDONE",
      detail: `${count_Undone} undone, the text isn't what the run began with: ${differenceOf__Texts({
        text: text_Undone,
        text_Expected: text_Start
      })}`
    }
  }
  const count_Redone = await pressed("Control+Shift+z")
  const text_Redone = await textOf__Page(page)
  if (opened.errors.length > 0) {
    return {
      kind: "ERROR",
      detail: `redoing: ${opened.errors.join("; ")}`
    }
  }
  if (text_Redone !== text_End) {
    return {
      kind: "REDONE",
      detail: `${count_Undone} undone and ${count_Redone} redone, the text isn't what it was at the top of its history: ${differenceOf__Texts({
        text: text_Redone,
        text_Expected: text_End
      })}`
    }
  }
  return null
}

interface _Api___differenceOf__Texts_ {
  text: string
  text_Expected: string
}

// the first line two texts differ on, said
function differenceOf__Texts({
  text,
  text_Expected
}: _Api___differenceOf__Texts_): string {
  const lines = text.split("\n")
  const lines_Expected = text_Expected.split("\n")
  const index = lines.findIndex((line, index_Line) => line !== lines_Expected[index_Line])
  const index_First = index === -1 ? lines.length : index
  return `line ${index_First} is ${JSON.stringify(lines[index_First] ?? null)}, was ${JSON.stringify(lines_Expected[index_First] ?? null)}, ${lines.length} lines where there were ${lines_Expected.length}`
}

interface _Api___shrunkOf__Actions_ {
  opened: _Opened_Example_
  actions: Array<_Action_Fuzz_>
  kind: string
  limit_Runs: number
}

// the fewest of a failing run's steps that still fail the same way, by
// delta debugging: chunks left out, smaller and smaller, each run on the
// page opened again; within a limit of runs
async function shrunkOf__Actions({
  opened,
  actions,
  kind,
  limit_Runs
}: _Api___shrunkOf__Actions_): Promise<Array<_Action_Fuzz_>> {
  let actions_Kept = actions
  let count_Chunks = 2
  let count_Runs = 0
  while (actions_Kept.length >= 2 && count_Runs < limit_Runs) {
    const size = Math.ceil(actions_Kept.length / count_Chunks)
    let isShrunk = false
    for (let start = 0; start < actions_Kept.length && count_Runs < limit_Runs; start = start + size) {
      const actions_Tried = [
        ...actions_Kept.slice(
          0,
          start
        ),
        ...actions_Kept.slice(start + size)
      ]
      count_Runs = count_Runs + 1
      const run = await runOf__Actions({
        opened,
        actions: actions_Tried
      })
      if (run.finding?.kind === kind) {
        actions_Kept = actions_Tried.slice(
          0,
          run.finding.index + 1
        )
        count_Chunks = Math.max(
          count_Chunks - 1,
          2
        )
        isShrunk = true
        break
      }
    }
    if (!isShrunk) {
      if (count_Chunks >= actions_Kept.length) break
      count_Chunks = Math.min(
        count_Chunks * 2,
        actions_Kept.length
      )
    }
  }
  return actions_Kept
}

if (import.meta.main && process.argv[3] === "replay") {
  const [
    name,
    _replay,
    path_Kept
  ] = process.argv.slice(2)
  if (name === undefined || path_Kept === undefined) {
    console.log("bun tests/browser/fuzz.ts <example> replay <a finding kept>")
    process.exit(1)
  }
  const kept = JSON.parse(await Bun.file(path_Kept).text()) as _Kept_Browser_
  const opened = await openExample(
    name,
    1
  )
  try {
    await opened.page.setViewportSize({
      width: kept.width,
      height: 900
    })
    const run = await runOf__Actions({
      opened,
      actions: kept.actions
    })
    console.log(JSON.stringify({
      held: run.finding === null,
      finding: run.finding
    }))
  } finally {
    await opened.close()
  }
} else if (import.meta.main) {
  const [
    name,
    seed_First,
    count_Seeds,
    count_Steps,
    shrink,
    ...kinds_Left
  ] = process.argv.slice(2)
  if (name === undefined || seed_First === undefined || count_Seeds === undefined || count_Steps === undefined || (shrink !== "shrink" && shrink !== "keep") || !kinds_Left.every(isKind__Action)) {
    console.log("bun tests/browser/fuzz.ts <example> <first seed> <seeds> <steps> <shrink|keep> [kinds left out…]")
    process.exit(1)
  }
  const opened = await openExample(
    name,
    1
  )
  try {
    for (let seed = Number(seed_First); seed < Number(seed_First) + Number(count_Seeds); seed = seed + 1) {
      const actions = actionsOf__Seed({
        seed,
        count: Number(count_Steps),
        kinds_Left
      })
      const width = widthOf__Seed(seed)
      await opened.page.setViewportSize({
        width,
        height: 900
      })
      const at_Start = Date.now()
      const run = await runOf__Actions({
        opened,
        actions
      })
      if (run.finding === null) {
        console.log(JSON.stringify({
          seed,
          width,
          held: true,
          edited: run.count_Edited,
          seconds: Math.round((Date.now() - at_Start) / 1000)
        }))
        continue
      }
      const finding = run.finding
      const actions_Failing = actions.slice(
        0,
        finding.index + 1
      )
      const actions_Shrunk = shrink === "shrink"
        ? await shrunkOf__Actions({
          opened,
          actions: actions_Failing,
          kind: finding.kind,
          limit_Runs: 60
        })
        : actions_Failing
      const run_Shrunk = shrink === "shrink"
        ? await runOf__Actions({
          opened,
          actions: actions_Shrunk
        })
        : run
      console.log(JSON.stringify(
        {
          seed,
          width,
          kind: finding.kind,
          at: finding.index,
          detail: finding.detail,
          shrunk: run_Shrunk.finding?.detail ?? null,
          steps: actions_Shrunk.map(saidOf__Action),
          actions: JSON.stringify(actions_Shrunk)
        },
        null,
        1
      ))
    }
  } finally {
    await opened.close()
  }
}
