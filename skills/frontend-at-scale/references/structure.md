# Structure

## Contents
1. Layers
2. A module is a feature, never a role
3. Access: capabilities, not roles
4. Inside a module
5. Component and page folders
6. Index files and imports
7. Names
8. Grouping, depth and size limits
9. Routes and code splitting
10. Design system boundary
11. Sources

## 1. Layers

```
src/
  app/        shell: router, session gate, layouts, sign-in
  routes/     URL files for a file-based router; thin wiring only
  modules/    one folder per feature (the business domain)
  shared/     product-aware pieces used by several features, grouped by topic
  core/       infrastructure: api client, auth and access checks, config, query setup
packages/ds   design system: looks and interaction only
```

Imports go one way: `app → modules → shared → core → ds`.

| Rule | Reason |
|---|---|
| Only the arrow direction | A lower layer never knows a higher one, so a feature can change alone |
| No import cycles | A cycle couples two features into one release unit |
| A module never imports another module's internals | Each module has one public surface |
| `app`, `shared`, `core` reach a module only through its `index.ts` | Same, from outside |
| The design system imports no app code, query, router, store or access rule | It stays reusable |

`shared/` is split by topic (`api`, `components`, `format`, `forms`, `hooks`,
`navigation`, `test`). Never `shared/utils`.

## 2. A module is a feature, never a role

Name a module for the thing it manages: `clients`, `billing`, `orders`, `reports`,
`usage`. Never for who uses it: no `admin-*`, `staff`, `owner`, `member`.

Why: a feature only staff use today may open to customers later. That must change an
access rule, not move files. A real project first split "admin" into `admin-orders`,
`admin-clients`, … and had to redo all of it.

When one feature serves two audiences it is still one module: a page per audience, each
behind its own capability, each loaded lazily, shared pieces shared. A cross-tenant staff
view takes a descriptive prefix (`Platform…`, `Managed…`), not `Admin…`.

A module that grows past a few dozen files per folder is more than one feature. One
`admin` module reached 621 files; split by feature into modules first, then into folders.

## 3. Access: capabilities, not roles

| Where | How it is gated |
|---|---|
| Menu entry | a capability on the module or nav item |
| Page | a capability on the route |
| Control inside a page | a capability check from the access layer |
| Data | the backend. UI checks decide what to show; they protect nothing |

Check `billing.view`, never `role === 'admin'` or an `isAdmin` flag. A shared component
never fires a request the viewer may not make: its data comes from the page.

URL paths, menu labels and capability ids are contracts. A restructure never changes them.

## 4. Inside a module

```
modules/clients/
  module.ts               id, title, path, nav, capability
  index.ts                the module default and the only names other modules may import
  pages/
    ClientsPage/
      ClientsPage.tsx
      ClientsPage.test.tsx
      index.ts
  components/
    clients/              a group: one real screen
      AddDomainDialog/
        AddDomainDialog.tsx
        AddDomainDialog.test.tsx
        AddDomainDialog.stories.tsx
        index.ts
      ClientActions/
        ClientActions.tsx
        ClientEditDialog.tsx     private part: not exported from index.ts
        index.ts
    limits/  teams/  users/
  model/                  types, schemas, pure logic. No React, no requests
    limits/model-scope.ts
  api/                    query options, keys, mutations. No UI
    client-keys.ts
    clients/client-queries.ts
    clients/client-mutations.ts
  hooks/                  React hooks joining api and model. Import no component
  test/                   fixtures, fake APIs, helpers. Never imported by shipped code
```

Inside a module imports go: `pages → components → hooks → api`, and all may use `model`.
Nothing inside a module imports a page. Routes do.

Segments are fixed. Hooks, request files, fixtures and helpers do not live in
`components/`.

## 5. Component and page folders

**One folder per component**, holding its code, test, stories and `index.ts`. A part used
by one component lives in that component's folder and is not exported. No folder inside a
component folder.

**One folder per page:** `pages/<Name>Page/` holds `<Name>Page.tsx`, its tests and stories
and an `index.ts` that exports the page only. In `pages/`, every entry is a folder and
every folder is one page. No loose files, no helpers or components beside the page.

Why: a real module had 387 files flat in `components/`, and a `pages/` folder holding
four pages plus all their tests in one list. Nobody could find a component, its test and
its stories, and a flat pile hides which parts are private.

A `.tsx` file exports one component, named like the file.

## 6. Index files and imports

Barrels cost build and test time: importing one name from a barrel makes the dev server
and the test runner load every file it re-exports (Vite performance guide: avoid barrel
files). So:

- a component or page folder's `index.ts` is fine: it re-exports one file;
- the module root `index.ts` is a small public API: only what another module imports.
  Every name in it is a coupling promise;
- **no group-level `index.ts`** that aggregates many files;
- never `export *`: an index lists its exports by name;
- never export a page from a module index: it puts the screen, and the router code, in
  every importer's graph. Routes import the page folder by path.

From outside a folder there are three allowed targets: a component (or page) folder, a
named `model`/`api`/`hook` file of the same module, or another module's root. Never a
file inside another component's folder.

