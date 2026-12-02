export {
  jsoncOf__Value,
  type _Api___jsoncOf__Value_,
  gapsJsonc
}

interface _Api___jsoncOf__Value_ {
  value: unknown
  picks: Array<number>
}

// a value written as JSON with comments, as VS Code's own files are: between
// any two of its tokens, as the picks say, nothing, space, a line's end, a
// tab, a line comment or a block comment, quotes, slashes and brackets in
// them; and a comma left before some closing brackets, a comment maybe after
// it
function jsoncOf__Value({
  value,
  picks
}: _Api___jsoncOf__Value_): string {
  let index = 0
  const pick = () => {
    const picked = picks[index % Math.max(
      1,
      picks.length
    )] ?? 0
    index = index + 1
    return picked + index
  }
  const gap = () => gapsJsonc[pick() % gapsJsonc.length] ?? ""
  const written = (value_Each: unknown): string => {
    if (Array.isArray(value_Each)) {
      const items = value_Each.map((item) => `${gap()}${written(item)}${gap()}`)
      return `[${items.join(",")}${items.length > 0 && pick() % 3 === 0 ? `,${gap()}` : ""}]`
    }
    if (typeof value_Each === "object" && value_Each !== null) {
      const entries = Object.entries(value_Each).map(([
        key,
        item
      ]) => `${gap()}${JSON.stringify(key)}${gap()}:${gap()}${written(item)}${gap()}`)
      return `{${entries.join(",")}${entries.length > 0 && pick() % 3 === 0 ? `,${gap()}` : ""}}`
    }
    return JSON.stringify(value_Each)
  }
  return `${gap()}${written(value)}${gap()}`
}

const gapsJsonc = [
  "",
  " ",
  "\n",
  "\t",
  "// a note, with \"quotes\", ] and }\n",
  "/* a note */",
  "/* \"quoted\" // and ] */",
  "/**/"
]
