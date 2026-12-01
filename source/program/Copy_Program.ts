import {
  homedir,
  tmpdir
} from "node:os"
import {
  basename,
  dirname,
  join
} from "node:path"
import {
  lstat,
  mkdir,
  readFile,
  realpath,
  rm,
  symlink,
  writeFile
} from "node:fs/promises"
import {
  createHash,
  randomUUID
} from "node:crypto"
import {
  textOf__File,
  renamesOf__Files
} from "../core/documents/index.ts"
import type { _Effect_Proposal_Tasks_ } from "../core/tasks/index.ts"
import type { _Given_Job_ } from "../core/shell/index.ts"
import { MS_QUIET_MOST__FILE } from "./Watcher_Project.ts"

export {
  dirOf__Copies,
  type _Api___dirOf__Copies_,
  checkedOf__Project,
  type _Api___checkedOf__Project_,
  type _Checked_Project_,
  type __BASE_Checked_Project_,
  type _GIT_Checked_Project_,
  type _REFUSED_Checked_Project_,
  copiedOf__Job,
  type _Api___copiedOf__Job_,
  type _Document_Copy_,
  entriesOf__Status,
  type _Api___entriesOf__Status_,
  type _Entry_Status_,
  bytesOf__Still,
  type _Api___bytesOf__Still_,
  isThere,
  type _Api___isThere_,
  readOf__Copy,
  type _Api___readOf__Copy_,
  type _Read_Copy_,
  type _Changed_Copy_,
  type _Unplaced_Copy_,
  entriesOf__Copy,
  type _Api___entriesOf__Copy_,
  type _Entry_Copy_,
  entriesOf__Diff,
  type _Api___entriesOf__Diff_,
  isOwn__Path_Copy,
  type _Api___isOwn__Path_Copy_,
  removedOf__Copy,
  type _Api___removedOf__Copy_,
  NAME_DEPENDENCIES
}

interface _Api___dirOf__Copies_ {
  dir_Project: string
}

function dirOf__Copies({
  dir_Project
}: _Api___dirOf__Copies_): string {
  const dir_Cache = process.env["XDG_CACHE_HOME"] || join(homedir(), ".cache")
  const hash = createHash("sha256").update(dir_Project).digest("hex").slice(0, 8)
  return join(dir_Cache, "doctor", `${basename(dir_Project)}-${hash}`)
}

interface _Api___checkedOf__Project_ {
  dir_Project: string
}

type _Checked_Project_ = _GIT_Checked_Project_ | _REFUSED_Checked_Project_

interface __BASE_Checked_Project_<Kind extends string> {
  kind: Kind
}

interface _GIT_Checked_Project_ extends __BASE_Checked_Project_<"GIT"> {}

interface _REFUSED_Checked_Project_ extends __BASE_Checked_Project_<"REFUSED"> {
  why: string
}

async function checkedOf__Project({
  dir_Project
}: _Api___checkedOf__Project_): Promise<_Checked_Project_> {
  const top = await Bun.$`git -C ${dir_Project} rev-parse --show-toplevel`.quiet().nothrow()
  if (top.exitCode !== 0) {
    return {
      kind: "REFUSED",
      why: `${dir_Project} isn't a git repository, and doctor works on git projects: run git init there and make a first commit, then open it again`
    }
  }
  const dir_Root = await realpath(top.text().trim())
  if (dir_Root !== await realpath(dir_Project)) {
    return {
      kind: "REFUSED",
      why: `${dir_Project} is inside the git repository at ${dir_Root}: open doctor there, on the repository's root`
    }
  }
  const head = await Bun.$`git -C ${dir_Project} rev-parse --verify -q HEAD`.quiet().nothrow()
  return head.exitCode === 0
    ? {
      kind: "GIT"
    }
    : {
      kind: "REFUSED",
      why: `${dir_Project} has no commit yet, and doctor's working copies start from one: make a first commit, then open it again`
    }
}

interface _Api___copiedOf__Job_ {
  dir_Project: string
  dir_Copy: string
  documents: Array<_Document_Copy_>
  quietOf: (path: string) => Promise<void>
  givens: Array<_Given_Job_>
  id_Job: string
  text_Endpoint: string
}

