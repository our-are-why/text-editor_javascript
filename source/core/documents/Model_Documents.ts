import {
  type _Text_Model_,
  type _Transaction_Model_,
  type _Step_Transaction_,
  applied__Transaction,
  textWith__Sources,
  type _Changes_Source_,
  comparisonOf__Texts,
  textIn__Range,
  type _Change_,
  rebasedOf__Changes,
  type _Range_Text_,
  orderOf__Positions,
  type _Position_Text_,
  type _Run_Comparison_,
  indexOf__Position,
  type _Kind_Run_,
  positionOf__Index,
  carried__Position,
  parseTexts_Line,
  rebasedOf__Steps,
  piecesWith__Sources,
  refusalsOf__Model,
  mapped__NonEmpty,
  keptOf__Texts,
  KEPT_NONE,
  BOXED_UNREAD,
  type _Id_Text_,
  type _CHANGE_Id_Text_,
  type _TEXT_Step_Transaction_
} from "./Model_TextEditor.ts"
import type { _Ending_File_ } from "./File_Documents.ts"

export {
  modelAfter__Command_Documents,
  type _Api___modelAfter__Command_,
  type _Model_Documents_,
  type _Document_Documents_,
  type _Edit_Documents_,
  type _From_Edit_,
  type __BASE_From_Edit_,
  type _YOURS_From_Edit_,
  type _OUTSIDE_From_Edit_,
  type _APPLIED_From_Edit_,
  type _Command_Documents_,
  type __BASE_Command_Documents_,
  type _OPEN_Command_Documents_,
  type _EDIT_Command_Documents_,
  type _READ_Command_Documents_,
  type _APPLY_Command_Documents_,
  type _RENAME_Command_Documents_,
  type _DELETE_Command_Documents_,
  type _RELEASE_Command_Documents_,
  type _COLLECT_Command_Documents_,
  type _HandlerMap__Documents_,
  HANDLERMAP__DOCUMENTS,
  versionOf__Text,
  type _Api___versionOf__Text_,
  sha256Of__Text,
  type _Api___sha256Of__Text_,
  transactionOf__Characters,
  mergedOf__Texts,
  type _Api___mergedOf__Texts_,
  mergedOf__Changes,
  type _Api___mergedOf__Changes_,
  changesOf__Texts,
  type _Api___changesOf__Texts_,
  stepsOf__Document,
  type _Api___stepsOf__Document_,
  stepsSince__Version,
  type _Api___stepsSince__Version_,
  carriedOf__Head,
  carriedOf__Frame,
  type _Api___carriedOf__Frame_,
  carriedOf__Lines,
  type _Api___carriedOf__Lines_,
  mergedOf__Frames,
  joinedOf__Frames,
  type _Api___joinedOf__Frames_,
  type _WeightMap__Frame_,
  WEIGHTMAP__FRAME,
  type _Api___carriedOf__Head_,
  type _Head_Document_,
  type _Frame_Head_,
  type __BASE_Frame_Head_,
  type _Lines_Frame_,
  type _PROPOSED_Frame_Head_,
  type _YOURS_Frame_Head_,
  type _RESHAPED_Frame_Head_,
  type _Stale_Source_,
  type _Stale_Change_,
  type _Over_Change_,
  type __BASE_Over_Change_,
  type _RANGE_Over_Change_,
  type _LINE_Over_Change_,
  type _Written_Change_,
  textAt__Version,
  type _Api___textAt__Version_,
  checkedOf__Head,
  type _Api___checkedOf__Head_,
  pairOf__Stale,
  type _Api___pairOf__Stale_,
  type _Pair_Stale_,
  narrowedOf__Run,
  type _Api___narrowedOf__Run_,
  sharedOf__Ends,
  type _Api___sharedOf__Ends_,
  type _Ends_Shared_,
  settledOf__Head,
  type _Api___settledOf__Head_,
  landedOf__Head,
  type _Api___landedOf__Head_,
  type _Landing_Head_,
  landedOf__Proposed,
  type _Api___landedOf__Proposed_,
  landedOf__Source,
  sourcesAround__Sources,
  type _Landing_Proposed_,
  type _Change_Landed_,
  type _Edits_Landed_,
  type _Step_Edit_,
  restatedAt__Text,
  type _Api___restatedAt__Text_,
  type _Restated_Text_,
  proposedAt__Text,
  changeAt__Id,
  textAt__Id,
  proposedWith__Text,
  placeOf__Change,
  type _Place_Change_,
  resolvedOf__Stale,
  type _Resolved_Source_,
  type _Resolved_Change_,
  staleOf__Resolved,
  mergedOf__Stale,
  carriedOf__Resolved,
  type _Way_Settle_
}

interface _Api___modelAfter__Command_<Kind extends _Command_Documents_["kind"]> {
  model_Documents: _Model_Documents_
  command: Extract<
    _Command_Documents_,
    __BASE_Command_Documents_<Kind>
  >
}

function modelAfter__Command_Documents<Kind extends _Command_Documents_["kind"]>({
  model_Documents,
  command
}: _Api___modelAfter__Command_<Kind>): _Model_Documents_ {
  const handle = HANDLERMAP__DOCUMENTS[command.kind]
  return handle({
    model_Documents,
    command
  })
}

interface _Model_Documents_ {
  documents: Array<_Document_Documents_>
}

interface _Document_Documents_ {
  path: string
  version: string
  text: _Text_Model_
  ending: _Ending_File_
  isPresent: boolean
  edits: Array<_Edit_Documents_>
}

interface _Edit_Documents_ {
  version_From: string
  version_To: string
  transaction: _Transaction_Model_
  transaction_Inverse: _Transaction_Model_
  from: _From_Edit_
}

type _From_Edit_ = _YOURS_From_Edit_ | _OUTSIDE_From_Edit_ | _APPLIED_From_Edit_

interface __BASE_From_Edit_<Kind extends string> {
  kind: Kind
}

interface _YOURS_From_Edit_ extends __BASE_From_Edit_<"YOURS"> {}

interface _OUTSIDE_From_Edit_ extends __BASE_From_Edit_<"OUTSIDE"> {}

interface _APPLIED_From_Edit_ extends __BASE_From_Edit_<"APPLIED"> {
  id_Task: string
}

type _Command_Documents_ = _OPEN_Command_Documents_ | _EDIT_Command_Documents_ | _READ_Command_Documents_ | _APPLY_Command_Documents_ | _RENAME_Command_Documents_ | _DELETE_Command_Documents_ | _RELEASE_Command_Documents_ | _COLLECT_Command_Documents_

interface __BASE_Command_Documents_<Kind extends string> {
  kind: Kind
}

interface _OPEN_Command_Documents_ extends __BASE_Command_Documents_<"OPEN"> {
  path: string
  text: _Text_Model_
  ending: _Ending_File_
  isPresent: boolean
}

interface _EDIT_Command_Documents_ extends __BASE_Command_Documents_<"EDIT"> {
  path: string
  version: string
  transaction: _Transaction_Model_
  from: _From_Edit_
}

interface _READ_Command_Documents_ extends __BASE_Command_Documents_<"READ"> {
  path: string
  text: _Text_Model_
  ending: _Ending_File_
  from: _From_Edit_
}

interface _APPLY_Command_Documents_ extends __BASE_Command_Documents_<"APPLY"> {
  path: string
  version: string
  proposed: Array<_Changes_Source_>
  sources: Array<string>
  isPresent: boolean
  from: _From_Edit_
}

interface _RENAME_Command_Documents_ extends __BASE_Command_Documents_<"RENAME"> {
  path: string
  path_To: string
  text: _Text_Model_
  ending: _Ending_File_
  from: _From_Edit_
}

interface _DELETE_Command_Documents_ extends __BASE_Command_Documents_<"DELETE"> {
  path: string
  from: _From_Edit_
}

interface _RELEASE_Command_Documents_ extends __BASE_Command_Documents_<"RELEASE"> {
  path: string
  versions: Array<string>
}

interface _COLLECT_Command_Documents_ extends __BASE_Command_Documents_<"COLLECT"> {
  paths: Array<string>
}

type _HandlerMap__Documents_ = {
  [Kind in _Command_Documents_["kind"]]: (api_Handler: _Api___modelAfter__Command_<Kind>) => _Model_Documents_
}

const HANDLERMAP__DOCUMENTS: _HandlerMap__Documents_ = {
  OPEN: OPEN_modelAfter__Command,
  EDIT: EDIT_modelAfter__Command,
  READ: READ_modelAfter__Command,
  APPLY: APPLY_modelAfter__Command,
  RENAME: RENAME_modelAfter__Command,
  DELETE: DELETE_modelAfter__Command,
  RELEASE: RELEASE_modelAfter__Command,
  COLLECT: COLLECT_modelAfter__Command
}

function OPEN_modelAfter__Command({
  model_Documents,
  command
}: _Api___modelAfter__Command_<"OPEN">): _Model_Documents_ {
  return model_Documents.documents.some((document) => document.path === command.path)
    ? !command.isPresent
      ? model_Documents
      : READ_modelAfter__Command({
        model_Documents,
        command: {
          kind: "READ",
          path: command.path,
          text: command.text,
          ending: command.ending,
          from: {
            kind: "OUTSIDE"
          }
        }
      })
    : {
      documents: [
        ...model_Documents.documents,
        {
          path: command.path,
          version: versionOf__Text({
            text_Model: command.text
          }),
          text: command.text,
          ending: command.ending,
          isPresent: command.isPresent,
          edits: []
        }
      ]
    }
}

interface _Api___versionOf__Text_ {
  text_Model: _Text_Model_
}

function versionOf__Text({
  text_Model
}: _Api___versionOf__Text_): string {
  return sha256Of__Text({
    text: text_Model.lines.join("\n")
  })
}

interface _Api___sha256Of__Text_ {
  text: string
}

function sha256Of__Text({
  text
}: _Api___sha256Of__Text_): string {
  const bytes = bytesOf__Text({
    text
  })
  const length_Padded = Math.ceil((bytes.length + 9) / 64) * 64
  const padded = new Uint8Array(length_Padded)
  padded.set(bytes)
  padded[bytes.length] = 0x80
  const view = new DataView(padded.buffer)
  view.setUint32(
    length_Padded - 8,
    Math.floor(bytes.length / 0x20000000)
  )
  view.setUint32(
    length_Padded - 4,
    (bytes.length * 8) >>> 0
  )
  const hash = Uint32Array.from(HASH_INITIAL_SHA256)
  const words = new Uint32Array(64)
  for (let offset = 0; offset < length_Padded; offset = offset + 64) {
    for (let index = 0; index < 16; index = index + 1) words[index] = view.getUint32(offset + index * 4)
    for (let index = 16; index < 64; index = index + 1) {
      const word_15 = words[index - 15] ?? 0
      const word_2 = words[index - 2] ?? 0
      const sigma_0 = rotatedRight({
        word: word_15,
        count: 7
      }) ^ rotatedRight({
        word: word_15,
        count: 18
      }) ^ (word_15 >>> 3)
      const sigma_1 = rotatedRight({
        word: word_2,
        count: 17
      }) ^ rotatedRight({
        word: word_2,
        count: 19
      }) ^ (word_2 >>> 10)
      words[index] = (words[index - 16] ?? 0) + sigma_0 + (words[index - 7] ?? 0) + sigma_1
    }
    const state = Uint32Array.from(hash)
    for (let index = 0; index < 64; index = index + 1) {
      const a = state[0] ?? 0
      const e = state[4] ?? 0
      const sum_1 = rotatedRight({
        word: e,
        count: 6
      }) ^ rotatedRight({
        word: e,
        count: 11
      }) ^ rotatedRight({
        word: e,
        count: 25
      })
      const choice = (e & (state[5] ?? 0)) ^ (~e & (state[6] ?? 0))
      const temp_1 = ((state[7] ?? 0) + sum_1 + choice + (CONSTANTS_ROUND_SHA256[index] ?? 0) + (words[index] ?? 0)) >>> 0
      const sum_0 = rotatedRight({
        word: a,
        count: 2
      }) ^ rotatedRight({
        word: a,
        count: 13
      }) ^ rotatedRight({
        word: a,
        count: 22
      })
      const majority = (a & (state[1] ?? 0)) ^ (a & (state[2] ?? 0)) ^ ((state[1] ?? 0) & (state[2] ?? 0))
      const temp_2 = (sum_0 + majority) >>> 0
      state.copyWithin(
        1,
        0,
        7
      )
      state[4] = (state[4] ?? 0) + temp_1
      state[0] = temp_1 + temp_2
    }
    for (let index = 0; index < 8; index = index + 1) hash[index] = (hash[index] ?? 0) + (state[index] ?? 0)
  }
  return Array.from(
    hash,
    (word) => word.toString(16).padStart(
      8,
      "0"
    )
  ).join("")
}

