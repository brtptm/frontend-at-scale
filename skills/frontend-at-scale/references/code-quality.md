# Code quality: short, modern, efficient

Good code reads as if one careful engineer wrote all of it: the shortest clear solution,
the platform's own features, the right data structure, and nothing left over.

## Contents
1. Write less
2. Read like the code around it
3. Modern JavaScript and TypeScript
4. Choosing what is safe to use
5. Time and space complexity
6. Async code
7. Names, comments and types
8. Before calling it done
9. Sources

## 1. Write less

1. **Look for what exists before writing anything:** a design-system component, a shared
   helper, a platform API, a function two files away. The best change often adds no new
   function.
2. **Solve the problem asked.** No options nobody requested, no configuration for a
   second case that does not exist, no abstraction with one caller.
3. **Abstract on the third use, not the first.** Two similar blocks are cheaper than the
   wrong shared helper.
4. **Delete what the change makes unused:** imports, props, branches, files, tests of
   removed behaviour. No commented-out code; version control remembers.
5. **Return early.** Guard clauses beat nested `if` blocks.
6. **Derive, do not store.** A value computable from props or state is a `const`, not
   another state variable kept in step by hand.
7. **A table beats a chain.** Replace a long `if`/`switch` over a key with an object or
   `Map` lookup.
8. **A function does one thing at one level.** If it needs section comments, it is
   several functions.
9. **Short is not the goal; clear is.** No nested ternaries, no clever one-liner that
   needs a comment to decode.

## 2. Read like the code around it

1. **Match the file you are in:** its naming, error style, import order, test style.
   Consistency beats your preference.
2. **One way to do each thing in the codebase.** Do not introduce a second date library,
   fetch wrapper or state pattern.
3. **The diff holds only what the task needs.** No drive-by reformatting or renames mixed
   into a behaviour change.
4. **No leftovers:** debug output, `TODO` without an owner, placeholder text, an unused
   parameter "for later".

## 3. Modern JavaScript and TypeScript

Prefer the language and platform over a helper library or a hand-written loop.

| Instead of | Use |
|---|---|
| `a && a.b && a.b.c`, `x !== null && x !== undefined ? x : d` | `a?.b?.c`, `x ?? d`, `x ??= d` |
| `arr[arr.length - 1]` | `arr.at(-1)` |
| `[...arr].sort()`, `[...arr].reverse()`, copy then assign an index | `arr.toSorted()`, `arr.toReversed()`, `arr.with(i, v)`, `arr.toSpliced()` |
| `reduce` to build groups | `Object.groupBy(items, (item) => item.status)`, `Map.groupBy` |
| `reduce` to build an object from pairs | `Object.fromEntries(pairs)` |
| `JSON.parse(JSON.stringify(x))` | `structuredClone(x)` |
| `obj.hasOwnProperty(k)` | `Object.hasOwn(obj, k)` |
| `arr.indexOf(x) !== -1`, `filter(...)[0]` | `arr.includes(x)`, `arr.find(...)`, `arr.findLast(...)` |
| `map(...).flat()` | `flatMap(...)` |
| hand-built query strings and URL parsing | `URL`, `URLSearchParams` |
| a date or number formatting library for display | `Intl.DateTimeFormat`, `Intl.NumberFormat`, `Intl.RelativeTimeFormat`, `Intl.ListFormat` |
| a `setTimeout` plus controller for a request timeout | `AbortSignal.timeout(ms)`, `AbortSignal.any([...])` |
| a hand-rolled id | `crypto.randomUUID()` |
| a debounced scroll or resize handler measuring layout | `IntersectionObserver`, `ResizeObserver` |
| a JavaScript dialog, tooltip position or sticky header | `<dialog>`, the Popover API, CSS `position: sticky`, container queries |
| string concatenation | template literals |
| `function` plus `.bind(this)`, `arguments` | arrow functions, rest parameters |
| `var`, mutable `let` reassigned once | `const` |
| `Promise.all` when one failure should not lose the rest | `Promise.allSettled` |

TypeScript:

- `satisfies` to check a literal against a type without widening it.
- Discriminated unions with an exhaustive `switch` (a `never` check) instead of optional
  fields and flags.
- `as const` objects instead of enums; `unknown` narrowed by a parser instead of `any`.
- Derive types from one source (`z.infer`, `typeof`, `ReturnType`, generated API types);
  do not write the same shape twice.
- `readonly` for inputs a function must not change.

Do not mutate arguments or shared data. The non-mutating array methods above exist for
this.

## 4. Choosing what is safe to use

1. **Use features that are Baseline "widely available"** without thinking: supported by
   every major browser for at least two and a half years.
2. **A "newly available" feature needs a check** against the browsers the project
   supports, written in its `browserslist` or build target. If it is not covered, add
   a polyfill on purpose or wait.
