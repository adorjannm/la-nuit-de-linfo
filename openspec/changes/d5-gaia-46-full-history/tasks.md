## 1. Full history

- [x] 1.1 Render the latest-readings table and a full-history table from one table component, the full one inside a `<details>` below the latest table. Verify in the browser that it starts collapsed and opens from the keyboard.
- [x] 1.2 Add Adorján's case to `src/tests/e2e/gaia.spec.ts`: trigger, reset, 11 more readings, then the alert is absent from the latest table and present in the expanded full history. Verify it passes on Chromium and mobile.
- [x] 1.3 Describe the full history in `docs/challenges/ctrl-alt-lab.md` (readability evidence and demo steps).

## 2. Chart end labels

- [x] 2.1 Label the axis ends "Oldest reading" and "Latest reading" in a row under the simulated times, with "Oldest reading" anchored at the oldest point once both labels fit. Verify in the browser at desktop width and 375 px, while the history fills and once it is full.
- [x] 2.2 Assert both labels on the last chart once the history is full, in `gaia.spec.ts`.
- [x] 2.3 Describe the readings as 15 simulated minutes apart in the chart caption and the jury notes, instead of stating a span.

## 3. Integration

- [x] 3.1 Run `npm run check` and the Playwright suite against the static export, and validate with `npx openspec validate d5-gaia-46-full-history --strict`.

## Workflow follow-up

- Archive this change after the PR that carries it merges, so `street-sensor` gains both requirements.
