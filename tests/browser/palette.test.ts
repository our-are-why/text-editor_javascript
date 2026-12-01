import {
  expect,
  test
} from "bun:test"
import { openExample } from "./harness.ts"

// doctor's palette, as Chromium works it out: its seven points, each a
// meaning's colour, read as text on the ground of every theme VS Code ships,
// light or dark by the theme's kind, 4.5:1; a button filled with indigo or
// plum standing off each dark ground, 3:1, its white words 4.5:1 on it; and a
// host's colour for a meaning taken by every use of it, a change's ring and
// its label alike, a proposals' button filled from it

// the editor's ground in each theme VS Code ships, as code-server's own
// theme files give it, by the theme's kind
const GROUNDS: Array<[string, "light" | "dark", string]> = [
  ["Light 2026", "light", "#FFFFFF"],
  ["Dark 2026", "dark", "#121314"],
  ["Light Modern", "light", "#FFFFFF"],
  ["Dark Modern", "dark", "#1F1F1F"],
  ["Solarized Light", "light", "#FDF6E3"],
  ["Solarized Dark", "dark", "#002B36"],
  ["Quiet Light", "light", "#F5F5F5"],
  ["Monokai", "dark", "#272822"],
  ["Kimbie Dark", "dark", "#221A0F"],
  ["Abyss", "dark", "#000C18"],
  ["Red", "dark", "#390000"],
  ["Tomorrow Night Blue", "dark", "#002451"],
  ["Default High Contrast", "dark", "#000000"],
  ["Default High Contrast Light", "light", "#FFFFFF"]
]

const POINTS = ["proposals", "revision", "file", "removed", "changed", "inserted", "moved"]

const FILLS = ["proposals", "revision"]

