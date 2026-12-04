# Tasks

## 1. Content

- [x] 1.1 Add the Technology sources to `src/content/sources/technology.ts` and the shared source index; verify every URL was checked and every figure quoted in an exhibit appears in its source.
- [x] 1.2 Add `T1`–`T4` to `src/content/exhibits/technology.ts` in the shared `MuseumExhibit` format (local type with `TODO(integration)`); verify with a unit test of IDs, order, filled fields, periods, sources and cross-gallery costs.

## 2. Installations

- [x] 2.1 Add the pure step and threshold models for the T1 and T3 installations; verify with unit tests of the step sequence and the false-accept/false-reject counts per simulated group.
- [x] 2.2 Add `technologyInstallations` (`T1` Follow one AI request, `T3` Match threshold) as keyboard-operable client components with live text results, reduced-motion support and simulated-data labels; verify typecheck and lint.

## 3. Room

- [x] 3.1 Compose `src/features/walkthrough/rooms/technology.tsx`: graphite architecture, circuit inlays, the Computing Core with cooling and power plant (`T1`), the smartphone and timeline (`T2`), the camera and synthetic face (`T3`), the vehicle and robot arm (`T4`), and the inscribed final reflection; verify in the browser with WebGL and with reduced motion.
- [x] 3.2 Point the room's exhibits at `T1`–`T4` with the plaque summaries as descriptions and update the Technology line of `ROOM_INFO`; verify the static build exports `/rooms/technology/`.

## 4. Verification

- [x] 4.1 Add an e2e check that the Technology room lists the four exhibits and shows a plaque summary without WebGL; run it with lint, typecheck, unit tests and build.
