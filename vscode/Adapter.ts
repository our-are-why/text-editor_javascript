import * as vscode from "vscode"
import { spawn } from "node:child_process"
import {
  readFile,
  stat
} from "node:fs/promises"
import {
  join,
  relative,
  sep,
  delimiter
} from "node:path"
import type {
  _Asked_Frame_,
  __BASE_Asked_Frame_,
  _Told_Frame_
} from "../source/ui/page/index.ts"
import type { _ColorTheme_ } from "../source/ui/languages/index.ts"
import {
  extensionOf__Manifest,
  type _Extension_VsCode_,
  languageOf__Id,
  grammarOf__Scope,
  settingsIdOf__Name,
  themeOf__Name,
  customizedOf__Theme
} from "./Languages_VsCode.ts"
import {
  type _VariableMap__Scheme_,
  SCHEMEMAP__KIND_WEBVIEW,
  type _SchemeMap__Kind_Webview_
} from "./Palette_VsCode.ts"

export {
  _Adapter_,
  type _Api__Adapter_,
  type _Api___resolved__Adapter_,
  type _Asked_Extension_,
  askedOf__Frame,
  type _Api___askedOf__Frame_,
  type _HandlerMap__Asked_Frame_,
  HANDLERMAP__ASKED_FRAME,
  told__Frame,
  type _Api___told__Frame_,
  extensionsOf__VsCode,
  textOf__Extension,
  themeOf__VsCode,
  listenedFor__Theme,
  type _Api___listenedFor__Theme_,
  KEYMAP__KIND_THEME,
  type _Endpoint_Doctor_,
  type _Associations_Editor_,
  pathOf__File,
  type _Api___pathOf__File_,
  liveOf__Endpoint,
  type _Api___liveOf__Endpoint_,
  startedOf__Doctor,
  type _Api___startedOf__Doctor_,
  type _Answer_Open_,
  type __BASE_Answer_Open_,
  type _REFUSED_Answer_Open_,
  type _HELD_Answer_Open_,
  type _OPEN_Answer_Open_,
  htmlOf__Panel,
  type _Api___htmlOf__Panel_,
  HTML_WAITING,
  isDoctor__Folder,
  type _Api___isDoctor__Folder_,
  TYPE_EDITOR
}

class _Adapter_ {
  path_Program: string
  dir$_Path: Array<string>
  variableMap_Scheme: _VariableMap__Scheme_
  files_Folder: Map<string, Array<string>>

  constructor({
    path_Program,
    dir$_Path,
    variableMap_Scheme
  }: _Api__Adapter_) {
    this.path_Program = path_Program
    this.dir$_Path = dir$_Path
    this.variableMap_Scheme = variableMap_Scheme
    this.files_Folder = new Map()
  }

  async resolved({
    uri_File,
    panel
  }: _Api___resolved__Adapter_): Promise<void> {
    panel.webview.html = HTML_WAITING
    const folder = vscode.workspace.getWorkspaceFolder(uri_File)
    if (folder === undefined || !vscode.workspace.isTrusted) {
      await this.reopened({
        uri_File,
        panel
      })
      if (!vscode.workspace.isTrusted) vscode.window.showInformationMessage("doctor opens files once you trust this folder: it reads and writes them, and agents work in it.")
      return
    }
    const endpoint = await this.opened(folder)
    const path = pathOf__File({
      folder,
      uri_File
    })
    if (!(this.files_Folder.get(folder.uri.fsPath) ?? []).includes(path)) {
      await this.reopened({
        uri_File,
        panel
      })
      return
    }
    const uri_Page = await vscode.env.asExternalUri(vscode.Uri.parse(endpoint.address))
    const params = new URLSearchParams([
      [
        "token",
        endpoint.token_Page
      ],
      [
        "editor",
        `file:${path}`
      ],
      [
        "path",
        path
      ],
      [
        "frame",
        "answers"
      ]
    ])
    panel.webview.options = {
      enableScripts: true
    }
    panel.webview.html = htmlOf__Panel({
      url_Page: `${uri_Page.toString(true)}?${params}`,
      variableMap_Scheme: this.variableMap_Scheme,
      schemeMap_Kind: SCHEMEMAP__KIND_WEBVIEW
    })
    panel.webview.onDidReceiveMessage((asked_Frame: _Asked_Extension_) => askedOf__Frame({
      panel,
      folder,
      asked_Frame
    }).catch((error: unknown) => console.error(`doctor couldn't answer its page's ${asked_Frame.kind}:`, error)))
    listenedFor__Theme({
      panel,
      folder
    })
  }

