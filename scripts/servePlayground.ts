import { join } from "node:path"
import { grammars } from "tm-grammars"
import page from "../playground/index.html"

export {
  type _Serving_Playground_,
  servePlayground
}

// how the playground's served: to play with, bundled again as files change
// and reloaded in the page; or for the browser tests, bundled once
type _Serving_Playground_ = "playing" | "testing"

// the playground, on every interface, so the container's port mapping
// reaches it; and what its languages are made from, fetched as it needs
// them: Oniguruma's engine, a grammar by its scope name, a theme by its
// name, from the bundled collections
function servePlayground(port: number, serving: _Serving_Playground_) {
  return Bun.serve({
    port,
    hostname: "0.0.0.0",
    development: serving === "playing" ? { hmr: true } : false,
    routes: {
      "/": page,
      "/languages/onig.wasm": () => new Response(Bun.file(join(dirModules, "vscode-oniguruma", "release", "onig.wasm"))),
      "/languages/grammars/:scopeName": (request) => {
        const grammar = grammars.find((each) => each.scopeName === request.params.scopeName)
        return grammar === undefined
          ? new Response(`there's no grammar for ${request.params.scopeName}`, { status: 404 })
          : new Response(Bun.file(join(dirModules, "tm-grammars", "grammars", `${grammar.name}.json`)))
      },
      "/languages/themes/:name": (request) => /^[a-z0-9-]+$/.test(request.params.name)
        ? new Response(Bun.file(join(dirModules, "tm-themes", "themes", `${request.params.name}.json`)))
        : new Response(`there's no theme called ${request.params.name}`, { status: 404 })
    },
  })
}

const dirModules = join(import.meta.dir, "..", "node_modules")

// bun run playground: on 3005, which .environment/scripts/startContainer.sh
// maps to the same port on the host
if (import.meta.main) {
  servePlayground(3005, "playing")
  console.log("The playground's at http://localhost:3005")
}
