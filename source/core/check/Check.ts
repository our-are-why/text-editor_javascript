export {
  type _Check_,
  type _Api___check_,
  type _Checked_,
  type __BASE_Checked_,
  type _VALID_Checked_,
  type _INVALID_Checked_,
  validOf__Value,
  invalidOf__Issues,
  checkOf__Record,
  type _Checks_Record_,
  checkOf__Kinds,
  type _Checks_Kinds_,
  type __BASE_Kind_,
  checkOf__Literal,
  checkOf__Literals,
  checkOf__Array,
  checkOf__NonEmpty,
  checkOf__Dictionary,
  checkOf__Also,
  type _Api___checkOf__Also_,
  type _Api___issuesOf__Also_,
  issuesOf__Twice,
  type _Api___issuesOf__Twice_,
  CHECK_STRING,
  CHECK_NUMBER,
  CHECK_INDEX,
  CHECK_BOOLEAN
}

// a check: what's at a path, from outside the program's own making, read
// as the type it's meant to be, or the issues found, each at its place;
// what it gives back made from what it checked, never trusted as it came
type _Check_<Value> = (api_Check: _Api___check_) => _Checked_<Value>

interface _Api___check_ {
  value: unknown
  path: string
}

type _Checked_<Value> = _VALID_Checked_<Value> | _INVALID_Checked_

interface __BASE_Checked_<Kind extends string> {
  kind: Kind
}

interface _VALID_Checked_<Value> extends __BASE_Checked_<"VALID"> {
  value: Value
}

interface _INVALID_Checked_ extends __BASE_Checked_<"INVALID"> {
  issues: Array<string>
}

function validOf__Value<Value>(
  value: Value
): _Checked_<Value> {
  return {
    kind: "VALID",
    value
  }
}

function invalidOf__Issues(
  issues: Array<string>
): _INVALID_Checked_ {
  return {
    kind: "INVALID",
    issues
  }
}

// a record, every field of its type checked, the compiler holding the
// checks to the type, one for each field, none for a field it hasn't; a
// field it doesn't know is an issue, as one missing is
type _Checks_Record_<Record> = {
  [Field in keyof Record]-?: _Check_<Record[Field]>
}

function checkOf__Record<Record extends object>(
  checks: _Checks_Record_<Record>
): _Check_<Record> {
  return ({
    value,
    path
  }) => {
    if (typeof value !== "object" || value === null || Array.isArray(value)) return invalidOf__Issues([`${path} isn't a record`])
    const values = new Map(Object.entries(value))
    const checks_Field = Object.entries<_Check_<unknown>>(checks)
    const issues_Unknown = [...values.keys()].filter((field) => !checks_Field.some(([field_Checked]) => field_Checked === field)).map((field) => `${path}.${field} isn't one of its fields`)
    const checkeds = checks_Field.map(([
      field,
      check
    ]): [string, _Checked_<unknown>] => [
      field,
      values.has(field)
        ? check({
          value: values.get(field),
          path: `${path}.${field}`
        })
        : invalidOf__Issues([`${path}.${field} is missing`])
    ])
    const issues = [
      ...issues_Unknown,
      ...checkeds.flatMap(([
        ,
        checked
      ]) => checked.kind === "INVALID" ? checked.issues : [])
    ]
    if (issues.length > 0) return invalidOf__Issues(issues)
    // every field of the record's type is here, each the type it's meant to
    // be, checked; the one place a record's made from what was checked of it
    return validOf__Value(Object.fromEntries(checkeds.map(([
      field,
      checked
    ]) => [
      field,
      checked.kind === "VALID" ? checked.value : undefined
    ])) as Record)
  }
}

// one of a union's kinds, checked as its own record, the compiler holding
// the map to the union, an entry for each kind
type _Checks_Kinds_<Union extends __BASE_Kind_<string>> = {
  [Kind in Union["kind"]]: _Check_<Extract<
    Union,
    __BASE_Kind_<Kind>
  >>
}

interface __BASE_Kind_<Kind extends string> {
  kind: Kind
}

function checkOf__Kinds<Union extends __BASE_Kind_<string>>(
  checks: _Checks_Kinds_<Union>
): _Check_<Union> {
  return ({
    value,
    path
  }) => {
    const kind = typeof value === "object" && value !== null && !Array.isArray(value) ? new Map(Object.entries(value)).get("kind") : undefined
    const checks_Kind = Object.entries<_Check_<Union>>(checks)
    const check = checks_Kind.find(([kind_Each]) => kind_Each === kind)?.[1]
    return check === undefined
      ? invalidOf__Issues([`${path}.kind isn't one of ${checks_Kind.map(([kind_Each]) => kind_Each).join(", ")}`])
      : check({
        value,
        path
      })
  }
}