interface _Api___bytesOf__Text_ {
  text: string
}

function bytesOf__Text({
  text
}: _Api___bytesOf__Text_): Uint8Array {
  const bytes: Array<number> = []
  for (const character of text) {
    const code = character.codePointAt(0) ?? 0
    if (code < 0x80) {
      bytes.push(code)
    } else if (code < 0x800) {
      bytes.push(
        0xc0 | (code >> 6),
        0x80 | (code & 0x3f)
      )
    } else if (code < 0x10000) {
      bytes.push(
        0xe0 | (code >> 12),
        0x80 | ((code >> 6) & 0x3f),
        0x80 | (code & 0x3f)
      )
    } else {
      bytes.push(
        0xf0 | (code >> 18),
        0x80 | ((code >> 12) & 0x3f),
        0x80 | ((code >> 6) & 0x3f),
        0x80 | (code & 0x3f)
      )
    }
  }
  return Uint8Array.from(bytes)
}

const HASH_INITIAL_SHA256 = [
  0x6a09e667,
  0xbb67ae85,
  0x3c6ef372,
  0xa54ff53a,
  0x510e527f,
  0x9b05688c,
  0x1f83d9ab,
  0x5be0cd19
]

interface _Api___rotatedRight_ {
  word: number
  count: number
}

function rotatedRight({
  word,
  count
}: _Api___rotatedRight_): number {
  return (word >>> count) | (word << (32 - count))
}

const CONSTANTS_ROUND_SHA256 = [
  0x428a2f98,
  0x71374491,
  0xb5c0fbcf,
  0xe9b5dba5,
  0x3956c25b,
  0x59f111f1,
  0x923f82a4,
  0xab1c5ed5,
  0xd807aa98,
  0x12835b01,
  0x243185be,
  0x550c7dc3,
  0x72be5d74,
  0x80deb1fe,
  0x9bdc06a7,
  0xc19bf174,
  0xe49b69c1,
  0xefbe4786,
  0x0fc19dc6,
  0x240ca1cc,
  0x2de92c6f,
  0x4a7484aa,
  0x5cb0a9dc,
  0x76f988da,
  0x983e5152,
  0xa831c66d,
  0xb00327c8,
  0xbf597fc7,
  0xc6e00bf3,
  0xd5a79147,
  0x06ca6351,
  0x14292967,
  0x27b70a85,
  0x2e1b2138,
  0x4d2c6dfc,
  0x53380d13,
  0x650a7354,
  0x766a0abb,
  0x81c2c92e,
  0x92722c85,
  0xa2bfe8a1,
  0xa81a664b,
  0xc24b8b70,
  0xc76c51a3,
  0xd192e819,
  0xd6990624,
  0xf40e3585,
  0x106aa070,
  0x19a4c116,
  0x1e376c08,
  0x2748774c,
  0x34b0bcb5,
  0x391c0cb3,
  0x4ed8aa4a,
  0x5b9cca4f,
  0x682e6ff3,
  0x748f82ee,
  0x78a5636f,
  0x84c87814,
  0x8cc70208,
  0x90befffa,
  0xa4506ceb,
  0xbef9a3f7,
  0xc67178f2
]

function EDIT_modelAfter__Command({
  model_Documents,
  command
}: _Api___modelAfter__Command_<"EDIT">): _Model_Documents_ {
  return documentChangedIn__Model({
    model_Documents,
    path: command.path,
    change: (document) => {
      const [
        step_First,
        ...steps_Rest
      ] = rebasedOf__Steps({
        steps: stepsOf__Document({
          transaction: command.transaction
        }),
        steps_Over: stepsSince__Version({
          document,
          version: command.version
        })
      }).steps
      if (step_First === undefined) return document
      const transaction: _Transaction_Model_ = {
        steps: [
          step_First,
          ...steps_Rest
        ]
      }
      const text = applied__Transaction({
        model_TextEditor: {
          document: document.text,
          proposed: []
        },
        transaction
      }).model_TextEditor.document
      return recordedIn__Document({
        document: {
          ...document,
          isPresent: document.isPresent || flatOf__Text(text).length > 0
        },
        text,
        transaction,
        from: command.from
      })
    }
  })
}

interface _Api___stepsOf__Document_ {
  transaction: _Transaction_Model_
}

function stepsOf__Document({
  transaction
}: _Api___stepsOf__Document_): Array<_TEXT_Step_Transaction_> {
  return transaction.steps.flatMap((step_Transaction) => step_Transaction.kind === "TEXT" && step_Transaction.id_Text.kind === "DOCUMENT" ? [step_Transaction] : [])
}

interface _Api___stepsSince__Version_ {
  document: _Document_Documents_
  version: string
}

function stepsSince__Version({
  document,
  version
}: _Api___stepsSince__Version_): Array<_TEXT_Step_Transaction_> {
  return version === document.version
    ? []
    : document.edits.slice(indexOf__Version({
      document,
      version
    })).flatMap((edit) => stepsOf__Document({
      transaction: edit.transaction
    }))
}

interface _Api___documentChangedIn__Model_ {
  model_Documents: _Model_Documents_
  path: string
  change: (document: _Document_Documents_) => _Document_Documents_
}

function documentChangedIn__Model({
  model_Documents,
  path,
  change
}: _Api___documentChangedIn__Model_): _Model_Documents_ {
  const document = model_Documents.documents.find((document_Each) => document_Each.path === path)
  if (document === undefined) throw new Error(`${path} isn't kept`)
  const document_Changed = change(document)
  return document_Changed === document
    ? model_Documents
    : {
      documents: model_Documents.documents.map((document_Each) => document_Each === document ? document_Changed : document_Each)
    }
}

interface _Api___recordedIn__Document_ {
  document: _Document_Documents_
  text: _Text_Model_
  transaction: _Transaction_Model_
  from: _From_Edit_
}

function recordedIn__Document({
  document,
  text,
  transaction,
  from
}: _Api___recordedIn__Document_): _Document_Documents_ {
  const version = versionOf__Text({
    text_Model: text
  })
  if (version === document.version) {
    return {
      ...document,
      text
    }
  }
  return {
    path: document.path,
    version,
    text,
    ending: document.ending,
    isPresent: document.isPresent,
    edits: [
      ...document.edits,
      {
        version_From: document.version,
        version_To: version,
        transaction,
        transaction_Inverse: applied__Transaction({
          model_TextEditor: {
            document: document.text,
            proposed: []
          },
          transaction
        }).transaction_Inverse,
        from
      }
    ]
  }
}

function READ_modelAfter__Command({
  model_Documents,
  command
}: _Api___modelAfter__Command_<"READ">): _Model_Documents_ {
  return documentChangedIn__Model({
    model_Documents,
    path: command.path,
    change: (document) => {
      const transaction = transactionOf__Characters({
        text_Before: document.text,
        text_After: command.text
      })
      const document_Read = document.isPresent && document.ending === command.ending
        ? document
        : {
          ...document,
          ending: command.ending,
          isPresent: true
        }
      return transaction === null
        ? document_Read
        : recordedIn__Document({
          document: document_Read,
          text: command.text,
          transaction,
          from: command.from
        })
    }
  })
}

interface _Api___mergedOf__Texts_ {
  text_Base: _Text_Model_
  text_Ours: _Text_Model_
  text_Theirs: _Text_Model_
}

function mergedOf__Texts({
  text_Base,
  text_Ours,
  text_Theirs
}: _Api___mergedOf__Texts_): _Text_Model_ {
  const steps_Theirs = stepsOf__Characters({
    text_Before: text_Base,
    text_After: text_Theirs
  })
  const steps_Ours = stepsOf__Characters({
    text_Before: text_Base,
    text_After: text_Ours
  })
  if (steps_Theirs.length === 0) return text_Ours
  if (steps_Ours.length === 0) return text_Theirs
  const [
    step_First,
    ...steps_Rest
  ] = rebasedOf__Steps({
    steps: steps_Theirs,
    steps_Over: steps_Ours
  }).steps
  return step_First === undefined
    ? text_Ours
    : applied__Transaction({
      model_TextEditor: {
        document: text_Ours,
        proposed: []
      },
      transaction: {
        steps: [
          step_First,
          ...steps_Rest
        ]
      }
    }).model_TextEditor.document
}

interface _Api___stepsOf__Characters_ {
  text_Before: _Text_Model_
  text_After: _Text_Model_
}

function stepsOf__Characters({
  text_Before,
  text_After
}: _Api___stepsOf__Characters_): Array<_TEXT_Step_Transaction_> {
  const codePoints_Before = Array.from(text_Before.lines.join("\n"))
  const codePoints_After = Array.from(text_After.lines.join("\n"))
  let count_Start = 0
  while (count_Start < codePoints_Before.length && count_Start < codePoints_After.length && codePoints_Before[count_Start] === codePoints_After[count_Start]) count_Start = count_Start + 1
  let count_End = 0
  while (count_End < codePoints_Before.length - count_Start && count_End < codePoints_After.length - count_Start && codePoints_Before[codePoints_Before.length - 1 - count_End] === codePoints_After[codePoints_After.length - 1 - count_End]) count_End = count_End + 1
  const codePoints_Middle_Before = codePoints_Before.slice(
    count_Start,
    codePoints_Before.length - count_End
  )
  const codePoints_Middle_After = codePoints_After.slice(
    count_Start,
    codePoints_After.length - count_End
  )
  const hunks = codePoints_Middle_Before.length + codePoints_Middle_After.length === 0
    ? []
    : hunksOf__CodePoints({
      codePoints_Before: codePoints_Middle_Before,
      codePoints_After: codePoints_Middle_After
    }) ?? [
      {
        from_Before: 0,
        to_Before: codePoints_Middle_Before.length,
        from_After: 0,
        to_After: codePoints_Middle_After.length
      }
    ]
  return hunks.toReversed().map((hunk): _TEXT_Step_Transaction_ => ({
    kind: "TEXT",
    id_Text: {
      kind: "DOCUMENT"
    },
    range: {
      from: positionOf__Index({
        text_Model: text_Before,
        index: count_Start + hunk.from_Before
      }),
      to: positionOf__Index({
        text_Model: text_Before,
        index: count_Start + hunk.to_Before
      })
    },
    next: {
      lines: parseTexts_Line(codePoints_Middle_After.slice(
        hunk.from_After,
        hunk.to_After
      ).join("")),
      marks: []
    }
  }))
}

interface _Api___hunksOf__CodePoints_ {
  codePoints_Before: Array<string>
  codePoints_After: Array<string>
}

interface _Hunk_CodePoints_ {
  from_Before: number
  to_Before: number
  from_After: number
  to_After: number
}

function hunksOf__CodePoints({
  codePoints_Before,
  codePoints_After
}: _Api___hunksOf__CodePoints_): Array<_Hunk_CodePoints_> | null {
  const count_Before = codePoints_Before.length
  const count_After = codePoints_After.length
  const offset = count_Before + count_After + 1
  const furthest = new Int32Array(2 * offset + 1)
  const trace: Array<Int32Array> = []
  for (let count_Edits = 0; count_Edits <= Math.min(
    count_Before + count_After,
    COUNT_MOST__EDITS_CHARACTERS
  ); count_Edits = count_Edits + 1) {
    trace.push(furthest.slice())
    for (let diagonal = -count_Edits; diagonal <= count_Edits; diagonal = diagonal + 2) {
      const isDown = diagonal === -count_Edits || (diagonal !== count_Edits && (furthest[offset + diagonal - 1] ?? 0) < (furthest[offset + diagonal + 1] ?? 0))
      let index_Before = isDown ? furthest[offset + diagonal + 1] ?? 0 : (furthest[offset + diagonal - 1] ?? 0) + 1
      let index_After = index_Before - diagonal
      while (index_Before < count_Before && index_After < count_After && codePoints_Before[index_Before] === codePoints_After[index_After]) {
        index_Before = index_Before + 1
        index_After = index_After + 1
      }
      furthest[offset + diagonal] = index_Before
      if (index_Before >= count_Before && index_After >= count_After) {
        return hunksOf__Trace({
          trace,
          offset,
          count_Before,
          count_After
        })
      }
    }
  }
  return null
}

