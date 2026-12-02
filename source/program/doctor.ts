import { resolve } from "node:path"
import { parseArgs } from "node:util"
import {
  commandOf__Doctor,
  filesOf__Project,
  pathFirstOf__Files,
  openedOf__Program,
  endpointOf__Program,
  addressesOf__Program,
  endpointOf__Folder,
  dirOf__Copies,
  checkedOf__Project,
  heldOf__Project,
  readyOf__Hold,
  WORDS_HELD,
  CODE_EXIT__HELD,
  type _Answer_Open_,
  type _Program_
} from "./index.ts"

const COMMAND_DOCTOR = commandOf__Doctor()

const USAGE = `doctor, the agent's side. Working through it is a loop: run \`${COMMAND_DOCTOR} wait\`, do what its "next" says, and wait again.

  ${COMMAND_DOCTOR} wait [--for <seconds>] [--task <id>]
      wait for a job: 50 seconds, or as long as you say, up to 3600; longer if
      your harness backgrounds a long command and wakes you when it ends;
      --task, only that task's jobs
  ${COMMAND_DOCTOR} take [--task <id>]
      take a job now, if one's queued
  ${COMMAND_DOCTOR} ask <job> "<question>" (--request <id> | --proposal <id> | --file <path> | --task <id>)
      ask the person something you need their word on, keeping the job: on
      one of the job's requests, one of the task's proposals, one of its
      files, or the task as a whole, always said; answered at once with the
      question's id; whatever doctor next tells you of the job gives each of
      its questions as it stands, under "questions", its answer with it once
      there is one
  ${COMMAND_DOCTOR} wait <job> [<question>] [--for <seconds>]
      wait for the person's answer to that question, or to every open one of
      the job's, when you can't go on without it: 50 seconds, or as long as
      you say, up to 3600
  ${COMMAND_DOCTOR} check <job> ["<note>"]
      take a job you're offered, which gives you a working copy of the project
      to change, then check in on it between big steps: says if it's been
      stopped; the note, what you're doing
  ${COMMAND_DOCTOR} changes <job> [<file>]
      what you've changed in your copy, by lines, numbered, and how to hand
      it back; with your proposals' file, the units you read your changes
      as, each step of one read in steps, and the edits inside each move it
      says, numbered too
  ${COMMAND_DOCTOR} verify <job> <file>
      check how you've grouped your changes into proposals, written as JSON
      to a file outside your copy, or - to read it from standard input
  ${COMMAND_DOCTOR} preview <job> <file>
      how the proposals in the file will be drawn for review: each file's
      frames, the proposals in each, yours and the task's, and what each
      change does
  ${COMMAND_DOCTOR} done <job> <file>
      hand a job back as the file says, checked again: its changes grouped
      into proposals, a note to each request a proposal answers, and why
      nothing needs to change for each request that needs nothing

Every answer is one line of JSON with "next", the step to take.

And the person's: ${COMMAND_DOCTOR} open [folder] [--file <path>] [--port <port>] [--json]
      open doctor on a project, its folder or this one, serving its editor;
      --json, saying how it went as one line of JSON, as VS Code reads it`

const {
  values,
  positionals
} = parseArgs({
  args: process.argv.slice(2),
  options: {
    file: {
      type: "string"
    },
    port: {
      type: "string"
    },
    json: {
      type: "boolean"
    },
    for: {
      type: "string"
    },
    task: {
      type: "string"
    },
    request: {
      type: "string"
    },
    proposal: {
      type: "string"
    }
  },
  allowPositionals: true
})
const [
  command,
  first,
  second,
  third
] = positionals
const isJob = first !== undefined && (command === "check" || command === "changes" || (command === "verify" && second !== undefined) || (command === "preview" && second !== undefined) || command === "done" || (command === "ask" && second !== undefined))

