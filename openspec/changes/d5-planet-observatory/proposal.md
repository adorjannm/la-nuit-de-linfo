# Proposal

## Why

The Planet room at `/rooms/planet/` is an empty canvas since the room chain landed (#73), and project direction V2 asks every gallery for four decision-relevant exhibits with IDs `P1`–`P4`. The visitor must understand what each development gave humanity and what it costs before deciding, much later in the Decision Chamber, which path to deprioritise. GAIA-46, the Ctrl+Alt+Lab street sensor, lives in Planet and must stay reachable without becoming a fifth exhibit.

## What Changes

- Add the Planet exhibit content `src/content/exhibits/planet.ts`: P1 Coal power, P2 Fast fashion, P3 Solar and wind power, P4 Electric mobility. Each has a period within 2006–2025, a plaque summary, its historical achievement, its 2026 relevance, positive and negative effects per affected gallery (direct, resource or conditional) in words only, a neutral compromise and verified sources. Until the V2 foundation merges, the `MuseumExhibit` type is declared locally and marked `TODO(integration)`.
- Extend `src/content/sources/planet.ts` with the sources the four exhibits cite, each checked against the live page on 2026-12-04.
- Compose the Planet room (`src/features/walkthrough/rooms/planet.tsx`) as the Earth Observatory: a circular graphite-and-stone rotunda, emerald and atmospheric-blue light, bronze details, a central rotating Earth, four exhibit stations with physical models, and the GAIA-46 sensor mast and console. The Earth's overlay and light change with the station the visitor stands at, and the room's final reflection is part of its intro text.
- Add the GAIA-46 lab as the P1 installation (`src/features/exhibits/installations/planet.tsx`): live simulated temperature, humidity and PM2.5 from the existing street-sensor simulation, an illustrative threshold alert, a manual threshold breach and a reset, labelled as simulated, linking to the full monitor.
- Set the Planet entry's description and accent in `rooms/chain.ts`.

## Capabilities

### New Capabilities

- `planet-observatory`: the Planet room's four exhibits, its 3D composition and the GAIA-46 lab installed in it.

### Modified Capabilities

None. The room canvas (`walkthrough-rooms`), the street sensor (`street-sensor`) and the V2 contracts are used as they are.

## Impact

- New: `src/content/exhibits/planet.ts` (+ test), `src/features/exhibits/installations/planet.tsx`, `src/features/walkthrough/rooms/planet/*` (room art).
- Changed: `src/features/walkthrough/rooms/planet.tsx`, `src/features/walkthrough/rooms/chain.ts` (Planet entry only), `src/content/sources/planet.ts` (additions only).
- Not changed: `src/domain`, the visitor store, `room-walkthrough.tsx`, `RoomExhibit`, the GAIA-46 simulation and page, the legacy `src/content/galleries/planet.ts` that the current Hall still reads.
- Integration: the foundation's `ExhibitPanel` renders the exhibit dossier and records inspection (gallery completion) once it is wired into the room HUD; until then the HUD shows each exhibit's title and plaque summary. No new dependencies or media files: all room art is procedural.
