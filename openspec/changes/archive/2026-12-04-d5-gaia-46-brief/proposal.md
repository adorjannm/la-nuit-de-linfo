## Why

GAIA-46 (#32) is our Ctrl+Alt+Lab entry, but it missed four points of the official brief: the required « Simuler un dépassement » button, data that moves like a real street rather than random values, a stated identity for the device, and a way to reach it from the museum. Each gap touches a criterion of the brief's scoring grid (#48).

## What Changes

- The exceedance-test button reads « Simuler un dépassement », marked as French, with an English hint. It still adds the next reading at once.
- The simulated readings follow a compressed summer day on a stated time scale: one reading every 1.5 s stands for 15 simulated minutes. Temperature follows a daily cycle, humidity moves against it and PM2.5 peaks at rush hours. The page shows the simulated time of day.
- The alert says when it started and describes a simulated automatic response.
- A "The device" section gives the sensor's name, what it measures, where it would be installed and why it matters to The Planet gallery. Everything stays labelled simulated and fictional.
- The Planet gallery shows a "Street sensor GAIA-46" card that leads to the sensor page, which links back.
- The sensor page gets the shared route `ROUTES.gaia46` (`/challenges/gaia-46/`), and the /challenges/ hub lists Ctrl+Alt+Lab as ready.
- Three small charts (temperature with the threshold, humidity, PM2.5) on one simulated time axis replace the single chart, and the table lists all three values.

## Capabilities

### New Capabilities

- `street-sensor`: the GAIA-46 simulated street sensor: its readings, exceedance test, alert, identity and entry point in The Planet. #32 has no spec, so this capability also records the #32 behavior that this change keeps (pause, crossings-only announcements, table alternative).

### Modified Capabilities

None.

## Impact

- Code: `src/features/challenges/gaia/` (D5), `src/app/challenges/gaia-46/page.tsx`, one `ROUTES` line in `src/domain/constants.ts` (D1), one import and one element in `src/features/gallery/gallery-shell.tsx` (D3), and the `ctrl-alt-lab` entry in `src/features/challenges/challenge-entries.ts` (D1).
- Tests and docs: `simulation.test.ts`, `src/tests/e2e/gaia.spec.ts`, `docs/challenges/ctrl-alt-lab.md`.
- Shared contract: `SensorReading` is unchanged. Its `timestamp` now holds the simulated clock, and no other feature reads GAIA timestamps. No new dependency.
