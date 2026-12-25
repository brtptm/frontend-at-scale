# frontend-at-scale

An agent skill for large frontend applications: structure, code rules, performance
budgets, automated gates and delivery habits that keep a codebase findable, reviewable
and fast while many people and coding agents change it at once.

Every rule carries its reason. Most came from a real mistake made while rebuilding a
large production application, and each one says which tool can check it, because a rule
that lives only in a document gets broken.

## What is inside

| File | What it covers |
|---|---|
| [`SKILL.md`](skills/frontend-at-scale/SKILL.md) | When to use it, the twelve rules that matter most, where a file goes, how to apply it to an existing codebase |
| [`structure.md`](skills/frontend-at-scale/references/structure.md) | Layers, feature modules (never named for a role), capability-based access, one folder per component and page, index and import rules, naming, depth and size limits |
| [`react-rules.md`](skills/frontend-at-scale/references/react-rules.md) | Components, effects, server data, state, forms, types and safety, code hygiene, UI behaviour |
| [`performance.md`](skills/frontend-at-scale/references/performance.md) | Measuring, budgets, what leaks into the first load, code splitting and lazy loading with examples, data loading, large screens, loaders and layout shift |
| [`code-quality.md`](skills/frontend-at-scale/references/code-quality.md) | Writing less, modern JavaScript and TypeScript, which platform features are safe to use, time complexity, async code, names and comments |
| [`scalability.md`](skills/frontend-at-scale/references/scalability.md) | Heavy traffic and long sessions: caching static files, request budgets, backoff, deploys while people use the app, large data, observability |
| [`error-handling.md`](skills/frontend-at-scale/references/error-handling.md) | Error boundaries, failed and refused requests, retries, expired sessions, what a message says |
| [`security.md`](skills/frontend-at-scale/references/security.md) | Untrusted content, tokens and storage, access checks, third-party scripts, dependencies |
| [`accessibility.md`](skills/frontend-at-scale/references/accessibility.md) | Names, keyboard, focus, target size, contrast, announcements, and how each is checked |
| [`testing.md`](skills/frontend-at-scale/references/testing.md) | What deserves a test, behaviour over implementation, testing a build as a real user |
| [`gates.md`](skills/frontend-at-scale/references/gates.md) | One verify command, banned and ratchet rules, dependency rules, CI shards, budgets |
| [`migration-and-parity.md`](skills/frontend-at-scale/references/migration-and-parity.md) | Rebuilding a legacy UI: parity per role and per field, keeping up while the base moves, large restructures |
| [`delivery.md`](skills/frontend-at-scale/references/delivery.md) | Honest reports, verification, commits, review, working with several agents |

Starter files to copy and adapt:

| File | What it is |
|---|---|
| [`dependency-cruiser.starter.mjs`](skills/frontend-at-scale/assets/dependency-cruiser.starter.mjs) | Layer, boundary and segment import rules |
| [`structure-check.mjs`](skills/frontend-at-scale/assets/structure-check.mjs) | Folder-shape check: one folder per component and page, index files, banned names, role words, depth and size limits |
| [`ratchet-check.mjs`](skills/frontend-at-scale/assets/ratchet-check.mjs) | Banned-pattern and ratchet check with a baseline that only goes down |
| [`bundle-budget.mjs`](skills/frontend-at-scale/assets/bundle-budget.mjs) | Gzip budget for an entry and its static imports, read from the Vite manifest |

## Is it only for React?

No. The examples use React, TypeScript, Vite, TanStack Router and Query, Biome,
dependency-cruiser and Vitest. Only `react-rules.md` is React-specific. The structure,
performance, accessibility, gate, migration and delivery rules apply to any component
framework: keep the rule and swap the tool.

## Not covered yet

Internationalisation, server-side rendering and streaming, micro-frontends, native mobile,
and design-token authoring. Analytics and feature flags are touched only where they meet
performance or security. Contributions that meet the bar in
[CONTRIBUTING.md](CONTRIBUTING.md) are welcome.

## Install

With the [skills CLI](https://github.com/vercel-labs/skills):

```bash
npx skills add brtptm/frontend-at-scale
```

As a Claude Code plugin:

```
/plugin marketplace add brtptm/frontend-at-scale
/plugin install frontend-at-scale@frontend-at-scale
```

By hand: copy `skills/frontend-at-scale/` into your agent's skills folder, for example
`~/.claude/skills/` for Claude Code or `.claude/skills/` inside a project.

## Use

Ask your agent for frontend work as usual. The skill loads when the task matches: adding
a module, page or component, deciding where a file goes, reviewing frontend code, fixing
a slow page, setting up checks, or rebuilding a legacy UI. To load it by name, type
`/frontend-at-scale`.

A project's own rules always win. The skill tells the agent to read the project's
`AGENTS.md` or `CLAUDE.md` first.

## The twelve rules

1. Layers import one way: `app → modules → shared → core → design system`.
2. A module is a feature, never a role.
3. One folder per component and per page, with its test, stories and `index.ts`.
4. Fixed segments inside a module: `pages`, `components`, `model`, `api`, `hooks`, `test`.
5. Import a folder through its `index.ts`; no group barrels, no `export *`.
6. Server data through the query library only, each request defined once.
7. Effects are for the outside world.
8. Generic UI lives in the design system; a second copy is a defect.
9. Performance is a budget with a check.
10. Every screen has a loader shaped like its content, an empty state and an error state.
11. Tests assert behaviour.
12. Every rule a tool can check is checked by a tool, with a ratchet for old code.

## Contributing

Issues and pull requests are welcome. See [CONTRIBUTING.md](CONTRIBUTING.md).

## Licence

[MIT](LICENSE)
