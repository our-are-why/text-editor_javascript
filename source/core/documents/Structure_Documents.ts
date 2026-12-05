export {
  type _Module_Structure_,
  type _Node_Structure_,
  type _Problem_Structure_,
  type _Api___readOf__Structure_,
  type _Reading_Structure_,
  type _Units_Structure_,
  type _Slot_Structure_,
  type _Kind_Slot_,
  type _Unit_Structure_,
  type _Kind_Unit_,
  type _Part_Unit_,
  type _Side_Part_,
  type _Role_Part_,
  readOf__Structure
}

// a kind of file's structure, given by its module: its tree; what a unit
// is, what a reviewer decides at; what's named, paired by its name; what's
// transparent, a node that only shapes the syntax, meaning nothing of its
// own, a block given to an if's body, parentheses, so what's put in one
// round what's kept is no wrap; and what doesn't parse
interface _Module_Structure_ {
  treeOf: (text: string) => _Node_Structure_
  isUnit: (type: string) => boolean
  isNamed: (type: string) => boolean
  isTransparent: (type: string) => boolean
  problemsOf: (text: string) => Array<_Problem_Structure_>
}

interface _Node_Structure_ {
  type: string
  from: number
  to: number
  children: Array<_Node_Structure_>
}

interface _Problem_Structure_ {
  from: number
  to: number
  label: string
}

interface _Api___readOf__Structure_ {
  module_Structure: _Module_Structure_
  text_Before: string
  text_After: string
}

interface _Units_Structure_ {
  units: Array<_Unit_Structure_>
}

// a change read: its units, what a reviewer decides at, each with its
// parts, as the agent's told them; and its slots, what's drawn, each run of
// what changed by the gap it fills between two children of its deepest
// stable ancestor, replaced, inserted or removed
interface _Reading_Structure_ extends _Units_Structure_ {
  slots: Array<_Slot_Structure_>
}

interface _Slot_Structure_ {
  side: _Side_Part_
  from: number
  to: number
  key: string
  kind: _Kind_Slot_
}

type _Kind_Slot_ = "REPLACED" | "INSERTED" | "REMOVED"

interface _Unit_Structure_ {
  kind: _Kind_Unit_
  type: string
  isMoved: boolean
  parts: Array<_Part_Unit_>
}

type _Kind_Unit_ = "NEW" | "REMOVED" | "EDITED" | "REWRITTEN" | "MOVED"

interface _Part_Unit_ {
  side: _Side_Part_
  role: _Role_Part_
  from: number
  to: number
}

type _Side_Part_ = "BEFORE" | "AFTER"

type _Role_Part_ = "TAKEN_OUT" | "PUT_IN" | "MOVED_OUT" | "MOVED_IN"

function readOf__Structure({
  module_Structure,
  text_Before,
  text_After
}: _Api___readOf__Structure_): _Reading_Structure_ {
  const keys = new Map<string, number>()
  const tree_Before = flatOf__Tree({
    node_Root: module_Structure.treeOf(text_Before),
    text: text_Before,
    module_Structure,
    keys
  })
  const tree_After = flatOf__Tree({
    node_Root: module_Structure.treeOf(text_After),
    text: text_After,
    module_Structure,
    keys
  })
  const matching = matchingOf__Trees({
    tree_Before,
    tree_After
  })
  const roles_First = rolesOf__Leaves({
    tree_Before,
    tree_After,
    matching
  })
  const roles = unmatchedOf__Moves_Short({
    tree_Before,
    tree_After,
    matching,
    roles: roles_First
  })
    ? rolesOf__Leaves({
      tree_Before,
      tree_After,
      matching
    })
    : roles_First
  const units = joinedOf__Separators({
    reading: unitsOf__Roles({
      tree_Before,
      tree_After,
      matching,
      roles
    }),
    text_Before,
    text_After
  })
  return {
    ...units,
    slots: slotsOf__Moves({
      slots: slotsOf__Roles({
        tree_Before,
        tree_After,
        text_Before,
        text_After,
        matching,
        roles
      }),
      units: units.units
    })
  }
}

interface _Api___joinedOf__Separators_ {
  reading: _Units_Structure_
  text_Before: string
  text_After: string
}

// a separator read with what it separates: a unit edited only by marks put
// in or taken out, nothing of a word in them, each beside a part of a unit
// new or removed on its side, with only spacing between, those marks that
// unit's, as a comma put in with the pair it's put in for is read with it,
// where it had been a ring of its own round the comma
function joinedOf__Separators({
  reading,
  text_Before,
  text_After
}: _Api___joinedOf__Separators_): _Units_Structure_ {
  const codePoints_Before = Array.from(text_Before)
  const codePoints_After = Array.from(text_After)
  const textOf = (
    side: _Side_Part_,
    from: number,
    to: number
  ) => (side === "BEFORE" ? codePoints_Before : codePoints_After).slice(from, to).join("")
  const units = reading.units.map((unit) => ({
    ...unit,
    parts: unit.parts.map((part) => ({
      ...part
    }))
  }))
  for (const unit of units) {
    const isSeparators = unit.kind === "EDITED" && !unit.isMoved && unit.parts.every((part) => (part.role === "TAKEN_OUT" || part.role === "PUT_IN") && REGEXP_SEPARATOR.test(textOf(part.side, part.from, part.to)))
    if (!isSeparators) continue
    unit.parts = unit.parts.filter((part) => {
      const kind_Beside = part.role === "PUT_IN" ? "NEW" : "REMOVED"
      const part_Beside = units
        .filter((unit_Other) => unit_Other !== unit && unit_Other.kind === kind_Beside)
        .flatMap((unit_Other) => unit_Other.parts)
        .find((part_Other) => part_Other.side === part.side && (part_Other.from >= part.to
          ? REGEXP_SPACING.test(textOf(part.side, part.to, part_Other.from))
          : part_Other.to <= part.from && REGEXP_SPACING.test(textOf(part.side, part_Other.to, part.from))))
      if (part_Beside === undefined) return true
      part_Beside.from = Math.min(
        part_Beside.from,
        part.from
      )
      part_Beside.to = Math.max(
        part_Beside.to,
        part.to
      )
      return false
    })
  }
  return {
    units: units.filter((unit) => unit.parts.length > 0)
  }
}

const REGEXP_SEPARATOR = /^[^\p{L}\p{N}_\s]+$/u

const REGEXP_SPACING = /^\s*$/

interface _Tree_Flat_ {
  nodes: Array<_Node_Flat_>
  leaves: Array<number>
}

interface _Node_Flat_ {
  type: string
  from: number
  to: number
  parent: number
  children: Array<number>
  height: number
  size: number
  key: number
  first_Leaf: number
  end_Leaf: number
  text: string
  isUnit: boolean
  isNamed: boolean
  isTransparent: boolean
}

interface _Api___flatOf__Tree_ {
  node_Root: _Node_Structure_
  text: string
  module_Structure: _Module_Structure_
  keys: Map<string, number>
}

function flatOf__Tree({
  node_Root,
  text,
  module_Structure,
  keys
}: _Api___flatOf__Tree_): _Tree_Flat_ {
  const codePoints = [...text]
  const nodes: Array<_Node_Flat_> = []
  const leaves: Array<number> = []
  const visit = (
    node: _Node_Structure_,
    parent: number
  ): number => {
    const id = nodes.length
    const isLeaf = node.children.length === 0
    nodes.push({
      type: node.type,
      from: node.from,
      to: node.to,
      parent,
      children: [],
      height: 1,
      size: 1,
      key: 0,
      first_Leaf: leaves.length,
      end_Leaf: leaves.length,
      text: isLeaf ? codePoints.slice(node.from, node.to).join("") : "",
      isUnit: module_Structure.isUnit(node.type),
      isNamed: module_Structure.isNamed(node.type),
      isTransparent: module_Structure.isTransparent(node.type)
    })
    if (isLeaf) {
      if (node.to > node.from) leaves.push(id)
    }
    const children = node.children.map((child) => visit(child, id))
    const entry = nodes[id]!
    entry.children = children
    entry.height = 1 + Math.max(0, ...children.map((child) => nodes[child]!.height))
    entry.size = 1 + children.reduce((sum, child) => sum + nodes[child]!.size, 0)
    entry.end_Leaf = leaves.length
    entry.key = keyOf__Node({
      keys,
      name: isLeaf
        ? `L${node.type}\u0000${entry.text}`
        : `N${node.type}\u0000${children.map((child) => nodes[child]!.key).join(",")}`
    })
    return id
  }
  visit(node_Root, -1)
  return {
    nodes,
    leaves
  }
}

interface _Api___keyOf__Node_ {
  keys: Map<string, number>
  name: string
}

function keyOf__Node({
  keys,
  name
}: _Api___keyOf__Node_): number {
  const key = keys.get(name)
  if (key !== undefined) return key
  keys.set(name, keys.size)
  return keys.size - 1
}

// what's matched, each side's node to the other's, -1 for none; and the
// words, names and strings' text, found once either side, weighed up
// as what two constructs share, as one says which is which, a callback's
// label, as a name does
interface _Matching_Trees_ {
  before: Int32Array
  after: Int32Array
  texts_Unique: Set<string>
}

interface _Api___matchingOf__Trees_ {
  tree_Before: _Tree_Flat_
  tree_After: _Tree_Flat_
}

const HEIGHT_LEAST__TOP = 2

const DICE_LEAST__BOTTOM = 0.5

const SHARE_LEAST__RECOVERY = 0.3

const COUNT_LEAST__MOVE = 12

function matchingOf__Trees({
  tree_Before,
  tree_After
}: _Api___matchingOf__Trees_): _Matching_Trees_ {
  const counts_Text = new Map<string, [number, number]>()
  for (const [tree, side] of [
    [tree_Before, 0],
    [tree_After, 1]
  ] as const) {
    for (const leaf of tree.leaves) {
      const node = tree.nodes[leaf]!
      if (!isWord__Node(node)) continue
      const counts = counts_Text.get(node.text) ?? [0, 0]
      counts[side] += 1
      counts_Text.set(
        node.text,
        counts
      )
    }
  }
  const matching: _Matching_Trees_ = {
    before: new Int32Array(tree_Before.nodes.length).fill(-1),
    after: new Int32Array(tree_After.nodes.length).fill(-1),
    texts_Unique: new Set([...counts_Text].flatMap(([
      text,
      counts
    ]) => counts[0] === 1 && counts[1] === 1 ? [text] : []))
  }
  matchedTopDown__Trees({
    tree_Before,
    tree_After,
    matching
  })
  matchedByName__Trees({
    tree_Before,
    tree_After,
    matching
  })
  matchedByWords__Units({
    tree_Before,
    tree_After,
    matching
  })
  // what's inside every pair matched so far recovered under it, parents
  // first, once every anchor's paired, the names' and the words', so none's
  // children are paired in a slot an anchor of the other's would have
  // filled, a statement taken into a new function and edited paired with
  // the call put in its place, where its own words pair it with itself
  for (let id_Before = 1; id_Before < tree_Before.nodes.length; id_Before += 1) {
    const id_After = matching.before[id_Before]!
    if (id_After === -1 || tree_Before.nodes[id_Before]!.children.length === 0) continue
    recovered__Children({
      tree_Before,
      tree_After,
      matching,
      id_Before,
      id_After
    })
  }
  matchedBottomUp__Trees({
    tree_Before,
    tree_After,
    matching
  })
  keptInPlace__Containers({
    tree_Before,
    tree_After,
    matching
  })
  keptAtOrigin__Moves({
    tree_Before,
    tree_After,
    matching
  })
  unmatchedOf__Strays({
    tree_Before,
    tree_After,
    matching
  })
  return matching
}

// a leaf that's a word, a name, a string's text, a number, not a mark,
// whose type's its text; a mark's never a word, though a word has its text,
// as a template's `:` between two substitutions has a pair's, so a word's
// known by both. Where a template's colon, a word found once either side,
// had made every pair's colon vote for the last pair after, an untouched
// pair read as taken out and put in again
function isWord__Node(node: _Node_Flat_): boolean {
  return node.type !== node.text
}

interface _Api___matchedByName__Trees_ {
  tree_Before: _Tree_Flat_
  tree_After: _Tree_Flat_
  matching: _Matching_Trees_
}

// a declaration paired with the one of its name: of a type the module says
// is named, a function's, a class's, a pair's, its name its first word
// that's a name, not a keyword or a mark; one of a type and name either
// side, unmatched, paired alone, what's inside it recovered under it once
// every anchor's paired, before the bottom-up pass looks for its body
// anywhere, so a function's body is its own. Where
// a function most of whose body was taken out into a new one had been
// paired with the new one, as it held most of the same, and itself read as
// new
function matchedByName__Trees({
  tree_Before,
  tree_After,
  matching
}: _Api___matchedByName__Trees_): void {
  const idsOf = (
    tree: _Tree_Flat_,
    matched: Int32Array
  ): Map<string, Array<number>> => {
    const ids = new Map<string, Array<number>>()
    tree.nodes.forEach((node, id) => {
      if (!node.isNamed || matched[id] !== -1) return
      const name = nameOf__Node({
        tree,
        node
      })
      if (name === "") return
      const key = `${node.type}\u0000${name}`
      const ids_Key = ids.get(key) ?? []
      ids_Key.push(id)
      ids.set(
        key,
        ids_Key
      )
    })
    return ids
  }
  const ids_After = idsOf(
    tree_After,
    matching.after
  )
  for (const [key, ids_Before] of idsOf(
    tree_Before,
    matching.before
  )) {
    const ids_After_Key = ids_After.get(key)
    if (ids_Before.length !== 1 || ids_After_Key?.length !== 1) continue
    matching.before[ids_Before[0]!] = ids_After_Key[0]!
    matching.after[ids_After_Key[0]!] = ids_Before[0]!
  }
}

