export {
  renamesOf__Files,
  type _Api___renamesOf__Files_,
  type _File_Renamed_,
  type _Rename_Files_,
  similarityOf__Texts,
  type _Api___similarityOf__Texts_,
  SIMILARITY_LEAST__RENAME
}

interface _Api___renamesOf__Files_ {
  gones: Array<_File_Renamed_>
  mades: Array<_File_Renamed_>
}

interface _File_Renamed_ {
  path: string
  text: string
}

interface _Rename_Files_ {
  path: string
  path_To: string
}

function renamesOf__Files({
  gones,
  mades
}: _Api___renamesOf__Files_): Array<_Rename_Files_> {
  const pairs = gones
    .flatMap((gone) => mades.map((made) => ({
      path: gone.path,
      path_To: made.path,
      similarity: similarityOf__Texts({
        text: gone.text,
        text_Other: made.text
      })
    })))
    .filter((pair) => pair.similarity >= SIMILARITY_LEAST__RENAME)
    .toSorted((
      pair,
      pair_Other
    ) => pair_Other.similarity - pair.similarity || pair.path.localeCompare(pair_Other.path) || pair.path_To.localeCompare(pair_Other.path_To))
  const renames: Array<_Rename_Files_> = []
  for (const pair of pairs) {
    if (renames.some((rename) => rename.path === pair.path || rename.path_To === pair.path_To)) continue
    renames.push({
      path: pair.path,
      path_To: pair.path_To
    })
  }
  return renames
}

interface _Api___similarityOf__Texts_ {
  text: string
  text_Other: string
}

function similarityOf__Texts({
  text,
  text_Other
}: _Api___similarityOf__Texts_): number {
  const lines = text.split("\n").filter((line) => line.trim() !== "")
  const lines_Other = text_Other.split("\n").filter((line) => line.trim() !== "")
  if (lines.length === 0 || lines_Other.length === 0) return 0
  const counts = new Map<string, number>()
  for (const line of lines) {
    counts.set(
      line,
      (counts.get(line) ?? 0) + 1
    )
  }
  let count_Shared = 0
  for (const line of lines_Other) {
    const count = counts.get(line) ?? 0
    if (count === 0) continue
    counts.set(
      line,
      count - 1
    )
    count_Shared += 1
  }
  return count_Shared / Math.max(
    lines.length,
    lines_Other.length
  )
}

const SIMILARITY_LEAST__RENAME = 0.5