interface _Api___hunksOf__Trace_ {
  trace: Array<Int32Array>
  offset: number
  count_Before: number
  count_After: number
}

function hunksOf__Trace({
  trace,
  offset,
  count_Before,
  count_After
}: _Api___hunksOf__Trace_): Array<_Hunk_CodePoints_> {
  const hunks: Array<_Hunk_CodePoints_> = []
  let index_Before = count_Before
  let index_After = count_After
  for (let count_Edits = trace.length - 1; count_Edits > 0; count_Edits = count_Edits - 1) {
    const furthest = trace[count_Edits]
    if (furthest === undefined) break
    const diagonal = index_Before - index_After
    const isDown = diagonal === -count_Edits || (diagonal !== count_Edits && (furthest[offset + diagonal - 1] ?? 0) < (furthest[offset + diagonal + 1] ?? 0))
    const diagonal_Before = isDown ? diagonal + 1 : diagonal - 1
    const index_Before_Previous = furthest[offset + diagonal_Before] ?? 0
    const index_After_Previous = index_Before_Previous - diagonal_Before
    const index_Before_Edit = isDown ? index_Before_Previous : index_Before_Previous + 1
    const index_After_Edit = isDown ? index_After_Previous + 1 : index_After_Previous
    const count_Same = index_Before - index_Before_Edit
    const from_Before = index_Before_Previous
    const from_After = index_After_Previous
    const to_Before = index_Before - count_Same
    const to_After = index_After - count_Same
    const hunk_Next = hunks.at(-1)
    if (hunk_Next !== undefined && hunk_Next.from_Before === to_Before && hunk_Next.from_After === to_After) {
      hunk_Next.from_Before = from_Before
      hunk_Next.from_After = from_After
    } else {
      hunks.push({
        from_Before,
        to_Before,
        from_After,
        to_After
      })
    }
    index_Before = index_Before_Previous
    index_After = index_After_Previous
  }
  return hunks.toReversed()
}

const COUNT_MOST__EDITS_CHARACTERS = 1000

interface _Api___mergedOf__Changes_ {
  text_Model: _Text_Model_
  changes_Base: Array<_Change_>
  changes_Ours: Array<_Change_>
  changes_Theirs: Array<_Change_>
}

function mergedOf__Changes({
  text_Model,
  changes_Base,
  changes_Ours,
  changes_Theirs
}: _Api___mergedOf__Changes_): Array<_Change_> {
  const textOf = (changes: Array<_Change_>) => textWithOf__Changes({
    text_Model,
    changes
  })
  const text_Base = textOf(changes_Base)
  const text_Ours = textOf(changes_Ours)
  const text_Theirs = textOf(changes_Theirs)
  const flatOf = (text: _Text_Model_) => text.lines.join("\n")
  if (flatOf(text_Base) === flatOf(text_Ours)) return changes_Theirs
  if (flatOf(text_Base) === flatOf(text_Theirs)) return changes_Ours
  return changesOf__Texts({
    text_Before: text_Model,
    text_After: mergedOf__Texts({
      text_Base,
      text_Ours,
      text_Theirs
    })
  })
}

interface _Api___textWithOf__Changes_ {
  text_Model: _Text_Model_
  changes: Array<_Change_>
}

function textWithOf__Changes({
  text_Model,
  changes
}: _Api___textWithOf__Changes_): _Text_Model_ {
  const [
    change_First,
    ...changes_Rest
  ] = changes
  return change_First === undefined
    ? text_Model
    : textWith__Sources({
      model_TextEditor: {
        document: text_Model,
        proposed: [
          {
            source: SOURCE_MERGING,
            changes: [
              change_First,
              ...changes_Rest
            ]
          }
        ]
      },
      sources: [SOURCE_MERGING]
    })
}

const SOURCE_MERGING = "merging"

interface _Api___changesOf__Texts_ {
  text_Before: _Text_Model_
  text_After: _Text_Model_
}

function changesOf__Texts({
  text_Before,
  text_After
}: _Api___changesOf__Texts_): Array<_Change_> {
  return comparisonOf__Texts({
    text_Before,
    text_After
  })
    .filter((run_Comparison) => run_Comparison.kind === "CHANGED")
    .map((run_Comparison): _Change_ => ({
      kind: "REPLACE",
      range: run_Comparison.range_Before,
      next: textIn__Range({
        text_Model: text_After,
        range: run_Comparison.range_After
      }),
      reading: "EDITED",
      within: [],
      boxed: BOXED_UNREAD,
      kept: keptOf__Texts({
        text_Replaced: flatOf__Text(textIn__Range({
          text_Model: text_Before,
          range: run_Comparison.range_Before
        })).join(""),
        text_Next: flatOf__Text(textIn__Range({
          text_Model: text_After,
          range: run_Comparison.range_After
        })).join("")
      })
    }))
}

function APPLY_modelAfter__Command({
  model_Documents,
  command
}: _Api___modelAfter__Command_<"APPLY">): _Model_Documents_ {
  return documentChangedIn__Model({
    model_Documents,
    path: command.path,
    change: (document) => {
      if (command.version !== document.version) throw new Error(`a head stated against ${command.version} isn't on ${document.path} as it is, ${document.version}`)
      const text = textWith__Sources({
        model_TextEditor: {
          document: document.text,
          proposed: command.proposed
        },
        sources: command.sources
      })
      const transaction = transactionOf__Characters({
        text_Before: document.text,
        text_After: text
      })
      const document_Placed = document.isPresent === command.isPresent
        ? document
        : {
          ...document,
          isPresent: command.isPresent
        }
      return transaction === null
        ? document_Placed
        : recordedIn__Document({
          document: document_Placed,
          text,
          transaction,
          from: command.from
        })
    }
  })
}

function RENAME_modelAfter__Command({
  model_Documents,
  command
}: _Api___modelAfter__Command_<"RENAME">): _Model_Documents_ {
  const document = model_Documents.documents.find((document_Each) => document_Each.path === command.path)
  if (document === undefined) throw new Error(`${command.path} isn't kept`)
  const isKept_To = model_Documents.documents.some((document_Each) => document_Each.path === command.path_To)
  return DELETE_modelAfter__Command({
    model_Documents: READ_modelAfter__Command({
      model_Documents: isKept_To
        ? OPEN_modelAfter__Command({
          model_Documents,
          command: {
            kind: "OPEN",
            path: command.path_To,
            text: document.text,
            ending: document.ending,
            isPresent: true
          }
        })
        : {
          documents: [
            ...model_Documents.documents,
            {
              ...document,
              path: command.path_To,
              isPresent: true
            }
          ]
        },
      command: {
        kind: "READ",
        path: command.path_To,
        text: command.text,
        ending: command.ending,
        from: command.from
      }
    }),
    command: {
      kind: "DELETE",
      path: command.path,
      from: command.from
    }
  })
}

function DELETE_modelAfter__Command({
  model_Documents,
  command
}: _Api___modelAfter__Command_<"DELETE">): _Model_Documents_ {
  return documentChangedIn__Model({
    model_Documents,
    path: command.path,
    change: (document_Deleted) => {
      const text_Empty = {
        lines: parseTexts_Line(""),
        marks: []
      }
      const transaction = transactionOf__Characters({
        text_Before: document_Deleted.text,
        text_After: text_Empty
      })
      const document_Absent = {
        ...document_Deleted,
        isPresent: false
      }
      return transaction === null
        ? document_Absent
        : recordedIn__Document({
          document: document_Absent,
          text: text_Empty,
          transaction,
          from: command.from
        })
    }
  })
}

function RELEASE_modelAfter__Command({
  model_Documents,
  command
}: _Api___modelAfter__Command_<"RELEASE">): _Model_Documents_ {
  return documentChangedIn__Model({
    model_Documents,
    path: command.path,
    change: (document) => {
      const indexes = command.versions.filter((version) => version !== document.version).map((version) => indexOf__Version({
        document,
        version
      }))
      const edits = indexes.length === 0 ? [] : document.edits.slice(Math.min(...indexes))
      return edits.length === document.edits.length
        ? document
        : {
          ...document,
          edits
        }
    }
  })
}

interface _Api___indexOf__Version_ {
  document: _Document_Documents_
  version: string
}

function indexOf__Version({
  document,
  version
}: _Api___indexOf__Version_): number {
  const index = document.edits.findLastIndex((edit) => edit.version_From === version)
  if (index === -1) throw new Error(`${document.path}'s edits from ${version} aren't kept`)
  return index
}

function COLLECT_modelAfter__Command({
  model_Documents,
  command
}: _Api___modelAfter__Command_<"COLLECT">): _Model_Documents_ {
  const documents = model_Documents.documents.filter((document) => command.paths.includes(document.path))
  return documents.length === model_Documents.documents.length
    ? model_Documents
    : {
      documents
    }
}

interface _Api___carriedOf__Head_ {
  document: _Document_Documents_
  head: _Head_Document_
}

interface _Head_Document_ {
  path: string
  version: string
  proposed: Array<_Changes_Source_>
  stale: Array<_Stale_Source_>
  frames: Array<_Frame_Head_>
}

type _Frame_Head_ = _PROPOSED_Frame_Head_ | _YOURS_Frame_Head_ | _RESHAPED_Frame_Head_

interface __BASE_Frame_Head_<Kind extends string> extends _Lines_Frame_ {
  kind: Kind
}

interface _Lines_Frame_ {
  first: number
  last: number
}

interface _PROPOSED_Frame_Head_ extends __BASE_Frame_Head_<"PROPOSED"> {}

interface _YOURS_Frame_Head_ extends __BASE_Frame_Head_<"YOURS"> {}

interface _RESHAPED_Frame_Head_ extends __BASE_Frame_Head_<"RESHAPED"> {
  lines_Yours: _Lines_Frame_
  why: string
}

interface _Stale_Source_ {
  source: string
  changes_Stale: Array<_Stale_Change_>
  count_Dropped: number
}

interface _Stale_Change_ {
  on: _Id_Text_
  index: number
  over: _Over_Change_
}

type _Over_Change_ = _RANGE_Over_Change_ | _LINE_Over_Change_

interface __BASE_Over_Change_<Kind extends string> {
  kind: Kind
  version: string
  text: _Text_Model_
  written: _Written_Change_
}

interface _Written_Change_ {
  lines: _Text_Model_
  change: _Change_
}

interface _RANGE_Over_Change_ extends __BASE_Over_Change_<"RANGE"> {}

interface _LINE_Over_Change_ extends __BASE_Over_Change_<"LINE"> {}

