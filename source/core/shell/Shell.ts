import {
  isOwn__Source,
  pathsOf__Task,
  modelAfter__Command_Tasks,
  type _Task_Tasks_,
  type _Model_Tasks_,
  type _Request_Tasks_,
  type _Aim_Request_Tasks_,
  type _Scope_Tasks_,
  type _Proposal_Tasks_,
  type _Kind_Decision_,
  type _Command_Tasks_,
  type _EDIT_Command_Tasks_,
  type _REMOVE_Command_Tasks_,
  type _DISMISS_Command_Tasks_,
  type _COLLECT_Command_Tasks_,
  type _READ_PROPOSAL__Command_Tasks_,
  type __BASE_Command_Tasks_,
  type _Status_Request_Tasks_,
  type _On_Question_,
  type _Request_Round_,
  type _State_Question_,
  type _Stamp_Tasks_,
  type _Author_Tasks_
} from "../tasks/index.ts"
import {
  carriedOf__Head,
  mergedOf__Changes,
  proposedWithout__Source,
  sourcesOf__Proposed,
  sourcesAround__Sources,
  landedOf__Head,
  stepsOf__Document,
  stepsSince__Version,
  rebasedOf__Steps,
  type _TEXT_Step_Transaction_,
  mergedOf__Frames,
  WEIGHTMAP__FRAME,
  textWith__Sources,
  flatOf__Text,
  refusalsAcross__Sources,
  refusalsOf__Model,
  checkedOf__Head,
  settledOf__Head,
  modelAfter__Command_Documents,
  type _Model_Documents_,
  type _Command_Documents_,
  type _Document_Documents_,
  type _Head_Document_,
  type _Frame_Head_,
  type _Lines_Frame_,
  type _Changes_Source_,
  type _Text_Model_,
  type _Range_Text_,
  type _Ending_File_,
  type _Transaction_Model_,
  type _Way_Settle_,
  type _Change_
} from "../documents/index.ts"
import {
  jobsAfter__Command,
  jobOf__Request,
  isLive__Job,
  type _Job_Shell_,
  type _Given_Job_,
  type _Command_Jobs_,
  type _State_Job_
} from "./Jobs_Shell.ts"
import {
  type _Landing_Handed_,
  isReshaping__Frame
} from "./Copy_Shell.ts"
import { textInOf__Task } from "./Changed_Shell.ts"

export {
  _Shell_,
  type _Api__Shell_,
  type _Model_Shell_,
  type _Problem_Task_,
  type _Problems_Task_,
  type _PROBLEMS_Command_Shell_,
  type _Effect_Shell_,
  type __BASE_Effect_Shell_,
  type _STARTED_Effect_Shell_,
  type _STOPPED_Effect_Shell_,
  type _LANDED_Effect_Shell_,
  type _ENDED_Effect_Shell_,
  type _Observer_Shell_,
  type _State_Shell_,
  type _Document_Shell_,
  type _Rename_Shell_,
  type _MOVE_FILE__Command_Shell_,
  type _READ_FILE__Command_Shell_,
  type _DELETE_FILE__Command_Shell_,
  type _Stop_Shell_,
  type _Landing_Job_,
  type _Api___headOf__Shell_,
  type _Api___landed__Shell_,
  type _Api___requestsOf__Rerun__Shell_,
  type _Api___restated__Shell_,
  type _Api___carried__Shell_,
  type _Api___freshened__Shell_,
  type _Api___started__Shell_,
  type _Api___stopped__Shell_,
  type _Api___accepted__Shell_,
  type _Api___ended__Shell_,
  handle__Command_Shell,
  type _Api___handle__Command_Shell_,
  type _Command_Shell_,
  type __BASE_Command_Shell_,
  type _OPEN_DOCUMENT__Command_Shell_,
  type _EDIT_Command_Shell_,
  type _Mode_Edit_,
  type __BASE_Mode_Edit_,
  type _MANUAL_Mode_Edit_,
  type _TASK_Mode_Edit_,
  type _REQUEST_Command_Shell_,
  type _Request_Made_,
  type _DRAFT_Command_Shell_,
  type _START_Command_Shell_,
  type _STOP_Command_Shell_,
  type _TASKS_Command_Shell_,
  type _DECIDE_Command_Shell_,
  type _DISMISS_PROPOSAL__Command_Shell_,
  type _ACCEPT_Command_Shell_,
  type _SETTLE_Command_Shell_,
  type _END_Command_Shell_,
  type _Kind_End_,
  type _RERUN_Command_Shell_,
  type _TAKE_Command_Shell_,
  type _CHECK_IN__Command_Shell_,
  type _OFFER_Command_Shell_,
  type _HEAR_Command_Shell_,
  type _HAND_BACK__Command_Shell_,
  type _ASK_Command_Shell_,
  type _ANSWER_Command_Shell_,
  type _FRAME_Command_Shell_,
  type _Result_Shell_,
  type __BASE_Result_Shell_,
  type _DONE_Result_Shell_,
  type _DECLINED_Result_Shell_,
  type _KEPT_Result_Shell_,
  type _Reaction_Shell_,
  type _Api___reacted__Shell_,
  REACTIONS__SHELL,
  type _HandlerMap__Shell_,
  HANDLERMAP__SHELL,
  isPresentWith__Sources,
  type _Api___isPresentWith__Sources_,
  waitingOf__Task,
  type _Api___waitingOf__Task_,
  isAsked__Proposal,
  type _Api___isAsked__Proposal_,
  idsOf__Started,
  type _Api___idsOf__Started_,
  stampOf,
  type _Api___stampOf_,
  idOf__Task_Next,
  type _Api___idOf__Task_Next_,
  idOf__Job_Next,
  type _Api___idOf__Job_Next_
}

class _Shell_ {
  model_Shell: _Model_Shell_
  clock: () => number
  at: number
  effects: Array<_Effect_Shell_>
  observers: Array<_Observer_Shell_>

  constructor({
    model_Shell,
    clock,
    observers
  }: _Api__Shell_) {
    this.model_Shell = model_Shell
    this.clock = clock
    this.at = this.clock()
    this.effects = []
    this.observers = observers
  }

  handle(
    command_Shell: _Command_Shell_
  ): _Result_Shell_ {
    const model_Before = this.model_Shell
    this.at = this.clock()
    this.effects = []
    const result_Shell = handle__Command_Shell({
      shell: this,
      command_Shell
    })
    if (result_Shell.kind === "DECLINED") {
      this.model_Shell = model_Before
      this.effects = []
      return result_Shell
    }
    for (const reaction_Shell of REACTIONS__SHELL) {
      for (const command_Tasks of reaction_Shell.reacted({
        jobs_Before: model_Before.jobs,
        jobs: this.model_Shell.jobs,
        at: this.at
      })) this.tasksHandled(command_Tasks)
    }
    this.dropped()
    this.effects = [
      ...this.effects,
      ...endingsOf__Tasks({
        tasks_Before: model_Before.model_Tasks.tasks,
        tasks: this.model_Shell.model_Tasks.tasks
      })
    ]
    const isChanged = this.model_Shell.model_Tasks !== model_Before.model_Tasks || this.model_Shell.model_Documents !== model_Before.model_Documents || this.model_Shell.jobs !== model_Before.jobs || this.model_Shell.problems_Task !== model_Before.problems_Task
    if (isChanged) this.changed()
    const effects = this.effects
    this.effects = []
    for (const effect_Shell of effects) {
      for (const observer of this.observers) observer.effected(effect_Shell)
    }
    return result_Shell
  }

  state(): _State_Shell_ {
    return {
      model_Tasks: this.model_Shell.model_Tasks,
      documents: this.model_Shell.model_Documents.documents.map((document) => ({
        path: document.path,
        version: document.version,
        text: document.text,
        ending: document.ending,
        isPresent: document.isPresent
      })),
      jobs: this.model_Shell.jobs,
      renames: this.model_Shell.renames,
      problems: [...this.model_Shell.problems_Task.values()].filter((problems_Task) => this.taskOf(problems_Task.id_Task)?.kind === "OPEN")
    }
  }

  problemsHandled(
    problems_Task: _Problems_Task_
  ): void {
    const problems_Before = this.model_Shell.problems_Task.get(problems_Task.id_Task)
    if (problems_Task.problems.length === 0 ? problems_Before === undefined : JSON.stringify(problems_Before) === JSON.stringify(problems_Task)) return
    const problems_Task$ = new Map(this.model_Shell.problems_Task)
    if (problems_Task.problems.length === 0) problems_Task$.delete(problems_Task.id_Task)
    else problems_Task$.set(
      problems_Task.id_Task,
      problems_Task
    )
    this.model_Shell = {
      ...this.model_Shell,
      problems_Task: problems_Task$
    }
  }

  // a fix accepted: the files it was worked out to leave parsing said to
  // have no problems now, so what's heard next agrees with the decision,
  // till the program works them out again from the texts
  problemsFixed({
    id_Task,
    paths
  }: _Api___problemsFixed__Shell_): void {
    const problems_Task = this.model_Shell.problems_Task.get(id_Task)
    if (problems_Task === undefined) return
    const task = this.taskOf(id_Task)
    this.problemsHandled({
      id_Task,
      problems: problems_Task.problems.filter((problem_Task) => !paths.includes(problem_Task.path)),
      ids_Fixing: problems_Task.ids_Fixing.filter((id_Proposal) => {
        const proposal = task?.proposals.find((proposal_Each) => proposal_Each.id === id_Proposal)
        return proposal !== undefined && !paths.includes(proposal.path)
      }),
      paths_Fixing: problems_Task.paths_Fixing.filter((path) => !paths.includes(path))
    })
  }

  changed(): void {
    this.released()
    const state_Shell = this.state()
    for (const observer of this.observers) observer.changed(state_Shell)
  }

  tasksHandled(
    command_Tasks: _Command_Tasks_
  ): void {
    const model_Tasks = modelAfter__Command_Tasks({
      model_Tasks: this.model_Shell.model_Tasks,
      command: command_Tasks
    })
    if (model_Tasks === this.model_Shell.model_Tasks) return
    this.model_Shell = {
      ...this.model_Shell,
      model_Tasks
    }
  }

  documentsHandled(
    command_Documents: _Command_Documents_
  ): void {
    const model_Documents = modelAfter__Command_Documents({
      model_Documents: this.model_Shell.model_Documents,
      command: command_Documents
    })
    if (model_Documents === this.model_Shell.model_Documents) return
    this.model_Shell = {
      ...this.model_Shell,
      model_Documents
    }
  }

  pathNow(
    path: string
  ): string {
    let path_Now = path
    for (let count = 0; count < this.model_Shell.renames.length; count = count + 1) {
      if (this.isKept(path_Now) && this.documentOf(path_Now).isPresent) return path_Now
      const rename_Shell = this.model_Shell.renames.findLast((rename_Each) => rename_Each.path === path_Now)
      if (rename_Shell === undefined) return path_Now
      path_Now = rename_Shell.path_To
    }
    return path_Now
  }

