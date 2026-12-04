# Proposal

## Why

Project direction V2 (2026-12-04) gives every gallery exactly four decision-relevant exhibits, which visitors inspect before choosing, in the Decision Chamber, one path per gallery to deprioritize from 2026 on. The Society room in the room chain (#73) is still an empty canvas, and the V2 foundation (`feat/d1-v2-exhibit-foundation`) asks each gallery to supply its own content file, sources and optional installations. This change fills the Society gallery: "The Human Forum", about how humanity connects, works, travels and learns.

## What Changes

- Add the four Society exhibits S1–S4 in `src/content/exhibits/society.ts`, in the V2 `MuseumExhibit` shape: S1 Social Media, S2 The Gig Economy and S3 Affordable Aviation (past, 2006–2025), and S4 Digital Education (present, 2026). Each has a summary, its history, its present, benefits and costs tagged by gallery and kind, a neutral compromise and its sources. There are no future outcomes, weights, scores, recommendations or elimination controls.
- Add `src/content/sources/society.ts`: 20 institutional or peer-reviewed sources, each read on 2026-12-04, with a comment naming the figures it backs. Register them in the sources index.
- Add the central "Humanity in 100 People" installation:
  - Four verified indicators (connectivity, employment, education, mobility), each one World Bank World Development Indicators series with a historical and a latest observation, its year, definition and source.
  - An accessible HTML control (radio buttons, live text result, no motion) exported as `societyInstallations` (S1–S4, each preselecting its related indicator) and `societySupportingInstallations` (`society-humanity-100`) for the foundation's shared exhibit panel.
  - A 10 × 10 grid of 100 figures in the room that lights up for the selected indicator and year.
- Compose the Society room (`src/features/walkthrough/rooms/society.tsx`): a semicircular limestone and bronze forum with four exhibition zones on an arc around the central installation, built from original geometry only. Room exhibits use the exhibit IDs `S1`–`S4`, plus `society-humanity-100`, which never counts toward completion.
- Give the Society room its subtitle in `rooms/chain.ts`.

## Capabilities

### New Capabilities

- `society-gallery`: the Society gallery's four exhibits, their sources, the Humanity in 100 People installation and the composed Society room.

### Modified Capabilities

None. `walkthrough-rooms` (#73) is used as is.

## Impact

- New: `src/content/exhibits/society.ts` (+ test), `src/content/sources/society.ts`, `src/content/indicators/society.ts`, `src/features/exhibits/installations/humanity-100.ts` (+ test), `src/features/exhibits/installations/society.tsx` and its CSS module.
- Changed: `src/features/walkthrough/rooms/society.tsx` (was an empty canvas), one line in `rooms/chain.ts`, one import line in `src/content/sources/index.ts`.
- Integration (`TODO(integration)`): the V2 types are declared locally in `society.ts` until `src/domain/exhibits.ts` lands; the installation exports are registered once the foundation's installation indexes land; the shared `ExhibitPanel` renders the full dossier.
- No dependencies, routes, persisted state or downloaded media added.
