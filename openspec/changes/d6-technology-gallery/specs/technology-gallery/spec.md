# Spec Delta

## Purpose

Presents Gallery 04, Technology ("The Innovation Engine"): four sourced exhibits about digital intelligence, personal connectivity, automated perception and autonomous machines, each showing what humanity gains and what it costs, in a walkable 3D room with accessible equivalents.

## ADDED Requirements

### Requirement: Four Technology exhibits

The Technology gallery SHALL contain exactly four decision-relevant exhibits, in this order: `T1` AI data centres, `T2` smartphones, `T3` facial recognition and `T4` autonomous machines. Each exhibit SHALL state its period within 2006–2025, a plaque summary, the historical achievement, the situation in 2026, at least one positive effect, at least one negative effect on a gallery other than Technology, a neutral compromise and at least one source that resolves in the shared source index.

#### Scenario: Complete catalog entries

- **WHEN** the Technology exhibits are loaded
- **THEN** there are four entries with IDs `T1`, `T2`, `T3` and `T4`, each with every text field filled, a period inside 2006–2025 and sources that all resolve

#### Scenario: Costs reach other galleries

- **WHEN** any Technology exhibit is inspected
- **THEN** it lists at least one negative effect tagged with a gallery other than Technology, so the visitor sees which other domains are affected

### Requirement: No future outcomes or decision controls in the gallery

Technology exhibits and installations SHALL NOT show speculative 2046 outcomes, numerical impact weights, scores, recommendations, investment controls or elimination controls.

#### Scenario: Neutral exhibit text

- **WHEN** a visitor reads any Technology exhibit or uses its installation
- **THEN** they see past and present facts, gains, costs and affected galleries, and no control that keeps, funds or eliminates the exhibit

### Requirement: Technology room

The `/rooms/technology/` room SHALL show the four exhibits as distinct installations, with the Computing Core integrated into `T1`, and SHALL list each exhibit as a "Walk to" control whose text alternative is the exhibit's plaque summary. Animated parts SHALL stop when the visitor prefers reduced motion. The room's final reflection SHALL be readable as text.

#### Scenario: Visit an exhibit without WebGL

- **GIVEN** WebGL is unavailable
- **WHEN** a visitor opens `/rooms/technology/` and selects "Walk to AI data centres"
- **THEN** the exhibit title and its plaque summary are shown as text

#### Scenario: Final reflection

- **WHEN** a visitor opens `/rooms/technology/`
- **THEN** the room introduction includes the reflection that technology's value depends on how responsibly it is developed and used

### Requirement: Synthetic biometric demonstration

The facial-recognition installation SHALL use only fictional identities and simulated scores, SHALL say so on screen, and SHALL NOT access the camera, collect, store or transmit any biometric data.

#### Scenario: Move the match threshold

- **WHEN** a visitor moves the match threshold
- **THEN** the installation announces, for each simulated group, how many fictional pairs are wrongly accepted and wrongly rejected, and labels the scores as simulated

### Requirement: Follow one AI request

The T1 installation SHALL let a visitor step through one AI request (sending, routing, computing, cooling, answering) with real buttons, announce each step as text, and show only sourced energy and water figures with their caveats.

#### Scenario: Step through a request

- **WHEN** a visitor activates "Next step" until the end
- **THEN** each step's explanation is announced, and the sourced per-request figure is shown with its source and the note that it is self-reported by the provider
