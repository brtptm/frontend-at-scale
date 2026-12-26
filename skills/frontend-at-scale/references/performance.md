# Performance

Speed is a property you measure in the build and protect with a check. "It feels fine on
my machine" is not a measurement.

## Contents
1. Measure first
2. Budgets
3. What sits in the first load and the shell
4. Code splitting
5. Data loading
6. Rendering large screens
7. Loading states and layout shift
8. Assets
9. Examples
10. Measure in the field too
11. What usually needs no work
12. Sources

## 1. Measure first

Run one production build and write down, in gzip:

- the **first load**: the entry and everything it imports statically, as a signed-out
  visitor gets it;
- the **signed-in shell**: what every page loads after sign-in on top of the first load
  (layout, menu, session widgets);
- each **page chunk**, the fifteen largest chunks, and what library or module dominates
  each;
- any library that appears in more than one chunk;
- the requests each main page fires on entry, and which wait on each other.

Mark every finding as measured or inferred. A cause you have not traced through the
import graph is a guess: prove the import chain before fixing it.

A real audit of a large app found the first load inside its budget and the real weight
somewhere nobody was looking: the signed-in shell added more than the first load itself
to every page, because the shell imported page-only code through module index files.

## 2. Budgets

- Set a gzip budget for the first load and check it in the main verify command. See
  [assets/bundle-budget.mjs](../assets/bundle-budget.mjs).
- Add a second budget for the signed-in shell. The first-load budget does not see it.
- Set each budget from the measured value with small headroom, not from a round number.
  A budget far above reality protects nothing.
- A change that raises a budget says why in its commit body. Raising a budget is a
  reviewed decision, like raising a ratchet.
- Every performance fix states its measured before and after.

## 3. What sits in the first load and the shell

The usual offenders, in the order they are found:

1. **A barrel import in the shell.** The layout imports one small thing from a module's
   index, and the index drags tables, pickers and schemas into every page. Fix it at the
   source: import the specific file or move the piece. Do not hide a barrel behind a lazy
   wrapper.
2. **A schema library on the entry path.** Validation of one fixed config object can pull
   a whole library into the first load. Use the library's small build, or for one
   fixed-shape object a hand-written check with full tests, and say why in a comment.
3. **A module index that exports a page.** Every importer of the index then carries the
   screen and its router code.
4. **Icons, date and utility libraries imported wholesale.** Import the named member.
5. **Overlay primitives that pull their whole family.** A tooltip in the sign-in page can
   bring the popover and positioning code with it.

## 4. Code splitting

- **Split by route, and let the router do it.** With a file-based router, turn on
  automatic code splitting; do not hand-write lazy route wrappers.
- **Split inside a page when parts are not shown at once.** A page with twelve tabs in one
  chunk loads eleven tabs nobody opened. Lazy-load each tab, large dialog, wizard, sheet,
  chart and editor, with a loader shaped like it.
- **Load a heavy feature only when its trigger appears.** A maths renderer was half of a
  chat page's markdown chunk; load it when a message contains maths.
- **Heavy libraries (editors, terminals, syntax highlighters, chart and animation
  libraries) are always lazy.**
- **Do not over-split.** A chunk of a few kilobytes costs a request for nothing; split
  where a user action or a route boundary is.
- After any split, compare chunk counts and sizes before and after, and check that no
  library is now duplicated across chunks.

## 5. Data loading

- **Preload data, not only code.** Preloading a route on hover fetches its chunk; without
  a route loader the page still waits for chunk, then render, then request. Give the main
  pages a loader that primes the query cache (`ensureQueryData` or the equivalent), so
  code and data arrive together.
- **Run independent requests in parallel.** A loop that awaits one page of results before
  asking for the next is a waterfall; fetch pages concurrently or ask the server for a
  larger, properly paginated answer.
- **Paginate on the server for lists that can grow.** A table that fetches everything
  works until the customer with ten thousand rows signs in.
- **Keep the previous page's rows visible while the next loads** (placeholder data), so
  the table does not collapse and re-expand.
- **Set stale time on purpose.** Data that changes rarely should not refetch on every
  mount and window focus; data that must be fresh says so.
- **One cache entry per fact.** Two query keys for the same data fetch it twice and can
  disagree.
- **Never put the current time in a query key.** A key that holds "now", even rounded to
  the minute, changes as time passes; the next render then drops the loaded rows and
  fetches again. Key on what the user chose (the preset, or the explicit dates) and
  resolve "the last 30 days" to real dates inside the query function, when the request
  is sent. A refetch then moves the window forward, so new data still appears.
- **Cancel what the user left.** Pass the abort signal to the request.
- **Poll only while the thing being watched is on screen and unfinished.**

## 6. Rendering large screens

- **Paginate or virtualize a list of more than a few hundred rows.** Virtualization keeps
  the DOM small; pagination also keeps the request small.
- **Do not rebuild a chart or an editor on every render.** Create it once, update its
  data.
- **Keep typing fast:** a filter input must not re-render a large table on every
  keystroke. Defer the expensive part or debounce the query, not the input.
- **With the React Compiler on, do not add manual memoization;** flag only what it cannot
  fix (work done in effects, unstable keys, new objects passed to non-React libraries).
  Without a compiler, memoize after a profiler shows the cost.
- **Measure interaction latency on a mid-range phone profile,** not on a developer
  laptop.

## 7. Loading states and layout shift

A page that jumps when data arrives feels slow and broken even when it is fast.

