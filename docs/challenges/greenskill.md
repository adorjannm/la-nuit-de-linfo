# GreenSkill — `greenskill-analyser`

## Jury: two minutes

1. Open `.claude/skills/greenskill-analyser/SKILL.md`: the metadata (`name`, and a `description` with the trigger phrases, for example "reduce the resource consumption of this code" and `/greenskill-analyser`) and the workflow: find, fix the most valuable case, measure the same way before and after.
2. Read **Applied to the museum** below for the findings and measurements.
3. Note: the measured evidence below concerns the earlier gallery pages and shared state. The next candidate in the 3D tour (`src/features/tour/`) is listed under **Next candidate in the tour**; it is not yet measured.

## Next candidate in the tour (not yet measured)

`src/features/tour/state/tour-store.ts` (persist storage, `localStorage.setItem` near line 175): Zustand's `persist` serialises the `partialize`d record and calls `setItem` on every `set()`, including changes to fields that are not persisted (`overlay`, `travel`, `sceneStatus`, `compareTopic`), so opening or closing a panel and every travel step rewrite an identical record. Pattern: redundant storage I/O. Smallest fix: keep the last serialised string in the storage adapter and skip `setItem` when it is unchanged. Measurement: `scripts/browser-probe.js` counts Web Storage writes during the same scripted walk through one room, before and after.