interface _Document_Copy_ {
  path: string
  text: string
  isPresent: boolean
}

async function copiedOf__Job({
  dir_Project,
  dir_Copy,
  documents,
  quietOf,
  givens,
  id_Job,
  text_Endpoint
}: _Api___copiedOf__Job_): Promise<void> {
  const sha = (await Bun.$`git -C ${dir_Project} rev-parse HEAD`.quiet().text()).trim()
  if (await isThere({
    path: join(dir_Copy, ".git")
  })) {
    await Bun.$`git -C ${dir_Copy} checkout --detach --force -q ${sha}`.quiet()
    await Bun.$`git -C ${dir_Copy} clean -fdq`.quiet()
  } else {
    await rm(
      dir_Copy,
      {
        recursive: true,
        force: true
      }
    )
    await mkdir(
      dirname(dir_Copy),
      {
        recursive: true
      }
    )
    await Bun.$`git -C ${dir_Project} worktree prune`.quiet()
    await Bun.$`git -C ${dir_Project} worktree add --detach --force ${dir_Copy} ${sha}`.quiet()
  }
  const paths_Kept = new Set(documents.map((document) => document.path))
  const entries = entriesOf__Status({
    bytes: (await Bun.$`git -C ${dir_Project} status --porcelain=v1 -z --untracked-files=all`.quiet()).stdout
  }).filter((entry) => !paths_Kept.has(entry.path) && !isOwn__Path_Copy({
    path: entry.path
  }))
  const bytes_Still = await bytesOf__Still({
    dir_Project,
    paths: entries.filter((entry) => !entry.isGone).map((entry) => entry.path),
    quietOf
  })
  for (const entry of entries) {
    const path_Copy = join(dir_Copy, entry.path)
    const bytes = bytes_Still.get(entry.path)
    if (bytes === undefined) {
      await rm(
        path_Copy,
        {
          force: true
        }
      )
      continue
    }
    await mkdir(
      dirname(path_Copy),
      {
        recursive: true
      }
    )
    await writeFile(
      path_Copy,
      bytes
    )
  }
  for (const document of documents) {
    const path_Copy = join(dir_Copy, document.path)
    if (!document.isPresent) {
      await rm(
        path_Copy,
        {
          force: true
        }
      )
      continue
    }
    await mkdir(
      dirname(path_Copy),
      {
        recursive: true
      }
    )
    await writeFile(
      path_Copy,
      document.text
    )
  }
  for (const given of givens) {
    const path_Copy = join(dir_Copy, given.path)
    if (!given.isPresent) {
      await rm(
        path_Copy,
        {
          force: true
        }
      )
      continue
    }
    await mkdir(
      dirname(path_Copy),
      {
        recursive: true
      }
    )
    await writeFile(
      path_Copy,
      textOf__File({
        text: given.text,
        ending: given.ending
      })
    )
  }
  if (await isThere({
    path: join(dir_Project, NAME_DEPENDENCIES)
  }) && !await isThere({
    path: join(dir_Copy, NAME_DEPENDENCIES)
  })) {
    await symlink(
      join(dir_Project, NAME_DEPENDENCIES),
      join(dir_Copy, NAME_DEPENDENCIES),
      "dir"
    )
  }
  await mkdir(
    join(dir_Copy, ".doctor"),
    {
      recursive: true
    }
  )
  if (!await isThere({
    path: join(dir_Copy, ".doctor", ".gitignore")
  })) {
    await writeFile(
      join(dir_Copy, ".doctor", ".gitignore"),
      "*\n"
    )
  }
  await writeFile(
    join(dir_Copy, ".doctor", "endpoint.json"),
    text_Endpoint
  )
  await Bun.$`git -C ${dir_Copy} add -A -- . ${`:(exclude)${NAME_DEPENDENCIES}`}`.quiet()
  await Bun.$`git -C ${dir_Copy} -c user.name=doctor -c user.email=doctor@localhost -c commit.gpgsign=false commit -q --no-verify --allow-empty -m ${`doctor: job ${id_Job}, as given`}`.quiet()
}

interface _Api___entriesOf__Status_ {
  bytes: Buffer
}

