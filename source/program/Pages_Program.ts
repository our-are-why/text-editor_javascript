import type {
  _Shell_,
  _State_Shell_,
  _Message_Page_,
  __BASE_Message_Page_,
  _Message_Shell_,
  _Mailbox_Shell_
} from "../core/shell/index.ts"

export {
  _Pages_Program_,
  type _Api__Pages_Program_,
  type _Socket_Page_,
  type _Data_Socket_,
  type _Said_Program_,
  type _Api___heard__Pages_Program_,
  type _Api___sent__Pages_Program_,
  type _Api___stopped__Pages_Program_
}

// the program's side of its pages' sockets, whatever carries them: each page
// told the core's state as it connects; what it sends heard, a command handled
// by the core, an edit counted, the page whose edit told nobody, having
// changed nothing, sent the state all the same, so it's told its edit was
// handled, a result sent back only where it isn't done; a file it opens read
// in by the program, an echo answered once every file being read in is; every
// state the core changes to told every page, with its count of edits handled;
// the mailbox, as it changes; and every socket closed as doctor stops; and a
// message it couldn't take, as the core threw on it, told to whoever made it,
// the program logging it, the tests' world failing on it. The program gives it
// Bun's sockets; the tests' world, its own

interface _Api__Pages_Program_ {
  shell: _Shell_
  said: () => _Said_Program_
  opened: (path: string) => Promise<void> | null
  failed: (error: unknown) => void
}

// what a state says besides the core's, the program's: the project's
// files, the mailbox, the file a page shows first, and the program's clock
interface _Said_Program_ {
  files: Array<string>
  mailbox: _Mailbox_Shell_
  path_First: string
  at: number
}

// a page's socket, as the program needs it
interface _Socket_Page_ {
  data: _Data_Socket_
  send: (text: string) => unknown
  close: (code: number, reason: string) => unknown
}

interface _Data_Socket_ {
  count_Edit: number
}

class _Pages_Program_ {
  shell: _Shell_
  said: () => _Said_Program_
  opened: (path: string) => Promise<void> | null
  failed: (error: unknown) => void
  sockets: Set<_Socket_Page_>
  openings: Set<Promise<void>>
  count_Told: number

  constructor({
    shell,
    said,
    opened,
    failed
  }: _Api__Pages_Program_) {
    this.shell = shell
    this.said = said
    this.opened = opened
    this.failed = failed
    this.sockets = new Set()
    this.openings = new Set()
    this.count_Told = 0
  }

  connected(
    socket: _Socket_Page_
  ): void {
    this.sockets.add(socket)
    this.sent({
      socket,
      state_Shell: this.shell.state()
    })
  }

  disconnected(
    socket: _Socket_Page_
  ): void {
    this.sockets.delete(socket)
  }

  heard({
    socket,
    data
  }: _Api___heard__Pages_Program_): void {
    if (!this.sockets.has(socket)) return
    try {
      const message_Page: _Message_Page_ = JSON.parse(data)
      handle__Message_Page({
        pages: this,
        socket,
        message_Page
      })
    } catch (error) {
      this.failed(error)
    }
  }

  told(
    state_Shell: _State_Shell_
  ): void {
    this.count_Told = this.count_Told + 1
    for (const socket of this.sockets) {
      this.sent({
        socket,
        state_Shell
      })
    }
  }

  sent({
    socket,
    state_Shell
  }: _Api___sent__Pages_Program_): void {
    const said = this.said()
    const message_Shell: _Message_Shell_ = {
      kind: "STATE",
      state_Shell,
      files: said.files,
      mailbox: said.mailbox,
      at: said.at,
      path_First: said.path_First,
      count_Edit: socket.data.count_Edit
    }
    socket.send(JSON.stringify(message_Shell))
  }

  mailboxed(
    mailbox: _Mailbox_Shell_
  ): void {
    const message_Shell: _Message_Shell_ = {
      kind: "MAILBOX",
      mailbox
    }
    for (const socket of this.sockets) socket.send(JSON.stringify(message_Shell))
  }

  stopped({
    code,
    reason
  }: _Api___stopped__Pages_Program_): void {
    for (const socket of this.sockets) {
      socket.close(
        code,
        reason
      )
    }
  }
}

interface _Api___heard__Pages_Program_ {
  socket: _Socket_Page_
  data: string
}

interface _Api___handle__Message_Page_<Kind extends _Message_Page_["kind"]> {
  pages: _Pages_Program_
  socket: _Socket_Page_
  message_Page: Extract<
    _Message_Page_,
    __BASE_Message_Page_<Kind>
  >
}

function handle__Message_Page<Kind extends _Message_Page_["kind"]>({
  pages,
  socket,
  message_Page
}: _Api___handle__Message_Page_<Kind>): void {
  const handle = HANDLERMAP__MESSAGE_PAGE[message_Page.kind]
  handle({
    pages,
    socket,
    message_Page
  })
}

type _HandlerMap__Message_Page_ = {
  [Kind in _Message_Page_["kind"]]: (api_Handler: _Api___handle__Message_Page_<Kind>) => void
}

const HANDLERMAP__MESSAGE_PAGE: _HandlerMap__Message_Page_ = {
  COMMAND: ({
    pages,
    socket,
    message_Page
  }) => {
    if (message_Page.command_Shell.kind === "EDIT") socket.data.count_Edit += 1
    const count_Told = pages.count_Told
    const result_Shell = pages.shell.handle(message_Page.command_Shell)
    if (message_Page.command_Shell.kind === "EDIT" && pages.count_Told === count_Told) {
      pages.sent({
        socket,
        state_Shell: pages.shell.state()
      })
    }
    if (result_Shell.kind === "DONE") return
    const message_Shell: _Message_Shell_ = {
      kind: "RESULT",
      result_Shell
    }
    socket.send(JSON.stringify(message_Shell))
  },
  OPEN: ({
    pages,
    message_Page
  }) => {
    const opening = pages.opened(message_Page.path)
    if (opening === null) return
    pages.openings.add(opening)
    opening.finally(() => pages.openings.delete(opening))
  },
  ECHO: ({
    pages,
    socket,
    message_Page
  }) => {
    Promise.all(pages.openings).then(() => {
      const message_Shell: _Message_Shell_ = {
        kind: "ECHOED",
        id: message_Page.id
      }
      socket.send(JSON.stringify(message_Shell))
    })
  }
}

interface _Api___sent__Pages_Program_ {
  socket: _Socket_Page_
  state_Shell: _State_Shell_
}

interface _Api___stopped__Pages_Program_ {
  code: number
  reason: string
}
