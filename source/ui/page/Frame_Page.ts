import {
  type _Engine_Grammar_,
  _Languages_Grammar_,
  type _Grammar_,
  type _State_Grammar_,
  grammarOf__Text,
  type _ColorTheme_,
  themeOf__ColorTheme,
  cssOf__Inks
} from "../languages/index.ts"
import {
  type _Observer_Languages_Page_,
  type _Language_Page_,
  LANGUAGE_PLAINTEXT
} from "./Languages_Page.ts"
import type {
  _Language_Frame_,
  _Grammar_Frame_,
  _Scheme_Frame_,
  _Kind_Scheme_,
  _Told_Frame_,
  _Asked_Frame_,
  __BASE_Told_Frame_
} from "./Message_Frame.ts"
import { CONTRASTMAP__KIND_SCHEME } from "./Contrast_Page.ts"

export {
  _Frame_Page_,
  type _Api__Frame_Page_,
  type _ColorSchemeMap__Kind_Scheme_,
  COLORSCHEMEMAP__KIND_SCHEME,
  type _Api___told__Frame_,
  isTold__Frame,
  told__Frame,
  type _HandlerMap__Told_Frame_,
  HANDLERMAP__TOLD_FRAME
}

// what frames the page, VS Code's panel, as it answers the page: its
// languages, a file's language and each grammar asked of it as they're
// needed, the grammars kept, and the theme its grammars are coloured by,
// asked once and told again as it changes, the modules made again from it
// then, the engine the page's own, its host's to fetch; and its scheme,
// asked once and told again as it changes, light or dark, and the page's
// points as the frame's theme colours them, set where the page says, those
// it set before and leaves out now taken away, and the contrast its kind
// asks of the page's views
class _Frame_Page_ {
  window_Frame: Window
  engine: Promise<_Engine_Grammar_>
  element_Scheme: HTMLElement
  languages: Promise<_Languages_Grammar_>
  resolve_Languages: (languages: _Languages_Grammar_) => void
  isThemed: boolean
  grammars: Map<string, Promise<_Grammar_ | undefined>>
  resolves_Language: Map<string, Array<(language: _Language_Frame_) => void>>
  resolves_Grammar: Map<string, Array<(grammar: _Grammar_Frame_) => void>>
  names_Scheme: Array<string>
  observers: Array<_Observer_Languages_Page_>

  constructor({
    window_Frame,
    engine,
    element_Scheme
  }: _Api__Frame_Page_) {
    this.window_Frame = window_Frame
    this.engine = engine
    this.element_Scheme = element_Scheme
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
    this.names_Scheme = []
    this.observers = []
    window.addEventListener(
      "message",
      (event) => {
        if (event.source !== this.window_Frame || !isTold__Frame(event.data)) return
        this.told(event.data)
      }
    )
    this.asked({
      kind: "SCHEME"
    })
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

  schemed(
    scheme: _Scheme_Frame_
  ): void {
    for (const name of this.names_Scheme) this.element_Scheme.style.removeProperty(name)
    const variables = Object.entries(scheme.variables).filter(([
      name,
      value
    ]) => name.startsWith("--view-") && typeof value === "string")
    for (const [
      name,
      value
    ] of variables) {
      this.element_Scheme.style.setProperty(
        name,
        value
      )
    }
    this.element_Scheme.style.colorScheme = COLORSCHEMEMAP__KIND_SCHEME[scheme.kind]
    this.element_Scheme.dataset["contrast"] = CONTRASTMAP__KIND_SCHEME[scheme.kind]
    this.names_Scheme = variables.map(([name]) => name)
  }

  told(
    told_Frame: _Told_Frame_
  ): void {
    told__Frame({
      frame_Page: this,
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

interface _Api__Frame_Page_ {
  window_Frame: Window
  engine: Promise<_Engine_Grammar_>
  element_Scheme: HTMLElement
}

type _ColorSchemeMap__Kind_Scheme_ = {
  [Kind in _Kind_Scheme_]: string
}

// the colour scheme each kind of scheme is drawn in, so the page's own
// colours, and its palette's, take their light or dark shades by it
const COLORSCHEMEMAP__KIND_SCHEME: _ColorSchemeMap__Kind_Scheme_ = {
  LIGHT: "light",
  DARK: "dark",
  HIGH_CONTRAST_DARK: "dark",
  HIGH_CONTRAST_LIGHT: "light"
}

interface _Api___told__Frame_<Kind extends _Told_Frame_["kind"]> {
  frame_Page: _Frame_Page_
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
  frame_Page,
  told_Frame
}: _Api___told__Frame_<Kind>): void {
  const handle = HANDLERMAP__TOLD_FRAME[told_Frame.kind]
  handle({
    frame_Page,
    told_Frame
  })
}

type _HandlerMap__Told_Frame_ = {
  [Kind in _Told_Frame_["kind"]]: (api_Handler: _Api___told__Frame_<Kind>) => void
}

// each answer handed to those waiting on it, asked by its path or its scope
// name; the theme made into the languages; the scheme set on the page
const HANDLERMAP__TOLD_FRAME: _HandlerMap__Told_Frame_ = {
  LANGUAGE: ({
    frame_Page,
    told_Frame
  }) => {
    const resolves = frame_Page.resolves_Language.get(told_Frame.path) ?? []
    frame_Page.resolves_Language.delete(told_Frame.path)
    for (const resolve of resolves) resolve(told_Frame.language)
  },
  GRAMMAR: ({
    frame_Page,
    told_Frame
  }) => {
    const resolves = frame_Page.resolves_Grammar.get(told_Frame.scopeName) ?? []
    frame_Page.resolves_Grammar.delete(told_Frame.scopeName)
    for (const resolve of resolves) resolve(told_Frame.grammar)
  },
  THEME: ({
    frame_Page,
    told_Frame
  }) => frame_Page.themed(told_Frame.colorTheme),
  SCHEME: ({
    frame_Page,
    told_Frame
  }) => frame_Page.schemed(told_Frame.scheme)
}
