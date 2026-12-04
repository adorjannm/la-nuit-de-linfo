## Why

The entrance is the first thing a visitor sees, but it is a flat SVG drawing while the gallery rooms are now lit 3D interiors. The museum should be met from the outside, in the same materials and light as its rooms, with a monumental, ancient landmark that makes the first second memorable.

## What Changes

- Replace the entrance hero with a full-bleed 3D night exterior: a six-column travertine temple on a stepped podium (one column per gallery), a glowing open doorway, and a colossal, abstract bronze Zeus rising behind it with a glowing thunderbolt.
- Reuse the rooms' procedural travertine, limestone and brass textures, their lamp palette, ACES tone mapping, lightformer environment and full/lite quality tiers.
- Bring the floodlights up once on arrival, then let rare lightning flicker behind the colossus. Both are skipped under reduced motion and paused when the page or hero is hidden.
- Let visitors drag sideways to look around the building without trapping vertical scrolling on touch screens.
- Keep the `MUSEUM 2046` heading as real HTML over the sky; the frieze carries the years in Roman numerals.
- Keep the existing SVG facade as the fallback when WebGL is unavailable.
- Share the WebGL probe between the entrance and the walkthrough rooms.

## Capabilities

### New Capabilities

- `entrance-exterior`: The 3D night exterior shown at the entrance, its motion, interaction and fallback.

### Modified Capabilities

None.

## Impact

`src/app/page.tsx`, new files in `src/features/entrance/`, the WebGL probe moved from `src/features/walkthrough/walkthrough-scene.tsx` to `src/lib/webgl-probe.ts`. No new dependencies, no downloaded assets: all geometry and textures are original code.
