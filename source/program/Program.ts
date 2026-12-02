import {
  basename,
  dirname,
  join
} from "node:path"
import {
  mkdir,
  readFile,
  rename,
  rm,
  writeFile,
  readdir
} from "node:fs/promises"
import type {
  Server,
  ServerWebSocket
} from "bun"
import {
  textOf__File,
  fileOf__Text,
  versionOf__Text,
  isSame__File,
  mergedOf__Texts,
  flatOf__Text,
  renamesOf__Files
} from "../core/documents/index.ts"
import { _Watcher_Project_ } from "./Watcher_Project.ts"
import {
  _Lock_Project_,
  isListening__Lock,
  readyOf__Lock
} from "./Lock_Project.ts"
import {
  _Shell_,
  type _State_Shell_,
  type _Message_Page_,
  type __BASE_Message_Page_,
  type _Message_Shell_,
  type _Job_Shell_,
  type _File_Copy_,
  type _Unplaceable_Copy_,
  type _Mailbox_Shell_,
  type _Effect_Shell_,
  type _Model_Shell_,
  savedOf__Model_Shell,
  checkedOf__Saved_Shell,
  modelOf__Saved_Shell
} from "../core/shell/index.ts"
import {
  _Agent_,
  answerOf__Refused,
  SECONDS_WAIT,
  commandOf__Wait,
  ANSWER_CLOSED,
  answerOf__NothingYet,
  commandOf__Wait__Job,
  answerOf__Stopped,
  answerOf__Answered,
  answerOf__Unanswered,
  SECONDS_WAIT_MOST,
  type _From_Wait_,
  type _Kind_Call_,
  type _Copy_Agent_,
  type _Answer_Agent_,
  type _Question_Said_
} from "../agent/protocol/index.ts"
import {
  checkedOf__Project,
  copiedOf__Job,
  readOf__Copy,
  isThere,
  removedOf__Copy
} from "./Copy_Program.ts"

export {
  _Program_,
  type _Api__Program_,
  type _Wait_Disk_,
  type _Data_Socket_,
  type _Built_Page_,
  type _File_Page_,
  type _Api___heard__Program_,
  type _Api___sent__Program_,
  handle__Message_Page,
  type _Api___handle__Message_Page_,
  type _HandlerMap__Message_Page_,
  HANDLERMAP__MESSAGE_PAGE,
  type _Api___waited__Program_,
  type _Api___offeredOf__Program_,
  type _Api___called__Program_,
  responseOf__Answer,
  type _Api___responseOf__Answer_,
  secondsOf__Wait,
  type _Endpoint_Program_,
  openedOf__Program,
  type _Api___openedOf__Program_,
  claimedOf__Project,
  type _Api___claimedOf__Project_,
  type _Claim_Project_,
  type _CLAIMED_Claim_Project_,
  heldOf__Project,
  type _Api___heldOf__Project_,
  holdOf__Lock,
  type _Api___holdOf__Lock_,
  type _Hold_Project_,
  type __BASE_Hold_Project_,
  type _FREE_Hold_Project_,
  type _HELD_Hold_Project_,
  isAlive__Process,
  type _Api___isAlive__Process_,
  endpointOf__Program,
  type _Api___endpointOf__Program_,
  readyOf__Hold,
  type _Api___readyOf__Hold_,
  type _Ready_Hold_,
  type __BASE_Ready_Hold_,
  type _OPEN_Ready_Hold_,
  type _GONE_Ready_Hold_,
  type _Answer_Open_,
  type __BASE_Answer_Open_,
  type _REFUSED_Answer_Open_,
  type _HELD_Answer_Open_,
  type _OPEN_Answer_Open_,
  filesOf__Project,
  type _Api___filesOf__Project_,
  pathFirstOf__Files,
  type _Api___pathFirstOf__Files_,
  builtOf__Page,
  type _Api___builtOf__Page_,
  tokenOf,
  addressesOf__Program,
  type _Api___addressesOf__Program_,
  type _Addresses_Program_,
  commandOf__Doctor,
  endpointOf__Folder,
  type _Api___endpointOf__Folder_,
  DIR_DOCTOR,
  NAME_ENDPOINT,
  NAME_LOCK,
  WORDS_HELD,
  CODE_EXIT__HELD
}

class _Program_ {
  dir_Project: string
  files: Array<string>
  page_Built: _Built_Page_
  token_Page: string
  token_Agent: string
  command_Agent: string
  dir_Copies: string
  openings: Set<Promise<void>>
  texts_Disk: Map<string, string>
  writing: Promise<void>
  paths_Queued: Set<string>
  waits_Disk: Map<string, _Wait_Disk_>
  watcher: _Watcher_Project_
  wakers: Array<() => void>
  isClosing: boolean
  isQueued_State: boolean
  count_Told: number
  mailbox: _Mailbox_Shell_
  shell: _Shell_
  agent: _Agent_
  path_First: string
  sockets: Set<ServerWebSocket<_Data_Socket_>>
  server: Server<_Data_Socket_>
  lock: _Lock_Project_

  constructor({
    dir_Project,
    files,
    model_Shell,
    path_First,
    page_Built,
    token_Page,
    token_Agent,
    command_Agent,
    dir_Copies,
    port,
    lock
  }: _Api__Program_) {
    this.dir_Project = dir_Project
    this.files = files
    this.page_Built = page_Built
    this.token_Page = token_Page
    this.token_Agent = token_Agent
    this.command_Agent = command_Agent
    this.dir_Copies = dir_Copies
    this.openings = new Set()
    this.texts_Disk = new Map()
    this.writing = Promise.resolve()
    this.paths_Queued = new Set()
    this.waits_Disk = new Map()
    this.watcher = new _Watcher_Project_({
      dir_Project: this.dir_Project,
      quieted: () => this.quieted()
    })
    this.wakers = []
    this.isClosing = false
    this.mailbox = {
      waits: 0,
      called: 0,
      waits_Job: []
    }
    this.isQueued_State = false
    this.count_Told = 0
    this.shell = new _Shell_({
      model_Shell,
      clock: () => Date.now(),
      observers: [
        {
          changed: (state_Shell) => this.told(state_Shell),
          effected: (effect_Shell) => this.effected(effect_Shell)
        }
      ]
    })
    this.agent = new _Agent_({
      modelOf: () => this.shell.model_Shell,
      observers: [
        {
          sent: (command_Shell) => this.shell.handle(command_Shell)
        }
      ]
    })
    this.path_First = path_First
    this.sockets = new Set()
    this.server = Bun.serve({
      hostname: "127.0.0.1",
      port,
      fetch: (request) => this.fetched(request),
      websocket: {
        open: (socket) => this.connected(socket),
        message: (socket, data) => this.heard({
          socket,
          data: String(data)
        }),
        close: (socket) => {
          this.sockets.delete(socket)
        }
      }
    })
    this.lock = lock
  }

