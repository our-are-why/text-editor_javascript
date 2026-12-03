import {
  type _Model_TextEditor_,
  type _NonEmpty_,
  type _Transaction_Model_,
  type _TEXT_Step_Transaction_,
  transactionOf__Characters,
  stepsOf__Document
} from "../../core/documents/index.ts"
import {
  viewModelOf__Model,
  type _Proposal_Host_,
  type _Mode_Host_,
  type _Standing_Task_,
  type _Reshape_Frame_,
  type _Landed_Round_,
  type _State_Program_,
  type _Toast_Host_,
  type _Module_Reading_
} from "./Projection_TextEditor.ts"
import {
  type _Task_Header_,
  type _Range_Lines_,
  type _Notice_Footer_,
  type _ViewModel_TextEditor_,
  type _Module_Language_,
  type _Module_Words_
} from "./ViewModel_TextEditor.ts"
import {
  _Viewer_TextEditor_,
  type _Module_TextEditor_,
  type _Answer_Edit_,
  type _Asked_Host_
} from "./Viewer_TextEditor.ts"
import {
  editedOf__Request,
  type _Request_Edit_,
  type _History_TextEditor_,
  type _Edited_Model_,
  HISTORY_EMPTY,
  carriedOf__History,
  sourcesChangedOf__Models
} from "./Editing_TextEditor.ts"
import type { _ComponentMap__View_TextEditor_ } from "./View_TextEditor.tsx"

export {
  _TextEditor_,
  type _Api__TextEditor_,
  type _Setup_TextEditor_,
  type _Perspective_TextEditor_,
  type _Look_TextEditor_,
  type _Observer_TextEditor_,
  type _Applied_Edit_,
  type _Update_Host_,
  ISHELDMAP__KIND_MODE,
  appliedOf__Edited,
  type _Api___appliedOf__Edited_,
  carriedOf__Update,
  type _Api___carriedOf__Update_,
  type _Carried_Update_
}

class _TextEditor_<State> {
  containerElement: HTMLElement
  setup: _Setup_TextEditor_<State>
  model_TextEditor: _Model_TextEditor_
  name_Document: string
  proposals: Array<_Proposal_Host_>
  mode: _Mode_Host_
  tasks: Array<_Standing_Task_>
  files: Array<string>
  rounds_Landed: Array<_Landed_Round_>
  isListening_Agent: boolean
  notice: _Notice_Footer_
  isShown_Board: boolean
  state_Program: _State_Program_
  toasts: Array<_Toast_Host_>
  source_Yours: string
  ranges_Frame: Array<_Range_Lines_>
  reshapes_Frame: Array<_Reshape_Frame_>
  observers: Array<_Observer_TextEditor_>
  perspective_Shown: _Perspective_TextEditor_
  history: _History_TextEditor_
  viewer: _Viewer_TextEditor_

  constructor({
    containerElement,
    setup,
    model_TextEditor,
    name_Document,
    proposals,
    mode,
    tasks,
    files,
    rounds_Landed,
    isListening_Agent,
    notice,
    isShown_Board,
    state_Program,
    toasts,
    source_Yours,
    ranges_Frame,
    reshapes_Frame,
    observers
  }: _Api__TextEditor_<State>) {
    this.containerElement = containerElement
    this.setup = setup
    this.model_TextEditor = model_TextEditor
    this.name_Document = name_Document
    this.proposals = proposals
    this.mode = mode
    this.tasks = tasks
    this.files = files
    this.rounds_Landed = rounds_Landed
    this.isListening_Agent = isListening_Agent
    this.notice = notice
    this.isShown_Board = isShown_Board
    this.state_Program = state_Program
    this.toasts = toasts
    this.source_Yours = source_Yours
    this.ranges_Frame = ranges_Frame
    this.reshapes_Frame = reshapes_Frame
    this.observers = observers
    this.perspective_Shown = this.setup.perspectives[0]
    this.history = HISTORY_EMPTY
    this.containerElement.dataset["look"] = lookOf__Perspective(this.perspective_Shown)
    this.viewer = new _Viewer_TextEditor_({
      containerElement: this.containerElement,
      componentMap: this.setup.componentMap,
      modules: this.setup.modules,
      module_Words: this.setup.module_Words,
      viewModel_TextEditor: this.projected(),
      edit: (request_Edit) => this.edited(request_Edit),
      ask: (asked_Host) => queueMicrotask(() => {
        for (const observer of this.observers) observer.asked(asked_Host)
      })
    })
  }

