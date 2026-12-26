---
name: frontend-at-scale
description: Structure, code rules, performance budgets, automated gates and delivery habits for a large frontend application that many people and coding agents change at once. Use when starting or restructuring a frontend, adding a module, page, component, hook or request file, deciding where a file goes or what to name it, reviewing frontend code, fixing slow pages or bundle size, designing loading states, setting up lint, dependency, structure or budget checks, rebuilding a legacy UI, or reporting and verifying frontend work. Examples use React and TypeScript, but the structure, performance, gate, migration and delivery rules apply to any component framework. Not for backend code, one-off scripts or static marketing pages.
---

# Frontend at scale

Rules for a frontend that must stay findable, reviewable and fast while many people and
agents change it. Each rule came from a real mistake on a large production application
rebuilt from a legacy UI; the reason is given so you can judge edge cases yourself.

Examples use the reference stack: Vite, React 19 with the React Compiler, TanStack Router
and Query, react-hook-form with zod, Biome, dependency-cruiser, Vitest. On another stack
keep the rule and swap the tool. The rules are about boundaries, names, budgets and
proof, not about a library. Only [references/react-rules.md](references/react-rules.md)
is React-specific.

## First, look at the repo you are in

1. Read the project's own `AGENTS.md` / `CLAUDE.md` and structure docs. A project rule
   beats this skill.
2. Find the best-kept part of the repo (often the design-system package). When two parts
   disagree, the better one is the convention. Never copy a bad layout 300 times because
   "that is how the module was": say it is bad and fix the layout first.
3. Before adding a file, list the folder you are adding to. If it is already a flat pile,
   stop and raise it.
4. Use what exists first. Reuse existing pipelines, scripts and components before
   proposing new ones, and do not create tickets, branches or tools the owner did not
   ask for.

## The twelve rules that matter most

1. **Layers import one way:** `app → modules → shared → core → design system`. No cycles.
2. **A module is a feature, never a role.** `clients`, `billing`, `reports`; never
   `admin-*`, `owner`, `staff`. Who may see something is a capability check, so opening a
   feature to a new audience changes an access rule, not file paths.
3. **One folder per component and per page:** `Name/Name.tsx`, `Name.test.tsx`,
   `Name.stories.tsx`, `index.ts`. Never loose files in `components/` or `pages/`.
4. **Fixed segments inside a module:** `pages`, `components`, `model`, `api`, `hooks`,
   `test`. No `utils`, `helpers`, `common`, `misc`, `types.ts`.
5. **Import a folder through its `index.ts`,** another module only through its root
   index. No group-level barrels, never `export *`, never a page in a module index.
6. **Server data through the query library only;** each request is defined once, with its
   key, in the module's `api/`. No fetch in components or effects.
7. **Effects are for the outside world,** not for reacting to props, state or clicks.
8. **Generic UI lives in the design system.** A second copy of a confirm dialog, row
   menu, status badge, paged table or export button is a defect. Search first.
9. **Performance is a budget with a check,** not a hope: first load, the signed-in shell
   and page chunks are measured in the build and fail it when they grow.
10. **Every screen has a loader shaped like its content,** an empty state and an error
    state. No blank area, no jump when data arrives.
11. **Tests assert behaviour:** what the user sees and what request is sent. A test that
    cannot fail for a real reason is noise. A fix ships with a test seen failing first,
    and no test reads the real clock.
12. **Every rule a tool can check is checked by a tool,** with a ratchet for old code.
    A rule that lives only in a document will be broken.

## Where does this file go

1. Looks and interaction only, no requests, no product words → design system.
2. Used by several features and knows the product → `shared/<topic>/`.
3. One feature only → that module: a route screen → `pages/`; a piece of a screen →
   `components/<group>/`; types, schemas, pure logic → `model/`; requests, query options,
   keys → `api/`; a hook joining them → `hooks/`; fixtures and fakes → `test/`.

## References (read the one the task needs)

| File | Read it when |
|---|---|
| [references/structure.md](references/structure.md) | Creating or moving files, naming things, adding a module, page or component, deciding folder depth or when to split |
| [references/react-rules.md](references/react-rules.md) | Writing or reviewing React components, hooks, effects, state, forms, data fetching, types |
| [references/performance.md](references/performance.md) | Bundle size, slow pages, code splitting, lazy loading, data loading, large tables, loaders and layout shift |
| [references/code-quality.md](references/code-quality.md) | Writing less, modern JavaScript and TypeScript, which platform features are safe to use, time complexity, async code, names and comments |
| [references/scalability.md](references/scalability.md) | Heavy traffic and long sessions: caching static files, request budgets, backoff, deploys while people use the app, large data, observability |
| [references/error-handling.md](references/error-handling.md) | Error boundaries, failed and refused requests, retries, expired sessions, what an error message says |
| [references/security.md](references/security.md) | Rendering untrusted content, tokens and storage, access checks, third-party scripts, dependencies, what must never reach the URL or logs |
| [references/accessibility.md](references/accessibility.md) | Building or reviewing anything a person operates: forms, dialogs, tables, focus, keyboard, contrast |
| [references/testing.md](references/testing.md) | Writing or reviewing tests, deciding whether a test is worth having, testing a build as a real user in a browser |
| [references/gates.md](references/gates.md) | Setting up or changing lint, dependency, structure, rule and budget checks, ratchets, CI steps |
| [references/migration-and-parity.md](references/migration-and-parity.md) | Rebuilding a legacy UI, comparing old and new per role and per field, keeping two UIs in step, large restructures |
| [references/delivery.md](references/delivery.md) | Reporting work, verifying, commits, merges, review, working with several agents |

## Starter files (copy and adapt)

| File | What it is |
|---|---|
| [assets/dependency-cruiser.starter.mjs](assets/dependency-cruiser.starter.mjs) | Layer, boundary and segment import rules |
| [assets/structure-check.mjs](assets/structure-check.mjs) | Folder-shape check: one folder per component and page, index files, banned names, role words, depth and size limits |
| [assets/ratchet-check.mjs](assets/ratchet-check.mjs) | Banned-pattern and ratchet check with a baseline that only goes down |
| [assets/bundle-budget.mjs](assets/bundle-budget.mjs) | Gzip budget for the entry and its static imports, read from the Vite manifest |

## How to apply this to an existing codebase

1. **Measure before proposing.** Count files per folder, depth, file sizes, role words in
   names, raw HTML elements, effects, role comparisons, chunk sizes. Numbers end
   arguments.
2. **Research before ruling, then say what is house convention.** Cite the primary source
   for a pattern (framework docs, the router or query docs, the bundler's performance
   guide). Say plainly which numbers are your own choice.
3. **Write the rule, then the check, then move the code.** Add the check with a ratchet
   so old code is tolerated and new code is not.
4. **Moves and real edits never share a commit.** A move commit changes paths only and is
   proven by: same exports, same chunks, same test counts.
5. **Document the rule where the code is,** linked from the agent instruction files, with
   the reason and the name of the check that enforces it.
