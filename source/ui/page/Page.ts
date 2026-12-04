import {
  _TextEditor_,
  type _Setup_TextEditor_,
  type _Target_Switch_,
  type _Applied_Edit_,
  type _Asked_Host_,
  type _Update_Host_,
  type _Perspective_TextEditor_
} from "../editor/index.ts"
import {
  _Board_,
  COMPONENTMAP__VIEW_BOARD
} from "../board/index.ts"
import {
  _Host_,
  type _Shown_Host_,
  PROPOSAL_YOURS,
  moduleOf__Reading_Host
} from "../host/index.ts"
import type {
  _Languages_Page_,
  _Language_Page_
} from "./Languages_Page.ts"
import type { _Asked_Frame_ } from "./Message_Frame.ts"
import type {
  _Message_Page_,
  _Message_Shell_,
  __BASE_Message_Shell_,
  _STATE_Message_Shell_
} from "../../core/shell/index.ts"

export {
  _Page_,
  type _Setup_Page_,
  type _Api__Page_,
  heard__Message_Shell,
  type _Api___heard__Message_Shell_,
  type _HandlerMap__Message_Shell_,
  HANDLERMAP__MESSAGE_SHELL,
  type _Host_Page_,
  type _Remembered_Editor_,
  rememberedOf__Editor,
  type _Api___rememberedOf__Editor_,
  openedOf__Page,
  type _Api___openedOf__Page_
}

class _Page_<State> {
  socket: WebSocket
  id_Editor: string
  setup: _Setup_Page_
  languages: _Languages_Page_<State>
  path_Language: string
  count_Language: number
  element_Style: HTMLStyleElement
  containerElement_Editor: HTMLElement
  containerElement_Board: HTMLElement
  host_Page: _Host_Page_
  host: _Host_
  editor: _TextEditor_<State>
  board: _Board_
  count_Heard: number
  count_Echo: number
  resolves_Echo: Map<string, () => void>

  constructor({
    socket,
    message_Shell,
    id_Editor,
    name_Document,
    target_Mode,
    setup,
    languages,
    language,
    containerElement_Editor,
    containerElement_Board,
    host_Page
  }: _Api__Page_<State>) {
    this.socket = socket
    this.id_Editor = id_Editor
    this.setup = setup
    this.languages = languages
    this.path_Language = name_Document
    this.count_Language = 0
    this.element_Style = document.createElement("style")
    document.head.append(this.element_Style)
    this.containerElement_Editor = containerElement_Editor
    this.containerElement_Board = containerElement_Board
    this.host_Page = host_Page
    this.count_Heard = 0
    this.count_Echo = 0
    this.resolves_Echo = new Map()
    this.host = new _Host_({
      name_Document,
      target_Mode,
      files: message_Shell.files,
      mailbox: message_Shell.mailbox,
      at: message_Shell.at,
      attributes: new Map(),
      state_Shell: message_Shell.state_Shell,
      idOf__Request_New: () => `r-${Array.from(
        crypto.getRandomValues(new Uint8Array(4)),
        (byte) => byte.toString(16).padStart(2, "0")
      ).join("")}`,
      observers: [
        {
          sent: (command_Shell) => this.sent({
            kind: "COMMAND",
            command_Shell
          }),
          opening: (path) => this.sent({
            kind: "OPEN",
            path
          }),
          gone: () => this.gone(),
          shown: (update_Host) => this.shown(update_Host),
          boarded: (update_Board) => this.board.update(update_Board)
        }
      ]
    })
    const shown_Host = this.host.showing()
    if (shown_Host === undefined) throw new Error(`${name_Document} isn't open in doctor`)
    this.editor = this.made({
      language,
      shown_Host
    })
    this.containerElement_Board.hidden = !shown_Host.update_Host.isShown_Board
    this.board = new _Board_({
      containerElement: this.containerElement_Board,
      componentMap: COMPONENTMAP__VIEW_BOARD,
      tasks: shown_Host.update_Board.tasks,
      paths_Shown: shown_Host.update_Board.paths_Shown,
      observers: [
        {
          asked: (asked_Board) => {
            if (asked_Board.kind === "NEW_TASK") this.editor.asked_NewTask()
            this.host.askedBoard(asked_Board)
            this.remembered()
          }
        }
      ]
    })
    this.languages.observers.push({
      changed: () => this.relanguaged()
    })
    this.socket.addEventListener(
      "message",
      (event) => this.heard(JSON.parse(String(event.data)))
    )
    this.socket.addEventListener(
      "close",
      () => this.closed()
    )
  }