  async reopened({
    uri_File,
    panel
  }: _Api___resolved__Adapter_): Promise<void> {
    await vscode.commands.executeCommand(
      "vscode.openWith",
      uri_File,
      "default"
    )
    panel.dispose()
  }

  async opened(
    folder: vscode.WorkspaceFolder
  ): Promise<_Endpoint_Doctor_> {
    const endpoint = await liveOf__Endpoint({
      dir_Project: folder.uri.fsPath
    }) ?? await startedOf__Doctor({
      dir_Project: folder.uri.fsPath,
      path_Program: this.path_Program,
      dir$_Path: this.dir$_Path
    })
    const text_Files = await fetch(
      `${endpoint.address}page/files`,
      {
        headers: {
          authorization: `Bearer ${endpoint.token_Page}`
        }
      }
    ).then((response) => response.text())
    const files: Array<string> = JSON.parse(text_Files)
    this.files_Folder.set(
      folder.uri.fsPath,
      files
    )
    await this.associated()
    return endpoint
  }

  async associated(): Promise<void> {
    const workbench = vscode.workspace.getConfiguration("workbench")
    const associations = workbench.inspect<_Associations_Editor_>("editorAssociations")?.workspaceValue ?? {}
    if (associations["*"] === undefined) {
      await workbench.update(
        "editorAssociations",
        {
          ...associations,
          "*": TYPE_EDITOR
        },
        vscode.ConfigurationTarget.Workspace
      )
    }
    const breadcrumbs = vscode.workspace.getConfiguration("breadcrumbs")
    if (breadcrumbs.inspect<boolean>("enabled")?.workspaceValue === undefined) {
      await breadcrumbs.update(
        "enabled",
        false,
        vscode.ConfigurationTarget.Workspace
      )
    }
  }

  async stopped(
    folder: vscode.WorkspaceFolder
  ): Promise<void> {
    const endpoint = await liveOf__Endpoint({
      dir_Project: folder.uri.fsPath
    })
    if (endpoint === undefined) {
      vscode.window.showInformationMessage(`doctor isn't open on ${folder.name}.`)
      return
    }
    process.kill(
      endpoint.pid,
      "SIGINT"
    )
  }
}

interface _Api__Adapter_ {
  path_Program: string
  dir$_Path: Array<string>
  variableMap_Scheme: _VariableMap__Scheme_
}

interface _Api___resolved__Adapter_ {
  uri_File: vscode.Uri
  panel: vscode.WebviewPanel
}

type _Asked_Extension_ = Exclude<
  _Asked_Frame_,
  __BASE_Asked_Frame_<"SCHEME">
>

interface _Api___askedOf__Frame_<Kind extends _Asked_Extension_["kind"]> {
  panel: vscode.WebviewPanel
  folder: vscode.WorkspaceFolder
  asked_Frame: Extract<
    _Asked_Extension_,
    __BASE_Asked_Frame_<Kind>
  >
}

async function askedOf__Frame<Kind extends _Asked_Extension_["kind"]>({
  panel,
  folder,
  asked_Frame
}: _Api___askedOf__Frame_<Kind>): Promise<void> {
  const handle = HANDLERMAP__ASKED_FRAME[asked_Frame.kind]
  await handle({
    panel,
    folder,
    asked_Frame
  })
}

type _HandlerMap__Asked_Frame_ = {
  [Kind in _Asked_Extension_["kind"]]: (api_Handler: _Api___askedOf__Frame_<Kind>) => Promise<void>
}