Encapsulation comes from the check that forbids reaching into another folder, not from
barrels.

What the three kinds of index look like:

```ts
// components/orders/CancelOrderDialog/index.ts: one component, named exports
export { CancelOrderDialog } from './CancelOrderDialog';
export type { CancelOrderDialogProps } from './CancelOrderDialog';

// pages/OrdersPage/index.ts: the page only
export { default } from './OrdersPage';

// modules/orders/index.ts: the module's whole public surface
export { default } from './module';
export { orderStatusLabel } from './model/order-status';
export { OrderPicker } from './components/pickers/OrderPicker';
```

And the imports that follow from them:

```ts
import { CancelOrderDialog } from '@/modules/orders/components/orders/CancelOrderDialog'; // same module
import { OrderPicker } from '@/modules/orders';                                            // another module
import OrdersPage from '@/modules/orders/pages/OrdersPage';                                // a route file only
// never: '@/modules/orders/components/orders/CancelOrderDialog/CancelOrderForm'
```

## 7. Names

| Thing | Rule | Example |
|---|---|---|
| Module, group folder | kebab-case domain noun | `price-lists` |
| Component file and folder | PascalCase, same as the component | `AddDomainDialog.tsx` |
| Hook | `use-<what>.ts` | `use-list-filters.ts` |
| Request file | named for the resource; `queries` read, `mutations` write | `client-queries.ts` |
| Model file | named for what it holds | `model-scope.ts` |
| Page | `<Name>Page/` folder in `pages/` | `ClientsPage/ClientsPage.tsx` |
| Test, stories | beside the file, same name | `AddDomainDialog.test.tsx` |
| Fixtures | in `test/`, named for what they hold | `test/assign-dialog-fixtures.ts` |

A component is `<what it is about><what it is>`. Prefer a last word from: Page, Tab,
Panel, Section, Card, Table, List, Row, Dialog, Sheet, Form, Fields, Field, Picker, Menu,
Banner, Notice, Badge, Chart, Skeleton, EmptyState, Editor, Actions, Toolbar.

A UI primitive is named for the element it is: `Iframe`, `Button`, not `HtmlFrame`.

Banned: `*Parts`, `*Content`, `*Body`, `*Wrapper`, `*Container`, `*Helpers`, role
prefixes, `utils.ts`, `helpers.ts`, `types.ts`, `misc`, `common`, `extra-*`, `New`,
`Old`, `Copy`, `Final`, `V2`, numbered names, and a file name that differs from its main
export. A name prefix repeated on 40 files (`Invoice*`, `Report*`) means a folder is missing.

A file is not named after the module that used to own it.

## 8. Grouping, depth and size limits

The numbers are house conventions; pick yours from your own folder sizes, write them
down, and check them with a script.

| Rule | Reason |
|---|---|
| A group folder only for a real screen with at least 4 components; required once a segment holds more than about 25 flat | Small groups are noise; long lists are unreadable |
| One group level at most: never a group inside a group | Deep nesting hides a wrong boundary; split the module instead |
| A path is at most about 5 folders deep under `src` | The layout fixes the depth |
| A folder holds at most about 30 entries | A person reads the listing |
| `api/` splits into topic folders above about 10 source files | A topic is a thing the user works with (`teams`, `limits`), never a kind of code (`queries/`, `mutations/`) |
| A topic folder holds at least 3 source files and has no `index.ts` | A folder for one file is a detour |
| A file is at most about 250 lines; a route file about 40 | Reviewable in one read |

Never strip blank lines or split a file into a single-use piece just to pass a limit. If
a piece has one consumer and fits, keep it in the parent.

The route folder of a file-based router is exempt from depth and count limits: the folder
is the URL tree.

## 9. Routes and code splitting

- A route file is thin wiring: capability, guards, `component`. It imports a module
  index, a page folder, search-param schemas, and shared or core code.
- Let the router plugin split routes (TanStack Router `autoCodeSplitting`). No manual
  lazy route wrappers, and no page behind a module index.
- Filters, tabs, sorting and paging live in the URL as validated search params.
- Keep heavy schema libraries off the entry path if the first load has a budget.

## 10. Design system boundary

- The design system holds looks and interaction only: no requests, no product nouns.
- If two modules need the same generic control, it is a design-system component or a prop
  on one. Search the design-system index and `shared/components` before writing.
- App code uses design-system components, not raw `button`, `input`, `select`, `table`,
  `label`. Keep an allow-list of remaining raw elements that may only shrink.
- A browser primitive with security settings (an iframe) is written once in the design
  system with safe defaults, so no screen repeats the configuration.
- An iframe shows a stored document, never one of the app's own screens: a screen needed
  in two places is one component imported twice.

## 11. Sources

- Feature-Sliced Design, layers and public API: <https://feature-sliced.design/docs/reference/layers>
- Bulletproof React, project structure: <https://github.com/alan2207/bulletproof-react/blob/master/docs/project-structure.md>
- Vite performance guide (barrel files): <https://vite.dev/guide/performance>
- TanStack Router, automatic code splitting: <https://tanstack.com/router/latest/docs/framework/react/guide/automatic-code-splitting>
