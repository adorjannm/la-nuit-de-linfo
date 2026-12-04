# Design

## Context

The current walkthrough (`src/features/walkthrough/`) hard-codes one 13 m × 16 m room. That layout has two plinths, a Future arch, lightboxes and ceiling lamps over each plinth, and hand-placed walk stops and hit boxes. The walkthrough renders inside `GalleryShell` and depends on gallery content and visitor progress. The rendering work from the earlier change stays in place: demand frame loop, DPR cap, shadow-on-move budget, lite tier for software renderers, procedural textures and the WebGL probe.

## Goals / Non-Goals

**Goals:**

- One file per room that an artist can open, change the size in, and add any React Three Fiber JSX to, with no other file to touch.
- Size-aware shell geometry and lighting, with doorways on any wall.
- Optional exhibits that stay accessible without WebGL.

**Non-Goals:**

- Collision or pathfinding: walks are straight lines and can pass through objects.
- Adding room IDs to `domain/constants.ts`, or linking room exhibits to gallery progress or strategies.
- Any room content: every room ships empty.

## Decisions

- **Room definition = data + a component.** `rooms/<id>.tsx` exports `{ size, doors?, exhibits?, Contents? }`. The chain order, names, descriptions and accents live in a server-safe `rooms/chain.ts`, because the route and its metadata cannot import room files that hold client-only 3D code. `Contents` is any R3F component, rendered in room space: the origin is the floor centre, +x is right, -z is toward the back wall, and units are metres. Exhibit text lives in the definition rather than inside the JSX, so the HUD can list exhibits and the text works without WebGL. *Alternative:* exhibits register themselves from inside the canvas. Rejected because that text would vanish when WebGL is unavailable.
- **`<Exhibit id>` wrapper.** Any group of objects becomes clickable by wrapping it in `<Exhibit id>`. It walks to the exhibit whose definition has that ID, and warns in development when the ID is unknown. An exhibit's viewing point defaults to `distance` metres (2.2 by default) from its `look` point toward the entrance, clamped inside the room. Artists can set `stand` explicitly for large pieces.
- **Pure geometry module.** Floor clamping, doorway frames on any wall, entrance pose and stop resolution live in `room-geometry.ts`, with unit tests. The scene only animates between stops.
- **Entrance view stays inside the room.** The old room let the entrance orbit rise to about 7 m, above its 4.4 m ceiling, so the ceiling hid the room. The orbit limits are now derived from the room size: the camera may rise only to 0.5 m below the ceiling and swing sideways only short of the side walls. The ceiling also hides itself on any frame where the camera is above it. *Alternative:* removing the ceiling. Rejected because the room reads as an interior only with one.
- **Doorways in view by default.** Side doorways sit a quarter of the room depth toward the back, so the entrance view shows both.
- **Floor click walks.** The floor accepts a click only when it is the first surface hit, so clicking a decorative object does not walk through it. The visitor faces the direction of travel. Yaw becomes free in first person, so visitors can turn to face exhibits anywhere, and pitch stays clamped.
- **Animation helper.** `useRoomFrame(callback)` keeps the demand frame loop running for animated art, skips under reduced motion, and pauses with the page because it is driven by requestAnimationFrame. A room-quality context lets art drop expensive detail in the lite tier.
- **Contents error boundary.** A thrown error in one room's contents leaves the shell walkable.
- **Standalone route `/rooms/[room]/`.** The new room IDs (society, health, …) are not gallery IDs, so the route is independent of `/museum/[gallery]/`. The page owns its own intro, stage and HUD. `GalleryShell`'s optional `RoomView` prop is left in place, unused, for D3 to remove.

## Risks / Trade-offs

- [Straight-line walks pass through large objects] → Artists set `stand` and doorways sensibly. Collision stays out of scope (AGENTS non-negotiable 6).
- [Animated art defeats the demand frame loop] → Only `useRoomFrame` keeps frames running. It honours reduced motion and hidden tabs, and the README section says what this costs.
- [Very large rooms dilute the light] → Cove lights, lamp count, fog distance and the key light's shadow frustum all scale with the room's size.
- [Losing Planet and Essentials exhibit art] → The art remains in git history (commit be919ed) for artists to port.

## Migration Plan

Delete `/museum/<gallery>/walkthrough/` in the same PR and repoint the Planet gallery's walkthrough link to `/rooms/planet/`. There is no persisted state to migrate.
