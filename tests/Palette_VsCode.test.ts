import {
  expect,
  test
} from "bun:test"
import { join } from "node:path"
import {
  pointsOf__Palette,
  colorsOf__Palette,
  meaningsOf__Manifest,
  variablesOf__Scheme,
  VARIABLEMAP__NEUTRAL
} from "../vscode/Palette_VsCode.ts"

// doctor's palette in VS Code: its eight points read from its stylesheet,
// each one of VS Code's theme colours, doctor.<meaning>, its defaults the
// palette's own, high contrast taking the same, each described; a point
// with no description refused; the meanings read back from a manifest
// contributing them; and the page's points mapped to VS Code's colours as
// a webview has them, its neutrals and each of the palette's

const points = pointsOf__Palette({
  text_Css: await Bun.file(join(import.meta.dir, "..", "source", "ui", "palette", "Palette.css")).text()
})

test("the palette's eight points read from its stylesheet, each its meaning and its colour light and dark, a problem's orange the eighth", () => {
  expect(points).toEqual([
    { meaning: "proposals", light: "#4b48c8", dark: "#aaa8ff" },
    { meaning: "revision", light: "#8e3591", dark: "#e39be6" },
    { meaning: "file", light: "#0e7490", dark: "#3eb6dc" },
    { meaning: "removed", light: "#e10900", dark: "#f95453" },
    { meaning: "changed", light: "#9a6500", dark: "#cca700" },
    { meaning: "inserted", light: "#2d802a", dark: "#89d185" },
    { meaning: "moved", light: "#956733", dark: "#ac8667" },
    { meaning: "problem", light: "#c2410c", dark: "#fb923c" }
  ])
})

test("each point one of VS Code's theme colours, doctor.<meaning>, described, its defaults the palette's, high contrast the dark's and the light's", () => {
  const colors = colorsOf__Palette({
    points
  })
  expect(colors.map((color) => color.id)).toEqual(points.map((point) => `doctor.${point.meaning}`))
  expect(colors.every((color) => color.description.length > 20)).toBe(true)
  expect(colors[0]?.defaults).toEqual({
    light: "#4b48c8",
    dark: "#aaa8ff",
    highContrast: "#aaa8ff",
    highContrastLight: "#4b48c8"
  })
})

test("a point with no description refused, so none goes undescribed in VS Code's settings", () => {
  expect(() => colorsOf__Palette({
    points: [
      ...points,
      { meaning: "unsaid", light: "#000000", dark: "#ffffff" }
    ]
  })).toThrow("unsaid")
})

test("the palette's meanings read back from a manifest contributing its colours, as the extension reads its own as it runs, anything else in it passed over", () => {
  expect(meaningsOf__Manifest({
    manifest: {
      contributes: {
        commands: [],
        colors: [
          ...colorsOf__Palette({
            points
          }),
          { id: "someone.else", description: "", defaults: {} }
        ]
      }
    }
  })).toEqual(points.map((point) => point.meaning))
  expect(meaningsOf__Manifest({
    manifest: null
  })).toEqual([])
})

test("the page's points mapped to VS Code's colours as a webview has them: its neutrals, and each of the palette's its own theme colour; the keyboard's ring left the page's own", () => {
  const variables = variablesOf__Scheme({
    meanings: points.map((point) => point.meaning)
  })
  expect(variables).toMatchObject(VARIABLEMAP__NEUTRAL)
  expect(variables["--view-proposals-accent"]).toBe("--vscode-doctor-proposals")
  expect(variables["--view-moved-accent"]).toBe("--vscode-doctor-moved")
  expect(variables["--view-problem-accent"]).toBe("--vscode-doctor-problem")
  expect(Object.keys(variables)).toHaveLength(Object.keys(VARIABLEMAP__NEUTRAL).length + 8)
  expect(Object.keys(variables)).not.toContain("--view-focus-ring")
})
