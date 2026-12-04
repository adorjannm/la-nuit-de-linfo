# Tasks

## 1. Content

- [x] 1.1 Add the verified Exploration sources and register them in the source index; verify with the source-index tests.
- [x] 1.2 Write E1–E4 in the shared `MuseumExhibit` shape, with the type declared locally until the foundation merges (`TODO(integration)`); verify with a content test for IDs, order, era, effects, registered sources and forbidden wording.

## 2. Room

- [x] 2.1 Compose the vaulted Exploration room: graphite cladding, ribs, an ocean-to-space panorama and a starfield; verify in the browser at `/rooms/exploration/`.
- [x] 2.2 Add the four procedural artefacts and the central Frontier Observatory, with animations stopped under reduced motion; verify typecheck and browser rendering.
- [x] 2.3 Declare E1–E4 as room exhibits with text-alternative descriptions and set the Exploration intro line in `chain.ts`; verify the four "Walk to" buttons in the browser.

## 3. Installations

- [x] 3.1 Add the four keyboard-operable installations with text results and illustration labels; verify with server-render tests and in the browser.

## 4. Verification

- [x] 4.1 Run `npm run lint`, `npm run typecheck`, `npm run test` and `npm run build`, run the walkthrough e2e spec, and validate this change with `npx openspec validate d6-exploration-gallery`.