  edited(
    request_Edit: _Request_Edit_
  ): _Answer_Edit_ | null {
    const edited = editedOf__Request({
      model_TextEditor: this.model_TextEditor,
      proposals: this.proposals,
      source_Yours: this.source_Yours,
      isHeld_Document: ISHELDMAP__KIND_MODE[this.mode.kind],
      module_Words: this.setup.module_Words,
      history: this.history,
      request_Edit
    })
    if (edited === null) return null
    const applied_Edit = appliedOf__Edited({
      request_Edit,
      edited,
      model_Before: this.model_TextEditor
    })
    this.model_TextEditor = edited.model_TextEditor
    this.history = edited.history
    queueMicrotask(() => {
      for (const observer of this.observers) observer.applied(applied_Edit)
    })
    return {
      viewModel_TextEditor: this.projected(),
      selection: edited.selection
    }
  }

  update(
    update_Host: _Update_Host_
  ): void {
    const isKept_Model = update_Host.model_TextEditor === this.model_TextEditor
    const isSame_Context = update_Host.name_Document === this.name_Document && idOf__Mode(update_Host.mode) === idOf__Mode(this.mode)
    const model_Before = this.model_TextEditor
    this.model_TextEditor = update_Host.model_TextEditor
    this.name_Document = update_Host.name_Document
    this.proposals = update_Host.proposals
    this.mode = update_Host.mode
    this.tasks = update_Host.tasks
    this.files = update_Host.files
    this.rounds_Landed = update_Host.rounds_Landed
    this.isListening_Agent = update_Host.isListening_Agent
    this.notice = update_Host.notice
    this.isShown_Board = update_Host.isShown_Board
    this.state_Program = update_Host.state_Program
    this.toasts = update_Host.toasts
    this.ranges_Frame = update_Host.ranges_Frame
    this.reshapes_Frame = update_Host.reshapes_Frame
    if (!isSame_Context) this.history = HISTORY_EMPTY
    if (!isKept_Model && isSame_Context) {
      const carried_Update = carriedOf__Update({
        model_Before,
        model_After: this.model_TextEditor,
        history: this.history,
        source_Yours: this.source_Yours
      })
      this.history = carried_Update.history
      this.viewer.carried(carried_Update.steps)
    }
    this.viewer.show(this.projected())
  }

  show(
    perspective_TextEditor: _Perspective_TextEditor_
  ): void {
    if (!this.setup.perspectives.includes(perspective_TextEditor)) throw new Error(`the perspective ${perspective_TextEditor.name} isn't one of the editor's`)
    this.perspective_Shown = perspective_TextEditor
    this.containerElement.dataset["look"] = lookOf__Perspective(this.perspective_Shown)
    this.viewer.show(this.projected())
  }

  asked_NewTask(): void {
    this.viewer.dispatch({
      kind: "OPEN_REQUEST",
      target: {
        kind: "NEW_TASK",
        reference: null
      }
    })
  }

  drawn(): Promise<void> {
    return this.viewer.drawn()
  }

  stilled(): Promise<void> {
    return this.viewer.stilled()
  }

  settled(): Promise<void> {
    return this.viewer.settled()
  }

  unsettled(): Array<string> {
    return [
      ...this.viewer.request_Draw === null ? [] : ["drawing"],
      ...this.viewer.view.isJumping ? ["jumping"] : []
    ]
  }

  projected(): _ViewModel_TextEditor_ {
    return viewModelOf__Model({
      model_TextEditor: this.model_TextEditor,
      name_Document: this.name_Document,
      proposals: this.proposals,
      mode: this.mode,
      tasks: this.tasks,
      files: this.files,
      rounds_Landed: this.rounds_Landed,
      isListening_Agent: this.isListening_Agent,
      notice: this.notice,
      isShown_Board: this.isShown_Board,
      state_Program: this.state_Program,
      toasts: this.toasts,
      source_Yours: this.source_Yours,
      ranges_Frame: this.ranges_Frame,
      reshapes_Frame: this.reshapes_Frame,
      module_Language: this.setup.module_Language,
      module_Reading: this.perspective_Shown.module_Reading
    })
  }
}

interface _Api__TextEditor_<State> {
  containerElement: HTMLElement
  setup: _Setup_TextEditor_<State>
  model_TextEditor: _Model_TextEditor_
  name_Document: string
  proposals: Array<_Proposal_Host_>
  mode: _Mode_Host_
  tasks: Array<_Standing_Task_>
  files: Array<string>
  rounds_Landed: Array<_Landed_Round_>
  isListening_Agent: boolean
  notice: _Notice_Footer_
  isShown_Board: boolean
  state_Program: _State_Program_
  toasts: Array<_Toast_Host_>
  source_Yours: string
  ranges_Frame: Array<_Range_Lines_>
  reshapes_Frame: Array<_Reshape_Frame_>
  observers: Array<_Observer_TextEditor_>
}

