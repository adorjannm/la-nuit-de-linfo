## Why

The team wants to evaluate whether moving a visible character through an exhibition makes the museum feel more immersive. One Planet room gives us a practical comparison on desktop and mobile.

## What Changes

- Add an experimental walkable room at `/museum/planet/walkthrough/` with an entry link in the Planet gallery.
- Let visitors walk to exhibit plinths, drag to look around, and open the existing exhibits from holographic prompts.
- Start behind the avatar and move to eye level when a visitor selects their first destination.
- Keep keyboard and touch station controls available and share progress and AURA interactions with the Planet gallery.

## Capabilities

### New Capabilities

- `planet-walkthrough`: An opt-in spatial visit through the three Planet stations.

### Modified Capabilities

None.

## Impact

Uses the existing Next.js static export, Planet content, gallery panel, visitor store, AURA event bus, and installed Three.js stack. The experiment is tracked in GitHub issue #51.
