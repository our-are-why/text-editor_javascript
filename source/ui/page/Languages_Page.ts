import type { _Module_Language_ } from "../editor/index.ts"
import {
  type _Engine_Grammar_,
  _Languages_Grammar_,
  type _Grammar_,
  type _State_Grammar_,
  MODULE_PLAINTEXT_GRAMMAR,
  grammarOf__Text,
  type _ColorTheme_,
  themeOf__ColorTheme,
  cssOf__Inks
} from "../languages/index.ts"
import type {
  _Language_Frame_,
  _Grammar_Frame_,
  _Told_Frame_,
  _Asked_Frame_,
  __BASE_Told_Frame_
} from "./Frame_Page.ts"

export {
  type _Languages_Page_,
  type _Language_Page_,
  type _Observer_Languages_Page_,
  _Languages_Frame_,
  type _Api__Languages_Frame_,
  type _Api___told__Frame_,
  isTold__Frame,
  told__Frame,
  type _HandlerMap__Told_Frame_,
  HANDLERMAP__TOLD_FRAME,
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

// languages as what frames the page tells them, VS Code's panel: a file's
// language and each grammar asked of it as they're needed, the grammars
// kept, and its theme, asked once and told again as it changes, the
// modules made again from it then; the engine the page's own, its host's to
// fetch
class _Languages_Frame_ {
  window_Frame: Window
  engine: Promise<_Engine_Grammar_>
  languages: Promise<_Languages_Grammar_>
  resolve_Languages: (languages: _Languages_Grammar_) => void
  isThemed: boolean
  grammars: Map<string, Promise<_Grammar_ | undefined>>
  resolves_Language: Map<string, Array<(language: _Language_Frame_) => void>>
  resolves_Grammar: Map<string, Array<(grammar: _Grammar_Frame_) => void>>
  observers: Array<_Observer_Languages_Page_>

  constructor({
    window_Frame,
    engine
  }: _Api__Languages_Frame_) {
    this.window_Frame = window_Frame
    this.engine = engine
    const {
      promise,
      resolve
    } = Promise.withResolvers<_Languages_Grammar_>()
    this.languages = promise
    this.resolve_Languages = resolve
    this.isThemed = false
    this.grammars = new Map()
    this.resolves_Language = new Map()
    this.resolves_Grammar = new Map()
    this.observers = []
    window.addEventListener(
      "message",
      (event) => {
        if (event.source !== this.window_Frame || !isTold__Frame(event.data)) return
        this.told(event.data)
      }
    )
    this.asked({
      kind: "THEME"
    })
  }

  async languageOf(
    path: string
  ): Promise<_Language_Page_<_State_Grammar_>> {
    const {
      promise,
      resolve
    } = Promise.withResolvers<_Language_Frame_>()
    this.resolves_Language.set(
      path,
      [
        ...this.resolves_Language.get(path) ?? [],
        resolve
      ]
    )
    this.asked({
      kind: "LANGUAGE",
      path
    })
    const language = await promise
    if (language.kind === "NONE") return LANGUAGE_PLAINTEXT
    const languages = await this.languages
    return {
      module_Language: await languages.moduleOf(language.scopeName),
      css: cssOf__Inks({
        inks: languages.inks,
        selector_Container: ".htmlView_editor"
      })
    }
  }

  grammarOf(
    scopeName: string
  ): Promise<_Grammar_ | undefined> {
    const grammar_Asked = this.grammars.get(scopeName)
    if (grammar_Asked !== undefined) return grammar_Asked
    const {
      promise,
      resolve
    } = Promise.withResolvers<_Grammar_Frame_>()
    this.resolves_Grammar.set(
      scopeName,
      [
        ...this.resolves_Grammar.get(scopeName) ?? [],
        resolve
      ]
    )
    this.asked({
      kind: "GRAMMAR",
      scopeName
    })
    const grammar = promise.then((grammar_Frame) => grammar_Frame.kind === "NONE"
      ? undefined
      : grammarOf__Text({
        text: grammar_Frame.text,
        path: grammar_Frame.path
      }))
    this.grammars.set(
      scopeName,
      grammar
    )
    return grammar
  }

  themed(
    colorTheme: _ColorTheme_
  ): void {
    const languages = new _Languages_Grammar_({
      engine: this.engine,
      grammarOf: (scopeName) => this.grammarOf(scopeName),
      theme: themeOf__ColorTheme({
        colorTheme
      })
    })
    this.resolve_Languages(languages)
    this.languages = Promise.resolve(languages)
    const isChanged = this.isThemed
    this.isThemed = true
    if (!isChanged) return
    for (const observer of this.observers) observer.changed()
  }

  told(
    told_Frame: _Told_Frame_
  ): void {
    told__Frame({
      languages_Frame: this,
      told_Frame
    })
  }

  asked(
    asked_Frame: _Asked_Frame_
  ): void {
    this.window_Frame.postMessage(
      asked_Frame,
      "*"
    )
  }
}

interface _Api__Languages_Frame_ {
  window_Frame: Window
  engine: Promise<_Engine_Grammar_>
}

interface _Api___told__Frame_<Kind extends _Told_Frame_["kind"]> {
  languages_Frame: _Languages_Frame_
  told_Frame: Extract<
    _Told_Frame_,
    __BASE_Told_Frame_<Kind>
  >
}

// whether a message is one the frame tells, by its kind: anything else
// the frame passes on, the page's to ignore
function isTold__Frame(
  data: unknown
): data is _Told_Frame_ {
  return typeof data === "object" && data !== null && "kind" in data && typeof data.kind === "string" && Object.hasOwn(HANDLERMAP__TOLD_FRAME, data.kind)
}

function told__Frame<Kind extends _Told_Frame_["kind"]>({
  languages_Frame,
  told_Frame
}: _Api___told__Frame_<Kind>): void {
  const handle = HANDLERMAP__TOLD_FRAME[told_Frame.kind]
  handle({
    languages_Frame,
    told_Frame
  })
}

type _HandlerMap__Told_Frame_ = {
  [Kind in _Told_Frame_["kind"]]: (api_Handler: _Api___told__Frame_<Kind>) => void
}

// each answer handed to those waiting on it, asked by its path or its scope
// name; the theme made into the languages
const HANDLERMAP__TOLD_FRAME: _HandlerMap__Told_Frame_ = {
  LANGUAGE: ({
    languages_Frame,
    told_Frame
  }) => {
    const resolves = languages_Frame.resolves_Language.get(told_Frame.path) ?? []
    languages_Frame.resolves_Language.delete(told_Frame.path)
    for (const resolve of resolves) resolve(told_Frame.language)
  },
  GRAMMAR: ({
    languages_Frame,
    told_Frame
  }) => {
    const resolves = languages_Frame.resolves_Grammar.get(told_Frame.scopeName) ?? []
    languages_Frame.resolves_Grammar.delete(told_Frame.scopeName)
    for (const resolve of resolves) resolve(told_Frame.grammar)
  },
  THEME: ({
    languages_Frame,
    told_Frame
  }) => languages_Frame.themed(told_Frame.colorTheme)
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
