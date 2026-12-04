import { MODULE_STRUCTURE as MODULE_JAVASCRIPT } from "../structures/javascript.ts"
import { MODULE_STRUCTURE as MODULE_TYPESCRIPT } from "../structures/typescript.ts"
import { MODULE_STRUCTURE as MODULE_TSX } from "../structures/tsx.ts"
import { MODULE_STRUCTURE as MODULE_JSON } from "../structures/json.ts"
import type { _Structures_Program_ } from "../source/program/Structures_Program.ts"

export {
  structuresReady
}

// doctor's own structure modules, each kind of file's, as a project's
// config names them: doctor:javascript for .js and its kin, and the rest
const structuresReady: _Structures_Program_ = {
  js: MODULE_JAVASCRIPT,
  mjs: MODULE_JAVASCRIPT,
  cjs: MODULE_JAVASCRIPT,
  jsx: MODULE_JAVASCRIPT,
  ts: MODULE_TYPESCRIPT,
  mts: MODULE_TYPESCRIPT,
  cts: MODULE_TYPESCRIPT,
  tsx: MODULE_TSX,
  json: MODULE_JSON
}
