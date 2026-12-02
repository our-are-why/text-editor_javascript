import {
  mkdtemp,
  mkdir,
  rename,
  rm
} from "node:fs/promises"
import { tmpdir } from "node:os"
import {
  dirname,
  join
} from "node:path"
import {
  _Program_,
  openedOf__Program,
  filesOf__Project,
  pathFirstOf__Files
} from "../source/program/index.ts"
import {
  textOf__File,
  fileOf__Text,
  type _Position_Text_
} from "../source/core/documents/index.ts"
import type {
  _Shell_,
  _Message_Shell_,
  _Job_Shell_
} from "../source/core/shell/index.ts"
import type { _Host_ } from "../source/ui/host/index.ts"
import type { _Update_Host_ } from "../source/ui/editor/index.ts"
import { heard__Message_Shell } from "../source/ui/page/Page.ts"
import {
  pagedOf__State,
  changeOf__Agent,
  type _Change_Agent_,
  type _How_Said_,
  type _How_Disk_,
  type _Call_Agent_
} from "./world.ts"
import type { _Editor_Simulated_ } from "./simulated.ts"
import {
  countPages,
  doneOn__Page,
  expectAgreed,
  type _Run_World_,
  type _Event_World_
} from "./events.ts"
import { doneOn__Editor } from "./steps.ts"

export {
  _World_Served_,
  type _Api__World_Served_,
  _Page_Served_,
  type _Api__Page_Served_,
  servedOf__Run,
  type _Api___servedOf__Run_,
  type _Beside_Served_,
  type _Api___happened__Beside_Served_,
  type _Fault_Served_,
  type _Kind_Fault_
}

// the world tests/events.ts draws, run through doctor's real program, as it
// runs in a project, where tests/world.ts runs the core and the program's side
// of its pages' sockets alone: a git project in a folder of its own, the
// world's file, another kept beside it and a third read in once a page opens
// it, and the program opened on it as `doctor open` opens it, its own
// endpoint, its own socket, its watcher on the folder; pages on the file, in
// the task, each a host and an editor without a page, as the world's, over a
// real socket to the program, what each sends and what it's sent waiting in
// order till the run says to deliver it; an agent over HTTP, as `doctor`
// calls, its working copy the git worktree the program makes, changed in its
// folder; the file changed, renamed or deleted on disk by someone else, the
// program hearing it as it hears anything; a page reloaded, its socket closed
// and opened again; and the program stopped and opened again on the folder,
// reading back what it saved. The clock's the real one, so an offer never
// lapses in a run, as the world's does. And an agent's call gone wrong, as an
// agent's own may: a token not the project's, a route there isn't, a job
// there isn't, a body that isn't JSON, a wait given up on; and a socket
// asked for with a token not the page's. What must hold, once everything in
// flight's delivered and the program's settled: every page agrees with the
// core, as in the world; every file doctor keeps there is on disk as doctor
// keeps it, and doctor lists just the project's files; nothing logged as
// gone wrong; and every answer to the agent is one of the endpoint's, said
// with its status. Beside the world's pages, a run may have others, as a
// browser on the page the program serves, each told as the world opens,
// before each of its events, at every quiet moment, as the program's opened
// again and as it ends

interface _Api__World_Served_ {
  dir_Root: string
  dir_Project: string
  program: _Program_
  besides: Array<_Beside_Served_>
}

// another beside the world's pages, as a browser on the page the program
// serves: opened once the world is; told before each of the world's events;
// settled at every quiet moment, its messages in flight delivered; held to
// what must hold of it then, what doesn't said in the world's issues; told
// the program's opened again; and closed as the run ends
interface _Beside_Served_ {
  opened(world: _World_Served_): Promise<void>
  happened(api_Happened: _Api___happened__Beside_Served_): Promise<void>
  drained(world: _World_Served_): Promise<void>
  held(world: _World_Served_): Promise<void>
  restarted(world: _World_Served_): Promise<void>
  closed(): Promise<void>
}

interface _Api___happened__Beside_Served_ {
  world: _World_Served_
  index: number
  count_Events: number
}

class _World_Served_ {
  dir_Root: string
  dir_Project: string
  path: string
  program: _Program_
  shell: _Shell_
  pages: Array<_Page_Served_>
  ids_Offered: Array<string>
  waits: Array<Promise<void>>
  count_Barrier: number
  count_Said: number
  issues: Array<string>
  besides: Array<_Beside_Served_>

  constructor({
    dir_Root,
    dir_Project,
    program,
    besides
  }: _Api__World_Served_) {
    this.dir_Root = dir_Root
    this.dir_Project = dir_Project
    this.path = "world.txt"
    this.program = program
    this.shell = this.program.shell
    this.pages = []
    this.ids_Offered = []
    this.waits = []
    this.count_Barrier = 0
    this.count_Said = 0
    this.issues = []
    this.besides = besides
  }