  fetched(
    request: Request
  ): Response | Promise<Response> | undefined {
    const url = new URL(request.url)
    if (url.pathname.startsWith("/agent/")) return this.answered(request)
    if (url.pathname === "/page/files") return this.listed(request)
    const name = url.pathname.slice(url.pathname.lastIndexOf("/") + 1)
    if (name === "socket") {
      if (url.searchParams.get("token") !== this.token_Page) {
        return new Response(
          "Not this page's.",
          {
            status: 403
          }
        )
      }
      return this.server.upgrade(
        request,
        {
          data: {
            count_Edit: 0
          }
        }
      )
        ? undefined
        : new Response(
          "Not a socket.",
          {
            status: 400
          }
        )
    }
    const file_Page = this.page_Built.files.find((file) => file.name === (name === "" ? "index.html" : name))
    return file_Page === undefined
      ? new Response(
        "Not here.",
        {
          status: 404
        }
      )
      : new Response(
        file_Page.contents,
        {
          headers: {
            "content-type": file_Page.type
          }
        }
      )
  }

  answered(
    request: Request
  ): Response | Promise<Response> {
    const url = new URL(request.url)
    if (request.headers.get("authorization") !== `Bearer ${this.token_Agent}`) {
      return responseOf__Answer({
        answer_Agent: answerOf__Refused({
          issues: ["that isn't this project's agent token: run the command from inside the project"],
          command_Agent: this.command_Agent
        }),
        status: 401
      })
    }
    this.mailboxed({
      waits: this.mailbox.waits,
      called: Date.now(),
      waits_Job: this.mailbox.waits_Job
    })
    const id_Task = url.searchParams.get("task")
    const from: _From_Wait_ = id_Task === null
      ? {
        kind: "ANY"
      }
      : {
        kind: "TASK",
        id_Task
      }
    const route = `${request.method} ${url.pathname}`
    if (route === "GET /agent/wait") {
      return this.waited({
        request,
        from,
        seconds: secondsOf__Wait(url.searchParams.get("for"))
      })
    }
    if (route === "GET /agent/take") {
      const command_Wait = commandOf__Wait({
        command_Agent: this.command_Agent,
        seconds: SECONDS_WAIT,
        from
      })
      return responseOf__Answer({
        answer_Agent: this.offeredOf({
          from,
          at: Date.now(),
          command_Wait
        }) ?? answerOf__NothingYet({
          command_Wait
        }),
        status: 200
      })
    }
    const job_Waited = url.pathname.match(/^\/agent\/job\/([^/]+)\/wait$/)
    if (request.method === "GET" && job_Waited !== null) {
      return this.waitedOn({
        request,
        id_Job: job_Waited[1] ?? "",
        id_Question: url.searchParams.get("question") ?? "",
        seconds: secondsOf__Wait(url.searchParams.get("for"))
      })
    }
    const call = url.pathname.match(/^\/agent\/job\/([^/]+)\/([a-z]+)$/)
    const kind_Call = CALLMAP__WORD[call?.[2] ?? ""]
    if (request.method === "POST" && call !== null && kind_Call !== undefined) {
      return this.called({
        request,
        id_Job: call[1] ?? "",
        kind_Call
      })
    }
    return responseOf__Answer({
      answer_Agent: answerOf__Refused({
        issues: [`there's no ${route}`],
        command_Agent: this.command_Agent
      }),
      status: 404
    })
  }

  listed(
    request: Request
  ): Response {
    if (request.headers.get("authorization") !== `Bearer ${this.token_Page}`) {
      return new Response(
        "Not this page's.",
        {
          status: 403
        }
      )
    }
    return Response.json(this.files)
  }

  async waited({
    request,
    from,
    seconds
  }: _Api___waited__Program_): Promise<Response> {
    this.server.timeout(
      request,
      0
    )
    const command_Wait = commandOf__Wait({
      command_Agent: this.command_Agent,
      seconds,
      from
    })
    const until = Date.now() + seconds * 1000
    const gone = new Promise<void>((resolve) => request.signal.addEventListener(
      "abort",
      () => resolve()
    ))
    this.mailboxed({
      waits: this.mailbox.waits + 1,
      called: Date.now(),
      waits_Job: this.mailbox.waits_Job
    })
    try {
      for (;;) {
        if (this.isClosing) {
          return responseOf__Answer({
            answer_Agent: ANSWER_CLOSED,
            status: 200
          })
        }
        if (request.signal.aborted) {
          return new Response(
            null,
            {
              status: 499
            }
          )
        }
        const at = Date.now()
        const answer_Offer = this.offeredOf({
          from,
          at,
          command_Wait
        })
        if (answer_Offer !== undefined) {
          return responseOf__Answer({
            answer_Agent: answer_Offer,
            status: 200
          })
        }
        const left = until - at
        if (left <= 0) {
          return responseOf__Answer({
            answer_Agent: answerOf__NothingYet({
              command_Wait
            }),
            status: 200
          })
        }
        await Promise.race([
          new Promise<void>((resolve) => this.wakers.push(resolve)),
          gone,
          Bun.sleep(Math.min(
            left,
            ...this.agent.lapsesAfter(at).map((at_Lapse) => at_Lapse - at)
          ))
        ])
      }
    } finally {
      this.mailboxed({
        waits: Math.max(
          0,
          this.mailbox.waits - 1
        ),
        called: Date.now(),
        waits_Job: this.mailbox.waits_Job
      })
    }
  }