interface _Observer_TextEditor_ {
  applied: (applied_Edit: _Applied_Edit_) => void
  asked: (asked_Host: _Asked_Host_) => void
}

interface _Applied_Edit_ {
  request_Edit: _Request_Edit_
  transaction: _Transaction_Model_
  transaction_Inverse: _Transaction_Model_
  model_Before: _Model_TextEditor_
  model_After: _Model_TextEditor_
  sources_Changed: Array<string>
  isChanged_Document: boolean
}

interface _Update_Host_ {
  model_TextEditor: _Model_TextEditor_
  name_Document: string
  proposals: Array<_Proposal_Host_>
  mode: _Mode_Host_
  tasks: Array<_Standing_Task_>
  files: Array<string>
  rounds_Landed: Array<_Landed_Round_>
  isListening_Agent: boolean
  notice: _Notice_Footer_
  isShown_Board: boolean
  state_Program: _State_Program_
  toasts: Array<_Toast_Host_>
  ranges_Frame: Array<_Range_Lines_>
  reshapes_Frame: Array<_Reshape_Frame_>
}

interface _Setup_TextEditor_<State> {
  componentMap: _ComponentMap__View_TextEditor_
  modules: Array<_Module_TextEditor_>
  module_Language: _Module_Language_<State>
  module_Words: _Module_Words_
  perspectives: _NonEmpty_<_Perspective_TextEditor_>
}

interface _Perspective_TextEditor_ {
  name: string
  module_Reading: _Module_Reading_
  looks: Array<_Look_TextEditor_>
}

interface _Look_TextEditor_ {
  name: string
}

function lookOf__Perspective(
  perspective_TextEditor: _Perspective_TextEditor_
): string {
  return perspective_TextEditor.looks.map((look) => look.name).join(" ")
}

type _IsHeldMap__Kind_Mode_ = {
  [Kind in _Mode_Host_["kind"]]: boolean
}

const ISHELDMAP__KIND_MODE: _IsHeldMap__Kind_Mode_ = {
  MANUAL: false,
  TASK: true
}

interface _Api___appliedOf__Edited_ {
  request_Edit: _Request_Edit_
  edited: _Edited_Model_
  model_Before: _Model_TextEditor_
}

function appliedOf__Edited({
  request_Edit,
  edited,
  model_Before
}: _Api___appliedOf__Edited_): _Applied_Edit_ {
  return {
    request_Edit,
    transaction: edited.transaction,
    transaction_Inverse: edited.transaction_Inverse,
    model_Before,
    model_After: edited.model_TextEditor,
    sources_Changed: sourcesOf__Transaction(edited.transaction),
    isChanged_Document: edited.transaction.steps.some((step_Transaction) => step_Transaction.kind === "TEXT" && step_Transaction.id_Text.kind === "DOCUMENT")
  }
}

function sourcesOf__Transaction(
  transaction: _Transaction_Model_
): Array<string> {
  return [...new Set(transaction.steps.flatMap((step_Transaction) => step_Transaction.kind === "TEXT"
    ? step_Transaction.id_Text.kind === "CHANGE"
      ? [
        step_Transaction.id_Text.source
      ]
      : []
    : [
      step_Transaction.source
    ]))]
}

type _IdMap__Kind_Mode_ = {
  [Kind in _Mode_Host_["kind"]]: (mode: Extract<_Mode_Host_, { kind: Kind }>) => string
}

const IDMAP__KIND_MODE: _IdMap__Kind_Mode_ = {
  MANUAL: () => "MANUAL",
  TASK: (mode) => `TASK ${mode.task.id}`
}

function idOf__Mode(
  mode: _Mode_Host_
): string {
  return (IDMAP__KIND_MODE[mode.kind] as (mode_Kind: _Mode_Host_) => string)(mode)
}

interface _Api___carriedOf__Update_ {
  model_Before: _Model_TextEditor_
  model_After: _Model_TextEditor_
  history: _History_TextEditor_
  source_Yours: string
}

interface _Carried_Update_ {
  history: _History_TextEditor_
  steps: Array<_TEXT_Step_Transaction_>
}

function carriedOf__Update({
  model_Before,
  model_After,
  history,
  source_Yours
}: _Api___carriedOf__Update_): _Carried_Update_ {
  const transaction = transactionOf__Characters({
    text_Before: model_Before.document,
    text_After: model_After.document
  })
  const steps = transaction === null
    ? []
    : stepsOf__Document({
      transaction
    })
  return {
    history: carriedOf__History({
      history,
      steps,
      sources_Changed: sourcesChangedOf__Models({
        model_Before,
        model_After,
        source_Yours
      })
    }),
    steps
  }
}
