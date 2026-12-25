# Rebuilding a legacy UI and large restructures

## Parity with the old UI

1. **Parity is per field, not per route.** For each screen diff every field, filter,
   column, validation, empty and error text and request body against the old UI, for each
   role that has it. "The page exists" is not parity.
2. **Read the old code before calling something a bug.** Some "faults" are what the old
   UI does too. Then keep the behaviour and say so in the commit body.
3. **New UX is allowed; missing function is not.** Change the look and flow, never drop a
   capability the user had.
4. **Test the old flow per user type.** View the old UI as each role and write down what
   each can see and do. Hidden menu items must also be refused by the route.
5. **Never show a working old screen inside the new app** (no iframe of the old UI). A
   screen is rebuilt or it is not there yet.

## How to compare old and new, per role

1. **Build the role matrix first.** List every role and account type, the menu items each
   sees and the routes each may open. Fill it from the old UI signed in as that role (or
   an admin "view as"), not from code alone. Role-specific gaps (a customer-type account,
   a read-only member) are where parity breaks.
2. **Per screen, diff the request, not the look.** Capture the old UI's request bodies and
   query parameters for each action and compare field by field: names, defaults, optional
   fields that are sent, validation limits, filter parameters, sort keys, page size. A
   screen that looks the same can send a different default.
3. **Per screen, list the states the old UI has:** empty, error, loading, no permission,
   feature off, limit reached, unaccepted terms, disabled account. Check each in the new
   one. States are where "the same page" differs.
4. **One verdict per row:** same / new UX with the same function / missing / extra. Cite
   file and line in both UIs, or the captured request. "Looks fine" is not a verdict.
5. **Extra is not automatically good.** A new option the backend accepts is fine (cite
   the schema); one it does not accept is a fault.
6. **Exposure goes the other way too.** For each role, check that the new UI does not
   show data the old one hid: supplier names, internal costs, raw error text, other
   customers' rows.
7. **When you cannot sign in as a role, report it as not checked.** Do not work around it:
   no borrowed tokens, no minted sessions without the owner's yes.

## The base keeps moving

While the new UI is built, people keep shipping features in the old one.

1. Before calling a branch ready, list what merged to the main branch since you cut it
   and read each change that touches the old UI or the backend.
2. For each, write a verdict with evidence: present (cite the new file), partial (list
   each missing item), missing, or not applicable (say why). No evidence means not
   present.
3. When the backend changes what an endpoint returns, find every new screen that reads
   it. A redaction change once left blank titles in two tables because only one was
   fixed.
4. Keep the audit as files, one row per change, and rerun it on a schedule until the old
   UI is retired.
5. Check for changes that widen what a caller may see. A gap there is a data-exposure
   fault, not a missing feature: fix it first.

## A large restructure

1. **Stop feature work, fix the structure, then tell everyone to continue on the new
   base.** Restructuring under active feature work multiplies conflicts.
2. **Write the standard first,** with reasons and sources, and get it agreed. Then add the
   checks. Then move code.
3. **Moves and edits never share a commit.** A move commit is proven by: same exported
   names, same query keys and endpoints, same number of build chunks and same page sizes
   within noise, same test file and test counts, route files unchanged.
4. **One purpose per commit, and group finished work into meaningful commits** before the
   pull request. Hundreds of "fix review" commits are not a history.
5. **Keep a backup branch before rewriting history,** and compare trees after: the
   content must be identical.
6. **Prefer one reviewable pull request to a chain of small ones that depend on each
   other** when the chain would never merge in order; make the single one safe: no
   behaviour change in the old UI, a kill switch for the new one, a reading order that
   leads with the risky code, and an honest "not checked" list.
7. **State the real size.** A code host may cap a large diff view; compute it with git
   with rename detection, and compare against the up-to-date base, not a stale local one.

## Shipping beside the old UI

- Serve the new UI under a prefix with a runtime switch that closes it without a revert.
- Know the default. If the default is "on", production needs the switch set, and a
  removed setting opens the UI to everyone.
- After merging the base branch into yours, check that nothing someone else applied was
  undone: for every file changed on the base side, the result must equal the base
  version unless you changed it on purpose, and each of those is listed and explained.
- After a deploy, request the switched-off address once and confirm it is still closed.

## Sources

- The verdict-with-evidence audit and the move-proof list are this skill's own methods,
  taken from a real migration of an application with several roles.
