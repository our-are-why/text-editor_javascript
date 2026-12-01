import {
  _Languages_Grammar_,
  engineOf__Oniguruma,
  type _Grammar_,
  themeOf__ColorTheme,
  type _ColorTheme_
} from "../source/ui/languages/index.ts"

export {
  languagesOf__Playground
}

// the playground's languages, made from what its server serves: Oniguruma's
// engine, each grammar fetched by its scope name as one's needed, none where
// it has none, and a theme by its name, from the bundled collections
async function languagesOf__Playground(
  name_Theme: string
): Promise<_Languages_Grammar_> {
  const colorTheme: _ColorTheme_ = await (await fetch(`/languages/themes/${encodeURIComponent(name_Theme)}`)).json()
  return new _Languages_Grammar_({
    engine: fetch("/languages/onig.wasm")
      .then((response) => response.arrayBuffer())
      .then((wasm) => engineOf__Oniguruma({
        wasm
      })),
    grammarOf: async (scopeName) => {
      const response = await fetch(`/languages/grammars/${encodeURIComponent(scopeName)}`)
      return response.ok ? await response.json() as _Grammar_ : undefined
    },
    theme: themeOf__ColorTheme({
      colorTheme
    })
  })
}
