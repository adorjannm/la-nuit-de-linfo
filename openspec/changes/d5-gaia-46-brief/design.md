## Context

#32 built GAIA-46 as a seeded, bounded, mean-reverting random walk with a 60-reading history, a visibility-aware interval, a pause button, a crossings-only live region and a table alternative. This change keeps all of that (see proposal.md for the gaps it closes). The shared `SensorReading` type and the visitor store stay unchanged, and no dependency is added.

## Goals / Non-Goals

**Goals:**

- Data that reads as a plausible street day, still deterministic and bounded so tests can pin its shape.
- Changes in other owners' files kept to single lines that merge cleanly with parallel branches.

**Non-Goals:**

- Real measurements, places or statistics. Every number is an illustrative simulation parameter.
- Hover tooltips on the charts. The table is the text alternative.
- Keeping readings or the test mode between visits.

## Decisions

- **Expected level plus a bounded deviation.** Each quantity has an expected level for the simulated time of day. #32's mean-reverting walk now moves the deviation from that level, not the value itself. The deviation is clamped to its steady-state spread (noise / pull), so after a mode switch the next reading rejoins the new pattern at once. Alternative: adding a sine to #32's walk, which drifts and can cross the threshold in normal mode.
- **Shapes.**
  - Temperature is a daily cosine: mean 24 °C, ±5 °C, warmest at 15:00.
  - Expected humidity is 60 % minus 3 points for each °C above the mean, computed from the temperature just simulated, so the two move apart reading by reading.
  - PM2.5 is an 8 µg/m³ background plus two bell-shaped rush-hour bumps, at 08:00 and 18:30, with hour distances taken around the clock.
- **Simulated clock in the existing timestamp.** `SensorReading.timestamp` holds simulated epoch milliseconds, read as UTC. It starts at 06:00 on a fictional day in 2046 and advances 15 minutes per reading. The shared type stays unchanged, and every visitor sees the same clock whatever their time zone. Alternative: a separate clock field, which would change the shared contract.
- **Exceedance test as a mode.**
  - « Simuler un dépassement » switches to a heat mode (expected 38.5 °C ± 2, clamped to 36–41 °C) and generates the next reading immediately, even while paused. Reset does the same in normal mode.
  - The next reading is computed outside the React state updater, so the seeded generator advances exactly once per reading.
- **Focus-safe controls.**
  - Trigger and reset use `aria-disabled` rather than `disabled`, so keyboard focus stays on the pressed button.
  - The pause button changes its label, so it does not also set `aria-pressed`.
- **Small multiples.**
  - Three SVG charts share one simulated time axis, one quantity each. The threshold line is on the temperature chart only, so there is no dual axis.
  - The SVG width follows its container, so labels keep their size on a phone.
- **Entry point in the shared gallery shell.**
  - `GaiaSensorEntry` renders only for the Planet gallery. It is mounted in the gallery shell with one import and one element, on lines apart from #44's Data Detective mount.
  - The anchor ID lives in a plain module (`planet-entry.ts`), so the server-rendered sensor page can link back to it.
- **Route placement.** `gaia46` sits just before `challenges` in `ROUTES`, a line away from `dataDetective`, so parallel branches merge cleanly.

## Risks / Trade-offs

- [Another feature could read GAIA timestamps as real dates] → Nothing else reads them. The PR flags the change for D1.
- [Edits in other owners' files: D1's `ROUTES` and hub entry, D3's gallery shell] → One line or element each, approved by the supervising dev and listed in the PR for asynchronous review.
- [The model's numbers could be read as facts] → Every view labels the data simulated and the device fictional. The page and the jury notes call the numbers illustrative.