// a computed colour, rgb() or oklch(), as sRGB's channels, 0 to 1
const channelsOf = (css: string): Array<number> => {
  const rgb = css.match(/^rgba?\(([\d.]+),? ([\d.]+),? ([\d.]+)/)
  if (rgb !== null) return rgb.slice(1, 4).map((channel) => Number(channel) / 255)
  const oklch = css.match(/^oklch\(([\d.]+) ([\d.]+) ([\d.]+)/)
  if (oklch === null) throw new Error(`can't read ${css}`)
  const [lightness, chroma, degrees] = oklch.slice(1, 4).map(Number) as [number, number, number]
  const a = chroma * Math.cos(degrees * Math.PI / 180)
  const b = chroma * Math.sin(degrees * Math.PI / 180)
  const l = (lightness + 0.3963377774 * a + 0.2158037573 * b) ** 3
  const m = (lightness - 0.1055613458 * a - 0.0638541728 * b) ** 3
  const s = (lightness - 0.0894841775 * a - 1.291485548 * b) ** 3
  return [
    4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s,
    -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s,
    -0.0041960771 * l - 0.7034186147 * m + 1.707614701 * s
  ].map((channel) => Math.min(1, Math.max(0, channel <= 0.0031308 ? 12.92 * channel : 1.055 * channel ** (1 / 2.4) - 0.055)))
}
const channelsOfHex = (hex: string) => [1, 3, 5].map((index) => parseInt(hex.slice(index, index + 2), 16) / 255)
// a computed colour as its hex, however the browser writes it
const hexOf = (css: string) => `#${channelsOf(css).map((channel) => Math.round(channel * 255).toString(16).padStart(2, "0")).join("")}`
const luminanceOf = (channels: Array<number>) => {
  const [red = 0, green = 0, blue = 0] = channels.map((channel) => channel <= 0.04045 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4)
  return 0.2126 * red + 0.7152 * green + 0.0722 * blue
}
const contrastOf = (one: Array<number>, other: Array<number>) => {
  const [lighter = 0, darker = 0] = [luminanceOf(one), luminanceOf(other)].toSorted((first, second) => second - first)
  return (lighter + 0.05) / (darker + 0.05)
}

const opened = await openExample(
  "javascript",
  1
)
await opened.page.waitForSelector(".htmlView_editor .line_htmlView")
await opened.settled()
// the palette as worked out in a colour scheme: each point's colour, and
// each fill's, read off an element taking it inside the editor
const paletteIn = async (colorScheme: "light" | "dark") => {
  await opened.page.emulateMedia({ colorScheme })
  return await opened.page.evaluate(({ points, fills }) => {
    const probe = document.createElement("div")
    document.querySelector(".htmlView_editor")?.append(probe)
    const read = (property: string, value: string) => {
      const element = document.createElement("i")
      element.style.setProperty(property, value)
      probe.append(element)
      return getComputedStyle(element).getPropertyValue(property)
    }
    const palette = {
      points: Object.fromEntries(points.map((name) => [name, read("color", `var(--accent_${name}_htmlView)`)])),
      fills: Object.fromEntries(fills.map((name) => [name, read("background-color", `var(--fill_${name}_htmlView)`)]))
    }
    probe.remove()
    return palette
  }, { points: POINTS, fills: FILLS })
}
const palettes = {
  light: await paletteIn("light"),
  dark: await paletteIn("dark")
}
await opened.page.emulateMedia({ colorScheme: "light" })
// a host's own colour for two meanings, set where it holds the editor: a
// change taken out, and the proposals
const hosted = await opened.page.evaluate(() => {
  const stage = document.querySelector(".stage") as HTMLElement
  stage.style.setProperty("--view-removed-accent", "rgb(1, 2, 3)")
  stage.style.setProperty("--view-proposals-accent", "rgb(4, 5, 6)")
  const ring = document.querySelector(".underlay_htmlView[data-change=\"removed\"]:not([data-notch])")
  const label = document.querySelector(".line_htmlView[data-marker=\"removed\"] .label_htmlView")
  const button = document.querySelector(".item_htmlView[data-state=\"OPEN\"] [data-command=\"accept\"]")
  const hosted = {
    ring: ring === null ? null : getComputedStyle(ring).stroke,
    label: label === null ? null : getComputedStyle(label).color,
    button: button === null ? null : getComputedStyle(button).backgroundColor
  }
  stage.style.removeProperty("--view-removed-accent")
  stage.style.removeProperty("--view-proposals-accent")
  return hosted
})
await opened.close()

// each shortfall, said: what, on which theme, and how far
const shortsOf = (colors: Record<string, string>, bar: number, kind: "light" | "dark") => GROUNDS.filter(([, kind_Ground]) => kind_Ground === kind).flatMap(([name, , ground]) => Object.entries(colors).flatMap(([meaning, css]) => {
  const ratio = contrastOf(channelsOf(css), channelsOfHex(ground))
  return ratio < bar ? [`${meaning} on ${name}: ${ratio.toFixed(2)}`] : []
}))

test("each of the palette's seven points reads as text on the ground of every theme VS Code ships, light and dark", () => {
  expect(shortsOf(palettes.light.points, 4.5, "light")).toEqual([])
  expect(shortsOf(palettes.dark.points, 4.5, "dark")).toEqual([])
})

test("a button filled with indigo or plum keeps its white words, light and dark, and stands off every dark ground", () => {
  for (const scheme of ["light", "dark"] as const) {
    for (const [meaning, css] of Object.entries(palettes[scheme].fills)) expect(`${meaning}: ${contrastOf(channelsOf(css), [1, 1, 1]) >= 4.5}`).toBe(`${meaning}: true`)
  }
  expect(shortsOf(palettes.dark.fills, 3, "dark")).toEqual([])
})

test("in the light, a filled button is its point itself; in the dark, brought down from its pale tint, still its hue", () => {
  const huesOf = (colors: Record<string, string>) => Object.fromEntries(FILLS.map((meaning) => [meaning, hexOf(colors[meaning] ?? "")]))
  expect(huesOf(palettes.light.fills)).toEqual(huesOf(palettes.light.points))
  expect(Object.values(huesOf(palettes.dark.fills))).not.toContain(Object.values(huesOf(palettes.dark.points))[0])
  expect(Object.values(huesOf(palettes.dark.fills))).not.toContain(Object.values(huesOf(palettes.dark.points))[1])
})

test("a host's colour for a meaning taken by every use of it: a change taken out, its ring and its label alike; the proposals' button filled from theirs", () => {
  expect({
    ring: hosted.ring,
    label: hosted.label,
    button: hexOf(hosted.button ?? "")
  }).toEqual({
    ring: "rgb(1, 2, 3)",
    label: "rgb(1, 2, 3)",
    button: "#040506"
  })
})
