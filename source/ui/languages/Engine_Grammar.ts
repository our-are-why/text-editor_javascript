import {
  loadWASM,
  createOnigScanner,
  createOnigString
} from "vscode-oniguruma"
import type { _Engine_Grammar_ } from "./Languages_Grammar.ts"

export {
  engineOf__Oniguruma,
  type _Api___engineOf__Oniguruma_
}

// the engine TextMate grammars' regular expressions are written for,
// Oniguruma, as VS Code runs it: compiled to WebAssembly, its bytes the
// host's to fetch, from wherever it serves them, or read, in a test; loaded
// once, a second load given the first
interface _Api___engineOf__Oniguruma_ {
  wasm: ArrayBuffer
}

async function engineOf__Oniguruma({
  wasm
}: _Api___engineOf__Oniguruma_): Promise<_Engine_Grammar_> {
  await loadWASM(wasm)
  return {
    createOnigScanner: (sources) => createOnigScanner(sources),
    createOnigString: (text) => createOnigString(text)
  }
}
