export {
  STANDIN_VSCODE,
  type _Listener_StandIn_,
  type _Extension_StandIn_,
  configured,
  defaulted,
  themeChanged
}

// VS Code's own module as the tests stand it in, one for every test that
// loads the adapter, as they share a process: what the adapter reads of it,
// its theme's kinds, the window's theme and its changes, the settings, their
// defaults and their changes, and the extensions installed, each test
// setting what it needs and telling of the changes it makes

type _Listener_StandIn_ = (event: unknown) => void

interface _Extension_StandIn_ {
  extensionPath: string
  packageJSON: unknown
}

const settings = new Map<string, unknown>()
const defaults = new Map<string, unknown>()
const listeners_Theme = new Set<_Listener_StandIn_>()
const listeners_Configuration = new Set<_Listener_StandIn_>()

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
    onDidChangeConfiguration: listenedOf(listeners_Configuration)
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