  async waitedOn({
    request,
    id_Job,
    id_Question,
    seconds
  }: _Api___waitedOn__Program_): Promise<Response> {
    this.server.timeout(
      request,
      0
    )
    const command_Wait = commandOf__Wait__Job({
      command_Agent: this.command_Agent,
      seconds,
      id_Job,
      id_Question
    })
    const until = Date.now() + seconds * 1000
    const gone = new Promise<void>((resolve) => request.signal.addEventListener(
      "abort",
      () => resolve()
    ))
    this.shell.handle({
      kind: "HEAR",
      id_Job
    })
    this.mailboxed({
      ...this.mailbox,
      waits_Job: [
        ...this.mailbox.waits_Job,
        id_Job
      ]
    })
    try {
      for (;;) {
        if (this.isClosing) {
          return responseOf__Answer({
            answer_Agent: ANSWER_CLOSED,
            status: 200
          })
        }
        if (request.signal.aborted) {
          return new Response(
            null,
            {
              status: 499
            }
          )
        }
        const job_Shell = this.shell.jobOf(id_Job)
        if (job_Shell === undefined || job_Shell.state.kind !== "BEING_WORKED_ON") {
          return responseOf__Answer({
            answer_Agent: job_Shell?.state.kind === "CANCELLED"
              ? answerOf__Stopped({
                id_Job,
                command_Agent: this.command_Agent
              })
              : answerOf__Refused({
                issues: [`job ${id_Job} isn't being worked on, so nothing's waited for`],
                command_Agent: this.command_Agent
              }),
            status: 200
          })
        }
        const questions = this.agent.questionsOf(id_Job)
        if (id_Question !== "" && !questions.some((question) => question.id === id_Question)) {
          return responseOf__Answer({
            answer_Agent: answerOf__Refused({
              issues: [questions.length === 0 ? `job ${id_Job} has asked nothing, so nothing's waited for` : `question ${id_Question} isn't job ${id_Job}'s: its questions are ${questions.map((question) => question.id).join(", ")}`],
              command_Agent: this.command_Agent
            }),
            status: 200
          })
        }
        if (!questions.some((question) => question.kind === "OPEN" && (id_Question === "" || question.id === id_Question))) {
          return responseOf__Answer({
            answer_Agent: answerOf__Answered({
              id_Job,
              questions
            }),
            status: 200
          })
        }
        const left = until - Date.now()
        if (left <= 0) {
          return responseOf__Answer({
            answer_Agent: answerOf__Unanswered({
              command_Wait
            }),
            status: 200
          })
        }
        await Promise.race([
          new Promise<void>((resolve) => this.wakers.push(resolve)),
          gone,
          Bun.sleep(left)
        ])
      }
    } finally {
      this.shell.handle({
        kind: "HEAR",
        id_Job
      })
      const index = this.mailbox.waits_Job.indexOf(id_Job)
      this.mailboxed({
        ...this.mailbox,
        waits_Job: this.mailbox.waits_Job.filter((_id, index_Each) => index_Each !== index)
      })
    }
  }


  offeredOf({
    from,
    at,
    command_Wait
  }: _Api___offeredOf__Program_): _Answer_Agent_ | undefined {
    const answer_Agent = this.agent.offeredOf({
      from,
      at,
      command_Agent: this.command_Agent,
      command_Wait
    })
    if (answer_Agent !== undefined) this.woken()
    return answer_Agent
  }

  async called({
    request,
    id_Job,
    kind_Call
  }: _Api___called__Program_): Promise<Response> {
    const body: unknown = await request.json().catch(() => ({}))
    const note = typeof body === "object" && body !== null && "note" in body && typeof body.note === "string" ? body.note : ""
    const job_Shell = this.shell.jobOf(id_Job)
    if (job_Shell === undefined) {
      return responseOf__Answer({
        answer_Agent: answerOf__Refused({
          issues: [`there's no job ${id_Job}`],
          command_Agent: this.command_Agent
        }),
        status: 409
      })
    }
    const copy = kind_Call !== "CHECK" && kind_Call !== "ASK" && job_Shell.state.kind === "BEING_WORKED_ON"
      ? await this.read(job_Shell)
      : this.copyOf(job_Shell)
    const answered = this.agent.called({
      kind_Call,
      id_Job,
      note,
      said: body,
      copy,
      clashesOf: (landing) => this.shell.clashesOf({
        id_Task: job_Shell.id_Task,
        landing
      }),
      at: Date.now(),
      command_Agent: this.command_Agent
    })
    const answer_Agent = answered.kind === "TAKEN"
      ? await this.copied(id_Job).then(
        () => answered,
        (error: unknown): _Answer_Agent_ => ({
          kind: "TAKEN",
          copy: "",
          next: `Job ${id_Job}'s yours, but doctor couldn't make your working copy: ${error instanceof Error ? error.message : String(error)}. Change no file; check in between big steps, and when it's done say, for each request, what you'd change and why, or why nothing needs to, under "nothing" in a file, as \`${this.command_Agent} changes ${id_Job}\` says, and hand back with \`${this.command_Agent} done ${id_Job} <file>\`.`
        })
      )
      : answered
    return responseOf__Job({
      answer_Agent,
      questions: this.agent.questionsOf(id_Job),
      status: answer_Agent.kind === "REFUSED" ? 409 : 200
    })
  }

  copyOf(
    job_Shell: _Job_Shell_
  ): _Copy_Agent_ {
    return {
      path: join(this.dir_Copies, job_Shell.id_Task),
      files: [],
      unplaceables: []
    }
  }

  async copied(
    id_Job: string
  ): Promise<void> {
    const job_Shell = this.shell.jobOf(id_Job)
    if (job_Shell === undefined || job_Shell.state.kind !== "BEING_WORKED_ON") return
    await copiedOf__Job({
      dir_Project: this.dir_Project,
      dir_Copy: join(this.dir_Copies, job_Shell.id_Task),
      documents: this.shell.state().documents.map((document) => ({
        path: document.path,
        text: textOf__File({
          text: document.text,
          ending: document.ending
        }),
        isPresent: document.isPresent
      })),
      quietOf: (path) => this.watcher.quietOf(path),
      givens: job_Shell.state.givens,
      id_Job,
      text_Endpoint: await Bun.file(join(this.dir_Project, DIR_DOCTOR, NAME_ENDPOINT)).text()
    })
  }