  renamed(
    rename_Shell: _Rename_Shell_
  ): void {
    this.model_Shell = {
      ...this.model_Shell,
      renames: [
        ...this.model_Shell.renames,
        rename_Shell
      ]
    }
  }

  based({
    id_After,
    base_Edit
  }: _Api___based__Shell_): void {
    this.model_Shell = {
      ...this.model_Shell,
      bases_Edit: new Map([
        ...this.model_Shell.bases_Edit,
        [
          id_After,
          base_Edit
        ]
      ])
    }
  }

  taskOf(
    id_Task: string
  ): _Task_Tasks_ | undefined {
    return this.model_Shell.model_Tasks.tasks.find((task) => task.id === id_Task)
  }

  keptOf(
    id_Task: string
  ): _Task_Tasks_ | undefined {
    return this.model_Shell.model_Tasks.tasks.find((task) => task.kind === "OPEN" && task.from.kind === "KEPT" && task.from.id_Task === id_Task)
  }

  headOf({
    task,
    path
  }: _Api___headOf__Shell_): _Head_Document_ | undefined {
    return task.heads.find((head) => head.path === path)
  }

  baseOf({
    path,
    version
  }: _Api___baseOf__Shell_): _Base_Edit_ {
    const document = this.documentOf(path)
    const isKept = (version_Each: string) => version_Each === document.version || document.edits.some((edit) => edit.version_From === version_Each)
    const base_Client = this.model_Shell.bases_Edit.get(version)
    return isKept(version)
      ? {
        version,
        steps_Unseen: []
      }
      : base_Client !== undefined && isKept(base_Client.version)
        ? base_Client
        : {
          version: document.version,
          steps_Unseen: []
        }
  }

  documentOf(
    path: string
  ): _Document_Documents_ {
    const document = this.model_Shell.model_Documents.documents.find((document_Each) => document_Each.path === path)
    if (document === undefined) throw new Error(`${path} isn't kept`)
    return document
  }

  isKept(
    path: string
  ): boolean {
    return this.model_Shell.model_Documents.documents.some((document) => document.path === path)
  }

  jobOf(
    id_Job: string
  ): _Job_Shell_ | undefined {
    return this.model_Shell.jobs.find((job) => job.id === id_Job)
  }

  clashesOf({
    id_Task,
    landing
  }: _Api___clashesOf__Shell_): Array<string> {
    const task = this.taskOf(id_Task)
    if (task === undefined) return []
    return [...new Set(landing.proposals.map((proposal) => proposal.path))].flatMap((path) => {
      if (!this.isKept(path)) return []
      const proposals_Path = landing.proposals.filter((proposal) => proposal.path === path)
      const ids_Landing = proposals_Path.map((proposal) => proposal.id)
      const document = this.documentOf(path)
      const head = this.headOf({
        task,
        path
      }) ?? {
        path,
        version: document.version,
        proposed: [],
        stale: [],
        frames: []
      }
      const proposed_Now = carriedOf__Head({
        document,
        head
      }).proposed
      const proposed_Landed = landedOf__Head({
        document,
        head,
        proposed_Given: proposed_Now,
        landings: proposals_Path.map((proposal) => ({
          source: proposal.id,
          version: proposal.version,
          changes: proposal.changes
        }))
      }).proposed
      const refusalsOf = (proposed: Array<_Changes_Source_>) => [
        ...refusalsOf__Model({
          model_TextEditor: {
            document: document.text,
            proposed
          },
          sources_Around: []
        }),
        ...refusalsAcross__Sources(proposed)
      ]
      const proposed_Task = ids_Landing.reduce(
        (proposed, source) => proposedWithout__Source({
          proposed,
          source
        }),
        proposed_Now
      )
      const refusals_Before = new Set(refusalsOf(proposed_Task).map((refusal) => JSON.stringify(refusal)))
      return [...new Set(refusalsOf(proposed_Landed)
        .filter((refusal) => !refusals_Before.has(JSON.stringify(refusal)))
        .map((refusal) => {
          const isIn = (source: string) => source === refusal.source || refusal.reason.includes(`${source}'s`)
          const proposal_Landing = proposals_Path.find((proposal) => isIn(proposal.id))
          const source_Other = sourcesOf__Proposed(proposed_Task).find((source) => isIn(source))
          const proposal_Other = task.proposals.find((proposal) => proposal.id === source_Other)
          const name_Other = source_Other === undefined
            ? "another of its own changes"
            : proposal_Other === undefined
              ? "the person's own edits"
              : `proposal "${proposal_Other.title}"`
          return `${proposal_Landing === undefined ? "a proposal" : `proposal "${proposal_Landing.title}"`} can't be drawn with ${name_Other} on ${path}: one of its changes shares the span of one of theirs, or crosses its edge; a change has to take in another's whole span, or stay apart from it`
        }))]
    })
  }

  givensOf(
    job_Shell: _Job_Shell_
  ): Array<_Given_Job_> {
    const task = this.taskOf(job_Shell.id_Task)
    if (task === undefined) return []
    const paths = [
      ...new Set([
        job_Shell.path,
        ...pathsOf__Task({
          task
        })
      ])
    ].filter((path) => this.isKept(path))
    return paths.map((path) => {
      const document = this.documentOf(path)
      const head = this.headOf({
        task,
        path
      })
      const head_Carried = head === undefined
        ? undefined
        : carriedOf__Head({
          document,
          head
        })
      const proposed = head_Carried?.proposed ?? []
      const sources_Around = sourcesAround__Sources({
        proposed,
        sources: job_Shell.sources
      })
      const sources = sourcesOf__Proposed(proposed).filter((source) => isOwn__Source({
        task,
        source
      }) || job_Shell.sources.includes(source) || sources_Around.includes(source))
      const text = textWith__Sources({
        model_TextEditor: {
          document: document.text,
          proposed
        },
        sources
      })
      return {
        path,
        version: document.version,
        text_Document: document.text,
        ending: document.ending,
        proposed,
        sources,
        text,
        isPresent: isPresentWith__Sources({
          task,
          document,
          sources,
          text
        }),
        frames: head_Carried?.frames ?? []
      }
    })
  }

  jobsHandled(
    command_Jobs: _Command_Jobs_
  ): void {
    const jobs = jobsAfter__Command({
      jobs: this.model_Shell.jobs,
      command: command_Jobs
    })
    if (jobs === this.model_Shell.jobs) return
    this.model_Shell = {
      ...this.model_Shell,
      jobs
    }
  }

  landed({
    job_Shell,
    landing
  }: _Api___landed__Shell_): _Landing_Job_ {
    const id_Task = job_Shell.id_Task
    const isCurrent = (id: string) => jobOf__Request({
      jobs: this.model_Shell.jobs,
      id_Task,
      id_Request: id
    })?.id === job_Shell.id && idsOf__Started({
      task: this.taskOf(id_Task)
    }).includes(id)
    const ids_Current = job_Shell.requests.flatMap((request) => isCurrent(request.id) ? [request.id] : [])
    for (const proposal of landing.proposals) {
      this.tasksHandled({
        kind: "PROPOSE",
        id_Task,
        proposal: {
          id: proposal.id,
          path: proposal.path,
          effect: proposal.effect,
          title: proposal.title,
          rationale: proposal.rationale
        },
        stamp: stampOf({
          by: "AGENT",
          at: this.at
        })
      })
    }
    const task_Landed = this.taskOf(id_Task)
    for (const path of [...new Set(landing.proposals.map((proposal) => proposal.path))]) {
      const proposals_Path = landing.proposals.filter((proposal) => proposal.path === path)
      if (task_Landed === undefined || proposals_Path.every((proposal) => proposal.changes.length === 0) && this.headOf({
        task: task_Landed,
        path
      }) === undefined) continue
      const given = job_Shell.state.kind === "BEING_WORKED_ON" ? job_Shell.state.givens.find((given_Each) => given_Each.path === path) : undefined
      this.restated({
        id_Task,
        path,
        change: (head) => landedOf__Head({
          document: this.documentOf(path),
          head,
          proposed_Given: given?.proposed ?? (path === job_Shell.path ? job_Shell.proposed : head.proposed),
          landings: proposals_Path.map((proposal) => ({
            source: proposal.id,
            version: proposal.version,
            changes: proposal.changes
          }))
        })
      })
    }
    for (const path of [...new Set(landing.frames.map((frame) => frame.path))]) {
      if (!this.isKept(path)) continue
      const frames_Path = landing.frames.filter((frame) => frame.path === path)
      const frames_Carried = frames_Path.flatMap((frame) => carriedOf__Head({
        document: this.documentOf(path),
        head: {
          path,
          version: frame.version,
          proposed: [],
          stale: [],
          frames: [
            {
              kind: "PROPOSED",
              first: frame.first,
              last: frame.last
            }
          ]
        }
      }).frames.map((frame_Carried) => ({
        frame: frame_Carried,
        why: frame.why
      })))
      this.restated({
        id_Task,
        path,
        change: (head) => ({
          ...head,
          frames: mergedOf__Frames([
            ...head.frames.map((frame_Head) => reshapedOf__Frame({
              frame: frame_Head,
              landeds: frames_Carried
            })),
            ...frames_Carried.map((landed) => landed.frame)
          ])
        })
      })
    }
    const ids_Proposed = ids_Current.filter((id) => landing.proposals.some((proposal) => proposal.ids_Request.includes(id)))
    for (const id of ids_Proposed) {
      this.tasksHandled({
        kind: "ADDRESS",
        id_Task,
        ids_Request: [id],
        answer: {
          kind: "PROPOSALS",
          ids_Proposal: landing.proposals.flatMap((proposal) => proposal.ids_Request.includes(id) ? [proposal.id] : [])
        },
        note: landing.notes.find((note) => note.id_Request === id)?.note ?? "",
        stamp: stampOf({
          by: "AGENT",
          at: this.at
        })
      })
    }
    const ids_Nothing = ids_Current.filter((id) => !ids_Proposed.includes(id))
    for (const id of ids_Nothing) {
      this.tasksHandled({
        kind: "ADDRESS",
        id_Task,
        ids_Request: [id],
        answer: {
          kind: "NOTHING"
        },
        note: landing.nothings.find((nothing) => nothing.id_Request === id)?.note ?? "",
        stamp: stampOf({
          by: "AGENT",
          at: this.at
        })
      })
    }
    return {
      job_Shell,
      sources: landing.proposals.map((proposal) => proposal.id),
      ids_Addressed: ids_Nothing
    }
  }

  requestsOf__Rerun({
    id_Task,
    source
  }: _Api___requestsOf__Rerun__Shell_): Array<_Request_Round_> {
    const round = this.taskOf(id_Task)?.proposals.find((proposal) => proposal.id === source)?.round
    const requests = round?.kind === "ASKED" ? round.requests : []
    return requests.length > 0
      ? requests
      : [
        {
          notes: "Again, on the document as it is now.",
          aim: {
            kind: "PROPOSAL",
            id_Proposal: source,
            words: {
              kind: "ALL"
            }
          }
        }
      ]
  }