const HANDLERMAP__ASKED_FRAME: _HandlerMap__Asked_Frame_ = {
  OPEN_FILE: async ({
    folder,
    asked_Frame
  }) => {
    await vscode.commands.executeCommand(
      "vscode.openWith",
      vscode.Uri.joinPath(
        folder.uri,
        asked_Frame.path
      ),
      TYPE_EDITOR
    )
  },
  CLOSE: async ({
    panel
  }) => panel.dispose(),
  LANGUAGE: async ({
    panel,
    folder,
    asked_Frame
  }) => {
    const document = await vscode.workspace.openTextDocument(vscode.Uri.joinPath(
      folder.uri,
      asked_Frame.path
    ))
    await told__Frame({
      panel,
      told_Frame: {
        kind: "LANGUAGE",
        path: asked_Frame.path,
        language: languageOf__Id({
          extensions: extensionsOf__VsCode(),
          id_Language: document.languageId
        })
      }
    })
  },
  GRAMMAR: async ({
    panel,
    asked_Frame
  }) => told__Frame({
    panel,
    told_Frame: {
      kind: "GRAMMAR",
      scopeName: asked_Frame.scopeName,
      grammar: await grammarOf__Scope({
        extensions: extensionsOf__VsCode(),
        scopeName: asked_Frame.scopeName,
        textOf: textOf__Extension
      })
    }
  }),
  THEME: async ({
    panel
  }) => told__Frame({
    panel,
    told_Frame: {
      kind: "THEME",
      colorTheme: await themeOf__VsCode()
    }
  })
}

interface _Api___told__Frame_ {
  panel: vscode.WebviewPanel
  told_Frame: _Told_Frame_
}

async function told__Frame({
  panel,
  told_Frame
}: _Api___told__Frame_): Promise<void> {
  await panel.webview.postMessage(told_Frame)
}

function extensionsOf__VsCode(): Array<_Extension_VsCode_> {
  return vscode.extensions.all.map((extension) => extensionOf__Manifest({
    path: extension.extensionPath,
    manifest: extension.packageJSON
  }))
}

async function textOf__Extension(
  path: string
): Promise<string> {
  return await readFile(
    path,
    "utf8"
  )
}

async function themeOf__VsCode(): Promise<_ColorTheme_> {
  const settings_Workbench = vscode.workspace.getConfiguration("workbench")
  const isDetected = vscode.workspace.getConfiguration("window").get<boolean>("autoDetectColorScheme") === true
  const key_Kind = KEYMAP__KIND_THEME[vscode.window.activeColorTheme.kind]
  const key_Theme = isDetected ? key_Kind : "colorTheme"
  const extensions = extensionsOf__VsCode()
  const id_Theme = settingsIdOf__Name({
    extensions,
    name: settings_Workbench.get<string>(key_Theme) ?? "",
    id_Fallback: settings_Workbench.inspect<string>(key_Kind)?.defaultValue ?? ""
  })
  return customizedOf__Theme({
    colorTheme: await themeOf__Name({
      extensions,
      name: id_Theme,
      textOf: textOf__Extension
    }),
    customizations: vscode.workspace.getConfiguration("editor").get<unknown>("tokenColorCustomizations"),
    id_Theme
  })
}

interface _Api___listenedFor__Theme_ {
  panel: vscode.WebviewPanel
  folder: vscode.WorkspaceFolder
}

function listenedFor__Theme({
  panel,
  folder
}: _Api___listenedFor__Theme_): void {
  const told = () => HANDLERMAP__ASKED_FRAME.THEME({
    panel,
    folder,
    asked_Frame: {
      kind: "THEME"
    }
  }).catch((error: unknown) => console.error("doctor couldn't tell its page the theme:", error))
  const listeners = [
    vscode.window.onDidChangeActiveColorTheme(() => told()),
    vscode.workspace.onDidChangeConfiguration((event) => {
      if (event.affectsConfiguration("editor.tokenColorCustomizations")) told()
    })
  ]
  panel.onDidDispose(() => {
    for (const listener of listeners) listener.dispose()
  })
}

// the setting naming the theme VS Code prefers for each kind of theme,
// where it follows the system's light or dark; its default, VS Code's own
// theme of that kind, what VS Code falls back to, drawing a theme of that
// kind, where the theme its setting names isn't installed
const KEYMAP__KIND_THEME: { [kind in vscode.ColorThemeKind]: string } = {
  [vscode.ColorThemeKind.Light]: "preferredLightColorTheme",
  [vscode.ColorThemeKind.Dark]: "preferredDarkColorTheme",
  [vscode.ColorThemeKind.HighContrast]: "preferredHighContrastColorTheme",
  [vscode.ColorThemeKind.HighContrastLight]: "preferredHighContrastLightColorTheme"
}

