import {
  join,
  dirname
} from "node:path"
import { parseRawGrammar } from "vscode-textmate"
import type {
  _Language_Frame_,
  _Grammar_Frame_
} from "../source/ui/page/index.ts"
import type {
  _ColorTheme_,
  _Colors_ColorTheme_,
  _TokenColor_ColorTheme_
} from "../source/ui/languages/index.ts"

export {
  type _Extension_VsCode_,
  type _Contributes_VsCode_,
  type _Grammar_Contributed_,
  type _Theme_Contributed_,
  extensionOf__Manifest,
  type _Api___extensionOf__Manifest_,
  languageOf__Id,
  type _Api___languageOf__Id_,
  grammarOf__Scope,
  type _Api___grammarOf__Scope_,
  themeOf__Name,
  type _Api___themeOf__Name_,
  themeOf__File,
  type _Api___themeOf__File_,
  type _File_Theme_,
  fileOf__Theme,
  isTokenColors,
  tokenColorsOf__TmTheme,
  type _Api___tokenColorsOf__TmTheme_,
  parsedOf__Jsonc,
  type _Api___parsedOf__Jsonc_
}

// what doctor's page asks VS Code of its languages, answered from the
// extensions installed, VS Code's own among them, as VS Code colours its own
// editor: a file's language made the scope name of the grammar contributed
// for it; a grammar's file by its scope name; and the theme VS Code's set
// to, read from the extension contributing it. Plain functions of the
// extensions and a reader of their files, so they're tested without VS Code

// an installed extension as the adapter reads it: where it is, and the
// grammars and themes its manifest says it contributes
interface _Extension_VsCode_ {
  path: string
  contributes: _Contributes_VsCode_
}

interface _Contributes_VsCode_ {
  grammars: Array<_Grammar_Contributed_>
  themes: Array<_Theme_Contributed_>
}

interface _Grammar_Contributed_ {
  language: string | undefined
  scopeName: string
  path: string
}

interface _Theme_Contributed_ {
  id: string | undefined
  label: string
  path: string
}

interface _Api___extensionOf__Manifest_ {
  path: string
  manifest: unknown
}

// an extension from its manifest, VS Code's packageJSON, as it's read, its
// grammars and themes those it gives fully, any other left out
function extensionOf__Manifest({
  path,
  manifest
}: _Api___extensionOf__Manifest_): _Extension_VsCode_ {
  const contributes: Record<string, unknown> = isRecord(manifest) && isRecord(manifest["contributes"]) ? manifest["contributes"] : {}
  return {
    path,
    contributes: {
      grammars: (Array.isArray(contributes["grammars"]) ? contributes["grammars"] : []).flatMap((grammar: unknown): Array<_Grammar_Contributed_> => isRecord(grammar) && typeof grammar["scopeName"] === "string" && typeof grammar["path"] === "string"
        ? [
          {
            language: typeof grammar["language"] === "string" ? grammar["language"] : undefined,
            scopeName: grammar["scopeName"],
            path: grammar["path"]
          }
        ]
        : []),
      themes: (Array.isArray(contributes["themes"]) ? contributes["themes"] : []).flatMap((theme: unknown): Array<_Theme_Contributed_> => isRecord(theme) && typeof theme["label"] === "string" && typeof theme["path"] === "string"
        ? [
          {
            id: typeof theme["id"] === "string" ? theme["id"] : undefined,
            label: theme["label"],
            path: theme["path"]
          }
        ]
        : [])
    }
  }
}

function isRecord(
  value: unknown
): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value)
}

interface _Api___languageOf__Id_ {
  extensions: Array<_Extension_VsCode_>
  id_Language: string
}

// a file's language, as VS Code names it, made the scope name of the
// grammar contributed for it, the first; or none, plain text
function languageOf__Id({
  extensions,
  id_Language
}: _Api___languageOf__Id_): _Language_Frame_ {
  const grammar = extensions.flatMap((extension) => extension.contributes.grammars).find((grammar_Each) => grammar_Each.language === id_Language)
  return grammar === undefined
    ? {
      kind: "NONE"
    }
    : {
      kind: "GRAMMAR",
      scopeName: grammar.scopeName
    }
}

interface _Api___grammarOf__Scope_ {
  extensions: Array<_Extension_VsCode_>
  scopeName: string
  textOf: (path: string) => Promise<string>
}

// a grammar by its scope name, its file's text and path, read from the
// extension contributing it; or none
async function grammarOf__Scope({
  extensions,
  scopeName,
  textOf
}: _Api___grammarOf__Scope_): Promise<_Grammar_Frame_> {
  const contributed = extensions.flatMap((extension) => extension.contributes.grammars.map((grammar) => ({
    extension,
    grammar
  }))).find((each) => each.grammar.scopeName === scopeName)
  if (contributed === undefined) {
    return {
      kind: "NONE"
    }
  }
  const path = join(
    contributed.extension.path,
    contributed.grammar.path
  )
  return {
    kind: "FOUND",
    text: await textOf(path),
    path
  }
}

interface _Api___themeOf__Name_ {
  extensions: Array<_Extension_VsCode_>
  name: string
  textOf: (path: string) => Promise<string>
}

