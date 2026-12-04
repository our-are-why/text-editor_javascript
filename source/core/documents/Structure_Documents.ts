export {
  type _Module_Structure_,
  type _Node_Structure_,
  type _Problem_Structure_,
  type _Api___readOf__Structure_,
  type _Reading_Structure_,
  type _Unit_Structure_,
  type _Kind_Unit_,
  type _Part_Unit_,
  type _Side_Part_,
  type _Role_Part_,
  readOf__Structure
}

interface _Module_Structure_ {
  treeOf: (text: string) => _Node_Structure_
  isUnit: (type: string) => boolean
  isNamed: (type: string) => boolean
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

interface _Reading_Structure_ {
  units: Array<_Unit_Structure_>
}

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
  return joinedOf__Separators({
    reading: unitsOf__Roles({
      tree_Before,
      tree_After,
      matching,
      roles
    }),
    text_Before,
    text_After
  })
}

interface _Api___joinedOf__Separators_ {
  reading: _Reading_Structure_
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
}: _Api___joinedOf__Separators_): _Reading_Structure_ {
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
      isNamed: module_Structure.isNamed(node.type)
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
    const parent_Before = tree_Before.nodes[id_Before]!.parent
    const parent_After = tree_After.nodes[id_After]!.parent
    if (parent_Before >= 0 && matching.before[parent_Before] === parent_After) continue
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
    isMovedAway[id] = isMovedAway[parent] === 1 || (id_After !== -1 && (matching.before[parent] === -1 || tree_After.nodes[id_After]!.parent !== matching.before[parent]))
      ? 1
      : 0
  }
  return isMovedAway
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
}: _Api___unitsOf__Roles_): _Reading_Structure_ {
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