  restated({
    id_Task,
    path,
    change
  }: _Api___restated__Shell_): void {
    const task = this.taskOf(id_Task)
    if (task === undefined) return
    this.tasksHandled({
      kind: "RESTATE",
      id_Task,
      head: change(this.headOf({
        task,
        path
      }) ?? {
        path,
        version: this.documentOf(path).version,
        proposed: [],
        stale: [],
        frames: []
      })
    })
  }

  carried({
    path,
    ids_Except
  }: _Api___carried__Shell_): void {
    const document = this.documentOf(path)
    for (const task of this.model_Shell.model_Tasks.tasks) {
      const head = this.headOf({
        task,
        path
      })
      if (task.kind !== "OPEN" || ids_Except.includes(task.id) || head === undefined) continue
      this.tasksHandled({
        kind: "RESTATE",
        id_Task: task.id,
        head: carriedOf__Head({
          document,
          head
        })
      })
    }
  }

  released(): void {
    for (const document of this.model_Shell.model_Documents.documents) {
      const versions = [
        ...this.model_Shell.model_Tasks.tasks.flatMap((task) => task.proposals.flatMap((proposal) => {
          const isRunning = task.requests.some((request) => request.status.kind === "WITH_AGENT" && request.aim.kind === "PROPOSAL" && request.aim.id_Proposal === proposal.id)
          return isRunning && proposal.round.kind === "ASKED" && proposal.path === document.path ? [proposal.round.version] : []
        })),
        ...this.model_Shell.jobs.flatMap((job) => job.state.kind === "BEING_WORKED_ON"
          ? job.state.givens.flatMap((given) => given.path === document.path ? [given.version] : [])
          : []),
        ...this.model_Shell.model_Tasks.tasks.flatMap((task) => task.kind === "OPEN" && task.seen.kind === "TAKEN"
          ? task.seen.files.flatMap((file_Seen) => file_Seen.path === document.path ? [file_Seen.version] : [])
          : []),
        ...document.edits.slice(-COUNT_KEPT__EDITS).map((edit) => edit.version_From)
      ]
      this.documentsHandled({
        kind: "RELEASE",
        path: document.path,
        versions
      })
    }
    const bases_Edit = new Map([...this.model_Shell.bases_Edit].filter((entry_Base) => this.model_Shell.model_Documents.documents.some((document) => document.version === entry_Base[1].version || document.edits.some((edit) => edit.version_From === entry_Base[1].version))))
    if (bases_Edit.size === this.model_Shell.bases_Edit.size) return
    this.model_Shell = {
      ...this.model_Shell,
      bases_Edit
    }
  }

  freshened({
    id_Task,
    sources
  }: _Api___freshened__Shell_): void {
    const task = this.taskOf(id_Task)
    for (const head of task?.heads ?? []) {
      if (!head.stale.some((stale_Source) => sources.includes(stale_Source.source))) continue
      this.restated({
        id_Task,
        path: head.path,
        change: (head_Each) => ({
          ...head_Each,
          stale: head_Each.stale.filter((stale_Source) => !sources.includes(stale_Source.source))
        })
      })
    }
  }

  started({
    id_Task,
    scope,
    path
  }: _Api___started__Shell_): void {
    const task = this.taskOf(id_Task)
    if (task === undefined || task.kind !== "OPEN") return
    const path_Now = this.pathNow(path)
    const ids_Before = idsOf__Started({
      task
    })
    this.tasksHandled({
      kind: "START",
      id_Task,
      scope,
      stamp: stampOf({
        by: "HUMAN",
        at: this.at
      })
    })
    const ids_Started = idsOf__Started({
      task: this.taskOf(id_Task)
    }).filter((id) => !ids_Before.includes(id))
    const requests_Started = (this.taskOf(id_Task)?.requests ?? []).filter((request) => ids_Started.includes(request.id))
    const pathOf__Request = (request: _Request_Tasks_) => {
      const proposal = request.aim.kind === "PROPOSAL" ? task.proposals.find((proposal_Each) => request.aim.kind === "PROPOSAL" && proposal_Each.id === request.aim.id_Proposal) : undefined
      return proposal !== undefined && this.isKept(proposal.path) ? proposal.path : path_Now
    }
    const paths_Job = [...new Set(requests_Started.map(pathOf__Request))]
    for (const path_Job of paths_Job) {
      const requests_Job = requests_Started.filter((request) => pathOf__Request(request) === path_Job)
      const sources = task.proposals.flatMap((proposal) => requests_Job.some((request) => request.aim.kind === "PROPOSAL" && request.aim.id_Proposal === proposal.id) ? [proposal.id] : [])
      const job_Shell: _Job_Shell_ = {
        id: idOf__Job_Next({
          jobs: this.model_Shell.jobs
        }),
        id_Task,
        scope,
        requests: requests_Job,
        sources,
        path: path_Job,
        version: this.documentOf(path_Job).version,
        proposed: (this.headOf({
          task,
          path: path_Job
        })?.proposed ?? []).filter((changes_Source) => sources.includes(changes_Source.source)),
        queued: this.at,
        state: {
          kind: "QUEUED",
          offer: {
            kind: "NONE"
          }
        },
        ids_Question: []
      }
      this.jobsHandled({
        kind: "QUEUE",
        job_Shell
      })
      this.effects = [
        ...this.effects,
        {
          kind: "STARTED",
          job_Shell
        }
      ]
    }
  }

  stopped({
    id_Task,
    scope
  }: _Api___stopped__Shell_): void {
    const task = this.taskOf(id_Task)
    if (task === undefined) return
    const ids_Before = idsOf__Started({
      task
    })
    this.tasksHandled({
      kind: "STOP",
      id_Task,
      scope
    })
    const jobOf = (id: string) => jobOf__Request({
      jobs: this.model_Shell.jobs,
      id_Task,
      id_Request: id
    })
    const ids_Job = [
      ...new Set(ids_Before.flatMap((id) => {
        const job = jobOf(id)
        return idsOf__Started({
          task: this.taskOf(id_Task)
        }).includes(id) || job === undefined || !isLive__Job({
          job
        })
          ? []
          : [job.id]
      }))
    ]
    const ids_Rest = idsOf__Started({
      task: this.taskOf(id_Task)
    }).filter((id) => ids_Job.includes(jobOf(id)?.id ?? ""))
    if (ids_Rest.length > 0) {
      this.tasksHandled({
        kind: "STOP",
        id_Task,
        scope: {
          kind: "REQUESTS",
          ids_Request: ids_Rest
        }
      })
    }
    const ids_After = idsOf__Started({
      task: this.taskOf(id_Task)
    })
    const ids_Stopped = ids_Before.filter((id) => !ids_After.includes(id))
    for (const id_Job of ids_Job) {
      this.jobsHandled({
        kind: "CANCEL",
        id_Job,
        at: this.at
      })
    }
    this.effects = [
      ...this.effects,
      {
        kind: "STOPPED",
        stop_Shell: {
          id_Task,
          scope,
          ids_Request: ids_Stopped,
          ids_Job
        }
      }
    ]
  }

  accepted({
    id_Task,
    ids_Proposal
  }: _Api___accepted__Shell_): void {
    for (const id_Proposal of ids_Proposal) {
      this.tasksHandled({
        kind: "DECIDE",
        id_Task,
        id_Proposal,
        decision: "ACCEPTED",
        stamp: stampOf({
          by: "HUMAN",
          at: this.at
        })
      })
    }
    this.freshened({
      id_Task,
      sources: ids_Proposal
    })
  }

  ended({
    id_Task,
    kind_End
  }: _Api___ended__Shell_): void {
    this.tasksHandled({
      kind: kind_End,
      id_Task,
      stamp: stampOf({
        by: "HUMAN",
        at: this.at
      })
    })
    const task = this.taskOf(id_Task)
    if (task === undefined || task.kind !== "RESOLVED" || task.resolution.how !== "APPLIED") return
    for (const head of task.heads) {
      if (!this.isKept(head.path)) continue
      const document = this.documentOf(head.path)
      const sources = sourcesOf__Proposed(head.proposed).filter((source) => isOwn__Source({
        task,
        source
      }))
      this.documentsHandled({
        kind: "APPLY",
        path: head.path,
        version: head.version,
        proposed: head.proposed,
        from: {
          kind: "APPLIED",
          id_Task
        },
        sources,
        isPresent: isPresentWith__Sources({
          task,
          document,
          sources,
          text: textWith__Sources({
            model_TextEditor: {
              document: document.text,
              proposed: head.proposed
            },
            sources
          })
        })
      })
      this.carried({
        path: head.path,
        ids_Except: [id_Task]
      })
    }
    for (const proposal of task.proposals) {
      const effect = proposal.effect
      if (effect.kind !== "RENAME" || proposal.decision.kind !== "ACCEPTED" || !this.isKept(proposal.path) || (this.isKept(effect.path_To) && this.documentOf(effect.path_To).isPresent)) continue
      this.carried({
        path: proposal.path,
        ids_Except: [id_Task]
      })
      this.documentsHandled({
        kind: "RENAME",
        path: proposal.path,
        path_To: effect.path_To,
        text: this.documentOf(proposal.path).text,
        ending: this.documentOf(proposal.path).ending,
        from: {
          kind: "APPLIED",
          id_Task
        }
      })
      this.tasksHandled({
        kind: "MOVE_FILE",
        path: proposal.path,
        path_To: effect.path_To
      })
      this.renamed({
        path: proposal.path,
        path_To: effect.path_To
      })
    }
  }

  dropped(): void {
    for (const job of this.model_Shell.jobs) {
      if (!isLive__Job({
        job
      }) || this.taskOf(job.id_Task)?.kind === "OPEN") continue
      this.jobsHandled({
        kind: "CANCEL",
        id_Job: job.id,
        at: this.at
      })
    }
    const ids_Gone = [...new Set(this.model_Shell.jobs.flatMap((job) => this.taskOf(job.id_Task) === undefined ? [job.id_Task] : []))]
    if (ids_Gone.length === 0) return
    this.jobsHandled({
      kind: "COLLECT",
      ids_Task: ids_Gone
    })
  }
}

interface _Api__Shell_ {
  model_Shell: _Model_Shell_
  clock: () => number
  observers: Array<_Observer_Shell_>
}

interface _Model_Shell_ {
  model_Tasks: _Model_Tasks_
  model_Documents: _Model_Documents_
  jobs: Array<_Job_Shell_>
  renames: Array<_Rename_Shell_>
  bases_Edit: Map<string, _Base_Edit_>
  problems_Task: Map<string, _Problems_Task_>
}

interface _Problem_Task_ {
  path: string
  line: number
  range: _Range_Text_
  label: string
}

// a task's problems, and what fixes them: the undecided proposals each
// leaving its file parsing, accepted alone, where it has problems now; the
// files with problems that everything waiting on you in them, accepted at
// once, leaves parsing
interface _Problems_Task_ {
  id_Task: string
  problems: Array<_Problem_Task_>
  ids_Fixing: Array<string>
  paths_Fixing: Array<string>
}

