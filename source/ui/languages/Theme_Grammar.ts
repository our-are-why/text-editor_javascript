import {
  type _Theme_Grammar_,
  ID_INK_DEFAULT
} from "./Languages_Grammar.ts"

export {
  themeOf__ColorTheme,
  type _Api___themeOf__ColorTheme_,
  type _ColorTheme_,
  type _Colors_ColorTheme_,
  type _TokenColor_ColorTheme_,
  type _Settings_TokenColor_,
  cssOf__Inks,
  type _Api___cssOf__Inks_
}

// the grammars' theme from a VS Code colour theme, as its JSON has it, VS
// Code's own and every theme extension's: its token colours the rules, after
// a first giving the editor's own ink and ground as the text's, as VS Code
// makes it; a theme saying neither, vscode-textmate's own
interface _Api___themeOf__ColorTheme_ {
  colorTheme: _ColorTheme_
}

interface _ColorTheme_ {
  name?: string
  colors?: _Colors_ColorTheme_
  tokenColors?: Array<_TokenColor_ColorTheme_>
}

interface _Colors_ColorTheme_ {
  [name: string]: string
}

interface _TokenColor_ColorTheme_ {
  scope?: string | Array<string>
  settings?: _Settings_TokenColor_
}

interface _Settings_TokenColor_ {
  foreground?: string
  background?: string
  fontStyle?: string
}

function themeOf__ColorTheme({
  colorTheme
}: _Api___themeOf__ColorTheme_): _Theme_Grammar_ {
  const foreground = colorTheme.colors?.["editor.foreground"]
  const background = colorTheme.colors?.["editor.background"]
  return {
    ...colorTheme.name === undefined
      ? {}
      : {
        name: colorTheme.name
      },
    settings: [
      {
        settings: {
          ...foreground === undefined
            ? {}
            : {
              foreground
            },
          ...background === undefined
            ? {}
            : {
              background
            }
        }
      },
      ...(colorTheme.tokenColors ?? []).flatMap((tokenColor) => tokenColor.settings === undefined
        ? []
        : [
          {
            ...tokenColor.scope === undefined
              ? {}
              : {
                scope: tokenColor.scope
              },
            settings: tokenColor.settings
          }
        ])
    ]
  }
}

interface _Api___cssOf__Inks_ {
  inks: Array<string>
  selector_Container: string
}

// the stylesheet for what a grammar's stretches carry, inside what the host
// says holds its editors: each ink, by its index among the theme's, but the
// text's own, which the editor's ink is; and each font's word
function cssOf__Inks({
  inks,
  selector_Container
}: _Api___cssOf__Inks_): string {
  return [
    ...inks.flatMap((ink, index) => index <= ID_INK_DEFAULT || typeof ink !== "string"
      ? []
      : [`${selector_Container} [data-ink="${index}"] { color: ${ink}; }`]),
    `${selector_Container} [data-font~="italic"] { font-style: italic; }`,
    `${selector_Container} [data-font~="bold"] { font-weight: bold; }`,
    `${selector_Container} [data-font~="underline"] { text-decoration-line: underline; }`,
    `${selector_Container} [data-font~="strikethrough"] { text-decoration-line: line-through; }`,
    `${selector_Container} [data-font~="underline"][data-font~="strikethrough"] { text-decoration-line: underline line-through; }`
  ].join("\n")
}
