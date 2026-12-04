# Design

## Context

Each `/rooms/<id>/` page currently renders its own `RoomWalkthrough`, keyed by room, so following a doorway unmounts the 3D canvas and mounts a new one at the entrance view. Inside a room, the scene walks the visitor along straight lines between stops (`room-geometry.ts`). Each room's shell carries both room-local lights (area lights, doorway lights) and lights that act on the whole scene (hemisphere, key directional light, environment, fog, background). Next.js App Router layouts keep their state across navigation (see `node_modules/next/dist/docs/app/getting-started/layouts-and-pages.md`), and a client component can read the current room with `useParams`.

## Goals / Non-Goals

**Goals:**

- One uninterrupted camera path from anywhere in a room to just inside the matching doorway of the neighbouring room.
- Keep the room file API and the artist kit unchanged.
- Draw a second room only while a doorway walk is under way.

**Non-Goals:**

- Seeing into neighbouring rooms while idle. Doorways keep their glow when no walk is under way.
- Seamless walks to the Atrium or the Hall of Tomorrow, which are separate pages outside the chain.
- Collision or pathfinding inside rooms.

## Decisions

- **Persistent canvas in `src/app/rooms/layout.tsx`.** A client `RoomsExperience` in the layout owns the canvas, walk state and HUD, and reads the room from `useParams`. Each `[room]` page renders only its intro (title, description) and metadata, so it stays server-rendered and static. *Alternative:* keep one canvas per page and fake continuity with a matched first frame. Rejected because the remount costs a shader compile and texture upload exactly when the motion should be smooth.
- **Rooms are joined at the doorways.** A pure `joinRooms(roomA, doorwayA, roomB, doorwayB)` returns the rotation about y and the translation that place room B so that:
  - its matching doorway faces A's doorway;
  - the two doorway centres are one passage apart (2 × wall thickness + 2.1 m).
  Each room lies entirely on its own side of its doorway wall, so the joined rooms never overlap. B is drawn inside a group with that transform. Both rooms hide the glow and point light of the joined doorway, and B hides its copy of the passage so the passage geometry does not z-fight.
- **One curved path.** The walk follows a centripetal Catmull-Rom curve at eye height through these points:
  1. the current position;
  2. a point 1.15 m before A's doorway;
  3. A's doorway;
  4. B's doorway;
  5. B's arrival stop, 1.6 m inside B.

  The camera looks along the curve's tangent. During the first second it blends from its starting orientation, and from the third-person pose if this is the first walk. Duration is path length over walking speed, capped at 6 s. Reduced motion jumps to the end.
- **Rebase on arrival.** At the end of the curve the scene asks the router to open B. When the route reports B, a layout effect inside the canvas applies the inverse of B's transform in a single commit, before the next frame:
  1. B becomes the room at the origin and A unmounts.
  2. The camera and avatar are moved by that inverse transform.

  Nothing on screen moves. The walk state becomes a "spot" target at B's arrival stop.
- **Scene-wide lights move out of the shell.** The hemisphere light, environment, fog and background live in one scene-level component sized for the current room (or both rooms during a walk). The key light points straight down, so its effect does not change when the joined room is rotated about y. During a walk its shadow frustum grows to cover both rooms. Room-local area and doorway lights stay in each shell.
- **Arrival without the walk.** When the route changes to a neighbour and no walk is under way (reduced motion, history, no WebGL), the scene swaps rooms and places the visitor at the arrival stop of the doorway leading back, in first person. When the route changes to a room that is not a neighbour, the scene resets to the entrance view.
- **Mirrored defaults.** `DEFAULT_DOORS` becomes next on the right and previous on the left, and the HUD's link order follows.
- **A fixed light count.** three.js recompiles every shader when the number of lights changes. The first implementation added the joined room's lights at the start of the walk, and the canvas froze for seconds while the wall-clock walk carried on, so the visitor seemed to jump. Each room now carries the same rig (one area light across the lamp strips, three cove area lights, two doorway point lights), and a doorway open onto a joined room dims its light instead of removing it. A dark spare rig stands in whenever no room is joined. The environment map is filmed once for a typical room, so arriving does not re-film it.

## Risks / Trade-offs

- [Two rooms drawn during a walk doubles draw calls and area lights for a few seconds] → The second room mounts only for the walk and unmounts on arrival; the lite tier still skips area lights and shadows.
- [Mounting a heavy room at the start of a walk can hitch] → Materials share programs with the current room, and the light count stays fixed. Lights an artist adds to a room's contents (such as the kit's `Spotlight`) still change the count and cause a pause; the room README asks artists to prefer glowing materials and at most one or two spotlights. A slot pool for content lights, or precompiling with `compileAsync`, stays a follow-up.
- [The router can be slow to report the new route] → The camera holds at the arrival stop until the route changes, and the rebase does not move anything visible.
- [A layout means the page HTML no longer contains the canvas wrapper per room] → The intro stays in each page's static HTML, and the stage and HUD render from the layout with the same markup.

## Migration Plan

Ship in one PR after `d4-room-canvas` merges. Rooms with explicit `doors` are unaffected; empty rooms get mirrored doorways.
