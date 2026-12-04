## Context

The walkthrough rooms (`src/features/walkthrough/`) set the museum's 3D look: procedural travertine, limestone and brushed brass, a warm lamp colour (`#ffe1a8`) against dark green-black, ACES tone mapping, a lightformer environment filmed once, demand rendering, a DPR cap and a `lite` tier for software renderers. The entrance currently draws the same night facade in SVG.

## Decisions

- **Composition.** The temple stands on a stepped podium in a limestone plaza; the colossus stands behind it on lower ground, so its torso, arms and head rise above the pediment and its silhouette reads at any aspect. The camera keeps a constant horizontal field of view, like the rooms, so phones see the whole front.
- **Abstract colossus.** The figure is built from low-segment, flat-shaded primitives in verdigris bronze, in the hurling pose of classical bronze Zeus statues (an original model, not a copy of a specific artwork's geometry). The thunderbolt is an unlit glow with a point light.
- **Light.** Warm floodlights from the plaza light the columns and cast their shadows on the cella wall; an uplight from the roof washes the colossus; a cool moon rim separates him from the sky. Shadow maps are drawn once: nothing moves.
- **Motion.** A single intro ramp (about 2 s) brings the lights up, matching the old CSS floodlight timing. Lightning is a timer that renders a short burst of frames; it is skipped under reduced motion and when the document or the hero is hidden (IntersectionObserver).
- **Interaction.** A small custom yaw drag instead of OrbitControls, so the canvas can keep `touch-action: pan-y` and phones still scroll.
- **Heading.** The HTML `<h1>` floats over the sky instead of aligning to the 3D frieze, which cannot track an HTML box across aspects. The frieze reads `MMVI · MMXXVI · MMXLVI` (2006, 2026, 2046), drawn on a canvas texture.
- **Fallback.** The existing `Portico` SVG renders when the probe reports no WebGL or the scene throws.

## Risks

- Software renderers: the `lite` tier drops shadows, spotlights and MSAA, and halves texture resolution.
- Scene size: about a hundred meshes sharing a handful of geometries and materials; one draw-call budget check in the browser.
