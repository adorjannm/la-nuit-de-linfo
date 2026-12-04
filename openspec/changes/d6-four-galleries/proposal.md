## Why

Issue #8: four of the six galleries had no content. Their rooms showed the "being installed" placeholder, and the Council, the Hall of Tomorrow and the letter used labelled `[Demo]` stand-ins. These rooms are 20 of the 30 exhibit records the release needs (PRODUCT_SPEC §4, §10).

## What Changes

- Add sourced content for The Human Body, The Human Mind, Beyond Earth and Living Together, following the Planet and Essentials files. Each gallery has:
  - a past (2006–2025) and a present (2026) exhibit, stating only facts found in the cited sources;
  - three 2046 scenarios labelled *Possible 2046 scenario — not a prediction*, matching the paths in PRODUCT_SPEC §3;
  - a dilemma with a benefit and a trade-off for each option, and a room theme.
- Add one sources file per gallery and register it in the shared source registry.
- Publish the four galleries in their room routes and in the Hall registry. All six galleries are then real, so the Hall's demo notice disappears.
- List The Essentials and the four new galleries on `/sources/`.

## Capabilities

### New Capabilities

- `gallery-content`: every gallery room shows reviewed, sourced content, and the Hall reads only published content.

### Modified Capabilities

None.

## Impact

- Content and wiring only. No shared contract changes and no new dependencies.
- Files owned by others, with one import and one entry each:
  - `src/app/museum/[gallery]/page.tsx` (D1/D3)
  - `src/features/future/gallery-registry.ts` and its test (D7)
  - `src/features/sources/published-galleries.ts` (D5)
- No images yet: `assetIds` stay empty, as in Planet and Essentials.
- `demo-galleries.ts` is no longer read for any gallery; deleting it is left to D7.
