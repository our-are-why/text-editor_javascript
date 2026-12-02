import { join } from "node:path"

export {
  STANDIN_VSCODE,
  type _Listener_StandIn_,
  type _Extension_StandIn_,
  type _Uri_StandIn_,
  configured,
  defaulted,
  themeChanged,
  languaged,
  type _Kept_StandIn_,
  keptOf__StandIn,
  restored__StandIn
}

// VS Code's own module as the tests stand it in, one for every test that
// loads the adapter, as they share a process: what the adapter reads of it,
// its theme's kinds, the window's theme and its changes, the settings, their
// defaults and their changes, the extensions installed, a file's path in a
// folder and the language VS Code gives a file it opens, each test setting
// what it needs and telling of the changes it makes, and a test that changes
// much of it putting it back as it was after

type _Listener_StandIn_ = (event: unknown) => void

interface _Extension_StandIn_ {
  extensionPath: string
  packageJSON: unknown
}

interface _Uri_StandIn_ {
  fsPath: string
}

const settings = new Map<string, unknown>()
const defaults = new Map<string, unknown>()
const listeners_Theme = new Set<_Listener_StandIn_>()
const listeners_Configuration = new Set<_Listener_StandIn_>()
const languages = new Map<string, string>()

const listenedOf = (listeners: Set<_Listener_StandIn_>) => (listener: _Listener_StandIn_) => {
  listeners.add(listener)
  return {
    dispose: () => listeners.delete(listener)
  }
}

const STANDIN_VSCODE = {
  ColorThemeKind: {
    Light: 1,
    Dark: 2,
    HighContrast: 3,
    HighContrastLight: 4
  },
  window: {
    activeColorTheme: {
      kind: 2
    },
    onDidChangeActiveColorTheme: listenedOf(listeners_Theme)
  },
  workspace: {
    getConfiguration: (section: string) => ({
      get: (key: string) => settings.get(`${section}.${key}`) ?? defaults.get(`${section}.${key}`),
      inspect: (key: string) => ({
        key: `${section}.${key}`,
        defaultValue: defaults.get(`${section}.${key}`)
      })
    }),
    onDidChangeConfiguration: listenedOf(listeners_Configuration),
    openTextDocument: async (uri: _Uri_StandIn_) => ({
      languageId: languages.get(uri.fsPath) ?? "plaintext"
    })
  },
  Uri: {
    joinPath: (uri: _Uri_StandIn_, ...paths: Array<string>): _Uri_StandIn_ => ({
      fsPath: join(
        uri.fsPath,
        ...paths
      )
    })
  },
  extensions: {
    all: [] as Array<_Extension_StandIn_>
  }
}

// a setting set, and those listening told, as VS Code tells them, the
// change saying which settings it affects
function configured(
  key: string,
  value: unknown
): void {
  settings.set(
    key,
    value
  )
  for (const listener of listeners_Configuration) {
    listener({
      affectsConfiguration: (section: string) => key === section || key.startsWith(`${section}.`)
    })
  }
}

// a setting's default, as VS Code's own schema for it gives it, what it
// reads where nothing sets it
function defaulted(
  key: string,
  value: unknown
): void {
  defaults.set(
    key,
    value
  )
}

// the window's theme changed, and those listening told
function themeChanged(): void {
  for (const listener of listeners_Theme) listener({})
}

// the language VS Code gives a file it opens, by its path
function languaged(
  path: string,
  id_Language: string
): void {
  languages.set(
    path,
    id_Language
  )
}

// what a test may change of the stand-in, kept to put back: the settings,
// their defaults, the languages, the extensions and the window's theme
interface _Kept_StandIn_ {
  settings: Map<string, unknown>
  defaults: Map<string, unknown>
  languages: Map<string, string>
  extensions: Array<_Extension_StandIn_>
  kind_Theme: number
}

function keptOf__StandIn(): _Kept_StandIn_ {
  return {
    settings: new Map(settings),
    defaults: new Map(defaults),
    languages: new Map(languages),
    extensions: STANDIN_VSCODE.extensions.all,
    kind_Theme: STANDIN_VSCODE.window.activeColorTheme.kind
  }
}

// the stand-in put back as it was kept, telling no one
function restored__StandIn(
  kept: _Kept_StandIn_
): void {
  for (const [
    map,
    map_Kept
  ] of [
    [
      settings,
      kept.settings
    ],
    [
      defaults,
      kept.defaults
    ]
  ] as const) {
    map.clear()
    for (const [
      key,
      value
    ] of map_Kept) {
      map.set(
        key,
        value
      )
    }
  }
  languages.clear()
  for (const [
    path,
    id_Language
  ] of kept.languages) {
    languages.set(
      path,
      id_Language
    )
  }
  STANDIN_VSCODE.extensions.all = kept.extensions
  STANDIN_VSCODE.window.activeColorTheme.kind = kept.kind_Theme
}
