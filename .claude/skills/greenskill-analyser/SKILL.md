---
name: greenskill-analyser
description: "Detects and fixes code that wastes CPU, memory, storage or network I/O, then proves the gain with the same measurement before and after. Use when asked to « réduire la consommation » or « réduis la consommation de ce code », « optimiser les ressources », « code trop gourmand », « éco-concevoir », « alléger ce composant », « éviter les rendus inutiles », or to 'reduce resource usage', 'make this code greener', 'cut wasted re-renders, timers or storage writes', or when invoked as /greenskill-analyser followed by a file, folder or feature. Works on TypeScript, React and Next.js first, and on other languages. Reports neutral results honestly and never claims energy savings it did not measure."
license: MIT
compatibility: Written for Claude Code. The measurement helpers need Node.js 18+, and browser metrics also need Playwright with Chromium.
---

# GreenSkill analyser

Find code that does work nobody needs (CPU, memory, storage or network I/O), fix the most
valuable case with the smallest safe change, and prove the effect with a repeatable
measurement taken **before and after with the same command**. Answer in the user's language:
in French when the request is in French.

Helpers in this skill's folder (`${CLAUDE_SKILL_DIR}`; in this repository
`.claude/skills/greenskill-analyser/`):

- [references/waste-patterns.md](references/waste-patterns.md): search patterns, typical fixes
  and false positives for each kind of waste. Read it during step 2.
- `scripts/browser-probe.js`: Playwright init script that counts React renders, Web Storage
  calls, timers, event listeners and network calls during a scripted interaction.
- `scripts/route-js-bytes.mjs`: JavaScript bytes each route of a static export loads.

## 1. Scope the target

- The target is what follows `/greenskill-analyser` (a file, folder, feature or `diff`) or the
  code the user points at (« ce composant », a pasted snippet). With no target, use the files
  changed on the current branch (`git diff --name-only origin/main...HEAD`) and say so. If that
  is empty too, ask which part of the code to analyse.
- Read the project rules first (`AGENTS.md`, `CLAUDE.md`, `README.md`): ownership, frozen
  contracts, "no new dependencies", required checks. They constrain which fixes are allowed.
- Record `git rev-parse HEAD` and `git status --short` now. Other people may commit while you
  work; check both again before reporting.
- Note the runtime (browser, Node, other) and the **hot paths**: code that runs per frame, per
  keystroke or click, per render, per request or per loop item. Tell a full page load (direct
  URL, reload: scripts start again) from a client-side navigation (state and modules stay in
  memory). Waste on a hot path matters; code that runs once rarely does.
- If the user only asks for an audit (« analyse », « audit », "report only"), stop after step 2
  and report with the audit format in step 7. Otherwise continue.

## 2. Detect

Go through the checklist with [references/waste-patterns.md](references/waste-patterns.md).
Search hits are leads: open each one and confirm it in context before calling it a finding.

| Resource | Waste to look for |
|---|---|
| CPU (rendering) | Components that re-render although their output cannot change: subscriptions to a whole store or a whole object slice, list rows without `memo`, new callbacks or objects passed to memoized children on every render, expensive derivations recomputed on every render |
| CPU (loops) | Repeated work inside loops: string building by copy, `[...acc, x]` or `{...acc}` in `reduce`, lookups by nested scan instead of `Map`/`Set`, regex or `JSON` parsing per item, sorting inside a loop |
| CPU (time) | Polling with `setInterval` where an event exists, timers, `requestAnimationFrame` loops or animations that keep running while the tab is hidden or the element is off-screen |
| Memory | Arrays, maps or caches that only grow (histories, logs, memo caches without a cap), listeners, observers, intervals and subscriptions without cleanup, closures that retain large objects |
| Storage I/O | Writes on every change even when the value is identical, writes in loops, synchronous storage reads in render |
| Network | Calls inside loops (N+1), the same request repeated without cache or de-duplication, polling, fetching on every mount or render |
| Download | Heavy libraries imported eagerly by routes or components that rarely need them (3D, charts, animation, maps, editors), whole-package imports, oversized images or fonts, preloading everything |

For each finding record: `file:line`, the waste, what repeats and how often (per click, per
frame, per load), whether it is on a hot path, and the owner of the code if the project names
one. Rank by impact × frequency, then by risk of the fix.

## 3. Choose one fix

- Pick the finding with the best impact-to-risk ratio. Fix **one** thing per change so the
  measurement can be attributed to it.
- Smallest change that removes the waste, with identical behaviour and accessibility. Do not
  change public APIs, persisted data formats, shared contracts or other owners' modules
  without the user's agreement. No new dependencies unless the user asks.
