export {
  type _Entry_Log_,
  type _Example_
}

// what an example is to the playground, which lists it, shows it, and logs
// what it reports

// one thing an example reports, shown as its fields
interface _Entry_Log_ { [field: string]: string | number | boolean | null }

interface _Example_ {
  // in the playground's address: ?example=<name>
  name: string
  title: string
  // what it shows, and what to try
  about: string
  // draws the example into its root, reporting through log
  mount: (root: HTMLElement, log: (entry: _Entry_Log_) => void) => void
}

declare global {
  interface Window {
    // what the example shown has reported, in order, for the browser tests
    // to read
    logged: Array<_Entry_Log_>
    // once everything drawn has settled: every editor drawn, still and done
    // animating, and the page's own transitions done, for the browser tests
    // to wait on in place of a guess at how long it takes
    settled: () => Promise<void>
    // once every editor's drawn and come to rest, nothing scrolling, though
    // what it's drawn may still be animating, for the browser tests to
    // sample an animation as it runs
    stilled: () => Promise<void>
    // what's kept it from settling, as said when it doesn't
    unsettled: () => Array<string>
    // the stand-in agents, held as the browser tests open the page, let go
    // till they've handed back every job they've taken, or could take, then
    // held again: a job taken stays under way till a test says it's done,
    // however long the test takes to look at it, in place of their delay
    letGo: () => Promise<void>
  }
}
