## Why

The team wants to evaluate whether moving a visible character through an exhibition makes the museum feel more immersive. One Planet room gives us a practical comparison on desktop and mobile.

## What Changes

- Add an experimental walkable room at `/museum/planet/walkthrough/` with an entry link in the Planet gallery.
- Let visitors walk to exhibit plinths, drag to look around, and open the existing exhibits from holographic prompts.
- Start behind the avatar and move to eye level when a visitor selects their first destination.
- Keep keyboard and touch station controls available and share progress and AURA interactions with the Planet gallery.
- Make the 3D room the centerpiece of the page: the stage fills the viewport below the site header, with the title, progress and station controls laid over it as a heads-up display.
- Raise the room's visual quality (lighting, environment reflections, soft shadows, fog, ceiling and lightbox detail) within an explicit rendering budget.
- Tell visitors whose system requests reduced motion why the avatar moves instantly and how to see the walk. Remote Desktop sessions and Windows "Animation effects: off" both report reduced motion, so this looked like a browser bug in Firefox and Zen.

## Capabilities

### New Capabilities

- `planet-walkthrough`: An opt-in spatial visit through the three Planet stations.

### Modified Capabilities

None.

## Impact

Uses the existing Next.js static export, Planet content, gallery panel, visitor store, AURA event bus, and installed Three.js stack. The experiment is tracked in GitHub issue #51.
