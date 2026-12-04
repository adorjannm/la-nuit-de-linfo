# Proposal

## Why

Moving to the next room currently walks the visitor to the doorway and then cuts to a fresh page. The new room starts again at its entrance view, behind the avatar, so the chain feels like separate pages rather than one museum. The team wants a single fluid camera move: through the doorway, along the passage, and into the next room, arriving just inside the doorway the visitor came through. The team also wants the next room's doorway on the right and the previous room's on the left, matching left-to-right reading.

## What Changes

- Walking through a doorway to a neighbouring room is one continuous move. The next room is rendered beyond the doorway as the walk begins. The camera follows one smooth path through the passage into that room and stops just inside its matching doorway, facing into it. There is no cut, no reload and no return to the entrance view.
- The 3D view stays mounted while the visitor moves between rooms. The address, title, description and room controls switch to the next room when the visitor arrives.
- Arriving in a neighbouring room any other way also puts the visitor just inside the doorway they came through, in first person. This covers a room link with reduced motion, the browser's back or forward buttons, or a room link without WebGL. Opening a room directly, or arriving from the Atrium, starts at the entrance view as before.
- **BREAKING** (layout only): by default the next room's doorway is on the right wall and the previous room's on the left wall. The room links follow suit: previous on the left, next on the right. Rooms that set `doors` explicitly keep their placement.
- The doorways at the ends of the chain (to the Atrium and the Hall of Tomorrow) keep today's behaviour: walk to the doorway, then open that page.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `walkthrough-rooms`: doorway placement defaults and link order change. Walking through a doorway to a neighbouring room becomes one continuous move that arrives inside the matching doorway of the next room.

## Impact

- Code: `src/features/walkthrough/` (scene, shell, geometry, page experience) and a new `src/app/rooms/layout.tsx` that keeps the 3D view mounted across rooms. `src/app/rooms/[room]/page.tsx` keeps the per-room title, description and metadata.
- Room files and the artist kit: unchanged API. Rooms without a `doors` setting get mirrored default doorways.
- Rendering budget: during a doorway walk, two rooms are drawn for a few seconds. The rest of the time it is still one room.
- No shared-contract, dependency or visitor-store changes.
- Housekeeping: archives the completed `d4-room-canvas` change into `openspec/specs/walkthrough-rooms`.
