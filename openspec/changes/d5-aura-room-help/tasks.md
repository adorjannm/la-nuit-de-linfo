# Tasks

## 1. Help

- [x] 1.1 Answer room paths in `getManualHelp` from the room chain: position, movement, next room link, and the Hall gate in the last room. Verify with unit tests over every room, an unknown room, and the last room with the Hall locked and open.
- [x] 1.2 Answer Sources, Challenges, the field notes (with the logged count), GAIA-46 and the Evidence Inspector. Verify with unit tests: distinct messages, none the fallback, and the field notes count.

## 2. Compact panel

- [x] 2.1 Make the open panel compact: 21rem wide, smaller portrait and heading, self-describing frequency options without the hint line, and a lower cap on narrow screens. Verify on desktop and at phone width in the browser that the panel covers less of the room's controls.

## 3. Documentation and checks

- [x] 3.1 Add the room and page help to the jury walkthrough in `docs/challenges/mascot.md`.
- [ ] 3.2 Run lint, typecheck, unit tests, build, the AURA browser test and `npx openspec validate d5-aura-room-help --strict`.
