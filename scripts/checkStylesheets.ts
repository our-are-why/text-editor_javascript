import {
  mkdtempSync,
  rmSync
} from "node:fs"
import { tmpdir } from "node:os"
import { join } from "node:path"

export {
  lostOf__Stylesheets,
  rulesOf__Css,
  type _Sheet_Css_,
  type _Lost_Declaration_,
  type _Rule_Css_
}

// what Bun's build of doctor's page, and of the playground, loses of what
// their stylesheets say. Bun's build drops an earlier rule of a selector
// written twice where a later rule of it sets every kind of property the
// earlier one does, and it takes every custom property for one kind, so
// .a { --x: 1 } and, later, .a { --y: 2 } lose --x, as a waiting item lost
// its plum. The build also writes each rule again for older browsers,
// ::before as :before, a logical property as a physical one for each way
// of writing, so a rule's held to itself built alone, in a layer of its
// own, where there's nothing to merge it with: every property that sets,
// under each of its selectors, in its at-rules, still set there in what's
// built. Which stylesheets went into a build it reads from the build
// itself, which marks where each starts. Run by bun run check, failing on
// anything lost, saying each

interface _Sheet_Css_ {
  path: string
  text: string
}

interface _Lost_Declaration_ {
  path: string
  context: string
  selector: string
  property: string
}

interface _Api___lostOf__Stylesheets_ {
  sheets: Array<_Sheet_Css_>
  text_Built: string
}

async function lostOf__Stylesheets({
  sheets,
  text_Built
}: _Api___lostOf__Stylesheets_): Promise<Array<_Lost_Declaration_>> {
  const properties_Built = propertiesOf__Rules(rulesOf__Css(text_Built))
  const losts = await Promise.all(sheets.map(async (sheet) => {
    const rules = rulesOf__Css(sheet.text)
    const rules_Alone = await builtAlone__Rules(rules)
    return rules.flatMap((
      rule,
      index
    ) => (rules_Alone[index] ?? []).flatMap((rule_Alone) => rule_Alone.selectors.flatMap((selector) => rule_Alone.properties
      .filter((property) => !(properties_Built.get(`${rule_Alone.context} ${selector}`) ?? new Set<string>()).has(property))
      .map((property) => ({
        path: sheet.path,
        context: rule.context,
        selector: rule.prelude,
        property
      })))))
  }))
  return losts.flat()
}

function propertiesOf__Rules(
  rules: Array<_Rule_Css_>
): Map<string, Set<string>> {
  const properties_Rules = new Map<string, Set<string>>()
  for (const rule of rules) {
    for (const selector of rule.selectors) {
      const key = `${rule.context} ${selector}`
      const properties = properties_Rules.get(key) ?? new Set<string>()
      for (const property of rule.properties) properties.add(property)
      properties_Rules.set(
        key,
        properties
      )
    }
  }
  return properties_Rules
}

interface _Rule_Css_ {
  context: string
  preludes: Array<string>
  prelude: string
  selectors: Array<string>
  body: string
  properties: Array<string>
}

function rulesOf__Css(
  text: string
): Array<_Rule_Css_> {
  return rulesIn({
    text: withoutComments(text),
    context: "",
    preludes: []
  })
}

interface _Api___rulesIn_ {
  text: string
  context: string
  preludes: Array<string>
}