GreenSkill is a Claude skill. It finds code in MUSEUM 2046 that wastes CPU, memory, storage or network I/O, or download size. It fixes the most valuable case with the smallest safe change, and it measures with the same command before and after. It reports neutral results honestly and never claims energy savings it did not measure. [Official challenge brief](https://www.nuitdelinfo.com/defis/01a21f23-42c9-7c60-89c8-11ec0c8b6ee4)

**Skill:** `.claude/skills/greenskill-analyser/`

- `SKILL.md`: trigger description and workflow.
- `references/waste-patterns.md`: search patterns, fixes and false positives for each kind of waste.
- `scripts/browser-probe.js`: Playwright init script that counts React renders, Web Storage calls, timers, listeners and network calls.
- `scripts/route-js-bytes.mjs`: JavaScript bytes each route of the static export loads.

**Applied to the museum:**

- `src/features/council/council-board.tsx`: the fix.
- `src/tests/e2e/council.spec.ts`: a guard against regressions.
- `scripts/measure-council.mjs`: the measurement.

The skill is not part of the app: nothing in `src/` imports it, and the static export does not include it.

## How to call it

The skill is committed with the repository, so Claude Code finds it in any clone, with no installation. Claude reads its description and applies the skill whenever a request matches, in French or in English:

| Request | Effect |
|---|---|
| « Réduis la consommation de src/features/council/council-board.tsx » | Detects, fixes one problem, measures before and after |
| « Ce composant est trop gourmand, optimise ses ressources » | Same, for the component under discussion |
| « Analyse la consommation de src/state, sans rien modifier » | Audit only: findings, suggested fixes and metrics |
| "Reduce the resource usage of the atrium floor plan" | Same as the first request |
| `/greenskill-analyser src/features/atrium` | Explicit command with a file, folder or feature |
| `/greenskill-analyser` | No target: it analyses the files changed on the current branch |

We checked both entry points in fresh non-interactive Claude Code 2.1.332 sessions (`npx claude -p`, told not to edit files; the working tree stayed clean):

- « Réduis la consommation de src/features/atrium/floor-plan.tsx. Analyse seulement : ne modifie aucun fichier. » The request does not name the skill. Claude's first action was to load `greenskill-analyser`.
- `/greenskill-analyser src/state audit only, do not edit files` loaded the skill. Claude then started step 1 (record the commit and the working-tree state).

To limit cost, we capped both runs at a few turns, so they stopped before writing a report. Skill selection by Claude is probabilistic, so one successful French trigger proves it can trigger, not that it always will.

## Workflow

1. **Scope**: the target, the project rules (owners, frozen contracts, no new dependencies), the commit, and the hot paths. A full page load is not the same as a client-side navigation.
2. **Detect**: a checklist per resource: rendering, loops, timers and hidden work, memory, storage, network, download. Search hits are only leads: each one is confirmed by reading the code, then ranked by impact × frequency.
3. **Choose one fix**: the smallest change that keeps behaviour and accessibility identical. Every other finding is listed with its owner.
4. **Measure before**: prefer deterministic counts (renders, writes, calls, bytes) and run a command you can repeat. Record the commit, OS, versions, runs, median and min–max. On a busy machine, interleave before and after runs.
5. **Fix and measure after**: run the same command on the same machine. If the result is neutral or worse, say so, and revert a change that adds complexity without a gain.
6. **Guard**: run the project checks, plus a test that fails if the waste comes back.
7. **Report**: scope, findings, fix, measurement, verdict, limitations. Counts and milliseconds are proxies: no energy, CO₂ or battery claims without an energy measurement.

## Run on the museum

We ran the skill on `src/features/council`, `src/features/atrium`, `src/state` and `src/components`, the areas this task could change, then ran a quicker pass over the rest of `src/`. In addition, a fresh Claude subagent received only `SKILL.md` and its reference. It repeated the analysis in audit-only mode while HEAD moved from `1b52bff` to `6de452e`. It ranked the Council finding first, found findings 2–4 too, and added findings 5, 6 and 7. It saw the Council fix land while it worked. It also reported eight unclear or missing instructions, which we fixed in `c228d0b`.

### Findings

| # | Where | Waste | How often | Status | Owner |
|---|---|---|---|---|---|
| 1 | `council-board.tsx` | Every ±5 click re-rendered all six gallery rows, but only one row changes | Every credit click | **Fixed** | D7 |
| 2 | `state/visitor-store.ts`, `onRehydrateStorage` | The persist middleware writes the whole record on every `setState`, including `isHydrated: true`. So after each full page load it rewrites the record it has just read. Actions called with unchanged values (`startVisit` with the current tour, for example) also write | Once per full page load, plus actions that change nothing | Not changed: low impact. Fix: skip identical serialized writes in `safe-storage.ts` | D1 |
| 3 | `state/safe-storage.ts` | When the browser blocks storage, every state change runs the storage check again, and the check throws again | Every state change, only with blocked storage | Not changed: rare path. Fix: remember the failure for the page's lifetime | D1 |
| 4 | `state/visitor-store.ts`, `setInvestments` | **Clear all** recreates all six gallery objects, so all six rows re-render once, even after the fix | Each **Clear all** | Not changed: rare action. Fix: keep unchanged objects | D1 |
| 5 | `evidenceDecisions` in the store | Audit entries only grow, and each storage write saves the whole list again | Grows with each decision | Not changed: needs a decision on the persisted contract | D1, D5, D7 |
| 6 | `challenges/evidence/evidence-inspector.tsx` | Each keystroke in the rationale re-renders the whole inspector, including both tables | Each keystroke | Not changed: work in progress in #44 | D5 |
| 7 | Site header, footer and atrium links | `/museum/` links to 14 other routes, including the Hall while it is locked. In production, Next.js prefetches each route whose link enters the viewport (Next 16.5 prefetching guide) | Each full page load | Not changed and not measured: `prefetch={false}` slows the first visit to those pages, a UX choice | D2 |

No findings: no loops over large data (every loop covers 3 stations or 6 galleries), no `setInterval`, `setTimeout` or `requestAnimationFrame`, no `fetch` or XHR, no listener leaks. No heavy libraries load: three, react-three-fiber, drei, recharts and motion are dependencies, but `src/` imports none of them.

### The fix

The store's `updateGallery` replaces only the changed gallery's progress object and keeps the other five. But `CouncilBoard` passed a new `change` function to every row on every render, and `GalleryRow` was not memoized, so all six rows re-rendered. Now `GalleryRow` is wrapped in `memo`, and `change` comes from `useCallback`, declared above the hydration early return to follow the rules of hooks. Behaviour, markup and accessibility do not change. Only the rows whose props changed re-render: one row per accepted click, and two when an over-budget alert moves between rows.

### Measurement

| | |
|---|---|
| Before | Static export built from `ba1e97f`: main `1b52bff` plus the skill and tooling, with `src/` identical to main |
| After | Static export built from `6de452e`: the fix `07723f0` plus the interleaved measurement script |
| Measured from | Checkout `6de452e`, clean working tree |
| Machine | Windows 11 Pro (NT 10.0.26300, x64), Intel Core i7-12700H, shared with other builds during the runs |
| Software | Node v24.2.0, Playwright 1.65.2, headless Chromium 159.0.8154.6, production build (`npm run build`) |

Commands (PowerShell; we kept the "before" export in a scratch folder outside the repository, and any folder works):

```powershell
git checkout ba1e97f
npm run build
Copy-Item -Recurse out ..\out-before
git checkout 6de452e
npm run build
node scripts/measure-council.mjs --out ..\out-before --out out --runs 9
node .claude/skills/greenskill-analyser/scripts/route-js-bytes.mjs --out ..\out-before /council/
node .claude/skills/greenskill-analyser/scripts/route-js-bytes.mjs --out out /council/
```

`measure-council.mjs` serves both exports and runs them alternately, in the opposite order on every run, so background load affects both builds alike. Each run opens `/council/` in a fresh browser context and runs two phases:

- **Counts**: with the skill's probe loaded, Playwright clicks **+5 credits to The Planet** 20 times (5 → 100 credits). After each click it reads the renders, the commits, the rows re-rendered and the storage writes.
- **Script time**: in another context without the probe, so its bookkeeping cannot bias the timing, a page script alternates +5 and −5 on The Planet 400 times after 25 warm-up cycles. It times the loop with `performance.now()`. A run is rejected if the final amount is not back to 0.

| Metric (unit) | Runs | Before: median (min–max) | After: median (min–max) | Change |
|---|---|---|---|---|
| Component renders per +5 click (count) | 9 × 20 clicks | 20 (20–20) | 5 (5–5) | −75 % |
| Gallery rows re-rendered per click (count) | 9 × 20 clicks | 6 (6–6) | 1 (1–1) | −83 % |
| React commits per click (count) | 9 × 20 clicks | 1 | 1 | unchanged |
| `localStorage.setItem` calls per click (count) | 9 × 20 clicks | 1 | 1 | unchanged |
| Main-thread script time per click (ms) | 9 × 400 clicks | 0.567 (0.532–0.604) | 0.404 (0.374–0.456) | −29 % |
| `/council/` JavaScript, raw / gzip (bytes) | 1 (deterministic) | 495,876 / 151,481 | 495,911 / 151,508 | +35 / +27 |

Script time per run, in ms per click:

- Before: 0.5315, 0.6035, 0.5600, 0.5323, 0.5685, 0.5550, 0.5972, 0.5760, 0.5673.
- After: 0.3735, 0.4145, 0.4213, 0.3752, 0.3785, 0.4037, 0.4042, 0.4557, 0.3882.

The ranges do not overlap. The count phase gave identical values in all 9 runs.

**Verdict: improved.** Each credit click now runs 5 component renders instead of 20 and re-renders one gallery row instead of six. Main-thread script time per click falls by 29 % (median). The fix costs 35 more bytes of JavaScript on `/council/` (27 gzipped). Storage writes and commits do not change.

**Guard:** `src/tests/e2e/council.spec.ts` covers the budget flow and the over-budget alert. It also asserts which rows each click re-renders. Against an export of unmodified main (`1b52bff`) it fails with `[6, 6, 6]` and `[6, 6]`. After the fix it passes on desktop and mobile Chromium.

## Limitations

- The render counts come from React's DevTools hook and the `PerformedWork` fiber flag. React DevTools uses the same signal to highlight renders. These internals have been stable since React 16, but they are not a public API.
- Script time is a proxy for CPU work. We did not measure energy, battery or CO₂, and we claim no savings in those units. The loop uses synthetic clicks (`HTMLElement.click()`) in headless Chromium and excludes style, layout and paint. Absolute times depend on machine load. Before we interleaved, two runs taken minutes apart gave reversed medians: 0.272 ms before against 0.379 ms after, with overlapping ranges. We do not report those runs as a result.
- The gain is a fraction of a millisecond per click. A visitor who spends 100 credits clicks at least 20 times. The method and the regression guard matter more than the absolute saving.
- We used one machine and one browser engine.
- Detection relies on search patterns and on reading the code. Waste that only shows under runtime profiling can be missed.

## Demo steps for the jury

1. Clone the repository, run `npm ci`, then open Claude Code at the repository root.
2. Ask « Réduis la consommation de src/state, analyse seulement », or type `/greenskill-analyser src/features/atrium`. Claude applies the skill and reports findings in the format above.
3. Ask for a fix, for example « Réduis la consommation de src/features/council/council-board.tsx ». The skill then measures, fixes and measures again with the same command.
4. To reproduce our evidence, run the commands in "Measurement". To see the guard, run `npm run build` then `npx playwright test src/tests/e2e/council.spec.ts`.
