import type {
  _Command_Shell_,
  _State_Shell_
} from "../../core/shell/index.ts"
import { standingOf__Tasks } from "./Projection_Host.ts"

export {
  pendingOf__Command,
  type _Pending_Decision_,
  type _Api___pendingOf__Command_,
  landedOf__Pending,
  type _Api___landedOf__Pending_,
  type _Landed_Pending_,
  type _Task_Applicable_
}

// this window's automatic layer, over what it's given to do by hand: a
// task whose last undecided proposal this window accepts or rejects is
// applied as Apply would apply it, the same command, once the core's state
// is heard with every one of those decisions in it and the task's Apply
// on offer, nothing in it undecided, staged, with the agent or in
// conflict; checked once a window's decisions on a task have landed, so a
// task left all decided while something else was still left isn't applied
// later by itself, nor one decided in another window, nor one opened
// already decided; the core as it is

interface _Pending_Decision_ {
  id_Task: string
  id_Proposal: string
}

interface _Api___pendingOf__Command_ {
  command_Shell: _Command_Shell_
  state_Shell: _State_Shell_
}

// the decisions a command this window sends makes: a proposal accepted or
// rejected, or every proposal still open on the files named accepted
function pendingOf__Command({
  command_Shell,
  state_Shell
}: _Api___pendingOf__Command_): Array<_Pending_Decision_> {
  if (command_Shell.kind === "DECIDE") {
    return command_Shell.decision === "ACCEPTED" || command_Shell.decision === "REJECTED"
      ? [
        {
          id_Task: command_Shell.id_Task,
          id_Proposal: command_Shell.id_Proposal
        }
      ]
      : []
  }
  if (command_Shell.kind !== "ACCEPT") return []
  const task = state_Shell.model_Tasks.tasks.find((task_Each) => task_Each.id === command_Shell.id_Task)
  return task === undefined || task.kind !== "OPEN"
    ? []
    : task.proposals
      .filter((proposal) => proposal.decision.kind === "OPEN" && command_Shell.paths.includes(proposal.path))
      .map((proposal) => ({
        id_Task: task.id,
        id_Proposal: proposal.id
      }))
}

interface _Api___landedOf__Pending_ {
  decisions_Pending: Array<_Pending_Decision_>
  state_Shell: _State_Shell_
  name_Document: string
  waits_Job: Array<string>
  at: number
}

interface _Landed_Pending_ {
  decisions_Pending: Array<_Pending_Decision_>
  tasks_Applicable: Array<_Task_Applicable_>
}

interface _Task_Applicable_ {
  id: string
  name: string
}

// the decisions still pending once the core's state is heard, and the
// tasks to apply: those whose every pending decision has landed, each
// proposal decided or gone, and whose Apply is on offer as the board
// offers it
function landedOf__Pending({
  decisions_Pending,
  state_Shell,
  name_Document,
  waits_Job,
  at
}: _Api___landedOf__Pending_): _Landed_Pending_ {
  const taskOf = (id_Task: string) => state_Shell.model_Tasks.tasks.find((task) => task.id === id_Task)
  const isLanded = (decision_Pending: _Pending_Decision_) => {
    const task = taskOf(decision_Pending.id_Task)
    return task === undefined || task.kind !== "OPEN" || !task.proposals.some((proposal) => proposal.id === decision_Pending.id_Proposal && proposal.decision.kind === "OPEN")
  }
  const ids_Landed = [...new Set(decisions_Pending.map((decision_Pending) => decision_Pending.id_Task))]
    .filter((id_Task) => decisions_Pending.filter((decision_Pending) => decision_Pending.id_Task === id_Task).every(isLanded))
  return {
    decisions_Pending: decisions_Pending.filter((decision_Pending) => !ids_Landed.includes(decision_Pending.id_Task)),
    tasks_Applicable: ids_Landed.flatMap((id_Task) => {
      const task = taskOf(id_Task)
      if (task === undefined || task.kind !== "OPEN" || state_Shell.problems.some((problems_Task) => problems_Task.id_Task === id_Task)) return []
      const standing = standingOf__Tasks({
        task,
        name_Document,
        jobs: state_Shell.jobs,
        waits_Job,
        at
      })
      return standing.count_Conflicts + standing.count_Undecided + standing.count_Staged + standing.count_Running + standing.count_Quiet + standing.count_Waiting > 0
        ? []
        : [
          {
            id: task.id,
            name: task.name
          }
        ]
    })
  }
}
