import {
  dlopen,
  FFIType
} from "bun:ffi"

export {
  boundTo__Parent
}

// this process killed the moment the process that started it ends, however
// that ends, killed too, by Linux's parent-death signal: so nothing a test
// starts in a process of its own outlives the test run, as a test file that
// throws at top level runs none of its own cleanup, neither its afterAll nor
// an exit hook. Its parent already gone, as it can be in the moment before
// this is asked, this process ends now.
function boundTo__Parent(): void {
  const { symbols } = dlopen(
    "libc.so.6",
    {
      prctl: {
        args: [
          FFIType.i32,
          FFIType.u64,
          FFIType.u64,
          FFIType.u64,
          FFIType.u64
        ],
        returns: FFIType.i32
      }
    }
  )
  const code = symbols.prctl(
    PR_SET_PDEATHSIG,
    SIGKILL,
    0,
    0,
    0
  )
  if (code !== 0) throw new Error(`prctl couldn't bind ${process.pid} to its parent, ${process.ppid}`)
  if (process.ppid === 1) process.exit(1)
}

const PR_SET_PDEATHSIG = 1

const SIGKILL = 9
