## ADDED Requirements

### Requirement: Two sourced galleries resolve from room to Hall

The room and the Hall SHALL resolve The Planet and The Essentials from the same reviewed content, so a saved strategy always selects that gallery's corresponding real 2046 exhibit.

#### Scenario: Saved strategy selects the real exhibit

- **WHEN** a visitor has confirmed strategy A, B or C in The Planet or The Essentials
- **THEN** the Hall outcome for that gallery uses the matching real scenario and its tier description

#### Scenario: Two galleries completed and reloaded

- **WHEN** a visitor completes The Planet and The Essentials by keyboard with different strategies and reloads
- **THEN** each room still shows its confirmed strategy, completion and chosen future exhibit
- **AND** the atrium shows 2 of 6 galleries complete
- **AND** the Hall of Tomorrow stays sealed on direct entry, listing both chosen paths
