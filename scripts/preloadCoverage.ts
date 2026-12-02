import { afterAll } from "bun:test"
import {
  pluginCoverage,
  kept__Coverage,
  coverageOf__Global
} from "./instrumentCoverage.ts"

// bun test's preload under `bun run coverage`: doctor's source given
// istanbul's counters as it's loaded, before any test loads it, and what
// they counted kept once every file's tests have run

Bun.plugin(pluginCoverage)

afterAll(async () => await kept__Coverage({
  kind: "COUNTED",
  where: "BUN",
  kept: coverageOf__Global()
}))