  made({
    language,
    shown_Host
  }: _Api___made__Page_<State>): _TextEditor_<State> {
    this.element_Style.textContent = language.css
    const readingOf = (perspective: _Perspective_TextEditor_): _Perspective_TextEditor_ => ({
      ...perspective,
      module_Reading: moduleOf__Reading_Host({
        tasksOf: () => this.host.state_Shell.model_Tasks.tasks,
        module_Reading: perspective.module_Reading
      })
    })
    const [
      perspective_First,
      ...perspectives_Rest
    ] = this.setup.perspectives
    return new _TextEditor_({
      containerElement: this.containerElement_Editor,
      setup: {
        ...this.setup,
        module_Language: language.module_Language,
        perspectives: [
          readingOf(perspective_First),
          ...perspectives_Rest.map(readingOf)
        ]
      },
      model_TextEditor: shown_Host.update_Host.model_TextEditor,
      name_Document: shown_Host.update_Host.name_Document,
      proposals: shown_Host.update_Host.proposals,
      mode: shown_Host.update_Host.mode,
      tasks: shown_Host.update_Host.tasks,
      files: shown_Host.update_Host.files,
      rounds_Landed: shown_Host.update_Host.rounds_Landed,
      isListening_Agent: shown_Host.update_Host.isListening_Agent,
      notice: shown_Host.update_Host.notice,
      isShown_Board: shown_Host.update_Host.isShown_Board,
      state_Program: shown_Host.update_Host.state_Program,
      toasts: shown_Host.update_Host.toasts,
      source_Yours: PROPOSAL_YOURS.source,
      ranges_Frame: shown_Host.update_Host.ranges_Frame,
      reshapes_Frame: shown_Host.update_Host.reshapes_Frame,
      observers: [
        {
          applied: (applied_Edit) => this.applied(applied_Edit),
          asked: (asked_Host) => this.asked(asked_Host)
        }
      ]
    })
  }

  relanguaged(): void {
    this.count_Language += 1
    const count_Language = this.count_Language
    const path = this.host.name_Document
    this.path_Language = path
    this.languages.languageOf(path).then(
      (language) => {
        if (count_Language !== this.count_Language || language.module_Language === this.editor.setup.module_Language) return
        this.remade(language)
      },
      (error: unknown) => console.error(`doctor's page couldn't find ${path}'s language:`, error)
    )
  }

  remade(
    language: _Language_Page_<State>
  ): void {
    const shown_Host = this.host.showing()
    const containerElement_Made = this.containerElement_Editor.cloneNode(false)
    if (shown_Host === undefined || !(containerElement_Made instanceof HTMLElement)) return
    this.containerElement_Editor.replaceWith(containerElement_Made)
    this.containerElement_Editor = containerElement_Made
    this.editor = this.made({
      language,
      shown_Host
    })
  }

  heard(
    message_Shell: _Message_Shell_
  ): void {
    this.count_Heard += 1
    heard__Message_Shell({
      host: this.host,
      resolves_Echo: this.resolves_Echo,
      message_Shell
    })
  }

  echoed(): Promise<void> {
    if (this.socket.readyState !== WebSocket.OPEN) return Promise.resolve()
    this.count_Echo += 1
    const id = `${this.count_Echo}`
    const {
      promise,
      resolve
    } = Promise.withResolvers<void>()
    this.resolves_Echo.set(
      id,
      resolve
    )
    this.sent({
      kind: "ECHO",
      id
    })
    return promise
  }

