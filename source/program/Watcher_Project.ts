import {
  watch,
  type FSWatcher
} from "node:fs"
import {
  readdir,
  stat
} from "node:fs/promises"
import {
  basename,
  join
} from "node:path"
export {
  _Watcher_Project_,
  type _Api__Watcher_Project_,
  type _Wait_Quiet_,
  NAMES_UNWATCHED,
  MS_QUIET__FILE,
  MS_QUIET_MOST__FILE
}

class _Watcher_Project_ {
  dir_Project: string
  quieted: () => void
  dirs_Ignored: Set<string>
  watchers: Map<string, FSWatcher>
  waits_Quiet: Map<string, _Wait_Quiet_>
  at_Unquiet: number
  timer_Quiet: ReturnType<typeof setTimeout> | null
  resolves_Idle: Array<() => void>
  resolves_Heard: Map<string, Array<() => void>>

  constructor({
    dir_Project,
    quieted
  }: _Api__Watcher_Project_) {
    this.dir_Project = dir_Project
    this.quieted = quieted
    this.dirs_Ignored = new Set()
    this.watchers = new Map()
    this.waits_Quiet = new Map()
    this.at_Unquiet = 0
    this.timer_Quiet = null
    this.resolves_Idle = []
    this.resolves_Heard = new Map()
  }

  async started(): Promise<void> {
    const listed = await Bun.$`git ls-files --others --ignored --exclude-standard --directory -z`.cwd(this.dir_Project).quiet().nothrow()
    this.dirs_Ignored = new Set(listed.stdout.toString().split("\0").flatMap((path) => path.endsWith("/") ? [path.slice(0, -1)] : []))
    await this.watchedIn("")
  }

  async watchedIn(
    dir: string
  ): Promise<void> {
    if (this.watchers.has(dir) || NAMES_UNWATCHED.includes(basename(dir)) || this.dirs_Ignored.has(dir)) return
    try {
      const watcher = watch(
        join(this.dir_Project, dir),
        (
          _kind,
          name
        ) => this.heard(join(dir, name ?? ""))
      )
      watcher.on(
        "error",
        () => this.unwatched(dir)
      )
      this.watchers.set(
        dir,
        watcher
      )
      for (const entry of await readdir(join(this.dir_Project, dir), {
        withFileTypes: true
      })) {
        if (entry.isDirectory()) await this.watchedIn(join(dir, entry.name))
      }
    } catch {
      this.unwatched(dir)
    }
  }

  heard(
    path: string
  ): void {
    if (path === "" || path.split("/").some((name) => NAMES_UNWATCHED.includes(name))) return
    for (const resolve of this.resolves_Heard.get(path) ?? []) resolve()
    this.resolves_Heard.delete(path)
    const wait = this.waits_Quiet.get(path)
    if (wait !== undefined) {
      this.awaited(
        path,
        wait.resolves
      )
    }
    const at = Date.now()
    if (this.at_Unquiet === 0) this.at_Unquiet = at
    if (this.timer_Quiet !== null) clearTimeout(this.timer_Quiet)
    this.timer_Quiet = setTimeout(
      () => {
        this.at_Unquiet = 0
        this.timer_Quiet = null
        this.quieted()
        this.idleChecked()
      },
      Math.max(
        0,
        Math.min(
          MS_QUIET__FILE,
          this.at_Unquiet + MS_QUIET_MOST__FILE - at
        )
      )
    )
    if (this.watchers.has(path)) return
    stat(join(this.dir_Project, path))
      .then(async (stats) => {
        if (!stats.isDirectory()) return
        const checked = await Bun.$`git check-ignore -q ${path}`.cwd(this.dir_Project).quiet().nothrow()
        if (checked.exitCode === 0) {
          this.dirs_Ignored.add(path)
          return
        }
        await this.watchedIn(path)
      })
      .catch(() => this.unwatched(path))
  }

  quietOf(
    path: string
  ): Promise<void> {
    const {
      promise,
      resolve
    } = Promise.withResolvers<void>()
    this.awaited(
      path,
      [
        ...this.waits_Quiet.get(path)?.resolves ?? [],
        resolve
      ]
    )
    return promise
  }

  awaited(
    path: string,
    resolves: Array<() => void>
  ): void {
    const wait_Before = this.waits_Quiet.get(path)
    if (wait_Before !== undefined) clearTimeout(wait_Before.timer)
    this.waits_Quiet.set(
      path,
      {
        resolves,
        timer: setTimeout(
          () => {
            this.waits_Quiet.delete(path)
            for (const resolve of resolves) resolve()
            this.idleChecked()
          },
          MS_QUIET__FILE
        )
      }
    )
  }

  heardOf(
    path: string
  ): Promise<void> {
    const {
      promise,
      resolve
    } = Promise.withResolvers<void>()
    this.resolves_Heard.set(
      path,
      [
        ...this.resolves_Heard.get(path) ?? [],
        resolve
      ]
    )
    return promise
  }

  isIdle(): boolean {
    return this.timer_Quiet === null && this.waits_Quiet.size === 0
  }

  idled(): Promise<void> {
    if (this.isIdle()) return Promise.resolve()
    const {
      promise,
      resolve
    } = Promise.withResolvers<void>()
    this.resolves_Idle.push(resolve)
    return promise
  }

  idleChecked(): void {
    if (!this.isIdle()) return
    const resolves = this.resolves_Idle
    this.resolves_Idle = []
    for (const resolve of resolves) resolve()
  }

  unwatched(
    dir: string
  ): void {
    for (const [
      dir_Each,
      watcher
    ] of this.watchers) {
      if (dir_Each !== dir && !dir_Each.startsWith(`${dir}/`)) continue
      watcher.close()
      this.watchers.delete(dir_Each)
    }
  }

  closed(): void {
    for (const watcher of this.watchers.values()) watcher.close()
    this.watchers.clear()
    if (this.timer_Quiet !== null) clearTimeout(this.timer_Quiet)
    this.timer_Quiet = null
    for (const wait of this.waits_Quiet.values()) {
      clearTimeout(wait.timer)
      for (const resolve of wait.resolves) resolve()
    }
    this.waits_Quiet.clear()
    for (const resolves of this.resolves_Heard.values()) {
      for (const resolve of resolves) resolve()
    }
    this.resolves_Heard.clear()
    this.idleChecked()
  }
}

interface _Api__Watcher_Project_ {
  dir_Project: string
  quieted: () => void
}

interface _Wait_Quiet_ {
  resolves: Array<() => void>
  timer: ReturnType<typeof setTimeout>
}

const NAMES_UNWATCHED = [
  ".git",
  "node_modules",
  ".doctor"
]

const MS_QUIET__FILE = 150

const MS_QUIET_MOST__FILE = 1000