type _Effect_Shell_ = _STARTED_Effect_Shell_ | _STOPPED_Effect_Shell_ | _LANDED_Effect_Shell_ | _ENDED_Effect_Shell_

interface __BASE_Effect_Shell_<Kind extends string> {
  kind: Kind
}

interface _STARTED_Effect_Shell_ extends __BASE_Effect_Shell_<"STARTED"> {
  job_Shell: _Job_Shell_
}

interface _STOPPED_Effect_Shell_ extends __BASE_Effect_Shell_<"STOPPED"> {
  stop_Shell: _Stop_Shell_
}

interface _LANDED_Effect_Shell_ extends __BASE_Effect_Shell_<"LANDED"> {
  landing_Job: _Landing_Job_
}

interface _ENDED_Effect_Shell_ extends __BASE_Effect_Shell_<"ENDED"> {
  id_Task: string
}

interface _Api___endingsOf__Tasks_ {
  tasks_Before: Array<_Task_Tasks_>
  tasks: Array<_Task_Tasks_>
}

function endingsOf__Tasks({
  tasks_Before,
  tasks
}: _Api___endingsOf__Tasks_): Array<_ENDED_Effect_Shell_> {
  return tasks_Before.flatMap((task_Before) => task_Before.kind === "OPEN" && tasks.find((task) => task.id === task_Before.id)?.kind !== "OPEN"
    ? [
      {
        kind: "ENDED",
        id_Task: task_Before.id
      }
    ]
    : [])
}

interface _Observer_Shell_ {
  changed: (state_Shell: _State_Shell_) => void
  effected: (effect_Shell: _Effect_Shell_) => void
}

interface _State_Shell_ {
  model_Tasks: _Model_Tasks_
  documents: Array<_Document_Shell_>
  jobs: Array<_Job_Shell_>
  renames: Array<_Rename_Shell_>
  problems: Array<_Problems_Task_>
}

interface _Document_Shell_ {
  path: string
  version: string
  text: _Text_Model_
  ending: _Ending_File_
  isPresent: boolean
}

interface _Rename_Shell_ {
  path: string
  path_To: string
}

interface _Stop_Shell_ {
  id_Task: string
  scope: _Scope_Tasks_
  ids_Request: Array<string>
  ids_Job: Array<string>
}

interface _Landing_Job_ {
  job_Shell: _Job_Shell_
  sources: Array<string>
  ids_Addressed: Array<string>
}

const COUNT_KEPT__EDITS = 64

interface _Api___baseOf__Shell_ {
  path: string
  version: string
}

interface _Api___based__Shell_ {
  id_After: string
  base_Edit: _Base_Edit_
}

interface _Base_Edit_ {
  version: string
  steps_Unseen: Array<_TEXT_Step_Transaction_>
}

interface _Api___headOf__Shell_ {
  task: _Task_Tasks_
  path: string
}

interface _Api___clashesOf__Shell_ {
  id_Task: string
  landing: _Landing_Handed_
}

interface _Api___landed__Shell_ {
  job_Shell: _Job_Shell_
  landing: _Landing_Handed_
}

interface _Api___requestsOf__Rerun__Shell_ {
  id_Task: string
  source: string
}

interface _Api___restated__Shell_ {
  id_Task: string
  path: string
  change: (head: _Head_Document_) => _Head_Document_
}

interface _Api___carried__Shell_ {
  path: string
  ids_Except: Array<string>
}

interface _Api___freshened__Shell_ {
  id_Task: string
  sources: Array<string>
}

interface _Api___started__Shell_ {
  id_Task: string
  scope: _Scope_Tasks_
  path: string
}

interface _Api___stopped__Shell_ {
  id_Task: string
  scope: _Scope_Tasks_
}

interface _Api___problemsFixed__Shell_ {
  id_Task: string
  paths: Array<string>
}

interface _Api___accepted__Shell_ {
  id_Task: string
  ids_Proposal: Array<string>
}

interface _Api___ended__Shell_ {
  id_Task: string
  kind_End: _Kind_End_
}

interface _Api___handle__Command_Shell_<Kind extends _Command_Shell_["kind"]> {
  shell: _Shell_
  command_Shell: Extract<
    _Command_Shell_,
    __BASE_Command_Shell_<Kind>
  >
}

type _Result_Shell_ = _DONE_Result_Shell_ | _DECLINED_Result_Shell_ | _KEPT_Result_Shell_

interface __BASE_Result_Shell_<Kind extends string> {
  kind: Kind
}

interface _DONE_Result_Shell_ extends __BASE_Result_Shell_<"DONE"> {}

interface _DECLINED_Result_Shell_ extends __BASE_Result_Shell_<"DECLINED"> {
  reasons: Array<string>
}

interface _KEPT_Result_Shell_ extends __BASE_Result_Shell_<"KEPT"> {
  id_Task_Ended: string
  id_Task: string
}

function handle__Command_Shell<Kind extends _Command_Shell_["kind"]>({
  shell,
  command_Shell
}: _Api___handle__Command_Shell_<Kind>): _Result_Shell_ {
  const handle = HANDLERMAP__SHELL[command_Shell.kind]
  return handle({
    shell,
    command_Shell
  })
}

type _Command_Shell_ = _PROBLEMS_Command_Shell_ | _OPEN_DOCUMENT__Command_Shell_ | _EDIT_Command_Shell_ | _REQUEST_Command_Shell_ | _DRAFT_Command_Shell_ | _START_Command_Shell_ | _STOP_Command_Shell_ | _TASKS_Command_Shell_ | _DECIDE_Command_Shell_ | _DISMISS_PROPOSAL__Command_Shell_ | _ACCEPT_Command_Shell_ | _SETTLE_Command_Shell_ | _END_Command_Shell_ | _RERUN_Command_Shell_ | _TAKE_Command_Shell_ | _CHECK_IN__Command_Shell_ | _OFFER_Command_Shell_ | _HEAR_Command_Shell_ | _HAND_BACK__Command_Shell_ | _ASK_Command_Shell_ | _ANSWER_Command_Shell_ | _FRAME_Command_Shell_ | _MOVE_FILE__Command_Shell_ | _READ_FILE__Command_Shell_ | _DELETE_FILE__Command_Shell_

interface __BASE_Command_Shell_<Kind extends string> {
  kind: Kind
}

interface _OPEN_DOCUMENT__Command_Shell_ extends __BASE_Command_Shell_<"OPEN_DOCUMENT"> {
  path: string
  text: _Text_Model_
  ending: _Ending_File_
  isPresent: boolean
}

interface _EDIT_Command_Shell_ extends __BASE_Command_Shell_<"EDIT"> {
  path: string
  version: string
  id_After: string
  transaction: _Transaction_Model_
  mode: _Mode_Edit_
}

type _Mode_Edit_ = _MANUAL_Mode_Edit_ | _TASK_Mode_Edit_

interface __BASE_Mode_Edit_<Kind extends string> {
  kind: Kind
}

interface _MANUAL_Mode_Edit_ extends __BASE_Mode_Edit_<"MANUAL"> {}

interface _TASK_Mode_Edit_ extends __BASE_Mode_Edit_<"TASK"> {
  id_Task: string
  proposed_Before: Array<_Changes_Source_>
  proposed: Array<_Changes_Source_>
}

interface _REQUEST_Command_Shell_ extends __BASE_Command_Shell_<"REQUEST"> {
  id_Task: string
  request: _Request_Made_
  isStarting: boolean
  path: string
}

interface _Request_Made_ {
  id: string
  notes: string
  aim: _Aim_Request_Tasks_
}

interface _DRAFT_Command_Shell_ extends __BASE_Command_Shell_<"DRAFT"> {
  request: _Request_Made_
  isStarting: boolean
  path: string
}

interface _START_Command_Shell_ extends __BASE_Command_Shell_<"START"> {
  id_Task: string
  scope: _Scope_Tasks_
  path: string
}

interface _STOP_Command_Shell_ extends __BASE_Command_Shell_<"STOP"> {
  id_Task: string
  scope: _Scope_Tasks_
}

interface _TASKS_Command_Shell_ extends __BASE_Command_Shell_<"TASKS"> {
  command_Tasks: _EDIT_Command_Tasks_ | _REMOVE_Command_Tasks_ | _DISMISS_Command_Tasks_ | _COLLECT_Command_Tasks_ | _READ_PROPOSAL__Command_Tasks_
}

interface _PROBLEMS_Command_Shell_ extends __BASE_Command_Shell_<"PROBLEMS"> {
  problems_Task: _Problems_Task_
}

interface _DECIDE_Command_Shell_ extends __BASE_Command_Shell_<"DECIDE"> {
  id_Task: string
  id_Proposal: string
  decision: _Kind_Decision_
}

interface _DISMISS_PROPOSAL__Command_Shell_ extends __BASE_Command_Shell_<"DISMISS_PROPOSAL"> {
  id_Task: string
  id_Proposal: string
}

interface _ACCEPT_Command_Shell_ extends __BASE_Command_Shell_<"ACCEPT"> {
  id_Task: string
  paths: Array<string>
}

interface _SETTLE_Command_Shell_ extends __BASE_Command_Shell_<"SETTLE"> {
  id_Task: string
  path: string
  source: string
  way: _Way_Settle_
}

interface _END_Command_Shell_ extends __BASE_Command_Shell_<"END"> {
  id_Task: string
  kind_End: _Kind_End_
}

type _Kind_End_ = "APPLY" | "CANCEL" | "DISCARD"

interface _RERUN_Command_Shell_ extends __BASE_Command_Shell_<"RERUN"> {
  id_Task: string
  id_Proposal: string
  path: string
}

interface _TAKE_Command_Shell_ extends __BASE_Command_Shell_<"TAKE"> {
  id_Job: string
  note: string
}

interface _CHECK_IN__Command_Shell_ extends __BASE_Command_Shell_<"CHECK_IN"> {
  id_Job: string
  note: string
}

interface _OFFER_Command_Shell_ extends __BASE_Command_Shell_<"OFFER"> {
  id_Job: string
  at: number
}

interface _HEAR_Command_Shell_ extends __BASE_Command_Shell_<"HEAR"> {
  id_Job: string
}


interface _HAND_BACK__Command_Shell_ extends __BASE_Command_Shell_<"HAND_BACK"> {
  id_Job: string
  landing: _Landing_Handed_
}

interface _ASK_Command_Shell_ extends __BASE_Command_Shell_<"ASK"> {
  id_Job: string
  id_Question: string
  on: _On_Question_
  text: string
}

interface _ANSWER_Command_Shell_ extends __BASE_Command_Shell_<"ANSWER"> {
  id_Task: string
  id_Question: string
  text: string
}

interface _MOVE_FILE__Command_Shell_ extends __BASE_Command_Shell_<"MOVE_FILE"> {
  path: string
  path_To: string
  text: _Text_Model_
  ending: _Ending_File_
}