interface _Api___matchedByWords__Units_ {
  tree_Before: _Tree_Flat_
  tree_After: _Tree_Flat_
  matching: _Matching_Trees_
}

// a unit paired with the one its own words say it is: its own words, those
// not inside a unit within it, a callback's label, not what its body holds;
// each found once either side a vote, its length, for the units holding it
// either side; two unmatched units of a type, each the other's most voted
// for, paired, what's inside them recovered under them with the rest. Where two
// callbacks, a statement moved from one into the other, had been paired
// crosswise, each body following what it held, each label read as edited
// into the other's
function matchedByWords__Units({
  tree_Before,
  tree_After,
  matching
}: _Api___matchedByWords__Units_): void {
  const unitOf = (
    tree: _Tree_Flat_,
    leaf: number
  ) => {
    let id = tree.nodes[leaf]!.parent
    while (id > 0 && !tree.nodes[id]!.isUnit) id = tree.nodes[id]!.parent
    return id
  }
  const leaves_After = new Map<string, number>()
  for (const leaf of tree_After.leaves) {
    const node = tree_After.nodes[leaf]!
    const text = node.text
    if (isWord__Node(node) && matching.texts_Unique.has(text)) {
      leaves_After.set(
        text,
        leaf
      )
    }
  }
  const votes = new Map<number, Map<number, number>>()
  for (const leaf of tree_Before.leaves) {
    const node = tree_Before.nodes[leaf]!
    const text = node.text
    const leaf_After = leaves_After.get(text)
    if (!isWord__Node(node) || leaf_After === undefined) continue
    const unit_Before = unitOf(
      tree_Before,
      leaf
    )
    const unit_After = unitOf(
      tree_After,
      leaf_After
    )
    if (unit_Before <= 0 || unit_After <= 0 || matching.before[unit_Before] !== -1 || matching.after[unit_After] !== -1 || tree_Before.nodes[unit_Before]!.type !== tree_After.nodes[unit_After]!.type) continue
    const votes_Unit = votes.get(unit_Before) ?? new Map<number, number>()
    votes_Unit.set(
      unit_After,
      (votes_Unit.get(unit_After) ?? 0) + [...text].length
    )
    votes.set(
      unit_Before,
      votes_Unit
    )
  }
  const bestsOf__After = new Map<number, {
    unit: number
    count: number
  }>()
  for (const [unit_Before, votes_Unit] of votes) {
    for (const [unit_After, count] of votes_Unit) {
      const best = bestsOf__After.get(unit_After)
      if (best === undefined || count > best.count) {
        bestsOf__After.set(
          unit_After,
          {
            unit: unit_Before,
            count
          }
        )
      }
    }
  }
  for (const [unit_Before, votes_Unit] of votes) {
    let unit_Best = -1
    let count_Best = 0
    for (const [unit_After, count] of votes_Unit) {
      if (count > count_Best) {
        unit_Best = unit_After
        count_Best = count
      }
    }
    if (unit_Best === -1 || bestsOf__After.get(unit_Best)?.unit !== unit_Before || matching.before[unit_Before] !== -1 || matching.after[unit_Best] !== -1) continue
    matching.before[unit_Before] = unit_Best
    matching.after[unit_Best] = unit_Before
  }
}

interface _Api___nameOf__Node_ {
  tree: _Tree_Flat_
  node: _Node_Flat_
}

// a node's name: the first of its first few words that's a name, its type
// not its own text, as a keyword's and a mark's are, and not a comment's
function nameOf__Node({
  tree,
  node
}: _Api___nameOf__Node_): string {
  for (let index = node.first_Leaf; index < Math.min(node.end_Leaf, node.first_Leaf + COUNT_MOST__NAME); index += 1) {
    const leaf = tree.nodes[tree.leaves[index]!]!
    if (leaf.type !== leaf.text && tree.nodes[leaf.parent]?.type !== "comment") return leaf.text
  }
  return ""
}

const COUNT_MOST__NAME = 6

interface _Api___keptInPlace__Containers_ {
  tree_Before: _Tree_Flat_
  tree_After: _Tree_Flat_
  matching: _Matching_Trees_
}

// a holder of units kept where it is, not where most of what it held
// went: a body, the one of its type either side, matched somewhere its
// parent's counterpart doesn't hold, its owner's however much went,
// matched to that counterpart's instead, its own brackets, matched into
// where it had been taken, let go to be matched again in its own place;
// what it was taken for then new, holding what moved into it. Parents
// first, so a function's body follows the function. Where a statement
// wrapped in an if had left its function's body matched to the if's, the
// same but for its spacing, the function's own braces read as put in; and
// a callback most of whose body went into a new function had been read as
// moved there whole, its own new braces round what stayed; and a function
// whose one statement was taken out into a new one, its old body the new
// one's, the same but for its spacing, its own read as new. Only a holder:
// any container had been taken back to whichever of its parent's
// counterpart's children of its type held most of what it had, by weight,
// which read 36 of 37 real changes it touched the dearer, a condition put
// after an if's read as the if rewritten, an expression wrapped in a call
// as its words taken out and put back
function keptInPlace__Containers({
  tree_Before,
  tree_After,
  matching
}: _Api___keptInPlace__Containers_): void {
  // again till none's kept in place, as one kept in place can free the
  // place of one passed over before it; each kept so once, being in place
  let isKept = true
  while (isKept) {
    isKept = false
    for (let id_Before = 1; id_Before < tree_Before.nodes.length; id_Before += 1) {
      if (keptInPlace__Container({
        tree_Before,
        tree_After,
        matching,
        id_Before
      })) isKept = true
    }
  }
}

interface _Api___keptInPlace__Container_ {
  tree_Before: _Tree_Flat_
  tree_After: _Tree_Flat_
  matching: _Matching_Trees_
  id_Before: number
}

// one container kept in place, if it should be, as keptInPlace__Containers
// says; whether it was
function keptInPlace__Container({
  tree_Before,
  tree_After,
  matching,
  id_Before
}: _Api___keptInPlace__Container_): boolean {
  const node_Before = tree_Before.nodes[id_Before]!
  const id_After = matching.before[id_Before]!
  if (id_After === -1 || node_Before.children.length === 0) return false
  const parent_After = matching.before[node_Before.parent]!
  if (parent_After === -1 || tree_After.nodes[id_After]!.parent === parent_After) return false
  // a holder of units, a function's body, that isn't one itself, the one
  // of its type either side, is its owner's, wherever what it held went;
  // its place taken by one out of place itself, as two functions' bodies
  // swapped, that one let go, to be put in its own place in its turn
  // a holder: not a unit, holding units, or through a part of it that does,
  // an arrow function through its body, never a call through its arguments
  const isHolder = !node_Before.isUnit && node_Before.children.some((child) => tree_Before.nodes[child]!.isUnit || tree_Before.nodes[child]!.children.some((grandchild) => tree_Before.nodes[grandchild]!.isUnit))
  const places = tree_After.nodes[parent_After]!.children.filter((child) => tree_After.nodes[child]!.type === node_Before.type && tree_After.nodes[child]!.children.length > 0)
  const isOnly = tree_Before.nodes[node_Before.parent]!.children.filter((child) => tree_Before.nodes[child]!.type === node_Before.type).length === 1 && places.length === 1
  const id_Place = places[0]
  if (!isHolder || !isOnly || id_Place === undefined) return false
  const holder = matching.after[id_Place]!
  if (holder !== -1 && matching.before[tree_Before.nodes[holder]!.parent] === parent_After) return false
  let holder_Released = -1
  if (holder !== -1) {
    released__Pair({
      tree_Before,
      tree_After,
      matching,
      id_Before: holder
    })
    holder_Released = holder
  }
  released__Pair({
    tree_Before,
    tree_After,
    matching,
    id_Before
  })
  matching.before[id_Before] = id_Place
  matching.after[id_Place] = id_Before
  recovered__Children({
    tree_Before,
    tree_After,
    matching,
    id_Before,
    id_After: id_Place
  })
  // the one let go put in its own place, freed now, under its parent's
  // pair; and the place this one held, freed too, given its own, under its
  // parent's pair, as a function whose statement moved into another's
  // body, that body this one's, had been left with none
  const parent_Released = holder_Released === -1 ? -1 : tree_Before.nodes[holder_Released]!.parent
  for (const [parent_Before, parent_After_Freed] of [
    [
      parent_Released,
      parent_Released === -1 ? -1 : matching.before[parent_Released]!
    ],
    [
      matching.after[tree_After.nodes[id_After]!.parent]!,
      tree_After.nodes[id_After]!.parent
    ]
  ] as const) {
    if (parent_Before === -1 || parent_After_Freed === -1 || matching.before[parent_Before] !== parent_After_Freed) continue
    recovered__Children({
      tree_Before,
      tree_After,
      matching,
      id_Before: parent_Before,
      id_After: parent_After_Freed
    })
  }
  return true
}

interface _Api___released__Pair_ {
  tree_Before: _Tree_Flat_
  tree_After: _Tree_Flat_
  matching: _Matching_Trees_
  id_Before: number
}

// a container's pair let go, and its own parts with it, its brackets and
// the parts of it that aren't units, its parameters, its body, each with
// its own, those matched to its counterpart's own, so they're matched again
// where it's put; the units it held stay matched where they are, where its
// parameters had stayed with what it was taken for, read as moved
function released__Pair({
  tree_Before,
  tree_After,
  matching,
  id_Before
}: _Api___released__Pair_): void {
  const id_After = matching.before[id_Before]!
  if (id_After === -1) return
  for (const child of tree_Before.nodes[id_Before]!.children) {
    const child_After = matching.before[child]!
    if (tree_Before.nodes[child]!.isUnit || child_After === -1 || tree_After.nodes[child_After]!.parent !== id_After) continue
    released__Pair({
      tree_Before,
      tree_After,
      matching,
      id_Before: child
    })
  }
  matching.before[id_Before] = -1
  matching.after[id_After] = -1
}

interface _Api___matchedTopDown__Trees_ {
  tree_Before: _Tree_Flat_
  tree_After: _Tree_Flat_
  matching: _Matching_Trees_
}

function matchedTopDown__Trees({
  tree_Before,
  tree_After,
  matching
}: _Api___matchedTopDown__Trees_): void {
  const height_Most = Math.min(tree_Before.nodes[0]?.height ?? 0, tree_After.nodes[0]?.height ?? 0)
  for (let height = height_Most; height >= HEIGHT_LEAST__TOP; height -= 1) {
    const groups_Before = groupsOf__Height({
      tree: tree_Before,
      matched: matching.before,
      height
    })
    const groups_After = groupsOf__Height({
      tree: tree_After,
      matched: matching.after,
      height
    })
    // a subtree with copies either side is left to recovery, which pairs
    // copies in order under parents matched by what's unique in them, as
    // it can tell order there; where every pair of copies had been scored
    // by its parents and how near it was, nearest first, so copies shifted
    // unevenly crossed, the second taking the first's, and read as moved
    for (const [key, ids_Before] of groups_Before) {
      const ids_After = groups_After.get(key)
      if (ids_After === undefined || ids_Before.length !== 1 || ids_After.length !== 1) continue
      matchedSubtree__Trees({
        tree_Before,
        tree_After,
        matching,
        id_Before: ids_Before[0]!,
        id_After: ids_After[0]!
      })
    }
  }
}

interface _Api___groupsOf__Height_ {
  tree: _Tree_Flat_
  matched: Int32Array
  height: number
}

function groupsOf__Height({
  tree,
  matched,
  height
}: _Api___groupsOf__Height_): Map<number, Array<number>> {
  const groups = new Map<number, Array<number>>()
  tree.nodes.forEach((node, id) => {
    if (node.height !== height || matched[id] !== -1) return
    const group = groups.get(node.key)
    if (group === undefined) groups.set(node.key, [id])
    else group.push(id)
  })
  return groups
}

interface _Api___matchedSubtree__Trees_ {
  tree_Before: _Tree_Flat_
  tree_After: _Tree_Flat_
  matching: _Matching_Trees_
  id_Before: number
  id_After: number
}

function matchedSubtree__Trees({
  tree_Before,
  tree_After,
  matching,
  id_Before,
  id_After
}: _Api___matchedSubtree__Trees_): void {
  const size = tree_Before.nodes[id_Before]!.size
  for (let offset = 0; offset < size; offset += 1) {
    matching.before[id_Before + offset] = id_After + offset
    matching.after[id_After + offset] = id_Before + offset
  }
  if (tree_After.nodes[id_After]!.size !== size) throw new Error("matched subtrees of different sizes")
}

interface _Api___diceOf__Nodes_ {
  tree_Before: _Tree_Flat_
  tree_After: _Tree_Flat_
  matching: _Matching_Trees_
  id_Before: number
  id_After: number
}