  async settled(): Promise<void> {
    for (;;) {
      await this.editor.settled()
      const count_Heard = this.count_Heard
      await this.echoed()
      await this.editor.settled()
      const animations = document.getAnimations().filter((animation) => animation.playState === "running" && animation.effect?.getComputedTiming().endTime !== Infinity)
      if (animations.length > 0) {
        await Promise.all(animations.map((animation) => animation.finished.then(
          () => {},
          () => {}
        )))
        continue
      }
      if (this.count_Heard <= count_Heard + 1) return
    }
  }

  shown(
    update_Host: _Update_Host_
  ): void {
    this.editor.update(update_Host)
    this.containerElement_Board.hidden = !update_Host.isShown_Board
    this.remembered()
    if (update_Host.name_Document !== this.path_Language) this.relanguaged()
  }

  applied(
    applied_Edit: _Applied_Edit_
  ): void {
    this.host.edited(applied_Edit)
  }

  asked(
    asked_Host: _Asked_Host_
  ): void {
    if (asked_Host.kind === "OPEN_FILE" && asked_Host.where === "HOST" && this.host_Page === "FRAMED") {
      this.askedFrame({
        kind: "OPEN_FILE",
        path: asked_Host.path
      })
      return
    }
    this.host.asked(asked_Host)
    this.remembered()
  }

  gone(): void {
    if (this.host_Page === "FRAMED") {
      this.askedFrame({
        kind: "CLOSE"
      })
      return
    }
    this.host.left()
  }

  askedFrame(
    asked_Frame: _Asked_Frame_
  ): void {
    window.parent.postMessage(
      asked_Frame,
      "*"
    )
  }

  sent(
    message_Page: _Message_Page_
  ): void {
    if (this.socket.readyState !== WebSocket.OPEN) return
    this.socket.send(JSON.stringify(message_Page))
  }

  remembered(): void {
    const remembered_Editor: _Remembered_Editor_ = {
      path: this.host.path_Wanted,
      target_Mode: this.host.target_Mode
    }
    try {
      localStorage.setItem(
        `doctor:editor:${this.id_Editor}`,
        JSON.stringify(remembered_Editor)
      )
    } catch {
      return
    }
  }

  closed(): void {
    this.containerElement_Editor.inert = true
    this.containerElement_Board.inert = true
    this.host.stopped()
    for (const resolve of this.resolves_Echo.values()) resolve()
    this.resolves_Echo.clear()
  }
}

interface _Setup_Page_ extends Omit<_Setup_TextEditor_<unknown>, "module_Language"> {}

interface _Api__Page_<State> {
  socket: WebSocket
  message_Shell: _STATE_Message_Shell_
  id_Editor: string
  name_Document: string
  target_Mode: _Target_Switch_
  setup: _Setup_Page_
  languages: _Languages_Page_<State>
  language: _Language_Page_<State>
  containerElement_Editor: HTMLElement
  containerElement_Board: HTMLElement
  host_Page: _Host_Page_
}

interface _Api___made__Page_<State> {
  language: _Language_Page_<State>
  shown_Host: _Shown_Host_
}

interface _Api___heard__Message_Shell_<Kind extends _Message_Shell_["kind"]> {
  host: _Host_
  resolves_Echo: Map<string, () => void>
  message_Shell: Extract<
    _Message_Shell_,
    __BASE_Message_Shell_<Kind>
  >
}

function heard__Message_Shell<Kind extends _Message_Shell_["kind"]>({
  host,
  resolves_Echo,
  message_Shell
}: _Api___heard__Message_Shell_<Kind>): void {
  const heard = HANDLERMAP__MESSAGE_SHELL[message_Shell.kind]
  heard({
    host,
    resolves_Echo,
    message_Shell
  })
}

type _HandlerMap__Message_Shell_ = {
  [Kind in _Message_Shell_["kind"]]: (api_Handler: _Api___heard__Message_Shell_<Kind>) => void
}