function carriedOf__Head({
  document,
  head
}: _Api___carriedOf__Head_): _Head_Document_ {
  if (head.version === document.version) return head
  const transactions = document.edits.slice(indexOf__Version({
    document,
    version: head.version
  })).map((edit) => edit.transaction)
  const text_Head = textAt__Version({
    document,
    version: head.version
  })
  const resolved_Within = resolvedOf__Stale({
    proposed: head.proposed,
    stale: head.stale.map((stale_Source) => ({
      ...stale_Source,
      changes_Stale: stale_Source.changes_Stale.filter((stale_Change) => stale_Change.on.kind === "CHANGE"),
      count_Dropped: 0
    }))
  })
  const carried = head.proposed.map((changes_Source) => carriedOf__Source({
    changes_Source,
    stale_Source: head.stale.find((stale_Each) => stale_Each.source === changes_Source.source),
    transactions,
    version_Head: head.version,
    text_Head,
    document
  }))
  const proposed = carried.flatMap((carried_Source) => carried_Source.changes_Source === null ? [] : [carried_Source.changes_Source])
  const stale_File = [
    ...carried.flatMap((carried_Source) => carried_Source.stale_Source === null ? [] : [carried_Source.stale_Source]),
    ...head.stale.flatMap((stale_Source) => stale_Source.count_Dropped > 0 && !head.proposed.some((changes_Source) => changes_Source.source === stale_Source.source)
      ? [
        {
          source: stale_Source.source,
          changes_Stale: [],
          count_Dropped: stale_Source.count_Dropped
        }
      ]
      : [])
  ]
  return {
    path: head.path,
    version: document.version,
    proposed,
    stale: mergedOf__Stale([
      ...stale_File,
      ...staleOf__Resolved({
        proposed,
        resolved: resolved_Within
      })
    ]),
    frames: mergedOf__Frames(head.frames.map((frame) => carriedOf__Frame({
      frame,
      text_Head,
      transactions
    })))
  }
}

interface _Api___carriedOf__Frame_ {
  frame: _Frame_Head_
  text_Head: _Text_Model_
  transactions: Array<_Transaction_Model_>
}

function carriedOf__Frame({
  frame,
  text_Head,
  transactions
}: _Api___carriedOf__Frame_): _Frame_Head_ {
  const lines = carriedOf__Lines({
    lines: frame,
    text_Head,
    transactions
  })
  return frame.kind === "RESHAPED"
    ? {
      ...frame,
      ...lines,
      lines_Yours: carriedOf__Lines({
        lines: frame.lines_Yours,
        text_Head,
        transactions
      })
    }
    : {
      ...frame,
      ...lines
    }
}

interface _Api___carriedOf__Lines_ {
  lines: _Lines_Frame_
  text_Head: _Text_Model_
  transactions: Array<_Transaction_Model_>
}

function carriedOf__Lines({
  lines,
  text_Head,
  transactions
}: _Api___carriedOf__Lines_): _Lines_Frame_ {
  const range = transactions
    .flatMap((transaction) => transaction.steps)
    .flatMap((step_Transaction) => step_Transaction.kind === "TEXT" && step_Transaction.id_Text.kind === "DOCUMENT" ? [step_Transaction] : [])
    .reduce(
      (range_Carried: _Range_Text_, step_Text) => ({
        from: carried__Position({
          position: range_Carried.from,
          range: step_Text.range,
          next: step_Text.next,
          bias: "BEFORE"
        }),
        to: carried__Position({
          position: range_Carried.to,
          range: step_Text.range,
          next: step_Text.next,
          bias: "AFTER"
        })
      }),
      {
        from: {
          line: lines.first,
          offset: 0
        },
        to: {
          line: lines.last,
          offset: Array.from(text_Head.lines[lines.last] ?? "").length
        }
      }
    )
  return {
    first: range.from.line,
    last: Math.max(range.from.line, range.to.line)
  }
}

function mergedOf__Frames(
  frames: Array<_Frame_Head_>
): Array<_Frame_Head_> {
  return frames
    .toSorted((
      frame,
      frame_Other
    ) => frame.first - frame_Other.first || frame.last - frame_Other.last)
    .reduce(
      (merged: Array<_Frame_Head_>, frame) => {
        const frame_Last = merged.at(-1)
        return frame_Last !== undefined && frame.first <= frame_Last.last
          ? [
            ...merged.slice(0, -1),
            joinedOf__Frames({
              frame,
              frame_Other: frame_Last
            })
          ]
          : [
            ...merged,
            frame
          ]
      },
      []
    )
}

interface _Api___joinedOf__Frames_ {
  frame: _Frame_Head_
  frame_Other: _Frame_Head_
}

function joinedOf__Frames({
  frame,
  frame_Other
}: _Api___joinedOf__Frames_): _Frame_Head_ {
  return {
    ...WEIGHTMAP__FRAME[frame.kind] > WEIGHTMAP__FRAME[frame_Other.kind] ? frame : frame_Other,
    first: Math.min(frame.first, frame_Other.first),
    last: Math.max(frame.last, frame_Other.last)
  }
}

type _WeightMap__Frame_ = {
  [Kind in _Frame_Head_["kind"]]: number
}

const WEIGHTMAP__FRAME: _WeightMap__Frame_ = {
  PROPOSED: 0,
  YOURS: 1,
  RESHAPED: 2
}

interface _Api___textAt__Version_ {
  document: _Document_Documents_
  version: string
}

function textAt__Version({
  document,
  version
}: _Api___textAt__Version_): _Text_Model_ {
  if (version === document.version) return document.text
  return document.edits.slice(indexOf__Version({
    document,
    version
  })).toReversed().reduce(
    (text, edit) => applied__Transaction({
      model_TextEditor: {
        document: text,
        proposed: []
      },
      transaction: edit.transaction_Inverse
    }).model_TextEditor.document,
    document.text
  )
}

interface _Api___carriedOf__Source_ {
  changes_Source: _Changes_Source_
  stale_Source: _Stale_Source_ | undefined
  transactions: Array<_Transaction_Model_>
  version_Head: string
  text_Head: _Text_Model_
  document: _Document_Documents_
}

interface _Carried_Source_ {
  changes_Source: _Changes_Source_ | null
  stale_Source: _Stale_Source_ | null
}

function carriedOf__Source({
  changes_Source,
  stale_Source,
  transactions,
  version_Head,
  text_Head,
  document
}: _Api___carriedOf__Source_): _Carried_Source_ {
  const carried = changes_Source.changes.map((
    change,
    index
  ) => {
    const rebased = rebasedOf__Changes({
      changes: [change],
      transactions
    })
    const change_Carried = rebased.changes[0]
    const stale_Before = stale_Source?.changes_Stale.find((stale_Change) => stale_Change.on.kind === "DOCUMENT" && stale_Change.index === index)
    const over = stale_Before?.over ?? overOf__Change({
      change,
      version: version_Head,
      text_Model: text_Head
    })
    const isStale = change_Carried !== undefined && (rebased.indexes_Stale.length > 0 || stale_Before !== undefined) && !isAsWritten__Document({
      over,
      change: change_Carried,
      document
    })
    return {
      change: change_Carried,
      isStale,
      over
    }
  })
  const kept = carried.flatMap((carried_Change): Array<_Kept_Change_> => carried_Change.change === undefined
    ? []
    : [
      {
        change: carried_Change.change,
        isStale: carried_Change.isStale,
        over: carried_Change.over
      }
    ])
  const [
    kept_First,
    ...kept_Rest
  ] = kept
  if (kept_First === undefined) {
    return {
      changes_Source: null,
      stale_Source: null
    }
  }
  const changes_Stale = kept.flatMap((
    kept_Change,
    index
  ): Array<_Stale_Change_> => kept_Change.isStale
    ? [
      {
        on: {
          kind: "DOCUMENT"
        },
        index,
        over: kept_Change.over
      }
    ]
    : [])
  const count_Dropped = (stale_Source?.count_Dropped ?? 0) + carried.length - kept.length
  return {
    changes_Source: {
      source: changes_Source.source,
      changes: [
        kept_First.change,
        ...kept_Rest.map((kept_Change) => kept_Change.change)
      ]
    },
    stale_Source: changes_Stale.length + count_Dropped === 0
      ? null
      : {
        source: changes_Source.source,
        changes_Stale,
        count_Dropped
      }
  }
}

interface _Api___overOf__Change_ {
  change: _Change_
  version: string
  text_Model: _Text_Model_
}

function overOf__Change({
  change,
  version,
  text_Model
}: _Api___overOf__Change_): _Over_Change_ {
  const kind: _Over_Change_["kind"] = change.kind === "REPLACE" && orderOf__Positions({
    position: change.range.from,
    position_Other: change.range.to
  }) === 0
    ? "LINE"
    : "RANGE"
  const span = spanOf__Over({
    kind,
    change,
    text_Model
  })
  return {
    kind,
    version,
    text: textIn__Range({
      text_Model,
      range: span
    }),
    written: writtenOf__Change({
      change,
      span,
      text_Model
    })
  }
}

interface _Api___spanOf__Over_ {
  kind: _Over_Change_["kind"]
  change: _Change_
  text_Model: _Text_Model_
}

function spanOf__Over({
  kind,
  change,
  text_Model
}: _Api___spanOf__Over_): _Range_Text_ {
  if (kind === "LINE") {
    const line = change.range.from.line
    return {
      from: {
        line,
        offset: 0
      },
      to: {
        line,
        offset: Array.from(text_Model.lines[line] ?? "").length
      }
    }
  }
  if (change.kind === "REPLACE") return change.range
  return {
    from: orderOf__Positions({
      position: change.at,
      position_Other: change.range.from
    }) < 0
      ? change.at
      : change.range.from,
    to: orderOf__Positions({
      position: change.at,
      position_Other: change.range.to
    }) > 0
      ? change.at
      : change.range.to
  }
}

interface _Api___writtenOf__Change_ {
  change: _Change_
  span: _Range_Text_
  text_Model: _Text_Model_
}

function writtenOf__Change({
  change,
  span,
  text_Model
}: _Api___writtenOf__Change_): _Written_Change_ {
  const line_First = span.from.line
  const [
    line,
    ...lines_Rest
  ] = text_Model.lines.slice(
    line_First,
    span.to.line + 1
  )
  if (line === undefined) throw new Error(`a change at line ${line_First + 1} is past its text's end`)
  return {
    lines: {
      lines: [
        line,
        ...lines_Rest
      ],
      marks: []
    },
    change: shiftedOf__Change({
      change,
      lines: -line_First
    })
  }
}

interface _Api___shiftedOf__Change_ {
  change: _Change_
  lines: number
}

function shiftedOf__Change({
  change,
  lines
}: _Api___shiftedOf__Change_): _Change_ {
  const range = {
    from: shiftedOf__Position({
      position: change.range.from,
      lines
    }),
    to: shiftedOf__Position({
      position: change.range.to,
      lines
    })
  }
  return change.kind === "MOVE"
    ? {
      kind: "MOVE",
      range,
      at: shiftedOf__Position({
        position: change.at,
        lines
      })
    }
    : {
      kind: "REPLACE",
      range,
      next: change.next,
      reading: change.reading,
      within: change.within,
      kept: change.kept,
      boxed: change.boxed
    }
}

interface _Api___shiftedOf__Position_ {
  position: _Position_Text_
  lines: number
}

function shiftedOf__Position({
  position,
  lines
}: _Api___shiftedOf__Position_): _Position_Text_ {
  return {
    line: position.line + lines,
    offset: position.offset
  }
}

interface _Api___isAsWritten__Document_ {
  over: _Over_Change_
  change: _Change_
  document: _Document_Documents_
}

function isAsWritten__Document({
  over,
  change,
  document
}: _Api___isAsWritten__Document_): boolean {
  if (document.version === over.version) return true
  if (over.kind === "LINE") return false
  const span = spanOf__Over({
    kind: over.kind,
    change,
    text_Model: document.text
  })
  return orderOf__Positions({
    position: span.from,
    position_Other: span.to
  }) < 0 && textIn__Range({
    text_Model: document.text,
    range: span
  }).lines.join("\n") === over.text.lines.join("\n")
}

interface _Api___isAsWritten__Text_ {
  over: _Over_Change_
  change: _Change_
  text_Model: _Text_Model_
}

function isAsWritten__Text({
  over,
  change,
  text_Model
}: _Api___isAsWritten__Text_): boolean {
  if (over.kind === "LINE") return false
  const span = spanOf__Over({
    kind: over.kind,
    change,
    text_Model
  })
  return textIn__Range({
    text_Model,
    range: span
  }).lines.join("\n") === over.text.lines.join("\n")
}

interface _Kept_Change_ {
  change: _Change_
  isStale: boolean
  over: _Over_Change_
}

interface _Api___checkedOf__Head_ {
  document: _Document_Documents_
  head: _Head_Document_
}

