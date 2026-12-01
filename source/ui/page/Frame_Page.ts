import type { _ColorTheme_ } from "../languages/index.ts"

export {
  type _Asked_Frame_,
  type __BASE_Asked_Frame_,
  type _OPEN_FILE__Asked_Frame_,
  type _CLOSE_Asked_Frame_,
  type _LANGUAGE_Asked_Frame_,
  type _GRAMMAR_Asked_Frame_,
  type _THEME_Asked_Frame_,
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
  type _THEME_Told_Frame_
}

// what the page asks of what frames it, VS Code's panel, each a message
// posted to it: to open a file, the frame deciding where; to close the
// page, its file gone; and, where the frame says it answers them, a file's
// language, a grammar by its scope name, and the theme
type _Asked_Frame_ = _OPEN_FILE__Asked_Frame_ | _CLOSE_Asked_Frame_ | _LANGUAGE_Asked_Frame_ | _GRAMMAR_Asked_Frame_ | _THEME_Asked_Frame_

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

// what the frame tells the page, each a message posted to it: a file's
// language, by its grammar's scope name, or none; a grammar, its file's
// text and path, JSON or plist, or none; and the theme, as asked, and again
// each time it changes
type _Told_Frame_ = _LANGUAGE_Told_Frame_ | _GRAMMAR_Told_Frame_ | _THEME_Told_Frame_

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
