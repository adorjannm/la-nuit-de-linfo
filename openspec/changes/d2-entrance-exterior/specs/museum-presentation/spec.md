## ADDED Requirements

### Requirement: Each space shows its own surface

Every page SHALL present the surface of its space: night stone for the entrance, Council and sealed Hall; the room's own lit 3D interior in each walkthrough room; the bright Hall surface once the Hall is open; paper for reading pages, dialogs and the letter. A page's surface SHALL span the full viewport width.

#### Scenario: Visiting a room
- **WHEN** a visitor opens any of the six room routes
- **THEN** the room's stage spans the full viewport width

#### Scenario: Opening the Hall
- **WHEN** all six galleries are complete and the visitor opens the Hall of Tomorrow
- **THEN** the Hall is shown on its bright surface, while the sealed Hall is shown on night stone

## MODIFIED Requirements

### Requirement: One shared header and footer

Every page SHALL show the site footer exactly once. Every page except the entrance SHALL show the site header exactly once. The header SHALL carry the museum's name, linking to the entrance, and no other wayfinding links: the visit moves through doorways.

#### Scenario: A page that used to render its own header
- **WHEN** a visitor opens the challenges hub
- **THEN** exactly one header and one footer are present

#### Scenario: The entrance
- **WHEN** a visitor opens the entrance
- **THEN** no site header is shown and the footer is shown once

#### Scenario: No shortcuts in the header
- **WHEN** a visitor opens any page with the header
- **THEN** the header has no links to an atrium, the Council or the Hall of Tomorrow

### Requirement: Wayfinding shows progress

The sealed Hall SHALL show one lit seal segment per completed gallery and expose the same count as a progress value to assistive technology.

#### Scenario: Two galleries complete
- **WHEN** a visitor with two completed galleries opens the sealed Hall
- **THEN** two of six seal segments are lit and the progress value reads 2 of 6

## REMOVED Requirements

### Requirement: Each space has its own surface

**Reason**: It names the atrium and the six 2D gallery routes, which are removed. Replaced by "Each space shows its own surface", which covers the walkthrough rooms instead.

**Migration**: None for visitors; the rooms already span the viewport.

### Requirement: Unpublished galleries read as being installed

**Reason**: The 2D gallery pages are removed; the visit runs through the walkthrough rooms, which say themselves when they are being prepared.

**Migration**: Gallery content moves into `/rooms/<id>/`. Links that pointed at `/museum/<gallery>/` now point at the first room or the entrance.
