# Tests

A test exists to catch a real break. A test that cannot fail for a real reason is noise:
it costs time on every run and hides the tests that matter. More tests is not the goal,
and a large test count is not evidence of quality.

## What to test

1. **Every behaviour a user or the backend can notice has a test, at the lowest level
   that owns it:** a page or flow test for UI behaviour, a unit test for pure logic in
   `model/`.
2. **Cover what can go wrong:** the error, empty and loading states, the permission that
   hides a control, edge values of pure logic. A second test of the happy path adds
   nothing.
3. **A component does not get a test file just because it exists.** A test that has to
   mock the component's own hooks is at the wrong level.
4. **Test how a user arrives, not only the screen.** Cover each entry path: a link from
   another page with its query parameters, a deep link, a reload. A suite of 228 passing
   tests once missed two bugs because every test started on the screen itself: a link
   from the home page applied a filter the screen no longer showed, and a deep link
   quoted its parameters twice.
5. **Test the real component for dialogs and flows,** not a mocked shell. A dialog once
   passed every check and could not be closed.

## How to write it

1. **Query the way a user finds things:** by role, then label, then text. A test id is
   the last resort, and `data-testid` is not added to source for convenience.
2. **Assert what the user sees and what request is sent.** Not internal state, not which
   hook ran, not a CSS class, not the DOM shape.
3. **Mock at the edge:** the API client, not the module under test. Assert the request
   body there. Six or more mocks in one file means the unit is too wide.
4. **Each test has one reason to fail,** and its name says what breaks: "shows the error
   when the payment is declined", not "renders" or "works".
5. **No snapshot tests of rendered markup. No test without an assertion. No "it
   renders" tests. No skipped or focused tests committed.**
6. **A security or access test must fail on the old code.** Put the old rule back, watch
   it go red, restore it. Test through the real calls, not only the helper.
7. **Pin the time zone and locale** for date and money tests.

## Where it lives

- One test file beside the file it tests, same name.
- Fixtures, fake APIs and helpers live in the module's `test/` folder only. No `tests/`
  or `__tests__/` folders. Shipped code never imports from `test/`.

## Running tests

- Run the touched modules' tests while working; the whole suite before merging.
- A run with files that timed out or failed to start does not count until those files
  pass alone.
- On a shared machine cap the worker count and take a lock for the full run: parallel
  full runs produce false failures.
- In a file move, mock paths are the silent risk: a mock that no longer matches does not
  fail, the test runs the real code. Prove every mock still resolves to the same file.

## Testing as a real user in a browser

1. **Use the real build against real (staging) data, behind a guard that refuses
   writes:** a local proxy that answers 405 to every non-read, with an allow-list for
   read-only POSTs and a self-test at start that aborts if a write passes. One wrong click
   on staging creates records, sends email or charges money; the guard makes a full
   click-through safe.
2. **Check which build you are testing first** (bundle date or version). A deployed
   environment may still serve the build from before your change.
3. **Cover per page:** every menu item for each role; every tab; one detail opened from
   each list; one filter, one search, one sort; one dialog opened and cancelled; a desktop
   width and a real phone width (an emulated device, not a narrow window); one hard
   reload of a deep link; the back button after navigating.
4. **Make states happen on purpose.** Use the guard proxy to simulate an outage (503), a
   refusal (403 with the server's exact body), a slow answer and an empty list. Staging
   rarely has the state you need, and many real bugs hide there.
5. **Record per view:** a heading is present, failed or refused requests, console errors,
   a loader still showing after N seconds, sideways scroll, controls without an accessible
   name, the row count. A script that collects these over all pages beats eyeballing.
6. **Use real clicks for interaction checks** (focus, scroll into view, double click). A
   scripted click skips the browser's focus behaviour; a double-click payment bug showed
   only with real clicks. Take click positions from a screenshot: coordinates read from
   page script are wrong under browser zoom.
7. **Never let a check reach real money, sign-in or consent.** No payment, no accepting
   terms, no provider sign-in. If a step needs one, stop before it and report.
8. **Evidence is:** the exact page, role and width; what was clicked; what the user saw
   (quote the text); the request and response status; a capture path for anything visual;
   measured numbers (px, ms, row count). "Works" is not evidence, and a code reading is
   not a browser result.
9. **Separate the environment from the code.** Before calling a failure, check whether
   the environment is down (call the API directly, compare with a public site). A dropped
   network looks exactly like a broken page.
10. **Restore what you touched** in the person's browser (theme, collapsed sidebar,
    selected account) and say what you changed. Close what you opened: tabs, dev servers,
    temporary profiles.

## Sources

- Testing Library guiding principles: <https://testing-library.com/docs/guiding-principles>
- Query priority: <https://testing-library.com/docs/queries/about/#priority>
