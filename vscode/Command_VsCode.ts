import type * as vscode from "vscode"
import {
  mkdirSync,
  writeFileSync,
  chmodSync
} from "node:fs"
import {
  join,
  delimiter
} from "node:path"

export {
  commandWritten__Terminals,
  type _Api___commandWritten__Terminals_,
  textOf__Command,
  type _Api___textOf__Command_,
  NAME_COMMAND
}

// doctor's command in VS Code's terminals: a script named doctor, written
// where the extension keeps its own files, running doctor's program with
// Bun, as the extension runs it, its folder put first on the path of VS
// Code's terminals, every one, as VS Code puts its own code command there,
// so an agent run in one runs doctor by its name;
// doctor's program, started by the extension with the same path, finding it
// there, names it so in what it tells agents. Not on Windows, which runs no
// shell script, nor is it a goal

interface _Api___commandWritten__Terminals_ {
  dir_Command: string
  path_Program: string
  collection: vscode.EnvironmentVariableCollection
}

function commandWritten__Terminals({
  dir_Command,
  path_Program,
  collection
}: _Api___commandWritten__Terminals_): void {
  mkdirSync(
    dir_Command,
    {
      recursive: true
    }
  )
  const path_Command = join(
    dir_Command,
    NAME_COMMAND
  )
  writeFileSync(
    path_Command,
    textOf__Command({
      path_Program
    })
  )
  chmodSync(
    path_Command,
    0o755
  )
  collection.description = "Puts doctor's command first on the path of VS Code's terminals, so an agent run in one runs doctor by its name."
  collection.prepend(
    "PATH",
    `${dir_Command}${delimiter}`
  )
}

interface _Api___textOf__Command_ {
  path_Program: string
}

// the script: Bun running doctor's program, its path quoted for the shell,
// with whatever it's given
function textOf__Command({
  path_Program
}: _Api___textOf__Command_): string {
  return `#!/bin/sh\nexec bun '${path_Program.replaceAll("'", "'\\''")}' "$@"\n`
}

const NAME_COMMAND = "doctor"