function diceOf__Nodes({
  tree_Before,
  tree_After,
  matching,
  id_Before,
  id_After
}: _Api___diceOf__Nodes_): number {
  if (id_Before < 0 || id_After < 0) return 0
  const end_Before = id_Before + tree_Before.nodes[id_Before]!.size
  const end_After = id_After + tree_After.nodes[id_After]!.size
  let count_Common = 0
  let count_Away = 0
  for (let id = id_Before + 1; id < end_Before; id += 1) {
    const id_Matched = matching.before[id]!
    if (id_Matched === -1) continue
    if (id_Matched > id_After && id_Matched < end_After) count_Common += 1
    else count_Away += 1
  }
  let count_In = 0
  for (let id = id_After + 1; id < end_After; id += 1) {
    const id_Matched = matching.after[id]!
    if (id_Matched !== -1 && !(id_Matched > id_Before && id_Matched < end_Before)) count_In += 1
  }
  const count_Total = (end_Before - id_Before - 1 - count_Away) + (end_After - id_After - 1 - count_In)
  return count_Total === 0 ? 0 : 2 * count_Common / count_Total
}

interface _Api___matchedBottomUp__Trees_ {
  tree_Before: _Tree_Flat_
  tree_After: _Tree_Flat_
  matching: _Matching_Trees_
}

function matchedBottomUp__Trees({
  tree_Before,
  tree_After,
  matching
}: _Api___matchedBottomUp__Trees_): void {
  for (let id_Before = tree_Before.nodes.length - 1; id_Before >= 0; id_Before -= 1) {
    const node_Before = tree_Before.nodes[id_Before]!
    if (matching.before[id_Before] !== -1 || node_Before.children.length === 0) continue
    if (id_Before === 0) {
      if (matching.after[0] === -1) {
        matching.before[0] = 0
        matching.after[0] = 0
      }
      continue
    }
    const candidates = new Set<number>()
    for (let id = id_Before + 1; id < id_Before + node_Before.size; id += 1) {
      let id_After = matching.before[id]!
      if (id_After === -1) continue
      id_After = tree_After.nodes[id_After]!.parent
      while (id_After >= 0) {
        if (matching.after[id_After] === -1 && tree_After.nodes[id_After]!.type === node_Before.type) candidates.add(id_After)
        id_After = tree_After.nodes[id_After]!.parent
      }
    }
    let id_Best = -1
    let dice_Best = DICE_LEAST__BOTTOM
    for (const id_After of candidates) {
      const dice = diceOf__Nodes({
        tree_Before,
        tree_After,
        matching,
        id_Before,
        id_After
      })
      if (dice >= dice_Best) {
        id_Best = id_After
        dice_Best = dice
      }
    }
    if (id_Best === -1) continue
    matching.before[id_Before] = id_Best
    matching.after[id_Best] = id_Before
  }
  for (let id_Before = 0; id_Before < tree_Before.nodes.length; id_Before += 1) {
    const id_After = matching.before[id_Before]!
    if (id_After === -1 || tree_Before.nodes[id_Before]!.children.length === 0) continue
    recovered__Children({
      tree_Before,
      tree_After,
      matching,
      id_Before,
      id_After
    })
  }
}

interface _Api___recovered__Children_ {
  tree_Before: _Tree_Flat_
  tree_After: _Tree_Flat_
  matching: _Matching_Trees_
  id_Before: number
  id_After: number
}

function recovered__Children({
  tree_Before,
  tree_After,
  matching,
  id_Before,
  id_After
}: _Api___recovered__Children_): void {
  const children_Before = tree_Before.nodes[id_Before]!.children.filter((id) => matching.before[id] === -1)
  const children_After = tree_After.nodes[id_After]!.children.filter((id) => matching.after[id] === -1)
  if (children_Before.length === 0 || children_After.length === 0) return
  const siblings_Before = tree_Before.nodes[id_Before]!.children
  const siblings_After = tree_After.nodes[id_After]!.children
  for (const pair of pairsOf__Keys({
    keys_Before: siblings_Before.map((id) => matching.before[id] === -1 ? tree_Before.nodes[id]!.key : KEY_MATCHED),
    keys_After: siblings_After.map((id) => matching.after[id] === -1 ? tree_After.nodes[id]!.key : KEY_MATCHED),
    pairs_Matched: siblings_Before.flatMap((id, index_Before) => {
      const index_After = matching.before[id] === -1 ? -1 : siblings_After.indexOf(matching.before[id]!)
      return index_After === -1
        ? []
        : [
          {
            index_Before,
            index_After
          }
        ]
    })
  })) {
    matchedSubtree__Trees({
      tree_Before,
      tree_After,
      matching,
      id_Before: siblings_Before[pair.index_Before]!,
      id_After: siblings_After[pair.index_After]!
    })
  }
  const pairs = children_Before
    .filter((id) => matching.before[id] === -1)
    .flatMap((child_Before) => children_After
      .filter((id) => matching.after[id] === -1 && tree_After.nodes[id]!.type === tree_Before.nodes[child_Before]!.type)
      .map((child_After) => ({
        child_Before,
        child_After,
        share: shareOf__Leaves({
          tree_Before,
          tree_After,
          matching,
          id_Before: child_Before,
          id_After: child_After
        })
      })))
    .filter((pair) => pair.share >= SHARE_LEAST__RECOVERY)
    .toSorted((
      pair,
      pair_Other
    ) => pair_Other.share - pair.share)
  for (const pair of pairs) {
    if (matching.before[pair.child_Before] !== -1 || matching.after[pair.child_After] !== -1) continue
    matching.before[pair.child_Before] = pair.child_After
    matching.after[pair.child_After] = pair.child_Before
    recovered__Children({
      tree_Before,
      tree_After,
      matching,
      id_Before: pair.child_Before,
      id_After: pair.child_After
    })
  }
  for (const pair of pairsOf__Slots({
    tree_Before,
    tree_After,
    matching,
    id_Before,
    id_After
  })) {
    matching.before[pair.child_Before] = pair.child_After
    matching.after[pair.child_After] = pair.child_Before
    recovered__Children({
      tree_Before,
      tree_After,
      matching,
      id_Before: pair.child_Before,
      id_After: pair.child_After
    })
  }
  // a part of its parent, not a unit, the one of its type either side, a
  // function's parameters, its body, is the same part whatever it holds,
  // where a function's renamed parameters and its body, its one statement
  // replaced, had been left unmatched, their brackets taken out and put in
  for (const child_Before of siblings_Before) {
    const node_Child = tree_Before.nodes[child_Before]!
    if (matching.before[child_Before] !== -1 || node_Child.isUnit || node_Child.children.length === 0) continue
    if (siblings_Before.filter((id) => tree_Before.nodes[id]!.type === node_Child.type).length !== 1) continue
    const children_Type = siblings_After.filter((id) => tree_After.nodes[id]!.type === node_Child.type)
    const child_After = children_Type[0]
    if (children_Type.length !== 1 || child_After === undefined || tree_After.nodes[child_After]!.children.length === 0) continue
    // its place held by one out of place, as two callbacks' parameters were
    // once their functions were taken for each other's, that one let go
    const holder = matching.after[child_After]!
    if (holder !== -1) {
      if (matching.before[tree_Before.nodes[holder]!.parent] === id_After) continue
      released__Pair({
        tree_Before,
        tree_After,
        matching,
        id_Before: holder
      })
    }
    matching.before[child_Before] = child_After
    matching.after[child_After] = child_Before
    recovered__Children({
      tree_Before,
      tree_After,
      matching,
      id_Before: child_Before,
      id_After: child_After
    })
  }
  wrappedOf__Children({
    tree_Before,
    tree_After,
    matching,
    id_Before,
    id_After
  })
}

interface _Api___wrappedOf__Children_ {
  tree_Before: _Tree_Flat_
  tree_After: _Tree_Flat_
  matching: _Matching_Trees_
  id_Before: number
  id_After: number
}

// a child left unpaired under a pair, holding a word, paired with the one
// subtree of its shape inside a new child of the other side's, unpaired:
// what's wrapped where it stood, ready made !ready, return user; taken
// into a try, and the mirror, what's unwrapped; or, its shape not there,
// its leaves paired with the one run of the same texts, in order, unpaired
// or paired with it already, its brackets, inside one such child, the call Date() made new Date(), the parameter
// signal made signal?: AbortSignal, another kind of node holding its words.
// Only where it stood, the new child between the same siblings paired to
// each other as it was, so a call moved past a log and wrapped isn't read
// as wrapped where it was; and a value only as a value, never through a
// statement inside the new child, so resolve passed isn't carried into the
// callback put in its place that calls it, as a value reappearing called
// in a function's body is no value carried. Where its pair, inside a new
// node, had gone unmatched, too small for the top-down pass, and what was
// kept read as taken out and put in again
function wrappedOf__Children({
  tree_Before,
  tree_After,
  matching,
  id_Before,
  id_After
}: _Api___wrappedOf__Children_): void {
  const isWordy = (
    tree: _Tree_Flat_,
    id: number
  ) => {
    const node = tree.nodes[id]!
    return tree.leaves.slice(
      node.first_Leaf,
      node.end_Leaf
    ).some((leaf) => isWord__Node(tree.nodes[leaf]!))
  }
  const isThroughUnit = (
    tree: _Tree_Flat_,
    id_Found: number,
    wrapper: number
  ) => {
    for (let id = tree.nodes[id_Found]!.parent; id > wrapper; id = tree.nodes[id]!.parent) {
      if (tree.nodes[id]!.isUnit) return true
    }
    return false
  }
  const insideOf = (
    tree: _Tree_Flat_,
    matched: Int32Array,
    wrappers: Array<number>,
    key: number,
    isUnit_Child: boolean
  ) => wrappers.flatMap((wrapper) => {
    const found: Array<number> = []
    for (let id = wrapper + 1; id < wrapper + tree.nodes[wrapper]!.size; id += 1) {
      if (matched[id] === -1 && tree.nodes[id]!.key === key && (isUnit_Child || !isThroughUnit(
        tree,
        id,
        wrapper
      ))) found.push(id)
    }
    return found
  })
  // the other side's children between the ones paired to the siblings
  // either side of a child, where it stood
  const placeOf = (
    children: Array<number>,
    children_Other: Array<number>,
    matched: Int32Array,
    child: number
  ) => {
    const index = children.indexOf(child)
    const indexOf_Other = (sibling: number) => children_Other.indexOf(matched[sibling] ?? -1)
    const before = children.slice(
      0,
      index
    ).map(indexOf_Other).filter((each) => each !== -1)
    const after = children.slice(index + 1).map(indexOf_Other).filter((each) => each !== -1)
    const from = before.length === 0 ? 0 : Math.max(...before) + 1
    const to = after.length === 0 ? children_Other.length : Math.min(...after)
    return children_Other.slice(
      from,
      Math.max(
        from,
        to
      )
    )
  }
  const sides = [
    {
      tree: tree_Before,
      tree_Other: tree_After,
      matched: matching.before,
      matched_Other: matching.after,
      children: tree_Before.nodes[id_Before]!.children,
      children_Other: tree_After.nodes[id_After]!.children,
      isBefore: true
    },
    {
      tree: tree_After,
      tree_Other: tree_Before,
      matched: matching.after,
      matched_Other: matching.before,
      children: tree_After.nodes[id_After]!.children,
      children_Other: tree_Before.nodes[id_Before]!.children,
      isBefore: false
    }
  ]
  for (const side of sides) {
    for (const child of side.children) {
      if (side.matched[child] !== -1 || !isWordy(side.tree, child)) continue
      const isUnit_Child = side.tree.nodes[child]!.isUnit
      const wrappers = placeOf(
        side.children,
        side.children_Other,
        side.matched,
        child
      ).filter((id) => side.matched_Other[id] === -1 && side.tree_Other.nodes[id]!.children.length > 0)
      const found = insideOf(
        side.tree_Other,
        side.matched_Other,
        wrappers,
        side.tree.nodes[child]!.key,
        isUnit_Child
      )
      const other = found[0]
      if (found.length === 1 && other !== undefined) {
        matchedSubtree__Trees({
          tree_Before,
          tree_After,
          matching,
          id_Before: side.isBefore ? child : other,
          id_After: side.isBefore ? other : child
        })
        continue
      }
      if (found.length > 1) continue
      const node_Child = side.tree.nodes[child]!
      const leaves = side.tree.leaves.slice(
        node_Child.first_Leaf,
        node_Child.end_Leaf
      )
      if (!leaves.some((leaf) => side.matched[leaf] === -1 && isWord__Node(side.tree.nodes[leaf]!))) continue
      const texts = leaves.map((leaf) => side.tree.nodes[leaf]!.text)
      const runs = wrappers.flatMap((wrapper) => {
        const node_Wrapper = side.tree_Other.nodes[wrapper]!
        const leaves_Wrapper = side.tree_Other.leaves.slice(
          node_Wrapper.first_Leaf,
          node_Wrapper.end_Leaf
        )
        return leaves_Wrapper.flatMap((_, start) => texts.every((text, offset) => {
          const leaf_Other = leaves_Wrapper[start + offset]
          const leaf = leaves[offset]!
          return leaf_Other !== undefined && side.tree_Other.nodes[leaf_Other]!.text === text && (side.matched[leaf] === -1 ? side.matched_Other[leaf_Other] === -1 : side.matched[leaf] === leaf_Other) && (isUnit_Child || !isThroughUnit(
            side.tree_Other,
            leaf_Other,
            wrapper
          ))
        })
          ? [leaves_Wrapper.slice(
            start,
            start + texts.length
          )]
          : [])
      })
      const run = runs[0]
      if (runs.length !== 1 || run === undefined) continue
      leaves.forEach((leaf, offset) => {
        if (side.matched[leaf] !== -1) return
        side.matched[leaf] = run[offset]!
        side.matched_Other[run[offset]!] = leaf
      })
    }
  }
}