const HANDLERMAP__MESSAGE_SHELL: _HandlerMap__Message_Shell_ = {
  STATE: ({
    host,
    message_Shell
  }) => host.heard({
    state_Shell: message_Shell.state_Shell,
    files: message_Shell.files,
    mailbox: message_Shell.mailbox,
    at: message_Shell.at,
    count_Edit: message_Shell.count_Edit
  }),
  ECHOED: ({
    resolves_Echo,
    message_Shell
  }) => {
    resolves_Echo.get(message_Shell.id)?.()
    resolves_Echo.delete(message_Shell.id)
  },
  RESULT: ({
    host,
    message_Shell
  }) => host.resulted(message_Shell.result_Shell),
  MAILBOX: ({
    host,
    message_Shell
  }) => host.mailboxed(message_Shell.mailbox)
}

type _Host_Page_ = "ALONE" | "FRAMED"

interface _Remembered_Editor_ {
  path: string
  target_Mode: _Target_Switch_
}

interface _Api___rememberedOf__Editor_ {
  id_Editor: string
}

function rememberedOf__Editor({
  id_Editor
}: _Api___rememberedOf__Editor_): _Remembered_Editor_ | undefined {
  try {
    const text = localStorage.getItem(`doctor:editor:${id_Editor}`)
    if (text === null) return undefined
    const remembered: _Remembered_Editor_ = JSON.parse(text)
    return remembered
  } catch {
    return undefined
  }
}

interface _Api___openedOf__Page_<State> {
  url_Socket: URL
  id_Editor: string
  path_Asked: string | undefined
  setup: _Setup_Page_
  languages: _Languages_Page_<State>
  containerElement_Editor: HTMLElement
  containerElement_Board: HTMLElement
  host_Page: _Host_Page_
}

async function openedOf__Page<State>({
  url_Socket,
  id_Editor,
  path_Asked,
  setup,
  languages,
  containerElement_Editor,
  containerElement_Board,
  host_Page
}: _Api___openedOf__Page_<State>): Promise<_Page_<State>> {
  const socket = new WebSocket(url_Socket)
  const messages: Array<_STATE_Message_Shell_> = []
  const wakers: Array<() => void> = []
  const listener = (event: MessageEvent) => {
    messages.push(JSON.parse(String(event.data)))
    for (const wake of wakers.splice(0)) wake()
  }
  socket.addEventListener(
    "message",
    listener
  )
  const closed = new Promise<never>((_resolve, reject) => socket.addEventListener(
    "close",
    () => reject(new Error("doctor's program closed the socket before it showed anything")),
    {
      once: true
    }
  ))
  closed.catch(() => {})
  const nextOf = async (): Promise<_STATE_Message_Shell_> => {
    for (;;) {
      const message = messages.shift()
      if (message !== undefined) return message
      await Promise.race([
        new Promise<void>((resolve) => wakers.push(resolve)),
        closed
      ])
    }
  }
  let message_Shell = await nextOf()
  const remembered = rememberedOf__Editor({
    id_Editor
  })
  const files = message_Shell.files
  const name_Document = [
    path_Asked,
    remembered?.path
  ].find((path) => path !== undefined && files.includes(path)) ?? message_Shell.path_First
  const isKept = (message: _STATE_Message_Shell_) => message.state_Shell.documents.some((document) => document.path === name_Document)
  if (!isKept(message_Shell)) {
    const message_Page: _Message_Page_ = {
      kind: "OPEN",
      path: name_Document
    }
    socket.send(JSON.stringify(message_Page))
    while (!isKept(message_Shell)) message_Shell = await nextOf()
  }
  const language = await Promise.race([
    languages.languageOf(name_Document),
    closed
  ])
  socket.removeEventListener(
    "message",
    listener
  )
  return new _Page_({
    socket,
    message_Shell: messages.at(-1) ?? message_Shell,
    id_Editor,
    name_Document,
    target_Mode: remembered?.target_Mode ?? {
      kind: "MANUAL"
    },
    setup,
    languages,
    language,
    containerElement_Editor,
    containerElement_Board,
    host_Page
  })
}
