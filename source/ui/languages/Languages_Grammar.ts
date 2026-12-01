import {
  Registry,
  type StateStack,
  type IOnigLib,
  type IRawGrammar,
  type IRawTheme,
  INITIAL,
  type IGrammar,
  parseRawGrammar
} from "vscode-textmate"
import type {
  _Module_Language_,
  _Syntax_Line_,
  _Stretch_Line_,
  _Attributes_Element_
} from "../editor/index.ts"

export {
  _Languages_Grammar_,
  type _State_Grammar_,
  type _Api__Languages_Grammar_,
  type _Engine_Grammar_,
  type _Grammar_,
  type _Theme_Grammar_,
  moduleOf__Grammar,
  type _Api___moduleOf__Grammar_,
  MODULE_PLAINTEXT_GRAMMAR,
  syntaxOf__Line,
  type _Api___syntaxOf__Line_,
  type _Seen_State_,
  LENGTH_MOST__LINE,
  MS_MOST__LINE,
  COUNT_MOST__SEEN,
  COUNT_MOST__AFTERS,
  stretchesOf__Tokens,
  type _Api___stretchesOf__Tokens_,
  attributesOf__Token,
  ID_INK_DEFAULT,
  WORDMAP__FONT,
  type _WordMap_Font_,
  grammarOf__Text,
  type _Api___grammarOf__Text_
}

// the languages a host's editors can be given, each made from a TextMate
// grammar, as VS Code's are: one registry of grammars, reached by their
// scope names, and one theme, so every module made from it colours its
// stretches from the same inks, one stylesheet for them all. It knows no
// language and no colours of its own: the regular expression engine, the
// grammars and the theme are its host's to give
class _Languages_Grammar_ {
  registry: Registry
  inks: Array<string>
  modules: Map<string, Promise<_Module_Language_<_State_Grammar_>>>

  constructor({
    engine,
    grammarOf,
    theme
  }: _Api__Languages_Grammar_) {
    this.registry = new Registry({
      onigLib: engine,
      loadGrammar: grammarOf,
      theme
    })
    this.inks = this.registry.getColorMap()
    this.modules = new Map()
  }

  // the language module for a grammar, by its scope name, source.ts,
  // text.html.markdown, made once, every editor given it sharing what it's
  // worked out; failing if there's no grammar by that name
  moduleOf(
    scopeName: string
  ): Promise<_Module_Language_<_State_Grammar_>> {
    const module_Made = this.modules.get(scopeName)
    if (module_Made !== undefined) return module_Made
    const module = moduleOf__Grammar({
      registry: this.registry,
      scopeName
    })
    this.modules.set(
      scopeName,
      module
    )
    return module
  }
}

// where a line's left its grammar's rules: never changed once made, so the
// same object for a line worked out the same way
type _State_Grammar_ = StateStack

// the engine the grammars' regular expressions run in, Oniguruma's, as
// they're written for it; the grammars, each found by its scope name, as one
// embeds another, undefined where the host has none by that name; and the
// theme, its rules matching scopes to inks
interface _Api__Languages_Grammar_ {
  engine: Promise<_Engine_Grammar_>
  grammarOf: (scopeName: string) => Promise<_Grammar_ | undefined>
  theme: _Theme_Grammar_
}

type _Engine_Grammar_ = IOnigLib

type _Grammar_ = IRawGrammar

type _Theme_Grammar_ = IRawTheme

interface _Api___moduleOf__Grammar_ {
  registry: Registry
  scopeName: string
}

async function moduleOf__Grammar({
  registry,
  scopeName
}: _Api___moduleOf__Grammar_): Promise<_Module_Language_<_State_Grammar_>> {
  const grammar = await registry.loadGrammar(scopeName)
  if (grammar === null) throw new Error(`there's no grammar for ${scopeName}`)
  const seens = new WeakMap<_State_Grammar_, _Seen_State_>()
  return {
    state_Start: INITIAL,
    syntaxOf__Line: ({
      text,
      state_Before
    }) => syntaxOf__Line({
      grammar,
      seens,
      text,
      state_Before
    })
  }
}

// plain text in a grammar's state, for a host whose other files have
// grammars, so its editors' modules are all of one kind: nothing marked,
// the state a line's given passed on
const MODULE_PLAINTEXT_GRAMMAR: _Module_Language_<_State_Grammar_> = {
  state_Start: INITIAL,
  syntaxOf__Line: ({
    state_Before
  }) => ({
    stretches: [],
    state_After: state_Before
  })
}

interface _Api___syntaxOf__Line_ {
  grammar: IGrammar
  seens: WeakMap<_State_Grammar_, _Seen_State_>
  text: string
  state_Before: _State_Grammar_
}

// what each state's lines were worked out as, by their text, the editor
// working out every line again each time it draws; and the states its lines
// left, so a line worked out again after an edit, leaving a state the same as
// one already left, leaves that one, and the lines after it are found as they
// were, not worked out again
interface _Seen_State_ {
  syntaxes: Map<string, _Syntax_Line_<_State_Grammar_>>
  afters: Array<_State_Grammar_>
}