function checkedOf__Head({
  document,
  head
}: _Api___checkedOf__Head_): _Head_Document_ {
  const stale = head.stale.flatMap((stale_Source) => {
    const changes_Stale = stale_Source.changes_Stale.filter((stale_Change) => {
      const change = proposedAt__Text({
        proposed: head.proposed,
        on: stale_Change.on
      })?.find((changes_Source) => changes_Source.source === stale_Source.source)?.changes[stale_Change.index]
      const on = stale_Change.on
      if (change === undefined) return true
      if (on.kind === "DOCUMENT") {
        return !isAsWritten__Document({
          over: stale_Change.over,
          change,
          document
        })
      }
      const change_On = changeAt__Id({
        proposed: head.proposed,
        id_Text: on
      })
      return change_On?.kind !== "REPLACE" || !isAsWritten__Text({
        over: stale_Change.over,
        change,
        text_Model: change_On.next
      })
    })
    return changes_Stale.length === stale_Source.changes_Stale.length
      ? [stale_Source]
      : changes_Stale.length + stale_Source.count_Dropped === 0
        ? []
        : [
          {
            ...stale_Source,
            changes_Stale
          }
        ]
  })
  return stale.length === head.stale.length && stale.every((
    stale_Source,
    index
  ) => stale_Source === head.stale[index])
    ? head
    : {
      ...head,
      stale
    }
}

interface _Api___pairOf__Stale_ {
  text_Model: _Text_Model_
  change: _Change_
  over: _Over_Change_
}

interface _Pair_Stale_ {
  line_First: number
  lines: _Text_Model_
  runs: Array<_Run_Comparison_>
}

function pairOf__Stale({
  text_Model,
  change,
  over
}: _Api___pairOf__Stale_): _Pair_Stale_ {
  const span = spanOf__Over({
    kind: over.kind,
    change,
    text_Model
  })
  const line_First = span.from.line
  const [
    line,
    ...lines_Rest
  ] = text_Model.lines.slice(
    line_First,
    span.to.line + 1
  )
  if (line === undefined) throw new Error(`a stale change at line ${line_First + 1} is past its text's end`)
  const lines: _Text_Model_ = {
    lines: [
      line,
      ...lines_Rest
    ],
    marks: []
  }
  return {
    line_First,
    lines,
    runs: comparisonOf__Texts({
      text_Before: over.written.lines,
      text_After: lines
    }).flatMap((run) => narrowedOf__Run({
      run,
      text_Before: over.written.lines,
      text_After: lines
    }))
  }
}

interface _Api___narrowedOf__Run_ {
  run: _Run_Comparison_
  text_Before: _Text_Model_
  text_After: _Text_Model_
}

function narrowedOf__Run({
  run,
  text_Before,
  text_After
}: _Api___narrowedOf__Run_): Array<_Run_Comparison_> {
  if (run.kind === "KEPT") return [run]
  const before = flatOf__Text(textIn__Range({
    text_Model: text_Before,
    range: run.range_Before
  }))
  const after = flatOf__Text(textIn__Range({
    text_Model: text_After,
    range: run.range_After
  }))
  const {
    count_Head,
    count_End
  } = sharedOf__Ends({
    before,
    after
  })
  if (count_Head + count_End === 0) return [run]
  const from_Before = indexOf__Position({
    text_Model: text_Before,
    position: run.range_Before.from
  })
  const from_After = indexOf__Position({
    text_Model: text_After,
    position: run.range_After.from
  })
  const stretches: Array<_Stretch_Narrowed_> = [
    {
      kind: "KEPT",
      from_Before: 0,
      to_Before: count_Head,
      from_After: 0,
      to_After: count_Head
    },
    {
      kind: "CHANGED",
      from_Before: count_Head,
      to_Before: before.length - count_End,
      from_After: count_Head,
      to_After: after.length - count_End
    },
    {
      kind: "KEPT",
      from_Before: before.length - count_End,
      to_Before: before.length,
      from_After: after.length - count_End,
      to_After: after.length
    }
  ]
  return stretches
    .filter((stretch) => stretch.kind === "CHANGED" || stretch.to_Before > stretch.from_Before)
    .map((stretch) => ({
      kind: stretch.kind,
      range_Before: rangeOf__Indexes({
        text_Model: text_Before,
        from: from_Before + stretch.from_Before,
        to: from_Before + stretch.to_Before
      }),
      range_After: rangeOf__Indexes({
        text_Model: text_After,
        from: from_After + stretch.from_After,
        to: from_After + stretch.to_After
      })
    }))
}

function flatOf__Text(
  text_Model: _Text_Model_
): Array<string> {
  return Array.from(text_Model.lines.join("\n"))
}

interface _Api___sharedOf__Ends_ {
  before: Array<string>
  after: Array<string>
}

interface _Ends_Shared_ {
  count_Head: number
  count_End: number
}

function sharedOf__Ends({
  before,
  after
}: _Api___sharedOf__Ends_): _Ends_Shared_ {
  const count_Shorter = Math.min(
    before.length,
    after.length
  )
  let count_Head = 0
  while (count_Head < count_Shorter && before[count_Head] === after[count_Head]) count_Head = count_Head + 1
  while (count_Head > 0 && isWord__Character(before[count_Head - 1]) && (isWord__Character(before[count_Head]) || isWord__Character(after[count_Head]))) count_Head = count_Head - 1
  let count_End = 0
  while (count_End < count_Shorter - count_Head && before[before.length - 1 - count_End] === after[after.length - 1 - count_End]) count_End = count_End + 1
  while (count_End > 0 && isWord__Character(before[before.length - count_End]) && (isWord__Character(before[before.length - count_End - 1]) || isWord__Character(after[after.length - count_End - 1]))) count_End = count_End - 1
  return {
    count_Head,
    count_End
  }
}

function isWord__Character(
  character: string | undefined
): boolean {
  return character !== undefined && REGEXP_WORD.test(character)
}

const REGEXP_WORD = /[\p{L}\p{N}_]/u

interface _Stretch_Narrowed_ {
  kind: _Kind_Run_
  from_Before: number
  to_Before: number
  from_After: number
  to_After: number
}

interface _Api___rangeOf__Indexes_ {
  text_Model: _Text_Model_
  from: number
  to: number
}

function rangeOf__Indexes({
  text_Model,
  from,
  to
}: _Api___rangeOf__Indexes_): _Range_Text_ {
  return {
    from: positionOf__Index({
      text_Model,
      index: from
    }),
    to: positionOf__Index({
      text_Model,
      index: to
    })
  }
}

interface _Api___settledOf__Head_ {
  document: _Document_Documents_
  head: _Head_Document_
  source: string
  way: _Way_Settle_
}

type _Way_Settle_ = "KEEP" | "TAKE" | "BOTH"

function settledOf__Head({
  document,
  head,
  source,
  way
}: _Api___settledOf__Head_): _Head_Document_ {
  const head_Carried = carriedOf__Head({
    document,
    head
  })
  const stale_Source = head_Carried.stale.find((stale_Each) => stale_Each.source === source)
  if (stale_Source === undefined) return head_Carried
  const [
    resolved_Settled
  ] = resolvedOf__Stale({
    proposed: head_Carried.proposed,
    stale: [
      stale_Source
    ]
  })
  let proposed = head_Carried.proposed
  let resolved = resolvedOf__Stale({
    proposed,
    stale: head_Carried.stale.filter((stale_Each) => stale_Each !== stale_Source)
  })
  for (const resolved_Change of resolved_Settled?.changes_Stale ?? []) {
    const place = placeOf__Change({
      proposed,
      change: resolved_Change.change,
      on: {
        kind: "DOCUMENT"
      }
    })
    if (place === undefined) continue
    const text_On = textAt__Id({
      proposed,
      on: place.on,
      text_Document: document.text
    })
    if (text_On === undefined) continue
    const restated = restatedAt__Text({
      proposed,
      on: place.on,
      text_On,
      source,
      changes_Old: [
        resolved_Change.change
      ],
      changes_New: HANDLERMAP__WAY_SETTLE[way]({
        change: resolved_Change.change,
        over: resolved_Change.over,
        text_Model: text_On
      }),
      edits_Old: []
    })
    proposed = restated.proposed
    resolved = [
      ...carriedOf__Resolved({
        resolved,
        carried: restated.carried
      }),
      ...restated.stale
    ]
  }
  return {
    path: head_Carried.path,
    version: head_Carried.version,
    proposed,
    stale: mergedOf__Stale(staleOf__Resolved({
      proposed,
      resolved
    })),
    frames: head_Carried.frames
  }
}

interface _Api___proposedAt__Text_ {
  proposed: Array<_Changes_Source_>
  on: _Id_Text_
}

function proposedAt__Text({
  proposed,
  on
}: _Api___proposedAt__Text_): Array<_Changes_Source_> | undefined {
  if (on.kind === "DOCUMENT") return proposed
  const change = changeAt__Id({
    proposed,
    id_Text: on
  })
  return change?.kind === "REPLACE" ? change.within : undefined
}

interface _Api___changeAt__Id_ {
  proposed: Array<_Changes_Source_>
  id_Text: _CHANGE_Id_Text_
}

function changeAt__Id({
  proposed,
  id_Text
}: _Api___changeAt__Id_): _Change_ | undefined {
  return proposedAt__Text({
    proposed,
    on: id_Text.on
  })?.find((changes_Source) => changes_Source.source === id_Text.source)?.changes[id_Text.index]
}

interface _Api___textAt__Id_ {
  proposed: Array<_Changes_Source_>
  on: _Id_Text_
  text_Document: _Text_Model_
}

function textAt__Id({
  proposed,
  on,
  text_Document
}: _Api___textAt__Id_): _Text_Model_ | undefined {
  if (on.kind === "DOCUMENT") return text_Document
  const change = changeAt__Id({
    proposed,
    id_Text: on
  })
  return change?.kind === "REPLACE" ? change.next : undefined
}

interface _Api___proposedWith__Text_ {
  proposed: Array<_Changes_Source_>
  on: _Id_Text_
  proposed_Text: Array<_Changes_Source_>
}

function proposedWith__Text({
  proposed,
  on,
  proposed_Text
}: _Api___proposedWith__Text_): Array<_Changes_Source_> {
  if (on.kind === "DOCUMENT") return proposed_Text
  const change = changeAt__Id({
    proposed,
    id_Text: on
  })
  if (change?.kind !== "REPLACE") throw new Error(`there's no text ${on.source} proposes in its change ${on.index}`)
  return proposedWith__Text({
    proposed,
    on: on.on,
    proposed_Text: (proposedAt__Text({
      proposed,
      on: on.on
    }) ?? []).map((changes_Source) => changes_Source.source !== on.source
      ? changes_Source
      : {
        source: changes_Source.source,
        changes: mapped__NonEmpty({
          items: changes_Source.changes,
          map: (change_Each) => change_Each === change
            ? {
              ...change,
              within: proposed_Text
            }
            : change_Each
        })
      })
  })
}

interface _Api___placeOf__Change_ {
  proposed: Array<_Changes_Source_>
  change: _Change_
  on: _Id_Text_
}

interface _Place_Change_ {
  on: _Id_Text_
  source: string
  index: number
}

function placeOf__Change({
  proposed,
  change,
  on
}: _Api___placeOf__Change_): _Place_Change_ | undefined {
  for (const changes_Source of proposed) {
    for (const [
      index,
      change_Each
    ] of changes_Source.changes.entries()) {
      if (change_Each === change) {
        return {
          on,
          source: changes_Source.source,
          index
        }
      }
      if (change_Each.kind !== "REPLACE") continue
      const place = placeOf__Change({
        proposed: change_Each.within,
        change,
        on: {
          kind: "CHANGE",
          source: changes_Source.source,
          index,
          on
        }
      })
      if (place !== undefined) return place
    }
  }
  return undefined
}

interface _Resolved_Source_ {
  source: string
  changes_Stale: Array<_Resolved_Change_>
  count_Dropped: number
}

interface _Resolved_Change_ {
  change: _Change_
  over: _Over_Change_
}

interface _Api___resolvedOf__Stale_ {
  proposed: Array<_Changes_Source_>
  stale: Array<_Stale_Source_>
}

