# Tasks

## 1. Doorway sides

- [x] 1.1 Mirror the default doorways (next right, previous left) and the room-link order; verify with the geometry unit test and the e2e link-order check.

## 2. Joined rooms and the doorway path

- [x] 2.1 Add pure `joinRooms` (doorway-to-doorway transform), its inverse, and the doorway curve points; verify with unit tests that the joined doorways face each other a passage apart, the rooms do not overlap, and inverse ∘ transform is the identity.

## 3. Persistent scene

- [x] 3.1 Move the stage, HUD and walk state into `src/app/rooms/layout.tsx` (a client `RoomsExperience` reading `useParams`), leaving each `[room]` page with its intro and metadata; verify the static build exports all six rooms and direct loads still start at the entrance view.
- [x] 3.2 Move hemisphere, environment, fog, background and a vertical key light to a scene-level component, keeping area and doorway lights in the shell; verify by rendering a room in the browser.

## 4. Continuous walk

- [x] 4.1 Render the neighbouring room joined at the doorway during a doorway walk, with the joined doorways' glow, lights and duplicate passage hidden; verify in the browser that the next room is visible through the doorway.
- [x] 4.2 Walk the curved path through the doorway, push the route on arrival, and rebase the camera, avatar and scene in one commit; verify in the browser with mid-walk screenshots that there is no cut.
- [x] 4.3 Handle arrival without the walk (reduced motion, history, no WebGL) at the doorway leading back, and reset to the entrance view for non-neighbour routes; verify with e2e tests.

## 5. Verification

- [x] 5.1 Extend the walkthrough e2e spec: the same canvas element survives a doorway walk, first person is kept, the arrival is announced, back-button arrival, and link order; run lint, typecheck, unit tests, build and the full e2e suite.
