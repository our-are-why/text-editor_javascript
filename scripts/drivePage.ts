import { join } from "node:path"
import {
  chromium,
  type Page
} from "playwright-core"

export {
  driven__Page,
  type _Api___driven__Page_,
  type _Step_Page_
}

// doctor's page driven as a person drives it, a step at a time, for a pilot,
// as .claude/skills/pilot/SKILL.md runs one: in a headless Chromium whose
// profile's kept in a folder, so the page remembers its editor's file and
// task from one step to the next as a person's browser does, where a fresh
// one opens with no task; a fold opened by moving the pointer onto its
// ellipsis, and an action in it pressed by moving onto it, as a person's
// pointer goes, where Playwright's own hover and click refuse, a fold's
// unseen actions lying over its ellipsis; each step's page shot into the
// folder, named for the step, and what it saw printed as JSON

type _Step_Page_ = "LOOK" | "OPEN" | "SWITCH" | "DRAFT" | "CARD" | "ANSWER" | "PROPOSALS" | "SHOW" | "DECIDE" | "REVISE" | "END"

interface _Api___driven__Page_ {
  dir_Pilot: string
  address: string
  step: _Step_Page_
  words: Array<string>
}

async function driven__Page({
  dir_Pilot,
  address,
  step,
  words
}: _Api___driven__Page_): Promise<unknown> {
  const context = await chromium.launchPersistentContext(
    join(
      dir_Pilot,
      "profile"
    ),
    {
      executablePath: "/usr/bin/chromium",
      viewport: {
        width: 1200,
        height: 900
      }
    }
  )
  try {
    const page = await context.newPage()
    await page.goto(address)
    await page.waitForSelector(".htmlView_editor .line_htmlView")
    await settled__Page(page)
    const seen = await stepMap_Page[step]({
      page,
      words
    })
    await page.screenshot({
      path: join(
        dir_Pilot,
        `${step}.png`
      )
    })
    return seen
  } finally {
    await context.close()
  }
}

async function settled__Page(
  page: Page
): Promise<void> {
  const isSettled = await page.evaluate(() => Promise.race([
    (window as unknown as _Window_Page_).settled().then(() => true),
    new Promise<boolean>((resolve) => setTimeout(
      () => resolve(false),
      5000
    ))
  ]))
  if (!isSettled) throw new Error("the page never settled")
}

interface _Window_Page_ {
  settled: () => Promise<void>
}

interface _Api___step_Page_ {
  page: Page
  words: Array<string>
}

type _StepMap_Page_ = {
  [Step in _Step_Page_]: (api_Step: _Api___step_Page_) => Promise<unknown>
}

