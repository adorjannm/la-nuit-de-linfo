## ADDED Requirements

### Requirement: Accessible Planet visit

The Planet gallery SHALL provide three keyboard-operable stations and a decision chamber.

#### Scenario: Opening and closing an exhibit

- **WHEN** a visitor opens a station with the keyboard
- **THEN** the exhibit dialog receives focus and the station counts as visited
- **AND** pressing Escape returns focus to that station control

#### Scenario: Revising a strategy

- **WHEN** a visitor selects a strategy and closes the decision chamber before confirming
- **THEN** any previously confirmed strategy remains in effect
- **AND** confirming a strategy updates the future exhibit

#### Scenario: Resuming a completed visit

- **WHEN** a visitor opens all three stations, confirms a strategy and reloads the gallery
- **THEN** the gallery still shows the recorded visits, confirmed strategy and completion