  // the project's files, as the program lists them
  files(): Array<string> {
    return this.program.files
  }

  // a page opened on the file, in the task, over a socket of its own, made
  // from the first state it's sent, as a page's made
  async pageOf(
    index: number
  ): Promise<_Page_Served_> {
    const url = new URL(
      `socket?token=${this.program.token_Page}`,
      this.program.server.url
    )
    url.protocol = "ws:"
    const socket = new WebSocket(url)
    const inbox: Array<string> = []
    const resolves_Barrier = new Map<string, () => void>()
    const heard_First = Promise.withResolvers<void>()
    socket.addEventListener(
      "message",
      (event) => {
        const data = String(event.data)
        const message_Shell: _Message_Shell_ = JSON.parse(data)
        const resolve = message_Shell.kind === "ECHOED" ? resolves_Barrier.get(message_Shell.id) : undefined
        if (message_Shell.kind === "ECHOED" && resolve !== undefined) {
          resolves_Barrier.delete(message_Shell.id)
          resolve()
          return
        }
        inbox.push(data)
        heard_First.resolve()
      }
    )
    await boundedOf({
      promise: heard_First.promise,
      what: `page ${index} was sent nothing as it connected`
    })
    const data_First = inbox.shift()
    if (data_First === undefined) throw new Error(`page ${index} was sent nothing as it connected`)
    return new _Page_Served_({
      index,
      path: this.path,
      socket,
      inbox,
      resolves_Barrier,
      data_First
    })
  }

  // a page's next message sent the program over its socket
  deliveredOut(
    page: _Page_Served_
  ): void {
    if (page.socket.readyState !== WebSocket.OPEN) return
    const data = page.outbox.shift()
    if (data === undefined) return
    page.socket.send(data)
  }

  // a page's next message from the program delivered, as the page hears it
  deliveredIn(
    page: _Page_Served_
  ): void {
    const data = page.inbox.shift()
    if (data === undefined) return
    heard__Message_Shell({
      host: page.host,
      resolves_Echo: page.resolves_Echo,
      message_Shell: JSON.parse(data)
    })
  }

  // everything a page's socket was sent before now heard, an echo asked for
  // and heard back, as each socket carries its messages in order
  async heardAll(
    page: _Page_Served_
  ): Promise<void> {
    if (page.socket.readyState !== WebSocket.OPEN) return
    this.count_Barrier = this.count_Barrier + 1
    const id = `served-${this.count_Barrier}`
    const heard = Promise.withResolvers<void>()
    page.resolves_Barrier.set(
      id,
      heard.resolve
    )
    page.socket.send(JSON.stringify({
      kind: "ECHO",
      id
    }))
    await boundedOf({
      promise: heard.promise,
      what: `page ${page.index} heard its echo back`
    })
  }

  // everything in flight delivered, both ways, the agent's waits answered
  // and the program settled, until nothing more is sent
  async drained(): Promise<void> {
    for (let count_Round = 0; ; count_Round = count_Round + 1) {
      if (count_Round > 40) throw new Error("the pages and the program never settled: messages kept coming")
      for (const page of this.pages) {
        while (page.outbox.length > 0 && page.socket.readyState === WebSocket.OPEN) this.deliveredOut(page)
      }
      await boundedOf({
        promise: Promise.all(this.waits.splice(0)),
        what: "the agent's waits answered"
      })
      await boundedOf({
        promise: this.program.settled(),
        what: "the program settled"
      })
      for (const beside of this.besides) await beside.drained(this)
      for (const page of this.pages) await this.heardAll(page)
      let count_Delivered = 0
      for (const page of this.pages) {
        while (page.inbox.length > 0) {
          this.deliveredIn(page)
          count_Delivered = count_Delivered + 1
        }
      }
      if (count_Delivered === 0 && this.pages.every((page) => page.outbox.length === 0)) return
    }
  }

  // what must hold once everything's settled: every page agreeing with the
  // core; every file doctor keeps there on disk as it keeps it; doctor
  // listing just the project's files; nothing gone wrong said
  async held(): Promise<void> {
    expectAgreed(this)
    const files_Project = await filesOf__Project({
      dir_Project: this.dir_Project
    })
    if (JSON.stringify(files_Project) !== JSON.stringify(this.program.files.toSorted())) this.issues.push(`doctor lists ${JSON.stringify(this.program.files)} where the project has ${JSON.stringify(files_Project)}`)
    for (const document of this.shell.state().documents) {
      if (!document.isPresent) continue
      if (!this.program.files.includes(document.path)) {
        this.issues.push(`doctor keeps ${document.path} there but doesn't list it`)
        continue
      }
      const text_Kept = textOf__File({
        text: document.text,
        ending: document.ending
      })
      const text_Disk = await Bun.file(join(
        this.dir_Project,
        document.path
      )).text().catch(() => undefined)
      if (text_Disk !== text_Kept) this.issues.push(`${document.path} on disk is ${JSON.stringify(text_Disk)} where doctor keeps ${JSON.stringify(text_Kept)}`)
    }
    for (const beside of this.besides) await beside.held(this)
    if (this.issues.length > 0) throw new Error(this.issues.slice(
      0,
      4
    ).join("; "))
  }

