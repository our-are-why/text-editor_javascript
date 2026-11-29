import type {
  _Command_Shell_,
  _State_Shell_
} from "./Shell.ts"

export {
  type _Message_Page_,
  type __BASE_Message_Page_,
  type _COMMAND_Message_Page_,
  type _OPEN_Message_Page_,
  type _ECHO_Message_Page_,
  type _Message_Shell_,
  type __BASE_Message_Shell_,
  type _STATE_Message_Shell_,
  type _ECHOED_Message_Shell_
}

type _Message_Page_ = _COMMAND_Message_Page_ | _OPEN_Message_Page_ | _ECHO_Message_Page_

interface __BASE_Message_Page_<Kind extends string> {
  kind: Kind
}

interface _COMMAND_Message_Page_ extends __BASE_Message_Page_<"COMMAND"> {
  command_Shell: _Command_Shell_
}

interface _OPEN_Message_Page_ extends __BASE_Message_Page_<"OPEN"> {
  path: string
}

// asked for the program to say it's caught up: answered, as ECHOED, once
// everything it's sent before is sent, and any file asked for before is
// open, so, the socket keeping its order, once its answer's heard every
// message before it has been
interface _ECHO_Message_Page_ extends __BASE_Message_Page_<"ECHO"> {
  id: string
}

type _Message_Shell_ = _STATE_Message_Shell_ | _ECHOED_Message_Shell_

interface __BASE_Message_Shell_<Kind extends string> {
  kind: Kind
}

interface _STATE_Message_Shell_ extends __BASE_Message_Shell_<"STATE"> {
  state_Shell: _State_Shell_
  files: Array<string>
  isListening_Agent: boolean
  ids_Job_Awaited: Array<string>
  at: number
  path_First: string
  count_Edit: number
}

interface _ECHOED_Message_Shell_ extends __BASE_Message_Shell_<"ECHOED"> {
  id: string
}