// each step, and the words it takes, in order:
// LOOK, what the header and the footer say;
// OPEN <path>, a file opened from the picker;
// SWITCH <task id>, the editor switched to the task;
// DRAFT <ADD|START> "<request>", a new task drafted from the switcher;
// CARD, the task's card opened, and what's in it listed;
// ANSWER <request id> "<answer>", an agent's question on it answered;
// PROPOSALS, the shown file's proposals, their states and actions;
// SHOW "<title>", the page scrolled to the proposal's last frame;
// DECIDE <action> "<title>", Accept, Reject or Reopen pressed on it;
// REVISE <ADD|START> "<title>" "<what should change>", a revision asked;
// END <APPLY|CANCEL|DISCARD>, the task ended from its card
const stepMap_Page: _StepMap_Page_ = {
  LOOK: ({
    page
  }) => saidOf__Page(page),
  OPEN: async ({
    page,
    words
  }) => {
    await page.hover(".trigger_Picker_htmlView")
    await page.click(`.choice_Picker_htmlView[data-path="${words[0]}"]`)
    await page.mouse.move(
      5,
      5
    )
    await settled__Page(page)
    return saidOf__Page(page)
  },
  SWITCH: async ({
    page,
    words
  }) => {
    await page.hover(".trigger_Switcher_htmlView")
    await page.click(`.choice_Switcher_htmlView[data-id="${words[0]}"]`)
    await page.mouse.move(
      5,
      5
    )
    await settled__Page(page)
    return saidOf__Page(page)
  },
  DRAFT: async ({
    page,
    words
  }) => {
    await page.hover(".trigger_Switcher_htmlView")
    await page.click(".card_Switcher_htmlView [data-ask='NEW_TASK']")
    await settled__Page(page)
    await page.keyboard.type(words[1] ?? "")
    await page.click(`.card_Switcher_htmlView [data-request="${words[0]}"]`)
    await settled__Page(page)
    return saidOf__Page(page)
  },
  CARD: async ({
    page
  }) => {
    await page.hover(".trigger_Task_htmlView")
    await settled__Page(page)
    return page.evaluate(() => [...document.querySelectorAll(".card_Task_htmlView :is(button, .text_Said_htmlView, .detail_Said_htmlView)")].map((element) => `${element.className.split(" ")[0]} ${[...element.attributes].filter((attribute) => attribute.name.startsWith("data-")).map((attribute) => `${attribute.name}=${attribute.value}`).join(" ")} | ${element.textContent?.replace(/\s+/g, " ").trim().slice(0, 120)}`))
  },
  ANSWER: async ({
    page,
    words
  }) => {
    await page.hover(".trigger_Task_htmlView")
    await page.click(`.answer_Said_htmlView[data-answer="${words[0]}"]`)
    await settled__Page(page)
    await page.keyboard.type(words[1] ?? "")
    await page.click(".card_Task_htmlView [data-answer-action='ANSWER']")
    await settled__Page(page)
    await page.mouse.move(
      5,
      5
    )
    return saidOf__Page(page)
  },
  PROPOSALS: ({
    page
  }) => page.evaluate(() => [...document.querySelectorAll(".item_htmlView")].map((item) => `${item.getAttribute("data-source")} ${item.getAttribute("data-state")} | ${item.querySelector(".title_htmlView")?.textContent?.trim() ?? ""} | ${[...item.querySelectorAll(".actions_htmlView > .action_htmlView")].map((action) => action.textContent?.trim()).join(", ")}`)),
  SHOW: async ({
    page,
    words
  }) => {
    await page.locator(
      ".item_htmlView",
      {
        hasText: words[0] ?? ""
      }
    ).last().scrollIntoViewIfNeeded()
    await settled__Page(page)
    return saidOf__Page(page)
  },
  DECIDE: async ({
    page,
    words
  }) => {
    await page.locator(
      ".item_htmlView",
      {
        hasText: words[1] ?? ""
      }
    ).last().locator(
      ".actions_htmlView > .action_htmlView",
      {
        hasText: words[0] ?? ""
      }
    ).first().click()
    await settled__Page(page)
    return saidOf__Page(page)
  },
  REVISE: async ({
    page,
    words
  }) => {
    const item = page.locator(
      ".item_htmlView",
      {
        hasText: words[1] ?? ""
      }
    ).last()
    await item.locator(
      ".actions_htmlView > .action_htmlView",
      {
        hasText: "Revise"
      }
    ).first().click()
    await settled__Page(page)
    await page.keyboard.type(words[2] ?? "")
    await page.click(`.item_htmlView[data-drafting] [data-draft="${words[0]}"]`)
    await settled__Page(page)
    return saidOf__Page(page)
  },
  END: async ({
    page,
    words
  }) => {
    await page.hover(".trigger_Task_htmlView")
    await pointedAt__Page({
      page,
      selector: ".head_Card_htmlView > .fold_Action_htmlView > .more_htmlView"
    })
    await pointedAt__Page({
      page,
      selector: `.head_Card_htmlView [data-end="${words[0]}"]`
    })
    await page.mouse.down()
    await page.mouse.up()
    await settled__Page(page)
    await page.mouse.move(
      5,
      5
    )
    return saidOf__Page(page)
  }
}

function saidOf__Page(
  page: Page
): Promise<unknown> {
  return page.evaluate(() => ({
    header: document.querySelector(".header_htmlView")?.textContent?.replace(/\s+/g, " ").trim() ?? null,
    footer: document.querySelector(".footer_htmlView")?.textContent?.replace(/\s+/g, " ").trim() ?? null
  }))
}

interface _Api___pointedAt__Page_ {
  page: Page
  selector: string
}

// the pointer moved onto the element's middle in a few steps, as a hand
// moves it, and left there till what opens on it has opened
async function pointedAt__Page({
  page,
  selector
}: _Api___pointedAt__Page_): Promise<void> {
  const box = await page.locator(selector).first().boundingBox()
  if (box === null) throw new Error(`nothing seen at ${selector}`)
  await page.mouse.move(
    box.x + box.width / 2,
    box.y + box.height / 2,
    {
      steps: 4
    }
  )
  await page.waitForTimeout(400)
}

function isStep__Page(
  step: string
): step is _Step_Page_ {
  return Object.hasOwn(stepMap_Page, step)
}

// bun scripts/drivePage.ts <pilot folder> <page address> <step> [words…]
if (import.meta.main) {
  const [dir_Pilot, address, step, ...words] = process.argv.slice(2)
  if (dir_Pilot === undefined || address === undefined || step === undefined || !isStep__Page(step)) {
    console.log(`bun scripts/drivePage.ts <pilot folder> <page address> <step> [words…], the step one of: ${Object.keys(stepMap_Page).join(", ")}`)
    process.exit(1)
  }
  console.log(JSON.stringify(
    await driven__Page({
      dir_Pilot,
      address,
      step,
      words
    }),
    null,
    1
  ))
}