  // a page's socket closed, what was on its way either way lost, and the
  // page reloaded, opened again on the file
  async reloaded(
    page: _Page_Served_
  ): Promise<void> {
    page.socket.close()
    this.pages[page.index] = await this.pageOf(page.index)
  }

  // the program stopped and opened again on the folder, as `doctor open`
  // opens it, reading back what it saved, on the port it had, as a browser
  // finds it there again; every page reloaded, and those beside them told.
  // Where the project has no file left to show, doctor won't open, so it
  // isn't stopped
  async restarted(): Promise<void> {
    const files = await filesOf__Project({
      dir_Project: this.dir_Project
    })
    const path_First = files.includes(this.path)
      ? this.path
      : pathFirstOf__Files({
        files
      })
    if (path_First === undefined) return
    await boundedOf({
      promise: Promise.all(this.waits.splice(0)),
      what: "the agent's waits answered as doctor stops"
    })
    const port = Number(new URL(this.program.server.url).port)
    await this.program.stop()
    this.program = await openedOf__Program({
      dir_Project: this.dir_Project,
      files: await filesOf__Project({
        dir_Project: this.dir_Project
      }),
      path_First,
      dir_Copies: join(
        this.dir_Root,
        "copies"
      ),
      port
    })
    this.shell = this.program.shell
    const indexes = this.pages.map((page) => page.index)
    this.pages = []
    for (const index of indexes) this.pages.push(await this.pageOf(index))
    for (const beside of this.besides) await beside.restarted(this)
  }

  // the agent at the endpoint, as `doctor` calls it: the answer, held to be
  // one of the endpoint's, said with its status
  async answerOf({
    method,
    route,
    body,
    token
  }: _Api___answerOf__World_Served_): Promise<Record<string, unknown>> {
    const response = await fetch(
      new URL(
        route,
        this.program.server.url
      ),
      {
        method,
        headers: {
          authorization: `Bearer ${token}`
        },
        body: method === "POST" ? body : null
      }
    )
    const text = await response.text()
    const answer = parsedOf__Answer(text)
    if (answer === undefined) {
      this.issues.push(`${method} ${route} answered ${response.status} with ${JSON.stringify(text.slice(
        0,
        200
      ))}, not an answer`)
      return {}
    }
    const kind = String(answer["kind"])
    const statuses = STATUSESMAP__KIND_ANSWER[kind]
    if (statuses === undefined) this.issues.push(`${method} ${route} answered a kind the endpoint has none of, ${JSON.stringify(kind)}`)
    else if (!statuses.includes(response.status)) this.issues.push(`${method} ${route} answered ${kind} with status ${response.status}`)
    return answer
  }

  // the agent's own calls, with its token
  async calledOf(
    method: string,
    route: string,
    body: unknown
  ): Promise<Record<string, unknown>> {
    return await this.answerOf({
      method,
      route,
      body: JSON.stringify(body),
      token: this.program.token_Agent
    })
  }

  // the job the agent was last offered, and the folder of its copy
  jobOffered(): _Job_Shell_ | undefined {
    const id_Job = this.ids_Offered.at(-1)
    return this.shell.model_Shell.jobs.find((job_Shell) => job_Shell.id === id_Job)
  }

  dirCopyOf(
    job_Shell: _Job_Shell_
  ): string {
    return join(
      this.dir_Root,
      "copies",
      job_Shell.id_Task
    )
  }

  // what the agent's offered, if anything, kept as the job it works on
  offered(
    answer: Record<string, unknown>
  ): void {
    const job = answer["job"]
    if (answer["kind"] !== "JOB" || typeof job !== "object" || job === null || !("id" in job)) return
    this.ids_Offered.push(String(job.id))
  }

  // the agent waiting for a job, as `doctor wait` waits: answered at once
  // where one's waiting; otherwise left waiting a second while the run goes
  // on, woken by a job that comes, answered before the next quiet moment
  async waited(): Promise<void> {
    const isWaiting = this.shell.model_Shell.jobs.some((job_Shell) => job_Shell.state.kind === "QUEUED" && job_Shell.state.offer.kind !== "OFFERED")
    const waiting = this.calledOf(
      "GET",
      `agent/wait?for=${isWaiting ? 5 : 1}`,
      {}
    ).then((answer) => this.offered(answer))
    if (isWaiting) {
      await waiting
      return
    }
    this.waits.push(waiting)
  }