  async read(
    job_Shell: _Job_Shell_
  ): Promise<_Copy_Agent_> {
    const givens = job_Shell.state.kind === "BEING_WORKED_ON" ? job_Shell.state.givens : []
    const dir_Copy = join(this.dir_Copies, job_Shell.id_Task)
    const read_Copy = await readOf__Copy({
      dir_Copy
    })
    const files: Array<_File_Copy_> = []
    const unplaceables: Array<_Unplaceable_Copy_> = [...read_Copy.unplaceds]
    for (const changed of read_Copy.changeds) {
      const effect = changed.effect
      if (effect.kind === "RENAME" && (this.files.includes(effect.path_To) || (this.shell.isKept(effect.path_To) && this.shell.documentOf(effect.path_To).isPresent) || await isThere({
        path: join(this.dir_Project, effect.path_To)
      }))) {
        unplaceables.push({
          path: changed.path,
          why: `was renamed to ${effect.path_To} in your copy, but the project has a file there: doctor can't rename it over that`
        })
        continue
      }
      const file_Copy = fileOf__Text({
        text_File: changed.text_Copy
      })
      const text_Copy = file_Copy.text
      const given = givens.find((given_Each) => given_Each.path === changed.path)
      if (given !== undefined) {
        files.push({
          given,
          effect: changed.effect,
          text_Copy
        })
        continue
      }
      const isMade = changed.effect.kind === "MAKE"
      if (isMade && !this.shell.isKept(changed.path) && !await isThere({
        path: join(this.dir_Project, changed.path)
      })) {
        this.shell.handle({
          kind: "OPEN_DOCUMENT",
          path: changed.path,
          text: fileOf__Text({
            text_File: ""
          }).text,
          ending: file_Copy.ending,
          isPresent: false
        })
      }
      const file_Given = fileOf__Text({
        text_File: changed.text_Given
      })
      if (!isMade && this.files.includes(changed.path) && !this.shell.isKept(changed.path)) {
        const text_Disk = await this.textOn(changed.path)
        this.texts_Disk.set(
          changed.path,
          changed.text_Given
        )
        this.shell.handle({
          kind: "OPEN_DOCUMENT",
          path: changed.path,
          text: file_Given.text,
          ending: file_Given.ending,
          isPresent: true
        })
        if (text_Disk !== undefined && text_Disk !== changed.text_Given) {
          const file_Disk = fileOf__Text({
            text_File: text_Disk
          })
          this.texts_Disk.set(
            changed.path,
            text_Disk
          )
          this.shell.handle({
            kind: "READ_FILE",
            path: changed.path,
            text: file_Disk.text,
            ending: file_Disk.ending
          })
        }
      }
      const document = this.shell.isKept(changed.path) ? this.shell.documentOf(changed.path) : undefined
      const text_Given = file_Given.text
      const version_Given = versionOf__Text({
        text_Model: text_Given
      })
      const isTraced = document !== undefined && (document.version === version_Given || document.edits.some((edit) => edit.version_From === version_Given))
      if (document === undefined || document.isPresent === isMade || !isTraced) {
        unplaceables.push({
          path: changed.path,
          why: isMade
            ? "was made in your copy, but the project has one there now: doctor can't place yours over it"
            : document === undefined
              ? "isn't one of the files doctor lists for the project"
              : !document.isPresent
                ? "has been deleted in the project since your copy was made: doctor can't place your changes on it"
                : "has changed in the project since your copy was made, by more than doctor keeps track of: doctor can't place your changes on it"
        })
        continue
      }
      files.push({
        given: {
          path: changed.path,
          version: version_Given,
          text_Document: text_Given,
          ending: document.ending,
          proposed: [],
          sources: [],
          text: text_Given,
          isPresent: !isMade,
          frames: []
        },
        effect: changed.effect,
        text_Copy
      })
    }
    return {
      path: dir_Copy,
      files,
      unplaceables
    }
  }

  woken(): void {
    const wakers = this.wakers
    this.wakers = []
    for (const wake of wakers) wake()
  }

  connected(
    socket: ServerWebSocket<_Data_Socket_>
  ): void {
    this.sockets.add(socket)
    this.sent({
      socket,
      state_Shell: this.shell.state()
    })
  }

  async kept(
    path: string
  ): Promise<void> {
    if (this.shell.isKept(path)) return
    const text_File = await this.textOf(path)
    const file = fileOf__Text({
      text_File
    })
    if (this.shell.isKept(path)) return
    this.texts_Disk.set(
      path,
      text_File
    )
    this.shell.handle({
      kind: "OPEN_DOCUMENT",
      path,
      text: file.text,
      ending: file.ending,
      isPresent: true
    })
  }

  async textOf(
    path: string
  ): Promise<string> {
    return await Bun.file(join(this.dir_Project, path)).text()
  }

  heard({
    socket,
    data
  }: _Api___heard__Program_): void {
    if (!this.sockets.has(socket)) return
    try {
      const message_Page: _Message_Page_ = JSON.parse(data)
      handle__Message_Page({
        program: this,
        socket,
        message_Page
      })
    } catch (error) {
      console.error("doctor couldn't take a page's message:", error)
    }
  }

  told(
    state_Shell: _State_Shell_
  ): void {
    this.count_Told = this.count_Told + 1
    this.changed(state_Shell)
    this.stateQueued()
    this.woken()
    for (const socket of this.sockets) {
      this.sent({
        socket,
        state_Shell
      })
    }
  }

  stateQueued(): void {
    if (this.isQueued_State) return
    this.isQueued_State = true
    this.writing = this.writing
      .then(async () => {
        this.isQueued_State = false
        const text_State = JSON.stringify(savedOf__Model_Shell({
          model_Shell: this.shell.model_Shell
        }))
        const checked = checkedOf__Saved_Shell({
          value: JSON.parse(text_State),
          path: "saved"
        })
        if (checked.kind === "INVALID") {
          console.error([
            "doctor's own state fails the check it'd be read back by, so it keeps the state it last wrote:",
            ...checked.issues.slice(0, 5).map((issue) => `  ${issue}`),
            ...checked.issues.length > 5 ? [`  and ${checked.issues.length - 5} more`] : []
          ].join("\n"))
          return
        }
        const path_Writing = join(this.dir_Project, DIR_DOCTOR, `${tokenOf()}.writing`)
        await writeFile(
          path_Writing,
          text_State
        )
        await rename(
          path_Writing,
          join(this.dir_Project, DIR_DOCTOR, NAME_STATE)
        )
      })
      .catch((error: unknown) => console.error("doctor couldn't keep its state:", error))
  }

  restored(): void {
    for (const document of this.shell.model_Shell.model_Documents.documents) {
      if (!document.isPresent) continue
      if (!this.files.includes(document.path)) {
        this.shell.handle({
          kind: "DELETE_FILE",
          path: document.path
        })
        continue
      }
      this.texts_Disk.set(
        document.path,
        textOf__File({
          text: document.text,
          ending: document.ending
        })
      )
      this.queued(document.path)
    }
  }

  effected(
    effect_Shell: _Effect_Shell_
  ): void {
    if (effect_Shell.kind !== "ENDED") return
    this.writing = this.writing
      .then(() => removedOf__Copy({
        dir_Project: this.dir_Project,
        dir_Copy: join(this.dir_Copies, effect_Shell.id_Task)
      }))
      .catch((error: unknown) => console.error(`doctor couldn't take away ${effect_Shell.id_Task}'s copy:`, error))
  }

  sent({
    socket,
    state_Shell
  }: _Api___sent__Program_): void {
    const message_Shell: _Message_Shell_ = {
      kind: "STATE",
      state_Shell,
      files: this.files,
      mailbox: this.mailbox,
      at: Date.now(),
      path_First: this.pathFirst(),
      count_Edit: socket.data.count_Edit
    }
    socket.send(JSON.stringify(message_Shell))
  }

  mailboxed(
    mailbox: _Mailbox_Shell_
  ): void {
    this.mailbox = mailbox
    const message_Shell: _Message_Shell_ = {
      kind: "MAILBOX",
      mailbox
    }
    for (const socket of this.sockets) socket.send(JSON.stringify(message_Shell))
  }

  pathFirst(): string {
    return this.files.includes(this.path_First)
      ? this.path_First
      : pathFirstOf__Files({
        files: this.files
      }) ?? this.path_First
  }

