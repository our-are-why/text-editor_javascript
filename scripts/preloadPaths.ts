import { afterAll } from "bun:test"
import { pluginPaths } from "./instrumentPaths.ts"
import { tracerOf__Global } from "./tracePaths.ts"
import { kept__Coverage } from "./instrumentCoverage.ts"

// bun test's preload under `bun run coverage`, for paths: doctor's source
// given the tracer's calls as it's loaded, before any test loads it, each
// input checkedFuzz runs traced as its property's, and what was traced kept
// once every file's tests have run

Bun.plugin(pluginPaths)

afterAll(async () => {
  const tracer = tracerOf__Global()
  tracer.ended()
  await kept__Coverage({
    kind: "TRACED",
    where: "BUN",
    kept: tracer.tally.kept()
  })
})