interface _READ_FILE__Command_Shell_ extends __BASE_Command_Shell_<"READ_FILE"> {
  path: string
  text: _Text_Model_
  ending: _Ending_File_
}

interface _DELETE_FILE__Command_Shell_ extends __BASE_Command_Shell_<"DELETE_FILE"> {
  path: string
}

interface _FRAME_Command_Shell_ extends __BASE_Command_Shell_<"FRAME"> {
  id_Task: string
  path: string
  frames: Array<_Lines_Frame_>
  frames_Yours: Array<_Lines_Frame_>
}

interface _Reaction_Shell_ {
  name: string
  reacted: (api_Reaction: _Api___reacted__Shell_) => Array<_Command_Tasks_>
}

interface _Api___reacted__Shell_ {
  jobs_Before: Array<_Job_Shell_>
  jobs: Array<_Job_Shell_>
  at: number
}

const REACTIONS__SHELL: Array<_Reaction_Shell_> = [
  {
    name: "a job that ends lapses the questions it left open, yours if you stopped it, the agent's if it handed it back",
    reacted: ({
      jobs_Before,
      jobs,
      at
    }) => jobs.flatMap((job_Shell): Array<_Command_Tasks_> => {
      const job_Before = jobs_Before.find((job) => job.id === job_Shell.id)
      return job_Before === undefined || job_Shell.ids_Question.length === 0 || !isLive__Job({
        job: job_Before
      }) || isLive__Job({
        job: job_Shell
      })
        ? []
        : [
          {
            kind: "LAPSE",
            id_Task: job_Shell.id_Task,
            ids_Question: job_Shell.ids_Question,
            stamp: stampOf({
              by: job_Shell.state.kind === "DONE" ? "AGENT" : "HUMAN",
              at
            })
          }
        ]
    })
  },
  {
    name: "a job queued on a proposal's requests begins the proposal's round, against the file's version it's queued on, with what it's asked",
    reacted: ({
      jobs_Before,
      jobs
    }) => jobs.flatMap((job_Shell): Array<_Command_Tasks_> => jobs_Before.some((job) => job.id === job_Shell.id)
      ? []
      : job_Shell.sources.map((source) => ({
        kind: "BEGIN_ROUND",
        id_Task: job_Shell.id_Task,
        id_Proposal: source,
        version: job_Shell.version,
        requests: job_Shell.requests.flatMap((request) => request.aim.kind === "PROPOSAL" && request.aim.id_Proposal === source
          ? [
            {
              notes: request.notes,
              aim: request.aim
            }
          ]
          : [])
      })))
  }
]

type _HandlerMap__Shell_ = {
  [Kind in _Command_Shell_["kind"]]: (api_Handler: _Api___handle__Command_Shell_<Kind>) => _Result_Shell_
}

