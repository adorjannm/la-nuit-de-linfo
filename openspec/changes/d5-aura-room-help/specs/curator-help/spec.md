# Spec Delta

## Purpose

When the visitor summons AURA, it answers for the page they are on: in a room, where they are and how to go on; on a secondary page, what the page is for.

## ADDED Requirements

### Requirement: Room help

When the visitor summons AURA in a walkable room, AURA SHALL name the room and its position in the room chain, explain how to move with a pointer and without one, and name the room beyond the next doorway. If that is another room, AURA SHALL link to it.

#### Scenario: A room in the middle of the chain

- **WHEN** the visitor selects **AURA** in the Society room
- **THEN** AURA names Society as room 2 of 6, explains dragging, floor clicks, the exhibit buttons and the room links, and offers a link to the Health room

#### Scenario: Unknown room path

- **WHEN** the path is `/rooms/<id>/` and `<id>` is not in the room chain
- **THEN** AURA gives the general fallback help

### Requirement: Last room points to the Hall

In the last room of the chain, AURA SHALL name the Hall of Tomorrow as what lies beyond the next doorway. It SHALL link to the Hall only when the Hall is open, and otherwise SHALL say how many of the six galleries are complete and that the Hall opens after all six.

#### Scenario: Hall still locked

- **WHEN** the visitor selects **AURA** in the last room with fewer than six galleries complete
- **THEN** AURA states the completed count out of six, says the Hall opens after all six and offers no Hall link

#### Scenario: Hall open

- **WHEN** the visitor selects **AURA** in the last room with all six galleries complete
- **THEN** AURA offers a link to the Hall of Tomorrow

### Requirement: Page help

When the visitor summons AURA on Sources, Challenges, the field notes, GAIA-46 or the Evidence Inspector, AURA SHALL describe what the page is for and what the visitor can do there. On the field notes, AURA SHALL state how many of the archive anomalies the visitor has logged. Each page SHALL have its own message.

#### Scenario: Field notes progress

- **WHEN** the visitor has logged one anomaly and selects **AURA** on the field notes
- **THEN** AURA says one of four anomalies is logged

#### Scenario: Distinct help

- **WHEN** the visitor selects **AURA** on each of the five pages
- **THEN** every page shows a different title and text, none of them the general fallback
