import { structureOf__Grammar } from "./Grammar_Structures.ts"
import {
  isUnit__TypeScript,
  isNamed__TypeScript,
  isTransparent__TypeScript,
  isChain__JavaScript,
  isProse__TypeScript
} from "./Units_Structures.ts"

export {
  MODULE_STRUCTURE
}

// TypeScript's structure, from tree-sitter's grammar, named doctor:typescript
const MODULE_STRUCTURE = await structureOf__Grammar({
  path_Grammar: new URL("../node_modules/tree-sitter-typescript/tree-sitter-typescript.wasm", import.meta.url).pathname,
  isUnit: isUnit__TypeScript,
  isNamed: isNamed__TypeScript,
  isTransparent: isTransparent__TypeScript,
  isChain: isChain__JavaScript,
  isProse: isProse__TypeScript
})