  changed(
    state_Shell: _State_Shell_
  ): void {
    for (const document of state_Shell.documents) {
      const text_Disk = this.texts_Disk.get(document.path)
      if (document.isPresent
        ? text_Disk !== undefined && isSame__File({
          text: document.text,
          ending: document.ending,
          text_File: text_Disk
        })
        : text_Disk === undefined) continue
      this.queued(document.path)
    }
  }

  queued(
    path: string
  ): void {
    if (this.paths_Queued.has(path)) return
    this.paths_Queued.add(path)
    this.writing = this.writing
      .then(() => {
        this.paths_Queued.delete(path)
        return this.synced(path)
      })
      .catch((error: unknown) => console.error(`doctor couldn't bring ${path} up to date:`, error))
  }

  async synced(
    path: string
  ): Promise<void> {
    if (!this.shell.isKept(path)) return
    const text_Base = this.texts_Disk.get(path)
    const text_Disk = await this.textOn(path)
    if (!this.shell.documentOf(path).isPresent) {
      if (text_Disk !== undefined && text_Disk !== text_Base) return
      this.texts_Disk.delete(path)
      this.files = this.files.filter((path_Each) => path_Each !== path)
      if (text_Disk !== undefined) {
        await rm(
          join(this.dir_Project, path),
          {
            force: true
          }
        )
      }
      return
    }
    if (text_Disk === undefined && text_Base !== undefined) return
    if (text_Disk === text_Base) this.waits_Disk.delete(path)
    if (text_Disk !== undefined && text_Disk !== text_Base) {
      const wait = this.waits_Disk.get(path)
      if (wait?.text !== text_Disk) {
        this.waits_Disk.set(
          path,
          {
            text: text_Disk,
            isQuiet: false
          }
        )
        this.watcher.quietOf(path).then(() => {
          if (this.isClosing || this.waits_Disk.get(path)?.text !== text_Disk) return
          this.waits_Disk.set(
            path,
            {
              text: text_Disk,
              isQuiet: true
            }
          )
          this.queued(path)
        })
        return
      }
      if (!wait.isQuiet) return
      this.waits_Disk.delete(path)
      this.texts_Disk.set(
        path,
        text_Disk
      )
      const document_Ours = this.shell.documentOf(path)
      const file_Disk = fileOf__Text({
        text_File: text_Disk
      })
      const text_Merged = mergedOf__Texts({
        text_Base: fileOf__Text({
          text_File: text_Base ?? ""
        }).text,
        text_Ours: document_Ours.text,
        text_Theirs: file_Disk.text
      })
      if (flatOf__Text(text_Merged) !== flatOf__Text(document_Ours.text) || file_Disk.ending !== document_Ours.ending) {
        this.shell.handle({
          kind: "READ_FILE",
          path,
          text: text_Merged,
          ending: file_Disk.ending
        })
      }
    }
    const document = this.shell.documentOf(path)
    if (text_Disk !== undefined && isSame__File({
      text: document.text,
      ending: document.ending,
      text_File: text_Disk
    })) {
      this.texts_Disk.set(
        path,
        text_Disk
      )
      return
    }
    const text = textOf__File({
      text: document.text,
      ending: document.ending
    })
    const isWritten = await writtenIf__File({
      dir_Project: this.dir_Project,
      path,
      text,
      text_Expected: text_Disk
    })
    if (!isWritten) {
      this.queued(path)
      return
    }
    this.texts_Disk.set(
      path,
      text
    )
    if (!this.files.includes(path)) {
      this.files = [
        ...this.files,
        path
      ].toSorted()
    }
  }

  async textOn(
    path: string
  ): Promise<string | undefined> {
    try {
      return await this.textOf(path)
    } catch {
      return undefined
    }
  }

  async settled(): Promise<void> {
    for (;;) {
      await this.watcher.idled()
      await Promise.all(this.openings)
      const writing = this.writing
      await writing
      if (writing === this.writing && this.watcher.isIdle() && this.openings.size === 0) return
    }
  }

  quieted(): void {
    if (this.isClosing) return
    this.writing = this.writing
      .then(() => this.reconciled())
      .catch((error: unknown) => console.error("doctor couldn't look over the project's files:", error))
  }

  async reconciled(): Promise<void> {
    const files_Now = await filesOf__Project({
      dir_Project: this.dir_Project
    })
    const paths_Gone = this.files.filter((path) => !files_Now.includes(path))
    const paths_Made = files_Now.filter((path) => !this.files.includes(path))
    const mades = await Promise.all(paths_Made.map(async (path) => ({
      path,
      text: await this.textOf(path)
    })))
    const renames = renamesOf__Files({
      gones: paths_Gone.flatMap((path) => this.shell.isKept(path) && this.shell.documentOf(path).isPresent
        ? [
          {
            path,
            text: textOf__File({
              text: this.shell.documentOf(path).text,
              ending: this.shell.documentOf(path).ending
            })
          }
        ]
        : []),
      mades
    })
    this.files = files_Now
    for (const rename_Each of renames) {
      const text = mades.find((made) => made.path === rename_Each.path_To)?.text ?? ""
      this.texts_Disk.delete(rename_Each.path)
      this.texts_Disk.set(
        rename_Each.path_To,
        text
      )
      const file = fileOf__Text({
        text_File: text
      })
      this.shell.handle({
        kind: "MOVE_FILE",
        path: rename_Each.path,
        path_To: rename_Each.path_To,
        text: file.text,
        ending: file.ending
      })
    }
    for (const path of paths_Gone) {
      if (renames.some((rename_Each) => rename_Each.path === path) || !this.shell.isKept(path) || !this.shell.documentOf(path).isPresent) continue
      this.texts_Disk.delete(path)
      this.shell.handle({
        kind: "DELETE_FILE",
        path
      })
    }
    for (const document of this.shell.model_Shell.model_Documents.documents) {
      if (document.isPresent && files_Now.includes(document.path)) this.queued(document.path)
    }
    if (paths_Gone.length > 0 || paths_Made.length > 0) this.told(this.shell.state())
  }

  async stop(): Promise<void> {
    this.watcher.closed()
    this.isClosing = true
    this.woken()
    for (const socket of this.sockets) {
      socket.close(
        CODE_CLOSE__STOPPED,
        "doctor stopped"
      )
    }
    await this.server.stop()
    await this.writing
    await rm(
      join(this.dir_Project, DIR_DOCTOR, NAME_ENDPOINT),
      {
        force: true
      }
    )
    await rm(
      join(this.dir_Project, DIR_DOCTOR, NAME_LOCK),
      {
        force: true
      }
    )
    this.lock.closed()
  }
}

interface _Api__Program_ {
  dir_Project: string
  files: Array<string>
  model_Shell: _Model_Shell_
  path_First: string
  page_Built: _Built_Page_
  token_Page: string
  token_Agent: string
  command_Agent: string
  dir_Copies: string
  port: number
  lock: _Lock_Project_
}

interface _Wait_Disk_ {
  text: string
  isQuiet: boolean
}