function resolvedOf__Stale({
  proposed,
  stale
}: _Api___resolvedOf__Stale_): Array<_Resolved_Source_> {
  return stale.map((stale_Source) => {
    const changes_Stale = stale_Source.changes_Stale.flatMap((stale_Change): Array<_Resolved_Change_> => {
      const change = proposedAt__Text({
        proposed,
        on: stale_Change.on
      })?.find((changes_Source) => changes_Source.source === stale_Source.source)?.changes[stale_Change.index]
      return change === undefined
        ? []
        : [
          {
            change,
            over: stale_Change.over
          }
        ]
    })
    return {
      source: stale_Source.source,
      changes_Stale,
      count_Dropped: stale_Source.count_Dropped + stale_Source.changes_Stale.length - changes_Stale.length
    }
  })
}

interface _Api___staleOf__Resolved_ {
  proposed: Array<_Changes_Source_>
  resolved: Array<_Resolved_Source_>
}

function staleOf__Resolved({
  proposed,
  resolved
}: _Api___staleOf__Resolved_): Array<_Stale_Source_> {
  return resolved.flatMap((resolved_Source) => {
    const changes_Stale = resolved_Source.changes_Stale.flatMap((resolved_Change): Array<_Stale_Change_> => {
      const place = placeOf__Change({
        proposed,
        change: resolved_Change.change,
        on: {
          kind: "DOCUMENT"
        }
      })
      return place === undefined
        ? []
        : [
          {
            on: place.on,
            index: place.index,
            over: resolved_Change.over
          }
        ]
    })
    const count_Dropped = resolved_Source.count_Dropped + resolved_Source.changes_Stale.length - changes_Stale.length
    return changes_Stale.length + count_Dropped === 0
      ? []
      : [
        {
          source: resolved_Source.source,
          changes_Stale,
          count_Dropped
        }
      ]
  })
}

function mergedOf__Stale(
  stale: Array<_Stale_Source_>
): Array<_Stale_Source_> {
  return [...new Set(stale.map((stale_Source) => stale_Source.source))].map((source) => {
    const stale_Sources = stale.filter((stale_Source) => stale_Source.source === source)
    return {
      source,
      changes_Stale: stale_Sources.flatMap((stale_Source) => stale_Source.changes_Stale),
      count_Dropped: stale_Sources.reduce(
        (count, stale_Source) => count + stale_Source.count_Dropped,
        0
      )
    }
  })
}

interface _Api___carriedOf__Resolved_ {
  resolved: Array<_Resolved_Source_>
  carried: Map<_Change_, _Change_>
}

function carriedOf__Resolved({
  resolved,
  carried
}: _Api___carriedOf__Resolved_): Array<_Resolved_Source_> {
  return resolved.map((resolved_Source) => ({
    ...resolved_Source,
    changes_Stale: resolved_Source.changes_Stale.map((resolved_Change) => ({
      ...resolved_Change,
      change: carried.get(resolved_Change.change) ?? resolved_Change.change
    }))
  }))
}

interface _Change_Landed_ {
  on: _Id_Text_
  change: _Change_
  edits: _Edits_Landed_
}

type _Edits_Landed_ = _NONE_Edits_Landed_ | _OF_Edits_Landed_

interface __BASE_Edits_Landed_<Kind extends string> {
  kind: Kind
}

interface _NONE_Edits_Landed_ extends __BASE_Edits_Landed_<"NONE"> {}

interface _OF_Edits_Landed_ extends __BASE_Edits_Landed_<"OF"> {
  index: number
  steps: Array<_Step_Edit_>
}

interface _Step_Edit_ {
  from: number
  to: number
  text: string
}

interface _Landing_Proposed_ {
  source: string
  changes: Array<_Change_Landed_>
  changes_Stale: Array<_Resolved_Change_>
}

interface _Api___landedOf__Proposed_ {
  proposed: Array<_Changes_Source_>
  resolved: Array<_Resolved_Source_>
  text_Document: _Text_Model_
  landings: Array<_Landing_Proposed_>
}

interface _Landed_Proposed_ {
  proposed: Array<_Changes_Source_>
  resolved: Array<_Resolved_Source_>
}

type _Owner_Change_ = _DOCUMENT_Owner_Change_ | _CHANGE_Owner_Change_

interface __BASE_Owner_Change_<Kind extends string> {
  kind: Kind
}

interface _DOCUMENT_Owner_Change_ extends __BASE_Owner_Change_<"DOCUMENT"> {}

interface _CHANGE_Owner_Change_ extends __BASE_Owner_Change_<"CHANGE"> {
  change: _Change_
}

interface _Owned_Change_ {
  owner: _Owner_Change_
  change: _Change_
}

function landedOf__Proposed({
  proposed,
  resolved,
  text_Document,
  landings
}: _Api___landedOf__Proposed_): _Landed_Proposed_ {
  const sources = landings.map((landing) => landing.source)
  const owned_Before = ownedOf__Proposed({
    proposed,
    owner: {
      kind: "DOCUMENT"
    }
  })
  const groups: Array<_Group_Landed_> = []
  const groupOf = (source: string, owner: _Owner_Change_) => {
    const group = groups.find((group_Each) => group_Each.source === source && (group_Each.owner.kind === "DOCUMENT" ? owner.kind === "DOCUMENT" : owner.kind === "CHANGE" && owner.change === group_Each.owner.change))
    if (group !== undefined) return group
    const place = owner.kind === "DOCUMENT"
      ? undefined
      : placeOf__Change({
        proposed,
        change: owner.change,
        on: {
          kind: "DOCUMENT"
        }
      })
    const group_New: _Group_Landed_ = {
      source,
      owner,
      depth: place === undefined ? 0 : depthOf__Id_Text(place.on) + 1,
      changes_Old: [],
      changes_New: [],
      edits_New: []
    }
    groups.push(group_New)
    return group_New
  }
  for (const landing of landings) {
    for (const owned of owned_Before) {
      if (owned.source === landing.source) groupOf(
        landing.source,
        owned.owner
      ).changes_Old.push(owned.change)
    }
    for (const change_Landed of landing.changes) {
      const on = change_Landed.on
      const change_Owner = on.kind === "DOCUMENT"
        ? undefined
        : changeAt__Id({
          proposed,
          id_Text: on
        })
      if (on.kind === "CHANGE" && change_Owner === undefined) continue
      const group_Landed = groupOf(
        landing.source,
        change_Owner === undefined
          ? {
            kind: "DOCUMENT"
          }
          : {
            kind: "CHANGE",
            change: change_Owner
          }
      )
      group_Landed.changes_New.push(change_Landed.change)
      group_Landed.edits_New.push(change_Landed.edits)
    }
  }
  const replaced = new Map<_Change_, _Change_>()
  const currentOf = (change: _Change_) => {
    let change_Current = change
    for (let next = replaced.get(change_Current); next !== undefined; next = replaced.get(change_Current)) change_Current = next
    return change_Current
  }
  let proposed_Now = proposed
  let resolved_Now = resolved.filter((resolved_Source) => !sources.includes(resolved_Source.source))
  for (const group of groups.toSorted((group_One, group_Other) => group_Other.depth - group_One.depth)) {
    const place_Owner = group.owner.kind === "DOCUMENT"
      ? undefined
      : placeOf__Change({
        proposed: proposed_Now,
        change: currentOf(group.owner.change),
        on: {
          kind: "DOCUMENT"
        }
      })
    if (group.owner.kind === "CHANGE" && place_Owner === undefined) continue
    const on: _Id_Text_ = place_Owner === undefined
      ? {
        kind: "DOCUMENT"
      }
      : {
        kind: "CHANGE",
        source: place_Owner.source,
        index: place_Owner.index,
        on: place_Owner.on
      }
    const text_On = textAt__Id({
      proposed: proposed_Now,
      on,
      text_Document
    })
    if (text_On === undefined) continue
    const changes_There: Array<_Change_> = (proposedAt__Text({
      proposed: proposed_Now,
      on
    }) ?? []).find((changes_Source) => changes_Source.source === group.source)?.changes ?? []
    const changes_Old = group.changes_Old.map(currentOf).filter((change) => changes_There.includes(change))
    if (changes_Old.length + group.changes_New.length === 0) continue
    const edits_Old = group.edits_New.flatMap((edits) => {
      const change_Old = edits.kind === "OF" ? changes_Old[edits.index] : undefined
      return edits.kind === "OF" && change_Old !== undefined
        ? [
          {
            change_Old,
            steps: edits.steps
          }
        ]
        : []
    })
    const restated = restatedAt__Text({
      proposed: proposed_Now,
      on,
      text_On,
      source: group.source,
      changes_Old,
      changes_New: group.changes_New,
      edits_Old: edits_Old.length === group.changes_New.length && edits_Old.length === changes_Old.length && new Set(edits_Old.map((edits) => edits.change_Old)).size === edits_Old.length ? edits_Old : []
    })
    const replaced_Group = new Map([
      ...restated.carried,
      ...restated.placed
    ])
    for (let id_Text: _Id_Text_ = on; id_Text.kind === "CHANGE"; id_Text = id_Text.on) {
      const change_Before = changeAt__Id({
        proposed: proposed_Now,
        id_Text
      })
      const change_After = changeAt__Id({
        proposed: restated.proposed,
        id_Text
      })
      if (change_Before !== undefined && change_After !== undefined && change_Before !== change_After) replaced_Group.set(
        change_Before,
        change_After
      )
    }
    for (const [
      change_Before,
      change_After
    ] of replaced_Group) replaced.set(
      change_Before,
      change_After
    )
    proposed_Now = restated.proposed
    resolved_Now = [
      ...carriedOf__Resolved({
        resolved: resolved_Now,
        carried: replaced_Group
      }),
      ...restated.stale
    ]
  }
  return {
    proposed: proposed_Now,
    resolved: [
      ...resolved_Now,
      ...landings.flatMap((landing) => landing.changes_Stale.length === 0
        ? []
        : [
          {
            source: landing.source,
            changes_Stale: landing.changes_Stale.map((change_Stale) => ({
              change: currentOf(change_Stale.change),
              over: change_Stale.over
            })),
            count_Dropped: 0
          }
        ])
    ]
  }
}

interface _Group_Landed_ {
  source: string
  owner: _Owner_Change_
  depth: number
  changes_Old: Array<_Change_>
  changes_New: Array<_Change_>
  edits_New: Array<_Edits_Landed_>
}

interface _Api___landedOf__Source_ {
  proposed: Array<_Changes_Source_>
  source: string
  on: _Id_Text_
}

function landedOf__Source({
  proposed,
  source,
  on
}: _Api___landedOf__Source_): Array<_Change_Landed_> {
  return proposed.flatMap((changes_Source) => changes_Source.changes.flatMap((change, index) => [
    ...changes_Source.source === source
      ? [
        {
          on,
          change,
          edits: {
            kind: "NONE" as const
          }
        }
      ]
      : [],
    ...change.kind === "REPLACE"
      ? landedOf__Source({
        proposed: change.within,
        source,
        on: {
          kind: "CHANGE",
          source: changes_Source.source,
          index,
          on
        }
      })
      : []
  ]))
}

interface _Api___sourcesAround__Sources_ {
  proposed: Array<_Changes_Source_>
  sources: Array<string>
}

function sourcesAround__Sources({
  proposed,
  sources
}: _Api___sourcesAround__Sources_): Array<string> {
  const sourcesOf = (on: _Id_Text_): Array<string> => on.kind === "DOCUMENT"
    ? []
    : [
      ...sourcesOf(on.on),
      on.source
    ]
  return [
    ...new Set(sources.flatMap((source) => landedOf__Source({
      proposed,
      source,
      on: {
        kind: "DOCUMENT"
      }
    }).flatMap((change_Landed) => sourcesOf(change_Landed.on))))
  ]
}

function depthOf__Id_Text(
  id_Text: _Id_Text_
): number {
  return id_Text.kind === "DOCUMENT" ? 0 : depthOf__Id_Text(id_Text.on) + 1
}

interface _Api___ownedOf__Proposed_ {
  proposed: Array<_Changes_Source_>
  owner: _Owner_Change_
}

interface _Owned_Source_ extends _Owned_Change_ {
  source: string
}

