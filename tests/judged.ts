export {
  type _Case_Judged_,
  cases_Judged
}

// every change the user judged on doctor's own drawings, five rounds on
// 2026-12-05, each drawn as the verdicts settled it, in the markup
// tests/drawn.ts reads, ⟪K: … ⟫ round each box, K its kind, R replaced, I
// put in, D taken out, M moved: its id in the rounds, its file, what
// changed, what the user said, and the drawing either side. Where the
// user's verdict was yay, the drawing is doctor's own as it was judged;
// where it was kinda or nay, the drawing the user chose, sketched by hand
// and since built. The rules they gave are in notes/STRUCTURE.md
interface _Case_Judged_ {
  id: string
  file: string
  name: string
  verdict: string
  before: string
  after: string
}

const cases_Judged: Array<_Case_Judged_> = [
  {
    id: "01",
    file: "timer.js",
    name: "A callback in place of a function",
    verdict: "yay",
    before: "function sleep(ms, signal) {\n  return new Promise((resolve) => {\n    const timer = setTimeout(⟪R:resolve⟫, ms);\n  });\n}\n",
    after: "function sleep(ms, signal) {\n  return new Promise((resolve) => {\n    const timer = setTimeout(⟪R:() => {\n      listening.abort();\n      resolve();\n    }⟫, ms);\n  });\n}\n"
  },
  {
    id: "02",
    file: "cap.js",
    name: "Math.min round an expression",
    verdict: "yay in round 2, redrawn",
    before: "export function backoff(n) {\n  const delay = DELAY_MS * 2 ** (n - 1);\n  return ⟪R:delay + Math.random() * (delay / 2)⟫;\n}\n",
    after: "export function backoff(n) {\n  const delay = DELAY_MS * 2 ** (n - 1);\n  return ⟪R:Math.min(delay + Math.random() * (delay / 2), maxDelayMs)⟫;\n}\n"
  },
  {
    id: "03",
    file: "uncap.js",
    name: "Math.min taken away",
    verdict: "yay in round 2, redrawn",
    before: "export function backoff(n) {\n  const delay = DELAY_MS * 2 ** (n - 1);\n  return ⟪R:Math.min(delay + Math.random() * (delay / 2), maxDelayMs)⟫;\n}\n",
    after: "export function backoff(n) {\n  const delay = DELAY_MS * 2 ** (n - 1);\n  return ⟪R:delay + Math.random() * (delay / 2)⟫;\n}\n"
  },
  {
    id: "04",
    file: "options.js",
    name: "An option put in",
    verdict: "yay",
    before: "function listen(signal, onAbort) {\n  signal.addEventListener(\"abort\", onAbort, { once: true });\n}\n",
    after: "function listen(signal, onAbort) {\n  signal.addEventListener(\"abort\", onAbort, { once: true⟪I:, signal: done.signal⟫ });\n}\n"
  },
  {
    id: "05",
    file: "args.js",
    name: "An argument taken out",
    verdict: "yay",
    before: "function log(message) {\n  console.log(message⟪D:, Date.now()⟫);\n}\n",
    after: "function log(message) {\n  console.log(message);\n}\n"
  },
  {
    id: "06",
    file: "rename.js",
    name: "A rename",
    verdict: "yay",
    before: "function wait(ms) {\n  const ⟪R:done⟫ = new AbortController();\n  setTimeout(() => ⟪R:done⟫.abort(), ms);\n  return ⟪R:done⟫.signal;\n}\n",
    after: "function wait(ms) {\n  const ⟪R:listening⟫ = new AbortController();\n  setTimeout(() => ⟪R:listening⟫.abort(), ms);\n  return ⟪R:listening⟫.signal;\n}\n"
  },
  {
    id: "07",
    file: "errors.js",
    name: "An array made a name",
    verdict: "yay",
    before: "function giveUp(⟪R:lastError⟫, attempts) {\n  throw new AggregateError(⟪R:[lastError]⟫, `gave up after ${attempts} attempts`);\n}\n",
    after: "function giveUp(⟪R:errors⟫, attempts) {\n  throw new AggregateError(⟪R:errors⟫, `gave up after ${attempts} attempts`);\n}\n"
  },
  {
    id: "08",
    file: "block.js",
    name: "An if given a block",
    verdict: "yay in round 2, redrawn",
    before: "function start(ready, config, options) {\n  if (ready) startEngine(config, options);\n}\n",
    after: "function start(ready, config, options) {\n  if (ready) ⟪I:{⟫\n    startEngine(config, options);\n    ⟪I:log(\"started\");⟫\n  ⟪I:}⟫\n}\n"
  },
  {
    id: "09",
    file: "guard.js",
    name: "Two statements put in",
    verdict: "yay to two boxes in round 1; then, piloting, \"when there isnt any established ast node between new ast nodes... those new ast change boxes should unify/fuse into a singular one\", so one box",
    before: "function sleep(ms, signal) {\n  const timer = setTimeout(resolve, ms);\n}\n",
    after: "function sleep(ms, signal) {\n  ⟪I:if (signal?.aborted) return reject(signal.reason);\n  const started = Date.now();⟫\n  const timer = setTimeout(resolve, ms);\n}\n"
  },
  {
    id: "10",
    file: "abort.js",
    name: "A handler moved out to a name",
    verdict: "yay in round 2, redrawn",
    before: "function listen(signal, timer, reject) {\n  signal.addEventListener(\"abort\", ⟪R:() => {\n    clearTimeout(timer);\n    reject(signal.reason);\n  }⟫, { once: true });\n}\n",
    after: "function listen(signal, timer, reject) {\n  ⟪I:const onAbort = () => {\n    clearTimeout(timer);\n    reject(signal.reason);\n  };⟫\n  signal.addEventListener(\"abort\", ⟪R:onAbort⟫, { once: true });\n}\n"
  },
  {
    id: "11",
    file: "imports.ts",
    name: "Names added to an import",
    verdict: "yay in round 2, redrawn",
    before: "import {\n  textWith__Sources,\n  readOf__Structure,\n  type _Head_Document_\n} from \"../documents/index.ts\"\n",
    after: "import {\n  textWith__Sources,\n  ⟪I:piecesWith__Sources,\n  indexOf__Position,\n  type _Changes_Source_,⟫\n  readOf__Structure,\n  type _Head_Document_\n} from \"../documents/index.ts\"\n"
  },
  {
    id: "12",
    file: "condition.js",
    name: "A condition turned round",
    verdict: "yay",
    before: "function isUnreadable(changes) {\n  return changes.some((change) => change.kind ⟪R:!==⟫ \"REPLACE\" ⟪R:||⟫ change.within.length > 0);\n}\n",
    after: "function isUnreadable(changes) {\n  return changes.some((change) => change.kind ⟪R:===⟫ \"REPLACE\" ⟪R:&&⟫ change.within.length > 0);\n}\n"
  },
  {
    id: "13",
    file: "total.js",
    name: "A loop rewritten as a reduce",
    verdict: "yay",
    before: "function total(xs) {\n  ⟪R:let⟫ sum = ⟪R:0⟫;\n  ⟪D:for (const x of xs) sum += x;⟫\n  return sum;\n}\n",
    after: "function total(xs) {\n  ⟪R:const⟫ sum = ⟪R:xs.reduce((sum, x) => sum + x, 0)⟫;\n  return sum;\n}\n"
  },
  {
    id: "14",
    file: "fetch.js",
    name: "Several edits in one call",
    verdict: "yay",
    before: "async function load(⟪R:id⟫) {\n  return await fetchUser(⟪R:id⟫, { retries: ⟪R:3⟫ });\n}\n",
    after: "async function load(⟪R:userId⟫) {\n  return await fetchUser(⟪R:userId⟫, { retries: ⟪R:5⟫⟪I:, timeout: 1000⟫ });\n}\n"
  },
  {
    id: "15",
    file: "comment.js",
    name: "A comment reworded",
    verdict: "yay in round 2, redrawn",
    before: "// Retries a call until it succeeds.\nexport function retry(attempt) {\n  return attempt();\n}\n",
    after: "// Retries a ⟪I:flaky⟫ call⟪I:, backing off,⟫ until it succeeds ⟪I:or runs out of attempts⟫.\nexport function retry(attempt) {\n  return attempt();\n}\n"
  },
  {
    id: "16",
    file: "message.js",
    name: "A template's part changed",
    verdict: "yay",
    before: "function giveUp(errors, attempts) {\n  throw new AggregateError(errors, `gave up after ⟪R:${attempts} attempts⟫`);\n}\n",
    after: "function giveUp(errors, attempts) {\n  throw new AggregateError(errors, `gave up after ⟪R:${errors.length} attempt${errors.length === 1 ? \"\" : \"s\"}⟫`);\n}\n"
  },
  {
    id: "17",
    file: "report.js",
    name: "Statements pulled out into a function",
    verdict: "yay",
    before: "function report(rows) {\n  ⟪R:const total = rows.reduce((sum, row) => sum + row.amount, 0);\n  const average = total / rows.length;⟫\n  console.log(`total ${total}, average ${average}`);\n}\n",
    after: "function report(rows) {\n  ⟪R:const { total, average } = summaryOf(rows);⟫\n  console.log(`total ${total}, average ${average}`);\n}\n\n⟪I:function summaryOf(rows) {\n  const total = rows.reduce((sum, row) => sum + row.amount, 0);\n  const average = total / rows.length;\n  return { total, average };\n}⟫\n"
  },
  {
    id: "18",
    file: "order.js",
    name: "A statement moved, nothing else",
    verdict: "yay",
    before: "function start(config) {\n  validate(config);\n  ⟪M:log(\"starting\");⟫\n  connect(config);\n}\n",
    after: "function start(config) {\n  ⟪M:log(\"starting\");⟫\n  validate(config);\n  connect(config);\n}\n"
  },
  {
    id: "19",
    file: "queue.js",
    name: "A call moved and wrapped",
    verdict: "round 3: A preferred, B for now; read now as round 2, 18, read its like, the log moved, and the call wrapped where it stands, a move and a replacement apart",
    before: "function start(config) {\n  ⟪R:startEngine(config)⟫;\n  ⟪M:log(\"starting\");⟫\n  return config;\n}\n",
    after: "function start(config) {\n  ⟪M:log(\"starting\");⟫\n  ⟪R:queueMicrotask(() => startEngine(config))⟫;\n  return config;\n}\n"
  },
  {
    id: "19b",
    file: "queue2.js",
    name: "A call moved past two statements and wrapped",
    verdict: "round 3: B for now, the old statement taken out and the new put in, each whole; a move and a replacement later",
    before: "function start(config) {\n  ⟪D:startEngine(config);⟫\n  log(\"starting\");\n  log(\"waiting\");\n  return config;\n}\n",
    after: "function start(config) {\n  log(\"starting\");\n  log(\"waiting\");\n  ⟪I:queueMicrotask(() => startEngine(config));⟫\n  return config;\n}\n"
  },
  {
    id: "20",
    file: "blockedit.js",
    name: "An if given a block, an argument renamed inside",
    verdict: "yay",
    before: "function start(ready, config, ⟪R:options⟫) {\n  if (ready) startEngine(config, ⟪R:options⟫);\n}\n",
    after: "function start(ready, config, ⟪R:opts⟫) {\n  if (ready) ⟪I:{⟫\n    startEngine(config, ⟪R:opts⟫);\n    ⟪I:log(\"started\");⟫\n  ⟪I:}⟫\n}\n"
  },
  {
    id: "21",
    file: "try.js",
    name: "Statements put in a try",
    verdict: "round 3: yay; then a wrap, the try round the statements, so a whole replacement for this branch: \"the try catch example earlier should be replacement around the whole compund try catch block\"",
    before: "async function load(id) {\n  ⟪R:const user = await fetchUser(id);\n  return user;⟫\n}\n",
    after: "async function load(id) {\n  ⟪R:try {\n    const user = await fetchUser(id);\n    return user;\n  } catch (error) {\n    log(error);\n    return null;\n  }⟫\n}\n"
  },
  {
    id: "22",
    file: "params.js",
    name: "A parameter put in the middle",
    verdict: "yay",
    before: "function connect(host, port) {\n  return open(host, port);\n}\n\nconnect(\"localhost\", 8080);\n",
    after: "function connect(host, ⟪I:timeout,⟫ port) {\n  return open(host, port⟪I:, { timeout }⟫);\n}\n\nconnect(\"localhost\", ⟪I:5000,⟫ 8080);\n"
  },
  {
    id: "23",
    file: "arrow.js",
    name: "An arrow's body made a block",
    verdict: "round 3: yay",
    before: "const double = (x) => ⟪R:x * 2⟫;\n",
    after: "const double = (x) => ⟪I:{⟫\n  ⟪I:log(x);⟫\n  ⟪R:return x * 2;⟫\n⟪I:}⟫;\n"
  },
  {
    id: "24",
    file: "message.js",
    name: "A string's words changed",
    verdict: "round 4: A, by its words",
    before: "throw new Error(\"user ⟪R:not⟫ active\");\n",
    after: "throw new Error(\"user ⟪R:is no longer⟫ active\");\n"
  },
  {
    id: "25",
    file: "reorder.js",
    name: "Properties reordered",
    verdict: "round 3: yay; built with each comma changed round the move its own box, as round 3, 28, chose",
    before: "const limits = { a: 1, b: 2⟪D:,⟫ ⟪M:c: 3⟫ };\n",
    after: "const limits = { ⟪M:c: 3⟫⟪I:,⟫ a: 1, b: 2 };\n"
  },
  {
    id: "26",
    file: "types.ts",
    name: "Types given to a function",
    verdict: "round 4: A, ?: is type information",
    before: "function wait(ms, signal) {\n  return sleep(ms, signal);\n}\n",
    after: "function wait(ms⟪I:: number⟫, signal⟪I:?: AbortSignal⟫)⟪I:: Promise<void>⟫ {\n  return sleep(ms, signal);\n}\n"
  },
  {
    id: "27",
    file: "options.ts",
    name: "A field added, another's type widened",
    verdict: "yay",
    before: "interface Options {\n  retries: number;\n  delay: ⟪R:number⟫;\n}\n",
    after: "interface Options {\n  retries: number;\n  delay: ⟪R:number | (() => number)⟫;\n  ⟪I:signal?: AbortSignal;⟫\n}\n"
  },
  {
    id: "28",
    file: "config.json",
    name: "A value changed and a key put in",
    verdict: "round 3: B, the comma its own box",
    before: "{\n  \"retries\": ⟪R:3⟫,\n  \"delay\": 100\n}\n",
    after: "{\n  \"retries\": ⟪R:5⟫,\n  \"delay\": 100⟪I:,⟫\n  ⟪I:\"maxDelay\": 5000⟫\n}\n"
  },
  {
    id: "29",
    file: "package.json",
    name: "A list's item replaced by two",
    verdict: "yay",
    before: "{\n  \"files\": [\n    \"source\",\n    \"⟪R:scripts⟫\",\n    \"notes\"\n  ]\n}\n",
    after: "{\n  \"files\": [\n    \"source\",\n    \"⟪R:structures⟫\",\n    ⟪I:\"vscode\",⟫\n    \"notes\"\n  ]\n}\n"
  },
  {
    id: "30",
    file: "server.json",
    name: "A key renamed deep inside",
    verdict: "yay",
    before: "{\n  \"server\": {\n    \"port\": 8080,\n    \"⟪R:host⟫\": \"localhost\"\n  }\n}\n",
    after: "{\n  \"server\": {\n    \"port\": 8080,\n    \"⟪R:hostname⟫\": \"localhost\"\n  }\n}\n"
  },
  {
    id: "31",
    file: "intro.md",
    name: "A sentence given more words",
    verdict: "yay",
    before: "# Doctor\n\nDoctor shows each change an agent proposes, so you can accept it or send it back.\n",
    after: "# Doctor\n\nDoctor shows each change an agent proposes, ⟪I:boxed by what it does,⟫ so you can accept it⟪I:, revise it,⟫ or send it back.\n"
  },
  {
    id: "32",
    file: "install.md",
    name: "A list item put in, another edited",
    verdict: "yay",
    before: "## Install\n\n- Clone the repository.\n- Run `bun install`.\n- Run `bun run demo`.\n",
    after: "## Install\n\n- Clone the repository.\n- Run `bun install` ⟪I:once⟫.\n- Run `bun run demo`.\n⟪I:- Open the page it prints.⟫\n"
  },
  {
    id: "33",
    file: "start.md",
    name: "A heading renamed, a paragraph put in",
    verdict: "yay",
    before: "# Getting ⟪R:started⟫\n\nDoctor runs in your project's folder.\n",
    after: "# Getting ⟪R:going⟫\n\nDoctor runs in your project's folder.\n\n⟪I:It serves a page you open in VS Code.⟫\n"
  },
  {
    id: "34",
    file: "links.md",
    name: "A link's text and target changed",
    verdict: "round 3: agent's put in, as round 2 drew it",
    before: "See [the notes](notes/AGENT.md) for more.\n",
    after: "See [the ⟪I:agent's⟫ notes](notes/AGENT.md⟪I:#loop⟫) for more.\n"
  },
  {
    id: "35",
    file: "order.js",
    name: "A function moved and edited",
    verdict: "round 3: yay; the reading moves the other one, as true as round 2, 18, found",
    before: "function a() {\n  return compute(1, 2, ⟪R:3⟫);\n}\n\n⟪M:function b() {\n  return 2;\n}⟫\n",
    after: "⟪M:function b() {\n  return 2;\n}⟫\n\nfunction a() {\n  return compute(1, 2, ⟪R:4⟫);\n}\n"
  },
  {
    id: "36",
    file: "guard.js",
    name: "A statement put in an if",
    verdict: "round 3: yay; then a wrap, the if round the statement, a lowering, so a whole replacement for this branch",
    before: "function start(ready, config) {\n  ⟪R:startEngine(config);⟫\n}\n",
    after: "function start(ready, config) {\n  ⟪R:if (ready) {\n    startEngine(config);\n  }⟫\n}\n"
  },
  {
    id: "37",
    file: "switch.js",
    name: "A case put in a switch",
    verdict: "round 3: yay",
    before: "function size(kind) {\n  switch (kind) {\n    case \"small\": return 1;\n    case \"large\": return 3;\n  }\n}\n",
    after: "function size(kind) {\n  switch (kind) {\n    case \"small\": return 1;\n    ⟪I:case \"medium\": return 2;⟫\n    case \"large\": return 3;\n  }\n}\n"
  },
  {
    id: "38",
    file: "result.js",
    name: "A value moved out to a name",
    verdict: "round 3: yay, the declaration and the log two boxes; then, piloting, \"when there isnt any established ast node between new ast nodes... those new ast change boxes should unify/fuse into a singular one\", so one box",
    before: "function run(x) {\n  return ⟪R:compute(x)⟫;\n}\n",
    after: "function run(x) {\n  ⟪I:const result = compute(x);\n  log(result);⟫\n  return ⟪R:result⟫;\n}\n"
  },
  {
    id: "39",
    file: "arrow2.js",
    name: "An arrow's block made an expression",
    verdict: "round 3: yay",
    before: "const double = (x) => ⟪D:{⟫\n  ⟪D:log(x);⟫\n  ⟪R:return x * 2;⟫\n⟪D:}⟫;\n",
    after: "const double = (x) => ⟪R:x * 2⟫;\n"
  },
  {
    id: "40",
    file: "steps.md",
    name: "List items reordered",
    verdict: "round 3: yay; the reading moves the other one, as true as round 2, 18, found",
    before: "## Install\n\n- Clone the repository.\n⟪M:- Run `bun install`.⟫\n- Copy the example config.\n- Run `bun run demo`.\n",
    after: "## Install\n\n- Clone the repository.\n- Copy the example config.\n⟪M:- Run `bun install`.⟫\n- Run `bun run demo`.\n"
  },
  {
    id: "41",
    file: "keys.json",
    name: "Keys reordered",
    verdict: "round 3: yay; built with each comma changed round the move its own box, as round 3, 28, chose",
    before: "{\n  \"retries\": 3⟪D:,⟫\n  ⟪M:\"delay\": 100⟫\n}\n",
    after: "{\n  ⟪M:\"delay\": 100⟫⟪I:,⟫\n  \"retries\": 3\n}\n"
  },
  {
    id: "42",
    file: "chain.js",
    name: "A call chained on",
    verdict: "round 3: .map(format) new only",
    before: "const names = users.filter(isActive);\n",
    after: "const names = users.filter(isActive)⟪I:.map(format)⟫;\n"
  },
  {
    id: "43",
    file: "await.js",
    name: "An await put in",
    verdict: "round 3: await new only",
    before: "async function load(id) {\n  const user = fetchUser(id);\n  return user;\n}\n",
    after: "async function load(id) {\n  const user = ⟪I:await⟫ fetchUser(id);\n  return user;\n}\n"
  },
  {
    id: "44",
    file: "message.js",
    name: "A word put in a string",
    verdict: "round 3: was new only",
    before: "throw new Error(\"user not found\");\n",
    after: "throw new Error(\"user ⟪I:was⟫ not found\");\n"
  },
  {
    id: "45",
    file: "title.md",
    name: "A word put in a heading",
    verdict: "round 3: yay",
    before: "# Getting started\n\nDoctor runs in your project's folder.\n",
    after: "# Getting started⟪I: quickly⟫\n\nDoctor runs in your project's folder.\n"
  },
  {
    id: "46",
    file: "kind.ts",
    name: "A member put in a union",
    verdict: "round 3: yay",
    before: "type Kind = \"A\" | \"B\";\n",
    after: "type Kind = \"A\" | \"B\"⟪I: | \"C\"⟫;\n"
  },
  {
    id: "47",
    file: "files.json",
    name: "An item taken out of a list",
    verdict: "round 3: yay",
    before: "{\n  \"files\": [\n    \"source\",\n    ⟪D:\"scripts\",⟫\n    \"notes\"\n  ]\n}\n",
    after: "{\n  \"files\": [\n    \"source\",\n    \"notes\"\n  ]\n}\n"
  },
  {
    id: "48",
    file: "default.js",
    name: "A parameter given a default",
    verdict: "round 4: A",
    before: "function wait(ms) {\n  return sleep(ms);\n}\n",
    after: "function wait(ms⟪I: = 1000⟫) {\n  return sleep(ms);\n}\n"
  },
  {
    id: "49",
    file: "emphasis.md",
    name: "A word made bold",
    verdict: "round 3: a replacement, a wrap in meaning; round 5: the whole replacement or the pieces put in, either for now; a wrap, a whole replacement for this branch, Markdown's module giving its wraps nodes",
    before: "Doctor gives a ⟪R:quick⟫ start.\n",
    after: "Doctor gives a ⟪R:**quick**⟫ start.\n"
  },
  {
    id: "50",
    file: "comment.js",
    name: "A comment put above a function",
    verdict: "round 3: yay",
    before: "function wait(ms) {\n  return sleep(ms);\n}\n",
    after: "⟪I:// Waits ms milliseconds, then resolves.⟫\nfunction wait(ms) {\n  return sleep(ms);\n}\n"
  },
  {
    id: "51",
    file: "negate.js",
    name: "A condition negated",
    verdict: "round 4: yay",
    before: "if (ready) start();\n",
    after: "if (⟪I:!⟫ready) start();\n"
  },
  {
    id: "52",
    file: "clause.js",
    name: "A clause added to a condition",
    verdict: "round 4: yay",
    before: "if (ready) start();\n",
    after: "if (ready⟪I: && !stopped⟫) start();\n"
  },
  {
    id: "53",
    file: "double.js",
    name: "A value doubled",
    verdict: "round 4: yay",
    before: "return delay;\n",
    after: "return delay⟪I: * 2⟫;\n"
  },
  {
    id: "54",
    file: "date.js",
    name: "new put before a call",
    verdict: "round 4: yay",
    before: "const now = Date();\n",
    after: "const now = ⟪I:new ⟫Date();\n"
  },
  {
    id: "55",
    file: "spread.js",
    name: "An argument spread",
    verdict: "round 4: yay",
    before: "run(task, args);\n",
    after: "run(task, ⟪I:...⟫args);\n"
  },
  {
    id: "56",
    file: "config.ts",
    name: "A type asserted",
    verdict: "round 4: yay",
    before: "const config = JSON.parse(text);\n",
    after: "const config = JSON.parse(text)⟪I: as Config⟫;\n"
  },
  {
    id: "57",
    file: "string.js",
    name: "A value wrapped in a call",
    verdict: "round 4: a wrap; round 5: drawn as one replacement for now",
    before: "label.textContent = ⟪R:value⟫;\n",
    after: "label.textContent = ⟪R:String(value)⟫;\n"
  },
  {
    id: "58",
    file: "link.md",
    name: "Words made a link",
    verdict: "round 4: a wrap; round 5: either for now; a wrap, a whole replacement for this branch, Markdown's module giving its wraps nodes",
    before: "Read ⟪R:the notes⟫ first.\n",
    after: "Read ⟪R:[the notes](notes.md)⟫ first.\n"
  },
  {
    id: "59",
    file: "code.md",
    name: "Words made code",
    verdict: "round 4: a wrap; round 5: either for now; a wrap, a whole replacement for this branch, Markdown's module giving its wraps nodes",
    before: "Then run ⟪R:bun install⟫.\n",
    after: "Then run ⟪R:`bun install`⟫.\n"
  },
  {
    id: "60",
    file: "list.json",
    name: "A value made a list",
    verdict: "round 4: a wrap; round 5: drawn as one replacement for now",
    before: "{\n  \"files\": ⟪R:\"source\"⟫\n}\n",
    after: "{\n  \"files\": ⟪R:[\"source\"]⟫\n}\n"
  },
  {
    id: "61",
    file: "generic.ts",
    name: "A type given an argument",
    verdict: "round 4: yay",
    before: "function wait(ms: number): Promise {\n  return sleep(ms);\n}\n",
    after: "function wait(ms: number): Promise⟪I:<void>⟫ {\n  return sleep(ms);\n}\n"
  },
  {
    id: "70",
    file: "terms.js",
    name: "Terms grouped round a new clause",
    verdict: "round 6: \"actually just a replacement/wrap for (((parent.kind ... parent))\", the term before them kept",
    before: "const isUnsaved = (key, parent) => {\n  return key === \"reading\" || (key === \"on\" && ⟪R:(parent.kind === \"CHANGE\" || parent.kind === \"SOURCE\") && \"source\" in parent⟫)\n}\n",
    after: "const isUnsaved = (key, parent) => {\n  return key === \"reading\" || (key === \"on\" && ⟪R:(((parent.kind === \"CHANGE\" || parent.kind === \"SOURCE\") && \"source\" in parent) || (\"index\" in parent && \"over\" in parent))⟫)\n}\n"
  },
  {
    id: "71",
    file: "documents.js",
    name: "Two statements merged into one call",
    verdict: "round 6: \"const documents statement is replace with const opened statement and documents.handle is removed\"",
    before: "const ⟪R:documents⟫ = ⟪R:new Documents({\n  model: {\n    a: []\n  },\n  observers: []\n})⟫\n⟪D:documents.handle({\n  kind: \"OPEN\",\n  text⟫\n})\n",
    after: "const ⟪R:opened⟫ = ⟪R:after({\n  model: {\n    a: []\n  },\n  command: {\n    kind: \"OPEN\",\n    text\n  }⟫\n})\n"
  },
  {
    id: "35b",
    file: "order2.js",
    name: "A function moved past two others and edited",
    verdict: "round 6: nay to the move cut round its edit; \"the move change box around the whole function block.. with the replacement nested embedded within it\", drawn so by doctor's own reading, whether an agent says the move or not",
    before: "⟪M:function a() {\n  return compute(1, 2, ⟪R:3⟫);\n}⟫\n\nfunction b() {\n  return 2;\n}\n\nfunction c() {\n  return 3;\n}\n",
    after: "function b() {\n  return 2;\n}\n\nfunction c() {\n  return 3;\n}\n\n⟪M:function a() {\n  return compute(1, 2, ⟪R:4⟫);\n}⟫\n"
  }
]
