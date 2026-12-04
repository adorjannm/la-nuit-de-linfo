## ADDED Requirements

### Requirement: Optional Ferencváros walkthrough

The museum SHALL link to a bonus room at `/museum/ferencvaros/`. The room SHALL support third-person entry, first-person arrival, and access to all three exhibits through visible station controls.

#### Scenario: Enter from the Atrium

- **WHEN** a visitor follows the Ferencváros link from the Atrium and chooses a station
- **THEN** the room opens in third person and moves to first person at the selected exhibit when WebGL is available
- **AND** choosing and opening the exhibit leaves the visitor's required gallery progress and budget unchanged

#### Scenario: Use accessible station controls

- **WHEN** a visitor uses the keyboard or a device without WebGL to choose a station
- **THEN** the exhibit is available through the same buttons
- **AND** closing the exhibit returns focus to the control that opened it

### Requirement: Historical and fictional exhibits

The room SHALL provide sourced historical exhibits and a separately labeled fictional future.

#### Scenario: Read club history

- **WHEN** a visitor opens Origins or European nights
- **THEN** the exhibit explains its historical milestones and provides links to their sources

#### Scenario: Discover the fictional winning streak

- **WHEN** a visitor opens Ten titles
- **THEN** the exhibit identifies Mekk Úr as the leader and presents ten consecutive fictional UEFA Champions League wins from 2036/37 through 2045/46
- **AND** the station and exhibit visibly identify the scenario as fiction