interface _Endpoint_Doctor_ {
  address: string
  token_Page: string
  pid: number
}

interface _Associations_Editor_ {
  [pattern: string]: string
}

interface _Api___pathOf__File_ {
  folder: vscode.WorkspaceFolder
  uri_File: vscode.Uri
}

function pathOf__File({
  folder,
  uri_File
}: _Api___pathOf__File_): string {
  return relative(folder.uri.fsPath, uri_File.fsPath).split(sep).join("/")
}

interface _Api___liveOf__Endpoint_ {
  dir_Project: string
}

async function liveOf__Endpoint({
  dir_Project
}: _Api___liveOf__Endpoint_): Promise<_Endpoint_Doctor_ | undefined> {
  const text = await readFile(
    join(dir_Project, ".doctor", "endpoint.json"),
    "utf8"
  ).catch(() => undefined)
  if (text === undefined) return undefined
  const endpoint: _Endpoint_Doctor_ = JSON.parse(text)
  const isAnswering = await fetch(endpoint.address).then((response) => response.ok, () => false)
  return isAnswering ? endpoint : undefined
}

interface _Api___startedOf__Doctor_ {
  dir_Project: string
  path_Program: string
  dir$_Path: Array<string>
}

// doctor's program started on a project, its path the terminals' own, the
// folders put first on theirs put first on its, so what it tells agents
// names its command as they'd run it there
async function startedOf__Doctor({
  dir_Project,
  path_Program,
  dir$_Path
}: _Api___startedOf__Doctor_): Promise<_Endpoint_Doctor_> {
  const subprocess = spawn(
    "bun",
    [
      path_Program,
      "open",
      dir_Project,
      "--json"
    ],
    {
      cwd: dir_Project,
      env: {
        ...process.env,
        PATH: [
          ...dir$_Path,
          process.env["PATH"] ?? ""
        ].join(delimiter)
      },
      detached: true,
      stdio: [
        "ignore",
        "pipe",
        "pipe"
      ]
    }
  )
  subprocess.unref()
  try {
    const answer_Open = await new Promise<_Answer_Open_>((resolve, reject) => {
      let text_Out = ""
      let text_Error = ""
      subprocess.stdout.on(
        "data",
        (chunk: Buffer) => {
          text_Out += chunk.toString()
          const at_End = text_Out.indexOf("\n")
          if (at_End === -1) return
          try {
            resolve(JSON.parse(text_Out.slice(0, at_End)))
          } catch {
            reject(new Error(`doctor said what VS Code can't read as it opened on ${dir_Project}: ${text_Out.slice(0, at_End)}`))
          }
        }
      )
      subprocess.stderr.on(
        "data",
        (chunk: Buffer) => {
          text_Error += chunk.toString()
        }
      )
      subprocess.on(
        "error",
        reject
      )
      subprocess.on(
        "close",
        (code) => {
          const line_Last = text_Error.trim().split("\n").at(-1) ?? ""
          reject(new Error(`doctor stopped as it opened on ${dir_Project}, exiting with ${code}${line_Last === "" ? "" : `: ${line_Last}`}`))
        }
      )
    })
    if (answer_Open.kind === "REFUSED") throw new Error(`doctor won't open on ${dir_Project}: ${answer_Open.why}`)
    return answer_Open.endpoint
  } finally {
    subprocess.stdout.destroy()
    subprocess.stderr.destroy()
  }
}

type _Answer_Open_ = _REFUSED_Answer_Open_ | _HELD_Answer_Open_ | _OPEN_Answer_Open_

interface __BASE_Answer_Open_<Kind extends string> {
  kind: Kind
}

interface _REFUSED_Answer_Open_ extends __BASE_Answer_Open_<"REFUSED"> {
  why: string
}

interface _HELD_Answer_Open_ extends __BASE_Answer_Open_<"HELD"> {
  endpoint: _Endpoint_Doctor_
}

