import { boundTo__Parent } from "./bound.ts"

// doctor as the tests run it in a process of its own, `bun tests/doctor.ts
// open <folder>` as `bun source/program/doctor.ts open <folder>` is, the same
// process, with the same answers and pid, but bound to the test process that
// started it first, so it's killed as that ends, however it ends: one VS
// Code's adapter starts detached, in a process group of its own, too. Bound
// before doctor's imported, as doctor starts as it's imported.

boundTo__Parent()
await import("../source/program/doctor.ts")
