# React and code rules

Each rule names how it can be checked: **lint**, **check** (a small script, see
gates.md), **types**, or **review** (no tool can; the reviewer is the check).

## Contents
1. Components
2. Effects
3. Server data
4. State, forms, routing, access
5. Types and safety
6. Code hygiene
7. UI behaviour learned the hard way
8. Sources

## 1. Components

1. **Function components only**, with typed props. No `React.FC`, no classes (an error
   boundary is the one exception). *check*
2. **Components and hooks are pure.** Rendering only computes the result. *lint, review*
3. **Never define a component inside another component.** It is recreated on every render
   and loses its state. *lint*
4. **Keys are stable ids from the data.** Never the array index, never a value made
   during render. *lint*
5. **No manual memoization when the React Compiler is on:** no new `useMemo`,
   `useCallback`, `memo`. Without the compiler, memoize only with a measurement. *check*
6. **`ref` is a normal prop** in React 19. No `forwardRef`. *check*
7. **One component per file**, named like the file. *review*
8. **Props are small and specific.** Pass the values a component needs, not a whole API
   object "in case". A boolean prop that switches between two different components is two
   components. *review*
9. **No nested ternaries in JSX;** use early returns or a small component. *lint*
10. **No nesting hell.** Deeply nested JSX or callbacks means a missing component or
    function. Cognitive complexity at or under about 15. *lint*

## 2. Effects

An effect keeps a component in step with something outside React (a browser API, a
third-party widget, a subscription). It is not for reacting to props, state or a click.

1. **Do not keep derived data in state.** Compute it during render. *review*
2. **Reset state with a `key`,** not with an effect that watches a prop. *review*
3. **What a user action causes goes in the event handler.** *review*
4. **Never fetch in an effect.** Server data comes from a query. *check*
5. **A new `useEffect` needs a reason a reviewer accepts,** written above it. *check
   (ratchet), review*
6. **Every effect lists all its dependencies and cleans up what it starts.** *lint*
7. **Hooks are called at the top level.** *lint*

## 3. Server data

1. **One query library only.** A request (`fetch`, `WebSocket`) is written only in `core/`
   or a module's `api/` folder. *check*
2. **Each read is a `queryOptions` in the module's `api/` folder.** Key and function are
   defined once, there. No `queryKey: [...]` or `queryFn` inside a component or hook.
   *check*
3. **A query key contains every variable its function uses.** *review*
4. **One key factory per feature.** Mutations invalidate through it, never with a
   hand-typed array. A key used by several modules lives in `core`. *review*
5. **A file called `queries` does not write; a file called `mutations` does not only
   read.** *review*
6. **Request and response types come from the generated API schema.** Never hand-write
   them and never hand-edit the generated file. *review*
7. **Every query-driven view has loading, empty and error states.** *review*
8. **Clear tenant-scoped cached data on sign-in, sign-out, tenant switch and
   impersonation start and end.** Otherwise one customer's balance stays on screen for
   the next. *review*

## 4. State, forms, routing, access

1. **State lives in the lowest place that works:** local state, then the URL, then a
   store. A store is only for session or UI state shared across pages. Six or more
   `useState` calls in one file means a reducer, a form or the URL. *check (ratchet)*
2. **Filters, tabs, sorting and paging live in the URL,** validated with a schema.
3. **Navigate with the router.** No `window.location` assignment except leaving for a
   sign-in provider or a file download. *check*
4. **No direct `localStorage` or `sessionStorage` outside `core/`.** *check*
5. **Check a capability, never a role.** *check*
6. **Forms use a form library with a schema;** the schema gives validation and types.
   Validate on submit and on blur, not on every keystroke; show the error beside its
   field and move focus to the first invalid field; keep what the user typed when the
   request fails; disable the submit button only while the request runs; warn before
   leaving a form with unsaved changes; never send a field the form did not show.
7. **State has one source of truth.** No two values that can disagree, no copy of a prop
   in state. *review*
8. **Build links with the app's base path helper.** A hard-coded `/path` breaks when the
   app is served under a prefix. *review*

## 5. Types and safety

1. **No `any`, no non-null `!`.** *lint*
2. **No `@ts-ignore`, `@ts-expect-error`, `as unknown as`.** Parse unknown data with a
   schema or narrow it. *check*
3. **No lint-ignore comments.** Fix the code. *check*
4. **No raw HTML:** no `dangerouslySetInnerHTML`; `innerHTML`, `eval`, `new Function` only
   in an approved sanitizer file. *check, lint*
5. **An iframe only shows a stored document** through `srcDoc` with an empty sandbox,
   written once in the design system. *check*
6. **Other sites open with `noopener`;** every `<button>` has a `type`. *lint*
7. **No `enum`;** use a union of string literals. *lint*
8. **Secrets and personal data stay out of the URL, browser storage, logs and query
   keys.** *review*