const HANDLERMAP__SHELL: _HandlerMap__Shell_ = {
  OPEN_DOCUMENT: ({
    shell,
    command_Shell
  }) => {
    if (shell.isKept(command_Shell.path)) return RESULT_DONE
    shell.documentsHandled({
      kind: "OPEN",
      path: command_Shell.path,
      text: command_Shell.text,
      ending: command_Shell.ending,
      isPresent: command_Shell.isPresent
    })
    return RESULT_DONE
  },
  EDIT: ({
    shell,
    command_Shell
  }) => {
    const path = command_Shell.path
    const mode = command_Shell.mode
    if (!shell.isKept(path)) {
      return resultOf__Reasons({
        reasons: reasonsOf__File({
          shell,
          path
        })
      })
    }
    if (mode.kind === "TASK" && shell.taskOf(mode.id_Task) === undefined) {
      return resultOf__Reasons({
        reasons: [`there's no task ${mode.id_Task}, so what you typed in it can't be kept`]
      })
    }
    const base = shell.baseOf({
      path,
      version: command_Shell.version
    })
    const rebased = rebasedOf__Steps({
      steps: stepsOf__Document({
        transaction: command_Shell.transaction
      }),
      steps_Over: [
        ...base.steps_Unseen,
        ...stepsSince__Version({
          document: shell.documentOf(path),
          version: base.version
        })
      ]
    })
    const [
      step_First,
      ...steps_Rest
    ] = rebased.steps
    if (step_First !== undefined) {
      shell.documentsHandled({
        kind: "EDIT",
        path,
        version: shell.documentOf(path).version,
        transaction: {
          steps: [
            step_First,
            ...steps_Rest
          ]
        },
        from: {
          kind: "YOURS"
        }
      })
    }
    shell.based({
      id_After: command_Shell.id_After,
      base_Edit: step_First === undefined
        ? base
        : {
          version: shell.documentOf(path).version,
          steps_Unseen: rebased.steps_Over
        }
    })
    const result_Shell = mode.kind === "TASK"
      ? resultOf__Edit_Task({
        shell,
        path,
        version: step_First === undefined ? base.version : shell.documentOf(path).version,
        mode
      })
      : RESULT_DONE
    shell.carried({
      path,
      ids_Except: mode.kind === "TASK"
        ? [
          mode.id_Task,
          ...(result_Shell.kind === "KEPT" ? [result_Shell.id_Task] : [])
        ]
        : []
    })
    return result_Shell
  },
  REQUEST: ({
    shell,
    command_Shell
  }) => {
    const result_Shell = resultOf__Changing({
      shell,
      id_Task: command_Shell.id_Task,
      change: () => shell.tasksHandled({
        kind: "REQUEST",
        id_Task: command_Shell.id_Task,
        request: command_Shell.request,
        stamp: stampOf({
          by: "HUMAN",
          at: shell.at
        })
      }),
      reasons: [`there's a request ${command_Shell.request.id} already`]
    })
    if (result_Shell.kind === "DECLINED" || !command_Shell.isStarting) return result_Shell
    shell.started({
      id_Task: command_Shell.id_Task,
      scope: {
        kind: "REQUESTS",
        ids_Request: [command_Shell.request.id]
      },
      path: command_Shell.path
    })
    return result_Shell
  },
  DRAFT: ({
    shell,
    command_Shell
  }) => {
    const id_Task = idOf__Task_Next({
      tasks: shell.model_Shell.model_Tasks.tasks
    })
    shell.tasksHandled({
      kind: "DRAFT",
      id_Task,
      name: command_Shell.request.notes,
      request: command_Shell.request,
      stamp: stampOf({
        by: "HUMAN",
        at: shell.at
      })
    })
    if (!command_Shell.isStarting) return RESULT_DONE
    shell.started({
      id_Task,
      scope: {
        kind: "REQUESTS",
        ids_Request: [command_Shell.request.id]
      },
      path: command_Shell.path
    })
    return RESULT_DONE
  },
  START: ({
    shell,
    command_Shell
  }) => resultOf__Changing({
    shell,
    id_Task: command_Shell.id_Task,
    change: () => shell.started({
      id_Task: command_Shell.id_Task,
      scope: command_Shell.scope,
      path: command_Shell.path
    }),
    reasons: ["nothing's staged there to start"]
  }),
  STOP: ({
    shell,
    command_Shell
  }) => resultOf__Changing({
    shell,
    id_Task: command_Shell.id_Task,
    change: () => shell.stopped({
      id_Task: command_Shell.id_Task,
      scope: command_Shell.scope
    }),
    reasons: ["nothing's with the agent there to stop"]
  }),
  TASKS: ({
    shell,
    command_Shell
  }) => {
    const model_Tasks = shell.model_Shell.model_Tasks
    shell.tasksHandled(command_Shell.command_Tasks)
    return shell.model_Shell.model_Tasks === model_Tasks
      ? resultOf__Reasons({
        reasons: reasonsOf__Command_Tasks({
          shell,
          command_Tasks: command_Shell.command_Tasks
        })
      })
      : RESULT_DONE
  },
  PROBLEMS: ({
    shell,
    command_Shell
  }) => {
    shell.problemsHandled(command_Shell.problems_Task)
    return RESULT_DONE
  },
  DECIDE: ({
    shell,
    command_Shell
  }) => {
    if (command_Shell.decision === "ACCEPTED" && shell.model_Shell.problems_Task.get(command_Shell.id_Task)?.ids_Fixing.includes(command_Shell.id_Proposal) === false) {
      return resultOf__Reasons({
        reasons: [REASON_PROBLEMS]
      })
    }
    if (shell.taskOf(command_Shell.id_Task)?.proposals.some((proposal) => proposal.id === command_Shell.id_Proposal) === false) {
      return resultOf__Reasons({
        reasons: [`there's no proposal ${command_Shell.id_Proposal}`]
      })
    }
    shell.freshened({
      id_Task: command_Shell.id_Task,
      sources: [command_Shell.id_Proposal]
    })
    return resultOf__Changing({
      shell,
      id_Task: command_Shell.id_Task,
      change: () => {
        shell.tasksHandled({
          kind: "DECIDE",
          id_Task: command_Shell.id_Task,
          id_Proposal: command_Shell.id_Proposal,
          decision: command_Shell.decision,
          stamp: stampOf({
            by: "HUMAN",
            at: shell.at
          })
        })
        if (command_Shell.decision === "ACCEPTED") {
          shell.problemsFixed({
            id_Task: command_Shell.id_Task,
            paths: (shell.taskOf(command_Shell.id_Task)?.proposals ?? []).filter((proposal) => proposal.id === command_Shell.id_Proposal).map((proposal) => proposal.path)
          })
        }
      },
      reasons: [`it's ${command_Shell.decision.toLowerCase()} already`]
    })
  },
  DISMISS_PROPOSAL: ({
    shell,
    command_Shell
  }) => {
    const task = shell.taskOf(command_Shell.id_Task)
    if (task?.kind !== "OPEN") {
      return resultOf__Reasons({
        reasons: reasonsOf__Task({
          shell,
          id_Task: command_Shell.id_Task
        })
      })
    }
    const proposal = task.proposals.find((proposal_Each) => proposal_Each.id === command_Shell.id_Proposal)
    if (proposal === undefined) {
      return resultOf__Reasons({
        reasons: [`there's no proposal ${command_Shell.id_Proposal}`]
      })
    }
    shell.freshened({
      id_Task: command_Shell.id_Task,
      sources: [command_Shell.id_Proposal]
    })
    shell.restated({
      id_Task: command_Shell.id_Task,
      path: proposal.path,
      change: (head) => ({
        ...head,
        proposed: proposedWithout__Source({
          proposed: head.proposed,
          source: command_Shell.id_Proposal
        })
      })
    })
    return resultOf__Changing({
      shell,
      id_Task: command_Shell.id_Task,
      change: () => shell.tasksHandled({
        kind: "DISMISS_PROPOSAL",
        id_Task: command_Shell.id_Task,
        id_Proposal: command_Shell.id_Proposal,
        stamp: stampOf({
          by: "HUMAN",
          at: shell.at
        })
      }),
      reasons: ["it's dismissed already"]
    })
  },
  ACCEPT: ({
    shell,
    command_Shell
  }) => {
    const task = shell.taskOf(command_Shell.id_Task)
    if (task?.kind !== "OPEN") {
      return resultOf__Reasons({
        reasons: reasonsOf__Task({
          shell,
          id_Task: command_Shell.id_Task
        })
      })
    }
    const ids_Waiting = idsWaitingOf__Paths({
      task,
      paths: command_Shell.paths
    })
    if (ids_Waiting.length === 0) {
      return resultOf__Reasons({
        reasons: ["there's nothing waiting on you there to accept"]
      })
    }
    const paths_Waiting = command_Shell.paths.filter((path) => idsWaitingOf__Paths({
      task,
      paths: [path]
    }).length > 0)
    const paths_Fixing = shell.model_Shell.problems_Task.get(command_Shell.id_Task)?.paths_Fixing
    if (paths_Fixing !== undefined && paths_Waiting.some((path) => !paths_Fixing.includes(path))) {
      return resultOf__Reasons({
        reasons: [REASON_PROBLEMS]
      })
    }
    shell.accepted({
      id_Task: command_Shell.id_Task,
      ids_Proposal: ids_Waiting
    })
    shell.problemsFixed({
      id_Task: command_Shell.id_Task,
      paths: paths_Waiting
    })
    return RESULT_DONE
  },
  SETTLE: ({
    shell,
    command_Shell
  }) => {
    const task = shell.taskOf(command_Shell.id_Task)
    if (task?.kind !== "OPEN") {
      return resultOf__Reasons({
        reasons: reasonsOf__Task({
          shell,
          id_Task: command_Shell.id_Task
        })
      })
    }
    if (!shell.isKept(command_Shell.path)) {
      return resultOf__Reasons({
        reasons: reasonsOf__File({
          shell,
          path: command_Shell.path
        })
      })
    }
    const head = shell.headOf({
      task,
      path: command_Shell.path
    })
    const isConflicted = head !== undefined && carriedOf__Head({
      document: shell.documentOf(command_Shell.path),
      head
    }).stale.some((stale) => stale.source === command_Shell.source)
    if (!isConflicted) {
      return resultOf__Reasons({
        reasons: [`${command_Shell.source} has no conflict left in ${command_Shell.path} to settle`]
      })
    }
    shell.restated({
      id_Task: command_Shell.id_Task,
      path: command_Shell.path,
      change: (head_Each) => settledOf__Head({
        document: shell.documentOf(command_Shell.path),
        head: head_Each,
        source: command_Shell.source,
        way: command_Shell.way
      })
    })
    return RESULT_DONE
  },
  END: ({
    shell,
    command_Shell
  }) => command_Shell.kind_End === "APPLY" && shell.model_Shell.problems_Task.has(command_Shell.id_Task)
    ? resultOf__Reasons({
      reasons: [REASON_PROBLEMS]
    })
    : resultOf__Changing({
      shell,
      id_Task: command_Shell.id_Task,
      change: () => shell.ended({
        id_Task: command_Shell.id_Task,
        kind_End: command_Shell.kind_End
      }),
      reasons: [REASONMAP__KIND_END[command_Shell.kind_End]]
    }),
  RERUN: ({
    shell,
    command_Shell
  }) => {
    const task = shell.taskOf(command_Shell.id_Task)
    if (task?.kind !== "OPEN") {
      return resultOf__Reasons({
        reasons: reasonsOf__Task({
          shell,
          id_Task: command_Shell.id_Task
        })
      })
    }
    const proposal = task.proposals.find((proposal_Each) => proposal_Each.id === command_Shell.id_Proposal)
    if (proposal === undefined) {
      return resultOf__Reasons({
        reasons: [`there's no proposal ${command_Shell.id_Proposal}`]
      })
    }
    const number_Next = (proposal.round.kind === "ASKED" ? proposal.round.number : 0) + 1
    for (const [
      index,
      request_Again
    ] of shell.requestsOf__Rerun({
      id_Task: command_Shell.id_Task,
      source: command_Shell.id_Proposal
    }).entries()) {
      shell.tasksHandled({
        kind: "REQUEST",
        id_Task: command_Shell.id_Task,
        request: {
          id: `${command_Shell.id_Proposal}-again-${number_Next}-${index + 1}`,
          notes: request_Again.notes,
          aim: request_Again.aim
        },
        stamp: stampOf({
          by: "HUMAN",
          at: shell.at
        })
      })
    }
    shell.started({
      id_Task: command_Shell.id_Task,
      scope: {
        kind: "PROPOSALS",
        ids_Proposal: [command_Shell.id_Proposal]
      },
      path: command_Shell.path
    })
    return RESULT_DONE
  },
  TAKE: ({
    shell,
    command_Shell
  }) => {
    const result_Shell = resultOf__Job({
      shell,
      id_Job: command_Shell.id_Job,
      kind: "TAKE",
      change: (job_Shell) => shell.jobsHandled({
        kind: "TAKE",
        id_Job: job_Shell.id,
        note: command_Shell.note,
        givens: shell.givensOf(job_Shell),
        at: shell.at
      })
    })
    const job_Taken = shell.jobOf(command_Shell.id_Job)
    const task_Taken = shell.taskOf(job_Taken?.id_Task ?? "")
    if (result_Shell.kind === "DECLINED" || job_Taken?.state.kind !== "BEING_WORKED_ON" || task_Taken === undefined) return result_Shell
    shell.tasksHandled({
      kind: "SEE",
      id_Task: job_Taken.id_Task,
      id_Job: job_Taken.id,
      files: job_Taken.state.givens.map((given) => ({
        path: given.path,
        version: given.version,
        text: textInOf__Task({
          task: task_Taken,
          document: shell.documentOf(given.path)
        })
      })),
      stamp: stampOf({
        by: "AGENT",
        at: shell.at
      })
    })
    return result_Shell
  },
  CHECK_IN: ({
    shell,
    command_Shell
  }) => resultOf__Job({
    shell,
    id_Job: command_Shell.id_Job,
    kind: "CHECK_IN",
    change: (job_Shell) => shell.jobsHandled({
      kind: "CHECK_IN",
      id_Job: job_Shell.id,
      note: command_Shell.note,
      at: shell.at
    })
  }),
  OFFER: ({
    shell,
    command_Shell
  }) => resultOf__Job({
    shell,
    id_Job: command_Shell.id_Job,
    kind: "OFFER",
    change: (job_Shell) => shell.jobsHandled({
      kind: "OFFER",
      id_Job: job_Shell.id,
      at: command_Shell.at
    })
  }),
  HEAR: ({
    shell,
    command_Shell
  }) => resultOf__Job({
    shell,
    id_Job: command_Shell.id_Job,
    kind: "HEAR",
    change: (job_Shell) => shell.jobsHandled({
      kind: "HEAR",
      id_Job: job_Shell.id,
      at: shell.at
    })
  }),
  HAND_BACK: ({
    shell,
    command_Shell
  }) => {
    const job_Shell = shell.jobOf(command_Shell.id_Job)
    const result_Shell = resultOf__Job({
      shell,
      id_Job: command_Shell.id_Job,
      kind: "HAND_BACK",
      change: (job_Each) => shell.jobsHandled({
        kind: "HAND_BACK",
        id_Job: job_Each.id,
        at: shell.at
      })
    })
    if (result_Shell.kind === "DECLINED" || job_Shell === undefined) return result_Shell
    const landing_Job = shell.landed({
      job_Shell,
      landing: command_Shell.landing
    })
    shell.effects = [
      ...shell.effects,
      {
        kind: "LANDED",
        landing_Job
      }
    ]
    return RESULT_DONE
  },
  ASK: ({
    shell,
    command_Shell
  }) => {
    const job_Shell = shell.jobOf(command_Shell.id_Job)
    const on = command_Shell.on
    if (job_Shell === undefined || job_Shell.state.kind !== "BEING_WORKED_ON") {
      return resultOf__Reasons({
        reasons: job_Shell === undefined
          ? [`there's no job ${command_Shell.id_Job}`]
          : [reasonOf__Job({
            jobs: shell.model_Shell.jobs,
            job_Shell,
            kind: "ASK"
          })]
      })
    }
    if (on.kind === "REQUEST" && !job_Shell.requests.some((request) => request.id === on.id_Request)) {
      return resultOf__Reasons({
        reasons: [`request ${on.id_Request} isn't in job ${job_Shell.id}`]
      })
    }
    const result_Shell = resultOf__Changing({
      shell,
      id_Task: job_Shell.id_Task,
      change: () => shell.tasksHandled({
        kind: "ASK",
        id_Task: job_Shell.id_Task,
        question: {
          id: command_Shell.id_Question,
          on,
          text: command_Shell.text
        },
        stamp: stampOf({
          by: "AGENT",
          at: shell.at
        })
      }),
      reasons: [`question ${command_Shell.id_Question} can't be asked: it's empty, asked already, or on what isn't in the task now`]
    })
    if (result_Shell.kind === "DECLINED") return result_Shell
    shell.jobsHandled({
      kind: "ASK",
      id_Job: job_Shell.id,
      id_Question: command_Shell.id_Question,
      at: shell.at
    })
    return result_Shell
  },
  ANSWER: ({
    shell,
    command_Shell
  }) => {
    const question = shell.taskOf(command_Shell.id_Task)?.questions.find((question_Each) => question_Each.id === command_Shell.id_Question)
    if (question === undefined) {
      return resultOf__Reasons({
        reasons: [`there's no question ${command_Shell.id_Question}`]
      })
    }
    if (command_Shell.text.trim() === "") {
      return resultOf__Reasons({
        reasons: ["your answer's empty"]
      })
    }
    return resultOf__Changing({
      shell,
      id_Task: command_Shell.id_Task,
      change: () => shell.tasksHandled({
        kind: "ANSWER",
        id_Task: command_Shell.id_Task,
        id_Question: command_Shell.id_Question,
        text: command_Shell.text,
        stamp: stampOf({
          by: "HUMAN",
          at: shell.at
        })
      }),
      reasons: REASONSMAP__STATE_QUESTION[question.state.kind]
    })
  },
  FRAME: ({
    shell,
    command_Shell
  }) => {
    const reasons = [
      ...reasonsOf__Task({
        shell,
        id_Task: command_Shell.id_Task
      }),
      ...reasonsOf__File({
        shell,
        path: command_Shell.path
      })
    ]
    if (reasons.length === 0) {
      reasons.push(...reasonsOf__Frames({
        shell,
        path: command_Shell.path,
        frames: [
          ...command_Shell.frames,
          ...command_Shell.frames_Yours
        ]
      }))
    }
    if (reasons.length > 0) {
      return resultOf__Reasons({
        reasons
      })
    }
    shell.restated({
      id_Task: command_Shell.id_Task,
      path: command_Shell.path,
      change: (head) => ({
        ...head,
        frames: mergedOf__Frames(command_Shell.frames.map((lines) => frameOf__Lines({
          lines,
          frames_Head: head.frames,
          frames_Yours: command_Shell.frames_Yours
        })))
      })
    })
    return RESULT_DONE
  },
  MOVE_FILE: ({
    shell,
    command_Shell
  }) => {
    if (!shell.isKept(command_Shell.path)) {
      return resultOf__Reasons({
        reasons: reasonsOf__File({
          shell,
          path: command_Shell.path
        })
      })
    }
    shell.carried({
      path: command_Shell.path,
      ids_Except: []
    })
    shell.documentsHandled({
      kind: "RENAME",
      path: command_Shell.path,
      path_To: command_Shell.path_To,
      text: command_Shell.text,
      ending: command_Shell.ending,
      from: {
        kind: "OUTSIDE"
      }
    })
    shell.carried({
      path: command_Shell.path_To,
      ids_Except: []
    })
    shell.tasksHandled({
      kind: "MOVE_FILE",
      path: command_Shell.path,
      path_To: command_Shell.path_To
    })
    shell.renamed({
      path: command_Shell.path,
      path_To: command_Shell.path_To
    })
    return RESULT_DONE
  },
  READ_FILE: ({
    shell,
    command_Shell
  }) => {
    if (!shell.isKept(command_Shell.path)) {
      return resultOf__Reasons({
        reasons: reasonsOf__File({
          shell,
          path: command_Shell.path
        })
      })
    }
    shell.documentsHandled({
      kind: "READ",
      path: command_Shell.path,
      text: command_Shell.text,
      ending: command_Shell.ending,
      from: {
        kind: "OUTSIDE"
      }
    })
    shell.carried({
      path: command_Shell.path,
      ids_Except: []
    })
    return RESULT_DONE
  },
  DELETE_FILE: ({
    shell,
    command_Shell
  }) => {
    if (!shell.isKept(command_Shell.path)) {
      return resultOf__Reasons({
        reasons: reasonsOf__File({
          shell,
          path: command_Shell.path
        })
      })
    }
    shell.documentsHandled({
      kind: "DELETE",
      path: command_Shell.path,
      from: {
        kind: "OUTSIDE"
      }
    })
    shell.carried({
      path: command_Shell.path,
      ids_Except: []
    })
    return RESULT_DONE
  }
}