  // the agent's next move, as the world's: a job waiting taken, the take
  // and the first check-in of `doctor`, or the one it's working on handed
  // back, a round of changes on its file in its copy, each change a proposal
  async moved(
    changes_Agent: Array<_Change_Agent_>
  ): Promise<void> {
    const job_Working = this.shell.model_Shell.jobs.find((job_Shell) => job_Shell.state.kind === "BEING_WORKED_ON")
    if (job_Working === undefined) {
      this.offered(await this.calledOf(
        "GET",
        "agent/take",
        {}
      ))
      const job_Offered = this.jobOffered()
      if (job_Offered === undefined || job_Offered.state.kind !== "QUEUED") return
      await this.calledOf(
        "POST",
        `agent/job/${job_Offered.id}/check`,
        {
          note: "taken"
        }
      )
      return
    }
    if (!this.ids_Offered.includes(job_Working.id)) this.ids_Offered.push(job_Working.id)
    const path_Copy = join(
      this.dirCopyOf(job_Working),
      job_Working.path
    )
    const text_Copy = await Bun.file(path_Copy).text().catch(() => undefined)
    if (text_Copy === undefined) return
    const file_Copy = fileOf__Text({
      text_File: text_Copy
    })
    const lines = changes_Agent.reduce(
      (
        lines_Before,
        change_Agent
      ) => linesWith__Change({
        lines: lines_Before,
        change_Agent
      }),
      file_Copy.text.lines.map((line) => `${line}`)
    )
    await Bun.write(
      path_Copy,
      textOf__File({
        text: fileOf__Text({
          text_File: lines.join("\n")
        }).text,
        ending: file_Copy.ending
      })
    )
    await this.handedBack({
      job_Shell: job_Working,
      word: "done",
      isEach: true
    })
  }

  // the agent's copy's changes asked for, then grouped and said by a call,
  // each a proposal of its own or all one, answering the job's requests, or,
  // where the job revises a proposal, its revision; each framed as said, on
  // its lines as given
  async handedBack({
    job_Shell,
    word,
    isEach
  }: _Api___handedBack__World_Served_): Promise<void> {
    const answer_Changes = await this.calledOf(
      "POST",
      `agent/job/${job_Shell.id}/changes`,
      {
        moves: []
      }
    )
    if (answer_Changes["kind"] !== "CHANGES") return
    const changes = Array.isArray(answer_Changes["changes"]) ? answer_Changes["changes"] as Array<Record<string, unknown>> : []
    const numbers = changes.map((change) => Number(change["number"]))
    const ids_Request = job_Shell.requests.map((request) => request.id)
    const source_Revised = job_Shell.sources[0]
    const proposalOf = (
      numbers_Proposal: Array<number>,
      index: number
    ) => source_Revised === undefined
      ? {
        title: `Changed ${index + 1}`,
        why: "Asked for.",
        changes: numbers_Proposal,
        answers: ids_Request
      }
      : {
        revises: source_Revised,
        why: "Revised as asked.",
        changes: numbers_Proposal,
        answers: ids_Request
      }
    await this.calledOf(
      "POST",
      `agent/job/${job_Shell.id}/${word}`,
      {
        stamp: answer_Changes["stamp"],
        moves: [],
        frames: changes.flatMap((change) => {
          const lines = String(change["lines"]).split("–").map(Number)
          const first = lines[0]
          const last = lines.at(-1)
          return first === undefined || last === undefined || !Number.isInteger(first) || first < 1
            ? []
            : [
              {
                path: String(change["path"]),
                first,
                last: Math.max(
                  first,
                  last
                ),
                why: "The lines it's on."
              }
            ]
        }),
        proposals: numbers.length === 0
          ? []
          : isEach && source_Revised === undefined
            ? numbers.map((
              number,
              index
            ) => proposalOf(
              [
                number
              ],
              index
            ))
            : [
              proposalOf(
                numbers,
                0
              )
            ],
        notes: ids_Request.map((id_Request) => ({
          request: id_Request,
          note: "Done."
        }))
      }
    )
  }

