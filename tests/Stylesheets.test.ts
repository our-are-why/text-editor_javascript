import {
  expect,
  test
} from "bun:test"
import {
  mkdtempSync,
  rmSync
} from "node:fs"
import { tmpdir } from "node:os"
import { join } from "node:path"
import { lostOf__Stylesheets } from "../scripts/checkStylesheets.ts"

// bun run check's hold on doctor's stylesheets: what a stylesheet says is
// still said once it's built, each rule held to itself built alone

async function builtOf(
  text: string
): Promise<string> {
  const dir = mkdtempSync(join(
    tmpdir(),
    "doctor-stylesheets-test-"
  ))
  try {
    const path = join(
      dir,
      "sheet.css"
    )
    await Bun.write(
      path,
      text
    )
    const output = await Bun.build({
      entrypoints: [path],
      target: "browser"
    })
    if (!output.success) {
      throw new AggregateError(
        output.logs,
        "the sheet didn't build"
      )
    }
    return (await Promise.all(output.outputs.map((artifact) => artifact.text()))).join("\n")
  } finally {
    rmSync(
      dir,
      {
        recursive: true,
        force: true
      }
    )
  }
}

test("a property a stylesheet sets that its build drops is said, by its selector and its at-rules, as Bun's build had dropped a waiting item's plum, its rule's custom property taken as set again by a later rule of the same selector setting another, its icon", async () => {
  const text = `.item[data-state="WAITING"] { --ink: plum; }
.item[data-state="OPEN"] { --other: 1; }
.item[data-state="WAITING"] { --icon: none; }
@media (min-width: 1px) { .e { --x: 1; } .f { color: red; } .e { --y: 2; } }`
  // as Bun's build writes it, the earlier rule of each selector dropped
  const text_Built = `.item[data-state="OPEN"] { --other: 1; }
.item[data-state="WAITING"] { --icon: none; }
@media (min-width: 1px) { .f { color: red; } .e { --y: 2; } }`
  expect(await lostOf__Stylesheets({
    sheets: [{
      path: "sheet.css",
      text
    }],
    text_Built
  })).toEqual([
    {
      path: "sheet.css",
      context: "",
      selector: ".item[data-state=\"WAITING\"]",
      property: "--ink"
    },
    {
      path: "sheet.css",
      context: "@media (min-width: 1px)",
      selector: ".e",
      property: "--x"
    }
  ])
})

test("what the build only writes again isn't said lost: ::before as :before, a logical property as physical ones for each way of writing, :is() as each browser's, two rules of one selector side by side as one, and a property a later rule of its selector sets again, as the cascade would", async () => {
  const text = `.a > .b::before { inset-inline-start: 0; --x: 1; }
.c:is(:hover, :focus-visible) { text-decoration: underline; }
.p { color: red; }
.p { background: blue; }
.m { color: red; }
.n { color: green; }
.m { color: blue; }`
  expect(await lostOf__Stylesheets({
    sheets: [{
      path: "sheet.css",
      text
    }],
    text_Built: await builtOf(text)
  })).toEqual([])
})