const RESULT_DONE: _DONE_Result_Shell_ = {
  kind: "DONE"
}

interface _Api___resultOf__Reasons_ {
  reasons: Array<string>
}

function resultOf__Reasons({
  reasons
}: _Api___resultOf__Reasons_): _Result_Shell_ {
  return reasons.length === 0
    ? RESULT_DONE
    : {
      kind: "DECLINED",
      reasons
    }
}

interface _Api___reasonsOf__File_ {
  shell: _Shell_
  path: string
}

function reasonsOf__File({
  shell,
  path
}: _Api___reasonsOf__File_): Array<string> {
  return shell.isKept(path)
    ? []
    : [`there's no file ${path}`]
}

interface _Api___reasonsOf__Frames_ {
  shell: _Shell_
  path: string
  frames: Array<_Lines_Frame_>
}

function reasonsOf__Frames({
  shell,
  path,
  frames
}: _Api___reasonsOf__Frames_): Array<string> {
  const count_Lines = shell.documentOf(path).text.lines.length
  return frames.flatMap((frame) => Number.isInteger(frame.first) && Number.isInteger(frame.last) && frame.first >= 0 && frame.first <= frame.last && frame.last < count_Lines
    ? []
    : [`a frame of lines ${frame.first + 1} to ${frame.last + 1} holds no lines of ${path}, which has ${count_Lines}`])
}

interface _Api___resultOf__Edit_Task_ {
  shell: _Shell_
  path: string
  version: string
  mode: _TASK_Mode_Edit_
}

function resultOf__Edit_Task({
  shell,
  path,
  version,
  mode
}: _Api___resultOf__Edit_Task_): _Result_Shell_ {
  const task = shell.taskOf(mode.id_Task)
  const ids_Proposal = task?.proposals.map((proposal) => proposal.id) ?? []
  const change = changeOf__Edit({
    shell,
    path,
    version,
    ids_Proposal,
    proposed_Before: mode.proposed_Before,
    proposed: mode.proposed
  })
  if (task?.kind === "OPEN") {
    shell.restated({
      id_Task: task.id,
      path,
      change
    })
    return RESULT_DONE
  }
  const kept = shell.keptOf(mode.id_Task)
  if (kept === undefined && mode.proposed.every((changes_Source) => ids_Proposal.includes(changes_Source.source))) return RESULT_DONE
  const id_Kept = kept?.id ?? idOf__Task_Next({
    tasks: shell.model_Shell.model_Tasks.tasks
  })
  if (kept === undefined) {
    shell.tasksHandled({
      kind: "KEEP",
      id_Task: id_Kept,
      id_Task_Ended: mode.id_Task,
      name: `Kept from ${mode.id_Task}: ${task?.name ?? ""}`,
      stamp: stampOf({
        by: "HUMAN",
        at: shell.at
      })
    })
  }
  shell.restated({
    id_Task: id_Kept,
    path,
    change
  })
  return {
    kind: "KEPT",
    id_Task_Ended: mode.id_Task,
    id_Task: id_Kept
  }
}

interface _Api___changeOf__Edit_ {
  shell: _Shell_
  path: string
  version: string
  ids_Proposal: Array<string>
  proposed_Before: Array<_Changes_Source_>
  proposed: Array<_Changes_Source_>
}

function changeOf__Edit({
  shell,
  path,
  version,
  ids_Proposal,
  proposed_Before,
  proposed
}: _Api___changeOf__Edit_): (head: _Head_Document_) => _Head_Document_ {
  return (head) => {
    const document = shell.documentOf(path)
    const isYours = (source: string) => !ids_Proposal.includes(source)
    const head_Ours = carriedOf__Head({
      document,
      head
    })
    const proposedOf = (proposed_Page: Array<_Changes_Source_>) => carriedOf__Head({
      document,
      head: {
        path,
        version,
        proposed: proposed_Page,
        stale: [],
        frames: []
      }
    }).proposed
    const proposed_Base = proposedOf(proposed_Before)
    const proposed_Theirs = proposedOf(proposed)
    const changesIn = (
      proposed_Each: Array<_Changes_Source_>,
      source: string
    ) => proposed_Each.find((changes_Source) => changes_Source.source === source)?.changes ?? []
    const sources_Yours = [...new Set([
      ...head_Ours.proposed,
      ...proposed_Base,
      ...proposed_Theirs
    ].map((changes_Source) => changes_Source.source).filter(isYours))]
    const proposed_Yours = sources_Yours.flatMap((source): Array<_Changes_Source_> => {
      const [
        change_First,
        ...changes_Rest
      ] = mergedOf__Changes({
        text_Model: document.text,
        changes_Base: changesIn(proposed_Base, source),
        changes_Ours: changesIn(head_Ours.proposed, source),
        changes_Theirs: changesIn(proposed_Theirs, source)
      })
      return change_First === undefined
        ? []
        : [
          {
            source,
            changes: [
              change_First,
              ...changes_Rest
            ]
          }
        ]
    })
    const isMerged = (source: string) => JSON.stringify(changesIn(proposed_Yours, source)) !== JSON.stringify(changesIn(proposed_Theirs, source))
    const isSame = (
      changes: Array<_Change_>,
      changes_Other: Array<_Change_>
    ) => JSON.stringify(changes) === JSON.stringify(changes_Other)
    const roundOf__Proposal = (changes_Source: _Changes_Source_): _Changes_Source_ => {
      const changes_Base = changesIn(proposed_Base, changes_Source.source)
      const [
        change_First,
        ...changes_Rest
      ] = changesIn(proposed_Theirs, changes_Source.source)
      return change_First === undefined || isSame(
        [
          change_First,
          ...changes_Rest
        ],
        changes_Base
      ) || !isSame(
        changes_Source.changes,
        changes_Base
      )
        ? changes_Source
        : {
          source: changes_Source.source,
          changes: [
            change_First,
            ...changes_Rest
          ]
        }
    }
    return checkedOf__Head({
      document,
      head: {
        ...head_Ours,
        proposed: [
          ...head_Ours.proposed.flatMap((changes_Source) => isYours(changes_Source.source)
            ? proposed_Yours.filter((changes_Yours) => changes_Yours.source === changes_Source.source)
            : [roundOf__Proposal(changes_Source)]),
          ...proposed_Yours.filter((changes_Yours) => !head_Ours.proposed.some((changes_Source) => changes_Source.source === changes_Yours.source))
        ],
        stale: head_Ours.stale.filter((stale_Source) => !isYours(stale_Source.source) || !isMerged(stale_Source.source))
      }
    })
  }
}

interface _Api___resultOf__Job_ {
  shell: _Shell_
  id_Job: string
  kind: _Kind_Job_Agent_
  change: (job_Shell: _Job_Shell_) => void
}

function resultOf__Job({
  shell,
  id_Job,
  kind,
  change
}: _Api___resultOf__Job_): _Result_Shell_ {
  const job_Shell = shell.jobOf(id_Job)
  if (job_Shell === undefined) {
    return resultOf__Reasons({
      reasons: [`there's no job ${id_Job}`]
    })
  }
  const jobs = shell.model_Shell.jobs
  change(job_Shell)
  return shell.model_Shell.jobs === jobs
    ? resultOf__Reasons({
      reasons: [reasonOf__Job({
        jobs,
        job_Shell,
        kind
      })]
    })
    : RESULT_DONE
}

type _Kind_Job_Agent_ = "TAKE" | "OFFER" | "HEAR" | "CHECK_IN" | "HAND_BACK" | "ASK"

interface _Api___reasonOf__Job_ {
  jobs: Array<_Job_Shell_>
  job_Shell: _Job_Shell_
  kind: _Kind_Job_Agent_
}

function reasonOf__Job({
  jobs,
  job_Shell,
  kind
}: _Api___reasonOf__Job_): string {
  if (kind === "TAKE" && job_Shell.state.kind === "QUEUED") {
    const job_Busy = jobs.find((job_Each) => job_Each.id_Task === job_Shell.id_Task && job_Each.state.kind === "BEING_WORKED_ON")
    const job_First = jobs.find((job_Each) => job_Each.id_Task === job_Shell.id_Task && job_Each.state.kind === "QUEUED")
    return job_Busy === undefined
      ? `job ${job_Shell.id} waits behind ${job_First?.id ?? "another"}, of the same task, so it can't be taken yet`
      : `job ${job_Shell.id} waits while ${job_Busy.id}, of the same task, is being worked on, so it can't be taken yet`
  }
  return `job ${job_Shell.id} ${REASONMAP__STATE_JOB[job_Shell.state.kind]}, so ${REASONMAP__KIND_JOB[kind]}`
}

type _ReasonMap__State_Job_ = {
  [Kind in _State_Job_["kind"]]: string
}