function ownedOf__Proposed({
  proposed,
  owner
}: _Api___ownedOf__Proposed_): Array<_Owned_Source_> {
  return proposed.flatMap((changes_Source) => changes_Source.changes.flatMap((change) => [
    {
      source: changes_Source.source,
      owner,
      change
    },
    ...change.kind === "REPLACE"
      ? ownedOf__Proposed({
        proposed: change.within,
        owner: {
          kind: "CHANGE",
          change
        }
      })
      : []
  ]))
}

interface _Api___landedOf__Head_ {
  document: _Document_Documents_
  head: _Head_Document_
  proposed_Given: Array<_Changes_Source_>
  landings: Array<_Landing_Head_>
}

interface _Landing_Head_ {
  source: string
  version: string
  changes: Array<_Change_Landed_>
}

function landedOf__Head({
  document,
  head,
  proposed_Given,
  landings
}: _Api___landedOf__Head_): _Head_Document_ {
  const head_Now = carriedOf__Head({
    document,
    head
  })
  const rounds = landings.map((landing) => {
    const carried = landing.changes.map((change_Landed) => {
      if (change_Landed.on.kind === "CHANGE") {
        return carriedOf__Landed({
          proposed_Given,
          proposed: head_Now.proposed,
          on: change_Landed.on,
          change: change_Landed.change,
          edits: change_Landed.edits
        })
      }
      const head_Round = carriedOf__Head({
        document,
        head: {
          path: head.path,
          version: landing.version,
          proposed: [
            {
              source: landing.source,
              changes: [
                change_Landed.change
              ]
            }
          ],
          stale: [],
          frames: []
        }
      })
      const [
        change
      ] = head_Round.proposed[0]?.changes ?? []
      const stale_Round = head_Round.stale[0]
      const over = stale_Round?.changes_Stale[0]?.over
      return {
        change_Landed: change === undefined
          ? null
          : {
            on: change_Landed.on,
            change,
            edits: change_Landed.edits
          },
        changes_Stale: change === undefined || over === undefined
          ? []
          : [
            {
              change,
              over
            }
          ],
        count_Dropped: stale_Round?.count_Dropped ?? 0
      }
    })
    const changes = carried.flatMap((carried_Each) => carried_Each.change_Landed === null ? [] : [carried_Each.change_Landed])
    return {
      landing: {
        source: landing.source,
        changes,
        changes_Stale: carried.flatMap((carried_Each) => carried_Each.changes_Stale)
      },
      isDropped: landing.changes.length > 0 && changes.length === 0,
      count_Dropped: carried.reduce(
        (count, carried_Each) => count + carried_Each.count_Dropped,
        0
      )
    }
  })
  const landed = landedOf__Proposed({
    proposed: head_Now.proposed,
    resolved: resolvedOf__Stale({
      proposed: head_Now.proposed,
      stale: head_Now.stale
    }),
    text_Document: document.text,
    landings: rounds.flatMap((round) => round.isDropped ? [] : [round.landing])
  })
  const sources_Dropped = rounds.flatMap((round) => round.isDropped || round.count_Dropped > 0 ? [round.landing.source] : [])
  return {
    path: head_Now.path,
    version: head_Now.version,
    proposed: landed.proposed,
    stale: mergedOf__Stale([
      ...staleOf__Resolved({
        proposed: landed.proposed,
        resolved: landed.resolved
      }).filter((stale_Source) => !rounds.some((round) => round.isDropped && round.landing.source === stale_Source.source)),
      ...rounds.flatMap((round) => sources_Dropped.includes(round.landing.source)
        ? [
          {
            source: round.landing.source,
            changes_Stale: [],
            count_Dropped: round.count_Dropped
          }
        ]
        : [])
    ]),
    frames: head_Now.frames
  }
}

interface _Api___carriedOf__Landed_ {
  proposed_Given: Array<_Changes_Source_>
  proposed: Array<_Changes_Source_>
  on: _CHANGE_Id_Text_
  change: _Change_
  edits: _Edits_Landed_
}

interface _Carried_Landed_ {
  change_Landed: _Change_Landed_ | null
  changes_Stale: Array<_Resolved_Change_>
  count_Dropped: number
}

function carriedOf__Landed({
  proposed_Given,
  proposed,
  on,
  change,
  edits
}: _Api___carriedOf__Landed_): _Carried_Landed_ {
  const dropped = {
    change_Landed: null,
    changes_Stale: [],
    count_Dropped: 1
  }
  const change_Given = changeAt__Id({
    proposed: proposed_Given,
    id_Text: on
  })
  const owner = ownerOf__Given({
    proposed_Given,
    proposed,
    id_Text: on
  })
  if (change_Given?.kind !== "REPLACE" || owner?.kind !== "REPLACE") return dropped
  const place = placeOf__Change({
    proposed,
    change: owner,
    on: {
      kind: "DOCUMENT"
    }
  })
  if (place === undefined) return dropped
  const on_Now: _Id_Text_ = {
    kind: "CHANGE",
    source: place.source,
    index: place.index,
    on: place.on
  }
  const transaction = transactionOf__Characters({
    text_Before: change_Given.next,
    text_After: owner.next
  })
  if (transaction === null) {
    return {
      change_Landed: {
        on: on_Now,
        change,
        edits
      },
      changes_Stale: [],
      count_Dropped: 0
    }
  }
  const rebased = rebasedOf__Changes({
    changes: [
      change
    ],
    transactions: [
      transaction
    ]
  })
  const [
    change_Rebased
  ] = rebased.changes
  if (change_Rebased === undefined) return dropped
  return {
    change_Landed: {
      on: on_Now,
      change: change_Rebased,
      edits
    },
    changes_Stale: rebased.indexes_Stale.length === 0
      ? []
      : [
        {
          change: change_Rebased,
          over: overOf__Change({
            change,
            version: "",
            text_Model: change_Given.next
          })
        }
      ],
    count_Dropped: 0
  }
}

interface _Api___transactionOf__Edits_ {
  text_On: _Text_Model_
  text_Applied: _Text_Model_
  changes_Old: Array<_Change_>
  edits_Old: Array<_Edits_Old_>
}

function transactionOf__Edits({
  text_On,
  text_Applied,
  changes_Old,
  edits_Old
}: _Api___transactionOf__Edits_): _Transaction_Model_ | null | undefined {
  if (changes_Old.some((change) => change.kind === "MOVE")) return undefined
  const fromOf = (change: _Change_) => indexOf__Position({
    text_Model: text_On,
    position: change.range.from
  })
  const deltaOf = (change: _Change_) => change.kind === "REPLACE"
    ? Array.from(flatOf__Text(change.next).join("")).length - (indexOf__Position({
      text_Model: text_On,
      position: change.range.to
    }) - fromOf(change))
    : 0
  const startOf = (change: _Change_) => fromOf(change) + changes_Old.filter((change_Other) => fromOf(change_Other) < fromOf(change)).reduce(
    (sum, change_Other) => sum + deltaOf(change_Other),
    0
  )
  const [
    step_First,
    ...steps_Rest
  ] = edits_Old
    .flatMap((edits) => edits.steps.map((step) => ({
      from: startOf(edits.change_Old) + step.from,
      to: startOf(edits.change_Old) + step.to,
      text: step.text
    })))
    .toSorted((step_One, step_Other) => step_Other.from - step_One.from)
    .map((step): _Step_Transaction_ => ({
      kind: "TEXT",
      id_Text: {
        kind: "DOCUMENT"
      },
      range: {
        from: positionOf__Index({
          text_Model: text_Applied,
          index: step.from
        }),
        to: positionOf__Index({
          text_Model: text_Applied,
          index: step.to
        })
      },
      next: {
        lines: parseTexts_Line(step.text),
        marks: []
      }
    }))
  return step_First === undefined
    ? null
    : {
      steps: [
        step_First,
        ...steps_Rest
      ]
    }
}

interface _Api___transactionOf__Characters_ {
  text_Before: _Text_Model_
  text_After: _Text_Model_
}

function transactionOf__Characters({
  text_Before,
  text_After
}: _Api___transactionOf__Characters_): _Transaction_Model_ | null {
  const [
    step_First,
    ...steps_Rest
  ] = stepsOf__Characters({
    text_Before,
    text_After
  })
  return step_First === undefined
    ? null
    : {
      steps: [
        step_First,
        ...steps_Rest
      ]
    }
}

interface _Api___ownerOf__Given_ {
  proposed_Given: Array<_Changes_Source_>
  proposed: Array<_Changes_Source_>
  id_Text: _Id_Text_
}

function ownerOf__Given({
  proposed_Given,
  proposed,
  id_Text
}: _Api___ownerOf__Given_): _Change_ | undefined {
  if (id_Text.kind === "DOCUMENT") return undefined
  const change_Given = changeAt__Id({
    proposed: proposed_Given,
    id_Text
  })
  const owner_Parent = id_Text.on.kind === "DOCUMENT"
    ? undefined
    : ownerOf__Given({
      proposed_Given,
      proposed,
      id_Text: id_Text.on
    })
  if (change_Given?.kind !== "REPLACE" || id_Text.on.kind === "CHANGE" && owner_Parent?.kind !== "REPLACE") return undefined
  const proposed_Parent = owner_Parent?.kind === "REPLACE" ? owner_Parent.within : proposed
  const changes = proposed_Parent.find((changes_Source) => changes_Source.source === id_Text.source)?.changes ?? []
  const isSame = (change: _Change_ | undefined) => change?.kind === "REPLACE" && flatOf__Text(change.next).join("") === flatOf__Text(change_Given.next).join("")
  const change_At = changes[id_Text.index]
  return isSame(change_At)
    ? change_At
    : changes.find(isSame) ?? change_At
}

interface _Api___restatedAt__Text_ {
  proposed: Array<_Changes_Source_>
  on: _Id_Text_
  text_On: _Text_Model_
  source: string
  changes_Old: Array<_Change_>
  changes_New: Array<_Change_>
  edits_Old: Array<_Edits_Old_>
}

interface _Edits_Old_ {
  change_Old: _Change_
  steps: Array<_Step_Edit_>
}

interface _Restated_Text_ {
  proposed: Array<_Changes_Source_>
  carried: Map<_Change_, _Change_>
  placed: Map<_Change_, _Change_>
  stale: Array<_Resolved_Source_>
}

interface _Descendant_Old_ {
  source: string
  change: _Change_
  index_Outer: number
  from: number
  to: number
}

interface _Descendant_Placed_ {
  source: string
  change_Before: _Change_
  change: _Change_
  index_New: number | null
  isStale: boolean
  over: _Over_Change_
}

