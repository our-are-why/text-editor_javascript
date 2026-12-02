import { test } from "bun:test"
import fc from "fast-check"
import {
  savedOf__Model_Shell,
  modelOf__Saved_Shell,
  _Shell_
} from "../source/core/shell/index.ts"
import { parseTexts_Line } from "../source/core/documents/index.ts"
import {
  runsWorld,
  worldOf__Run,
  fraction
} from "./events.ts"
import { checkedFuzz } from "./fuzzing.ts"

// what doctor saved, corrupted, read back as a restarted doctor reads it: a
// state the core came to in a world run at random, tests/events.ts's, saved as
// the program saves it, then changed in a few places as a file on disk can be,
// a field taken out, a value of another kind put in its place, a part of the
// state copied over another, an item doubled or two swapped, a number or a
// text changed, or the whole of it something else, as JSON that's no record.
// What must hold: reading it back never throws; what's refused is refused with
// why, each issue at its place; what's read back, the core runs on, as a
// restarted doctor would, never throwing: telling a page its state, every file
// opened again as it was and as changed on disk, every job waiting taken,
// every open task's changes accepted and the task ended; and what it then
// saves reads back, so a state the checks let through never stops doctor
// starting again. Nothing changed, what was saved reads back

type _Kind_Mutation_ = "DELETE" | "REPLACE" | "COPY" | "DUPLICATE" | "SWAP" | "NUMBER" | "TEXT" | "WHOLE"

// a change to what was saved: its kind, where, as a share of the places it
// can be, what else it takes, as a share of those, and which of its values
interface _Mutation_ {
  kind: _Kind_Mutation_
  pick: number
  pick_Other: number
  pick_Value: number
}

const mutations = fc.array(
  fc.record({
    kind: fc.constantFrom<_Kind_Mutation_>(
      "DELETE",
      "REPLACE",
      "COPY",
      "DUPLICATE",
      "SWAP",
      "NUMBER",
      "TEXT",
      "WHOLE"
    ),
    pick: fraction,
    pick_Other: fraction,
    pick_Value: fc.nat()
  }),
  {
    maxLength: 3
  }
)

// a place in what was saved: what holds it, and its key or index there
interface _Place_Saved_ {
  holder: Record<string, unknown> | Array<unknown>
  key: string | number
  value: unknown
}

// every place below the top, in order
function placesOf__Value(
  value: unknown
): Array<_Place_Saved_> {
  if (typeof value !== "object" || value === null) return []
  const entries: Array<[string | number, unknown]> = Array.isArray(value)
    ? value.map((item, index) => [index, item])
    : Object.entries(value)
  return entries.flatMap(([key, value_Each]) => [
    {
      holder: value as Record<string, unknown> | Array<unknown>,
      key,
      value: value_Each
    },
    ...placesOf__Value(value_Each)
  ])
}

const valuesOtherKind: Array<unknown> = [
  null,
  true,
  0,
  -1,
  1.5,
  1e9,
  "",
  "x",
  [],
  {}
]

interface _Api___savedOf__Mutation_ {
  saved: unknown
  mutation: _Mutation_
}

// what was saved, changed where it can be, or as it was where there's
// nowhere it can; the whole of it, made something else; but never its
// format, which is checked first and alone, so a change there would hide
// every other check, and which tests/Saved.test.ts checks
function savedOf__Mutation({
  saved,
  mutation
}: _Api___savedOf__Mutation_): unknown {
  if (mutation.kind === "WHOLE") return structuredClone(valuesOtherKind[mutation.pick_Value % valuesOtherKind.length])
  const places = placesOf__Value(saved).filter((place) => place.holder !== saved || place.key !== "format")
  const pickedOf = <Item,>(items: Array<Item>, share: number) => items[Math.floor(share * items.length)]
  const set = (place: _Place_Saved_, value: unknown) => {
    (place.holder as Record<string | number, unknown>)[place.key] = value
  }
  const mutatedOfKind: Record<_Kind_Mutation_, () => void> = {
    DELETE: () => {
      const place = pickedOf(
        places,
        mutation.pick
      )
      if (place === undefined) return
      if (Array.isArray(place.holder)) {
        place.holder.splice(
          Number(place.key),
          1
        )
        return
      }
      delete place.holder[String(place.key)]
    },
    REPLACE: () => {
      const place = pickedOf(
        places,
        mutation.pick
      )
      if (place !== undefined) set(place, structuredClone(valuesOtherKind[mutation.pick_Value % valuesOtherKind.length]))
    },
    COPY: () => {
      const place = pickedOf(
        places,
        mutation.pick
      )
      const place_Other = pickedOf(
        places,
        mutation.pick_Other
      )
      if (place !== undefined && place_Other !== undefined) set(place, structuredClone(place_Other.value))
    },
    DUPLICATE: () => {
      const array = pickedOf(
        places.filter((place) => Array.isArray(place.value) && place.value.length > 0).map((place) => place.value as Array<unknown>),
        mutation.pick
      )
      if (array !== undefined) array.push(structuredClone(array[mutation.pick_Value % array.length]))
    },
    SWAP: () => {
      const array = pickedOf(
        places.filter((place) => Array.isArray(place.value) && place.value.length > 1).map((place) => place.value as Array<unknown>),
        mutation.pick
      )
      if (array === undefined) return
      const index = mutation.pick_Value % array.length
      const index_Other = Math.floor(mutation.pick_Other * array.length)
      const item = array[index]
      array[index] = array[index_Other]
      array[index_Other] = item
    },
    NUMBER: () => {
      const place = pickedOf(
        places.filter((place_Each) => typeof place_Each.value === "number"),
        mutation.pick
      )
      if (place === undefined) return
      const number = place.value as number
      set(place, [
        number + 1,
        number - 1,
        -number,
        0,
        number * 2,
        number + 0.5
      ][mutation.pick_Value % 6])
    },
    WHOLE: () => {},
    TEXT: () => {
      const places_Text = places.filter((place_Each) => typeof place_Each.value === "string")
      const place = pickedOf(
        places_Text,
        mutation.pick
      )
      if (place === undefined) return
      const text = place.value as string
      set(place, [
        "",
        "x",
        `${text}x`,
        text.slice(0, -1),
        pickedOf(
          places_Text,
          mutation.pick_Other
        )?.value ?? text
      ][mutation.pick_Value % 5])
    }
  }
  mutatedOfKind[mutation.kind]()
  return saved
}