const REASONMAP__STATE_JOB: _ReasonMap__State_Job_ = {
  QUEUED: "is waiting to be taken",
  BEING_WORKED_ON: "is being worked on already",
  DONE: "has been handed back",
  CANCELLED: "was stopped"
}

type _ReasonMap__Kind_Job_ = {
  [Kind in _Kind_Job_Agent_]: string
}

const REASONMAP__KIND_JOB: _ReasonMap__Kind_Job_ = {
  TAKE: "it can't be taken",
  OFFER: "it can't be offered",
  HEAR: "no wait can be held on it",
  CHECK_IN: "it can't be checked in on",
  HAND_BACK: "it can't be handed back",
  ASK: "nothing can be asked in it"
}

interface _Api___resultOf__Changing_ {
  shell: _Shell_
  id_Task: string
  change: () => void
  reasons: Array<string>
}

function resultOf__Changing({
  shell,
  id_Task,
  change,
  reasons
}: _Api___resultOf__Changing_): _Result_Shell_ {
  const reasons_Task = reasonsOf__Task({
    shell,
    id_Task
  })
  if (reasons_Task.length > 0) {
    return resultOf__Reasons({
      reasons: reasons_Task
    })
  }
  const model_Tasks = shell.model_Shell.model_Tasks
  change()
  return shell.model_Shell.model_Tasks === model_Tasks
    ? resultOf__Reasons({
      reasons
    })
    : RESULT_DONE
}

interface _Api___reasonsOf__Task_ {
  shell: _Shell_
  id_Task: string
}

function reasonsOf__Task({
  shell,
  id_Task
}: _Api___reasonsOf__Task_): Array<string> {
  const task = shell.taskOf(id_Task)
  return task === undefined
    ? [`there's no task ${id_Task}`]
    : task.kind === "OPEN"
      ? []
      : [`task ${id_Task} has ended`]
}

function reasonsOf__Command_Tasks<Kind extends _TASKS_Command_Shell_["command_Tasks"]["kind"]>({
  shell,
  command_Tasks
}: _Api___reasonsOf__Command_Tasks_<Kind>): Array<string> {
  const reasonsOf = REASONSMAP__COMMAND_TASKS[command_Tasks.kind]
  return reasonsOf({
    shell,
    command_Tasks
  })
}

interface _Api___reasonsOf__Command_Tasks_<Kind extends _TASKS_Command_Shell_["command_Tasks"]["kind"]> {
  shell: _Shell_
  command_Tasks: Extract<
    _TASKS_Command_Shell_["command_Tasks"],
    __BASE_Command_Tasks_<Kind>
  >
}

type _ReasonsMap__Command_Tasks_ = {
  [Kind in _TASKS_Command_Shell_["command_Tasks"]["kind"]]: (api_Reasons: _Api___reasonsOf__Command_Tasks_<Kind>) => Array<string>
}

const REASONSMAP__COMMAND_TASKS: _ReasonsMap__Command_Tasks_ = {
  EDIT: reasonsOf__Request,
  REMOVE: reasonsOf__Request,
  DISMISS: reasonsOf__Request,
  COLLECT: () => ["there's no resolved task there to delete"],
  READ_PROPOSAL: () => ["there's no open proposal there to read"]
}

interface _Api___reasonsOf__Request_ {
  shell: _Shell_
  command_Tasks: _EDIT_Command_Tasks_ | _REMOVE_Command_Tasks_ | _DISMISS_Command_Tasks_
}

function reasonsOf__Request({
  shell,
  command_Tasks
}: _Api___reasonsOf__Request_): Array<string> {
  const task = shell.taskOf(command_Tasks.id_Task)
  if (task?.kind !== "OPEN") {
    return reasonsOf__Task({
      shell,
      id_Task: command_Tasks.id_Task
    })
  }
  const request = task.requests.find((request_Each) => request_Each.id === command_Tasks.id_Request)
  return request === undefined
    ? [`there's no request ${command_Tasks.id_Request}`]
    : REASONSMAP__COMMAND_REQUEST[command_Tasks.kind][request.status.kind]
}

type _ReasonsMap__Command_Request_ = {
  [Kind in _Api___reasonsOf__Request_["command_Tasks"]["kind"]]: _ReasonsMap__Status_Request_
}

type _ReasonsMap__Status_Request_ = {
  [Kind in _Status_Request_Tasks_["kind"]]: Array<string>
}

const REASONSMAP__COMMAND_REQUEST: _ReasonsMap__Command_Request_ = {
  EDIT: {
    STAGED: [],
    WITH_AGENT: ["it's with the agent, so its words stay as they were sent"],
    ADDRESSED: ["it's been addressed, so its words stay as they were sent"]
  },
  REMOVE: {
    STAGED: [],
    WITH_AGENT: ["it's with the agent; stop it to take it back"],
    ADDRESSED: ["it's been addressed; dismiss it once you're done with it"]
  },
  DISMISS: {
    STAGED: ["it hasn't been sent yet; remove it instead"],
    WITH_AGENT: ["it's still with the agent; stop it to take it back"],
    ADDRESSED: []
  }
}

type _ReasonMap__Kind_End_ = {
  [Kind in _Kind_End_]: string
}

const REASON_PROBLEMS = "its problems come first: while a file it changes doesn't parse, the only proposals of it accepted are those fixing it, leaving it parsing, and it isn't applied; so fix them, then accept"

const REASONMAP__KIND_END: _ReasonMap__Kind_End_ = {
  APPLY: "it can't be applied while anything in it's with the agent or in conflict",
  CANCEL: "a task never started is discarded, not cancelled",
  DISCARD: "a task that's been started is cancelled, not discarded"
}

type _ReasonsMap__State_Question_ = {
  [Kind in _State_Question_["kind"]]: Array<string>
}

const REASONSMAP__STATE_QUESTION: _ReasonsMap__State_Question_ = {
  OPEN: [],
  ANSWERED: ["it's been answered already"],
  LAPSED: ["its job ended before it was answered, so nothing's waiting on it now"]
}

interface _Api___isPresentWith__Sources_ {
  task: _Task_Tasks_
  document: _Document_Documents_
  sources: Array<string>
  text: _Text_Model_
}

function isPresentWith__Sources({
  task,
  document,
  sources,
  text
}: _Api___isPresentWith__Sources_): boolean {
  const effects = task.proposals.flatMap((proposal) => proposal.path === document.path && sources.includes(proposal.id) ? [proposal.effect] : [])
  const isEmpty = flatOf__Text(text) === ""
  return effects.some((effect) => effect.kind === "REMOVE") && isEmpty
    ? false
    : document.isPresent || effects.some((effect) => effect.kind === "MAKE") || !isEmpty
}

interface _Api___reshapedOf__Frame_ {
  frame: _Frame_Head_
  landeds: Array<_Landed_Frame_>
}

interface _Landed_Frame_ {
  frame: _Frame_Head_
  why: string
}

function reshapedOf__Frame({
  frame,
  landeds
}: _Api___reshapedOf__Frame_): _Frame_Head_ {
  if (frame.kind === "PROPOSED") return frame
  const landed = landeds.find((landed_Each) => isReshaping__Frame({
    lines: landed_Each.frame,
    frame
  }))
  return landed === undefined
    ? frame
    : {
      kind: "RESHAPED",
      first: frame.first,
      last: frame.last,
      lines_Yours: frame.kind === "RESHAPED"
        ? frame.lines_Yours
        : {
          first: frame.first,
          last: frame.last
        },
      why: landed.why
    }
}

interface _Api___frameOf__Lines_ {
  lines: _Lines_Frame_
  frames_Head: Array<_Frame_Head_>
  frames_Yours: Array<_Lines_Frame_>
}

function frameOf__Lines({
  lines,
  frames_Head,
  frames_Yours
}: _Api___frameOf__Lines_): _Frame_Head_ {
  if (frames_Yours.some((frame_Yours) => frame_Yours.first === lines.first && frame_Yours.last === lines.last)) return {
    kind: "YOURS",
    first: lines.first,
    last: lines.last
  }
  return {
    ...frames_Head
      .filter((frame_Head) => frame_Head.first <= lines.last && lines.first <= frame_Head.last)
      .reduce(
        (
          frame_Weightiest: _Frame_Head_,
          frame_Head
        ) => WEIGHTMAP__FRAME[frame_Head.kind] > WEIGHTMAP__FRAME[frame_Weightiest.kind] ? frame_Head : frame_Weightiest,
        {
          kind: "PROPOSED",
          first: lines.first,
          last: lines.last
        }
      ),
    first: lines.first,
    last: lines.last
  }
}

interface _Api___idsWaitingOf__Paths_ {
  task: _Task_Tasks_
  paths: Array<string>
}

function idsWaitingOf__Paths({
  task,
  paths
}: _Api___idsWaitingOf__Paths_): Array<string> {
  return paths.flatMap((path) => waitingOf__Task({
    task,
    path
  }).map((proposal) => proposal.id))
}

interface _Api___waitingOf__Task_ {
  task: _Task_Tasks_
  path: string
}

function waitingOf__Task({
  task,
  path
}: _Api___waitingOf__Task_): Array<_Proposal_Tasks_> {
  return task.proposals.filter((proposal) => proposal.path === path && proposal.decision.kind === "OPEN" && !isAsked__Proposal({
    task,
    proposal
  }))
}

interface _Api___isAsked__Proposal_ {
  task: _Task_Tasks_
  proposal: _Proposal_Tasks_
}

function isAsked__Proposal({
  task,
  proposal
}: _Api___isAsked__Proposal_): boolean {
  return task.requests.some((request) => request.aim.kind === "PROPOSAL" && request.aim.id_Proposal === proposal.id && request.status.kind !== "ADDRESSED")
}

interface _Api___idsOf__Started_ {
  task: _Task_Tasks_ | undefined
}

function idsOf__Started({
  task
}: _Api___idsOf__Started_): Array<string> {
  return (task?.requests ?? []).flatMap((request) => request.status.kind === "WITH_AGENT" ? [request.id] : [])
}

interface _Api___stampOf_ {
  by: _Author_Tasks_
  at: number
}

function stampOf({
  by,
  at
}: _Api___stampOf_): _Stamp_Tasks_ {
  return {
    at: new Date(at).toISOString(),
    by
  }
}

interface _Api___idOf__Task_Next_ {
  tasks: Array<_Task_Tasks_>
}

function idOf__Task_Next({
  tasks
}: _Api___idOf__Task_Next_): string {
  const numbers = tasks.map((task) => Number(task.id.replace(/^T-/, ""))).filter((number) => Number.isInteger(number))
  return `T-${Math.max(0, ...numbers) + 1}`
}

interface _Api___idOf__Job_Next_ {
  jobs: Array<_Job_Shell_>
}

function idOf__Job_Next({
  jobs
}: _Api___idOf__Job_Next_): string {
  const numbers = jobs.map((job) => Number(job.id.replace(/^j-/, ""))).filter((number) => Number.isInteger(number))
  return `j-${Math.max(0, ...numbers) + 1}`
}
