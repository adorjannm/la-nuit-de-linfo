# Spec Delta

## MODIFIED Requirements

### Requirement: Each space has its own surface

Every page SHALL present the surface of its space: night stone for the entrance, atrium, Decision Chamber and sealed Hall; the gallery's own wall colour in each gallery; the bright Hall surface once the Hall is open; paper for reading pages, dialogs and the letter. A page's surface SHALL span the full viewport width.

#### Scenario: Visiting a gallery
- **WHEN** a visitor opens any of the six gallery routes
- **THEN** the page shows that gallery's wall colour from edge to edge, different from the other five galleries

#### Scenario: Reading inside a dark space
- **WHEN** a visitor opens an exhibit or decision dialog in a gallery
- **THEN** the dialog is shown on paper above the dark room

#### Scenario: Opening the Hall
- **WHEN** all six galleries are complete, the visitor has confirmed their erasures and opens the Hall of Tomorrow
- **THEN** the Hall is shown on its bright surface, while the sealed Hall is shown on night stone

### Requirement: One shared header and footer

Every page SHALL show the site footer exactly once. Every page except the entrance SHALL show the site header exactly once, with links to the atrium, the Decision Chamber and the Hall of Tomorrow.

#### Scenario: A page that used to render its own header
- **WHEN** a visitor opens the challenges hub
- **THEN** exactly one header and one footer are present

#### Scenario: The entrance
- **WHEN** a visitor opens the entrance
- **THEN** no site header is shown and the footer is shown once

### Requirement: Wayfinding shows progress

The atrium floor plan SHALL distinguish completed galleries from the others, and SHALL show the Hall of Tomorrow as sealed until all six galleries are complete and the visitor has confirmed their erasures in the Decision Chamber. The sealed Hall SHALL show one lit seal segment per completed gallery and expose the same count as a progress value to assistive technology.

#### Scenario: Two galleries complete
- **WHEN** a visitor with two completed galleries opens the sealed Hall
- **THEN** two of six seal segments are lit and the progress value reads 2 of 6

#### Scenario: All galleries complete, erasures not confirmed
- **WHEN** a visitor with six completed galleries and unconfirmed erasures opens the Hall
- **THEN** the Hall is sealed with six of six segments lit and links to the Decision Chamber
