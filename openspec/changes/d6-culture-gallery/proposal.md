# Proposal

## Why

The Culture room at `/rooms/culture/` is an empty canvas (#73). Gallery 05 needs its four decision-relevant exhibits, C1–C4, in the shared V2 exhibit contract (feat/d1-v2-exhibit-foundation), with sourced past and present content, their benefits and costs, and the compromise between them. It also needs a room that makes the visitor feel culture as humanity's collective memory: "The Living Archive".

## What Changes

- Add `src/content/exhibits/culture.ts`: `cultureExhibits` C1 Digital Streaming (2008–2025), C2 Mass Cultural Tourism (2006–2025), C3 AI-Generated Art (2022–2026, the gallery's present exhibit) and C4 Digital Cultural Archives (2006–2025). Each has a plaque summary, past, present, positive and negative effects per gallery with their kind, the compromise and source IDs. There are no weights, scores, futures or elimination controls. The `MuseumExhibit` type is declared locally until the foundation merges (`TODO(integration)`).
- Add `src/content/sources/culture.ts` with 15 sources, each checked on 2026-12-04, and register it in the sources index.
- Add three supporting installations that are not exhibits: The Memory Core, The Voice of Humanity and Voices of Identity (`src/content/exhibits/culture-supporting.ts`). They are never inspected for completion and never offered for elimination.
- Add `src/features/exhibits/installations/culture.tsx` for the shared ExhibitPanel. The Voice of Humanity is an optional listening post that lists only registered, openly licensed audio assets, each with a transcript. Voices of Identity asks its question and keeps the answer in component state only.
- Compose `src/features/walkthrough/rooms/culture.tsx`: an 18 × 22 × 8 m room with limestone arcades, a burgundy runner, the doorway from Technology on the right wall and the doorway to Exploration through the back wall. Four zones surround the suspended Memory Core. Each zone has an exhibition wall and a procedural centrepiece: streaming devices under a light waveform, a miniature city with visitor flows, an artist's studio with a generative frame, and a reconstructed vase beside its scan twin and an archive terminal. The core's rings take the colour of the zone the visitor faces.

## Capabilities

### New Capabilities

- `culture-gallery`: the Culture gallery's four exhibits, their sources, its supporting installations and its room.

### Modified Capabilities

None. No changes to #73's room kit, HUD or chain, to the shared exhibit contract or to visitor state.

## Impact

- New: the files above, `culture-archive/layout.ts`, `culture-archive/centerpieces.tsx` and unit tests.
- Changed: `src/content/sources/index.ts` (one import and spread).
- Integration: after the foundation merges, import the contract types from `@/domain/exhibits` and register `cultureExhibits` and `cultureSupportingInstallations` in its index files. The shared ExhibitPanel then shows each dossier, and `inspectExhibit` marks completion.
- No new dependencies or routes. All geometry is original code. Six short public-domain or CC BY-SA 4.0 audio files (about 1 MB) from Wikimedia Commons are added under `public/assets/audio/culture/`, approved by the supervising dev and registered in `src/content/assets.ts`.