interface _Entry_Status_ {
  path: string
  isGone: boolean
  isNew: boolean
}

function entriesOf__Status({
  bytes
}: _Api___entriesOf__Status_): Array<_Entry_Status_> {
  const fields = bytes.toString("utf8").split("\0").filter((field) => field !== "")
  const entries: Array<_Entry_Status_> = []
  for (let index = 0; index < fields.length; index += 1) {
    const field = fields[index] ?? ""
    const code = field.slice(0, 2)
    const path = field.slice(3)
    const isRenamed = code.includes("R") || code.includes("C")
    entries.push({
      path,
      isGone: code.includes("D"),
      isNew: code === "??" || code.includes("A") || isRenamed
    })
    if (isRenamed) {
      index += 1
      entries.push({
        path: fields[index] ?? "",
        isGone: true,
        isNew: false
      })
    }
  }
  return entries
}

interface _Api___bytesOf__Still_ {
  dir_Project: string
  paths: Array<string>
  quietOf: (path: string) => Promise<void>
}

async function bytesOf__Still({
  dir_Project,
  paths,
  quietOf
}: _Api___bytesOf__Still_): Promise<Map<string, Buffer | undefined>> {
  const bytesOf = async (path: string) => await readFile(join(dir_Project, path)).catch(() => undefined)
  const waited_Most = Bun.sleep(MS_QUIET_MOST__FILE).then(() => false)
  return new Map(await Promise.all(paths.map(async (path) => {
    let bytes_Before = await bytesOf(path)
    for (;;) {
      const isQuiet = await Promise.race([
        quietOf(path).then(() => true),
        waited_Most
      ])
      const bytes = await bytesOf(path)
      const isSame = bytes === undefined ? bytes_Before === undefined : bytes_Before !== undefined && bytes.equals(bytes_Before)
      if (!isQuiet || isSame) {
        return [
          path,
          bytes
        ] as const
      }
      bytes_Before = bytes
    }
  })))
}

interface _Api___isThere_ {
  path: string
}

async function isThere({
  path
}: _Api___isThere_): Promise<boolean> {
  return lstat(path).then(() => true, () => false)
}

interface _Api___readOf__Copy_ {
  dir_Copy: string
}

interface _Read_Copy_ {
  changeds: Array<_Changed_Copy_>
  unplaceds: Array<_Unplaced_Copy_>
}

interface _Changed_Copy_ {
  path: string
  effect: _Effect_Proposal_Tasks_
  text_Given: string
  text_Copy: string
}

interface _Unplaced_Copy_ {
  path: string
  why: string
}

async function readOf__Copy({
  dir_Copy
}: _Api___readOf__Copy_): Promise<_Read_Copy_> {
  const entries = (await entriesOf__Copy({
    dir_Copy
  })).filter((entry) => !isOwn__Path_Copy({
    path: entry.path
  }) && !(entry.effect.kind === "RENAME" && isOwn__Path_Copy({
    path: entry.effect.path_To
  })))
  const changeds: Array<_Changed_Copy_> = []
  const unplaceds: Array<_Unplaced_Copy_> = []
  for (const entry of entries) {
    const effect = entry.effect
    const bytes_Given = effect.kind === "MAKE" ? Buffer.alloc(0) : (await Bun.$`git -C ${dir_Copy} show ${`HEAD:${entry.path}`}`.quiet()).stdout
    const bytes_Copy = effect.kind === "REMOVE" ? Buffer.alloc(0) : await readFile(join(dir_Copy, effect.kind === "RENAME" ? effect.path_To : entry.path))
    if ([
      bytes_Given,
      bytes_Copy
    ].some((bytes) => bytes.subarray(0, 8000).includes(0))) {
      unplaceds.push({
        path: entry.path,
        why: "isn't text: doctor lands changes only to text files"
      })
      continue
    }
    if ((effect.kind === "MAKE" || effect.kind === "REMOVE") && (effect.kind === "MAKE" ? bytes_Copy : bytes_Given).length === 0) {
      unplaceds.push({
        path: entry.path,
        why: effect.kind === "MAKE" ? "was made empty in your copy: doctor can't yet propose an empty file, so give it its text, or leave it out" : "was empty, and is deleted in your copy: doctor can't yet propose deleting an empty file, so leave it"
      })
      continue
    }
    changeds.push({
      path: entry.path,
      effect,
      text_Given: bytes_Given.toString("utf8"),
      text_Copy: bytes_Copy.toString("utf8")
    })
  }
  const renames = renamesOf__Files({
    gones: changeds.flatMap((changed) => changed.effect.kind === "REMOVE"
      ? [
        {
          path: changed.path,
          text: changed.text_Given
        }
      ]
      : []),
    mades: changeds.flatMap((changed) => changed.effect.kind === "MAKE"
      ? [
        {
          path: changed.path,
          text: changed.text_Copy
        }
      ]
      : [])
  })
  return {
    changeds: changeds.flatMap((changed): Array<_Changed_Copy_> => {
      const rename = renames.find((rename_Each) => changed.effect.kind === "REMOVE" && rename_Each.path === changed.path)
      if (rename !== undefined) {
        return [
          {
            path: changed.path,
            effect: {
              kind: "RENAME",
              path_To: rename.path_To
            },
            text_Given: changed.text_Given,
            text_Copy: changeds.find((changed_Made) => changed_Made.path === rename.path_To)?.text_Copy ?? ""
          }
        ]
      }
      return changed.effect.kind === "MAKE" && renames.some((rename_Each) => rename_Each.path_To === changed.path) ? [] : [changed]
    }),
    unplaceds
  }
}

