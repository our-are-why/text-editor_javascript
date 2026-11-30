import {
  opsOf__Lines,
  type _Op_Lines_,
  type _Text_Model_
} from "../../core/documents/index.ts"

export {
  diffOf__Texts,
  type _Api___diffOf__Texts_,
  COUNT_CONTEXT__DIFF
}

interface _Api___diffOf__Texts_ {
  text_Before: _Text_Model_
  text_After: _Text_Model_
}

function diffOf__Texts({
  text_Before,
  text_After
}: _Api___diffOf__Texts_): string {
  const lines_Before = text_Before.lines.map(String)
  const lines_After = text_After.lines.map(String)
  const ops = opsOf__Lines({
    lines_Before,
    lines_After
  })
  return hunksOf__Ops({
    ops
  }).map((hunk) => {
    const ops_Hunk = ops.slice(
      hunk.from,
      hunk.to
    )
    const lines_Hunk_Before = ops_Hunk.flatMap((op) => op.line_Before === null ? [] : [op.line_Before])
    const lines_Hunk_After = ops_Hunk.flatMap((op) => op.line_After === null ? [] : [op.line_After])
    const header = `@@ -${(lines_Hunk_Before[0] ?? 0) + 1},${lines_Hunk_Before.length} +${(lines_Hunk_After[0] ?? 0) + 1},${lines_Hunk_After.length} @@`
    return [
      header,
      ...linesOf__Ops({
        ops: ops_Hunk,
        lines_Before,
        lines_After
      })
    ].join("\n")
  }).join("\n")
}

interface _Api___hunksOf__Ops_ {
  ops: Array<_Op_Lines_>
}

interface _Hunk_Diff_ {
  from: number
  to: number
}

function hunksOf__Ops({
  ops
}: _Api___hunksOf__Ops_): Array<_Hunk_Diff_> {
  return ops.reduce(
    (
      hunks: Array<_Hunk_Diff_>,
      op,
      index
    ) => {
      if (op.kind === "KEEP") return hunks
      const hunk = {
        from: Math.max(
          0,
          index - COUNT_CONTEXT__DIFF
        ),
        to: Math.min(
          ops.length,
          index + 1 + COUNT_CONTEXT__DIFF
        )
      }
      const hunk_Last = hunks.at(-1)
      return hunk_Last !== undefined && hunk.from <= hunk_Last.to
        ? [
          ...hunks.slice(
            0,
            -1
          ),
          {
            from: hunk_Last.from,
            to: hunk.to
          }
        ]
        : [
          ...hunks,
          hunk
        ]
    },
    []
  )
}

interface _Api___linesOf__Ops_ {
  ops: Array<_Op_Lines_>
  lines_Before: Array<string>
  lines_After: Array<string>
}

function linesOf__Ops({
  ops,
  lines_Before,
  lines_After
}: _Api___linesOf__Ops_): Array<string> {
  const lines: Array<string> = []
  let lines_Removed: Array<string> = []
  let lines_Added: Array<string> = []
  const flushed = () => {
    lines.push(
      ...lines_Removed,
      ...lines_Added
    )
    lines_Removed = []
    lines_Added = []
  }
  for (const op of ops) {
    if (op.kind === "KEEP") {
      flushed()
      lines.push(` ${op.line_Before === null ? "" : lines_Before[op.line_Before] ?? ""}`)
      continue
    }
    if (op.line_Before !== null) lines_Removed.push(`-${lines_Before[op.line_Before] ?? ""}`)
    if (op.line_After !== null) lines_Added.push(`+${lines_After[op.line_After] ?? ""}`)
  }
  flushed()
  return lines
}

const COUNT_CONTEXT__DIFF = 2
