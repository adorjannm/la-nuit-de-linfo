# Tasks

## 1. Content

- [x] 1.1 Add `src/content/exhibits/planet.ts` with P1–P4 (local `MuseumExhibit` type, `TODO(integration)`) and the new verified sources in `src/content/sources/planet.ts`; verify with a unit test of order, required fields, periods, cross-gallery costs, neutral wording and resolvable sources.

## 2. Room

- [x] 2.1 Compose the Earth Observatory in `rooms/planet.tsx` (rotunda, Earth, four stations, GAIA-46 mast and console) and set Planet's description and accent in `chain.ts`; verify the room renders and each model walks to its exhibit in the browser.
- [x] 2.2 Make the Earth's overlay and light follow the visited station, snapping under reduced motion; verify by walking to each station in the browser.

## 3. GAIA-46 lab

- [x] 3.1 Add the P1 installation in `src/features/exhibits/installations/planet.tsx` on top of the street-sensor simulation (readings, threshold alert, heatwave, reset, link); verify with a unit test of the breach and reset logic.

## 4. Verification

- [x] 4.1 Run lint, typecheck, unit tests, build and the walkthrough e2e spec; check `/rooms/planet/` with keyboard only, without WebGL, under reduced motion and at a phone width. (Done 2026-12-04: the walkthrough spec now uses Planet's listed exhibits and a clear floor point, since the room is no longer empty; keyboard, no-WebGL, reduced-motion and phone-width runs are its chromium and mobile projects.)
