## Why

The tour submits individual draw calls for the four sides of each exhibit border, the floor timeline ticks and doorway trim. At the Planet entry, the lite renderer reports 221 calls per frame with a stationary camera.

## What Changes

Combine fixed boxes that share a material within each exhibit, doorway or timeline. Preserve their dimensions, labels, colours, gate motion and interaction.

## Capabilities

### New Capabilities
- `tour-static-geometry`: Render repeated gallery details in local batches.

### Modified Capabilities

None.

## Impact

Affects the Three.js tour kit and topic rooms. No dependency, store or navigation changes.
