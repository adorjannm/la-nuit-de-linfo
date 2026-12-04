# Tasks

## 1. Help

- [x] 1.1 Answer room paths in `getManualHelp` from the room chain: position, movement, next room link, and the Hall gate in the last room. Verify with unit tests over every room, an unknown room, and the last room with the Hall locked and open.
- [x] 1.2 Answer Sources, Challenges, the field notes (with the logged count), GAIA-46 and the Evidence Inspector. Verify with unit tests: distinct messages, none the fallback, and the field notes count.

## 2. Documentation and checks

- [x] 2.1 Add the room and page help to the jury walkthrough in `docs/challenges/mascot.md`.
- [ ] 2.2 Run lint, typecheck, unit tests, build, the AURA browser test and `npx openspec validate d5-aura-room-help --strict`.