- **Every route has a loader shaped like its page:** the same header, tabs, cards and
  table outline. A generic table skeleton on a page with no table is a jump.
- **The app shell's loader matches the real shell:** same header height, same menu width
  open and collapsed, the first menu row at the same height.
- **Measure it:** nothing should move more than a few pixels between loader and content.
  Reserve space for images, charts and anything whose size is known.
- **A centred spinner is for an action in progress,** not for a page.
- **Do not flash a loader for a fast response.** Show it after a short delay, and once
  shown keep it long enough to be read.
- **Buttons show a pending state while their action runs** and cannot be pressed twice.
- **A dialog never opens empty:** it opens with its loader or with data already in the
  cache.
- **One loading pattern per kind of content across the app,** built from design-system
  pieces: page, table, card or stat, chart, inline.

## 8. Assets

- **Fonts:** as few files as the design needs, preloaded, `font-display: swap`, with a
  metric-matched fallback so text does not shift when the font arrives.
- **Images:** explicit width and height, modern formats, lazy below the fold.
- **CSS:** one build, no unused framework layers; watch its size like the script budget.
- **Nothing render-blocking in the document head** that the first paint does not need.

## 9. Examples (React, TanStack Router and Query)

**A route that loads its data with its code.** The loader primes the cache, so preloading
on hover fetches the chunk and the data together. Set `defaultPreloadStaleTime: 0` on the
router when a query library owns freshness; otherwise the router's own preload cache
decides when data is stale.

```tsx
// routes/orders.tsx: thin wiring only
export const Route = createFileRoute('/orders')({
  staticData: { capability: 'orders.view' },
  loader: ({ context }) => context.queryClient.ensureQueryData(ordersQueryOptions()),
  pendingComponent: OrdersPageSkeleton,
  component: OrdersPage,
});

// app/router.ts
const router = createRouter({
  routeTree,
  context: { queryClient },
  defaultPreload: 'intent',
  defaultPreloadStaleTime: 0,
});
```

**A tab that loads only when opened,** with a loader shaped like the tab:

```tsx
const UsageTab = lazy(() => import('../../components/usage/UsageTab'));

function OrderTabs({ tab }: { tab: 'summary' | 'usage' }) {
  if (tab === 'summary') return <SummaryTab />;
  return (
    <Suspense fallback={<UsageTabSkeleton />}>
      <UsageTab />
    </Suspense>
  );
}
```

Never `fallback={null}` for something the user is waiting to see: that is a blank area.

**A table that keeps its rows while the next page loads:**

```tsx
const { data, isPending, isPlaceholderData } = useQuery({
  ...ordersQueryOptions({ page }),
  placeholderData: keepPreviousData,
});

if (isPending) return <TableSkeleton rows={10} />;
return <OrdersTable rows={data.rows} refreshing={isPlaceholderData} />;
```

**A query that waits for another must not show the empty state while it waits.** A
disabled query is `isPending` but not fetching; test `isLoading` for the spinner, and
show "nothing here" only when the query has really answered with nothing:

```tsx
const ledger = useQuery({ ...ledgerQueryOptions(accountId), enabled: accountId != null });

if (accountId == null || ledger.isPending) return <LedgerSkeleton />;
if (ledger.isError) return <LoadError onRetry={ledger.refetch} />;
if (ledger.data.rows.length === 0) return <EmptyState title="No transactions yet" />;
```

## 10. Measure in the field too

A build budget protects size; it does not tell you what users feel. Report the Core Web
Vitals (LCP, INP, CLS) from real sessions with the `web-vitals` library or your monitoring
tool, split by page, and treat a regression like a failed check.

## 11. What usually needs no work

Check before spending time: sensible query defaults, already-lazy heavy libraries, no
duplicated libraries, preloaded fonts. Say what is fine, so nobody "optimises" it later.

## 12. Sources

- Core Web Vitals: <https://web.dev/articles/vitals>
- Cumulative Layout Shift: <https://web.dev/articles/cls>
- Reduce JavaScript payloads with code splitting: <https://web.dev/articles/reduce-javascript-payloads-with-code-splitting>
- Virtualize large lists: <https://web.dev/articles/virtualize-long-lists-react-window>
- React `lazy`: <https://react.dev/reference/react/lazy>
- Vite performance guide: <https://vite.dev/guide/performance>
- Vite build and the manifest: <https://vite.dev/guide/backend-integration>
- TanStack Router, automatic code splitting: <https://tanstack.com/router/latest/docs/framework/react/guide/automatic-code-splitting>
- TanStack Router, preloading: <https://tanstack.com/router/latest/docs/framework/react/guide/preloading>
- TanStack Router, data loading: <https://tanstack.com/router/latest/docs/framework/react/guide/data-loading>
- TanStack Query, prefetching: <https://tanstack.com/query/latest/docs/framework/react/guides/prefetching>
- TanStack Query, query keys: <https://tanstack.com/query/latest/docs/framework/react/guides/query-keys>
- TanStack Query, paginated queries: <https://tanstack.com/query/latest/docs/framework/react/guides/paginated-queries>
- TanStack Query, disabling queries (`isLoading` versus `isPending`): <https://tanstack.com/query/latest/docs/framework/react/guides/disabling-queries>
- web-vitals library: <https://github.com/GoogleChrome/web-vitals>
- Interaction to Next Paint: <https://web.dev/articles/inp>
- Best practices for fonts: <https://web.dev/articles/font-best-practices>