3. **A feature that is not Baseline is not used** in product code without a fallback.
4. **Let the build target decide syntax;** do not hand-write old syntax "to be safe".
5. **Before adding a dependency, check whether the platform already does it.** Each
   dependency is bytes, an update burden and a security surface. Check its size and
   whether it tree-shakes.

## 5. Time and space complexity

Most frontend slowness is an accidental quadratic loop over data that grew.

1. **Know the size.** Ten items need nothing clever. A list that can reach ten thousand
   needs the right structure from the start.
2. **Look up with a `Map` or `Set`, not a scan.** `includes` or `find` inside a loop or a
   `map` is O(n²); build the `Map` once and each lookup is O(1).

   ```ts
   // O(n × m): scans users for every order
   const rows = orders.map((order) => ({ ...order, user: users.find((u) => u.id === order.userId) }));

   // O(n + m)
   const userById = new Map(users.map((user) => [user.id, user]));
   const rows = orders.map((order) => ({ ...order, user: userById.get(order.userId) }));
   ```

3. **Do not rebuild an accumulator on every step.** Spreading inside `reduce`
   (`{ ...acc, [key]: value }`) copies the whole object each time: O(n²). Mutate a local
   accumulator, or use `Object.fromEntries` / `Object.groupBy`.
4. **One pass when one pass will do.** A chain of `filter().map().filter()` over a large
   list allocates an array per step; fine for a hundred rows, worth one loop for a
   hundred thousand.
5. **Sort once, not per render and not per comparison.** Create an `Intl.Collator` or
   formatter once and reuse it; constructing one per cell is the slow part.
6. **Unique values with a `Set`:** `[...new Set(values)]`, not `filter` with `indexOf`.
7. **Stop early:** `some`, `every`, `find` end at the first answer; `forEach` and `filter`
   do not.
8. **Work in the right place.** Filtering, sorting and totals over a large set belong on
   the server; the browser gets a page.
9. **Avoid layout thrash.** Reading layout (`offsetHeight`, `getBoundingClientRect`)
   after writing styles in a loop forces a layout per iteration. Read first, then write.
10. **Do not optimise what is not slow.** Measure with the profiler; say the before and
    after. Clarity wins when the list is small.

## 6. Async code

1. **Independent work runs together:** `await Promise.all([a(), b()])`, not two awaits in
   a row.
2. **No `await` in a loop** unless order matters; map to promises and await them, with a
   concurrency limit for large sets.
3. **Every promise is awaited, returned or handled.** A floating promise loses its error.
4. **Pass the abort signal** so abandoned work stops.
5. **`async` functions throw; they do not return error codes.** Handle the failure where
   something can be done about it.

## 7. Names, comments and types

1. **A name says what the thing is,** in the words of the product. No `data`, `info`,
   `temp`, `handleStuff`, no abbreviations a new reader must guess.
2. **Booleans read as questions** (`isOpen`, `hasAccess`, `canEdit`); functions as verbs.
3. **A comment explains why, never what.** If a comment restates the line, delete it. If
   the code needs a "what" comment, rename or extract until it does not.
4. **No comments that narrate the change** ("added check", "fixed bug", "new helper");
   that is the commit message's job.
5. **Types carry the rules:** make an impossible state unrepresentable instead of
   checking for it at run time.
6. **Constants have names.** A bare `86400000` or `'pending'` repeated in three files is
   a bug waiting for the fourth.

## 8. Before calling it done

- Could this be shorter without being less clear?
- Did I reuse what exists, or write a second copy?
- Is anything now unused?
- Is there a loop inside a loop over data that can grow?
- Does every new API work in the browsers the project supports?
- Would a reviewer be able to tell which lines I wrote from the lines around them?

## 9. Sources

- Baseline (which web features are safe to use): <https://web.dev/baseline>
- Baseline on MDN: <https://developer.mozilla.org/en-US/docs/Glossary/Baseline/Compatibility>
- `Object.groupBy`: <https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Object/groupBy>
- `Array.prototype.toSorted`: <https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Array/toSorted>
- `structuredClone`: <https://developer.mozilla.org/en-US/docs/Web/API/Window/structuredClone>
- `AbortSignal.timeout`: <https://developer.mozilla.org/en-US/docs/Web/API/AbortSignal/timeout_static>
- `Intl`: <https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Intl>
- `Map`: <https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Map>
- Popover API: <https://developer.mozilla.org/en-US/docs/Web/API/Popover_API>
- TypeScript `satisfies`: <https://www.typescriptlang.org/docs/handbook/release-notes/typescript-4-9.html>
- TypeScript narrowing and exhaustiveness: <https://www.typescriptlang.org/docs/handbook/2/narrowing.html>
- Avoid layout thrashing: <https://web.dev/articles/avoid-large-complex-layouts-and-layout-thrashing>
- Google engineering practices, what to look for in a review: <https://google.github.io/eng-practices/review/reviewer/looking-for.html>
- You Might Not Need an Effect: <https://react.dev/learn/you-might-not-need-an-effect>
