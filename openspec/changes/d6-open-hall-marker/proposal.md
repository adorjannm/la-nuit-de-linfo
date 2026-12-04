## Why

In #49, the floor plan showed "You were here" only while the Hall of Tomorrow was locked. A visitor who completed all six galleries before noticing it could then no longer find anomaly 4, nor reach the field notes' closing note, without starting over. On 2026-12-04 the supervising dev decided to keep the marker until it is found.

## What Changes

- **The open Hall keeps the marker until it is found.** Once all six galleries are complete, the atrium floor plan still shows "You were here" in the Hall of Tomorrow's room, unless the find was already in the field notes when the page opened.
  - It sits beside the Hall's link, never inside it. Selecting it logs the find and stays on the atrium; the rest of the room still opens the Hall.
  - It takes the lit Hall's highlight colour and focus ring, as the atrium's "You are here" takes the atrium's.
- **Texts that hold in both cases.** The floor plan card's hint and restored text, AURA's line and the closing note no longer say the Hall was locked or unopened.
- **Jury write-up.** The README section "Bug dans la matrice" and `docs/challenges/corrupted-archive.md` describe the open-Hall marker and drop the limitation.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `corrupted-archive`: the floor plan requirement, renamed from "Remembered visit in the locked Hall" to "Remembered visit in the Hall of Tomorrow", now covers the open Hall.

## Impact

- **D2's `src/features/atrium/floor-plan.tsx`**, approved by the supervising dev:
  - one hook call;
  - the open-Hall marker after the Hall's link, inside the same list item;
  - bottom padding on that link while the marker shows.
  - The link itself, its content and the SVG plan are unchanged.
- **D6's own files:** `src/features/challenges/archive/spots.tsx` and `anomalies.ts`, `src/tests/e2e/archive.spec.ts`, the README section and the demo notes.
- **No contract changes:** no shared types, guards, store API, persisted format or dependencies change. The anomaly ID `atrium-floor-plan` is unchanged, so saved finds still count.