interface _Api___entriesOf__Copy_ {
  dir_Copy: string
}

interface _Entry_Copy_ {
  path: string
  effect: _Effect_Proposal_Tasks_
}

async function entriesOf__Copy({
  dir_Copy
}: _Api___entriesOf__Copy_): Promise<Array<_Entry_Copy_>> {
  const path_Index = join(tmpdir(), `doctor-index-${randomUUID()}`)
  const env = {
    ...process.env,
    GIT_INDEX_FILE: path_Index
  }
  try {
    await Bun.$`git -C ${dir_Copy} read-tree HEAD`.env(env).quiet()
    await Bun.$`git -C ${dir_Copy} add -A -- . ${`:(exclude)${NAME_DEPENDENCIES}`}`.env(env).quiet()
    return entriesOf__Diff({
      bytes: (await Bun.$`git -C ${dir_Copy} diff --cached --no-renames -z --name-status HEAD`.env(env).quiet()).stdout
    })
  } finally {
    await rm(
      path_Index,
      {
        force: true
      }
    )
  }
}

interface _Api___entriesOf__Diff_ {
  bytes: Buffer
}

function entriesOf__Diff({
  bytes
}: _Api___entriesOf__Diff_): Array<_Entry_Copy_> {
  const fields = bytes.toString("utf8").split("\0").filter((field) => field !== "")
  const entries: Array<_Entry_Copy_> = []
  for (let index = 0; index < fields.length; index += 2) {
    const status = fields[index] ?? ""
    entries.push({
      path: fields[index + 1] ?? "",
      effect: status === "D"
        ? {
          kind: "REMOVE"
        }
        : status === "A"
          ? {
            kind: "MAKE"
          }
          : {
            kind: "CHANGE"
          }
    })
  }
  return entries
}

interface _Api___isOwn__Path_Copy_ {
  path: string
}

function isOwn__Path_Copy({
  path
}: _Api___isOwn__Path_Copy_): boolean {
  return path === NAME_DEPENDENCIES || path.startsWith(`${NAME_DEPENDENCIES}/`) || path.startsWith(".doctor/")
}

interface _Api___removedOf__Copy_ {
  dir_Project: string
  dir_Copy: string
}

async function removedOf__Copy({
  dir_Project,
  dir_Copy
}: _Api___removedOf__Copy_): Promise<void> {
  await Bun.$`git -C ${dir_Project} worktree remove --force ${dir_Copy}`.quiet().nothrow()
  await rm(
    dir_Copy,
    {
      recursive: true,
      force: true
    }
  )
  await Bun.$`git -C ${dir_Project} worktree prune`.quiet().nothrow()
}

const NAME_DEPENDENCIES = "node_modules"
