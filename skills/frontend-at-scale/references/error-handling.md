# Error handling

An error the user cannot understand or recover from is a broken screen, even when the
code "handled" it.

## Where errors are caught

1. **An error boundary at each route,** so one broken page does not blank the app. The
   shell (menu, header) stays usable, and the boundary resets when the user navigates.
2. **A boundary around each independent region of a page** that can fail alone: a chart,
   a side panel, an embedded document. The rest of the page keeps working.
3. **One boundary at the root** as the last resort, with a way to reload.
4. **Do not catch what you cannot handle.** A `catch` handles, shows or rethrows; an
   empty block hides the fault from the user and from you.

## Failed requests

1. **Every query-driven view has an error state with a retry,** placed where the content
   would be. A failed region does not take the whole page down.
2. **A failed background refresh keeps the data on screen.** Replace good data with an
   error only when there is no data; otherwise show a small "could not refresh" notice
   with retry.
3. **Retry reads, not writes.** Let the query library retry idempotent reads a few times
   with backoff. Never auto-retry a mutation that creates, pays or sends.
4. **Do not retry what will not change:** 400, 401, 403, 404 and 422 answers fail at
   once.
5. **A slow answer is not a failure.** Use a timeout the server agrees with, and say "not
   confirmed" when the outcome of a write is unknown: "failed" invites a second attempt.
6. **Cancel requests the user has left,** so a late answer does not overwrite a newer
   screen.
7. **A check that fails is not a "no".** When the app asks whether a feature is on or
   whether the user may do something, three answers exist: yes, no and could not ask.
   If the request fails and there is an earlier answer, keep using it: replacing an open
   page with an error on a background recheck throws away unsaved work in a dialog. If
   there never was an answer, show "could not check" with a retry, and hide the menu
   entry. Never show "turned off" or "not allowed" for a request that merely failed. The
   server still refuses the calls if the feature really is off. Use one rule for the menu,
   the page and the header, read from one shared gate: two copies drift apart.

## Refusals and sessions

1. **401 means the session ended:** clear the session once, go to sign-in, and come back
   to where the user was. Compare the token that was sent with the one stored now, so a
   late 401 for an old token does not sign out a fresh session.
2. **403 means not allowed:** say what is not allowed and offer a way forward (ask an
   owner, go home). The button's label matches where it really goes.
3. **A hidden menu item is also a refused route.** Opening the address directly shows the
   not-allowed page, not a half-rendered screen.
4. **404 for a missing record is a state of the page,** not a crash: "this invoice could
   not be loaded", with a way back and a retry.

## What the message says

1. **A fixed, plain message per kind of failure,** in the product's voice: what happened
   and what to do. No stack traces, status codes alone, or raw server text for customers.
2. **Include the request id** so support can find the call.
3. **Validation errors sit beside their field;** a stale error clears when the input
   changes.
4. **Important outcomes stay until dismissed.** A toast is for confirmations the user can
   afford to miss.
5. **Never render an empty title or cell** when the server hides a field: say what is
   hidden and why.

## Reporting

1. **Send unexpected errors to a monitoring service** with the release version, route and
   request id, and without personal data, tokens or form contents.
2. **Expected refusals are not errors.** A 403 on a page the user may not see is a normal
   answer; logging it as an error drowns the real ones.
3. **Console output in production is a defect.** A check for console errors belongs in
   the browser pass.

## How it is checked

- Tests for each state: loading, empty, error, refused, and a background refresh that
  fails while data is shown.
- For each on/off or permission check: a test that a failed first check shows the retry
  and not the page, and a test that a failed recheck keeps the page and an open dialog.
- A guard proxy in browser testing that returns 503, 403 and slow answers on purpose (see
  [testing.md](testing.md)).
- A lint rule for empty blocks, and a rule check for raw error text in customer screens.

## Sources

- Error boundaries: <https://react.dev/reference/react/Component#catching-rendering-errors-with-an-error-boundary>
- TanStack Query, query retries: <https://tanstack.com/query/latest/docs/framework/react/guides/query-retries>
- TanStack Query, query cancellation: <https://tanstack.com/query/latest/docs/framework/react/guides/query-cancellation>
- TanStack Router, not-found errors: <https://tanstack.com/router/latest/docs/framework/react/guide/not-found-errors>
- HTTP semantics, status codes (RFC 9110): <https://www.rfc-editor.org/rfc/rfc9110#name-status-codes>
- Nielsen Norman Group, error-message guidelines: <https://www.nngroup.com/articles/error-message-guidelines/>
