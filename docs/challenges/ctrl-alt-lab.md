# Ctrl+Alt+Lab — GAIA-46, a simulated city sensor

**Where:** `/challenges/gaia-46/` (static page, no account, works offline once loaded).
**Code:** `src/features/challenges/gaia/`:
- `simulation.ts`: pure logic (seeded generator, bounds, history, threshold)
- `gaia-monitor.tsx`: the UI
- `simulation.test.ts`: unit tests

## Story

In 2046, small sensors on lamp posts track the air of every street. GAIA-46 is a **fictional** IoT device in the Planet gallery's city. It reports temperature, fine particles (PM2.5) and humidity, draws a live trend and raises an alert when the street gets too hot.

## The device (simulated)

| Measure | Unit | Normal range | Heatwave test range |
|---|---|---|---|
| Temperature | °C | 16–31 (centred on 24) | 36–41 (centred on 38) |
| Fine particles PM2.5 | µg/m³ | 3–45 | 3–45 |
| Relative humidity | % | 30–85 | 20–70 |

- Each value follows a **bounded, mean-reverting random walk** from a seeded generator (mulberry32, seed 46). It is plausible and evolving, and the same seed always gives the same sequence.
- A new reading arrives **every 1.5 seconds**, only while the page is visible.
- History is **capped at 60 readings**, about one minute.
- The **35 °C threshold is illustrative** for this demo. It is **not health guidance**.
- The page, the status box, the chart caption and the closing note all say that the data is simulated. No real measurement is read, imitated or stored, and nothing is sent anywhere.

## What the demo shows

| Requirement | How it is shown |
|---|---|
| Fictional IoT device | "Simulated data · fictional device" badge, and a note explaining how the values are generated |
| Plausible evolving data | Three metrics with units, updating every 1.5 s within realistic ranges |
| Live chart | SVG temperature trend over the last 60 readings, with the dashed threshold line. Built with plain SVG, so it adds no extra library weight |
| Threshold alert | The status box switches to **Alert** (in text and colour, not colour alone). Screen readers hear it **once when the threshold is crossed**, not on every tick |
| Manual trigger / reset | **Trigger heatwave test**: the very next reading is ≥ 35 °C. **Reset to normal**: the very next reading is back in the normal range |
| Accessible alternative | A data table of the latest 10 readings with a status column, a chart caption, and a **Pause readings** button (moving content can be stopped) |

## Demo steps for the jury

1. Open `/challenges/gaia-46/`. After a moment, the readings start and the status reads *Normal*.
2. Watch the chart and the table update every 1.5 seconds. All three values move but stay plausible.
3. Click **Trigger heatwave test**. The temperature jumps above 35 °C at once. The status box turns into **Alert**, and the table rows say "Above threshold".
4. Click **Reset to normal**. The next reading is back below the threshold, and the status returns to *Normal*.
5. Click **Pause readings**: updates stop. Click **Resume readings**: they continue.
6. Switch to another browser tab and come back. No readings were generated while the page was hidden.

## Implementation notes

- The UI keeps a single `setInterval`. It starts only when `document.visibilityState === 'visible'`, stops on `visibilitychange` and on pause, and is **always cleared when the component unmounts**.
- Timestamps strictly increase, so table rows stay unique even when a trigger and a tick happen in the same millisecond.
- The shared `SensorReading` type from `@/domain/types` is used unchanged.

## Tests

`npm run test` (`simulation.test.ts`) covers:
- determinism: same seed gives the same sequence, a different seed gives a different one
- bounds: 2,000 steps with several seeds stay inside every range
- normal mode never crosses the threshold
- the trigger exceeds the threshold on the next reading and stays above it
- reset is back below the threshold on the next reading
- history is capped at 60 and keeps the newest readings, without mutating the old array
- the threshold boundary: 34.9 is normal, 35.0 is an alert, NaN is not an alert
- crossings only: alert and cleared are reported on a change, never on repeated ticks

## Integration (D1/D3)

- The page is reachable directly. Adding it to `ROUTES` and linking it from `/challenges` belongs to D1, as for Data Detective.
- The product spec places GAIA-46 "in Planet". A link or panel from the Planet room belongs to D3. `GaiaMonitor` can be embedded as is.
