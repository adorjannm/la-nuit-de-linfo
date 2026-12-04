# Design

## Context

The room chain (#73) gives each gallery one room file with `exhibits` (title, description, look point) and free 3D `Contents`. The V2 foundation, still in review on `feat/d1-v2-exhibit-foundation`, defines the `MuseumExhibit` contract, a shared `ExhibitPanel` that renders each exhibit's dossier from the catalog, and installation slots per exhibit. Six gallery agents build in parallel, so this change touches only Society files plus one line in each shared index.

## Decisions

- **Contract before it lands.** The `MuseumExhibit` types are declared at the top of `src/content/exhibits/society.ts`, copied from the foundation's message, and marked `TODO(integration)`. When the foundation merges, they become one import.
- **No HUD changes.** The room exhibits carry each exhibit's `summary` as their description. The full dossier (past, present, effects, compromise, sources) comes from the foundation's `ExhibitPanel`, which the foundation wires once for all six galleries.
- **S4 is the present exhibit.** AI-assisted learning is the 2026 frontier, so Digital Education is the one present exhibit; S1–S3 are past.
- **One series per indicator.** Each Humanity in 100 People indicator is a single World Bank World Development Indicators series (ITU, ILO, UNESCO UIS and UN Population Division data). This keeps one definition between the historical and the latest value, rather than mixing press releases from different years.
- **Shared selection across renderers.** The HTML control (in the panel) and the 3D grid (inside the R3F canvas) live in different React renderers. They share a tiny module-level store read with `useSyncExternalStore`. The room draws on demand, so the grid calls `invalidate()` when the lit count changes.
- **Original geometry only.** The forum, smartphone wall, bicycle, aircraft and classroom are built from primitives. No downloaded photographs yet: each download needs the supervising dev's approval of file, source and licence.
- **Only verified figures.** Pages that refused automated reading (WHO HQ, WEF, the Council of the EU, UN DESA) are not cited, and figures only they support were dropped.

## Risks

- The foundation's final types may differ slightly from the copy. The unit test pins the fields used.
- #73's `<Exhibit>` props type `id` as `never` (a string `id` intersected with three's numeric group `id`). The room uses a narrowed alias until the kit is fixed.
