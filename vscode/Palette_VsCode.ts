import type {
  _ColorScheme_Frame_,
  _Contrast_Page_
} from "../source/ui/page/index.ts"

export {
  pointsOf__Palette,
  type _Api___pointsOf__Palette_,
  type _Point_Palette_,
  colorsOf__Palette,
  type _Api___colorsOf__Palette_,
  type _Color_Contributed_,
  type _Defaults_Color_,
  type _DescriptionMap__Meaning_,
  DESCRIPTIONMAP__MEANING,
  meaningsOf__Manifest,
  type _Api___meaningsOf__Manifest_,
  variablesOf__Scheme,
  type _Api___variablesOf__Scheme_,
  type _VariableMap__Scheme_,
  VARIABLEMAP__NEUTRAL,
  type _Kind_Webview_,
  type _Scheme_Kind_,
  type _SchemeMap__Kind_Webview_,
  SCHEMEMAP__KIND_WEBVIEW
}

// doctor's palette in VS Code: each of its seven points one of VS Code's
// theme colours, doctor.proposals and the rest, its defaults the palette's
// own, light and dark, high contrast taking the same, written into the
// extension's manifest as it's built, read from the palette's stylesheet,
// so a theme, or you, can colour doctor as VS Code's own colours are; and
// the page's points as VS Code's theme colours them, its neutrals and the
// palette's, each a --view-* variable taken from one of VS Code's own in
// the panel, the palette's meanings read, as the extension runs, from the
// colours its manifest contributes, the stylesheet never in it

interface _Api___pointsOf__Palette_ {
  text_Css: string
}

// a point of the palette as its stylesheet says it: its meaning, and its
// colour light and dark, where nothing sets it
interface _Point_Palette_ {
  meaning: string
  light: string
  dark: string
}

