# Delivering work

## Claims and reports

1. **Say only what you ran or read.** Give the exit code, the test count and the commit
   hash. If you did not see it in a browser, say "not checked in a browser".
2. **Passing checks is not the feature working.** Open the real component in a test or a
   browser.
3. **Read the diff before repeating someone's "fixed".**
4. **List what was not run.** An honest "not checked" list is part of the report.
5. **Mark measured versus inferred.** "The page answers 404, so the switch is probably
   set" is a guess; say so.
6. **A developer's report ends with one line: what a user would notice.**
7. **Count from the tool, not from a guess:** file status from `git diff --name-status`,
   sizes with rename detection.
8. **If an instruction from a lead or reviewer is wrong, say so with the evidence,** once,
   then follow the decision.
9. **A finding has five parts:** where (page, role, width), steps, what the user sees,
   what they expected (the reference behaviour, with a pointer), and evidence. Severity
   follows what it costs the user: money or data first, a blocked task second, confusion
   third, polish last.
10. **Write "what a user would notice" in the user's words, not the code's:** "the menu
    jumps down 20 px when the page appears", not a component or class name.
11. **Name the commit you checked, and re-check after history is rewritten.** Old hashes
    become meaningless; describe fixes by what the user notices.
12. **A peer's approval is not the owner's approval** for publishing, merging, payments
    or access changes.

## Before saying "done"

- The one check that proves the change, run and read. After a merge or rebase: the full
  verify, not a few folders. A clean text merge does not prove it compiles.
- A clean-room run for anything that will meet CI for the first time.
- For UI: light, dark and a real phone-width viewport; the loading, empty and error
  states; a hard reload of a deep link.
- A visual fix comes with measured numbers (before and after px, centres aligned), in
  both themes, open and collapsed, with a short and a long content case.
- After any large move, one browser pass by someone who did not write it, even when all
  checks are green. Only "the built output is byte-identical" waives it.
- For money, sign-in and access: a reviewer reads those hunks first. No real payment,
  purchase or provider sign-in in any check; say tests use fakes.

## Commits and branches

- A commit title carries the ticket id and says what changed for the user; a body is
  required and says why.
- One purpose per commit. A fix found by a test is its own commit.
- Branch names are `type/TICKET-purpose`. Never a temporary name, an agent name or a role.
- Build on the announced base, not on a peer's unmerged branch. Send hashes in pick order
  with the base named.
- Worktrees live in one gitignored folder inside the repo, not scattered sibling folders.
  Remove your own when the work is in the base; stop the servers you started first.
- Work that exists on one machine is at risk: push approved work early.
- Before calling a branch complete, account for every local branch that still has
  unmerged commits.
- Run a safety check and read its result before the action it guards, not in the same
  command. Do not pipe a push through a filter that hides its exit code.

## Review

- A second reviewer who reads the code, not your conclusion, catches what you cannot.
  Give them the diff and the old behaviour, not your summary.
- A reviewer states what they checked, what they ran, and what neither of you ran.
- Review for: parity with the reference behaviour, structure rules, tests that assert
  behaviour, and anything that widens who can see or do something.
- Optional improvements are labelled optional and do not block.

## Working with several agents or people

- One owner per file at a time. A fault found outside your task is reported with file and
  line; the lead assigns it.
- A brief states the goal, the base, the rules that apply, what is out of scope, the
  checks to run and the report format. The brief is all the context the other side has.
- Audit first, build after the list is confirmed. Read-only audits can run in parallel;
  builds need one owner each.
- Respect the machine: cap test workers, take a lock for full runs, no browser automation
  where an API call answers the question.
- Keep test relays and helper scripts in a durable folder, not a temp folder: a sleep or
  restart loses scratch tools.

## Performance and loading

Measure first, fix at the source, state before and after numbers. The rules are in
[performance.md](performance.md).
