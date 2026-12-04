# Design

## Context

#73 gives each room a file with `size`, `doors`, `exhibits` (id, title, description, look point) and a free `Contents` component, plus a kit (`Exhibit`, `Plinth`, `Spotlight`, `useRoomFrame`, `useRoom`). The project-direction session owns the V2 exhibit contract (`MuseumExhibit`, IDs `P1`–`P4`), the impact matrix, the shared `ExhibitPanel` and the store action that records inspection; gallery owners write content, the room and optional installations.

## Goals / Non-Goals

**Goals:** four balanced, sourced exhibits; a premium spatial room that reads as a planetarium; GAIA-46 present but clearly separate from the four exhibits; no change to shared files.

**Non-Goals:** numerical weights, outcome text or elimination controls; the exhibit dialog or completion wiring (foundation); new media assets; CO₂ in GAIA-46 (the street-sensor spec covers temperature, humidity and PM2.5).

## Decisions

- **Content is data, the room maps it.** `rooms/planet.tsx` builds its `exhibits` from `planetExhibits` (`id`, `title`, `description: summary`), so the HUD, the no-WebGL list and the foundation's panel all read one source.
- **The Earth reacts without touching the kit.** The room context exposes no selection. The Earth reads the camera position on rendered frames and treats the station whose standing point is within reach as the focus, then crossfades that station's overlay and light. Arrival renders a frame in every motion mode, so this also works under reduced motion, where the crossfade snaps.
- **Procedural art only.** Continents are drawn from hand-made, coarse lon/lat outlines on a canvas texture; labels and the GAIA-46 screen are canvas textures. No downloaded images, so nothing new goes in the asset registry. All canvas text is decorative and repeated in the accessible HUD.
- **Floor inlays do not block walking.** Decorative floor rings opt out of raycasting, because the floor ignores clicks when a content mesh is hit first.
- **GAIA-46 is an installation, not an exhibit.** It has no room-exhibit ID. Its 3D mast and console are decoration, and its interactive lab is the P1 installation, where air pollution is the topic.
- **Rendering budget.** One `useRoomFrame` drives the Earth, turbine and smoke; it stops under reduced motion and in hidden tabs. Geometry and segment counts drop in the lite tier, extra spotlights are skipped there by the kit.

## Risks / Trade-offs

- [The foundation's types change before merge] → the local type is one block at the top of the content file, marked `TODO(integration)`, and the test checks only fields both versions share.
- [Hand-drawn continents are coarse] → the globe is a stylised museum model, not a map; no data is read from it.
- [Proximity focus misses a custom floor walk that stops near a station] → that still focuses the nearest station, which is the intended behaviour.