9. **Never show a raw server error.** Show a plain message and the request id. *review*
10. **Measure limits in the unit the server uses.** A byte limit compared with
    `string.length` is wrong for non-English text. *review*

## 6. Code hygiene

These are the marks of code written fast and never cleaned up.

1. **A file is named for what it holds.** *check*
2. **No `TODO`, `FIXME`, `HACK`.** Finish the work or raise it. *check*
3. **No inline `style={{}}`** except a computed size or position. Use tokens. *check*
4. **No raw colours or arbitrary values;** only design tokens. Brand colour bans are a
   script, not a memory. *lint, check*
5. **No placeholder content.** *check*
6. **No dead code.** A file nothing reaches is deleted, not kept "for later". Before
   deleting an export, check unmerged branches that may still use it. *deps*
7. **No copy and paste.** A second copy of logic or markup is a defect. *duplication
   check*. Shared code exists so behaviour is fixed in one place, not to save lines: it
   often adds lines. Say that honestly.
8. **No swallowed errors.** A `catch` handles, shows or rethrows. *lint*
9. **Comments say why, not what.** No comment that repeats the code or describes how the
   change was made. A workaround comment gives the real, verified reason. *review*
10. **Every line and file must be justified.** More code is not more value. *review*

## 7. UI behaviour learned the hard way

- **Loading states must not mark saved data as wrong.** While a list loads or fails,
  show the saved value with a loading or retry state.
- **Never render an empty title or cell.** When the backend hides a field, show what is
  hidden and why, and keep the control that opens the detail.
- **A changed response shape is a search for the endpoint, not one screen.** Fix every
  table, dialog and action that reads it.
- **Clear a stale error when its input changes,** not only on success.
- **Important outcomes stay on the page until closed.** A toast that leaves takes the
  order id the user needs for support with it.
- **Show the outcome where the user is looking.** A notice at the top of a long page is
  missed.
- **No second click may charge twice.** Disable the control; when the result is unknown
  say "not confirmed", not "failed": "failed" invites a second payment.
- **Text links need a real hit area** (about 28 px, 36 px on touch).
- **Form fields go through the design-system field components** so labels, errors and
  ARIA attributes are wired once.
- **Check light, dark and a real phone-width viewport.** Emulate the device; a narrow
  window is not a phone.
- **Act on a credential by its value.** When a 401 arrives, compare the token that was
  sent with the one stored now, so a late answer for an old token does not drop the new
  one. Think about every open tab.

### Layout, loaders and consistency

- **No layout jump on load.** The route-level loader matches each page's real shape
  (tabs, cards, table). A generic table outline on a page with no table counts as a jump.
  Measure it: nothing moves more than a few px between the loader and the content.
- **The app shell's loader matches the real shell:** same header height, same sidebar
  width in both open and collapsed states, the first menu row at the same height.
- **Test with the longest real name and the shortest,** for wrapping and for the effect on
  things placed beside it. A fixed offset tied to a variable-height block is a bug waiting
  to happen: give the block a fixed height.
- **Floating controls must not cover content** (logo, breadcrumb, first row). Place them
  where they align with something real.
- **One pattern per job across the app:** refresh is always the same control,
  confirmations use one dialog, one empty-state style, one wording for the same action.
- **Modern and calm, not improvised:** design tokens only, no ad-hoc colours or arbitrary
  pixel values, consistent spacing, no decorative glyphs. A brand colour ban is a check.
- **A link that should start an action** (`?add=1`) opens and focuses the form; it never
  performs the action. Reload, back and forward must not repeat it.
- **Failure reasons on customer-facing screens are a fixed short message per failure
  kind.** Raw upstream text goes only to internal staff.
- **Rows joined from two sources can share an id** and break sorting silently. Key rows on
  a compound id and test that sorting keeps the row count.

Error boundaries and failed requests are in [error-handling.md](error-handling.md);
browser security is in [security.md](security.md). Loading and speed rules are in
[performance.md](performance.md); keyboard, focus and
naming rules are in [accessibility.md](accessibility.md).

## 8. Sources

- Rules of React: <https://react.dev/reference/rules>
- You Might Not Need an Effect: <https://react.dev/learn/you-might-not-need-an-effect>
- Choosing the State Structure: <https://react.dev/learn/choosing-the-state-structure>
- Keeping Components Pure: <https://react.dev/learn/keeping-components-pure>
- React Compiler: <https://react.dev/learn/react-compiler/introduction>
- TanStack Query, query options: <https://tanstack.com/query/latest/docs/framework/react/guides/query-options>
- Effective React Query Keys: <https://tkdodo.eu/blog/effective-react-query-keys>