function restatedAt__Text({
  proposed,
  on,
  text_On,
  source,
  changes_Old,
  changes_New,
  edits_Old
}: _Api___restatedAt__Text_): _Restated_Text_ {
  const proposed_On = proposedAt__Text({
    proposed,
    on
  }) ?? []
  const appliedOf = (changes: Array<_Change_>) => {
    const [
      change_First,
      ...changes_Rest
    ] = changes.map((change) => change.kind === "REPLACE"
      ? {
        ...change,
        within: []
      }
      : change)
    const pieces = piecesWith__Sources({
      model_TextEditor: {
        document: text_On,
        proposed: change_First === undefined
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
      },
      sources: [
        source
      ],
      isOpen_Start: false,
      isOpen_End: false,
      range: {
        from: {
          line: 0,
          offset: 0
        },
        to: {
          line: text_On.lines.length - 1,
          offset: Array.from(text_On.lines.at(-1) ?? "").length
        }
      }
    })
    let index = 0
    const starts = pieces.map((piece) => {
      const start = index
      index = index + Array.from(piece.text).length
      return start
    })
    return {
      pieces,
      starts,
      text: {
        lines: parseTexts_Line(pieces.map((piece) => piece.text).join("")),
        marks: []
      }
    }
  }
  const applied_Old = appliedOf(changes_Old)
  const applied_New = appliedOf(changes_New)
  const descendants: Array<_Descendant_Old_> = changes_Old.flatMap((change_Old, index_Outer) => {
    if (change_Old.kind !== "REPLACE") return []
    const index_Piece = applied_Old.pieces.findIndex((piece) => piece.kind === "CHANGE" && piece.source === source && piece.index === index_Outer)
    const start = applied_Old.starts[index_Piece] ?? 0
    return change_Old.within.flatMap((changes_Source) => changes_Source.changes.map((change) => ({
      source: changes_Source.source,
      change,
      index_Outer,
      from: start + indexOf__Position({
        text_Model: change_Old.next,
        position: change.range.from
      }),
      to: start + indexOf__Position({
        text_Model: change_Old.next,
        position: change.range.to
      })
    })))
  })
  const transaction_Edits = edits_Old.length === 0
    ? undefined
    : transactionOf__Edits({
      text_On,
      text_Applied: applied_Old.text,
      changes_Old,
      edits_Old
    })
  const transaction = transaction_Edits === undefined
    ? transactionOf__Characters({
      text_Before: applied_Old.text,
      text_After: applied_New.text
    })
    : transaction_Edits
  const placed: Array<_Descendant_Placed_> = descendants.flatMap((descendant): Array<_Descendant_Placed_> => {
    const change_Outer = changes_Old[descendant.index_Outer]
    if (change_Outer?.kind !== "REPLACE") return []
    const over = overOf__Change({
      change: descendant.change,
      version: "",
      text_Model: change_Outer.next
    })
    const rebased = rebasedOf__Changes({
      changes: [
        {
          kind: "REPLACE",
          range: {
            from: positionOf__Index({
              text_Model: applied_Old.text,
              index: descendant.from
            }),
            to: positionOf__Index({
              text_Model: applied_Old.text,
              index: descendant.to
            })
          },
          next: {
            lines: parseTexts_Line(""),
            marks: []
          },
          reading: "EDITED",
          within: [],
          boxed: BOXED_UNREAD,
          kept: KEPT_NONE
        }
      ],
      transactions: transaction === null
        ? []
        : [
          transaction
        ]
    })
    const [
      change_Carried
    ] = rebased.changes
    if (change_Carried === undefined) return []
    const from = indexOf__Position({
      text_Model: applied_New.text,
      position: change_Carried.range.from
    })
    const to = Math.max(
      from,
      indexOf__Position({
        text_Model: applied_New.text,
        position: change_Carried.range.to
      })
    )
    const isIn = (index_Piece: number) => {
      const start = applied_New.starts[index_Piece] ?? 0
      const end = start + Array.from(applied_New.pieces[index_Piece]?.text ?? "").length
      return start <= from && to <= end
    }
    const indexes = applied_New.pieces.map((_piece, index_Piece) => index_Piece).filter(isIn)
    const index_Piece = indexes.find((index_Each) => applied_New.pieces[index_Each]?.kind === "CHANGE") ?? indexes[0]
    const piece = index_Piece === undefined ? undefined : applied_New.pieces[index_Piece]
    if (piece === undefined || index_Piece === undefined) return []
    const start = applied_New.starts[index_Piece] ?? 0
    const text_Placed = piece.kind === "CHANGE"
      ? changes_New[piece.index]
      : undefined
    const text_Model = text_Placed?.kind === "REPLACE" ? text_Placed.next : text_On
    const offset = indexOf__Position({
      text_Model,
      position: piece.range.from
    })
    return [
      {
        source: descendant.source,
        change_Before: descendant.change,
        change: {
          ...descendant.change,
          range: {
            from: positionOf__Index({
              text_Model,
              index: offset + from - start
            }),
            to: positionOf__Index({
              text_Model,
              index: offset + to - start
            })
          }
        },
        index_New: piece.kind === "CHANGE" ? piece.index : null,
        isStale: rebased.indexes_Stale.length > 0,
        over
      }
    ]
  })
  const countOf__Refused = (text_Model: _Text_Model_, proposed_Text: Array<_Changes_Source_>) => refusalsOf__Model({
    model_TextEditor: {
      document: text_Model,
      proposed: proposed_Text
    },
    sources_Around: []
  }).length
  let proposed_Running = proposed_On.filter((changes_Source) => changes_Source.source !== source)
  const within$_Running = changes_New.map((change_New) => change_New.kind === "REPLACE" ? change_New.within : [])
  const placed_Kept: Array<_Descendant_Placed_> = []
  for (const placed_Each of placed) {
    const change_New = placed_Each.index_New === null ? undefined : changes_New[placed_Each.index_New]
    const text_Model = change_New?.kind === "REPLACE" ? change_New.next : text_On
    const proposed_Before = placed_Each.index_New === null ? proposed_Running : within$_Running[placed_Each.index_New] ?? []
    const proposed_After = withSources__Changes({
      proposed: proposed_Before,
      placed: [
        placed_Each
      ]
    })
    if (countOf__Refused(text_Model, proposed_After) > countOf__Refused(text_Model, proposed_Before)) continue
    if (placed_Each.index_New === null) proposed_Running = proposed_After
    else within$_Running[placed_Each.index_New] = proposed_After
    placed_Kept.push(placed_Each)
  }
  const carried = new Map(placed_Kept.map((placed_Each) => [
    placed_Each.change_Before,
    placed_Each.change
  ] as const))
  const changes_Placed = changes_New.map((change_New, index_New) => change_New.kind === "REPLACE"
    ? {
      ...change_New,
      within: within$_Running[index_New] ?? []
    }
    : change_New)
  const proposed_Text = [
    ...proposed_On.flatMap((changes_Source): Array<_Changes_Source_> => {
      if (changes_Source.source !== source) return proposed_Running.filter((changes_Running) => changes_Running.source === changes_Source.source)
      const [
        change_First,
        ...changes_Rest
      ] = [
        ...changes_Source.changes.filter((change) => !changes_Old.includes(change)),
        ...changes_Placed
      ].toSorted((change, change_Other) => orderOf__Positions({
        position: change.range.from,
        position_Other: change_Other.range.from
      }) || orderOf__Positions({
        position: change.range.to,
        position_Other: change_Other.range.to
      }))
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
    }),
    ...proposed_On.some((changes_Source) => changes_Source.source === source)
      ? []
      : sourcesOf__Changes({
        source,
        changes: changes_Placed
      }),
    ...proposed_Running.filter((changes_Running) => !proposed_On.some((changes_Source) => changes_Source.source === changes_Running.source))
  ]
  const sources_Descendant = [...new Set(descendants.map((descendant) => descendant.source))]
  return {
    proposed: proposedWith__Text({
      proposed,
      on,
      proposed_Text
    }),
    carried,
    placed: new Map(changes_New.flatMap((change_New, index_New) => {
      const change_Placed = changes_Placed[index_New]
      return change_Placed === undefined
        ? []
        : [
          [
            change_New,
            change_Placed
          ] as const
        ]
    })),
    stale: sources_Descendant.map((source_Descendant) => ({
      source: source_Descendant,
      changes_Stale: placed_Kept.filter((placed_Each) => placed_Each.source === source_Descendant && placed_Each.isStale).map((placed_Each) => ({
        change: placed_Each.change,
        over: placed_Each.over
      })),
      count_Dropped: descendants.filter((descendant) => descendant.source === source_Descendant).length - placed_Kept.filter((placed_Each) => placed_Each.source === source_Descendant).length
    }))
  }
}

interface _Api___sourcesOf__Changes_ {
  source: string
  changes: Array<_Change_>
}

function sourcesOf__Changes({
  source,
  changes
}: _Api___sourcesOf__Changes_): Array<_Changes_Source_> {
  const [
    change_First,
    ...changes_Rest
  ] = changes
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
}

interface _Api___withSources__Changes_ {
  proposed: Array<_Changes_Source_>
  placed: Array<_Descendant_Placed_>
}

function withSources__Changes({
  proposed,
  placed
}: _Api___withSources__Changes_): Array<_Changes_Source_> {
  const sources = [
    ...new Set([
      ...proposed.map((changes_Source) => changes_Source.source),
      ...placed.map((placed_Each) => placed_Each.source)
    ])
  ]
  return sources.flatMap((source): Array<_Changes_Source_> => {
    const changes_Source_Kept = proposed.find((changes_Source) => changes_Source.source === source)
    if (changes_Source_Kept !== undefined && !placed.some((placed_Each) => placed_Each.source === source)) {
      return [
        changes_Source_Kept
      ]
    }
    const [
      change_First,
      ...changes_Rest
    ] = [
      ...changes_Source_Kept?.changes ?? [],
      ...placed.filter((placed_Each) => placed_Each.source === source).map((placed_Each) => placed_Each.change)
    ].toSorted((change, change_Other) => orderOf__Positions({
      position: change.range.from,
      position_Other: change_Other.range.from
    }) || orderOf__Positions({
      position: change.range.to,
      position_Other: change_Other.range.to
    }))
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
}

type _HandlerMap__Way_Settle_ = {
  [Way in _Way_Settle_]: (api_Settle: _Api___changesOf__Settle_) => Array<_Change_>
}

interface _Api___changesOf__Settle_ {
  change: _Change_
  over: _Over_Change_
  text_Model: _Text_Model_
}

const HANDLERMAP__WAY_SETTLE: _HandlerMap__Way_Settle_ = {
  KEEP: KEEP_changesOf__Settle,
  TAKE: TAKE_changesOf__Settle,
  BOTH: BOTH_changesOf__Settle
}

function KEEP_changesOf__Settle({
  change,
  over,
  text_Model
}: _Api___changesOf__Settle_): Array<_Change_> {
  const span_Written = linesOf__Span({
    span: spanOf__Over({
      kind: "RANGE",
      change: over.written.change,
      text_Model: over.written.lines
    }),
    text_Model: over.written.lines
  })
  const text_Kept = textWith__Sources({
    model_TextEditor: {
      document: over.written.lines,
      proposed: [
        {
          source: "",
          changes: [over.written.change]
        }
      ]
    },
    sources: [""]
  })
  const count_Grown = flatOf__Text(text_Kept).length - flatOf__Text(over.written.lines).length
  const range = linesOf__Span({
    span: spanOf__Over({
      kind: "RANGE",
      change,
      text_Model
    }),
    text_Model
  })
  const next = textIn__Range({
    text_Model: text_Kept,
    range: {
      from: span_Written.from,
      to: positionOf__Index({
        text_Model: text_Kept,
        index: indexOf__Position({
          text_Model: over.written.lines,
          position: span_Written.to
        }) + count_Grown
      })
    }
  })
  const before = flatOf__Text(textIn__Range({
    text_Model,
    range
  }))
  const after = flatOf__Text(next)
  const {
    count_Head,
    count_End
  } = sharedOf__Ends({
    before,
    after
  })
  if (count_Head + count_End >= before.length && before.length === after.length) return []
  const from = indexOf__Position({
    text_Model,
    position: range.from
  })
  return [
    {
      kind: "REPLACE",
      range: rangeOf__Indexes({
        text_Model,
        from: from + count_Head,
        to: from + before.length - count_End
      }),
      next: textIn__Range({
        text_Model: next,
        range: rangeOf__Indexes({
          text_Model: next,
          from: count_Head,
          to: after.length - count_End
        })
      }),
      reading: change.kind === "REPLACE" ? change.reading : "EDITED",
      within: [],
      boxed: BOXED_UNREAD,
      kept: keptOf__Texts({
        text_Replaced: before.slice(
          count_Head,
          before.length - count_End
        ).join(""),
        text_Next: after.slice(
          count_Head,
          after.length - count_End
        ).join("")
      })
    }
  ]
}

interface _Api___linesOf__Span_ {
  span: _Range_Text_
  text_Model: _Text_Model_
}

function linesOf__Span({
  span,
  text_Model
}: _Api___linesOf__Span_): _Range_Text_ {
  return {
    from: {
      line: span.from.line,
      offset: 0
    },
    to: span.to.offset === 0 && span.to.line > span.from.line
      ? span.to
      : {
        line: span.to.line,
        offset: Array.from(text_Model.lines[span.to.line] ?? "").length
      }
  }
}

function TAKE_changesOf__Settle(): Array<_Change_> {
  return []
}

function BOTH_changesOf__Settle({
  change
}: _Api___changesOf__Settle_): Array<_Change_> {
  return [change]
}
