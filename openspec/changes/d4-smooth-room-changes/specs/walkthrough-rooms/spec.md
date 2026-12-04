# Spec Delta

## ADDED Requirements

### Requirement: Doorway walks without stalls

A doorway walk into a neighbouring room SHALL play as visible motion from start to finish, without a frozen frame. Showing the neighbouring room for the walk, and leaving the previous room behind on arrival, SHALL NOT recompile the shaders already in use. Neighbouring rooms SHALL be prepared while the visitor stands still. If a walk is chosen before its room is ready, the walk SHALL start once the room is ready rather than stall partway. A frame that takes long SHALL slow the walk, not skip it.

#### Scenario: Walk into a prepared neighbouring room

- **GIVEN** a visitor who has stood in the Health room for a few seconds, in a browser with GPU rendering
- **WHEN** they follow the next-room link
- **THEN** no shader program is linked during the walk into Technology
- **AND** no frame of the walk takes longer than 100 ms on that device

#### Scenario: Walk chosen right after arriving

- **GIVEN** a visitor who arrived in a room less than a second ago
- **WHEN** they follow the next-room link
- **THEN** the walk starts once the next room is ready and plays without a frame longer than 100 ms on that device

#### Scenario: Neighbouring rooms stay hidden

- **WHEN** a visitor stands in a room, its neighbours prepared
- **THEN** only that room is drawn, its doorways show their glow, and nothing in a neighbouring room responds to the pointer or animates
