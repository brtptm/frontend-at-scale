# Scalability: heavy traffic and long sessions

At a million requests a day the frontend is part of the load. A habit that costs nothing
with ten users (a poll every five seconds, a refetch on every focus, a retry without
delay) becomes the outage with a hundred thousand. Build as if every request is
multiplied by every open tab.

## Contents
1. Delivery of static files
2. Requests are a budget
3. When the server is struggling
4. Deploys while people are using the app
5. Long sessions
6. Large data
7. Observability
8. Growing the codebase and the team
9. Sources

## 1. Delivery of static files

1. **Hashed file names, cached forever.** Scripts, styles, fonts and images carry a
   content hash and are served with `Cache-Control: public, max-age=31536000, immutable`.
2. **The HTML document is never cached for long** (`no-cache`), so a deploy reaches users
   on the next load.
3. **Serve from a CDN** with Brotli or gzip, over HTTP/2 or HTTP/3.
4. **Runtime configuration is fetched, not baked in,** so one build runs in every
   environment and a flag change needs no rebuild.
5. **Preconnect only to origins the first paint needs.**

## 2. Requests are a budget

1. **Count the requests a page fires on entry** and treat the number like bundle size: a
   change that adds one says why.
2. **One request per fact.** The query library dedupes identical keys; two keys for the
   same data double the load and can disagree.
3. **Set stale time on purpose.** A default of zero refetches on every mount and focus.
   Data that changes hourly does not need a request per tab switch.
4. **Poll only when necessary, slowly, and only while visible.** Stop when the tab is
   hidden and when the watched thing has finished. Prefer a push channel (server-sent
   events or a websocket) when many users watch the same thing.
5. **Debounce search-as-you-type and cancel the previous request.**
6. **Ask for what the screen shows:** paginated, filtered and sorted on the server. Never
   download a list to count it.
7. **Batch where the server allows it,** and never loop a request per row (the N+1
   pattern, in the browser).
8. **Prefetch with restraint.** Hover preloading is cheap for one link; preloading every
   link in a long table is a self-inflicted spike.

## 3. When the server is struggling

1. **Back off exponentially with jitter.** Retries at fixed intervals from thousands of
   clients arrive together and keep the server down.
2. **Respect `429` and `Retry-After`.** Do not retry sooner than the server asked.
3. **Cap retries, and never auto-retry a write** that is not idempotent. Send an
   idempotency key with writes that must not happen twice.
4. **Fail one region, not the page.** A failed widget shows its own error and retry.
5. **Keep showing the last good data** with a "could not refresh" note.
6. **A button cannot be pressed twice** while its request runs.
7. **Timeouts everywhere,** agreed with the server's own limits.

## 4. Deploys while people are using the app

1. **An open tab will ask for a chunk that no longer exists.** Handle the failed dynamic
   import: reload once to pick up the new build, and guard against a reload loop.
2. **Keep the previous build's files available** for a while after a deploy.
3. **New client, old server and the reverse both happen** during a rollout. Add fields
   before reading them; never remove one in the same release that stops using it.
4. **Parse server data at the boundary** so an unexpected shape fails in one place with a
   clear message, not as `undefined` deep in a component.
5. **Ship risky features behind a flag** with a kill switch that needs no deploy, and
   delete the flag when the rollout ends.
6. **Know the rollback.** State how a change is undone before it ships.

## 5. Long sessions

A dashboard stays open for days. What is harmless in a five-minute visit accumulates.

1. **Every subscription, timer, listener and observer is released** when its owner
   unmounts.
2. **Bound every cache:** garbage-collection time for queries, a size limit for anything
   kept by hand.
3. **A token expires mid-session.** Refresh once, queue the calls that were waiting, and
   send the user to sign in only when the refresh fails.
4. **Tabs talk to each other** about sign-out and tenant changes.
5. **Check memory after an hour of normal use,** not only on first load.

## 6. Large data

1. **Server pagination with a cursor** for lists that grow without limit; offset
   pagination slows down and skips rows as data changes.
2. **Virtualize long lists** so the DOM holds what is visible.
3. **Move heavy computation off the main thread** (a worker) or to the server.
4. **Stream or chunk large exports;** do not build a 50 MB file in memory.
5. **Format and sort with the platform** (`Intl`), created once, not per cell.

## 7. Observability

1. **Report Core Web Vitals from real users,** split by page and release.
2. **Report unexpected errors** with release, route and request id, without personal data.
3. **Tag every request with an id** the server logs too.
4. **Watch error rate and latency per release** and alert on a regression.
5. **Record the build's sizes over time,** so a slow drift is visible before the budget
   fails.

## 8. Growing the codebase and the team

1. **Boundaries are checked by a tool,** so a hundred contributors cannot erode them.
2. **A module owns its public surface;** nobody reaches inside.
3. **CI time is a feature.** Shard tests, cache dependencies, and fail fast, or people
   stop running the checks.
4. **A ratchet turns old debt into a number that only goes down.**
5. **One design system, one data layer, one way to do each thing.** A second way is a
   defect even when it is better; replace the first or do not add it.
6. **Generated code (API types, routes) is checked for drift in CI,** never edited by
   hand.

## 9. Sources

- HTTP caching: <https://developer.mozilla.org/en-US/docs/Web/HTTP/Guides/Caching>
- `Cache-Control`: <https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Headers/Cache-Control>
- HTTP caching (RFC 9111): <https://www.rfc-editor.org/rfc/rfc9111>
- `429 Too Many Requests`: <https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Status/429>
- `Retry-After`: <https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Headers/Retry-After>
- Exponential backoff and jitter: <https://aws.amazon.com/blogs/architecture/exponential-backoff-and-jitter/>
- Page Visibility API: <https://developer.mozilla.org/en-US/docs/Web/API/Page_Visibility_API>
- Vite, load error handling for stale chunks: <https://vite.dev/guide/build#load-error-handling>
- TanStack Query, important defaults: <https://tanstack.com/query/latest/docs/framework/react/guides/important-defaults>
- Web Workers: <https://developer.mozilla.org/en-US/docs/Web/API/Web_Workers_API/Using_web_workers>
- Core Web Vitals: <https://web.dev/articles/vitals>
