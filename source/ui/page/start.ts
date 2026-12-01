import "./Page.css"
import {
  COMPONENTMAP__VIEW_TEXTEDITOR,
  MODULE_MOUSE,
  MODULE_KEYBOARD,
  MODULE_WORDS_TEXT,
  PERSPECTIVE_CHANGES
} from "../editor/index.ts"
import { engineOf__Oniguruma } from "../languages/index.ts"
import { openedOf__Page } from "./Page.ts"
import { _Frame_Page_ } from "./Frame_Page.ts"
import { languagesOf__Plain } from "./Languages_Page.ts"
import {
  contrastedBy__System,
  QUERY_CONTRAST_MORE
} from "./Contrast_Page.ts"

declare global {
  interface Window {
    // once everything the page shows has settled: its editor drawn, still
    // and done animating, every message the program sent before now heard,
    // and the page's transitions done, for the browser tests to wait on in
    // place of a guess at how long it takes
    settled: () => Promise<void>
  }
}

const containerElement_Editor = document.createElement("div")
containerElement_Editor.className = "editor_page"
const containerElement_Board = document.createElement("div")
containerElement_Board.className = "board_page"
containerElement_Board.hidden = true
const containerElement_Status = document.createElement("p")
containerElement_Status.className = "status_page"
containerElement_Status.hidden = true
document.body.append(
  containerElement_Status,
  containerElement_Editor,
  containerElement_Board
)
const params = new URLSearchParams(location.search)
const isFramed = params.get("frame") === "answers"
if (!isFramed) {
  contrastedBy__System({
    element_Contrast: document.body,
    mediaQueryList: matchMedia(QUERY_CONTRAST_MORE)
  })
}
const url_Socket = new URL(
  "socket",
  location.href
)
url_Socket.protocol = location.protocol === "https:" ? "wss:" : "ws:"
url_Socket.search = new URLSearchParams([
  [
    "token",
    params.get("token") ?? ""
  ]
]).toString()
const page = await openedOf__Page({
  url_Socket,
  id_Editor: params.get("editor") ?? "page",
  path_Asked: params.get("path") ?? undefined,
  setup: {
    componentMap: COMPONENTMAP__VIEW_TEXTEDITOR,
    modules: [
      MODULE_MOUSE,
      MODULE_KEYBOARD
    ],
    module_Words: MODULE_WORDS_TEXT,
    perspectives: [
      PERSPECTIVE_CHANGES
    ]
  },
  languages: isFramed
    ? new _Frame_Page_({
      window_Frame: window.parent,
      engine: fetch(new URL(
        "onig.wasm",
        location.href
      ))
        .then((response) => response.arrayBuffer())
        .then((wasm) => engineOf__Oniguruma({
          wasm
        })),
      element_Scheme: document.body
    })
    : languagesOf__Plain(),
  containerElement_Editor,
  containerElement_Board,
  containerElement_Status,
  host_Page: params.get("host") === "vscode" ? "FRAMED" : "ALONE"
}).catch((error: unknown) => {
  containerElement_Status.textContent = `doctor's page couldn't open: ${error instanceof Error ? error.message : String(error)}`
  containerElement_Status.hidden = false
  return undefined
})
if (page !== undefined) window.settled = () => page.settled()