interface _OPEN_Answer_Open_ extends __BASE_Answer_Open_<"OPEN"> {
  endpoint: _Endpoint_Doctor_
}

interface _Api___htmlOf__Panel_ {
  url_Page: string
  variableMap_Scheme: _VariableMap__Scheme_
  schemeMap_Kind: _SchemeMap__Kind_Webview_
}

function htmlOf__Panel({
  url_Page,
  variableMap_Scheme,
  schemeMap_Kind
}: _Api___htmlOf__Panel_): string {
  const nonce = Array.from(
    crypto.getRandomValues(new Uint8Array(16)),
    (byte) => byte.toString(16).padStart(2, "0")
  ).join("")
  return [
    "<!doctype html>",
    `<html lang="en">`,
    "  <head>",
    `    <meta charset="utf-8" />`,
    `    <meta http-equiv="Content-Security-Policy" content="default-src 'none'; frame-src ${new URL(url_Page).origin}; style-src 'unsafe-inline'; script-src 'nonce-${nonce}';" />`,
    "    <style>html, body { margin: 0; padding: 0; height: 100%; overflow: hidden; background: var(--vscode-editor-background); } iframe { display: block; width: 100%; height: 100%; border: 0; }</style>",
    "  </head>",
    "  <body>",
    `    <iframe src="${url_Page}" allow="clipboard-read; clipboard-write"></iframe>`,
    `    <script nonce="${nonce}">`,
    "      const api_VsCode = acquireVsCodeApi()",
    "      const iframe = document.querySelector(\"iframe\")",
    `      const origin_Page = ${JSON.stringify(new URL(url_Page).origin)}`,
    `      const variableMap_Scheme = ${JSON.stringify(variableMap_Scheme)}`,
    `      const schemeMap_Kind = ${JSON.stringify(schemeMap_Kind)}`,
    "      let isSchemed = false",
    "      const schemed = () => {",
    "        const style = getComputedStyle(document.documentElement)",
    "        const variables = Object.fromEntries(Object.entries(variableMap_Scheme).flatMap(([name, name_VsCode]) => {",
    "          const value = style.getPropertyValue(name_VsCode).trim()",
    "          return value === \"\" ? [] : [[name, value]]",
    "        }))",
    "        iframe.contentWindow.postMessage({ kind: \"SCHEME\", scheme: { ...(schemeMap_Kind[document.body.dataset.vscodeThemeKind] ?? schemeMap_Kind[\"vscode-light\"]), variables } }, origin_Page)",
    "      }",
    "      window.addEventListener(\"message\", (event) => {",
    "        if (event.source !== iframe.contentWindow) {",
    "          iframe.contentWindow.postMessage(event.data, origin_Page)",
    "          return",
    "        }",
    "        if (event.data?.kind !== \"SCHEME\") {",
    "          api_VsCode.postMessage(event.data)",
    "          return",
    "        }",
    "        isSchemed = true",
    "        schemed()",
    "      })",
    "      const observer_Scheme = new MutationObserver(() => {",
    "        if (isSchemed) schemed()",
    "      })",
    "      observer_Scheme.observe(document.documentElement, { attributes: true, attributeFilter: [\"style\"] })",
    "      observer_Scheme.observe(document.body, { attributes: true, attributeFilter: [\"class\", \"data-vscode-theme-kind\"] })",
    "    </script>",
    "  </body>",
    "</html>"
  ].join("\n")
}

const HTML_WAITING = [
  "<!doctype html>",
  `<html lang="en">`,
  "  <head>",
  `    <meta charset="utf-8" />`,
  `    <meta http-equiv="Content-Security-Policy" content="default-src 'none'; style-src 'unsafe-inline';" />`,
  "    <style>html, body { margin: 0; height: 100%; background: var(--vscode-editor-background); }</style>",
  "  </head>",
  "  <body></body>",
  "</html>"
].join("\n")

interface _Api___isDoctor__Folder_ {
  folder: vscode.WorkspaceFolder
}

async function isDoctor__Folder({
  folder
}: _Api___isDoctor__Folder_): Promise<boolean> {
  return stat(join(folder.uri.fsPath, ".doctor")).then(() => true, () => false)
}

const TYPE_EDITOR = "doctor.file"
