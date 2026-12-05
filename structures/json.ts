import { structureOf__Grammar } from "./Grammar_Structures.ts"
import {
  isUnit__Json,
  isNamed__Json,
  isTransparent__Json,
  isChain__Json,
  isProse__Json
} from "./Units_Structures.ts"

export {
  MODULE_STRUCTURE
}

// JSON's structure, from tree-sitter's grammar, named doctor:json
const MODULE_STRUCTURE = await structureOf__Grammar({
  path_Grammar: new URL("../node_modules/tree-sitter-json/tree-sitter-json.wasm", import.meta.url).pathname,
  isUnit: isUnit__Json,
  isNamed: isNamed__Json,
  isTransparent: isTransparent__Json,
  isChain: isChain__Json,
  isProse: isProse__Json
})
