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

// TSX's structure, TypeScript's with JSX, from tree-sitter's grammar, named doctor:tsx
const MODULE_STRUCTURE = await structureOf__Grammar({
  path_Grammar: new URL("../node_modules/tree-sitter-typescript/tree-sitter-tsx.wasm", import.meta.url).pathname,
  isUnit: isUnit__TypeScript,
  isNamed: isNamed__TypeScript,
  isTransparent: isTransparent__TypeScript,
  isChain: isChain__JavaScript,
  isProse: isProse__TypeScript
})
