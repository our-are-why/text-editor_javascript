import type { _Example_ } from "../example.ts"
import { javascript } from "./javascript.ts"
import { markdown } from "./markdown.ts"
import { grammar } from "./grammar.ts"

export {
  examples
}

// every example, in the order the playground lists them
const examples: Array<_Example_> = [javascript, markdown, grammar]
