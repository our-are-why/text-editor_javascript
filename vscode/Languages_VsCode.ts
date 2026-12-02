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
  _TokenColor_ColorTheme_,
  _Settings_TokenColor_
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
  settingsIdOf__Name,
  type _Api___settingsIdOf__Name_,
  type _IdMap__Renamed_,
  IDMAP__RENAMED,
  themeOf__Name,
  type _Api___themeOf__Name_,
  themeOf__File,
  type _Api___themeOf__File_,
  type _File_Theme_,
  fileOf__Theme,
  isTokenColors,
  tokenColorsOf__Path,
  type _Api___tokenColorsOf__Path_,
  tokenColorsOf__TmTheme,
  type _Api___tokenColorsOf__TmTheme_,
  parsedOf__Jsonc,
  type _Api___parsedOf__Jsonc_,
  customizedOf__Theme,
  type _Api___customizedOf__Theme_,
  rulesOf__Customizations,
  type _Api___rulesOf__Customizations_,
  type _ScopesMap__Group_,
  SCOPESMAP__GROUP,
  settingsOf__Value,
  specificOf__Customizations,
  type _Api___specificOf__Customizations_,
  isMatch__Scope_Theme,
  type _Api___isMatch__Scope_Theme_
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

interface _Api___settingsIdOf__Name_ {
  extensions: Array<_Extension_VsCode_>
  name: string
  id_Fallback: string
}

// the settings id of the theme VS Code draws for a setting's name, as VS
// Code finds it: the id VS Code renamed it to, where a theme has that id,
// as a setting written before may still say Default Dark Modern for Dark
// Modern, and an older VS Code's own themes keep the old ids; or the name
// as it's written, where a theme has it; or, no theme installed having
// either, the one VS Code falls back to
function settingsIdOf__Name({
  extensions,
  name,
  id_Fallback
}: _Api___settingsIdOf__Name_): string {
  const isContributedOf = (id: string) => extensions.some((extension) => extension.contributes.themes.some((theme) => (theme.id ?? theme.label) === id))
  const name_Renamed = IDMAP__RENAMED[name]
  if (name_Renamed !== undefined && isContributedOf(name_Renamed)) return name_Renamed
  return isContributedOf(name) ? name : id_Fallback
}

interface _IdMap__Renamed_ {
  [id: string]: string
}

// the themes' settings ids VS Code has renamed, each old one and its new,
// VS Code's own
const IDMAP__RENAMED: _IdMap__Renamed_ = {
  "Default Dark Modern": "Dark Modern",
  "Default Light Modern": "Light Modern",
  "Default Dark+": "Dark+",
  "Default Light+": "Light+",
  "Experimental Dark": "Dark 2026",
  "VS Code Dark": "Dark 2026",
  "Experimental Light": "Light 2026",
  "VS Code Light": "Light 2026"
}

interface _Api___themeOf__Name_ {
  extensions: Array<_Extension_VsCode_>
  name: string
  textOf: (path: string) => Promise<string>
}

// the theme VS Code's set to, by its settings id, as VS Code finds it: its
// id, or its label where it has none; read from the extension contributing
// it; none found, a theme of nothing, the grammars' own defaults
async function themeOf__Name({
  extensions,
  name,
  textOf
}: _Api___themeOf__Name_): Promise<_ColorTheme_> {
  const contributed = extensions.flatMap((extension) => extension.contributes.themes.map((theme) => ({
    extension,
    theme
  }))).find((each) => (each.theme.id ?? each.theme.label) === name)
  return contributed === undefined
    ? {}
    : await themeOf__File({
      path: join(
        contributed.extension.path,
        contributed.theme.path
      ),
      paths_Including: [],
      textOf
    })
}

interface _Api___themeOf__File_ {
  path: string
  paths_Including: Array<string>
  textOf: (path: string) => Promise<string>
}

