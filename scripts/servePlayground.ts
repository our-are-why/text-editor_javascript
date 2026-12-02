import { join } from "node:path"
import { grammars } from "tm-grammars"
import page from "../playground/index.html"
import { pluginCoverage } from "./instrumentCoverage.ts"
import { pluginPaths } from "./instrumentPaths.ts"
import type { BunPlugin } from "bun"

export {
  type _Serving_Playground_,
  servePlayground
}

// how the playground's served: to play with, bundled again as files change
// and reloaded in the page; for the browser tests, bundled once; or for them
// under `bun run coverage`, bundled once with doctor's source given
// istanbul's counters, as instrumentCoverage.ts gives them, or the tracer's
// calls, as instrumentPaths.ts gives them
type _Serving_Playground_ = "playing" | "testing" | "covering" | "tracing"

// the playground, on every interface, so the container's port mapping
// reaches it; and what its languages are made from, fetched as it needs
// them: Oniguruma's engine, a grammar by its scope name, a theme by its
// name, from the bundled collections
function servePlayground(port: number, serving: _Serving_Playground_) {
  const built = serving === "covering" || serving === "tracing"
    ? builtOf__Playground({
      plugin: serving === "covering"
        ? pluginCoverage
        : pluginPaths
    })
    : null
  return Bun.serve({
    port,
    hostname: "0.0.0.0",
    development: serving === "playing" ? { hmr: true } : false,
    routes: {
      "/": built === null
        ? page
        : () => responseOf__Built({
          built,
          path: "/index.html"
        }),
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
    fetch: (request) => built === null
      ? new Response("Not Found", { status: 404 })
      : responseOf__Built({
        built,
        path: new URL(request.url).pathname
      })
  })
}

interface _Api___builtOf__Playground_ {
  plugin: BunPlugin
}

// the playground bundled as Bun bundles it to serve, with doctor's source
// counted or traced; each file it makes by its path
async function builtOf__Playground({
  plugin
}: _Api___builtOf__Playground_): Promise<Map<string, Blob>> {
  const output = await Bun.build({
    entrypoints: [
      join(
        import.meta.dir,
        "..",
        "playground",
        "index.html"
      )
    ],
    plugins: [
      plugin
    ],
    target: "browser"
  })
  if (!output.success) throw new AggregateError(output.logs, "the playground didn't bundle")
  return new Map(output.outputs.map((artifact) => [
    artifact.path,
    artifact
  ]))
}

interface _Api___responseOf__Built_ {
  built: Promise<Map<string, Blob>>
  path: string
}

// a file of the playground bundled, by the path it's asked for at
async function responseOf__Built({
  built,
  path
}: _Api___responseOf__Built_): Promise<Response> {
  const artifact = (await built).get(`.${path}`)
  return artifact === undefined
    ? new Response(`there's no ${path}`, { status: 404 })
    : new Response(artifact)
}

const dirModules = join(import.meta.dir, "..", "node_modules")

// bun run playground: on 3005, which .environment/scripts/startContainer.sh
// maps to the same port on the host
if (import.meta.main) {
  servePlayground(3005, "playing")
  console.log("The playground's at http://localhost:3005")
}