if (command === "open") {
  const dir_Project = resolve(first ?? ".")
  const told = (
    answer_Open: _Answer_Open_,
    words: string
  ) => console.log(values.json === true ? JSON.stringify(answer_Open) : words)
  const checked = await checkedOf__Project({
    dir_Project
  })
  if (checked.kind === "REFUSED") {
    told(
      {
        kind: "REFUSED",
        why: checked.why
      },
      `doctor won't open: ${checked.why}.`
    )
    process.exit(1)
  }
  const files = await filesOf__Project({
    dir_Project
  })
  const path_Shown = values.file ?? pathFirstOf__Files({
    files
  })
  if (path_Shown === undefined) {
    told(
      {
        kind: "REFUSED",
        why: `there's no text file in ${dir_Project} to open`
      },
      `There's no text file in ${dir_Project} to open.`
    )
    process.exit(1)
  }
  const opened = async (): Promise<_Program_> => {
    for (;;) {
      const held = await heldOf__Project({
        dir_Project
      })
      if (held.kind === "HELD") {
        const ready = await readyOf__Hold({
          port: held.port
        })
        if (ready.kind === "OPEN") {
          told(
            {
              kind: "HELD",
              endpoint: ready.endpoint
            },
            `${WORDS_HELD} on ${dir_Project}, as process ${held.pid}: ${ready.endpoint.address}?token=${ready.endpoint.token_Page}`
          )
          process.exit(CODE_EXIT__HELD)
        }
        continue
      }
      const program = await openedOf__Program({
        dir_Project,
        files,
        path_First: path_Shown,
        dir_Copies: dirOf__Copies({
          dir_Project
        }),
        port: Number(values.port ?? "0")
      }).catch((error: unknown) => {
        if (error instanceof Error && error.message.startsWith(WORDS_HELD)) return undefined
        throw error
      })
      if (program !== undefined) return program
    }
  }
  const program = await opened()
  const addresses = addressesOf__Program({
    program,
    uri_Proxy: process.env["VSCODE_PROXY_URI"]
  })
  told(
    {
      kind: "OPEN",
      endpoint: endpointOf__Program({
        program
      })
    },
    [
      `doctor's open on ${dir_Project}, showing ${path_Shown}:`,
      ...addresses.page_Proxied === undefined
        ? [`  ${addresses.page}`]
        : [
          `  ${addresses.page_Proxied}`,
          `  (through code-server; inside its container, ${addresses.page})`
        ],
      `To point an agent at it, open Claude Code or agy in ${dir_Project}, and ask it to run \`${program.command_Agent} help\` and do as it says.`
    ].join("\n")
  )
  process.on(
    "SIGINT",
    () => {
      program.stop().then(() => process.exit(0))
    }
  )
} else if (command === "wait" || command === "take" || isJob) {
  const endpoint = await endpointOf__Folder({
    dir: process.cwd()
  })
  if (endpoint === undefined) {
    console.log(JSON.stringify({
      kind: "NO_DOCTOR",
      next: "doctor isn't open on this project: tell the person, and stop."
    }))
    process.exit(1)
  }
  const query = new URLSearchParams()
  if (values.for !== undefined) {
    query.set(
      "for",
      values.for
    )
  }
  if (values.task !== undefined) {
    query.set(
      "task",
      values.task
    )
  }
  const path_Grouping = command === "verify" || command === "preview" || command === "changes" || command === "done" ? second : undefined
  const text_Grouping = path_Grouping === undefined ? undefined : path_Grouping === "-" ? await Bun.stdin.text() : await Bun.file(path_Grouping).text().catch(() => undefined)
  if (path_Grouping !== undefined && text_Grouping === undefined) {
    console.log(JSON.stringify({
      kind: "REFUSED",
      issues: [`there's no file ${path_Grouping}`],
      next: "Write your proposals as JSON to a file outside your copy, and give its path."
    }))
    process.exit(1)
  }
  const grouping: unknown = text_Grouping === undefined ? {} : await Promise.resolve().then(() => JSON.parse(text_Grouping)).catch(() => undefined)
  if (grouping === undefined || typeof grouping !== "object" || grouping === null || Array.isArray(grouping)) {
    console.log(JSON.stringify({
      kind: "REFUSED",
      issues: [`${path_Grouping} isn't a JSON object`],
      next: `Write your proposals as one JSON object, as \`${COMMAND_DOCTOR} changes <job>\` says, and try again.`
    }))
    process.exit(1)
  }
  const isPosted = isJob
  const isWaitedOn = command === "wait" && first !== undefined
  if (isWaitedOn && second !== undefined) {
    query.set(
      "question",
      second
    )
  }
  const path = isPosted
    ? `agent/job/${encodeURIComponent(first ?? "")}/${command}`
    : isWaitedOn
      ? `agent/job/${encodeURIComponent(first ?? "")}/wait?${query}`
      : `agent/${command}?${query}`
  try {
    const response = await fetch(
      `${endpoint.address}${path}`,
      {
        method: isPosted ? "POST" : "GET",
        timeout: false,
        headers: {
          "authorization": `Bearer ${endpoint.token_Agent}`,
          "content-type": "application/json"
        },
        ...isPosted
          ? {
            body: JSON.stringify(command === "ask"
              ? {
                question: second ?? "",
                request: values.request ?? "",
                proposal: values.proposal ?? "",
                file: values.file ?? "",
                task: values.task ?? ""
              }
              : {
                ...grouping,
                note: command === "check" ? second ?? "" : ""
              })
          }
          : {}
      }
    )
    console.log(JSON.stringify(await response.json()))
    if (!response.ok) process.exitCode = 1
  } catch {
    console.log(JSON.stringify({
      kind: "NO_DOCTOR",
      next: "doctor isn't answering: tell the person, and stop."
    }))
    process.exitCode = 1
  }
} else {
  console.log(USAGE)
  if (command !== "help") process.exitCode = 1
}
