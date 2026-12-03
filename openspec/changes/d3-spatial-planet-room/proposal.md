## Why

The Planet gallery needs a room visitors can explore with a mouse or touch while reusing the accessible visit flow.

## What Changes

- Add a client-only 3D room with fixed camera positions, display targets and bounded drag-to-look.
- Reuse the gallery's station dialogs, decisions and saved progress in both navigation modes.
- Keep station buttons available when graphics are unavailable and respect the browser's reduced-motion preference.

## Capabilities

### New Capabilities

- `spatial-gallery` lets visitors move through a gallery room with mouse or touch.

### Modified Capabilities

None.

## Impact

D3 changes gallery components only. The shared gallery data and visitor store supply theme, preference and progress. D4 AURA events can be wired after the interface is agreed.