  // the agent saying something on the job it's working on, as the world's:
  // a question, on the task or its first request; that it's still at it;
  // that it found nothing to do; a note on each request, handed back alone
  async said(
    how: _How_Said_
  ): Promise<void> {
    const job_Shell = this.shell.model_Shell.jobs.find((job_Each) => job_Each.state.kind === "BEING_WORKED_ON")
    if (job_Shell === undefined) return
    this.count_Said = this.count_Said + 1
    const id_Request = job_Shell.requests[0]?.id
    const route = (word: string) => `agent/job/${job_Shell.id}/${word}`
    const stampOf = async () => (await this.calledOf(
      "POST",
      route("changes"),
      {
        moves: []
      }
    ))["stamp"]
    const saidOfHow: Record<_How_Said_, () => Promise<unknown>> = {
      QUESTION: () => this.calledOf(
        "POST",
        route("ask"),
        this.count_Said % 2 === 0 || id_Request === undefined
          ? {
            question: "Which way should it go?",
            task: job_Shell.id_Task
          }
          : {
            question: "Which way should it go?",
            request: id_Request
          }
      ),
      CHECK_IN: () => this.calledOf(
        "POST",
        route("check"),
        {
          note: "Still at it."
        }
      ),
      NOTHING: async () => this.calledOf(
        "POST",
        route("done"),
        {
          stamp: await stampOf(),
          nothing: job_Shell.requests.map((request) => ({
            request: request.id,
            why: "Nothing to do here."
          }))
        }
      ),
      NOTE: async () => this.calledOf(
        "POST",
        route("done"),
        {
          stamp: await stampOf(),
          notes: job_Shell.requests.map((request) => ({
            request: request.id,
            note: "Noted."
          }))
        }
      )
    }
    await saidOfHow[how]()
  }

  // the agent calling on the job it was last offered, as the world's: to take
  // it or check in; to preview, verify or hand back what it changed in its
  // copy, a line of each file it was given, a file made, the first given
  // removed or renamed, a job revising a proposal changing only lines; or to
  // ask, on the task
  async called({
    call,
    pick,
    copy
  }: _Call_Agent_): Promise<void> {
    const job_Shell = this.jobOffered()
    if (job_Shell === undefined) return
    const route = (word: string) => `agent/job/${job_Shell.id}/${word}`
    if (call === "CHECK") {
      await this.calledOf(
        "POST",
        route("check"),
        {
          note: "working"
        }
      )
      return
    }
    if (call === "ASK") {
      await this.calledOf(
        "POST",
        route("ask"),
        {
          question: "Which way should it go?",
          task: job_Shell.id_Task
        }
      )
      return
    }
    if (job_Shell.state.kind === "BEING_WORKED_ON") {
      await this.copied({
        job_Shell,
        pick,
        copy: job_Shell.sources.length > 0 ? "CHANGE" : copy
      })
    }
    await this.handedBack({
      job_Shell,
      word: WORDMAP__CALL[call],
      isEach: false
    })
  }

  // the agent's copy changed in its folder, as an agent changes it
  async copied({
    job_Shell,
    pick,
    copy
  }: _Api___copied__World_Served_): Promise<void> {
    if (job_Shell.state.kind !== "BEING_WORKED_ON") return
    const dir_Copy = this.dirCopyOf(job_Shell)
    const givens = job_Shell.state.givens.filter((given) => given.isPresent)
    const given_First = givens[pick % Math.max(
      1,
      givens.length
    )]
    const copiedOfKind: Record<typeof copy, () => Promise<void>> = {
      CHANGE: async () => {
        for (const given of givens) {
          const lines = given.text.lines.map((line) => `${line}`)
          const index = pick % lines.length
          await Bun.write(
            join(
              dir_Copy,
              given.path
            ),
            textOf__File({
              text: fileOf__Text({
                text_File: lines.map((
                  line,
                  index_Line
                ) => index_Line === index ? `${line} changed` : line).join("\n")
              }).text,
              ending: given.ending
            })
          )
        }
      },
      MAKE: async () => {
        const path_Made = `made-${pick % 2}.txt`
        if (this.program.files.includes(path_Made)) return
        await Bun.write(
          join(
            dir_Copy,
            path_Made
          ),
          "made by the agent\n"
        )
      },
      REMOVE: async () => {
        if (given_First === undefined) return
        await rm(
          join(
            dir_Copy,
            given_First.path
          ),
          {
            force: true
          }
        )
      },
      RENAME: async () => {
        if (given_First === undefined) return
        const path_To = join(
          dir_Copy,
          `renamed-${pick % 2}.txt`
        )
        if (await Bun.file(path_To).exists()) return
        await rename(
          join(
            dir_Copy,
            given_First.path
          ),
          path_To
        ).catch(() => {})
      }
    }
    await copiedOfKind[copy]()
  }

