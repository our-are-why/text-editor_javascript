import {
  isTakeable__Job,
  type _Model_Shell_,
  type _Job_Shell_,
  type _Command_Shell_,
  type _Result_Shell_,
  type _Landing_Handed_
} from "../../core/shell/index.ts"
import {
  isFrom__Job,
  standingOf__Job,
  answerOf__Offer,
  MS_LAPSE__OFFER,
  answerOf__Refused,
  ANSWERMAPS__CALL,
  questionsOf__Job,
  type _From_Wait_,
  type _Copy_Agent_,
  type _Answer_Agent_,
  type _Kind_Call_,
  type _Question_Said_
} from "./Protocol_Agent.ts"
import { briefOf__Job } from "./Brief_Agent.ts"

export {
  _Agent_,
  type _Api__Agent_,
  type _Observer_Agent_,
  type _Api___offeredOf__Agent_,
  type _Api___called__Agent_
}

class _Agent_ {
  modelOf: () => _Model_Shell_
  observers: Array<_Observer_Agent_>

  constructor({
    modelOf,
    observers
  }: _Api__Agent_) {
    this.modelOf = modelOf
    this.observers = observers
  }

  sent(
    command_Shell: _Command_Shell_
  ): Array<string> {
    return this.observers.flatMap((observer) => {
      const result_Shell = observer.sent(command_Shell)
      return result_Shell.kind === "DECLINED" ? result_Shell.reasons : []
    })
  }

  offeredOf({
    from,
    at,
    command_Agent,
    command_Wait
  }: _Api___offeredOf__Agent_): _Answer_Agent_ | undefined {
    const model_Shell = this.modelOf()
    const jobs = model_Shell.jobs
    const job_Shell = jobs.find((job) => isFrom__Job({
      job_Shell: job,
      from
    }) && isTakeable__Job({
      jobs,
      job
    }) && standingOf__Job({
      job_Shell: job,
      at
    }) === "QUEUED")
    const task = model_Shell.model_Tasks.tasks.find((task_Each) => task_Each.id === job_Shell?.id_Task)
    if (job_Shell === undefined || task === undefined) return undefined
    const reasons = this.sent({
      kind: "OFFER",
      id_Job: job_Shell.id,
      at
    })
    if (reasons.length > 0) return undefined
    const brief = briefOf__Job({
      task,
      ids_Request: job_Shell.requests.map((request) => request.id),
      model_Documents: this.modelOf().model_Documents,
      problems: model_Shell.problems_Task.get(task.id)?.problems ?? []
    })
    return answerOf__Offer({
      id_Job: job_Shell.id,
      brief,
      paths_Problem: [...new Set(brief.problems.map((problem) => problem.path))],
      paths_Changed: brief.changed.map((changed) => changed.path),
      count_Happened: brief.happened.length,
      command_Agent,
      command_Wait
    })
  }

  lapsesAfter(
    at: number
  ): Array<number> {
    return this.modelOf().jobs.flatMap((job_Shell) => job_Shell.state.kind === "QUEUED" && job_Shell.state.offer.kind === "OFFERED" && at - job_Shell.state.offer.at < MS_LAPSE__OFFER
      ? [job_Shell.state.offer.at + MS_LAPSE__OFFER]
      : [])
  }

  called({
    kind_Call,
    id_Job,
    note,
    said,
    copy,
    clashesOf,
    at,
    command_Agent
  }: _Api___called__Agent_): _Answer_Agent_ {
    const model_Shell = this.modelOf()
    const job_Shell = model_Shell.jobs.find((job) => job.id === id_Job)
    const task = model_Shell.model_Tasks.tasks.find((task_Each) => task_Each.id === job_Shell?.id_Task)
    if (job_Shell === undefined || task === undefined) {
      return answerOf__Refused({
        issues: [`there's no job ${id_Job}`],
        command_Agent
      })
    }
    const answered = ANSWERMAPS__CALL[kind_Call][standingOf__Job({
      job_Shell,
      at
    })]
    const answered_Call = answered({
      task,
      job_Shell,
      note,
      said,
      copy,
      clashesOf,
      command_Agent
    })
    for (const command_Shell of answered_Call.commands_Shell) {
      const reasons = this.sent(command_Shell)
      if (reasons.length > 0) {
        return answerOf__Refused({
          issues: reasons,
          command_Agent
        })
      }
    }
    return answered_Call.answer_Agent
  }

  questionsOf(
    id_Job: string
  ): Array<_Question_Said_> {
    const model_Shell = this.modelOf()
    const job_Shell = model_Shell.jobs.find((job) => job.id === id_Job)
    const task = model_Shell.model_Tasks.tasks.find((task_Each) => task_Each.id === job_Shell?.id_Task)
    return job_Shell === undefined || task === undefined
      ? []
      : questionsOf__Job({
        task,
        job_Shell
      })
  }
}

interface _Api__Agent_ {
  modelOf: () => _Model_Shell_
  observers: Array<_Observer_Agent_>
}

interface _Observer_Agent_ {
  sent: (command_Shell: _Command_Shell_) => _Result_Shell_
}

interface _Api___offeredOf__Agent_ {
  from: _From_Wait_
  at: number
  command_Agent: string
  command_Wait: string
}

interface _Api___called__Agent_ {
  kind_Call: _Kind_Call_
  id_Job: string
  note: string
  said: unknown
  copy: _Copy_Agent_
  clashesOf: (landing: _Landing_Handed_) => Array<string>
  at: number
  command_Agent: string
}
