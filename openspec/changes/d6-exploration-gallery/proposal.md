# Proposal

## Why

Exploration is the sixth and last gallery before the Decision Chamber, and its room (`/rooms/exploration/`) is still an empty canvas. Under the V2 elimination journey (D1's `d1-v2-exhibit-foundation`), every gallery needs exactly four decision-relevant exhibits, written in the shared `MuseumExhibit` shape, so the visitor can later weigh them in the Decision Chamber. Exploration also has to connect the deep ocean with outer space and lead naturally toward the Hall of Tomorrow.

## What Changes

- Add the four Exploration exhibits E1–E4 in `src/content/exhibits/exploration.ts`:
  - E1 Satellite Megaconstellations (2026, the gallery's present-day exhibit)
  - E2 Reusable Spaceflight (2015–2025)
  - E3 Earth Observation Satellites (2014–2025)
  - E4 Deep-Ocean Exploration (2012–2025)

  Each exhibit has a summary, its past achievement, its 2026 capabilities, positive and negative effects per gallery with their kind (direct, resource or conditional), a neutral compromise, and sources. E3's cost is labelled as a resource-allocation trade-off, not harm. E4 separates responsible research from extraction.
- Add the verified Exploration sources in `src/content/sources/exploration.ts` and register them in the source index.
- Compose the Exploration room as "The Final Frontier":
  - a tall vaulted, graphite-clad hall that runs from a deep-ocean floor up to a starfield
  - four recognisable procedural artefacts: an Earth ringed by animated satellite orbits, a Falcon 9 booster with a looping landing projection, a suspended Sentinel-1 radar satellite casting an illustrative radar swath, and an upright Deepsea Challenger in an underwater pool
  - a central Frontier Observatory installation (Moon, Artemis II free-return trajectory and a suspended Orion spacecraft) that is not a decision item
- Add keyboard-operable installations in `src/features/exhibits/installations/exploration.tsx` that the shared `ExhibitPanel` will show under each dossier: orbital population, the Artemis II trajectory, an optical-versus-radar overlay and an ocean-depth gauge. Each gives a text result and labels illustrative data as such.
- Set the Exploration line of `ROOM_INFO` in `rooms/chain.ts`.

## Capabilities

### New Capabilities

- `exploration-gallery`: the Exploration room, its four exhibits, their sources and its installations.

### Modified Capabilities

None. The exhibit contract, the impact model, inspection tracking and the shared `ExhibitPanel` belong to `d1-v2-exhibit-foundation`. This change only fills Exploration's slots in them.

## Impact

- New: `src/content/exhibits/exploration.ts` and its test, `src/content/sources/exploration.ts`, `src/features/exhibits/installations/exploration.tsx` with its CSS module and test, and this change.
- Changed: `src/features/walkthrough/rooms/exploration.tsx` (owned by this gallery), one line in `src/content/sources/index.ts`, and one line in `src/features/walkthrough/rooms/chain.ts`.
- Integration (`TODO(integration)`):
  - Until D1's foundation merges, the `MuseumExhibit` and `ExhibitId` types are declared locally.
  - One import line each in `src/content/exhibits/index.ts` and `src/features/exhibits/installations/index.ts` is added once those files exist.
- No new dependencies, routes, downloaded media, numerical weights or state.
