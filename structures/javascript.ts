import { structureOf__Grammar } from "./Grammar_Structures.ts"
import {
  isUnit__JavaScript,
  isNamed__JavaScript,
  isTransparent__JavaScript,
  isChain__JavaScript,
  isProse__JavaScript
} from "./Units_Structures.ts"

export {
  MODULE_STRUCTURE
}

// JavaScript's structure, from tree-sitter's grammar, named doctor:javascript
const MODULE_STRUCTURE = await structureOf__Grammar({
  path_Grammar: new URL("../node_modules/tree-sitter-javascript/tree-sitter-javascript.wasm", import.meta.url).pathname,
  isUnit: isUnit__JavaScript,
  isNamed: isNamed__JavaScript,
  isTransparent: isTransparent__JavaScript,
  isChain: isChain__JavaScript,
  isProse: isProse__JavaScript
})
