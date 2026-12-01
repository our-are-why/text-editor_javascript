import {
  type _Text_Model_,
  REGEXP_LINEBREAK,
  parseTexts_Line,
  flatOf__Text
} from "./Model_TextEditor.ts"

export {
  fileOf__Text,
  type _Api___fileOf__Text_,
  type _File_Documents_,
  type _Ending_File_,
  TEXTMAP__ENDING,
  textOf__File,
  type _Api___textOf__File_,
  isSame__File,
  type _Api___isSame__File_
}

// a file's text as a document holds it: its lines, split where a line ends,
// at "\r\n", "\n" or "\r" and nowhere else, the other characters Unicode
// names separators kept in the line, as VS Code keeps them, so a file's
// written back as it was read; and the ending it uses most, the first met
// of those used as often, "\n" in a file of one line, each line but the
// last written with it
interface _Api___fileOf__Text_ {
  text_File: string
}

interface _File_Documents_ {
  text: _Text_Model_
  ending: _Ending_File_
}

type _Ending_File_ = "LF" | "CRLF" | "CR"

const TEXTMAP__ENDING: { [Kind in _Ending_File_]: string } = {
  LF: "\n",
  CRLF: "\r\n",
  CR: "\r"
}

function fileOf__Text({
  text_File
}: _Api___fileOf__Text_): _File_Documents_ {
  const endings = (text_File.match(new RegExp(
    REGEXP_LINEBREAK,
    "g"
  )) ?? []).flatMap((text_Ending) => (Object.keys(TEXTMAP__ENDING) as Array<_Ending_File_>).filter((ending) => TEXTMAP__ENDING[ending] === text_Ending))
  const [ending] = [
    ...Map.groupBy(
      endings,
      (ending_Each) => ending_Each
    )
  ].reduce<[_Ending_File_, number]>(
    (
      most,
      [
        ending_Each,
        alike
      ]
    ) => alike.length > most[1]
      ? [
        ending_Each,
        alike.length
      ]
      : most,
    [
      "LF",
      0
    ]
  )
  return {
    text: {
      lines: parseTexts_Line(text_File),
      marks: []
    },
    ending
  }
}

interface _Api___textOf__File_ {
  text: _Text_Model_
  ending: _Ending_File_
}

// a document's text as its file's written: its lines, each but the last
// ended by the document's ending
function textOf__File({
  text,
  ending
}: _Api___textOf__File_): string {
  return text.lines.join(TEXTMAP__ENDING[ending])
}

interface _Api___isSame__File_ {
  text: _Text_Model_
  ending: _Ending_File_
  text_File: string
}

// whether a file's text says what a document holds: its lines, and the
// ending it uses most, so a file whose lines end more than one way, read
// and not edited since, is the document's, and never written over
function isSame__File({
  text,
  ending,
  text_File
}: _Api___isSame__File_): boolean {
  if (text_File === textOf__File({
    text,
    ending
  })) return true
  const file = fileOf__Text({
    text_File
  })
  return file.ending === ending && flatOf__Text(file.text) === flatOf__Text(text)
}