interface _Api___ranOn__Restarted_ {
  shell: _Shell_
}

// what a restarted doctor does with what it read back, each step said if it
// throws
function ranOn__Restarted({
  shell
}: _Api___ranOn__Restarted_): void {
  const step = (said: string, run: () => unknown) => {
    try {
      run()
    } catch (error) {
      throw new Error(`what was read back, ${said}, threw: ${error instanceof Error ? error.message : String(error)}`)
    }
  }
  step("its state told a page", () => shell.state())
  for (const document of shell.model_Shell.model_Documents.documents) {
    step(`${JSON.stringify(document.path)} opened again as it was`, () => shell.handle({
      kind: "OPEN_DOCUMENT",
      path: document.path,
      text: document.text,
      ending: document.ending,
      isPresent: true
    }))
    step(`${JSON.stringify(document.path)} opened again as changed on disk`, () => shell.handle({
      kind: "OPEN_DOCUMENT",
      path: document.path,
      text: {
        lines: parseTexts_Line(`changed on disk\n${document.text.lines.join("\n")}`),
        marks: []
      },
      ending: document.ending,
      isPresent: true
    }))
  }
  for (const job_Shell of shell.model_Shell.jobs) {
    if (job_Shell.state.kind === "QUEUED") step(`job ${JSON.stringify(job_Shell.id)} taken`, () => shell.handle({
      kind: "TAKE",
      id_Job: job_Shell.id,
      note: "taking it"
    }))
  }
  for (const [index, task] of shell.model_Shell.model_Tasks.tasks.entries()) {
    if (task.kind !== "OPEN") continue
    step(`task ${JSON.stringify(task.id)}'s changes accepted`, () => shell.handle({
      kind: "ACCEPT",
      id_Task: task.id,
      paths: task.heads.map((head) => head.path)
    }))
    step(`task ${JSON.stringify(task.id)} ended`, () => shell.handle({
      kind: "END",
      id_Task: task.id,
      kind_End: ([
        "APPLY",
        "CANCEL",
        "DISCARD"
      ] as const)[index % 3] ?? "CANCEL"
    }))
  }
  step("its state told a page again", () => shell.state())
}

test("what doctor saved, corrupted in a few places, is read back without throwing, refused with why, or run on as a restarted doctor runs, and what it saves then reads back too", () => {
  checkedFuzz({
    name: "corrupted",
    arbitrary: fc.tuple(
      runsWorld,
      mutations
    ),
    predicate: ([
      run,
      mutations_Run
    ]) => {
      const world = worldOf__Run(run)
      const saved = mutations_Run.reduce<unknown>(
        (saved_Each, mutation) => savedOf__Mutation({
          saved: saved_Each,
          mutation
        }),
        JSON.parse(JSON.stringify(savedOf__Model_Shell({
          model_Shell: world.shell.model_Shell
        })))
      )
      const checked = (() => {
        try {
          return modelOf__Saved_Shell({
            saved
          })
        } catch (error) {
          throw new Error(`reading back what was saved threw: ${error instanceof Error ? error.message : String(error)}`)
        }
      })()
      if (checked.kind === "INVALID") {
        if (mutations_Run.length === 0) throw new Error(`what was saved, unchanged, was refused: ${checked.issues.join("; ")}`)
        if (checked.issues.length === 0) throw new Error("what was saved was refused with no issue said")
        const issue_Nowhere = checked.issues.find((issue) => !issue.startsWith("saved"))
        if (issue_Nowhere !== undefined) throw new Error(`an issue said at no place: ${issue_Nowhere}`)
        return
      }
      const shell = new _Shell_({
        model_Shell: checked.value,
        clock: () => 1_000_000,
        observers: []
      })
      ranOn__Restarted({
        shell
      })
      const checked_Again = modelOf__Saved_Shell({
        saved: JSON.parse(JSON.stringify(savedOf__Model_Shell({
          model_Shell: shell.model_Shell
        })))
      })
      if (checked_Again.kind === "INVALID") throw new Error(`what doctor saved after running on what it read back doesn't read back: ${checked_Again.issues.slice(
        0,
        3
      ).join("; ")}`)
    },
    numRuns: 200
  })
})
