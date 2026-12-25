# Security in the browser

The frontend protects nothing by itself: the server decides what a caller may read or do.
The frontend's job is not to leak, not to be tricked into running someone else's code,
and not to show what the server would refuse.

## Untrusted content

1. **Render text as text.** No raw-HTML rendering; `innerHTML`, `eval` and `new Function`
   only inside one approved sanitizer file. Check it with a banned-pattern rule.
2. **Sanitize any HTML you must show** (rich text, email bodies) with a maintained
   sanitizer, and prefer rendering it in a sandboxed frame.
3. **An iframe shows a stored document through `srcdoc` with an empty `sandbox`.** Every
   sandbox permission is a reviewed exception. Write the frame once, in the design
   system.
4. **Links to other sites open with `noopener`.** Never build a link from user data
   without checking its scheme: `javascript:` is a script.
5. **A redirect target from the URL is checked against a list of safe paths.** An open
   redirect turns your sign-in page into a phishing tool.

## Tokens, sessions and storage

1. **Prefer an HttpOnly cookie for the session.** A token in browser storage is readable
   by any script on the page; if the design requires it, keep it short-lived, never log
   it, and keep storage access in one core file.
2. **Secrets and personal data stay out of the URL, browser storage, logs, analytics and
   query keys.** A URL ends up in history, referrers and screenshots.
3. **Clear tenant-scoped cached data on sign-in, sign-out, tenant switch and
   impersonation start and end.** One customer's data must not be on screen for the next.
4. **A new sign-in is not a refreshed token.** Sign-in drops everything the last session
   held (elevated grants, impersonation); a refresh keeps them.
5. **Think about every open tab.** Shared storage is seen by all tabs; per-tab storage is
   not cleared when another tab signs out.
6. **Calls that carry a cookie say so** (`credentials: 'include'`), and public reads send
   none.
7. **Elevated or staff credentials travel only on the paths that need them,** never on
   calls that act as the customer.

## Access

1. **Check a capability, never a role name,** and treat the check as presentation: the
   server refuses the call anyway.
2. **A component never fires a request the viewer may not make.** Its data comes from the
   page that knows who is looking.
3. **Compare with the reference behaviour in both directions:** nothing missing, and
   nothing newly visible (supplier names, internal costs, other customers' rows, raw
   server errors).
4. **A security or access test fails on the old code.** Put the old rule back, watch the
   test go red, restore it.
5. **Money, sign-in and access changes get a second reader** before they merge, and the
   reader reads the server side of the change too.

## Third parties and the supply chain

1. **A Content Security Policy,** strict by default, relaxed only on the routes that need
   a provider's script (a payment page). When a route needs a different policy, navigate
   to it with a full page load so the new policy applies.
2. **Third-party scripts load only where they are used,** with integrity attributes when
   the provider publishes them.
3. **Install with a frozen lockfile in CI.** Scan the lockfile for known vulnerabilities
   on every build, and review new dependencies like new code.
4. **No secrets in the bundle.** Anything shipped to the browser is public; runtime
   configuration holds addresses and flags, never keys.
5. **Commit no secret or local tool configuration.** Scan for secrets in CI.

## How it is checked

- Banned-pattern rules for raw HTML, raw iframes, storage outside core and role
  comparisons (see [gates.md](gates.md)).
- Dependency and secret scans in CI.
- Tests for each caller type on anything that hides data.
- A reviewer for every change to payment, sign-in or access code.

## Sources

- OWASP Top 10: <https://owasp.org/www-project-top-ten/>
- OWASP Cross Site Scripting Prevention Cheat Sheet: <https://cheatsheetseries.owasp.org/cheatsheets/Cross_Site_Scripting_Prevention_Cheat_Sheet.html>
- OWASP HTML5 Security Cheat Sheet (storage, iframes): <https://cheatsheetseries.owasp.org/cheatsheets/HTML5_Security_Cheat_Sheet.html>
- OWASP Unvalidated Redirects and Forwards Cheat Sheet: <https://cheatsheetseries.owasp.org/cheatsheets/Unvalidated_Redirects_and_Forwards_Cheat_Sheet.html>
- Content Security Policy: <https://developer.mozilla.org/en-US/docs/Web/HTTP/Guides/CSP>
- The iframe `sandbox` attribute: <https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Elements/iframe#sandbox>
- Subresource Integrity: <https://developer.mozilla.org/en-US/docs/Web/Security/Subresource_Integrity>
- `rel=noopener`: <https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Attributes/rel/noopener>
