# Proposal

## Why

The walkthrough rooms make every artist use the same layout: two plinths at fixed spots and a Future arch in the back wall. Artists want each room to be an empty canvas. They should be able to set the room's size and place any object anywhere, from a huge Earth in the middle of the floor to work hung on the walls. The team also fixed a new chain of rooms that replaces the gallery-bound walkthrough.

## What Changes

- Add a chain of six rooms, all empty to start, in this order: Planet, Society, Health, Technology, Culture, Exploration. Each room is at `/rooms/<id>/`. The first room's back door leads to the Atrium. The last room's exit leads to the Hall of Tomorrow.
- Each room declares its own width, depth and height. The shell builds the floor, walls, ceiling, lighting and doorways to fit, and a doorway can go on any wall.
- Each room has one contents file where artists place any 3D objects they like, at any position, scale or rotation, with no fixed plinths or stations.
- Artists can mark any object as an exhibit with a title and description. Clicking it walks the visitor over and shows its text. The same exhibits are listed as accessible buttons that work without WebGL.
- Visitors walk by clicking anywhere on the floor, drag to look around, and go through doorways to the neighbouring rooms.
- Fix the entrance view rising through the ceiling: the view now stays under the ceiling and inside the walls for any room size.
- **BREAKING** Remove the `/museum/<gallery>/walkthrough/` routes and the fixed Planet and Essentials room art. The rooms no longer show gallery stations, strategy controls or exhibit dialogs. The Planet gallery's "Try the 3D walkthrough" link now points at `/rooms/planet/`.

## Capabilities

### New Capabilities

- `walkthrough-rooms`: A chain of freely composed, sized 3D rooms that visitors walk through, with optional text exhibits and accessible equivalents.

### Modified Capabilities

None. The earlier `planet-walkthrough` change was never archived into `openspec/specs/`. This change supersedes its route and room layout.

## Impact

- Code: `src/features/walkthrough/` (room shell, scene, HUD, artist kit, new `rooms/` folder with `chain.ts` and one file per room), a new `src/app/rooms/[room]/` route, removal of `src/app/museum/[gallery]/walkthrough/`, and one link in `src/app/museum/[gallery]/page.tsx`.
- Shared contract: unchanged. Room IDs live in the walkthrough feature, not in `domain/constants.ts`, and no visitor-store state is added.
- Dependencies: none added (existing three, @react-three/fiber, @react-three/drei).
- Tests: the walkthrough e2e spec moves to the new routes; new unit tests cover the room geometry and the room chain.
