import type { _ColorTheme_ } from "../languages/index.ts"
import type { _Contrast_Page_ } from "./Contrast_Page.ts"

export {
  type _Asked_Frame_,
  type __BASE_Asked_Frame_,
  type _OPEN_FILE__Asked_Frame_,
  type _CLOSE_Asked_Frame_,
  type _LANGUAGE_Asked_Frame_,
  type _GRAMMAR_Asked_Frame_,
  type _THEME_Asked_Frame_,
  type _SCHEME_Asked_Frame_,
  type _Told_Frame_,
  type __BASE_Told_Frame_,
  type _LANGUAGE_Told_Frame_,
  type _Language_Frame_,
  type __BASE_Language_Frame_,
  type _NONE_Language_Frame_,
  type _GRAMMAR_Language_Frame_,
  type _GRAMMAR_Told_Frame_,
  type _Grammar_Frame_,
  type __BASE_Grammar_Frame_,
  type _NONE_Grammar_Frame_,
  type _FOUND_Grammar_Frame_,
  type _THEME_Told_Frame_,
  type _SCHEME_Told_Frame_,
  type _Scheme_Frame_,
  type _ColorScheme_Frame_,
  type _Variables_Scheme_
}

// what the page asks of what frames it, the host embedding it, each a
// message posted to it: to open a file, the frame deciding where; to close the
// page, its file gone; and, where the frame says it answers them, a file's
// language, a grammar by its scope name, the theme its grammars are
// coloured by, and the page's scheme
type _Asked_Frame_ = _OPEN_FILE__Asked_Frame_ | _CLOSE_Asked_Frame_ | _LANGUAGE_Asked_Frame_ | _GRAMMAR_Asked_Frame_ | _THEME_Asked_Frame_ | _SCHEME_Asked_Frame_

interface __BASE_Asked_Frame_<Kind extends string> {
  kind: Kind
}

interface _OPEN_FILE__Asked_Frame_ extends __BASE_Asked_Frame_<"OPEN_FILE"> {
  path: string
}

interface _CLOSE_Asked_Frame_ extends __BASE_Asked_Frame_<"CLOSE"> {}

interface _LANGUAGE_Asked_Frame_ extends __BASE_Asked_Frame_<"LANGUAGE"> {
  path: string
}

interface _GRAMMAR_Asked_Frame_ extends __BASE_Asked_Frame_<"GRAMMAR"> {
  scopeName: string
}

interface _THEME_Asked_Frame_ extends __BASE_Asked_Frame_<"THEME"> {}

interface _SCHEME_Asked_Frame_ extends __BASE_Asked_Frame_<"SCHEME"> {}

// what the frame tells the page, each a message posted to it: a file's
// language, by its grammar's scope name, or none; a grammar, its file's
// text and path, JSON or plist, or none; the theme, as asked, and again
// each time it changes; and the page's scheme, likewise
type _Told_Frame_ = _LANGUAGE_Told_Frame_ | _GRAMMAR_Told_Frame_ | _THEME_Told_Frame_ | _SCHEME_Told_Frame_

interface __BASE_Told_Frame_<Kind extends string> {
  kind: Kind
}

interface _LANGUAGE_Told_Frame_ extends __BASE_Told_Frame_<"LANGUAGE"> {
  path: string
  language: _Language_Frame_
}

type _Language_Frame_ = _NONE_Language_Frame_ | _GRAMMAR_Language_Frame_

interface __BASE_Language_Frame_<Kind extends string> {
  kind: Kind
}

interface _NONE_Language_Frame_ extends __BASE_Language_Frame_<"NONE"> {}

interface _GRAMMAR_Language_Frame_ extends __BASE_Language_Frame_<"GRAMMAR"> {
  scopeName: string
}

interface _GRAMMAR_Told_Frame_ extends __BASE_Told_Frame_<"GRAMMAR"> {
  scopeName: string
  grammar: _Grammar_Frame_
}

type _Grammar_Frame_ = _NONE_Grammar_Frame_ | _FOUND_Grammar_Frame_

interface __BASE_Grammar_Frame_<Kind extends string> {
  kind: Kind
}

interface _NONE_Grammar_Frame_ extends __BASE_Grammar_Frame_<"NONE"> {}

interface _FOUND_Grammar_Frame_ extends __BASE_Grammar_Frame_<"FOUND"> {
  text: string
  path: string
}

interface _THEME_Told_Frame_ extends __BASE_Told_Frame_<"THEME"> {
  colorTheme: _ColorTheme_
}

interface _SCHEME_Told_Frame_ extends __BASE_Told_Frame_<"SCHEME"> {
  scheme: _Scheme_Frame_
}

// the page's scheme, as its frame's theme has it, in CSS's own words, the
// frame working them out from its own: the colour scheme, light or dark,
// the page's own colours taking their shades by it; how much contrast the
// page asks of its views, more where the theme's a high contrast one; and
// the page's points as the theme colours them, each a --view-* variable,
// its neutrals and its palette's seven, those the theme leaves out left to
// the page's own
interface _Scheme_Frame_ {
  colorScheme: _ColorScheme_Frame_
  contrast: _Contrast_Page_
  variables: _Variables_Scheme_
}

type _ColorScheme_Frame_ = "light" | "dark"

interface _Variables_Scheme_ {
  [name: string]: string
}
