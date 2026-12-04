export {
  indicesOf__CodePoints
}

// each of a text's UTF-16 indices as the code point it's at, as a parser
// counts in UTF-16 and doctor's structures count in code points; one past
// the end, the text's length in code points
function indicesOf__CodePoints(text: string): Int32Array {
  const indices = new Int32Array(text.length + 1)
  let codePoint = 0
  for (let index = 0; index < text.length; index += 1) {
    indices[index] = codePoint
    const code = text.charCodeAt(index)
    if (code < 0xd800 || code > 0xdbff || index + 1 >= text.length) codePoint += 1
  }
  indices[text.length] = codePoint
  return indices
}
