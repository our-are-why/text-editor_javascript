import { resolve } from "node:path"
import {
  type _Module_Structure_,
  readOf__Structure
} from "../core/documents/index.ts"
import {
  type _File_Copy_,
  type _Problem_Copy_,
  type _Reading_Copy_
} from "../core/shell/index.ts"
import {
  checkOf__Record,
  checkOf__Dictionary,
  CHECK_STRING
} from "../core/check/index.ts"

export {
  type _Api___structuresOf__Project_,
  structuresOf__Project,
  type _Structures_Program_,
  type _Config_Project_,
  CHECK_CONFIG,
  type _Api___problemsOf__Copy_,
  problemsOf__Copy,
  type _Api___readingsOf__Copy_,
  readingsOf__Copy
}

interface _Api___structuresOf__Project_ {
  path_Config: string
  dir_Project: string
}

interface _Structures_Program_ {
  [extension: string]: _Module_Structure_
}

// the structure modules a project names, given in, never fixed: each kind
// of file's by its extension, in its config's structures, one of doctor's
// own, doctor:<name>, from structures/ beside doctor's source, or the
// project's own, a path from its folder; each module's file giving its
// module as MODULE_STRUCTURE. A kind of file with none, as every one is
// with no config, is read by its lines and words; what can't be used is
// said and passed over, never fatal
async function structuresOf__Project({
  path_Config,
  dir_Project
}: _Api___structuresOf__Project_): Promise<_Structures_Program_> {
  const file_Config = Bun.file(path_Config)
  if (!await file_Config.exists()) return {}
  let value: unknown
  try {
    value = JSON.parse(await file_Config.text())
  }
  catch (error) {
    console.error(`doctor couldn't read ${path_Config}, so no kind of file has a structure module: it isn't JSON: ${error instanceof Error ? error.message : String(error)}`)
    return {}
  }
  const checked = CHECK_CONFIG({
    value,
    path: "config"
  })
  if (checked.kind === "INVALID") {
    console.error(`doctor couldn't use ${path_Config}, so no kind of file has a structure module:\n${checked.issues.map((issue) => `  ${issue}`).join("\n")}`)
    return {}
  }
  const modules = new Map<string, Promise<_Module_Structure_ | string>>()
  const entries = await Promise.all(Object.entries(checked.value.structures).map(async ([
    extension,
    name
  ]): Promise<[string, _Module_Structure_ | string]> => {
    if (extension.startsWith(".") || extension.length === 0) return [extension, `its extension's written without its dot, as "js" is`]
    const path_Module = pathOf__Module({
      name,
      dir_Project
    })
    if (path_Module === undefined) return [extension, `${name} isn't one of doctor's own, doctor: and a name in lower case, nor a path from the project's folder, starting ./ or ../`]
    const module_Loaded = modules.get(path_Module) ?? moduleOf__Path({
      path_Module,
      name
    })
    modules.set(
      path_Module,
      module_Loaded
    )
    return [extension, await module_Loaded]
  }))
  const issues = entries.flatMap(([
    extension,
    module_Loaded
  ]) => typeof module_Loaded === "string" ? [`config.structures.${extension}: ${module_Loaded}`] : [])
  if (issues.length > 0) console.error(`doctor couldn't use some of ${path_Config}'s structure modules, so those kinds of file are read by their lines and words:\n${issues.map((issue) => `  ${issue}`).join("\n")}`)
  return Object.fromEntries(entries.flatMap(([
    extension,
    module_Loaded
  ]) => typeof module_Loaded === "string" ? [] : [[extension, module_Loaded]]))
}

// a project's config: for now, only the structure module of each kind of
// file it names, by its extension
interface _Config_Project_ {
  structures: {
    [extension: string]: string
  }
}

const CHECK_CONFIG = checkOf__Record<_Config_Project_>({
  structures: checkOf__Dictionary(CHECK_STRING)
})

interface _Api___pathOf__Module_ {
  name: string
  dir_Project: string
}

