# walkthrough-rooms Specification

## Purpose

Lets visitors walk through a chain of 3D museum rooms whose size and contents each artist composes freely, with accessible equivalents for every exhibit and doorway.

## Requirements

### Requirement: Room chain

The museum SHALL export six walkable rooms at `/rooms/<id>/`, chained in this order: planet, society, health, technology, culture, exploration. Each room SHALL link back to the previous room and forward to the next. The first room's back link SHALL lead to the Atrium, and the last room's forward link SHALL lead to the Hall of Tomorrow.

#### Scenario: Follow the chain

- **WHEN** a visitor opens `/rooms/planet/` and follows the next-room link
- **THEN** `/rooms/society/` opens, with a previous-room link back to `/rooms/planet/`

#### Scenario: Ends of the chain

- **WHEN** a visitor opens `/rooms/planet/` or `/rooms/exploration/`
- **THEN** the previous-room link of Planet points to `/museum/` and the next-room link of Exploration points to `/future/`

#### Scenario: Unknown room

- **WHEN** a visitor requests a room ID that is not in the chain
- **THEN** the site returns its not-found page

### Requirement: Room dimensions

Each room SHALL declare its width, depth and height. The floor, walls, ceiling, lighting and walkable area SHALL fit those dimensions.

#### Scenario: A larger room

- **GIVEN** a room declared 20 m wide and 24 m deep
- **WHEN** a visitor clicks a floor point 9 m from the centre
- **THEN** the visitor walks there, and a click outside the walls is clamped to just inside them

### Requirement: Doorway placement

Each of a room's two doorways SHALL be placeable on any wall at any offset along it. Clicking a doorway, or following the matching room link, SHALL walk the visitor through it before the next page opens.

#### Scenario: A doorway in the back wall

- **GIVEN** a room places its next doorway on the back wall
- **WHEN** the visitor selects the next-room link with the scene animating
- **THEN** the visitor walks to that doorway and the next room opens

### Requirement: Free-form room contents

Each room SHALL render artist-authored 3D contents at any position, scale and rotation. No plinth or station layout SHALL be imposed. A room with no contents SHALL render as an empty, lit room. A failure in one room's contents SHALL leave the room shell walkable.

#### Scenario: Empty room

- **WHEN** a visitor opens a room whose contents are empty
- **THEN** the walls, floor, doorways and lighting render, and the controls state that the room has no exhibits yet

### Requirement: Text exhibits

A room SHALL be able to declare exhibits, each with a title and a description. Each exhibit SHALL be listed as a "Walk to" button in the room controls. Selecting an exhibit, by its button or by clicking its object in the scene, SHALL walk the visitor to a viewing point and show its title and description on arrival.

#### Scenario: Visit an exhibit

- **GIVEN** a room declares an exhibit titled "Earth"
- **WHEN** the visitor activates "Walk to Earth"
- **THEN** the visitor walks to the exhibit's viewing point and the location status reads "At Earth" with the description shown

### Requirement: Floor walking and looking

Clicking or tapping the floor SHALL walk the visible visitor to that point. Dragging SHALL turn the view without starting a walk. The first walk SHALL move the camera from the entrance view to eye level, and later walks SHALL keep the eye-level view.

#### Scenario: First walk

- **WHEN** a visitor at the entrance clicks the floor
- **THEN** the view changes from third person to first person as the visitor walks there

### Requirement: Entrance view inside the room

The entrance view SHALL stay inside the room while the visitor drags it: below the ceiling and within the walls, for any declared room size. The ceiling SHALL never hide the room from the camera.

#### Scenario: Drag the entrance view upward

- **GIVEN** a visitor at the entrance of a room of any declared size
- **WHEN** they drag the view as far upward as it goes
- **THEN** the camera stays at least 0.5 m below the ceiling and the room remains visible

### Requirement: Accessible and fallback use

Every doorway and exhibit SHALL be reachable with the keyboard through links and buttons. When WebGL is unavailable the room SHALL say so and keep those controls working. With reduced motion, travel SHALL be instant and a notice SHALL explain why.

#### Scenario: Without WebGL

- **WHEN** a visitor opens a room on a device without WebGL
- **THEN** a notice says 3D is unavailable, and the room links and exhibit buttons still work by keyboard
