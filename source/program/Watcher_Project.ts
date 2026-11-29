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
  NAMES_UNWATCHED
}

class _Watcher_Project_ {
  dir_Project: string
  noticed: (path: string) => void
  dirs_Ignored: Set<string>
  watchers: Map<string, FSWatcher>

  constructor({
    dir_Project,
    noticed
  }: _Api__Watcher_Project_) {
    this.dir_Project = dir_Project
    this.noticed = noticed
    this.dirs_Ignored = new Set()
    this.watchers = new Map()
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
    this.noticed(path)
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
  }
}

interface _Api__Watcher_Project_ {
  dir_Project: string
  noticed: (path: string) => void
}

const NAMES_UNWATCHED = [
  ".git",
  "node_modules",
  ".doctor"
]
