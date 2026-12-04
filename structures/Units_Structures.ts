export {
  isUnit__JavaScript,
  isUnit__TypeScript,
  isUnit__Json
}

// which of a grammar's nodes are units, what a reviewer decides at: in
// JavaScript its statements and declarations, a class's members, a
// switch's cases, an object's pairs, and comments; TypeScript's, those and
// its types' members; JSON's, its members. A project's own module can use
// these, tightened or loosened as it sees fit

function isUnit__JavaScript(type: string): boolean {
  return type.endsWith("_statement") || type.endsWith("_declaration") || TYPES_UNIT__JAVASCRIPT.has(type)
}

const TYPES_UNIT__JAVASCRIPT = new Set([
  "method_definition",
  "field_definition",
  "class_static_block",
  "switch_case",
  "switch_default",
  "pair",
  "comment"
])

function isUnit__TypeScript(type: string): boolean {
  return isUnit__JavaScript(type) || TYPES_UNIT__TYPESCRIPT.has(type)
}

const TYPES_UNIT__TYPESCRIPT = new Set([
  "public_field_definition",
  "property_signature",
  "method_signature",
  "abstract_method_signature",
  "index_signature",
  "call_signature",
  "construct_signature",
  "enum_assignment"
])

function isUnit__Json(type: string): boolean {
  return type === "pair" || type === "comment"
}
