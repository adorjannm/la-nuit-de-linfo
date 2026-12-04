## ADDED Requirements

### Requirement: Every gallery room shows sourced content

Each of the six gallery routes SHALL render its reviewed content: a past station, a present station, a 2046 station and a decision chamber with three strategies. No gallery route SHALL show the "being installed" placeholder.

#### Scenario: Open one of the four new rooms

- **WHEN** a visitor opens `/museum/human-body/`, `/museum/human-mind/`, `/museum/beyond-earth/` or `/museum/living-together/`
- **THEN** the room shows its gallery title, its past, present and 2046 stations, and a decision chamber with three strategies
- **AND** the page does not show the "being installed" placeholder

### Requirement: Exhibits are sourced and futures are labelled

Every exhibit SHALL cite at least one source that exists in the shared source registry. Every 2046 exhibit summary SHALL begin with *Possible 2046 scenario — not a prediction*. Source IDs SHALL be unique across all six galleries.

#### Scenario: Content checks pass for the four new galleries

- **WHEN** the unit tests run
- **THEN** each new gallery follows the exhibit ID convention, aligns its scenarios with its dilemma options and describes all four investment tiers
- **AND** every exhibit cites only registered sources, with https URLs and access dates
- **AND** no source ID is used by two galleries

### Requirement: The Hall reads only published content

The Council, the Hall of Tomorrow and the letter SHALL resolve all six galleries from published content, without demo stand-ins.

#### Scenario: All six galleries complete

- **WHEN** a visitor has completed all six galleries and opens the Hall of Tomorrow
- **THEN** the Hall shows six artifacts taken from the galleries' real 2046 scenarios
- **AND** the demo-content notice is not shown

#### Scenario: Sources page

- **WHEN** a visitor opens `/sources/`
- **THEN** the sources of all six galleries are listed under their galleries
