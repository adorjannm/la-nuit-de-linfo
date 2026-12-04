# Tasks

## 1. Scene

- [x] 1.1 Move the WebGL probe to `src/lib/webgl-probe.ts` and use it from the walkthrough.
- [x] 1.2 Build the temple, plaza and frieze from the rooms' procedural surfaces.
- [x] 1.3 Build the abstract bronze colossus with its glowing thunderbolt.
- [x] 1.4 Build the night sky, stars and lightning, with floodlight, uplight and moonlight in full and lite tiers.

## 2. Page

- [x] 2.1 Add the entrance hero: lazy client-only scene, HTML heading, text alternative and SVG fallback.
- [x] 2.2 Intro light ramp, lightning schedule, reduced motion and visibility pausing.
- [x] 2.3 Horizontal drag-to-look that keeps vertical scrolling on touch.

## 3. The way in

- [x] 3.1 Share the rooms' visitor figure (`visitor-figure.tsx`) and stand it on the plaza.
- [x] 3.2 Doorway click target and **Enter the museum** link; walk up the stair with a following camera, fade, then open the first room. Straight link without WebGL or under reduced motion.
- [x] 3.3 The first room's previous door leads to the entrance (`FIRST_ROOM_HREF`, `ENTRANCE` neighbour).
- [x] 3.4 Title to the lower left on wide screens so the visitor and the stair stay clear.

## 4. Remove the old navigation

- [x] 4.1 Delete the atrium, the 2D gallery pages and the entrance visit panel; drop `ROUTES.museum` and `galleryRoute()`.
- [x] 4.2 Header carries the logotype only; repoint every link to the removed pages at the entrance or the first room.
- [x] 4.3 AURA offers *Go to the first room*; its copy talks about doorways, not the atrium.
- [x] 4.4 Flag challenge demos for re-homing: links to the Planet room with `TODO(integration)`, fixme browser tests, challenge entries without dead demos, docs and README.

## 5. Verification

- [x] 5.1 Unit-test the lightning schedule, the intro easing, the walk's ground and pace, and the room chain.
- [x] 5.2 E2E: scene, fallback, description, the way in by link and keyboard, the walk, the whole chain to the sealed Hall, old URLs not found.
- [x] 5.3 Review desktop and mobile renders, then run lint, typecheck, tests, build and the e2e suite.