interface _Api___pairsOf__Keys_ {
  keys_Before: Array<number>
  keys_After: Array<number>
  pairs_Matched: Array<_Pair_Indices_>
}

interface _Pair_Indices_ {
  index_Before: number
  index_After: number
}

// a matched parent's unmatched children with identical subtrees paired in
// order, never crossing, as a patience diff pairs lines: the siblings
// matched already, and those whose subtree's unique either side, the
// longest run of them in order the anchors; then between each two anchors,
// and past either end, each child the next like it on the other side, in
// order; where each had been paired with the first like it, so a name put
// in at the head of a list paired every comma after it with the one
// before, out of order, and each read as moved. A sibling matched already
// has the key KEY_MATCHED, never paired again
function pairsOf__Keys({
  keys_Before,
  keys_After,
  pairs_Matched
}: _Api___pairsOf__Keys_): Array<_Pair_Indices_> {
  const counts = new Map<number, {
    count_Before: number
    count_After: number
    index_Before: number
    index_After: number
  }>()
  keys_Before.forEach((key, index) => {
    if (key === KEY_MATCHED) return
    const count = counts.get(key) ?? {
      count_Before: 0,
      count_After: 0,
      index_Before: -1,
      index_After: -1
    }
    count.count_Before += 1
    count.index_Before = index
    counts.set(
      key,
      count
    )
  })
  keys_After.forEach((key, index) => {
    const count = counts.get(key)
    if (count === undefined) return
    count.count_After += 1
    count.index_After = index
  })
  const pairs_Unique = [...counts.values()]
    .filter((count) => count.count_Before === 1 && count.count_After === 1)
    .map((count) => ({
      index_Before: count.index_Before,
      index_After: count.index_After
    }))
  const anchors = keptOf__Pairs({
    pairs: [
      ...pairs_Matched.map((pair) => ({
        ...pair,
        weight: 2
      })),
      ...pairs_Unique.map((pair) => ({
        ...pair,
        weight: 1
      }))
    ]
      .toSorted((
        pair,
        pair_Other
      ) => pair.index_Before - pair_Other.index_Before),
    count_After: keys_After.length
  })
  const pairs: Array<_Pair_Indices_> = []
  const ends = [
    {
      index_Before: -1,
      index_After: -1
    },
    ...anchors,
    {
      index_Before: keys_Before.length,
      index_After: keys_After.length
    }
  ]
  ends.slice(1).forEach((end, index) => {
    const start = ends[index]!
    const positions = new Map<number, {
      indices: Array<number>
      cursor: number
    }>()
    for (let index_After = start.index_After + 1; index_After < end.index_After; index_After += 1) {
      const key = keys_After[index_After]!
      if (key === KEY_MATCHED) continue
      const positions_Key = positions.get(key) ?? {
        indices: [],
        cursor: 0
      }
      positions_Key.indices.push(index_After)
      positions.set(
        key,
        positions_Key
      )
    }
    let index_Last = start.index_After
    for (let index_Before = start.index_Before + 1; index_Before < end.index_Before; index_Before += 1) {
      const key = keys_Before[index_Before]!
      if (key === KEY_MATCHED) continue
      const positions_Key = positions.get(key)
      if (positions_Key === undefined) continue
      while (positions_Key.cursor < positions_Key.indices.length && positions_Key.indices[positions_Key.cursor]! <= index_Last) positions_Key.cursor += 1
      const index_After = positions_Key.indices[positions_Key.cursor]
      if (index_After === undefined) continue
      positions_Key.cursor += 1
      pairs.push({
        index_Before,
        index_After
      })
      index_Last = index_After
    }
    if (end.index_Before < keys_Before.length && keys_Before[end.index_Before] !== KEY_MATCHED) {
      pairs.push({
        index_Before: end.index_Before,
        index_After: end.index_After
      })
    }
  })
  return pairs
}

const KEY_MATCHED = -1

const ANCHOR_ELSEWHERE = -3

interface _Api___pairsOf__Slots_ {
  tree_Before: _Tree_Flat_
  tree_After: _Tree_Flat_
  matching: _Matching_Trees_
  id_Before: number
  id_After: number
}

interface _Pair_Children_ {
  child_Before: number
  child_After: number
}

// a child rewritten in its place: between the same two matched siblings,
// or an end, each side holds exactly one unmatched child, of one type, so
// it's what took the other's place, however little of it's kept, read as
// rewritten, one unit, where it had been one taken out and another put in
function pairsOf__Slots({
  tree_Before,
  tree_After,
  matching,
  id_Before,
  id_After
}: _Api___pairsOf__Slots_): Array<_Pair_Children_> {
  const children_Before = tree_Before.nodes[id_Before]!.children
  const children_After = tree_After.nodes[id_After]!.children
  const slotsOf = (
    children: Array<number>,
    anchorOf: (id: number) => number
  ): Map<string, Array<number>> => {
    const slots = new Map<string, Array<number>>()
    let anchor_Previous = -1
    let unmatcheds: Array<number> = []
    for (const id of [
      ...children,
      -1
    ]) {
      const anchor = id === -1 ? -2 : anchorOf(id)
      if (anchor === ANCHOR_ELSEWHERE) continue
      if (id !== -1 && anchor === -1) {
        unmatcheds.push(id)
        continue
      }
      if (unmatcheds.length > 0) {
        slots.set(
          `${anchor_Previous}:${anchor}`,
          unmatcheds
        )
      }
      unmatcheds = []
      anchor_Previous = anchor
    }
    return slots
  }
  // a child matched to one of the other's an anchor; one matched elsewhere,
  // moved away, neither an anchor nor a candidate, passed over, where it had
  // been taken for unmatched, paired again in its old place, the moved
  // chain of a function taken out with the call put in its place, its
  // match left half undone
  const slots_Before = slotsOf(
    children_Before,
    (id) => matching.before[id] === -1
      ? -1
      : tree_After.nodes[matching.before[id]!]!.parent === id_After ? id : ANCHOR_ELSEWHERE
  )
  const slots_After = slotsOf(
    children_After,
    (id) => matching.after[id] === -1
      ? -1
      : tree_Before.nodes[matching.after[id]!]!.parent === id_Before ? matching.after[id]! : ANCHOR_ELSEWHERE
  )
  return [...slots_Before].flatMap(([
    key,
    ids_Before
  ]): Array<_Pair_Children_> => {
    const ids_After = slots_After.get(key)
    const child_Before = ids_Before[0]
    const child_After = ids_After?.[0]
    return ids_Before.length === 1 && ids_After?.length === 1 && child_Before !== undefined && child_After !== undefined && tree_Before.nodes[child_Before]!.type === tree_After.nodes[child_After]!.type && tree_Before.nodes[child_Before]!.children.length > 0
      ? [
        {
          child_Before,
          child_After
        }
      ]
      : []
  })
}

interface _Api___shareOf__Leaves_ {
  tree_Before: _Tree_Flat_
  tree_After: _Tree_Flat_
  matching: _Matching_Trees_
  id_Before: number
  id_After: number
}

function shareOf__Leaves({
  tree_Before,
  tree_After,
  matching,
  id_Before,
  id_After
}: _Api___shareOf__Leaves_): number {
  const node_After = tree_After.nodes[id_After]!
  const node_Before = tree_Before.nodes[id_Before]!
  let weight_Within = 0
  for (let index = node_Before.first_Leaf; index < node_Before.end_Leaf; index += 1) {
    const leaf = tree_Before.leaves[index]!
    const leaf_After = matching.before[leaf]!
    if (leaf_After >= id_After && leaf_After < id_After + node_After.size) weight_Within += [...tree_Before.nodes[leaf]!.text].length + [...tree_After.nodes[leaf_After]!.text].length
  }
  const weights_Before = weightsOf__Leaves({
    tree: tree_Before,
    matched: matching.before,
    id: id_Before,
    texts_Unique: matching.texts_Unique
  })
  const weights_After = weightsOf__Leaves({
    tree: tree_After,
    matched: matching.after,
    id: id_After,
    texts_Unique: matching.texts_Unique
  })
  let weight_Common = 0
  let weight_Total = 0
  for (const [text, weight] of weights_Before) {
    weight_Common += Math.min(weight, weights_After.get(text) ?? 0)
    weight_Total += weight
  }
  for (const weight of weights_After.values()) weight_Total += weight
  if (weight_Total + weight_Within === 0) return node_Before.children.length === 0 ? 0.5 : 0
  return (2 * weight_Common + weight_Within) / (weight_Total + weight_Within)
}

interface _Api___weightsOf__Leaves_ {
  tree: _Tree_Flat_
  matched: Int32Array
  id: number
  texts_Unique: Set<string>
}

// each unmatched word's weight, its length, a word found once either side
// weighed up, WEIGHT_UNIQUE times
function weightsOf__Leaves({
  tree,
  matched,
  id,
  texts_Unique
}: _Api___weightsOf__Leaves_): Map<string, number> {
  const node = tree.nodes[id]!
  const weights = new Map<string, number>()
  for (let index = node.first_Leaf; index < node.end_Leaf; index += 1) {
    const leaf = tree.leaves[index]!
    if (matched[leaf] !== -1) continue
    const node_Leaf = tree.nodes[leaf]!
    const text = node_Leaf.text
    weights.set(text, (weights.get(text) ?? 0) + [...text].length * (isWord__Node(node_Leaf) && texts_Unique.has(text) ? WEIGHT_UNIQUE : 1))
  }
  return weights
}

const WEIGHT_UNIQUE = 10

interface _Api___keptAtOrigin__Moves_ {
  tree_Before: _Tree_Flat_
  tree_After: _Tree_Flat_
  matching: _Matching_Trees_
}

// a move is something that left its place for another: a named construct
// matched away from its parent's counterpart, where that counterpart still
// holds an unmatched one of its type and name holding a copy of it, or of
// a part of it of some height, never left, only wrapped or edited where it
// is; so it's paired there, what's inside it matched to the copies there,
// and what it had been matched to, a copy put in elsewhere, read as new.
// Where a pair wrapped in place, an exact copy of it put in elsewhere, had
// been read as moved to the copy, the wrapped one new. One there holding
// none of it, a declaration of its name only, is another: what it held was
// moved, as into a new function, and stays so
function keptAtOrigin__Moves({
  tree_Before,
  tree_After,
  matching
}: _Api___keptAtOrigin__Moves_): void {
  for (let id_Before = 1; id_Before < tree_Before.nodes.length; id_Before += 1) {
    const node_Before = tree_Before.nodes[id_Before]!
    const id_After = matching.before[id_Before]!
    if (id_After === -1 || !node_Before.isNamed) continue
    const parent_After = matching.before[node_Before.parent]!
    if (parent_After === -1 || tree_After.nodes[id_After]!.parent === parent_After) continue
    const name = nameOf__Node({
      tree: tree_Before,
      node: node_Before
    })
    if (name === "") continue
    const id_Origin = tree_After.nodes[parent_After]!.children.find((child) => matching.after[child] === -1 && tree_After.nodes[child]!.type === node_Before.type && nameOf__Node({
      tree: tree_After,
      node: tree_After.nodes[child]!
    }) === name)
    if (id_Origin === undefined) continue
    const node_Origin = tree_After.nodes[id_Origin]!
    const copyOf = (id: number): number => {
      const key = tree_Before.nodes[id]!.key
      for (let offset = 0; offset < node_Origin.size; offset += 1) {
        if (tree_After.nodes[id_Origin + offset]!.key === key && matching.after[id_Origin + offset] === -1) return id_Origin + offset
      }
      return -1
    }
    let isHeld = false
    for (let offset = 0; offset < node_Before.size && !isHeld; offset += 1) {
      isHeld = tree_Before.nodes[id_Before + offset]!.height >= HEIGHT_LEAST__TOP && copyOf(id_Before + offset) !== -1
    }
    if (!isHeld) continue
    const node_After = tree_After.nodes[id_After]!
    for (let offset = 0; offset < node_Before.size; offset += 1) {
      const matched = matching.before[id_Before + offset]!
      if (matched >= id_After && matched < id_After + node_After.size) {
        matching.before[id_Before + offset] = -1
        matching.after[matched] = -1
      }
    }
    matching.before[id_Before] = id_Origin
    matching.after[id_Origin] = id_Before
    for (let offset = 1; offset < node_Before.size; offset += 1) {
      const id = id_Before + offset
      if (matching.before[id] !== -1) continue
      const id_Copy = copyOf(id)
      if (id_Copy === -1) continue
      for (let inner = 0; inner < tree_Before.nodes[id]!.size; inner += 1) {
        matching.before[id + inner] = id_Copy + inner
        matching.after[id_Copy + inner] = id + inner
      }
    }
    recovered__Children({
      tree_Before,
      tree_After,
      matching,
      id_Before,
      id_After: id_Origin
    })
  }
}

interface _Api___unmatchedOf__Strays_ {
  tree_Before: _Tree_Flat_
  tree_After: _Tree_Flat_
  matching: _Matching_Trees_
}