// a stylesheet's rules, each with the at-rules it's in, its context, kept
// as written too, to build it again in them; at-rules that aren't rules,
// @property, @font-face, and keyframes, left out
function rulesIn({
  text,
  context,
  preludes
}: _Api___rulesIn_): Array<_Rule_Css_> {
  const rules: Array<_Rule_Css_> = []
  let at = 0
  while (at < text.length) {
    const end = indexAtTop({
      text,
      characters: "{;",
      from: at
    })
    if (end === -1) break
    const prelude = text.slice(
      at,
      end
    ).trim()
    if (text[end] === ";") {
      at = end + 1
      continue
    }
    const close = closeOf({
      text,
      open: end
    })
    const body = text.slice(
      end + 1,
      close
    )
    at = close + 1
    if (!prelude.startsWith("@")) {
      rules.push({
        context,
        preludes,
        prelude: normalOf(prelude),
        selectors: splitAtTop({
          text: prelude,
          separator: ","
        }).map(normalOf),
        body,
        properties: propertiesOf(body)
      })
      continue
    }
    const name = (prelude.slice(1).split(/[\s(]/)[0] ?? "").toLowerCase()
    if (namesGrouping.includes(name)) {
      rules.push(...rulesIn({
        text: body,
        context: `${context}${normalOf(prelude)}`,
        preludes: [
          ...preludes,
          prelude
        ]
      }))
    }
  }
  return rules
}

interface _Api___indexAtTop_ {
  text: string
  characters: string
  from: number
}

function indexAtTop({
  text,
  characters,
  from
}: _Api___indexAtTop_): number {
  let quote: string | null = null
  let depth = 0
  for (let at = from; at < text.length; at++) {
    const character = text[at] ?? ""
    if (quote !== null) {
      if (character === "\\") at++
      else if (character === quote) quote = null
    }
    else if (character === "\"" || character === "'") quote = character
    else if (character === "(" || character === "[") depth++
    else if (character === ")" || character === "]") depth--
    else if (depth === 0 && characters.includes(character)) return at
  }
  return -1
}

interface _Api___closeOf_ {
  text: string
  open: number
}

function closeOf({
  text,
  open
}: _Api___closeOf_): number {
  let quote: string | null = null
  let depth = 0
  for (let at = open; at < text.length; at++) {
    const character = text[at] ?? ""
    if (quote !== null) {
      if (character === "\\") at++
      else if (character === quote) quote = null
    }
    else if (character === "\"" || character === "'") quote = character
    else if (character === "{") depth++
    else if (character === "}") {
      depth--
      if (depth === 0) return at
    }
  }
  throw new Error(`a block opened at ${open} isn't closed`)
}

interface _Api___splitAtTop_ {
  text: string
  separator: string
}

function splitAtTop({
  text,
  separator
}: _Api___splitAtTop_): Array<string> {
  const pieces: Array<string> = []
  let at = 0
  while (at <= text.length) {
    const end = indexAtTop({
      text,
      characters: separator,
      from: at
    })
    pieces.push(text.slice(
      at,
      end === -1 ? text.length : end
    ))
    if (end === -1) break
    at = end + 1
  }
  return pieces.map((piece) => piece.trim()).filter((piece) => piece !== "")
}

// a selector or an at-rule's prelude with its spaces one
function normalOf(
  text: string
): string {
  return text.replace(/\s+/g, " ").trim()
}

function propertiesOf(
  body: string
): Array<string> {
  return splitAtTop({
    text: body,
    separator: ";"
  })
    .filter((declaration) => declaration.includes(":"))
    .map((declaration) => {
      const name = declaration.slice(
        0,
        declaration.indexOf(":")
      ).trim()
      return name.startsWith("--") ? name : name.toLowerCase()
    })
}

const namesGrouping = [
  "media",
  "supports",
  "layer",
  "container",
  "scope",
  "starting-style"
]

function withoutComments(
  text: string
): string {
  let kept = ""
  let quote: string | null = null
  for (let at = 0; at < text.length; at++) {
    const character = text[at] ?? ""
    if (quote !== null) {
      kept += character
      if (character === "\\") {
        kept += text[at + 1] ?? ""
        at++
      }
      else if (character === quote) quote = null
    }
    else if (character === "/" && text[at + 1] === "*") {
      const close = text.indexOf(
        "*/",
        at + 2
      )
      at = close === -1 ? text.length : close + 1
    }
    else {
      if (character === "\"" || character === "'") quote = character
      kept += character
    }
  }
  return kept
}

// each rule as the build writes it with nothing beside it: all of them in
// one stylesheet, each in a layer of its own, which the build doesn't merge
// across, built, and read back by layer, the layer taken off its context
async function builtAlone__Rules(
  rules: Array<_Rule_Css_>
): Promise<Array<Array<_Rule_Css_>>> {
  const dir = mkdtempSync(join(
    tmpdir(),
    "doctor-stylesheets-"
  ))
  try {
    const path = join(
      dir,
      "alone.css"
    )
    await Bun.write(
      path,
      rules.map((
        rule,
        index
      ) => `@layer alone${index} { ${rule.preludes.map((prelude) => `${prelude} { `).join("")}${rule.prelude} { ${rule.body} }${" }".repeat(rule.preludes.length)} }`).join("\n")
    )
    const output = await Bun.build({
      entrypoints: [path],
      target: "browser"
    })
    if (!output.success) {
      throw new AggregateError(
        output.logs,
        "the rules built alone didn't build"
      )
    }
    const texts = await Promise.all(output.outputs.map((artifact) => artifact.text()))
    const rules_Alone = rules.map((): Array<_Rule_Css_> => [])
    for (const rule_Alone of rulesOf__Css(texts.join("\n"))) {
      const match = /^@layer alone(\d+)/.exec(rule_Alone.context)
      if (match === null) throw new Error(`a rule built alone came back out of its layer, in ${rule_Alone.context}`)
      rules_Alone[Number(match[1])]?.push({
        ...rule_Alone,
        context: rule_Alone.context.slice(match[0].length)
      })
    }
    return rules_Alone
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

if (import.meta.main) {
  const dirRoot = join(
    import.meta.dir,
    ".."
  )
  const entries = [
    "source/ui/page/start.ts",
    "playground/index.html"
  ]
  const lost = new Set<string>()
  for (const entry of entries) {
    const output = await Bun.build({
      entrypoints: [join(
        dirRoot,
        entry
      )],
      target: "browser"
    })
    if (!output.success) {
      throw new AggregateError(
        output.logs,
        `${entry} didn't build`
      )
    }
    const texts_Built = await Promise.all(output.outputs
      .filter((artifact) => artifact.path.endsWith(".css"))
      .map((artifact) => artifact.text()))
    const text_Built = texts_Built.join("\n")
    const paths = [...text_Built.matchAll(/\/\* ([^*]+\.css) \*\//g)].map((match) => match[1] ?? "")
    if (paths.length === 0) throw new Error(`${entry}'s build says no stylesheet it's made of`)
    const sheets = await Promise.all(paths.map(async (path) => ({
      path,
      text: await Bun.file(join(
        dirRoot,
        path
      )).text()
    })))
    for (const each of await lostOf__Stylesheets({
      sheets,
      text_Built
    })) lost.add(`${each.path}: ${each.context === "" ? "" : `${each.context} `}${each.selector} { ${each.property} }, lost in ${entry}'s build`)
  }
  if (lost.size > 0) {
    console.error(`What doctor's stylesheets say is lost in the build, a selector written twice, its earlier rule dropped, it may be:\n${[...lost].map((line) => `  ${line}`).join("\n")}`)
    process.exit(1)
  }
}