interface _Data_Socket_ {
  count_Edit: number
}

interface _Api___heard__Program_ {
  socket: ServerWebSocket<_Data_Socket_>
  data: string
}

interface _Api___handle__Message_Page_<Kind extends _Message_Page_["kind"]> {
  program: _Program_
  socket: ServerWebSocket<_Data_Socket_>
  message_Page: Extract<
    _Message_Page_,
    __BASE_Message_Page_<Kind>
  >
}

function handle__Message_Page<Kind extends _Message_Page_["kind"]>({
  program,
  socket,
  message_Page
}: _Api___handle__Message_Page_<Kind>): void {
  const handle = HANDLERMAP__MESSAGE_PAGE[message_Page.kind]
  handle({
    program,
    socket,
    message_Page
  })
}

type _HandlerMap__Message_Page_ = {
  [Kind in _Message_Page_["kind"]]: (api_Handler: _Api___handle__Message_Page_<Kind>) => void
}

const HANDLERMAP__MESSAGE_PAGE: _HandlerMap__Message_Page_ = {
  COMMAND: ({
    program,
    socket,
    message_Page
  }) => {
    if (message_Page.command_Shell.kind === "EDIT") socket.data.count_Edit += 1
    const count_Told = program.count_Told
    const result_Shell = program.shell.handle(message_Page.command_Shell)
    if (message_Page.command_Shell.kind === "EDIT" && program.count_Told === count_Told) {
      program.sent({
        socket,
        state_Shell: program.shell.state()
      })
    }
    if (result_Shell.kind === "DONE") return
    const message_Shell: _Message_Shell_ = {
      kind: "RESULT",
      result_Shell
    }
    socket.send(JSON.stringify(message_Shell))
  },
  OPEN: ({
    program,
    message_Page
  }) => {
    if (!program.files.includes(message_Page.path)) return
    const opening = program.kept(message_Page.path).catch((error: unknown) => console.error(`doctor couldn't open ${message_Page.path}:`, error))
    program.openings.add(opening)
    opening.finally(() => program.openings.delete(opening))
  },
  ECHO: ({
    socket,
    program,
    message_Page
  }) => {
    Promise.all(program.openings).then(() => {
      const message_Shell: _Message_Shell_ = {
        kind: "ECHOED",
        id: message_Page.id
      }
      socket.send(JSON.stringify(message_Shell))
    })
  }
}

interface _Api___sent__Program_ {
  socket: ServerWebSocket<_Data_Socket_>
  state_Shell: _State_Shell_
}

interface _Api___waited__Program_ {
  request: Request
  from: _From_Wait_
  seconds: number
}

interface _Api___waitedOn__Program_ {
  request: Request
  id_Job: string
  id_Question: string
  seconds: number
}

interface _Api___offeredOf__Program_ {
  from: _From_Wait_
  at: number
  command_Wait: string
}

interface _Api___called__Program_ {
  request: Request
  id_Job: string
  kind_Call: _Kind_Call_
}

interface _CallMap__Word_ {
  [word: string]: _Kind_Call_
}

const CALLMAP__WORD: _CallMap__Word_ = {
  check: "CHECK",
  changes: "CHANGES",
  verify: "VERIFY",
  preview: "PREVIEW",
  done: "DONE",
  ask: "ASK"
}

interface _Api___responseOf__Answer_ {
  answer_Agent: _Answer_Agent_
  status: number
}

function responseOf__Answer({
  answer_Agent,
  status
}: _Api___responseOf__Answer_): Response {
  return new Response(
    JSON.stringify(answer_Agent),
    {
      status,
      headers: {
        "content-type": "application/json"
      }
    }
  )
}

interface _Api___responseOf__Job_ {
  answer_Agent: _Answer_Agent_
  questions: Array<_Question_Said_>
  status: number
}

function responseOf__Job({
  answer_Agent,
  questions,
  status
}: _Api___responseOf__Job_): Response {
  return new Response(
    JSON.stringify({
      ...answer_Agent,
      questions
    }),
    {
      status,
      headers: {
        "content-type": "application/json"
      }
    }
  )
}

function secondsOf__Wait(
  text_Seconds: string | null
): number {
  const seconds = Number(text_Seconds ?? SECONDS_WAIT)
  return Number.isFinite(seconds) && seconds >= 1 ? Math.min(Math.round(seconds), SECONDS_WAIT_MOST) : SECONDS_WAIT
}

interface _Built_Page_ {
  files: Array<_File_Page_>
}

interface _File_Page_ {
  name: string
  type: string
  contents: string | Uint8Array<ArrayBuffer>
}

interface _Endpoint_Program_ {
  address: string
  token_Page: string
  token_Agent: string
  pid: number
}

interface _Api___writtenIf__File_ {
  dir_Project: string
  path: string
  text: string
  text_Expected: string | undefined
}

async function writtenIf__File({
  dir_Project,
  path,
  text,
  text_Expected
}: _Api___writtenIf__File_): Promise<boolean> {
  const path_Writing = join(dir_Project, DIR_DOCTOR, `${tokenOf()}.writing`)
  await mkdir(
    join(dir_Project, DIR_DOCTOR),
    {
      recursive: true
    }
  )
  await writeFile(
    path_Writing,
    text
  )
  await mkdir(
    dirname(join(dir_Project, path)),
    {
      recursive: true
    }
  )
  const text_Now = await Bun.file(join(dir_Project, path)).text().catch(() => undefined)
  if (text_Now !== text_Expected) {
    await rm(
      path_Writing,
      {
        force: true
      }
    )
    return false
  }
  await rename(
    path_Writing,
    join(dir_Project, path)
  )
  return true
}

const DIR_DOCTOR = ".doctor"

const NAME_ENDPOINT = "endpoint.json"

const NAME_LOCK = "lock"

const NAME_STATE = "state.json"

const NAMES_IGNORED = [
  NAME_ENDPOINT,
  "*.writing",
  NAME_LOCK,
  NAME_STATE,
  `${NAME_STATE}.unread-*`
]

const WORDS_HELD = "doctor's already open"

const CODE_EXIT__HELD = 3

const CODE_CLOSE__STOPPED = 1001

interface _Api___openedOf__Program_ {
  dir_Project: string
  files: Array<string>
  path_First: string
  dir_Copies: string
  port: number
}