function unmatchedOf__Strays({
  tree_Before,
  tree_After,
  matching
}: _Api___unmatchedOf__Strays_): void {
  for (let id_Before = 1; id_Before < tree_Before.nodes.length; id_Before += 1) {
    const id_After = matching.before[id_Before]!
    if (id_After === -1) continue
    if (isInPlace__Pair({
      tree_Before,
      tree_After,
      matching,
      id_Before
    })) continue
    const node = tree_Before.nodes[id_Before]!
    let count = 0
    for (let index = node.first_Leaf; index < node.end_Leaf; index += 1) count += [...tree_Before.nodes[tree_Before.leaves[index]!]!.text].length
    if (count >= COUNT_LEAST__MOVE) continue
    for (let offset = 0; offset < node.size; offset += 1) {
      const id_Matched = matching.before[id_Before + offset]!
      if (id_Matched !== -1) matching.after[id_Matched] = -1
      matching.before[id_Before + offset] = -1
    }
  }
}

interface _Api___unmatchedOf__Moves_Short_ {
  tree_Before: _Tree_Flat_
  tree_After: _Tree_Flat_
  matching: _Matching_Trees_
  roles: _Roles_Leaves_
}

// a move too short to be one unmatched, as a stray is: from a moved leaf
// up while its parent's matched and keeps none of its words where they
// were, a function moved and edited up to the function, a comma moved in
// a list that keeps its names only the comma; what's there, moved and
// edited, shorter than COUNT_LEAST__MOVE read as taken out where it was
// and put in where it is, in what holds it; where a comma, a bracket or a word paired with a
// twin out of order had been a move of its own, a move's arrow round a
// comma, as measuring this repository's history found, thousands of them.
// Whether any was unmatched, so the roles are worked out again
function unmatchedOf__Moves_Short({
  tree_Before,
  tree_After,
  matching,
  roles
}: _Api___unmatchedOf__Moves_Short_): boolean {
  const isKeptNone = (id: number) => {
    const node = tree_Before.nodes[id]!
    for (let index = node.first_Leaf; index < node.end_Leaf; index += 1) {
      if (roles.before[index] === "KEPT") return false
    }
    return true
  }
  let isUnmatched = false
  tree_Before.leaves.forEach((leaf, index) => {
    if (roles.before[index] !== "MOVED" || matching.before[leaf] === -1) return
    let root = leaf
    for (;;) {
      const parent = tree_Before.nodes[root]!.parent
      if (parent < 0 || matching.before[parent] === -1 || !isKeptNone(parent)) break
      root = parent
    }
    const node = tree_Before.nodes[root]!
    // the whole of what moved, edits and all, as it keeps none of its words
    // where they were, where only its words unchanged had been counted, so a
    // statement moved, its number and a name in it changed, was too short
    let count = 0
    for (let index_Leaf = node.first_Leaf; index_Leaf < node.end_Leaf; index_Leaf += 1) count += [...tree_Before.nodes[tree_Before.leaves[index_Leaf]!]!.text].length
    if (count >= COUNT_LEAST__MOVE) return
    // an item moved whole in its list, a construct untouched, every word of
    // it moved, is moved however short, a property moved to the front: "just
    // c: 3 as move", judged by the user on doctor's drawings, 2026-12-05;
    // a mark, or a word alone, paired with a twin out of order still isn't
    let isWhole = node.children.length > 0 && (matching.before[node.parent] ?? -1) !== -1
    for (let index_Leaf = node.first_Leaf; index_Leaf < node.end_Leaf; index_Leaf += 1) {
      if (roles.before[index_Leaf] !== "MOVED") isWhole = false
    }
    if (isWhole && [...Array(node.end_Leaf - node.first_Leaf).keys()].some((offset) => isWord__Node(tree_Before.nodes[tree_Before.leaves[node.first_Leaf + offset]!]!))) return
    for (let offset = 0; offset < node.size; offset += 1) {
      const id_Matched = matching.before[root + offset]!
      if (id_Matched !== -1) matching.after[id_Matched] = -1
      matching.before[root + offset] = -1
    }
    isUnmatched = true
  })
  return isUnmatched
}

interface _Api___movedAwayOf__Nodes_ {
  tree_Before: _Tree_Flat_
  tree_After: _Tree_Flat_
  matching: _Matching_Trees_
}

// each node of what was there that's moved to another parent, or is inside
// one that has: matched, but its parent isn't matched to its counterpart's
// parent. What stays where it was is kept before it, whatever their
// lengths, so statements moved out of one callback into another read as
// moved, where the longer had been kept and what they passed, the other
// callback's own statement and its call round them, read as moved and
// rewritten
function movedAwayOf__Nodes({
  tree_Before,
  tree_After,
  matching
}: _Api___movedAwayOf__Nodes_): Uint8Array {
  const isMovedAway = new Uint8Array(tree_Before.nodes.length)
  for (let id = 1; id < tree_Before.nodes.length; id += 1) {
    const parent = tree_Before.nodes[id]!.parent
    const id_After = matching.before[id]!
    isMovedAway[id] = isMovedAway[parent] === 1 || (id_After !== -1 && !isInPlace__Pair({
      tree_Before,
      tree_After,
      matching,
      id_Before: id
    }))
      ? 1
      : 0
  }
  return isMovedAway
}

interface _Api___isInPlace__Pair_ {
  tree_Before: _Tree_Flat_
  tree_After: _Tree_Flat_
  matching: _Matching_Trees_
  id_Before: number
}

// a pair where it was: the nearest matched ancestor either side, up through
// what's new on that side only, paired with the other's; so what's wrapped
// where it stood, or unwrapped, its parent new or gone, is in place, ready
// made !ready, return user; taken into a try, judged by the user on
// doctor's drawings, 2026-12-05, "const user and return user havent
// changed just their surroundings"; where its parent alone had been asked,
// and it read as moved
function isInPlace__Pair({
  tree_Before,
  tree_After,
  matching,
  id_Before
}: _Api___isInPlace__Pair_): boolean {
  let ancestor_Before = tree_Before.nodes[id_Before]!.parent
  while (ancestor_Before >= 0 && matching.before[ancestor_Before] === -1) ancestor_Before = tree_Before.nodes[ancestor_Before]!.parent
  let ancestor_After = tree_After.nodes[matching.before[id_Before]!]!.parent
  while (ancestor_After >= 0 && matching.after[ancestor_After] === -1) ancestor_After = tree_After.nodes[ancestor_After]!.parent
  return ancestor_Before < 0
    ? ancestor_After < 0
    : matching.before[ancestor_Before] === ancestor_After
}

// how much more a word kept where it was weighs than one moved away, so the
// order kept keeps every one it can before it weighs their lengths; a
// comment's words never weigh so, as a comment's place yields to the code's,
// where code and a comment cross it's the comment that moved, gone with
// what it tells of. Where a comment above a function, gone with its body
// into a new one, had outweighed the function's name and parameters left
// where they were, the function read as moved in pieces
const WEIGHT_IN_PLACE = 1_000_000

type _Role_Leaf_ = "KEPT" | "CHANGED" | "MOVED"

interface _Roles_Leaves_ {
  before: Array<_Role_Leaf_>
  after: Array<_Role_Leaf_>
}

interface _Api___rolesOf__Leaves_ {
  tree_Before: _Tree_Flat_
  tree_After: _Tree_Flat_
  matching: _Matching_Trees_
}

function rolesOf__Leaves({
  tree_Before,
  tree_After,
  matching
}: _Api___rolesOf__Leaves_): _Roles_Leaves_ {
  const index_After = new Int32Array(tree_After.nodes.length).fill(-1)
  tree_After.leaves.forEach((leaf, index) => {
    index_After[leaf] = index
  })
  const isMovedAway = movedAwayOf__Nodes({
    tree_Before,
    tree_After,
    matching
  })
  const pairs = tree_Before.leaves.flatMap((leaf, index) => {
    const leaf_After = matching.before[leaf]!
    if (leaf_After === -1 || index_After[leaf_After] === -1) return []
    if (tree_After.nodes[leaf_After]!.text !== tree_Before.nodes[leaf]!.text) return []
    const count = [...tree_Before.nodes[leaf]!.text].length
    return [
      {
        index_Before: index,
        index_After: index_After[leaf_After]!,
        weight: isMovedAway[leaf] === 1 || tree_Before.nodes[tree_Before.nodes[leaf]!.parent]?.type === "comment" ? count : count * WEIGHT_IN_PLACE
      }
    ]
  })
  const kept = keptOf__Pairs({
    pairs,
    count_After: tree_After.leaves.length
  })
  const before: Array<_Role_Leaf_> = tree_Before.leaves.map((leaf) => matching.before[leaf] === -1 ? "CHANGED" : "MOVED")
  const after: Array<_Role_Leaf_> = tree_After.leaves.map((leaf) => matching.after[leaf] === -1 ? "CHANGED" : "MOVED")
  for (const pair of pairs) {
    before[pair.index_Before] = "MOVED"
    after[pair.index_After] = "MOVED"
  }
  tree_Before.leaves.forEach((leaf, index) => {
    const leaf_After = matching.before[leaf]!
    if (leaf_After !== -1 && tree_After.nodes[leaf_After]!.text !== tree_Before.nodes[leaf]!.text) {
      before[index] = "CHANGED"
      if (index_After[leaf_After] !== -1) after[index_After[leaf_After]!] = "CHANGED"
    }
  })
  for (const pair of kept) {
    before[pair.index_Before] = "KEPT"
    after[pair.index_After] = "KEPT"
  }
  return {
    before,
    after
  }
}

interface _Pair_Leaves_ {
  index_Before: number
  index_After: number
  weight: number
}

interface _Api___keptOf__Pairs_ {
  pairs: Array<_Pair_Leaves_>
  count_After: number
}

function keptOf__Pairs({
  pairs,
  count_After
}: _Api___keptOf__Pairs_): Array<_Pair_Leaves_> {
  const bests = new Float64Array(count_After + 1)
  const owners = new Int32Array(count_After + 1).fill(-1)
  const totals = new Float64Array(pairs.length)
  const previous = new Int32Array(pairs.length).fill(-1)
  pairs.forEach((pair, index) => {
    let total_Before = 0
    let owner_Before = -1
    for (let position = pair.index_After; position > 0; position -= position & -position) {
      if (bests[position]! > total_Before) {
        total_Before = bests[position]!
        owner_Before = owners[position]!
      }
    }
    totals[index] = total_Before + pair.weight
    previous[index] = owner_Before
    for (let position = pair.index_After + 1; position <= count_After; position += position & -position) {
      if (totals[index]! > bests[position]!) {
        bests[position] = totals[index]!
        owners[position] = index
      }
    }
  })
  let index_Best = -1
  totals.forEach((total, index) => {
    if (index_Best === -1 || total > totals[index_Best]!) index_Best = index
  })
  const kept: Array<_Pair_Leaves_> = []
  for (let index = index_Best; index !== -1; index = previous[index]!) kept.push(pairs[index]!)
  return kept.reverse()
}

interface _Api___unitsOf__Roles_ {
  tree_Before: _Tree_Flat_
  tree_After: _Tree_Flat_
  matching: _Matching_Trees_
  roles: _Roles_Leaves_
}

interface _Owner_Leaf_ {
  key: string
  id_Before: number
  id_After: number
  isMove: boolean
}

