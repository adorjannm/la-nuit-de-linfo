## 1. Exceedance test button

- [x] 1.1 Label the trigger « Simuler un dépassement » with `lang="fr"` and an English hint through `aria-describedby`, keeping the immediate next reading. Verified by `src/tests/e2e/gaia.spec.ts`: label language, accessible description, and an alert while paused.
- [x] 1.2 Keep focus on the pressed control with `aria-disabled`, and drop `aria-pressed` from the label-changing pause button. Verified by the keyboard step in `gaia.spec.ts`.

## 2. Credible simulated data

- [x] 2.1 Model a compressed day on a simulated clock (15 minutes per 1.5 s reading, from 06:00): a temperature cycle, humidity against temperature and PM2.5 rush-hour peaks, keeping determinism and bounds. Verified by the "compressed daily cycle" tests in `simulation.test.ts`.
- [x] 2.2 Keep normal temperatures within 17–31 °C, and make trigger and reset act on the next reading at every simulated time of day. Verified by `simulation.test.ts`.
- [x] 2.3 Show the simulated time in a tile, in the table and under the charts, and split the chart into temperature, humidity and PM2.5 on one time axis. Verified by `gaia.spec.ts` (newest row 15 simulated minutes later) and by hand on the static export at desktop width and 375 px.
- [x] 2.4 Date the alert and describe the simulated automatic response. Verified by the `alertStartedAt` tests and the "Alert since" step in `gaia.spec.ts`.
- [x] 2.5 Document the time scale and the model in `docs/challenges/ctrl-alt-lab.md`.

## 3. Device identity

- [x] 3.1 Add "The device" section (name, what it measures, where it would be installed, why it matters), labelled fictional, with no real-world statistics. Verified by the identity assertions in `gaia.spec.ts`.
- [x] 3.2 Add the identity table and the scoring-grid-to-evidence table to `docs/challenges/ctrl-alt-lab.md`.

## 4. Way in from The Planet

- [x] 4.1 Add `ROUTES.gaia46` together with the page, and link the page back to the Planet card. Verified by the smoke suite, which requests every route directly.
- [x] 4.2 Add the Planet-only "Street sensor GAIA-46" card and mount it in the gallery shell. Verified by the Planet round trip in `gaia.spec.ts`, and in the static export, where only `out/museum/planet/index.html` contains the card.
- [x] 4.3 Mark the `ctrl-alt-lab` hub entry ready, with the demo and jury-notes links. Verified by `challenge-entries.test.ts` and the hub's e2e test.

## 5. Integration

- [x] 5.1 Run `npm run check` and the Playwright suite against the static export (Chromium and mobile) on the branch merged with `main`.
- [x] 5.2 Validate this change with `npx openspec validate d5-gaia-46-brief --strict`.

## Workflow follow-up

- The code (#50) merged before this record was ready, so the follow-up PR that adds the record also archives it, creating `openspec/specs/street-sensor/`.
