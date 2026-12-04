# Tasks

## 1. Diagnosis

- [x] 1.1 Measure a doorway walk on the static export with a GPU (frame gaps, `linkProgram` calls, time in GL calls); confirm the stall is shader linking caused by changing light counts and the joined room's first draw.

## 2. Fixed light counts

- [x] 2.1 Add `LightBudget` with pure `countLights`, `tallyLights` and `growBudget`, and dark stand-ins for point, spot, shadowed spot and area lights; replace `SpareLights`. Verify with unit tests.
- [x] 2.2 Measure each room's needs with its neighbours (full and lite) and set `LIGHT_BUDGET` from them.

## 3. Prepared neighbours

- [x] 3.1 Mount the neighbouring rooms hidden at their joined places while the visitor stands still, one at a time; keep the room just left. Pure bookkeeping in `preparation.ts`, with unit tests.
- [x] 3.2 Compile a hidden room's shaders with `compileAsync`, then first-use each program in its own task; report the room compiled.
- [x] 3.3 Hold a doorway walk toward a room not compiled yet until it is; mount it at once.
- [x] 3.4 Keep hidden rooms inert: `useRoomFrame` pauses for rooms not shown; pointer hits in hidden rooms are filtered out.

## 4. Walk clock

- [x] 4.1 Advance a walk by at most 0.25 s per frame.

## 5. Verification

- [x] 5.1 Re-measure walks: single hops on every room, five-room chains with short and long pauses, a click right after load, GPU and SwiftShader.
- [x] 5.2 Run lint, typecheck, unit tests, build and the walkthrough e2e suite.
