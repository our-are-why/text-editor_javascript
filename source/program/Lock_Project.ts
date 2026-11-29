import type {
  Socket,
  TCPSocketListener
} from "bun"
export {
  _Lock_Project_,
  type _State_Lock_,
  type __BASE_State_Lock_,
  type _OPENING_State_Lock_,
  type _OPEN_State_Lock_,
  isListening__Lock,
  type _Api___isListening__Lock_,
  readyOf__Lock,
  type _Api___readyOf__Lock_,
  type _Ready_Lock_,
  type __BASE_Ready_Lock_,
  type _OPEN_Ready_Lock_,
  type _GONE_Ready_Lock_,
  HOSTNAME_LOCK
}

class _Lock_Project_ {
  state: _State_Lock_
  sockets: Set<Socket>
  listener: TCPSocketListener

  constructor() {
    this.state = {
      kind: "OPENING"
    }
    this.sockets = new Set()
    this.listener = Bun.listen<undefined>({
      hostname: HOSTNAME_LOCK,
      port: 0,
      socket: {
        open: (socket) => this.connected(socket),
        data: () => {},
        close: (socket) => {
          this.sockets.delete(socket)
        },
        error: (socket) => {
          this.sockets.delete(socket)
        }
      }
    })
  }

  connected(
    socket: Socket
  ): void {
    if (this.state.kind === "OPEN") {
      socket.end(this.state.text_Endpoint)
      return
    }
    this.sockets.add(socket)
  }

  opened(
    text_Endpoint: string
  ): void {
    this.state = {
      kind: "OPEN",
      text_Endpoint
    }
    for (const socket of this.sockets) socket.end(text_Endpoint)
    this.sockets.clear()
  }

  closed(): void {
    this.listener.stop(true)
  }
}

type _State_Lock_ = _OPENING_State_Lock_ | _OPEN_State_Lock_

interface __BASE_State_Lock_<Kind extends string> {
  kind: Kind
}

interface _OPENING_State_Lock_ extends __BASE_State_Lock_<"OPENING"> {}

interface _OPEN_State_Lock_ extends __BASE_State_Lock_<"OPEN"> {
  text_Endpoint: string
}

interface _Api___isListening__Lock_ {
  port: number
}

async function isListening__Lock({
  port
}: _Api___isListening__Lock_): Promise<boolean> {
  return await Bun.connect({
    hostname: HOSTNAME_LOCK,
    port,
    socket: {
      open: (socket) => {
        socket.end()
      },
      data: () => {}
    }
  }).then(
    () => true,
    () => false
  )
}

interface _Api___readyOf__Lock_ {
  port: number
}

type _Ready_Lock_ = _OPEN_Ready_Lock_ | _GONE_Ready_Lock_

interface __BASE_Ready_Lock_<Kind extends string> {
  kind: Kind
}

interface _OPEN_Ready_Lock_ extends __BASE_Ready_Lock_<"OPEN"> {
  text_Endpoint: string
}

interface _GONE_Ready_Lock_ extends __BASE_Ready_Lock_<"GONE"> {}

async function readyOf__Lock({
  port
}: _Api___readyOf__Lock_): Promise<_Ready_Lock_> {
  const {
    promise,
    resolve
  } = Promise.withResolvers<_Ready_Lock_>()
  let text_Endpoint = ""
  await Bun.connect({
    hostname: HOSTNAME_LOCK,
    port,
    socket: {
      data: (_socket, data) => {
        text_Endpoint += data.toString()
      },
      close: () => resolve(text_Endpoint === ""
        ? {
          kind: "GONE"
        }
        : {
          kind: "OPEN",
          text_Endpoint
        }),
      error: () => resolve({
        kind: "GONE"
      })
    }
  }).catch(() => resolve({
    kind: "GONE"
  }))
  return await promise
}

const HOSTNAME_LOCK = "127.0.0.1"
