# Waste patterns: how to find, fix and measure them

Run the searches with ripgrep (`rg`) or the Grep tool, then **read each hit in context**. A hit
is a lead, not a finding. Patterns assume TypeScript or JavaScript unless a section says
otherwise; add `-g '!node_modules'` if the tool does not skip it already.

## React and Next.js rendering (CPU)

```sh
rg -n -e "useStore\(\)" -e "Store\(\(\w+\) => \w+\)" -e "useSelector\(\(\w+\) => \w+\)"     # whole-store subscriptions
rg -n -e "\(\w+\) => \w+\.\w+\)" -e "use\w*Store\(select\w+\)"                              # slice selectors: check what they return
rg -n -e "\.map\(\(" --glob "*.tsx"                                                         # rendered lists
rg -n -e "onChange=\{\(" -e "style=\{\{" -e "value=\{\{" --glob "*.tsx"                    # new objects or callbacks per render
rg -n -e "useEffect\(\(\) => \{" -A8 --glob "*.tsx"                                          # effects: check dependencies and cleanup
```

| Waste | Waste when | Smallest fix | Not waste when |
|---|---|---|---|
| Whole store or whole-object subscription | The component reads one field but re-renders when anything in the object changes | Select the field or a primitive derived from it; split the component so only the part that needs the object subscribes | The component really renders every field |
| List rows re-rendered by their parent | One item changes and every row re-runs | `memo(Row)` plus stable props: `useCallback` for handlers; unchanged items keep their object identity | Rows are plain elements, or the probe's `touched()` already shows only the changed rows re-render. Do not guess from list size: even six rows updated on every click are worth measuring |
| New callbacks or objects on every render | They are passed to a **memoized** child, which then re-renders anyway | `useCallback` / `useMemo`, or hoist constants out of the component | The child is not memoized (an inline function then costs almost nothing) |
| Expensive derivation in render | Large input sorted, filtered or parsed on every render | `useMemo` keyed on the input, or compute once outside React | The input is a few dozen items |
| Effect without correct dependencies | It runs after every render or sets state in a loop | Correct dependencies; derive during render instead of syncing state | — |
| Context value recreated on every render (`value={{`) | Every consumer re-renders | `useMemo` the value, or split the context | — |

Measure: renders per interaction with `scripts/browser-probe.js` (`reactRenders`, and
`touched('li')` for how many list rows re-rendered). Guard with a Playwright test on the count.

## Timers, listeners and hidden work (CPU, memory)

```sh
rg -n -A6 -e "setInterval\(" -e "setTimeout\(" -e "requestAnimationFrame\("   # check for clear*/cancel* in the cleanup
rg -n -A6 -e "addEventListener\(" -e "\.subscribe\(" -e "\.observe\("        # check the matching remove/unsubscribe/disconnect
rg -n -e "visibilitychange" -e "document\.hidden" -e "IntersectionObserver"   # existing pause logic, if any
```

| Waste | Smallest fix |
|---|---|
| Interval or timeout without cleanup | Return a cleanup from the effect that clears it; keep the id in a ref |
| Listener added without removal (or removed with a different function) | Remove the same function in the cleanup, or pass an `AbortController` signal |
| Subscription or observer never released | Call the returned unsubscribe or `disconnect()` in the cleanup |
| Loop that keeps running while the tab is hidden or the element is off-screen | Pause on `visibilitychange` when `document.hidden`; `IntersectionObserver` for off-screen work; `frameloop="demand"` in react-three-fiber |
| Polling where an event exists | Subscribe to the event (`storage`, `visibilitychange`, a store subscription), or lengthen and pause the interval |
| Animation that ignores reduced motion | Respect `prefers-reduced-motion` and stop the loop when it matches |

Measure with `browser-probe.js`: `activeIntervals` after navigating away and back;
`addEventListenerCalls` against `removeEventListenerCalls` over a mount and unmount;
timer calls during a fixed wait while the page is hidden. To simulate a hidden tab, override
`document.hidden` and `document.visibilityState` in `page.evaluate` and dispatch
`visibilitychange`.

## Memory growth

```sh
rg -n -e "\.push\(" -e "\[\.\.\.\w+, " -e "new Map\(\)" -e "new Set\(\)"   # then check for a cap or eviction
```

