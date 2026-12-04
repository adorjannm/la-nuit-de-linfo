## Why

Adorján's review of #32 raised two points that #50 did not settle. The charts plot up to 60 readings, but their only text alternative, the table, lists the latest 10. An alert that has left those 10 rows is then visible only on charts that assistive technology skips. And the ends of the time axis need labels that stay true at any pace. #32's elapsed-time label, "about 1 minute ago", was wrong: 59 intervals of 1.5 s are 88.5 s, and pausing or manual triggers change that span.

## What Changes

- Below the latest-readings table, an expandable full history lists every reading the charts show (up to 60), newest first, with the same columns.
- The time axis labels its two ends "Oldest reading" and "Latest reading", in a row under the simulated times of day.
- The chart caption describes the readings as 15 simulated minutes apart instead of stating a span.
- The e2e test covers Adorján's case: trigger an alert, reset it, let 11 readings arrive, then find the alert in the expanded full history.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `street-sensor`: adds a full history of the readings as text, and labels the chart ends by reading rather than by elapsed time.

## Impact

- `src/features/challenges/gaia/gaia-monitor.tsx`, `src/tests/e2e/gaia.spec.ts`, `docs/challenges/ctrl-alt-lab.md`.
- No change to the simulation, the shared types, the routes or the dependencies.