function checkOf__Literal<Value extends string>(
  literal: Value
): _Check_<Value> {
  return ({
    value,
    path
  }) => value === literal
    ? validOf__Value(literal)
    : invalidOf__Issues([`${path} isn't ${literal}`])
}

function checkOf__Literals<Value extends string>(
  literals: Array<Value>
): _Check_<Value> {
  return ({
    value,
    path
  }) => {
    const literal = literals.find((literal_Each) => literal_Each === value)
    return literal === undefined
      ? invalidOf__Issues([`${path} isn't one of ${literals.join(", ")}`])
      : validOf__Value(literal)
  }
}

function checkOf__Array<Item>(
  check: _Check_<Item>
): _Check_<Array<Item>> {
  return ({
    value,
    path
  }) => {
    if (!Array.isArray(value)) return invalidOf__Issues([`${path} isn't a list`])
    const checkeds = value.map((item, index) => check({
      value: item,
      path: `${path}[${index}]`
    }))
    const issues = checkeds.flatMap((checked) => checked.kind === "INVALID" ? checked.issues : [])
    return issues.length > 0
      ? invalidOf__Issues(issues)
      : validOf__Value(checkeds.flatMap((checked) => checked.kind === "VALID" ? [checked.value] : []))
  }
}

function checkOf__NonEmpty<Item>(
  check: _Check_<Item>
): _Check_<[Item, ...Array<Item>]> {
  const check_Array = checkOf__Array(check)
  return (api_Check) => {
    const checked = check_Array(api_Check)
    if (checked.kind === "INVALID") return checked
    const [
      item_First,
      ...items_Rest
    ] = checked.value
    return item_First === undefined
      ? invalidOf__Issues([`${api_Check.path} is empty, and can't be`])
      : validOf__Value<[Item, ...Array<Item>]>([
        item_First,
        ...items_Rest
      ])
  }
}

function checkOf__Dictionary<Value>(
  check: _Check_<Value>
): _Check_<{ [name: string]: Value }> {
  return ({
    value,
    path
  }) => {
    if (typeof value !== "object" || value === null || Array.isArray(value)) return invalidOf__Issues([`${path} isn't a record`])
    const checkeds = Object.entries(value).map(([
      name,
      value_Each
    ]): [string, _Checked_<Value>] => [
      name,
      check({
        value: value_Each,
        path: `${path}.${name}`
      })
    ])
    const issues = checkeds.flatMap(([
      ,
      checked
    ]) => checked.kind === "INVALID" ? checked.issues : [])
    return issues.length > 0
      ? invalidOf__Issues(issues)
      : validOf__Value(Object.fromEntries(checkeds.flatMap(([
        name,
        checked
      ]) => checked.kind === "VALID" ? [[name, checked.value]] : [])))
  }
}

interface _Api___checkOf__Also_<Value> {
  check: _Check_<Value>
  issuesOf: (api_Issues: _Api___issuesOf__Also_<Value>) => Array<string>
}

interface _Api___issuesOf__Also_<Value> {
  value: Value
  path: string
}

// a check, then what its type can't say of a value it found, each issue at
// the place it's about, under the path given
function checkOf__Also<Value>({
  check,
  issuesOf
}: _Api___checkOf__Also_<Value>): _Check_<Value> {
  return (api_Check) => {
    const checked = check(api_Check)
    if (checked.kind === "INVALID") return checked
    const issues = issuesOf({
      value: checked.value,
      path: api_Check.path
    })
    return issues.length > 0
      ? invalidOf__Issues(issues)
      : checked
  }
}

interface _Api___issuesOf__Twice_ {
  keys: Array<string>
  path: string
  field: string
}

function issuesOf__Twice({
  keys,
  path,
  field
}: _Api___issuesOf__Twice_): Array<string> {
  return keys.flatMap((key, index) => keys.indexOf(key) === index
    ? []
    : [`${path}[${index}].${field} is ${key}, as another's is`])
}

const CHECK_STRING: _Check_<string> = ({
  value,
  path
}) => typeof value === "string"
  ? validOf__Value(value)
  : invalidOf__Issues([`${path} isn't text`])

const CHECK_NUMBER: _Check_<number> = ({
  value,
  path
}) => typeof value === "number" && Number.isFinite(value)
  ? validOf__Value(value)
  : invalidOf__Issues([`${path} isn't a number`])

const CHECK_INDEX: _Check_<number> = ({
  value,
  path
}) => typeof value === "number" && Number.isInteger(value) && value >= 0
  ? validOf__Value(value)
  : invalidOf__Issues([`${path} isn't a whole number, none or more`])

const CHECK_BOOLEAN: _Check_<boolean> = ({
  value,
  path
}) => typeof value === "boolean"
  ? validOf__Value(value)
  : invalidOf__Issues([`${path} isn't true or false`])
