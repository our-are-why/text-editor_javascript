export {
  isUnit__JavaScript,
  isUnit__TypeScript,
  isUnit__Json,
  isNamed__JavaScript,
  isNamed__TypeScript,
  isNamed__Json,
  isProse__JavaScript,
  isProse__TypeScript,
  isProse__Json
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

// which units are known by their name, a declaration by what it declares,
// so one's paired with the one of its name, however much of it's changed
function isNamed__JavaScript(type: string): boolean {
  return TYPES_NAMED__JAVASCRIPT.has(type)
}

const TYPES_NAMED__JAVASCRIPT = new Set([
  "function_declaration",
  "generator_function_declaration",
  "class_declaration",
  "method_definition",
  "field_definition",
  "lexical_declaration",
  "variable_declaration",
  "pair"
])

function isNamed__TypeScript(type: string): boolean {
  return isNamed__JavaScript(type) || TYPES_NAMED__TYPESCRIPT.has(type)
}

const TYPES_NAMED__TYPESCRIPT = new Set([
  "abstract_class_declaration",
  "interface_declaration",
  "type_alias_declaration",
  "enum_declaration",
  "public_field_definition",
  "property_signature",
  "method_signature",
  "abstract_method_signature"
])

function isNamed__Json(type: string): boolean {
  return type === "pair"
}

// which nodes are prose, read by their words as Markdown's are: comments
function isProse__JavaScript(type: string): boolean {
  return type === "comment"
}

function isProse__TypeScript(type: string): boolean {
  return isProse__JavaScript(type)
}

function isProse__Json(type: string): boolean {
  return type === "comment"
}