- List every other finding as "detected, not changed", with its owner and the reason.

## 4. Measure before

Choose a metric the fix should move and a command you can run again unchanged. Prefer
deterministic counts (renders, writes, calls, bytes) over timings; add a timing only as a
secondary metric with its spread.

| Waste | Metric (unit) | How |
|---|---|---|
| Re-renders | component renders per interaction (count) | Playwright + `browser-probe.js`: `window.__greenskill.snapshot().reactRenders`, `touched(selector)` for rows |
| Storage or network I/O | `setItem`, `fetch`, XHR calls and characters written per scripted flow | Playwright + `browser-probe.js` |
| Requests and transfer, including prefetches and lazy chunks | requests and bytes per flow | Playwright: count `page.on('requestfinished')` and sum `(await request.sizes()).responseBodySize` |
| Timers and listeners | intervals still active after leaving a view; add vs remove listener calls | Playwright + `browser-probe.js` (navigate away and back) |
| Download size | JS bytes per route, raw and gzip (bytes) | `node "${CLAUDE_SKILL_DIR}/scripts/route-js-bytes.mjs" --out out /route/` after a static build; `npx next analyze --output` on Next.js 16.1+ |
| CPU in Node code | median wall time over ≥ 5 runs (ms), or a CPU profile | a small benchmark script calling the function N times; `node --cpu-prof` |
| Memory | heap used after N operations (bytes), retained objects | `node --expose-gc` and `process.memoryUsage()`; a browser heap snapshot |
| Browser CPU | script time per interaction (ms), median of ≥ 5 runs | Chrome DevTools Protocol `Performance.getMetrics` (`ScriptDuration`) around the interaction |

Probe usage with Playwright (production build, fresh context per run):

```js
await page.addInitScript({ path: '.claude/skills/greenskill-analyser/scripts/browser-probe.js' });
await page.goto(url);                                  // wait until the page is ready
await page.evaluate(() => window.__greenskill.reset());
// ... the exact interaction, the same every run ...
const counts = await page.evaluate(() => window.__greenskill.snapshot());
```

The probe counts from the first script of the page. To measure page-load work (hydration
writes, prefetches), do not reset: wait for a defined ready condition and read the counters.
It cannot see code paths where the browser refuses the API itself (for example blocked
storage, which throws on `window.localStorage`): cover those with a unit test that injects a
counting fake.

Record: commit SHA, OS, runtime and browser versions, build mode, the exact command, the
metric and unit, the number of runs, the median and min–max. Keep the raw output. When the
machine is shared or busy, interleave before and after runs in the same session instead of
measuring them minutes apart.

## 5. Fix, then measure after

- Apply the fix with a short comment that says why (what no longer repeats).
- Rebuild the same way and run the **same command** the same number of times on the same
  machine. Compare medians.
- Report a trade-off when there is one (for example a few more bytes of JS for many fewer
  renders).
- If the result is neutral or worse, say so. Revert a change that adds complexity without a
  measured gain.

## 6. Guard

- Run the project's checks (lint, typecheck, unit tests, build, end-to-end tests).
- Add a focused test: a unit test for changed logic, and when the metric is deterministic a
  test that fails if the waste comes back (for example a Playwright test that asserts a click
  re-renders only one row, or that a flow writes storage at most N times).

## 7. Report

Check `git rev-parse HEAD` and `git status --short` again, and say if the code changed under
you. Then use this structure, in the user's language:

1. **Scope**: what was analysed, at which commit.
2. **Findings**: table with location, waste, frequency, status (fixed / detected, not
   changed) and owner.
3. **Fix**: what changed and why it is safe.
4. **Measurement**: environment, command, metric and unit, runs, median before → after,
   min–max for timings.
5. **Verdict**: improved, neutral or worse, in measured terms.
6. **Limitations**: what the metric does not show.

For an audit only, report 1 and 2, with the smallest fix and the metric you would use for each
finding, the categories where you found nothing, and what you did not check.

## Honesty rules

- Every number comes from a command run in this session. Never estimate, extrapolate or
  invent a measurement, a benchmark or a source.
- Counts and bytes are proxies for CPU, I/O or transfer. Do not turn them into energy, CO₂ or
  battery claims unless energy itself was measured (for example with a power meter or RAPL).
  Say "6 times fewer component renders per click", not "6 times less energy".
- Compare like with like: same build mode (production), same machine, same browser, same
  scripted input.
- Keep behaviour identical. A fix that changes what users see or what is stored is not an
  optimization; ask first.