function pathOf__Module({
  name,
  dir_Project
}: _Api___pathOf__Module_): string | undefined {
  if (name.startsWith(PREFIX_DOCTOR)) {
    const name_Own = name.slice(PREFIX_DOCTOR.length)
    return REGEXP_NAME__OWN.test(name_Own) ? new URL(`../../structures/${name_Own}.ts`, import.meta.url).pathname : undefined
  }
  return name.startsWith("./") || name.startsWith("../")
    ? resolve(
      dir_Project,
      name
    )
    : undefined
}

const PREFIX_DOCTOR = "doctor:"

const REGEXP_NAME__OWN = /^[a-z][a-z0-9_-]*$/

interface _Api___moduleOf__Path_ {
  path_Module: string
  name: string
}

// a module's file imported and its MODULE_STRUCTURE read, or what's wrong
// with it, said
async function moduleOf__Path({
  path_Module,
  name
}: _Api___moduleOf__Path_): Promise<_Module_Structure_ | string> {
  if (!await Bun.file(path_Module).exists()) return `${name} is ${path_Module}, which isn't there`
  try {
    const exports_Module: unknown = await import(path_Module)
    const module_Structure = typeof exports_Module === "object" && exports_Module !== null && "MODULE_STRUCTURE" in exports_Module ? exports_Module.MODULE_STRUCTURE : undefined
    return isModule__Structure(module_Structure) ? module_Structure : `${name}, ${path_Module}, gives no MODULE_STRUCTURE with treeOf, isUnit, isNamed and problemsOf`
  }
  catch (error) {
    return `${name}, ${path_Module}, couldn't be loaded: ${error instanceof Error ? error.message : String(error)}`
  }
}

function isModule__Structure(value: unknown): value is _Module_Structure_ {
  return typeof value === "object" && value !== null && "treeOf" in value && typeof value.treeOf === "function" && "isUnit" in value && typeof value.isUnit === "function" && "isNamed" in value && typeof value.isNamed === "function" && "problemsOf" in value && typeof value.problemsOf === "function"
}

interface _Api___problemsOf__Copy_ {
  files: Array<_File_Copy_>
  structures: _Structures_Program_
}

function problemsOf__Copy({
  files,
  structures
}: _Api___problemsOf__Copy_): Array<_Problem_Copy_> {
  return files.flatMap((file) => {
    if (file.effect.kind === "REMOVE") return []
    const path = file.effect.kind === "RENAME" ? file.effect.path_To : file.given.path
    const module_Structure = structures[path.slice(path.lastIndexOf(".") + 1)]
    if (module_Structure === undefined) return []
    const lines = file.text_Copy.lines.map((line) => `${line}`)
    const text = lines.join("\n")
    const starts: Array<number> = []
    let start = 0
    for (const line of lines) {
      starts.push(start)
      start += [...line].length + 1
    }
    return module_Structure.problemsOf(text).map((problem) => {
      let line = 0
      while (line + 1 < starts.length && (starts[line + 1] ?? 0) <= problem.from) line += 1
      return {
        path,
        line: line + 1,
        label: problem.label
      }
    })
  })
}

interface _Api___readingsOf__Copy_ {
  files: Array<_File_Copy_>
  structures: _Structures_Program_
}

function readingsOf__Copy({
  files,
  structures
}: _Api___readingsOf__Copy_): Array<_Reading_Copy_> {
  return files.flatMap((file) => {
    if (file.effect.kind !== "CHANGE" && file.effect.kind !== "RENAME") return []
    const path = file.effect.kind === "RENAME" ? file.effect.path_To : file.given.path
    const module_Structure = structures[path.slice(path.lastIndexOf(".") + 1)]
    if (module_Structure === undefined) return []
    const text_Before = file.given.text.lines.map((line) => `${line}`).join("\n")
    const text_After = file.text_Copy.lines.map((line) => `${line}`).join("\n")
    if (module_Structure.problemsOf(text_Before).length > 0 || module_Structure.problemsOf(text_After).length > 0) return []
    return [
      {
        path: file.given.path,
        reading: readOf__Structure({
          module_Structure,
          text_Before,
          text_After
        })
      }
    ]
  })
}