  // an agent's call gone wrong, as an agent's own may, or a socket asked for
  // with a token not the page's: what's answered held as any answer is, or
  // the socket refused
  async faulted(
    kind_Fault: _Kind_Fault_
  ): Promise<void> {
    const job_Shell = this.jobOffered()
    const faultedOfKind: Record<_Kind_Fault_, () => Promise<void>> = {
      TOKEN: async () => {
        const answer = await this.answerOf({
          method: "GET",
          route: "agent/take",
          body: "",
          token: this.program.token_Page
        })
        if (answer["kind"] !== "REFUSED") this.issues.push(`a take with the page's token was answered ${String(answer["kind"])}`)
      },
      ROUTE: async () => {
        const answer = await this.calledOf(
          "POST",
          "agent/job/j-1/hurry",
          {}
        )
        if (answer["kind"] !== "REFUSED") this.issues.push(`a call there's no route for was answered ${String(answer["kind"])}`)
      },
      JOB: async () => {
        const answer = await this.calledOf(
          "POST",
          "agent/job/j-404/check",
          {
            note: "here"
          }
        )
        if (answer["kind"] !== "REFUSED") this.issues.push(`a check-in on a job there isn't was answered ${String(answer["kind"])}`)
      },
      BODY: async () => {
        if (job_Shell === undefined) return
        await this.answerOf({
          method: "POST",
          route: `agent/job/${job_Shell.id}/done`,
          body: "{\"stamp\": ",
          token: this.program.token_Agent
        })
      },
      GONE: async () => {
        const controller = new AbortController()
        const gone = fetch(
          new URL(
            "agent/wait?for=5",
            this.program.server.url
          ),
          {
            headers: {
              authorization: `Bearer ${this.program.token_Agent}`
            },
            signal: controller.signal
          }
        ).then(
          () => {},
          () => {}
        )
        await Bun.sleep(5)
        controller.abort()
        await gone
      },
      SOCKET: async () => {
        const url = new URL(
          "socket?token=not-the-page",
          this.program.server.url
        )
        const response = await fetch(
          url,
          {
            headers: {
              connection: "Upgrade",
              upgrade: "websocket",
              "sec-websocket-version": "13",
              "sec-websocket-key": "dGhlIHNhbXBsZSBub25jZQ=="
            }
          }
        )
        if (response.status !== 403) this.issues.push(`a socket asked for with a token not the page's was answered ${response.status}`)
      }
    }
    await faultedOfKind[kind_Fault]()
  }

  // the world's file changed on disk by someone else, the program hearing
  // it, by either name where it's renamed, as a watcher may hear only the
  // new: a line put in; renamed, the world's file the new one from then on;
  // or deleted. Nothing where it's not there
  async changedOnDisk({
    how,
    pick
  }: _Api___changedOnDisk__World_Served_): Promise<void> {
    const path_File = join(
      this.dir_Project,
      this.path
    )
    const text = await Bun.file(path_File).text().catch(() => undefined)
    if (text === undefined) return
    const path_Renamed = this.path === "world.txt" ? "world-renamed.txt" : "world.txt"
    const heard = Promise.race([
      this.program.watcher.heardOf(this.path),
      this.program.watcher.heardOf(path_Renamed)
    ])
    const changedOfHow: Record<_How_Disk_, () => Promise<boolean>> = {
      CHANGED: async () => {
        const lines = text.split("\n")
        const index = pick % (lines.length + 1)
        await Bun.write(
          path_File,
          [
            ...lines.slice(
              0,
              index
            ),
            "from disk",
            ...lines.slice(index)
          ].join("\n")
        )
        return true
      },
      RENAMED: async () => {
        const path_To = path_Renamed
        if (await Bun.file(join(
          this.dir_Project,
          path_To
        )).exists()) return false
        await mkdir(
          dirname(join(
            this.dir_Project,
            path_To
          )),
          {
            recursive: true
          }
        )
        await rename(
          path_File,
          join(
            this.dir_Project,
            path_To
          )
        )
        this.path = path_To
        return true
      },
      DELETED: async () => {
        await rm(path_File)
        return true
      }
    }
    if (!await changedOfHow[how]()) return
    await boundedOf({
      promise: heard,
      what: `the program heard ${this.path} change on disk`
    })
  }

  // the program stopped, its pages' sockets closed, the run's folder gone
  async closed(): Promise<void> {
    await Promise.all(this.waits.splice(0)).catch(() => {})
    for (const beside of this.besides) await beside.closed().catch(() => {})
    for (const page of this.pages) page.socket.close()
    await this.program.stop()
    await rm(
      this.dir_Root,
      {
        recursive: true,
        force: true
      }
    )
  }
}

interface _Api___answerOf__World_Served_ {
  method: string
  route: string
  body: string
  token: string
}

// an answer's JSON, or nothing where it isn't an object
function parsedOf__Answer(
  text: string
): Record<string, unknown> | undefined {
  try {
    const value: unknown = JSON.parse(text)
    return typeof value === "object" && value !== null && !Array.isArray(value) ? value as Record<string, unknown> : undefined
  } catch {
    return undefined
  }
}

// the statuses the endpoint says each kind of answer with: refused, as the
// token isn't the project's, the route isn't there, or the call can't be
// taken; anything else, done
const STATUSESMAP__KIND_ANSWER: Record<string, Array<number>> = {
  JOB: [
    200
  ],
  NOTHING_YET: [
    200
  ],
  CLOSED: [
    200
  ],
  TAKEN: [
    200
  ],
  STILL_ON: [
    200
  ],
  CHANGES: [
    200
  ],
  VERIFIED: [
    200
  ],
  PREVIEW: [
    200
  ],
  STOPPED: [
    200
  ],
  LAPSED: [
    200
  ],
  HANDED_BACK: [
    200
  ],
  REFUSED: [
    200,
    401,
    404,
    409
  ],
  ASKED: [
    200
  ],
  ANSWERED: [
    200
  ]
}

