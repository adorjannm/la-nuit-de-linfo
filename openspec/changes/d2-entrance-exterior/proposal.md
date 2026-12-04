## Why

The entrance is the first thing a visitor sees, but it is a flat SVG drawing while the gallery rooms are now lit 3D interiors. The museum should be met from the outside, in the same materials and light as its rooms, with a monumental, ancient landmark that makes the first second memorable.

The visit is also becoming one continuous walk: the visitor stands in front of the building, steps through its doorway into the first room, then walks from room to room through doorways. The 2D atrium, its floor plan and the 2D gallery pages are a second, competing way around the museum, so they go.

## What Changes

- Replace the entrance hero with a full-bleed 3D night exterior: a six-column travertine temple on a stepped podium (one column per gallery), a glowing open doorway, and a colossal, abstract bronze Zeus rising behind it with a glowing thunderbolt.
- Reuse the rooms' procedural travertine, limestone and brass textures, their lamp palette, ACES tone mapping, lightformer environment and full/lite quality tiers.
- Bring the floodlights up once on arrival, then let rare lightning flicker behind the colossus. Both are skipped under reduced motion and paused when the page or hero is hidden.
- Let visitors drag sideways to look around the building without trapping vertical scrolling on touch screens.
- Keep the `MUSEUM 2046` heading as real HTML over the sky; the frieze carries the years in Roman numerals.
- Keep the existing SVG facade as the fallback when WebGL is unavailable.
- Share the WebGL probe between the entrance and the walkthrough rooms, and share the visitor figure between them.
- **The way in.** The rooms' visitor waits on the plaza. Clicking the doorway, or the real **Enter the museum** link, walks them up the stair and through the door with the camera following, then the first room (`/rooms/planet/`) opens. Without WebGL or under reduced motion the link goes straight there. The first room's previous door leads back out to the entrance.
- **BREAKING: the old navigation is removed.** The atrium (`/museum/`), the six 2D gallery pages (`/museum/<gallery>/`), the header's Atrium/Council/Hall links, and the entrance's start/resume/reset panel and "How the visit works" are deleted. `ROUTES.museum` and `galleryRoute()` leave `@/domain/constants`. Links that pointed at them now point at the entrance or the first room.
- **Challenge demos are flagged for re-homing.** Three Bug-dans-la-matrice anomalies, the GAIA-46 card and the Data Detective intake record lived on the deleted pages. Their components and data are kept, their links point at the Planet room or the entrance (`TODO(integration)`), their browser tests are `fixme`, and the challenge docs and README say so. The GAIA-46 page, the evidence inspector, the Council anomaly and the field notes still work.
- The Hall of Tomorrow stays locked until six galleries are complete; no completion rule changes. Until the rooms take strategies again, no visitor can complete a gallery.

## Capabilities

### New Capabilities

- `entrance-exterior`: The 3D night exterior shown at the entrance, its motion, interaction, fallback, and the walk through its doorway into the first room.

### Modified Capabilities

- `museum-presentation`: no atrium and no 2D galleries; the header carries no wayfinding links; the unpublished-gallery page is removed.

## Impact

- `src/app/page.tsx`, `src/features/entrance/`, `src/lib/webgl-probe.ts`, `src/features/walkthrough/visitor-figure.tsx` (shared with `walkthrough-scene.tsx`), `src/features/walkthrough/rooms/chain.ts` (`FIRST_ROOM_HREF`, entrance neighbour).
- Deleted: `src/app/museum/`, `src/features/atrium/`, `src/features/gallery/`, `src/features/entrance/visit-panel.tsx`, and the gallery, first-visit and two-galleries e2e specs.
- Shared contract (D1/D7 review): `ROUTES.museum` and `galleryRoute()` removed from `src/domain/constants.ts`.
- Other owners' files touched to drop dead links: site header, route placeholder, not-found, sources, credits, Council board, Hall gate and Hall, choices summary, future artifact, AURA dialogue, challenge entries, anomalies and intake record.
- No new dependencies, no downloaded assets: all geometry and textures are original code.
