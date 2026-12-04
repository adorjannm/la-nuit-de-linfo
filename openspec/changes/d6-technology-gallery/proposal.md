# Proposal

## Why

The Technology room in the walkthrough chain is still an empty canvas. Gallery 04, "The Innovation Engine", has to show four technologies from 2006–2026 that changed what people can do and also put pressure on the planet, on health and on society. Visitors need to understand both sides of each one before the Decision Chamber asks them to deprioritise one development path per gallery.

## What Changes

- Add the Technology content as four exhibits, `T1`–`T4`, in the shared 24-exhibit format from the `d1-v2-exhibit-foundation` change: AI data centres, smartphones, facial recognition and autonomous machines. Each exhibit has a period, a plaque summary, the historical achievement, the 2026 situation, positive and negative effects tagged by gallery and kind, a neutral compromise and sources.
- Add the Technology sources (IEA, Google, LBNL, Apple, GSMA, World Bank, JAMA Pediatrics, NIST, EU AI Act, Waymo, IFR, OECD and others) to the shared source index.
- Compose the Technology room: dark graphite and brushed-steel architecture with bronze trim, electric-blue and violet light, circuit inlays, and four distinct installations. The Computing Core (server racks, a coolant column, a cooling and power plant, and animated request packets) is part of T1, not a fifth exhibit. T2 is an enlarged first-generation smartphone with a device timeline. T3 is a camera aimed at a synthetic face with a landmark mesh. T4 is a driverless vehicle with an animated perception sweep and an industrial robot arm. The final reflection is inscribed in the room.
- Add two interactive installations for the shared exhibit panel: "Follow one AI request" (T1) and "Match threshold" (T3). Both are keyboard operable, announce their result as text, respect reduced motion and label any simulated data as simulated.

## Capabilities

### New Capabilities

- `technology-gallery`: The Technology room, its four exhibits and their installations.

### Modified Capabilities

None. The room chain (`walkthrough-rooms`, PR #73) and the shared exhibit catalog and panel (`d1-v2-exhibit-foundation`) are used as they are.

## Impact

- Code: `src/content/exhibits/technology.ts`, `src/content/sources/technology.ts` (plus one import line in `src/content/sources/index.ts`), `src/features/exhibits/installations/technology.tsx`, `src/features/walkthrough/rooms/technology.tsx`, and the `technology` line of `ROOM_INFO` in `src/features/walkthrough/rooms/chain.ts`.
- Shared contract: none changed. The `MuseumExhibit` and `ExhibitId` types are declared locally with `TODO(integration)` until the foundation change lands, and must then be imported from `@/domain/exhibits`. The room uses a local `TechExhibit` cast of the kit's `<Exhibit>` (also `TODO(integration)`) because the kit's props currently type `id` as `never`; the foundation PR fixes that in `kit.tsx`.
- Tests: `src/tests/e2e/technology-room.spec.ts` covers the room without WebGL.
- Assets: none downloaded. All room geometry, textures and the synthetic faces are original code.
- Privacy: no camera, microphone or biometric data is ever used. The facial-recognition installation runs on fictional, simulated data only.
- Dependencies: none added.