function unitsOf__Roles({
  tree_Before,
  tree_After,
  matching,
  roles
}: _Api___unitsOf__Roles_): _Units_Structure_ {
  const counts_Kept_Before = countsOf__Role({
    roles: roles.before,
    role: "KEPT"
  })
  const counts_Kept_After = countsOf__Role({
    roles: roles.after,
    role: "KEPT"
  })
  const counts_Moved_Before = countsOf__Role({
    roles: roles.before,
    role: "MOVED"
  })
  const counts_Moved_After = countsOf__Role({
    roles: roles.after,
    role: "MOVED"
  })
  const count = (
    counts: Int32Array,
    node: _Node_Flat_
  ): number => counts[node.end_Leaf]! - counts[node.first_Leaf]!
  const isWholeMoved = (
    id_Before: number,
    id_After: number
  ): boolean => {
    const node_Before = tree_Before.nodes[id_Before]!
    const node_After = tree_After.nodes[id_After]!
    return count(counts_Moved_Before, node_Before) === node_Before.end_Leaf - node_Before.first_Leaf
      && count(counts_Moved_After, node_After) === node_After.end_Leaf - node_After.first_Leaf
  }
  const isKeptNone = (
    id_Before: number,
    id_After: number
  ): boolean => count(counts_Kept_Before, tree_Before.nodes[id_Before]!) === 0
    && count(counts_Kept_After, tree_After.nodes[id_After]!) === 0
  const isMovedAway = movedAwayOf__Nodes({
    tree_Before,
    tree_After,
    matching
  })
  const isWhole_Before = wholeOf__Unmatched({
    tree: tree_Before,
    matched: matching.before
  })
  const isWhole_After = wholeOf__Unmatched({
    tree: tree_After,
    matched: matching.after
  })
  // a move's root: where it left its parent, the highest matched node of
  // what moved away, so all of it moved is one move, its edits inside it,
  // where a call chain moved into a new function, a parameter renamed in
  // it, had been four moves, each of a piece moved whole; or, moved among
  // its siblings, up while its parent's moved whole
  const rootOf__Move = (id_Before: number): number => {
    let id = id_Before
    if (isMovedAway[id] === 1) {
      let root = id
      for (let parent = tree_Before.nodes[id]!.parent; parent >= 0 && isMovedAway[parent] === 1; parent = tree_Before.nodes[parent]!.parent) {
        if (matching.before[parent] !== -1) root = parent
      }
      return root
    }
    for (;;) {
      const parent = tree_Before.nodes[id]!.parent
      if (parent < 0) return id
      const parent_After = matching.before[parent]!
      if (parent_After === -1 || !isWholeMoved(parent, parent_After)) return id
      id = parent
    }
  }
  const ownerOf = (
    tree: _Tree_Flat_,
    matched: Int32Array,
    isWhole: Uint8Array,
    leaf: number,
    isBefore: boolean,
    role: _Role_Leaf_
  ): _Owner_Leaf_ => {
    let unit = leaf
    while (unit > 0 && !tree.nodes[unit]!.isUnit) unit = tree.nodes[unit]!.parent
    // a unit in what's put in or taken out whole, where that isn't a unit,
    // as a callback's statements for a call's argument, is part of it, and
    // it all the unit's around it, so the argument reads as replaced, where
    // the callback's braces had been the call's and its statements units
    // of their own
    if (matched[unit] === -1) {
      let top = unit
      while (tree.nodes[top]!.parent > 0 && isWhole[tree.nodes[top]!.parent] === 1) top = tree.nodes[top]!.parent
      if (!tree.nodes[top]!.isUnit) {
        unit = top
        while (unit > 0 && !tree.nodes[unit]!.isUnit) unit = tree.nodes[unit]!.parent
      }
    }
    let owner = unit
    if (matched[unit] === -1) {
      for (let id = tree.nodes[unit]!.parent; id >= 0; id = tree.nodes[id]!.parent) {
        if (!tree.nodes[id]!.isUnit) continue
        if (matched[id] !== -1) break
        owner = id
      }
    }
    else {
      for (let id = unit; id >= 0; id = tree.nodes[id]!.parent) {
        if (!tree.nodes[id]!.isUnit || matched[id] === -1) continue
        const id_Before = isBefore ? id : matched[id]!
        const id_After = isBefore ? matched[id]! : id
        if (id > 0 && isKeptNone(id_Before, id_After)) owner = id
        else break
      }
    }
    if (role === "MOVED") {
      const leaf_Before = isBefore ? leaf : matched[leaf]!
      const root_Before = rootOf__Move(leaf_Before)
      const root = isBefore ? root_Before : matching.before[root_Before]!
      const isOwnerMovedWhole = matched[owner] !== -1
        && owner > 0
        && isKeptNone(isBefore ? owner : matched[owner]!, isBefore ? matched[owner]! : owner)
      const isRootInOwner = root >= owner && root < owner + tree.nodes[owner]!.size
      if (!(isOwnerMovedWhole && isRootInOwner)) {
        return {
          key: `B${root_Before}`,
          id_Before: root_Before,
          id_After: matching.before[root_Before]!,
          isMove: true
        }
      }
    }
    const id_Before = isBefore ? owner : matched[owner]!
    const id_After = isBefore ? matched[owner]! : owner
    return {
      key: id_Before !== -1 ? `B${id_Before}` : `A${id_After}`,
      id_Before,
      id_After,
      isMove: false
    }
  }
  const units = new Map<string, {
    owner: _Owner_Leaf_
    parts: Array<_Part_Unit_>
  }>()
  const sides = [
    {
      tree: tree_Before,
      matched: matching.before,
      isWhole: isWhole_Before,
      roles_Side: roles.before,
      isBefore: true
    },
    {
      tree: tree_After,
      matched: matching.after,
      isWhole: isWhole_After,
      roles_Side: roles.after,
      isBefore: false
    }
  ]
  for (const side of sides) {
    let part_Open: _Part_Unit_ | null = null
    let key_Open = ""
    side.tree.leaves.forEach((leaf, index) => {
      const role = side.roles_Side[index]!
      if (role === "KEPT") {
        part_Open = null
        return
      }
      const owner = ownerOf(side.tree, side.matched, side.isWhole, leaf, side.isBefore, role)
      const role_Part: _Role_Part_ = role === "MOVED"
        ? side.isBefore ? "MOVED_OUT" : "MOVED_IN"
        : side.isBefore ? "TAKEN_OUT" : "PUT_IN"
      const node = side.tree.nodes[leaf]!
      if (part_Open !== null && key_Open === owner.key && part_Open.role === role_Part) {
        part_Open.to = node.to
        return
      }
      part_Open = {
        side: side.isBefore ? "BEFORE" : "AFTER",
        role: role_Part,
        from: node.from,
        to: node.to
      }
      key_Open = owner.key
      const unit = units.get(owner.key)
      if (unit === undefined) {
        units.set(owner.key, {
          owner,
          parts: [part_Open]
        })
      }
      else unit.parts.push(part_Open)
    })
  }
  return {
    units: [...units.values()].map(({
      owner,
      parts
    }) => {
      const type = owner.id_Before !== -1 ? tree_Before.nodes[owner.id_Before]!.type : tree_After.nodes[owner.id_After]!.type
      if (owner.id_After === -1) {
        return {
          kind: "REMOVED" as const,
          type,
          isMoved: false,
          parts
        }
      }
      if (owner.id_Before === -1) {
        return {
          kind: "NEW" as const,
          type,
          isMoved: false,
          parts
        }
      }
      const isEdited = parts.some((part) => part.role === "TAKEN_OUT" || part.role === "PUT_IN")
      const isMoved = owner.isMove || parts.some((part) => part.role === "MOVED_OUT" || part.role === "MOVED_IN")
      if (!isEdited) {
        return {
          kind: "MOVED" as const,
          type,
          isMoved,
          parts
        }
      }
      return {
        kind: shareOf__Unit({
          tree_Before,
          tree_After,
          roles,
          id_Before: owner.id_Before,
          id_After: owner.id_After
        }) < DICE_LEAST__BOTTOM ? "REWRITTEN" as const : "EDITED" as const,
        type,
        isMoved,
        parts
      }
    })
  }
}

interface _Api___wholeOf__Unmatched_ {
  tree: _Tree_Flat_
  matched: Int32Array
}

// each node unmatched with all it holds, what's put in or taken out whole:
// a node's descendants come after it, so each is weighed before its parent
function wholeOf__Unmatched({
  tree,
  matched
}: _Api___wholeOf__Unmatched_): Uint8Array {
  const isWhole = new Uint8Array(tree.nodes.length)
  for (let id = 0; id < tree.nodes.length; id += 1) isWhole[id] = matched[id] === -1 ? 1 : 0
  for (let id = tree.nodes.length - 1; id > 0; id -= 1) {
    if (isWhole[id] === 0) isWhole[tree.nodes[id]!.parent] = 0
  }
  return isWhole
}

interface _Api___slotsOf__Moves_ {
  slots: Array<_Slot_Structure_>
  units: Array<_Unit_Structure_>
}

// a unit moved and edited where the edit takes in what moved, a slot over
// its moved words, strictly inside it, a call moved past two statements and
// wrapped in queueMicrotask: the unit taken out whole where it was and put
// in whole where it is, its slots inside it gone, for now; later, a move
// and a replacement, each its own proposal, once a box can be drawn inside
// another in one change. Where its old place had been unread and its new a
// replacement with nothing across from it. A unit moved with an edit beside
// what moved, a number changed in a function moved, keeps its move, the
// edit drawn inside it; a slot that's what moved, a handler moved out to a
// name, keeps its replacement. Judged by the user on doctor's drawings,
// 2026-12-05: "B honestly is fine as well and may actually be preferable to
// start for now"
function slotsOf__Moves({
  slots,
  units
}: _Api___slotsOf__Moves_): Array<_Slot_Structure_> {
  const extentOf = (
    unit: _Unit_Structure_,
    side: _Side_Part_
  ) => {
    const parts = unit.parts.filter((part) => part.side === side)
    return parts.length === 0
      ? null
      : {
        from: Math.min(...parts.map((part) => part.from)),
        to: Math.max(...parts.map((part) => part.to))
      }
  }
  const edited = units.flatMap((unit, index) => {
    const before = extentOf(
      unit,
      "BEFORE"
    )
    const after = extentOf(
      unit,
      "AFTER"
    )
    if (before === null || after === null || !unit.parts.some((part) => part.role === "MOVED_OUT") || !unit.parts.some((part) => part.role === "MOVED_IN")) return []
    const isEdited = slots.some((slot) => {
      const extent = slot.side === "BEFORE" ? before : after
      const isInside = extent.from <= slot.from && slot.to <= extent.to && (extent.from < slot.from || slot.to < extent.to)
      return isInside && unit.parts.some((part) => part.side === slot.side && (part.role === "MOVED_OUT" || part.role === "MOVED_IN") && part.from < slot.to && slot.from < part.to)
    })
    return isEdited
      ? [
        {
          index,
          before,
          after
        }
      ]
      : []
  })
  if (edited.length === 0) return slots
  const isWithin = (slot: _Slot_Structure_) => edited.some((unit) => {
    const extent = slot.side === "BEFORE" ? unit.before : unit.after
    return extent.from < slot.to && slot.from < extent.to
  })
  return [
    ...slots.filter((slot) => !isWithin(slot)),
    ...edited.flatMap((unit): Array<_Slot_Structure_> => [
      {
        side: "BEFORE",
        ...unit.before,
        key: `moved${unit.index}`,
        kind: "REMOVED"
      },
      {
        side: "AFTER",
        ...unit.after,
        key: `moved${unit.index}`,
        kind: "INSERTED"
      }
    ])
  ]
}

interface _Api___slotsOf__Roles_ {
  tree_Before: _Tree_Flat_
  tree_After: _Tree_Flat_
  text_Before: string
  text_After: string
  matching: _Matching_Trees_
  roles: _Roles_Leaves_
}

// what's drawn, read by the trees: each word changed is in the gap between
// two children of its deepest stable ancestor, paired, of the same type and
// in place, children that stayed paired, in order and unchanged; each gap a
// word's changed in is drawn by rules the user set, 2026-12-05, judging
// doctor's own drawings of sixteen changes:
// - a gap holding something either side is one replacement, all it held
//   and all it holds, what's carried over inside it, Math.min( and its cap
//   round the sum the whole call, the sum the whole old side: "should
//   probably be the whole expression... all replacements have a
//   corresponding thing that was replaced";
// - but a statement is never swallowed: where a replaced gap keeps a
//   statement it held, each statement new or gone in it is its own, and
//   the rest of it, braces given to an if, its own again: "the log
//   statement/expression should be new as one... separate from the log
//   new";
// - a gap that only gains or loses is a statement apiece, everything else
//   in a run fused, marks with what follows: "all three of those actually
//   as one unified change box", "runs of inserts can be unified";
// - what's moved inside such a gap is drawn as the gap is, the move only
//   where it stands alone: "the whole onAbort statement green change
//   box... onAbort argument yellow replacement".
function slotsOf__Roles({
  tree_Before,
  tree_After,
  text_Before,
  text_After,
  matching,
  roles
}: _Api___slotsOf__Roles_): Array<_Slot_Structure_> {
  const isMovedAway = movedAwayOf__Nodes({
    tree_Before,
    tree_After,
    matching
  })
  const isStable = (id_Before: number): boolean => {
    const id_After = matching.before[id_Before] ?? -1
    return id_After !== -1 && isMovedAway[id_Before] === 0 && tree_Before.nodes[id_Before]!.type === tree_After.nodes[id_After]!.type
  }
  const gaps = new Map<number, _Gaps_Pair_>()
  const gapsOf = (id_Before: number): _Gaps_Pair_ => {
    const kept = gaps.get(id_Before)
    if (kept !== undefined) return kept
    const made = gapsOf__Pair({
      tree_Before,
      tree_After,
      matching,
      roles,
      id_Before,
      id_After: Math.max(
        0,
        matching.before[id_Before] ?? 0
      )
    })
    gaps.set(
      id_Before,
      made
    )
    return made
  }
  const touched = new Map<string, _Touched_Gap_>()
  const sides = [
    {
      tree: tree_Before,
      roles_Side: roles.before,
      isBefore: true,
      idBefore: (id: number) => id
    },
    {
      tree: tree_After,
      roles_Side: roles.after,
      isBefore: false,
      idBefore: (id: number) => matching.after[id] ?? -1
    }
  ]
  for (const side of sides) {
    side.tree.leaves.forEach((
      leaf,
      index
    ) => {
      if (side.roles_Side[index] !== "CHANGED") return
      let child = leaf
      let ancestor = side.tree.nodes[leaf]!.parent
      while (ancestor > 0) {
        const id_Before = side.idBefore(ancestor)
        if (id_Before !== -1 && isStable(id_Before)) break
        child = ancestor
        ancestor = side.tree.nodes[ancestor]!.parent
      }
      const id_Stable = Math.max(
        0,
        side.idBefore(Math.max(
          0,
          ancestor
        ))
      )
      const gaps_Pair = gapsOf(id_Stable)
      const gap = (side.isBefore ? gaps_Pair.gaps_Before : gaps_Pair.gaps_After).get(child)
      if (gap === undefined) return
      const key = `${id_Stable}:${gap}`
      const touched_Gap = touched.get(key) ?? {
        id_Stable,
        gap,
        leaves_Before: new Set<number>(),
        leaves_After: new Set<number>()
      }
      ;(side.isBefore ? touched_Gap.leaves_Before : touched_Gap.leaves_After).add(index)
      touched.set(
        key,
        touched_Gap
      )
    })
  }
  const slots = [...touched.values()].flatMap((touched_Gap) => slotsOf__Gap({
    tree_Before,
    tree_After,
    text_Before,
    text_After,
    matching,
    gaps_Pair: gapsOf(touched_Gap.id_Stable),
    key: `${touched_Gap.id_Stable}:${touched_Gap.gap}`,
    gap: touched_Gap.gap,
    leaves_Before: touched_Gap.leaves_Before,
    leaves_After: touched_Gap.leaves_After
  }))
  // a slot inside another's replacement, whole, on its side, a gap of a
  // node kept inside what another gap replaces, drawn by that replacement,
  // never a box inside a box in one change: terms of a condition grouped
  // round a new clause, one replacement, where what's kept inside had been
  // taken out and put in within it
  return slots.filter((slot) => !slots.some((other) => other !== slot && other.side === slot.side && other.kind === "REPLACED" && other.from <= slot.from && slot.to <= other.to && other.to - other.from > slot.to - slot.from))
}

