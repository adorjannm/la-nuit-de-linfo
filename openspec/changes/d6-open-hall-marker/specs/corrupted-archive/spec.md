## RENAMED Requirements

- FROM: `### Requirement: Remembered visit in the locked Hall`
- TO: `### Requirement: Remembered visit in the Hall of Tomorrow`

## MODIFIED Requirements

### Requirement: Remembered visit in the Hall of Tomorrow

The atrium floor plan SHALL show "You were here" inside the Hall of Tomorrow's room while the Hall is locked. Once the Hall opens, the label SHALL stay until it is found: the atrium shows it only if the find was not in the field notes when the page opened. In the open Hall it SHALL sit beside the Hall's link, not inside it, and selecting it SHALL NOT open the Hall. There it SHALL take the lit Hall's highlight colour and a focus ring visible on the lit floor.

#### Scenario: Hall locked

- **WHEN** a visitor who has completed fewer than six galleries views the floor plan
- **THEN** the locked Hall's room shows "You were here"

#### Scenario: Hall open, not yet found

- **WHEN** a visitor who has completed all six galleries, and has not logged this find, views the floor plan
- **THEN** the floor plan links to the Hall of Tomorrow
- **AND** the Hall's room shows "You were here" clear of the link's label
- **AND** selecting it logs the find and stays on the atrium

#### Scenario: Hall open

- **WHEN** a visitor who has completed all six galleries views the floor plan after logging this find
- **THEN** the floor plan links to the Hall of Tomorrow
- **AND** no "You were here" label is shown
