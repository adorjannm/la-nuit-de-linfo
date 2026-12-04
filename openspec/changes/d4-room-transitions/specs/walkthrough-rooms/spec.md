# Spec Delta

## MODIFIED Requirements

### Requirement: Doorway placement

Each of a room's two doorways SHALL be placeable on any wall at any offset along it. By default, the next room's doorway SHALL be on the right wall and the previous room's on the left wall, and the room links SHALL list the previous room on the left and the next room on the right. Clicking a doorway, or following the matching room link, SHALL walk the visitor through it before the next page opens.

#### Scenario: A doorway in the back wall

- **GIVEN** a room places its next doorway on the back wall
- **WHEN** the visitor selects the next-room link with the scene animating
- **THEN** the visitor walks to that doorway and the next room opens

#### Scenario: Default doorway sides

- **GIVEN** a room that does not place its doorways
- **WHEN** a visitor opens it
- **THEN** the next room's doorway is in the right wall and the previous room's in the left wall, and the next-room link sits to the right of the previous-room link

## ADDED Requirements

### Requirement: Continuous doorway walk

Walking through a doorway to a neighbouring room SHALL be one continuous camera move. The visitor passes through the doorway and its passage into the neighbouring room and stops just inside that room's matching doorway, facing into the room. The 3D view SHALL NOT be reloaded or returned to the entrance view, and the page SHALL show the neighbouring room once the visitor arrives.

#### Scenario: Walk into the next room

- **GIVEN** a visitor in the Planet room with the scene animating
- **WHEN** they follow the next-room link
- **THEN** the camera moves without a cut through the doorway into the Society room
- **AND** the address becomes `/rooms/society/`, the view stays in first person, and the same 3D canvas is still on the page
- **AND** the visitor stands just inside Society's doorway back to Planet, facing into Society

#### Scenario: The next room is visible through the doorway during the walk

- **WHEN** a visitor walks through a doorway to a neighbouring room
- **THEN** the neighbouring room's interior is visible through the doorway as they approach it, in place of the passage's glow

### Requirement: Arriving from a neighbouring room

Arriving in a room from a neighbouring room SHALL put the visitor just inside the doorway they came through, in first person. This SHALL hold when the arrival happens without the continuous walk: reduced motion, browser history, or a room link while WebGL is unavailable. Opening a room directly, or from outside the chain, SHALL start at the entrance view.

#### Scenario: Back button

- **GIVEN** a visitor who walked from Planet into Society
- **WHEN** they press the browser's back button
- **THEN** `/rooms/planet/` shows with the visitor just inside Planet's doorway to Society, in first person

#### Scenario: Direct visit

- **WHEN** a visitor opens `/rooms/health/` directly
- **THEN** the room starts at the entrance view, behind the avatar