interface _Touched_Gap_ {
  id_Stable: number
  gap: number
  leaves_Before: Set<number>
  leaves_After: Set<number>
}

interface _Api___gapsOf__Pair_ {
  tree_Before: _Tree_Flat_
  tree_After: _Tree_Flat_
  matching: _Matching_Trees_
  roles: _Roles_Leaves_
  id_Before: number
  id_After: number
}

interface _Gaps_Pair_ {
  gaps_Before: Map<number, number>
  gaps_After: Map<number, number>
  children_Before: Array<Array<number>>
  children_After: Array<Array<number>>
  kinds: Array<_Kind_Slot_>
}

// a stable pair's children either side cut into gaps by the ones that
// stayed paired to each other, in order, of the same type, a word the same
// word, not moved as the roles say, holding words moved and none kept:
// each other child the gap it's in, each gap's children either side, and its kind, what it holds either
// side. Kept as the roles keep it, so a function moved past one edited
// where it is is what's moved, where the first in reading order had been
// kept and the one edited in place read as replaced by what was put in
// after the move, found piloting the retry demo, 2026-12-05
function gapsOf__Pair({
  tree_Before,
  tree_After,
  matching,
  roles,
  id_Before,
  id_After
}: _Api___gapsOf__Pair_): _Gaps_Pair_ {
  const children_Before = tree_Before.nodes[id_Before]!.children
  const children_After = tree_After.nodes[id_After]!.children
  // the roles say what moved against what was kept, so only a parent that
  // kept words of its own can tell a child moved; inside one moved whole,
  // every word moved, its children are in order as they stand
  const node_Parent = tree_Before.nodes[id_Before]!
  const isKept_Parent = roles.before.slice(
    node_Parent.first_Leaf,
    node_Parent.end_Leaf
  ).includes("KEPT")
  const bounds: Array<[number, number]> = []
  let index_Last = -1
  children_Before.forEach((
    child,
    index
  ) => {
    const pair = matching.before[child] ?? -1
    const index_Pair = pair === -1 ? -1 : children_After.indexOf(pair)
    if (index_Pair <= index_Last) return
    const node = tree_Before.nodes[child]!
    const node_Pair = tree_After.nodes[pair]!
    const isSame = node.type === node_Pair.type && (node.children.length > 0 || node.text === node_Pair.text)
    if (!isSame) return
    const roles_Child = roles.before.slice(
      node.first_Leaf,
      node.end_Leaf
    )
    if (isKept_Parent && roles_Child.includes("MOVED") && !roles_Child.includes("KEPT")) return
    bounds.push([
      index,
      index_Pair
    ])
    index_Last = index_Pair
  })
  const cut = (
    children: Array<number>,
    side: 0 | 1
  ) => {
    const gaps_Side = new Map<number, number>()
    const members = Array.from({
      length: bounds.length + 1
    }, (): Array<number> => [])
    let gap = 0
    children.forEach((
      child,
      index
    ) => {
      if (gap < bounds.length && bounds[gap]![side] === index) {
        gap += 1
        return
      }
      gaps_Side.set(
        child,
        gap
      )
      members[gap]!.push(child)
    })
    return {
      gaps_Side,
      members
    }
  }
  const before = cut(
    children_Before,
    0
  )
  const after = cut(
    children_After,
    1
  )
  return {
    gaps_Before: before.gaps_Side,
    gaps_After: after.gaps_Side,
    children_Before: before.members,
    children_After: after.members,
    kinds: before.members.map((members_Before, gap): _Kind_Slot_ => members_Before.length > 0 && (after.members[gap]?.length ?? 0) > 0
      ? "REPLACED"
      : members_Before.length > 0
        ? "REMOVED"
        : "INSERTED")
  }
}

interface _Api___slotsOf__Gap_ {
  tree_Before: _Tree_Flat_
  tree_After: _Tree_Flat_
  text_Before: string
  text_After: string
  matching: _Matching_Trees_
  gaps_Pair: _Gaps_Pair_
  key: string
  gap: number
  leaves_Before: Set<number>
  leaves_After: Set<number>
}

// one gap's slots, by the rules above
function slotsOf__Gap({
  tree_Before,
  tree_After,
  text_Before,
  text_After,
  matching,
  gaps_Pair,
  key,
  gap,
  leaves_Before,
  leaves_After
}: _Api___slotsOf__Gap_): Array<_Slot_Structure_> {
  const members_Before = gaps_Pair.children_Before[gap] ?? []
  const members_After = gaps_Pair.children_After[gap] ?? []
  const kind = gaps_Pair.kinds[gap] ?? "REPLACED"
  if (kind !== "REPLACED") {
    const isBefore = kind === "REMOVED"
    return runsOf__Members({
      tree: isBefore ? tree_Before : tree_After,
      text: isBefore ? text_Before : text_After,
      matched: isBefore ? matching.before : matching.after,
      members: isBefore ? members_Before : members_After,
      side: isBefore ? "BEFORE" : "AFTER",
      kind,
      key
    })
  }
  const isCarried = isCarried__Unit({
    tree_Before,
    tree_After,
    matching,
    members_Before,
    members_After
  })
  if (!isCarried) {
    const statemented = statementedOf__Carried({
      tree_Before,
      tree_After,
      matching,
      members_Before,
      members_After,
      leaves_Before,
      leaves_After,
      key
    })
    if (statemented !== null) return statemented
    const added = addedOf__Carried({
      tree_Before,
      tree_After,
      matching,
      members_Before,
      members_After,
      key
    })
    if (added !== null) return added
    return [
      spanOf__Members({
        tree: tree_Before,
        members: members_Before,
        side: "BEFORE",
        kind,
        key
      }),
      spanOf__Members({
        tree: tree_After,
        members: members_After,
        side: "AFTER",
        kind,
        key
      })
    ]
  }
  if (isLowered__Carried({
    tree_Before,
    tree_After,
    matching,
    members_Before,
    members_After
  })) {
    return [
      spanOf__Members({
        tree: tree_Before,
        members: members_Before,
        side: "BEFORE",
        kind,
        key
      }),
      spanOf__Members({
        tree: tree_After,
        members: members_After,
        side: "AFTER",
        kind,
        key
      })
    ]
  }
  return [
    ...unitsOf__Kept({
      tree: tree_Before,
      matched: matching.before,
      leaves: leaves_Before,
      members: members_Before,
      side: "BEFORE",
      kind: "REMOVED",
      key,
      keyOf: (unit) => unit
    }),
    ...unitsOf__Kept({
      tree: tree_After,
      matched: matching.after,
      leaves: leaves_After,
      members: members_After,
      side: "AFTER",
      kind: "INSERTED",
      key,
      keyOf: (unit) => matching.after[unit] ?? -1
    })
  ]
}

interface _Api___isLowered__Carried_ {
  tree_Before: _Tree_Flat_
  tree_After: _Tree_Flat_
  matching: _Matching_Trees_
  members_Before: Array<number>
  members_After: Array<number>
}

// a statement carried through a replaced gap lowered into, or lifted out of,
// a construct that means something, a try round it, an if, met climbing from
// it to the gap's edge on either side, new, not transparent: a wrap, so the
// gap's a replacement whole, what it held and all it holds, till wraps are a
// kind of their own; where the try's head and its catch had been put in as
// edges round the statements kept. Only blocks met, braces given to an if's
// body, it's syntax, and what's put in round what's kept is put in. Judged
// by the user on doctor's drawings, 2026-12-05: "the try catch example
// earlier should be replacement around the whole compund try catch block...
// rather than two new edges"
function isLowered__Carried({
  tree_Before,
  tree_After,
  matching,
  members_Before,
  members_After
}: _Api___isLowered__Carried_): boolean {
  const isIn = (
    tree: _Tree_Flat_,
    members: Array<number>,
    id: number
  ) => members.some((member) => member <= id && id < member + tree.nodes[member]!.size)
  const isMeant = (
    tree: _Tree_Flat_,
    matched: Int32Array,
    members: Array<number>,
    id_Carried: number
  ) => {
    for (let id = tree.nodes[id_Carried]!.parent; id >= 0 && isIn(
      tree,
      members,
      id
    ); id = tree.nodes[id]!.parent) {
      if (matched[id] === -1 && !tree.nodes[id]!.isTransparent) return true
    }
    return false
  }
  return members_Before.some((member) => {
    for (let id = member; id < member + tree_Before.nodes[member]!.size; id += 1) {
      const pair = matching.before[id] ?? -1
      if (!tree_Before.nodes[id]!.isUnit || pair === -1 || !isIn(
        tree_After,
        members_After,
        pair
      )) continue
      if (isMeant(
        tree_Before,
        matching.before,
        members_Before,
        id
      ) || isMeant(
        tree_After,
        matching.after,
        members_After,
        pair
      )) return true
    }
    return false
  })
}

interface _Api___statementedOf__Carried_ {
  tree_Before: _Tree_Flat_
  tree_After: _Tree_Flat_
  matching: _Matching_Trees_
  members_Before: Array<number>
  members_After: Array<number>
  leaves_Before: Set<number>
  leaves_After: Set<number>
  key: string
}

// a replaced gap one side of which holds statements, the other none, the
// other's words carried, in order, unchanged, into one new statement of the
// first, only blocks round it: that statement replaces what it carries,
// what was there or what's there now, and the rest round it, the braces,
// the statements beside it, is put in, or taken out; an arrow's value x * 2
// made a block that logs it and returns it, return x * 2; the replacement,
// log(x); and the braces put in, and the mirror. Judged by the user on
// doctor's drawings, 2026-12-05: "new brackets.. new log.. and replaced
// return statement"; where the value had been replaced by the whole block
function statementedOf__Carried({
  tree_Before,
  tree_After,
  matching,
  members_Before,
  members_After,
  leaves_Before,
  leaves_After,
  key
}: _Api___statementedOf__Carried_): Array<_Slot_Structure_> | null {
  const sides = [
    {
      tree: tree_After,
      members: members_After,
      leaves: leaves_After,
      matched: matching.after,
      side: "AFTER" as const,
      kind: "INSERTED" as const,
      keyOf: (unit: number) => matching.after[unit] ?? -1,
      tree_Other: tree_Before,
      members_Other: members_Before,
      side_Other: "BEFORE" as const
    },
    {
      tree: tree_Before,
      members: members_Before,
      leaves: leaves_Before,
      matched: matching.before,
      side: "BEFORE" as const,
      kind: "REMOVED" as const,
      keyOf: (unit: number) => unit,
      tree_Other: tree_After,
      members_Other: members_After,
      side_Other: "AFTER" as const
    }
  ]
  const hasUnit = (
    tree: _Tree_Flat_,
    members: Array<number>
  ) => members.some((member) => {
    for (let id = member; id < member + tree.nodes[member]!.size; id += 1) {
      if (tree.nodes[id]!.isUnit) return true
    }
    return false
  })
  for (const side of sides) {
    if (!hasUnit(
      side.tree,
      side.members
    ) || hasUnit(
      side.tree_Other,
      side.members_Other
    )) continue
    const texts = side.members_Other.flatMap((member) => {
      const node = side.tree_Other.nodes[member]!
      return side.tree_Other.leaves.slice(
        node.first_Leaf,
        node.end_Leaf
      ).map((leaf) => side.tree_Other.nodes[leaf]!.text)
    })
    if (texts.length === 0) return null
    const units = side.members.flatMap((member) => {
      const found: Array<number> = []
      for (let id = member; id < member + side.tree.nodes[member]!.size; id += 1) {
        const node = side.tree.nodes[id]!
        if (!node.isUnit || side.matched[id] !== -1) continue
        const texts_Unit = side.tree.leaves.slice(
          node.first_Leaf,
          node.end_Leaf
        ).map((leaf) => side.tree.nodes[leaf]!.text)
        if (texts_Unit.some((_, start) => texts.every((text, offset) => texts_Unit[start + offset] === text))) found.push(id)
      }
      return found
    })
    const unit = units.at(-1)
    if (unit === undefined || units.some((other) => other !== unit && !(other < unit && unit < other + side.tree.nodes[other]!.size))) return null
    for (let id = side.tree.nodes[unit]!.parent; id >= 0 && side.members.some((member) => member <= id && id < member + side.tree.nodes[member]!.size); id = side.tree.nodes[id]!.parent) {
      if (!side.tree.nodes[id]!.isTransparent) return null
    }
    const node_Unit = side.tree.nodes[unit]!
    const first_Other = side.tree_Other.nodes[side.members_Other[0]!]!
    const last_Other = side.tree_Other.nodes[side.members_Other.at(-1)!]!
    return [
      {
        side: side.side_Other,
        from: first_Other.from,
        to: last_Other.to,
        key: `${key}.carried`,
        kind: "REPLACED"
      },
      {
        side: side.side,
        from: node_Unit.from,
        to: node_Unit.to,
        key: `${key}.carried`,
        kind: "REPLACED"
      },
      ...unitsOf__Kept({
        tree: side.tree,
        matched: side.matched,
        leaves: new Set([...side.leaves].filter((index) => index < node_Unit.first_Leaf || index >= node_Unit.end_Leaf)),
        members: side.members,
        side: side.side,
        kind: side.kind,
        key,
        keyOf: side.keyOf
      })
    ]
  }
  return null
}

