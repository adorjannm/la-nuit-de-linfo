# Tasks

## 1. Room model and geometry

- [x] 1.1 Add the room definition types and six empty room files in chain order, plus the chain with Atrium and Hall bookends; verify with a unit test of order, unique IDs, sane sizes and neighbours.
- [x] 1.2 Add pure geometry (floor clamp, doorway frames on any wall, entrance pose, exhibit/door/floor stops); verify with unit tests covering back-wall doors, clamping and default exhibit viewing points.

## 2. Scene

- [x] 2.1 Build the size-aware room shell (floor, walls with openings, ceiling lamps, cove and key lighting, doorway passages, environment) and delete the fixed plinth/arch art; verify by rendering rooms of different sizes in the browser.
- [x] 2.2 Rework the scene for floor-click walking, doorway and exhibit targets, free first-person yaw, the `<Exhibit>` wrapper, `useRoomFrame`, the quality context and the contents error boundary; verify typecheck and a floor-click walk in the browser.

- [x] 2.3 Keep the entrance orbit under the ceiling and inside the walls for any room size, and hide the ceiling if the camera is ever above it; verify with a unit test over small, default and large rooms.

## 3. Page and HUD

- [x] 3.1 Add `/rooms/[room]/` with intro, stage, exhibit list (or empty-room note), arrival prompt and room links; remove `/museum/[gallery]/walkthrough/` and repoint the Planet gallery link; verify the static build exports all six rooms.
- [x] 3.2 Document how to compose a room in `src/features/walkthrough/rooms/README.md`; verify the documented example typechecks by matching the exported API.

## 4. Verification

- [x] 4.1 Rewrite the walkthrough e2e spec for the room chain, no-WebGL fallback, floor walking, drag look and layout; run it with lint, typecheck, unit tests and build.