function pointsOf__Palette({
  text_Css
}: _Api___pointsOf__Palette_): Array<_Point_Palette_> {
  return [...text_Css.matchAll(/var\(--view-([a-z]+)-accent, light-dark\((#[0-9a-fA-F]{6}), (#[0-9a-fA-F]{6})\)\)/g)].map((match) => ({
    meaning: match[1] ?? "",
    light: match[2] ?? "",
    dark: match[3] ?? ""
  }))
}

interface _Api___colorsOf__Palette_ {
  points: Array<_Point_Palette_>
}

// a theme colour as an extension's manifest contributes it
interface _Color_Contributed_ {
  id: string
  description: string
  defaults: _Defaults_Color_
}

interface _Defaults_Color_ {
  light: string
  dark: string
  highContrast: string
  highContrastLight: string
}

// the palette's points as VS Code's theme colours, each described, failing
// on a point with no description, so none goes undescribed in VS Code's
// settings, nor a description outlives its point
function colorsOf__Palette({
  points
}: _Api___colorsOf__Palette_): Array<_Color_Contributed_> {
  const meanings = points.map((point) => point.meaning)
  const meanings_Described = Object.keys(DESCRIPTIONMAP__MEANING)
  if (meanings.join() !== meanings_Described.join()) throw new Error(`doctor's palette has ${meanings.join(", ")}, and its descriptions ${meanings_Described.join(", ")}`)
  return points.map((point) => ({
    id: `doctor.${point.meaning}`,
    description: DESCRIPTIONMAP__MEANING[point.meaning] ?? "",
    defaults: {
      light: point.light,
      dark: point.dark,
      highContrast: point.dark,
      highContrastLight: point.light
    }
  }))
}

interface _DescriptionMap__Meaning_ {
  [meaning: string]: string
}

const DESCRIPTIONMAP__MEANING: _DescriptionMap__Meaning_ = {
  proposals: "doctor's proposals, and your decisions on them: their status, their actions, the main one filled.",
  revision: "doctor's revisions, asked for or under way: their requests, their status, Revise and Add filled.",
  file: "The file itself in doctor: its own words beside a change, and what it did to one, stale or a conflict.",
  removed: "What a change in doctor takes out: its ring and its label.",
  changed: "What a change in doctor changes: its ring and its label.",
  inserted: "What a change in doctor puts in: its ring and its label.",
  moved: "What a change in doctor moves: its ring and its note.",
  problem: "What in a file doesn't parse, in a task in doctor: its words in the task's card, and its squiggle where it is."
}

interface _Api___meaningsOf__Manifest_ {
  manifest: unknown
}

// the palette's meanings as the extension's manifest contributes them,
// each colour doctor.<meaning>
function meaningsOf__Manifest({
  manifest
}: _Api___meaningsOf__Manifest_): Array<string> {
  const contributes = typeof manifest === "object" && manifest !== null && "contributes" in manifest ? manifest.contributes : undefined
  const colors = typeof contributes === "object" && contributes !== null && "colors" in contributes && Array.isArray(contributes.colors) ? contributes.colors : []
  return colors.flatMap((color: unknown) => typeof color === "object" && color !== null && "id" in color && typeof color.id === "string" && color.id.startsWith("doctor.") ? [color.id.slice("doctor.".length)] : [])
}

interface _Api___variablesOf__Scheme_ {
  meanings: Array<string>
}

// each of the page's points and the variable of VS Code's it's taken from,
// as VS Code names a theme colour in a webview, its dots dashes: the
// neutrals, and each of the palette's points its own theme colour's
function variablesOf__Scheme({
  meanings
}: _Api___variablesOf__Scheme_): _VariableMap__Scheme_ {
  return {
    ...VARIABLEMAP__NEUTRAL,
    ...Object.fromEntries(meanings.map((meaning) => [
      `--view-${meaning}-accent`,
      `--vscode-doctor-${meaning}`
    ]))
  }
}

interface _VariableMap__Scheme_ {
  [name_View: string]: string
}

// the page's neutrals, what says nothing, as VS Code colours its own
// editor and its widgets, and its fonts; the keyboard's ring left the
// page's own ink, as every colour in doctor says something and VS Code's
// focus is a blue
const VARIABLEMAP__NEUTRAL: _VariableMap__Scheme_ = {
  "--view-ground": "--vscode-editor-background",
  "--view-ink": "--vscode-editor-foreground",
  "--view-gutter-ink": "--vscode-editorLineNumber-foreground",
  "--view-caret": "--vscode-editorCursor-foreground",
  "--view-selection": "--vscode-editor-selectionBackground",
  "--view-selection-unfocused": "--vscode-editor-inactiveSelectionBackground",
  "--view-selection-ink": "--vscode-editor-selectionForeground",
  "--view-placeholder-ink": "--vscode-descriptionForeground",
  "--view-menu-edge": "--vscode-editorWidget-border",
  "--view-input-ground": "--vscode-input-background",
  "--view-input-edge": "--vscode-input-border",
  "--view-action-ground": "--vscode-button-secondaryBackground",
  "--view-action-hover-ground": "--vscode-button-secondaryHoverBackground",
  "--view-action-ink": "--vscode-button-secondaryForeground",
  "--view-font": "--vscode-editor-font-family",
  "--view-font-size": "--vscode-editor-font-size",
  "--view-ui-font": "--vscode-font-family",
  "--view-ui-font-size": "--vscode-font-size"
}

// the kinds of VS Code's theme, as it marks a webview's body with one,
// vscode-dark and the rest
type _Kind_Webview_ = "vscode-light" | "vscode-dark" | "vscode-high-contrast" | "vscode-high-contrast-light"

// the page's scheme as doctor's page takes it, in CSS's own words: its
// colour scheme, and how much contrast it asks of its views
interface _Scheme_Kind_ {
  colorScheme: _ColorScheme_Frame_
  contrast: _Contrast_Page_
}

type _SchemeMap__Kind_Webview_ = {
  [Kind in _Kind_Webview_]: _Scheme_Kind_
}

// each kind of VS Code's theme as the page's scheme: light or dark, either
// in high contrast asking for more contrast, doctor's high contrast
const SCHEMEMAP__KIND_WEBVIEW: _SchemeMap__Kind_Webview_ = {
  "vscode-light": {
    colorScheme: "light",
    contrast: "no-preference"
  },
  "vscode-dark": {
    colorScheme: "dark",
    contrast: "no-preference"
  },
  "vscode-high-contrast": {
    colorScheme: "dark",
    contrast: "more"
  },
  "vscode-high-contrast-light": {
    colorScheme: "light",
    contrast: "more"
  }
}
