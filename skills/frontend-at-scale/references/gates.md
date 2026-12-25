# Automated gates

A rule that lives only in a document will be broken, usually by the next person in a
hurry. Every rule a tool can check gets a check; the rest are named as review-only so the
reviewer knows they are the check.

## One command

One script runs everything and CI runs the same script:

```
verify = generate API types → lint → structure → rules → colours → dependencies
         → duplication → typecheck → tests → build → first-load budget
```

- **Generation comes first.** Anything that reads a generated, gitignored file must run
  after the generator. A real first CI build failed with 187 unresolved imports because
  the structure check ran before the API types existed; every local machine already had
  the file.
- The command stops at the first failing step. A red test means build and budget never
  ran: say so, or run them separately.
- Judge by exit code, never by reading a log summary. A tool that condenses output can
  hide lint errors.
- Split the command into named parts (`verify:static`, `test`, `verify:build`) so CI can
  run tests in parallel shards while `verify` stays one command locally. Add a test that
  fails if the CI parts stop adding up to `verify`.

## The checks

| Check | Tool | What it holds |
|---|---|---|
| Lint and format | Biome or ESLint | Language and React rules, no `any`, hook rules, complexity |
| Structure | a script over the file tree | Folder shape, names, depth, counts, file size, raw elements, index exports |
| Code rules | a script over source text | Banned patterns and ratchets (below) |
| Dependencies | dependency-cruiser | Layer direction, no cycles, no orphans, module boundaries |
| Duplication | jscpd | Copy and paste above a threshold |
| Brand rules | a script | Banned colours and raw colour values |
| Types | `tsc --noEmit` | |
| Tests | Vitest or Jest | |
| Budget | a script over the build output | First-load size in gzip |

## Banned and ratchet rules

A rule script has two kinds of rule:

- **Banned:** the pattern must not appear, except in files the script names. Adding a file
  to an allow-list needs a reviewer.
- **Ratchet:** old code still has the pattern. The count per rule is stored in a baseline
  file and may only go down. A change that adds one fails. An `--update` flag lowers the
  numbers and refuses to raise them.

This lets you turn a rule on today in a codebase with a thousand old violations. Never
raise a baseline, lower a severity, add an ignore comment or add an allow-list entry to
make a change pass. If a rule is wrong for a real case, raise it in review.

Useful patterns to ban or ratchet: `useEffect`, manual memoization under a compiler,
`forwardRef`, inline `queryKey`/`queryFn`, `fetch` outside the api layer, storage outside
core, role comparisons and role flags, `window.location` assignment, `as unknown as`,
ignore comments, inline styles, `TODO`, vague file names, raw `<iframe>`, test-id queries,
class and style assertions in tests, files with many mocks or many `useState` calls.

A working starting point is [assets/ratchet-check.mjs](../assets/ratchet-check.mjs), and
[assets/structure-check.mjs](../assets/structure-check.mjs) for the folder rules.

## Self-tests for the checks

A check script is code and can rot. Give each a self-test that builds a small bad tree
and asserts the check fails on it, and run that in `verify` too. A check that silently
passes everything is worse than no check.

## Dependency rules

Start from [assets/dependency-cruiser.starter.mjs](../assets/dependency-cruiser.starter.mjs).

- Every rule is an error. Old violations go in a known-violations file that only shrinks.
- Layer rules: core is the foundation, shared does not import modules, modules do not
  import the shell, the design system is standalone.
- Boundary rules: another module only through its index; shell code only through module
  indexes.
- Segment rules: `model` is pure, `api` has no UI, hooks import no component, nothing
  imports a page, shipped code imports no test helper.
- Reachability rules: a file nothing reaches from an entry is dead and fails.

After moving folders, a path-keyed baseline needs a "moved" mode that compares counts per
rule, because every path changed.

## CI

- **A clean-room check starts from a real clone** with no gitignored files copied in:
  install with a frozen lockfile, then `verify`.
- If the slowest step is the test suite, shard it with the runner's own shard flag and
  keep the static checks in one step. Measure, then record the numbers next to the
  setting. One suite went from 53 minutes in one step to four shards of 7 to 9 minutes.
- A hash-based shard split is uneven; expect a spread and size for the slowest.
- A larger runner costs more per minute; state the cost beside the size.
- Read every step of a build, not the first page of a tool's output. A failed step can be
  the thirteenth. In a fail-fast group, many stopped steps mean one step failed: find it.
- A flaky test that is not yours is still a red build: identify it by name, show it fails
  on the base branch too, and rerun; do not "fix" unrelated code.

## Budgets

- Set a first-load budget for the signed-out entry and check it in `verify`
  ([assets/bundle-budget.mjs](../assets/bundle-budget.mjs)); add a second one for the
  signed-in shell. Details in [performance.md](performance.md).
- Do not add to a barrel something the sign-in path imports.
- Before and after any lazy-loading or dependency change, compare chunk counts and sizes.