// a line's stretches and the state it leaves, as seen before or worked out
// now: a line longer than VS Code works out, left as it is, its state passed
// on; one taking longer, what was worked out of it kept, its state passed on,
// as VS Code does
function syntaxOf__Line({
  grammar,
  seens,
  text,
  state_Before
}: _Api___syntaxOf__Line_): _Syntax_Line_<_State_Grammar_> {
  const seen = seens.get(state_Before) ?? {
    syntaxes: new Map(),
    afters: []
  }
  seens.set(
    state_Before,
    seen
  )
  const syntax_Seen = seen.syntaxes.get(text)
  if (syntax_Seen !== undefined) return syntax_Seen
  const result = text.length > LENGTH_MOST__LINE
    ? undefined
    : grammar.tokenizeLine2(
      text,
      state_Before,
      MS_MOST__LINE
    )
  const state_Worked = result === undefined || result.stoppedEarly ? state_Before : result.ruleStack
  const state_After = [
    state_Before,
    ...seen.afters
  ].find((state) => state === state_Worked || state.equals(state_Worked)) ?? state_Worked
  const syntax_Line = {
    stretches: result === undefined
      ? []
      : stretchesOf__Tokens({
        tokens: result.tokens,
        text
      }),
    state_After
  }
  if (seen.syntaxes.size >= COUNT_MOST__SEEN) seen.syntaxes.delete(seen.syntaxes.keys().next().value ?? "")
  seen.syntaxes.set(
    text,
    syntax_Line
  )
  if (state_After === state_Worked && state_After !== state_Before) {
    seen.afters = [
      state_After,
      ...seen.afters
    ].slice(
      0,
      COUNT_MOST__AFTERS
    )
  }
  return syntax_Line
}

// VS Code's own limits: lines past twenty thousand characters aren't worked
// out, nor more of a line than half a second gives
const LENGTH_MOST__LINE = 20_000

const MS_MOST__LINE = 500

// the most lines kept for each state, the first seen let go first; and the
// most states kept as those its lines left
const COUNT_MOST__SEEN = 50_000

const COUNT_MOST__AFTERS = 64

interface _Api___stretchesOf__Tokens_ {
  tokens: Uint32Array
  text: string
}

// a line's stretches from its tokens, each token's start and what it holds,
// its ink and its font, packed in a number, as vscode-textmate gives them:
// those in the theme's default ink, and plain, none; tokens alike and
// side by side, one stretch
function stretchesOf__Tokens({
  tokens,
  text
}: _Api___stretchesOf__Tokens_): Array<_Stretch_Line_> {
  const stretches: Array<_Stretch_Line_> = []
  for (let index = 0; index < tokens.length; index = index + 2) {
    const from = tokens[index] ?? 0
    const to = tokens[index + 2] ?? text.length
    const attributes = attributesOf__Token(tokens[index + 1] ?? 0)
    if (Object.keys(attributes).length === 0 || from >= to) continue
    const stretch_Last = stretches.at(-1)
    if (stretch_Last !== undefined && stretch_Last.to === from && JSON.stringify(stretch_Last.attributes) === JSON.stringify(attributes)) {
      stretches[stretches.length - 1] = {
        ...stretch_Last,
        to
      }
      continue
    }
    stretches.push({
      from,
      to,
      attributes
    })
  }
  return stretches
}

// a token's ink, by its index among the theme's, and its font's words, as
// vscode-textmate packs them: the ink in bits 15 to 23, the font in 11 to 14
function attributesOf__Token(
  metadata: number
): _Attributes_Element_ {
  const ink = (metadata & 0xFF8000) >>> 15
  const font = (metadata & 0x7800) >>> 11
  const words = Object.entries(WORDMAP__FONT).flatMap(([
    word,
    bit
  ]) => (font & bit) === 0 ? [] : [word])
  return {
    ...ink > ID_INK_DEFAULT
      ? {
        "data-ink": String(ink)
      }
      : {},
    ...words.length === 0
      ? {}
      : {
        "data-font": words.join(" ")
      }
  }
}

// the theme's default ink's index, the text's own: the first ink it has,
// after none
const ID_INK_DEFAULT = 1

const WORDMAP__FONT: _WordMap_Font_ = {
  italic: 1,
  bold: 2,
  underline: 4,
  strikethrough: 8
}

interface _WordMap_Font_ {
  [word: string]: number
}

interface _Api___grammarOf__Text_ {
  text: string
  path: string
}

// a grammar from its file's text, JSON or the plist TextMate first wrote
// them in, told by its path's extension, as vscode-textmate reads them
function grammarOf__Text({
  text,
  path
}: _Api___grammarOf__Text_): _Grammar_ {
  return parseRawGrammar(
    text,
    path
  )
}
