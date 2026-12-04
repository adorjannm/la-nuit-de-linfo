# Proposal

## Why

Gallery 03, Health ("From Discovery to Bedside"), is an empty canvas in the room chain (#73). Under project direction V2 every gallery holds exactly four decision-relevant exhibits that visitors must understand before the Decision Chamber. Health needs its four exhibits, a central installation that explains how discoveries become care, and a room that looks like an elegant scientific research museum.

## What Changes

- Add the Health content file `src/content/exhibits/health.ts`: exhibits `H1` Routine Livestock Antibiotics, `H2` Animal-Based Medical Research, `H3` Health Wearables (past) and `H4` Genetic and Cellular Therapies (present, 2026), each with period, summary, past, present, positive and negative effects per gallery, compromise and sources. Until the V2 foundation (`d1-v2-exhibit-foundation`) merges, the `MuseumExhibit` type is mirrored locally and marked `TODO(integration)`.
- Add the Research Pipeline (Discovery → Preclinical research → Clinical trials → Regulatory evaluation → Patient access) as a supporting installation, linked to the four exhibits. It is never an exhibit ID and never counts toward completion.
- Add verified sources in `src/content/sources/health.ts` and register them in the shared source registry.
- Compose `rooms/health.tsx`: limestone, glass, brushed metal and bronze; a monumental double helix with a Cas9 shell and CAR-T cells (H4), an antimicrobial laboratory (H1), an ethical research laboratory under a level balance (H2), an enlarged wearable with a simulated dashboard (H3), five glass pipeline steles on a turquoise floor line, and the closing reflection above the exit. All geometry is original code; no downloaded assets.
- Add keyboard-accessible installations in `src/features/exhibits/installations/health.tsx` (`healthInstallations`) for the shared ExhibitPanel: a treatment-or-routine-use sorter (H1), a research-method comparison (H2), a simulated wearable dashboard with wellness/medical labels and a data-trail view (H3), and a personal-therapy step-through (H4). Each shows where its exhibit sits on the pipeline.
- Set the Health room's header text in `rooms/chain.ts` (one line). `<Exhibit id="H1">` does not typecheck with the kit's current props type; the V2 foundation PR fixes `kit.tsx`, so this change uses a local typed adapter marked `TODO(integration)` instead.

## Capabilities

### New Capabilities

- `health-gallery`: the Health room's four exhibits, its Research Pipeline installation, its interactive installations and its neutrality rules.

### Modified Capabilities

None.

## Impact

- New: `src/content/exhibits/health.ts`, `src/content/sources/health.ts`, `src/features/walkthrough/rooms/health-models.tsx`, `src/features/exhibits/installations/{health.tsx,health.module.css,health-data.ts}` and three unit-test files.
- Changed: `src/features/walkthrough/rooms/health.tsx` (was empty), `src/content/sources/index.ts` (one import), `src/features/walkthrough/rooms/chain.ts` (one line, agreed with the direction session).
- Depends on: #73 (room canvas, merged) and the V2 foundation for the shared `MuseumExhibit` type, `inspectExhibit` completion and the ExhibitPanel that renders the dossier and installations.
- No new dependencies, routes, stored state or numerical weights.