// a theme's file read as VS Code reads it: JSON with comments; the theme
// it includes read first, its own colours over that one's, its own token
// colours after; token colours a .tmTheme file's where it names one. As far
// as it reads: a file that isn't there, or isn't what it should be, read as
// nothing, the rest of the theme kept, so the page's always told one; and an
// include of itself, or of a theme including it, passed over, so each file's
// read once
async function themeOf__File({
  path,
  paths_Including,
  textOf
}: _Api___themeOf__File_): Promise<_ColorTheme_> {
  const file_Theme = fileOf__Theme(await textOf(path).then((text) => parsedOf__Jsonc({
    text
  })).catch((): unknown => ({})))
  const paths_Read = [
    ...paths_Including,
    path
  ]
  const path_Included = file_Theme.include === undefined
    ? undefined
    : join(
      dirname(path),
      file_Theme.include
    )
  const included = path_Included === undefined || paths_Read.includes(path_Included)
    ? {}
    : await themeOf__File({
      path: path_Included,
      paths_Including: paths_Read,
      textOf
    })
  const tokenColors = typeof file_Theme.tokenColors === "string"
    ? await tokenColorsOf__Path({
      path: join(
        dirname(path),
        file_Theme.tokenColors
      ),
      textOf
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

interface _Api___tokenColorsOf__Path_ {
  path: string
  textOf: (path: string) => Promise<string>
}

// a .tmTheme file's token colours, read from where a theme names it; none
// where it isn't there or doesn't read
async function tokenColorsOf__Path({
  path,
  textOf
}: _Api___tokenColorsOf__Path_): Promise<Array<_TokenColor_ColorTheme_>> {
  return await textOf(path).then((text) => tokenColorsOf__TmTheme({
    text,
    path
  })).catch((): Array<_TokenColor_ColorTheme_> => [])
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

interface _Api___customizedOf__Theme_ {
  colorTheme: _ColorTheme_
  customizations: unknown
  id_Theme: string
}

// a theme as your settings change it, editor.tokenColorCustomizations, as
// VS Code changes it: each shorthand, comments and the rest, made rules for
// the scopes it stands for, and its textMateRules, after the theme's own;
// those set for every theme first, then those for this one, a [Theme] key
// naming it by its id, a * at either end standing for anything
function customizedOf__Theme({
  colorTheme,
  customizations,
  id_Theme
}: _Api___customizedOf__Theme_): _ColorTheme_ {
  const customizations_All = isRecord(customizations) ? customizations : {}
  return {
    ...colorTheme,
    tokenColors: [
      ...colorTheme.tokenColors ?? [],
      ...rulesOf__Customizations({
        customizations: customizations_All
      }),
      ...rulesOf__Customizations({
        customizations: specificOf__Customizations({
          customizations: customizations_All,
          id_Theme
        })
      })
    ]
  }
}

interface _Api___rulesOf__Customizations_ {
  customizations: Record<string, unknown>
}

function rulesOf__Customizations({
  customizations
}: _Api___rulesOf__Customizations_): Array<_TokenColor_ColorTheme_> {
  const textMateRules = customizations["textMateRules"]
  return [
    ...Object.entries(SCOPESMAP__GROUP).flatMap(([
      group,
      scopes
    ]) => {
      const settings = settingsOf__Value(customizations[group])
      return settings === undefined
        ? []
        : scopes.map((scope) => ({
          scope,
          settings
        }))
    }),
    ...(Array.isArray(textMateRules) ? textMateRules : []).flatMap((rule: unknown): Array<_TokenColor_ColorTheme_> => {
      const scope = isRecord(rule) ? rule["scope"] : undefined
      const settings = isRecord(rule) && isRecord(rule["settings"]) ? settingsOf__Value(rule["settings"]) : undefined
      return settings !== undefined && (typeof scope === "string" || (Array.isArray(scope) && scope.every((each) => typeof each === "string")))
        ? [
          {
            scope,
            settings
          }
        ]
        : []
    })
  ]
}

interface _ScopesMap__Group_ {
  [group: string]: Array<string>
}

// the scopes each of the setting's shorthands stands for, VS Code's own
const SCOPESMAP__GROUP: _ScopesMap__Group_ = {
  comments: [
    "comment",
    "punctuation.definition.comment"
  ],
  strings: [
    "string",
    "meta.embedded.assembly"
  ],
  keywords: [
    "keyword - keyword.operator",
    "keyword.control",
    "storage",
    "storage.type"
  ],
  numbers: [
    "constant.numeric"
  ],
  types: [
    "entity.name.type",
    "entity.name.class",
    "support.type",
    "support.class"
  ],
  functions: [
    "entity.name.function",
    "support.function"
  ],
  variables: [
    "variable",
    "entity.name.variable"
  ]
}

// a rule's settings as the setting gives them: a colour alone, its
// foreground, or its foreground, background and font style; anything else,
// none
function settingsOf__Value(
  value: unknown
): _Settings_TokenColor_ | undefined {
  if (typeof value === "string") {
    return value === ""
      ? undefined
      : {
        foreground: value
      }
  }
  if (!isRecord(value)) return undefined
  const settings = Object.fromEntries([
    "foreground",
    "background",
    "fontStyle"
  ].flatMap((key) => typeof value[key] === "string"
    ? [
      [
        key,
        value[key]
      ]
    ]
    : []))
  return Object.keys(settings).length === 0 ? undefined : settings
}

interface _Api___specificOf__Customizations_ {
  customizations: Record<string, unknown>
  id_Theme: string
}

// what's set for this theme alone, every [Theme] key naming it merged, lists
// joined, the rest the last one's
function specificOf__Customizations({
  customizations,
  id_Theme
}: _Api___specificOf__Customizations_): Record<string, unknown> {
  const specific: Record<string, unknown> = {}
  for (const [
    key,
    value
  ] of Object.entries(customizations)) {
    if (!key.startsWith("[") || !key.endsWith("]") || !isRecord(value)) continue
    const isNamed = (key.match(/\[(.+?)\]/g) ?? []).some((bracketed) => isMatch__Scope_Theme({
      scope: bracketed.slice(1, -1),
      id_Theme
    }))
    if (!isNamed) continue
    for (const [
      name,
      setting
    ] of Object.entries(value)) {
      const setting_Before = specific[name]
      if (Array.isArray(setting_Before) && Array.isArray(setting)) specific[name] = [
        ...setting_Before,
        ...setting
      ]
      else if (setting) specific[name] = setting
    }
  }
  return specific
}

interface _Api___isMatch__Scope_Theme_ {
  scope: string
  id_Theme: string
}

// whether a [Theme] key's name names a theme by its id: the id itself, or,
// a * at its start, its end or both, one ending with, starting with or
// holding the rest, as VS Code matches them
function isMatch__Scope_Theme({
  scope,
  id_Theme
}: _Api___isMatch__Scope_Theme_): boolean {
  const isStarred_First = scope.startsWith("*")
  const isStarred_Last = scope.endsWith("*")
  return scope === id_Theme
    || (isStarred_First && isStarred_Last && id_Theme.includes(scope.slice(1, -1)))
    || (isStarred_Last && id_Theme.startsWith(scope.slice(0, -1)))
    || (isStarred_First && id_Theme.endsWith(scope.slice(1)))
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