| Waste | Smallest fix |
|---|---|
| Arrays that only grow (histories, logs, samples, module-level lists) | Cap the length (`slice(-N)`) or use a ring buffer |
| Module-level caches without eviction | Size limit or LRU; `WeakMap` when keys are objects |
| Closures that retain large data | Keep only the needed fields; release references in the cleanup |

Measure: length after N operations in a unit test; heap used after `global.gc()` in Node
(`node --expose-gc`, `process.memoryUsage().heapUsed`); heap snapshots in the browser.

## Storage and network I/O

```sh
rg -n -e "localStorage\." -e "sessionStorage\." -e "indexedDB" -e "persist\(" -e "writeFile"
rg -n -e "onRehydrateStorage" -e "setState\(\{ ?is"                          # state flags set through a persisted store
rg -n -B3 -A3 -e "fetch\(" -e "axios\." -e "XMLHttpRequest"                  # look for loops and effects around them
rg -n -e "<Link" --glob "*.tsx"                                              # Next.js links prefetch when visible
```

| Waste | Smallest fix |
|---|---|
| Writes on every change, including identical values | Skip the write when the serialized value is unchanged; write only on real changes; debounce bursts and flush on `pagehide` |
| Persistence middleware writing when a non-persisted field changes (Zustand `persist`: `partialize` filters *what* is written, not *when*, so `setState({ isHydrated: true })` rewrites the stored record) | Skip identical serialized writes in the storage adapter, or keep ephemeral flags outside the persisted store |
| Storage access retried after the browser refused it (each attempt throws again) | Remember the failure for the page's lifetime. Test it with an injected counting storage: the browser probe cannot see this path |
| Storage read during render | Read once (store hydration, `useSyncExternalStore`, a module cache) |
| Calls inside a loop (N+1) | One batched call, a bulk endpoint, or `Promise.all` with a concurrency limit |
| The same request repeated | Cache immutable responses; share one in-flight promise; fetch once per route |
| Polling a server | Longer interval, pause when hidden, conditional requests (`ETag`) or push |
| Links prefetching routes few visitors open (footer pages, locked areas) | `prefetch={false}` on those links only. It makes their first navigation slower: a UX decision for the page owner |

Measure: `storageSetItem`, `storageCharsWritten`, `fetchCalls`, `xhrCalls` from
`browser-probe.js` over the same scripted flow; requests and bytes (prefetches included) with
Playwright's `requestfinished` event and `request.sizes()`. Browsers may coalesce identical
writes internally, so report calls issued by the page, not disk writes.

## Download size (bundle)

```sh
rg -n -e "from 'three" -e "from '@react-three" -e "from 'recharts" -e "from 'chart.js" -e "from 'd3" -e "from 'motion" -e "from 'framer-motion" -e "from 'leaflet"
rg -n -e "import \* as" -e "from 'lodash'"
rg -l "^'use client'"                                                       # client components: do they need to be?
```

| Waste | Smallest fix |
|---|---|
| Heavy library on a route or component that is rarely shown | Load on demand: `next/dynamic`, `React.lazy` with `Suspense`, or `import()` on interaction |
| Whole-package import | Named imports of the needed functions or icons |
| Client component without state, effects or handlers | Drop `'use client'` so it renders on the server or at build time |
| Oversized images or fonts | Compress, modern formats, explicit sizes, lazy loading |

Measure: `node scripts/route-js-bytes.mjs --out out /route/` on a production build, before and
after (deterministic); `npx next analyze --output` (Next.js 16.1+) for the module graph.
Next.js already splits client code per route, and each lazy chunk costs a request: lazy load
only code that is large or rarely used.

## Other languages (same method)

| Language | Waste | Fix |
|---|---|---|
| C#, Java | String concatenation with `+=` in a loop | `StringBuilder` |
| Any | Web service or database call inside a loop (N+1) | Batch request, `IN (...)` query, eager loading, cache |
| Python | Repeated membership tests on a list; building large lists only to iterate once | `set` for membership; generators |
| SQL | `SELECT *` on wide tables, missing index on a filtered column, one query per row | Select the needed columns, add the index, one set-based query |
| Any | Reading a file or configuration on every call | Read once, cache with invalidation |

Measure with the language's profiler or a benchmark of at least 5 runs (report the median),
and keep the exact command in the report.
