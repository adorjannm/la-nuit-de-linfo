# Design

## Context

`walkthrough-scene.tsx` draws the current room and, during a doorway walk, the neighbouring room joined at the doorway (`d4-room-transitions`). Each room's shell carries a fixed light rig, and `SpareLights` stood in for a joined room's rig so the area-light count stayed constant. Room contents, though, add any number of point lights and `Spotlight`s, some casting shadows. three.js keys each program on the number of lights of each kind (`numPointLights`, `numSpotLights`, `numSpotLightShadows`, `numRectAreaLights` …). When the counts change, every lit material needs a new program, and the first draw with it waits for the link.

## Decisions

- **Fixed light counts, with dark stand-ins (`LightBudget`).** On every drawn frame the budget walks the visible scene and counts point, spot, shadowed spot and area lights. It turns on just enough zero-intensity stand-ins, far below the rooms, to bring each count to the budget. The budget starts from measured constants: the most lights any room and its busiest neighbour show together, 9/9/1/8 in full quality and 1/0/0/0 in lite. It also counts the lights of each mounted neighbour (once, cached), so it can grow ahead of a walk if a room adds lights. Growing costs one recompile while the visitor stands still, and warns in development. *Alternatives:* capping lights per room, which would constrain artists and break existing rooms; or recompiling during the walk, which is the current bug.
- **Prepared neighbours.** Each neighbouring room has one fixed place, joined at the doorway that leads to it. After the visitor has stood still for 1.5 s (clear of page loading and a first quick click), plus an idle callback, the next room and then the previous room are mounted hidden (`visible = false`, marked as a neighbour). Once mounted, `renderer.compileAsync` compiles their materials against the scene's light state, two frames later so the budget already counts them. Each resulting program is then first-used (`getUniforms`) in its own task once it reports ready. This moves the link wait off the walk on browsers without `KHR_parallel_shader_compile`, where three.js would otherwise wait for it on the first draw. On arrival, the room just left stays mounted as the new room's neighbour, and counts as compiled. The bookkeeping is pure (`preparation.ts`).
- **Walks wait for unprepared rooms.** If a doorway is chosen before its room is compiled, the room is mounted at once. The walk starts when compilation completes, or after a timeout. The visitor stands still for about a second, but every frame is drawn and the HUD stays live. *Alternative:* walk while compiling, which stalls the first frame by about a second.
- **Hidden rooms are inert.** `useRoomFrame` skips rooms not shown (`RoomScene.shown`, a ref so that showing a room re-renders nothing). The canvas's event filter drops hits inside hidden neighbour rooms. Invisible hit volumes in the current room still work, because only room groups are checked.
- **Bounded walk steps.** The walk clock still runs on wall-clock time, but advances at most 0.25 s per frame: a stalled frame slows the walk rather than skipping to its end.

## Risks / Trade-offs

- Every lit shader now evaluates the budgeted lights even in a room with fewer. Stand-ins have zero intensity and range, but the loops still run. That is the cost the joined walk already paid; on software renderers (lite) the budget is a single point light.
- Up to three rooms stay mounted at once (memory, React work). Mounting a neighbour is a main-thread task while the visitor stands still.
- A content light added inside a room after mount (none today) would be counted live for the current room, but a neighbour's cached count would miss it until remount.

## Verification

Measured by script against the static export in Chrome with a D3D11 GPU, counting `linkProgram` calls and frame gaps between the "Next room" click and the address change:

| Walk | Before | After |
|---|---|---|
| Health → Technology | 1 frame of 6.1–6.75 s, 5 frames, 16 links | 0 links, longest frame 32 ms, 155 frames |
| Arrival, next 4 s | 15 links, ~4.9 s linking | about 4–8 links compiled in the background, longest frame 32–63 ms |
| Five rooms in a row, 0.3 s pauses | (not measured; each hop as above) | longest frame ≤ 94 ms |
| Click right after page load | (as above) | 0 stalls; the walk starts ~1 s later |