interface _Api___linesWith__Change_ {
  lines: Array<string>
  change_Agent: _Change_Agent_
}

// lines with an agent's change made on them, as its copy's edited: its words
// put in place of what it spans, its offsets in code points
function linesWith__Change({
  lines,
  change_Agent
}: _Api___linesWith__Change_): Array<string> {
  const change = changeOf__Agent({
    lines,
    change_Agent
  })
  if (change.kind !== "REPLACE") return lines
  const text = lines.join("\n")
  const indexOf = (position: _Position_Text_) => lines.slice(
    0,
    position.line
  ).join("\n").length + (position.line > 0 ? 1 : 0) + Array.from(lines[position.line] ?? "").slice(
    0,
    position.offset
  ).join("").length
  return [
    text.slice(
      0,
      indexOf(change.range.from)
    ),
    change.next.lines.join("\n"),
    text.slice(indexOf(change.range.to))
  ].join("").split("\n")
}

interface _Api___handedBack__World_Served_ {
  job_Shell: _Job_Shell_
  word: string
  isEach: boolean
}

// the word of each call that hands over the copy's changes
const WORDMAP__CALL: Record<_Call_Agent_["call"], string> = {
  CHECK: "check",
  VERIFY: "verify",
  PREVIEW: "preview",
  DONE: "done",
  ASK: "ask"
}

interface _Api___copied__World_Served_ {
  job_Shell: _Job_Shell_
  pick: number
  copy: _Call_Agent_["copy"]
}

// an agent's call gone wrong, or a socket asked for wrongly
type _Kind_Fault_ = "TOKEN" | "ROUTE" | "JOB" | "BODY" | "GONE" | "SOCKET"

// a fault, and where in the run it comes, as a fraction of the way through
interface _Fault_Served_ {
  at: number
  kind: _Kind_Fault_
}

interface _Api___changedOnDisk__World_Served_ {
  how: _How_Disk_
  pick: number
}

interface _Api__Page_Served_ {
  index: number
  path: string
  socket: WebSocket
  inbox: Array<string>
  resolves_Barrier: Map<string, () => void>
  data_First: string
}

// a page on the file, in the task, over a real socket: its host and editor,
// as the world's page's; what it sends waiting till the run sends it, what
// it's sent waiting till the run delivers it; and the echoes asked for to
// know it's heard everything, kept apart
class _Page_Served_ {
  index: number
  outbox: Array<string>
  inbox: Array<string>
  resolves_Echo: Map<string, () => void>
  resolves_Barrier: Map<string, () => void>
  socket: WebSocket
  editor: _Editor_Simulated_
  host: _Host_

  constructor({
    index,
    path,
    socket,
    inbox,
    resolves_Barrier,
    data_First
  }: _Api__Page_Served_) {
    this.index = index
    this.outbox = []
    this.inbox = inbox
    this.resolves_Echo = new Map()
    this.resolves_Barrier = resolves_Barrier
    this.socket = socket
    const paged = pagedOf__State({
      index,
      path,
      message_First: JSON.parse(data_First),
      outbox: this.outbox
    })
    this.editor = paged.editor
    this.host = paged.host
  }

  // what the page's host last showed
  shown(): _Update_Host_ | undefined {
    return this.host.showing()?.update_Host
  }
}

interface _Api___boundedOf_<Value> {
  promise: Promise<Value>
  what: string
}

// a promise, or a failure saying what never happened, after five seconds
async function boundedOf<Value>({
  promise,
  what
}: _Api___boundedOf_<Value>): Promise<Value> {
  let timer: ReturnType<typeof setTimeout> | undefined
  try {
    return await Promise.race([
      promise,
      new Promise<never>((
        _resolve,
        reject
      ) => {
        timer = setTimeout(
          () => reject(new Error(`never: ${what}`)),
          5000
        )
      })
    ])
  } finally {
    clearTimeout(timer)
  }
}

interface _Api___servedOf__Run_ {
  run: _Run_World_
  faults: Array<_Fault_Served_>
  besides: Array<_Beside_Served_>
}