interface _Api___addedOf__Carried_ {
  tree_Before: _Tree_Flat_
  tree_After: _Tree_Flat_
  matching: _Matching_Trees_
  members_Before: Array<number>
  members_After: Array<number>
  key: string
}

// a replaced gap whose old side is carried whole into its new, its words
// and marks in order, unchanged, read by their texts as the slot's one
// place makes them its own, and something added on one side of it only: what's
// added put in, the rest kept, .map(format) chained on a call, await before
// it, ?: AbortSignal after a parameter; or the mirror, taken out. Added
// round both sides, a wrap, it's no such slot, and stays a replacement,
// Math.min( and , maxDelayMs) round a sum. Judged by the user on doctor's
// drawings, 2026-12-05: ".map(format) should be new only", "await should be
// new here only", "?: is type information so A"
function addedOf__Carried({
  tree_Before,
  tree_After,
  matching,
  members_Before,
  members_After,
  key
}: _Api___addedOf__Carried_): Array<_Slot_Structure_> | null {
  const leavesOf = (
    tree: _Tree_Flat_,
    members: Array<number>
  ) => members.flatMap((member) => {
    const node = tree.nodes[member]!
    return tree.leaves.slice(
      node.first_Leaf,
      node.end_Leaf
    )
  })
  const leaves_Before = leavesOf(
    tree_Before,
    members_Before
  )
  const leaves_After = leavesOf(
    tree_After,
    members_After
  )
  const sideOf = (
    leaves_Kept: Array<number>,
    leaves_Whole: Array<number>,
    tree_Kept: _Tree_Flat_,
    tree_Whole: _Tree_Flat_
  ): { from: number, to: number } | null | undefined => {
    if (leaves_Kept.length === 0 || leaves_Kept.length >= leaves_Whole.length) return undefined
    const texts_Kept = leaves_Kept.map((leaf) => tree_Kept.nodes[leaf]!.text)
    const texts_Whole = leaves_Whole.map((leaf) => tree_Whole.nodes[leaf]!.text)
    const first = texts_Whole.findIndex((_, start) => texts_Kept.every((text, offset) => texts_Whole[start + offset] === text))
    if (first === -1) return undefined
    const last = first + texts_Kept.length - 1
    const isLeft = first > 0
    const isRight = last < leaves_Whole.length - 1
    if (isLeft && isRight) return null
    const added = isLeft
      ? leaves_Whole.slice(
        0,
        first
      )
      : leaves_Whole.slice(last + 1)
    return {
      from: tree_Whole.nodes[added[0]!]!.from,
      to: tree_Whole.nodes[added.at(-1)!]!.to
    }
  }
  const put = sideOf(
    leaves_Before,
    leaves_After,
    tree_Before,
    tree_After
  )
  if (put !== undefined) {
    return put === null
      ? null
      : [
        {
          side: "AFTER",
          ...put,
          key,
          kind: "INSERTED"
        }
      ]
  }
  const taken = sideOf(
    leaves_After,
    leaves_Before,
    tree_After,
    tree_Before
  )
  return taken === undefined || taken === null
    ? null
    : [
      {
        side: "BEFORE",
        ...taken,
        key,
        kind: "REMOVED"
      }
    ]
}

interface _Api___spanOf__Members_ {
  tree: _Tree_Flat_
  members: Array<number>
  side: _Side_Part_
  kind: _Kind_Slot_
  key: string
}

// what a side of a gap holds, whole, from its first child to its last
function spanOf__Members({
  tree,
  members,
  side,
  kind,
  key
}: _Api___spanOf__Members_): _Slot_Structure_ {
  return {
    side,
    from: tree.nodes[members[0]!]!.from,
    to: tree.nodes[members.at(-1)!]!.to,
    key,
    kind
  }
}

interface _Api___runsOf__Members_ {
  tree: _Tree_Flat_
  text: string
  matched: Int32Array
  members: Array<number>
  side: _Side_Part_
  kind: _Kind_Slot_
  key: string
}

// what a gap that only gains or loses holds: one run, statements and all,
// as nothing kept stands between them, a mark that only separates with what
// follows it, or what's before where nothing follows, so a statement put in
// and the comment after it on its line are one box, and new declarations one
// after another one: judged by the user, piloting, "when there isnt any
// established ast node between new ast nodes... those new ast change boxes
// should unify/fuse into a singular one", where each statement had been a
// box of its own. A member
// paired elsewhere is moved, no part of a run, drawn as the move it is, and
// a mark that went with it a slot of its own: a property moved to the front
// is the property moved, its comma its own box, where it had been taken out
// and put in with its comma, the move inside the run. And a mark that leads a run from the line
// before it, or trails it onto the line after, is a slot of its own: the
// comma after a kept value, a key put in on the next line, its own box,
// where it had been drawn on the line above as part of the new key. Both
// judged by the user on doctor's drawings, 2026-12-05: "just c: 3 as move",
// and "b is probably the best", the comma its own box
function runsOf__Members({
  tree,
  text,
  matched,
  members,
  side,
  kind,
  key
}: _Api___runsOf__Members_): Array<_Slot_Structure_> {
  const isMark = (member: number) => {
    const node = tree.nodes[member]!
    return node.children.length === 0 && REGEXP_SEPARATOR.test(node.text)
  }
  const isUnit = (member: number) => tree.nodes[member]!.isUnit
  const isMoved = (member: number) => (matched[member] ?? -1) !== -1
  const groups: Array<Array<number>> = []
  let marks: Array<number> = []
  let isAfterMoved = false
  for (const member of members) {
    if (isMark(member)) {
      marks.push(member)
      continue
    }
    if (isMoved(member)) {
      if (marks.length > 0) groups.push(marks)
      marks = []
      isAfterMoved = true
      continue
    }
    const last = groups.at(-1)
    const isFused = last !== undefined && !isAfterMoved
    if (isFused) last.push(
      ...marks,
      member
    )
    else groups.push([
      ...marks,
      member
    ])
    marks = []
    isAfterMoved = false
  }
  if (marks.length > 0) {
    const last = groups.at(-1)
    if (last === undefined || isAfterMoved) groups.push(marks)
    else last.push(...marks)
  }
  const codePoints = Array.from(text)
  const isApart = (
    one: number,
    other: number
  ) => codePoints.slice(
    tree.nodes[one]!.to,
    tree.nodes[other]!.from
  ).includes("\n")
  const split = groups.flatMap((group): Array<Array<number>> => {
    const first = group.findIndex((member) => !isMark(member))
    const last = group.findLastIndex((member) => !isMark(member))
    if (first === -1) return [group]
    const leading = first > 0 && isApart(
      group[first - 1]!,
      group[first]!
    )
      ? [group.slice(
        0,
        first
      )]
      : []
    const trailing = last < group.length - 1 && isApart(
      group[last]!,
      group[last + 1]!
    )
      ? [group.slice(last + 1)]
      : []
    return [
      ...leading,
      group.slice(
        leading.length > 0 ? first : 0,
        trailing.length > 0 ? last + 1 : group.length
      ),
      ...trailing
    ]
  })
  return split.map((group, index) => ({
    side,
    from: tree.nodes[group[0]!]!.from,
    to: tree.nodes[group.at(-1)!]!.to,
    key: `${key}.${index}`,
    kind
  }))
}

interface _Api___isCarried__Unit_ {
  tree_Before: _Tree_Flat_
  tree_After: _Tree_Flat_
  matching: _Matching_Trees_
  members_Before: Array<number>
  members_After: Array<number>
}

// a statement a replaced gap held that it still holds, paired inside it
function isCarried__Unit({
  tree_Before,
  tree_After,
  matching,
  members_Before,
  members_After
}: _Api___isCarried__Unit_): boolean {
  const isIn__After = (id_After: number) => {
    for (let id = id_After; id >= 0; id = tree_After.nodes[id]!.parent) {
      if (members_After.includes(id)) return true
    }
    return false
  }
  return members_Before.some((member) => {
    const node = tree_Before.nodes[member]!
    for (let id = member; id < member + node.size; id += 1) {
      if (!tree_Before.nodes[id]!.isUnit) continue
      const pair = matching.before[id] ?? -1
      if (pair !== -1 && isIn__After(pair)) return true
    }
    return false
  })
}

interface _Api___unitsOf__Kept_ {
  tree: _Tree_Flat_
  matched: Int32Array
  leaves: Set<number>
  members: Array<number>
  side: _Side_Part_
  kind: _Kind_Slot_
  key: string
  keyOf: (unit: number) => number
}

// a side of a replaced gap that keeps a statement: each statement new or
// gone in it a slot of its own, whole; what's changed of the rest, not in
// any statement, braces round what's kept, runs of their own together; what
// changed inside a statement kept, a replacement of its own, keyed by the
// statement's id before, so what it was and what it became are one; only
// the leaves whose nearest stable ancestor is this gap's, a leaf with one
// nearer read there
function unitsOf__Kept({
  tree,
  matched,
  leaves,
  members,
  side,
  kind,
  key,
  keyOf
}: _Api___unitsOf__Kept_): Array<_Slot_Structure_> {
  const slots: Array<_Slot_Structure_> = []
  const unitOf = (leaf: number, member: number): number => {
    let found = -1
    for (let id = tree.nodes[leaf]!.parent; id >= 0; id = tree.nodes[id]!.parent) {
      if (tree.nodes[id]!.isUnit) found = id
      if (id === member) break
    }
    return found
  }
  const seen = new Set<number>()
  let run: _Slot_Structure_ | null = null
  // a new statement right after another, nothing kept between, one box with
  // it, as in a run
  let unit_Last: _Slot_Structure_ | null = null
  for (const member of members) {
    const node_Member = tree.nodes[member]!
    for (let index = node_Member.first_Leaf; index < node_Member.end_Leaf; index += 1) {
      const leaf = tree.leaves[index]!
      if (!leaves.has(index)) {
        run = null
        unit_Last = null
        continue
      }
      const unit = tree.nodes[leaf]!.isUnit ? leaf : unitOf(leaf, member)
      const node_Leaf = tree.nodes[leaf]!
      if (unit !== -1 && (matched[unit] ?? -1) === -1) {
        run = null
        if (seen.has(unit)) continue
        seen.add(unit)
        if (unit_Last !== null) {
          unit_Last.to = tree.nodes[unit]!.to
          continue
        }
        unit_Last = {
          side,
          from: tree.nodes[unit]!.from,
          to: tree.nodes[unit]!.to,
          key: `${key}.u${unit}`,
          kind
        }
        slots.push(unit_Last)
        continue
      }
      unit_Last = null
      const key_Run = unit === -1 ? `${key}.wrap` : `${key}.in${keyOf(unit)}`
      const kind_Run: _Kind_Slot_ = unit === -1 ? kind : "REPLACED"
      if (run !== null && run.key === key_Run) {
        run.to = node_Leaf.to
        continue
      }
      run = {
        side,
        from: node_Leaf.from,
        to: node_Leaf.to,
        key: key_Run,
        kind: kind_Run
      }
      slots.push(run)
    }
  }
  return slots
}

interface _Api___countsOf__Role_ {
  roles: Array<_Role_Leaf_>
  role: _Role_Leaf_
}

function countsOf__Role({
  roles,
  role
}: _Api___countsOf__Role_): Int32Array {
  const counts = new Int32Array(roles.length + 1)
  roles.forEach((role_Leaf, index) => {
    counts[index + 1] = counts[index]! + (role_Leaf === role ? 1 : 0)
  })
  return counts
}

interface _Api___shareOf__Unit_ {
  tree_Before: _Tree_Flat_
  tree_After: _Tree_Flat_
  roles: _Roles_Leaves_
  id_Before: number
  id_After: number
}

function shareOf__Unit({
  tree_Before,
  tree_After,
  roles,
  id_Before,
  id_After
}: _Api___shareOf__Unit_): number {
  const weigh = (
    tree: _Tree_Flat_,
    roles_Side: Array<_Role_Leaf_>,
    id: number
  ) => {
    const node = tree.nodes[id]!
    let weight_Own = 0
    let weight_Same = 0
    for (let index = node.first_Leaf; index < node.end_Leaf; index += 1) {
      const leaf = tree.leaves[index]!
      let unit = tree.nodes[leaf]!.parent
      while (unit !== id && unit >= 0 && !tree.nodes[unit]!.isUnit) unit = tree.nodes[unit]!.parent
      if (unit !== id) continue
      const weight = [...tree.nodes[leaf]!.text].length
      weight_Own += weight
      if (roles_Side[index] !== "CHANGED") weight_Same += weight
    }
    return {
      weight_Own,
      weight_Same
    }
  }
  const before = weigh(tree_Before, roles.before, id_Before)
  const after = weigh(tree_After, roles.after, id_After)
  const total = before.weight_Own + after.weight_Own
  return total === 0 ? 1 : (before.weight_Same + after.weight_Same) / total
}