async function openedOf__Program({
  dir_Project,
  files,
  path_First,
  dir_Copies,
  port
}: _Api___openedOf__Program_): Promise<_Program_> {
  const checked = await checkedOf__Project({
    dir_Project
  })
  if (checked.kind === "REFUSED") throw new Error(checked.why)
  if (!files.includes(path_First)) throw new Error(`${path_First} isn't one of the project's files`)
  const claim = await claimedOf__Project({
    dir_Project
  })
  if (claim.kind === "HELD") throw new Error(`${WORDS_HELD} on ${dir_Project}, as process ${claim.pid}`)
  try {
    const program = new _Program_({
      dir_Project,
      files,
      model_Shell: await modelOf__Project({
        dir_Project
      }),
      path_First,
      page_Built: await builtOf__Page({
        title: basename(dir_Project)
      }),
      token_Page: tokenOf(),
      token_Agent: tokenOf(),
      command_Agent: commandOf__Doctor(),
      dir_Copies,
      port,
      lock: claim.lock
    })
    await mkdir(
      join(dir_Project, DIR_DOCTOR),
      {
        recursive: true
      }
    )
    await program.watcher.started()
    program.restored()
    const ids_Open = program.shell.model_Shell.model_Tasks.tasks.flatMap((task) => task.kind === "OPEN" ? [task.id] : [])
    for (const name of await readdir(dir_Copies).catch(() => [])) {
      if (ids_Open.includes(name)) continue
      await removedOf__Copy({
        dir_Project,
        dir_Copy: join(dir_Copies, name)
      })
    }
    const file_Ignore = Bun.file(join(dir_Project, DIR_DOCTOR, ".gitignore"))
    const text_Ignore = await file_Ignore.exists() ? await file_Ignore.text() : ""
    const names_Missing = NAMES_IGNORED.filter((name) => !text_Ignore.split("\n").includes(name))
    if (names_Missing.length > 0) await Bun.write(file_Ignore, `${text_Ignore === "" || text_Ignore.endsWith("\n") ? text_Ignore : `${text_Ignore}\n`}${names_Missing.map((name) => `${name}\n`).join("")}`)
    const endpoint_Program = endpointOf__Program({
      program
    })
    const path_Writing = join(dir_Project, DIR_DOCTOR, `${tokenOf()}.writing`)
    await writeFile(
      path_Writing,
      `${JSON.stringify(endpoint_Program, null, 2)}\n`
    )
    await rename(
      path_Writing,
      join(dir_Project, DIR_DOCTOR, NAME_ENDPOINT)
    )
    program.lock.opened(JSON.stringify(endpoint_Program))
    return program
  } catch (error) {
    await rm(
      join(dir_Project, DIR_DOCTOR, NAME_LOCK),
      {
        force: true
      }
    )
    claim.lock.closed()
    throw error
  }
}

interface _Api___modelOf__Project_ {
  dir_Project: string
}

async function modelOf__Project({
  dir_Project
}: _Api___modelOf__Project_): Promise<_Model_Shell_> {
  const model_Empty: _Model_Shell_ = {
    model_Tasks: {
      tasks: []
    },
    model_Documents: {
      documents: []
    },
    jobs: [],
    renames: [],
    bases_Edit: new Map()
  }
  const path_State = join(dir_Project, DIR_DOCTOR, NAME_STATE)
  const file_State = Bun.file(path_State)
  if (!(await file_State.exists())) return model_Empty
  const text_State = await file_State.text()
  const issues_Parse: Array<string> = []
  const saved: unknown = (() => {
    try {
      return JSON.parse(text_State)
    } catch (error) {
      issues_Parse.push(`it isn't JSON: ${error instanceof Error ? error.message : String(error)}`)
      return undefined
    }
  })()
  const checked = issues_Parse.length > 0
    ? undefined
    : modelOf__Saved_Shell({
      saved
    })
  if (checked?.kind === "VALID") return checked.value
  const issues = checked?.kind === "INVALID" ? checked.issues : issues_Parse
  const path_Aside = join(dir_Project, DIR_DOCTOR, `${NAME_STATE}.unread-${Date.now()}`)
  await rename(
    path_State,
    path_Aside
  )
  console.error([
    `doctor couldn't read the state it kept of ${dir_Project}, so it starts afresh; what it couldn't read is kept at ${path_Aside}:`,
    ...issues.slice(0, 5).map((issue) => `  ${issue}`),
    ...issues.length > 5 ? [`  and ${issues.length - 5} more`] : []
  ].join("\n"))
  return model_Empty
}

interface _Api___claimedOf__Project_ {
  dir_Project: string
}

type _Claim_Project_ = _CLAIMED_Claim_Project_ | _HELD_Hold_Project_

interface _CLAIMED_Claim_Project_ {
  kind: "CLAIMED"
  lock: _Lock_Project_
}

async function claimedOf__Project({
  dir_Project
}: _Api___claimedOf__Project_): Promise<_Claim_Project_> {
  await mkdir(
    join(dir_Project, DIR_DOCTOR),
    {
      recursive: true
    }
  )
  const path_Lock = join(dir_Project, DIR_DOCTOR, NAME_LOCK)
  const lock = new _Lock_Project_()
  for (let count_Tries = 0; count_Tries < 3; count_Tries += 1) {
    const isClaimed = await writeFile(
      path_Lock,
      `${process.pid} ${lock.listener.port}\n`,
      {
        flag: "wx"
      }
    ).then(
      () => true,
      (error: unknown) => {
        if (error instanceof Error && "code" in error && error.code === "EEXIST") return false
        throw error
      }
    )
    if (isClaimed) {
      return {
        kind: "CLAIMED",
        lock
      }
    }
    const text_Lock = await readFile(path_Lock, "utf8").catch(() => "")
    const hold = await holdOf__Lock({
      text_Lock
    })
    if (hold.kind === "HELD") {
      lock.closed()
      return hold
    }
    if (await readFile(path_Lock, "utf8").catch(() => "") === text_Lock) {
      await rm(
        path_Lock,
        {
          force: true
        }
      )
    }
  }
  lock.closed()
  throw new Error(`doctor couldn't claim ${dir_Project}: its lock kept changing`)
}

interface _Api___heldOf__Project_ {
  dir_Project: string
}

async function heldOf__Project({
  dir_Project
}: _Api___heldOf__Project_): Promise<_Hold_Project_> {
  return await holdOf__Lock({
    text_Lock: await readFile(join(dir_Project, DIR_DOCTOR, NAME_LOCK), "utf8").catch(() => "")
  })
}

interface _Api___holdOf__Lock_ {
  text_Lock: string
}

type _Hold_Project_ = _FREE_Hold_Project_ | _HELD_Hold_Project_

interface __BASE_Hold_Project_<Kind extends string> {
  kind: Kind
}

interface _FREE_Hold_Project_ extends __BASE_Hold_Project_<"FREE"> {}

interface _HELD_Hold_Project_ extends __BASE_Hold_Project_<"HELD"> {
  pid: number
  port: number
}

async function holdOf__Lock({
  text_Lock
}: _Api___holdOf__Lock_): Promise<_Hold_Project_> {
  const numbers = text_Lock.trim().split(" ").map(Number)
  const pid = numbers[0] ?? 0
  const port = numbers[1] ?? 0
  const isHeld = Number.isInteger(pid) && pid > 0 && Number.isInteger(port) && port > 0 && isAlive__Process({
    pid
  }) && await isListening__Lock({
    port
  })
  return isHeld
    ? {
      kind: "HELD",
      pid,
      port
    }
    : {
      kind: "FREE"
    }
}

