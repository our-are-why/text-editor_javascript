import type { _Module_Language_ } from "../editor/index.ts"
import {
  type _State_Grammar_,
  MODULE_PLAINTEXT_GRAMMAR
} from "../languages/index.ts"

export {
  type _Languages_Page_,
  type _Language_Page_,
  type _Observer_Languages_Page_,
  languagesOf__Plain,
  LANGUAGE_PLAINTEXT
}

// a page's languages: a file's language by its path, and who's told when
// they change, the theme changed, so a file's language isn't what it was
interface _Languages_Page_<State> {
  languageOf: (path: string) => Promise<_Language_Page_<State>>
  observers: Array<_Observer_Languages_Page_>
}

// a file's language: its module, and the stylesheet for what its stretches
// carry, the two together, so an editor's drawn with its own theme's inks
interface _Language_Page_<State> {
  module_Language: _Module_Language_<State>
  css: string
}

interface _Observer_Languages_Page_ {
  changed: () => void
}

// a page's languages where nothing gives it any: every file plain text
function languagesOf__Plain(): _Languages_Page_<_State_Grammar_> {
  return {
    languageOf: async () => LANGUAGE_PLAINTEXT,
    observers: []
  }
}

// plain text, marking nothing, so needing no stylesheet
const LANGUAGE_PLAINTEXT: _Language_Page_<_State_Grammar_> = {
  module_Language: MODULE_PLAINTEXT_GRAMMAR,
  css: ""
}
