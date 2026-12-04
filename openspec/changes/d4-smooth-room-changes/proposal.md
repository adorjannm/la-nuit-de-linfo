# Proposal

## Why

Now that the rooms hold their exhibits, walking through a doorway into the next room freezes the page for several seconds, then drops the visitor into the new room without any walk on screen. Measured on a desktop GPU (Chrome, D3D11) from Health to Technology: one frame of 6.1–6.75 s and five frames in total for the whole walk; 16 shader programs linked during the walk and 15 more on arrival (another ~4.9 s spent linking). Almost all of the frozen time is spent waiting for shader links (`getProgramInfoLog`).

Two causes:

1. Room contents bring their own lights: a spotlight per exhibit, coloured point lights. three.js compiles each lit shader for an exact number of point, spot and area lights. Joining the next room for the walk, and dropping the old room on arrival, changes those numbers, so every material on screen recompiles, twice.
2. The next room is mounted when the walk starts, so its own shaders compile on the walk's first frame. The walk ran on wall-clock time, so after that stall the visitor was already at the end.

## What Changes

- The scene keeps its light counts fixed. A light budget counts the lights in view on every drawn frame and makes up the difference with dark stand-in lights, so shaders compiled once stay valid in every room. It replaces the rig-only `SpareLights`.
- Neighbouring rooms are prepared ahead while the visitor stands still. They are mounted hidden, one at a time, and their shaders are compiled (in parallel where the browser supports it), so a doorway walk only has to show them. The room just left stays mounted as a neighbour.
- A doorway walk toward a room not prepared yet prepares it at once and starts when its shaders are ready, instead of stalling mid-walk.
- A frame far longer than the device's usual advances a walk by at most 0.25 s (or three usual frames on a slow device), so a stall slows the walk instead of skipping it.
- Hidden rooms do not animate or take clicks.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `walkthrough-rooms`: the continuous doorway walk must now play without a frozen frame.

## Impact

- Code: `src/features/walkthrough/` (scene, shell, room context and kit `useRoomFrame`), plus the new `light-budget.tsx` and `preparation.ts` with unit tests.
- Room file API: unchanged. `RoomScene` gains `shown`, which `useRoomFrame` reads; room files need no change.
- Rendering: lit shaders now always handle the budgeted light counts. In full quality that is 9 point, 9 spot (1 shadowed) and 8 area lights: what any room and its neighbour already needed together during a walk. Up to three rooms are mounted at once, but only one or two are drawn.
- No shared-contract, dependency or visitor-store changes.