interface _Api___isAlive__Process_ {
  pid: number
}

function isAlive__Process({
  pid
}: _Api___isAlive__Process_): boolean {
  try {
    process.kill(
      pid,
      0
    )
    return true
  } catch (error) {
    return error instanceof Error && "code" in error && error.code === "EPERM"
  }
}

interface _Api___endpointOf__Program_ {
  program: _Program_
}

function endpointOf__Program({
  program
}: _Api___endpointOf__Program_): _Endpoint_Program_ {
  return {
    address: addressesOf__Program({
      program,
      uri_Proxy: undefined
    }).address,
    token_Page: program.token_Page,
    token_Agent: program.token_Agent,
    pid: process.pid
  }
}

interface _Api___readyOf__Hold_ {
  port: number
}

type _Ready_Hold_ = _OPEN_Ready_Hold_ | _GONE_Ready_Hold_

interface __BASE_Ready_Hold_<Kind extends string> {
  kind: Kind
}

interface _OPEN_Ready_Hold_ extends __BASE_Ready_Hold_<"OPEN"> {
  endpoint: _Endpoint_Program_
}

interface _GONE_Ready_Hold_ extends __BASE_Ready_Hold_<"GONE"> {}

async function readyOf__Hold({
  port
}: _Api___readyOf__Hold_): Promise<_Ready_Hold_> {
  const ready = await readyOf__Lock({
    port
  })
  if (ready.kind === "GONE") {
    return {
      kind: "GONE"
    }
  }
  try {
    return {
      kind: "OPEN",
      endpoint: JSON.parse(ready.text_Endpoint)
    }
  } catch {
    return {
      kind: "GONE"
    }
  }
}

type _Answer_Open_ = _REFUSED_Answer_Open_ | _HELD_Answer_Open_ | _OPEN_Answer_Open_

interface __BASE_Answer_Open_<Kind extends string> {
  kind: Kind
}

interface _REFUSED_Answer_Open_ extends __BASE_Answer_Open_<"REFUSED"> {
  why: string
}

interface _HELD_Answer_Open_ extends __BASE_Answer_Open_<"HELD"> {
  endpoint: _Endpoint_Program_
}

interface _OPEN_Answer_Open_ extends __BASE_Answer_Open_<"OPEN"> {
  endpoint: _Endpoint_Program_
}

interface _Api___filesOf__Project_ {
  dir_Project: string
}

async function filesOf__Project({
  dir_Project
}: _Api___filesOf__Project_): Promise<Array<string>> {
  const paths = (await Bun.$`git ls-files --cached --others --exclude-standard -z`.cwd(dir_Project).quiet()).stdout.toString().split("\0").filter((path) => path !== "")
  const paths_Text = await Promise.all(paths
    .filter((path) => !path.startsWith(`${DIR_DOCTOR}/`) && !path.split("/").includes("node_modules"))
    .map(async (path) => {
      const file = Bun.file(join(dir_Project, path))
      if (!await file.exists()) return []
      const head = new Uint8Array(await file.slice(0, 8000).arrayBuffer())
      return head.includes(0) ? [] : [path]
    }))
  return paths_Text.flat().toSorted()
}

interface _Api___pathFirstOf__Files_ {
  files: Array<string>
}

function pathFirstOf__Files({
  files
}: _Api___pathFirstOf__Files_): string | undefined {
  return files.includes("README.md") ? "README.md" : files[0]
}

interface _Api___builtOf__Page_ {
  title: string
}

async function builtOf__Page({
  title
}: _Api___builtOf__Page_): Promise<_Built_Page_> {
  const built = await Bun.build({
    entrypoints: [join(import.meta.dir, "../ui/page/start.ts")],
    target: "browser",
    naming: "[name].[ext]"
  })
  if (!built.success) throw new AggregateError(built.logs, "doctor's page didn't build")
  const files = await Promise.all(built.outputs.map(async (output) => ({
    name: basename(output.path),
    type: output.type,
    contents: await output.text()
  })))
  const tags = files.map((file) => file.name.endsWith(".css")
    ? `<link rel="stylesheet" href="./${file.name}" />`
    : `<script type="module" src="./${file.name}"></script>`)
  return {
    files: [
      {
        name: "index.html",
        type: "text/html;charset=utf-8",
        contents: [
          "<!doctype html>",
          `<html lang="en">`,
          "  <head>",
          `    <meta charset="utf-8" />`,
          `    <meta name="viewport" content="width=device-width, initial-scale=1" />`,
          `    <title>${Bun.escapeHTML(title)} · doctor</title>`,
          `    <link rel="icon" href="data:," />`,
          ...tags.map((tag) => `    ${tag}`),
          "  </head>",
          "  <body></body>",
          "</html>",
          ""
        ].join("\n")
      },
      ...files,
      {
        name: "onig.wasm",
        type: "application/wasm",
        contents: await Bun.file(Bun.resolveSync(
          "vscode-oniguruma/release/onig.wasm",
          import.meta.dir
        )).bytes()
      }
    ]
  }
}

function tokenOf(): string {
  return Array.from(
    crypto.getRandomValues(new Uint8Array(16)),
    (byte) => byte.toString(16).padStart(2, "0")
  ).join("")
}

interface _Api___addressesOf__Program_ {
  program: _Program_
  uri_Proxy: string | undefined
}

interface _Addresses_Program_ {
  address: string
  page: string
  page_Proxied: string | undefined
}

function addressesOf__Program({
  program,
  uri_Proxy
}: _Api___addressesOf__Program_): _Addresses_Program_ {
  const address = `http://127.0.0.1:${program.server.port}/`
  const query = `?token=${program.token_Page}`
  return {
    address,
    page: `${address}${query}`,
    page_Proxied: uri_Proxy === undefined ? undefined : `${uri_Proxy.replace("{{port}}", String(program.server.port))}${query}`
  }
}

function commandOf__Doctor(): string {
  return Bun.which("doctor") === null ? `bun ${join(import.meta.dir, "doctor.ts")}` : "doctor"
}

interface _Api___endpointOf__Folder_ {
  dir: string
}

async function endpointOf__Folder({
  dir
}: _Api___endpointOf__Folder_): Promise<_Endpoint_Program_ | undefined> {
  const file_Endpoint = Bun.file(join(dir, DIR_DOCTOR, NAME_ENDPOINT))
  if (await file_Endpoint.exists()) return await file_Endpoint.json()
  return dirname(dir) === dir
    ? undefined
    : endpointOf__Folder({
      dir: dirname(dir)
    })
}