// a run of the world's through the real program, its faults among its
// events, everything that happened held to what must hold at every quiet
// moment and at the end; the program stopped and its folder gone after,
// whatever happened. What the program logged as gone wrong is said
async function servedOf__Run({
  run,
  faults,
  besides
}: _Api___servedOf__Run_): Promise<void> {
  const [
    text,
    lines_Clicked,
    round_Prelude,
    events
  ] = run
  const errors: Array<string> = []
  const error_Console = console.error
  console.error = (...args: Array<unknown>) => {
    errors.push(args.map((arg) => arg instanceof Error ? arg.message : String(arg)).join(" "))
  }
  const dir_Root = await mkdtemp(join(
    tmpdir(),
    "doctor-served-"
  ))
  const dir_Project = join(
    dir_Root,
    "project"
  )
  let world: _World_Served_ | undefined
  try {
    await mkdir(dir_Project)
    await Bun.write(
      join(
        dir_Project,
        "world.txt"
      ),
      text
    )
    await Bun.write(
      join(
        dir_Project,
        "other.txt"
      ),
      "another file\nits second line\n"
    )
    await Bun.write(
      join(
        dir_Project,
        "later.txt"
      ),
      "read in later\n"
    )
    await Bun.$`git init -q && git add -A && git -c user.email=served@doctor -c user.name=served commit -qm first`.cwd(dir_Project).quiet()
    const program = await openedOf__Program({
      dir_Project,
      files: await filesOf__Project({
        dir_Project
      }),
      path_First: "world.txt",
      dir_Copies: join(
        dir_Root,
        "copies"
      ),
      port: 0
    })
    world = new _World_Served_({
      dir_Root,
      dir_Project,
      program,
      besides
    })
    await program.kept("world.txt")
    await program.kept("other.txt")
    program.shell.handle({
      kind: "DRAFT",
      request: {
        id: "r-world",
        notes: "Change it.",
        aim: {
          kind: "DOCUMENT",
          path: "world.txt",
          words: {
            kind: "ALL"
          }
        }
      },
      isStarting: true,
      path: "world.txt"
    })
    await program.settled()
    for (let index = 0; index < countPages; index = index + 1) world.pages.push(await world.pageOf(index))
    for (const beside of besides) await beside.opened(world)
    if (round_Prelude !== null) {
      await world.moved(round_Prelude)
      await world.moved(round_Prelude)
      await world.drained()
    }
    for (const [
      index,
      page
    ] of world.pages.entries()) {
      doneOn__Editor({
        editor: page.editor,
        step: {
          kind: "CLICK",
          line: lines_Clicked[index] ?? 0,
          offset: 0.5,
          isExtending: false
        }
      })
    }
    const faults_Left = faults.toSorted((
      fault,
      fault_Other
    ) => fault.at - fault_Other.at)
    for (const [
      index,
      event_World
    ] of events.entries()) {
      while (faults_Left[0] !== undefined && faults_Left[0].at * events.length <= index) {
        const fault = faults_Left.shift()
        if (fault !== undefined) await world.faulted(fault.kind)
      }
      for (const beside of besides) {
        await beside.happened({
          world,
          index,
          count_Events: events.length
        })
      }
      await happenedIn__Served({
        world,
        event_World
      })
      if (errors.length > 0) throw new Error(`the program logged: ${errors.slice(
        0,
        3
      ).join("; ")}`)
    }
    for (const fault of faults_Left) await world.faulted(fault.kind)
    await world.drained()
    await world.held()
    if (errors.length > 0) throw new Error(`the program logged: ${errors.slice(
      0,
      3
    ).join("; ")}`)
  } finally {
    await world?.closed().catch(() => {})
    await rm(
      dir_Root,
      {
        recursive: true,
        force: true
      }
    )
    console.error = error_Console
  }
}

interface _Api___happenedIn__Served_ {
  world: _World_Served_
  event_World: _Event_World_
}

// an event of the world's, as it happens through the real program; the
// clock's the real one, so a tick moves nothing
async function happenedIn__Served({
  world,
  event_World
}: _Api___happenedIn__Served_): Promise<void> {
  const page = "page" in event_World ? world.pages[event_World.page] : undefined
  if (event_World.kind === "AGENT") {
    await world.moved(event_World.changes_Agent)
    return
  }
  if (event_World.kind === "SETTLE") {
    await world.drained()
    await world.held()
    return
  }
  if (event_World.kind === "RESTART") {
    await world.restarted()
    return
  }
  if (event_World.kind === "SAID") {
    await world.said(event_World.how)
    return
  }
  if (event_World.kind === "DISK") {
    await world.changedOnDisk({
      how: event_World.how,
      pick: event_World.pick
    })
    return
  }
  if (event_World.kind === "WAIT") {
    await world.waited()
    return
  }
  if (event_World.kind === "CALL") {
    await world.called(event_World.call)
    return
  }
  if (page === undefined) return
  if (event_World.kind === "RELOAD") {
    await world.reloaded(page)
    return
  }
  if (event_World.kind === "OUT") world.deliveredOut(page)
  if (event_World.kind === "IN") world.deliveredIn(page)
  doneOn__Page({
    world,
    page,
    event_World
  })
}
