import {
  expect,
  test
} from "bun:test"
import fc from "fast-check"
import {
  fileOf__Text,
  textOf__File,
  isSame__File,
  TEXTMAP__ENDING,
  type _Ending_File_
} from "../source/core/documents/index.ts"

// a file's text as a document holds it, and back: its lines split only where
// a line ends, the other separators kept in them; the ending it uses most;
// written back with it; and whether a file says what a document holds

// the characters Unicode names separators that don't end a line, kept in it
const separatorsKept = [
  "\v",
  "\f",
  "\u0085",
  "\u2028",
  "\u2029"
]

// a line: anything but a line's end, the separators kept among it
const line = fc.array(
  fc.oneof(
    fc.string({
      unit: "grapheme",
      maxLength: 6
    }).filter((run) => !/[\r\n]/.test(run)),
    fc.constantFrom(...separatorsKept)
  ),
  {
    maxLength: 4
  }
).map((pieces) => pieces.join(""))

const ending = fc.constantFrom<_Ending_File_>(
  "LF",
  "CRLF",
  "CR"
)

test("a file whose lines all end one way read into its lines, the separators kept in them, and written back as it was, byte for byte, read as ending that way", () => {
  fc.assert(
    fc.property(
      fc.array(
        line,
        {
          minLength: 2,
          maxLength: 12
        }
      ),
      ending,
      (lines, ending_File) => {
        const text_File = lines.join(TEXTMAP__ENDING[ending_File])
        const file = fileOf__Text({
          text_File
        })
        const lines_Read: Array<string> = [...file.text.lines]
        expect(lines_Read).toEqual(lines)
        expect(file.ending).toBe(ending_File)
        expect(textOf__File(file)).toBe(text_File)
      }
    ),
    {
      numRuns: 1000
    }
  )
})

test("a file whose lines end more than one way read as ending the way it ends most, the first met of those used as often, and a file of one line as ending with \\n", () => {
  fc.assert(
    fc.property(
      fc.array(
        ending,
        {
          maxLength: 20
        }
      ),
      (endings) => {
        const text_File = endings.map((ending_Each, index) => `line ${index}${TEXTMAP__ENDING[ending_Each]}`).join("")
        const counts = Map.groupBy(
          endings,
          (ending_Each) => ending_Each
        )
        const most = Math.max(
          0,
          ...[...counts.values()].map((alike) => alike.length)
        )
        const ending_Most = endings.find((ending_Each) => counts.get(ending_Each)?.length === most) ?? "LF"
        expect(fileOf__Text({
          text_File
        }).ending).toBe(ending_Most)
      }
    ),
    {
      numRuns: 1000
    }
  )
  expect(fileOf__Text({
    text_File: "one line"
  }).ending).toBe("LF")
  expect(fileOf__Text({
    text_File: "a\nb\r\nc"
  }).ending).toBe("LF")
  expect(fileOf__Text({
    text_File: "a\r\nb\nc"
  }).ending).toBe("CRLF")
})

test("a file says what a document holds when it has its lines and ends the way the document does most, a file whose lines end more than one way included; never when a line, or the ending, differs", () => {
  const file_Mixed = fileOf__Text({
    text_File: "a\r\nb\nc\r\n"
  })
  expect(file_Mixed.ending).toBe("CRLF")
  expect(isSame__File({
    ...file_Mixed,
    text_File: "a\r\nb\nc\r\n"
  })).toBe(true)
  expect(isSame__File({
    ...file_Mixed,
    text_File: "a\r\nb\r\nc\r\n"
  })).toBe(true)
  expect(isSame__File({
    ...file_Mixed,
    text_File: "a\r\nB\nc\r\n"
  })).toBe(false)
  expect(isSame__File({
    ...file_Mixed,
    text_File: "a\nb\nc\n"
  })).toBe(false)
  fc.assert(
    fc.property(
      fc.array(
        line,
        {
          minLength: 1,
          maxLength: 8
        }
      ),
      ending,
      ending,
      (lines, ending_File, ending_Other) => {
        const file = fileOf__Text({
          text_File: lines.join(TEXTMAP__ENDING[ending_File])
        })
        expect(isSame__File({
          ...file,
          text_File: textOf__File(file)
        })).toBe(true)
        if (lines.length > 1 && ending_Other !== ending_File) {
          expect(isSame__File({
            ...file,
            text_File: lines.join(TEXTMAP__ENDING[ending_Other])
          })).toBe(false)
        }
      }
    ),
    {
      numRuns: 500
    }
  )
})