// the theme VS Code's set to, by the id its setting names it by, or its
// label, read from the extension contributing it; none found, a theme of
// nothing, the grammars' own defaults
async function themeOf__Name({
  extensions,
  name,
  textOf
}: _Api___themeOf__Name_): Promise<_ColorTheme_> {
  const contributed = extensions.flatMap((extension) => extension.contributes.themes.map((theme) => ({
    extension,
    theme
  }))).find((each) => (each.theme.id ?? each.theme.label) === name || each.theme.label === name)
  return contributed === undefined
    ? {}
    : await themeOf__File({
      path: join(
        contributed.extension.path,
        contributed.theme.path
      ),
      textOf
    })
}

interface _Api___themeOf__File_ {
  path: string
  textOf: (path: string) => Promise<string>
}

// a theme's file read as VS Code reads it: JSON with comments; the theme
// it includes read first, its own colours over that one's, its own token
// colours after; token colours a .tmTheme file's where it names one
async function themeOf__File({
  path,
  textOf
}: _Api___themeOf__File_): Promise<_ColorTheme_> {
  const file_Theme = fileOf__Theme(parsedOf__Jsonc({
    text: await textOf(path)
  }))
  const included = file_Theme.include === undefined
    ? {}
    : await themeOf__File({
      path: join(
        dirname(path),
        file_Theme.include
      ),
      textOf
    })
  const tokenColors = typeof file_Theme.tokenColors === "string"
    ? tokenColorsOf__TmTheme({
      text: await textOf(join(
        dirname(path),
        file_Theme.tokenColors
      )),
      path: join(
        dirname(path),
        file_Theme.tokenColors
      )
    })
    : file_Theme.tokenColors
  const name = file_Theme.name ?? included.name
  return {
    ...name === undefined
      ? {}
      : {
        name
      },
    colors: {
      ...included.colors,
      ...file_Theme.colors
    },
    tokenColors: [
      ...included.tokenColors ?? [],
      ...tokenColors
    ]
  }
}

// what a theme's file says, as far as the grammars need it: its name, the
// theme it includes, its colours, and its token colours, or the .tmTheme
// file they're in
interface _File_Theme_ {
  name: string | undefined
  include: string | undefined
  colors: _Colors_ColorTheme_
  tokenColors: string | Array<_TokenColor_ColorTheme_>
}

function fileOf__Theme(
  value: unknown
): _File_Theme_ {
  const theme: Record<string, unknown> = isRecord(value) ? value : {}
  const colors: Record<string, unknown> = isRecord(theme["colors"]) ? theme["colors"] : {}
  return {
    name: typeof theme["name"] === "string" ? theme["name"] : undefined,
    include: typeof theme["include"] === "string" ? theme["include"] : undefined,
    colors: Object.fromEntries(Object.entries(colors).flatMap(([
      key,
      color
    ]) => typeof color === "string"
      ? [
        [
          key,
          color
        ]
      ]
      : [])),
    tokenColors: typeof theme["tokenColors"] === "string" || isTokenColors(theme["tokenColors"]) ? theme["tokenColors"] : []
  }
}

// token colours as a theme gives them, each a rule, its scope and settings
// read by the grammars, anything else in it left for them to pass over
function isTokenColors(
  value: unknown
): value is Array<_TokenColor_ColorTheme_> {
  return Array.isArray(value) && value.every((tokenColor) => isRecord(tokenColor))
}

interface _Api___tokenColorsOf__TmTheme_ {
  text: string
  path: string
}

// a .tmTheme file's token colours, its settings, the plist TextMate wrote
// themes in, read as vscode-textmate reads its grammars' plists
function tokenColorsOf__TmTheme({
  text,
  path
}: _Api___tokenColorsOf__TmTheme_): Array<_TokenColor_ColorTheme_> {
  const parsed: unknown = parseRawGrammar(
    text,
    path
  )
  return isRecord(parsed) && isTokenColors(parsed["settings"]) ? parsed["settings"] : []
}

interface _Api___parsedOf__Jsonc_ {
  text: string
}

// JSON with comments, as VS Code's own files are written: each comment, and
// each comma left before a closing bracket, taken out, outside its strings
function parsedOf__Jsonc({
  text
}: _Api___parsedOf__Jsonc_): unknown {
  const kept: Array<string> = []
  let index = 0
  while (index < text.length) {
    const char = text[index] ?? ""
    if (char === "\"") {
      let end = index + 1
      while (end < text.length && text[end] !== "\"") end = end + (text[end] === "\\" ? 2 : 1)
      kept.push(text.slice(index, end + 1))
      index = end + 1
      continue
    }
    if (text.startsWith("//", index)) {
      const end = text.indexOf("\n", index)
      index = end === -1 ? text.length : end
      continue
    }
    if (text.startsWith("/*", index)) {
      const end = text.indexOf("*/", index + 2)
      index = end === -1 ? text.length : end + 2
      continue
    }
    if (char === "}" || char === "]") {
      const index_Last = kept.findLastIndex((piece) => piece.trim() !== "")
      if (kept[index_Last] === ",") kept.splice(index_Last, 1)
    }
    kept.push(char)
    index = index + 1
  }
  return JSON.parse(kept.join(""))
}
