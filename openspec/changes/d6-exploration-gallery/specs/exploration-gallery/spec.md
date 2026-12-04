# Spec Delta

## Purpose

Defines the Exploration gallery of MUSEUM 2046: its four decision-relevant exhibits, what each must teach, the room that presents them and the optional installations beside their dossiers.

## ADDED Requirements

### Requirement: Four Exploration exhibits

The Exploration gallery SHALL contain exactly four exhibits, in this order:

- `E1` Satellite Megaconstellations
- `E2` Reusable Spaceflight
- `E3` Earth Observation Satellites
- `E4` Deep-Ocean Exploration

Each SHALL belong to `exploration`. Exactly one, `E1`, SHALL be the present-day (2026) exhibit; the other three SHALL be past exhibits whose period lies within 2006–2025.

#### Scenario: Reading the catalog

- **WHEN** the Exploration exhibits are read
- **THEN** there are four, with IDs `E1`, `E2`, `E3` and `E4` in order, all in `exploration`, and only `E1` has the era `present`

### Requirement: Each exhibit teaches both sides

Every published Exploration exhibit SHALL provide:

- a summary
- its historical achievement
- its capabilities in 2026
- at least one positive and one negative effect, each naming the gallery it affects and its kind (direct, resource or conditional)
- a neutral compromise
- at least one source that exists in the source registry

#### Scenario: Missing source

- **WHEN** an exhibit cites a source ID that is not in the source registry
- **THEN** the Exploration content test fails and names that ID

### Requirement: Exploration effects follow the gallery brief

The effects of the Exploration exhibits SHALL be:

| Exhibit | Positive | Negative |
|---|---|---|
| `E1` | `society` direct | `exploration` direct |
| `E2` | `exploration` direct | `planet` direct |
| `E3` | `planet` direct | `exploration` resource |
| `E4` | `exploration` direct | `planet` conditional |

#### Scenario: Earth observation cost is a resource trade-off

- **WHEN** a visitor reads E3's negative effect
- **THEN** it is classified as `resource` and describes competition for funding, not harm caused by Earth observation

#### Scenario: Research is distinguished from extraction

- **WHEN** a visitor reads E4
- **THEN** its text distinguishes responsible scientific research from environmentally damaging extraction

### Requirement: Neutral, verified, non-speculative text

Exploration exhibit text SHALL NOT:

- state numerical weights, scores or outcome bands
- recommend retaining or deprioritising an exhibit
- describe 2046 outcomes, speculative lunar colonies or imaginary spacecraft
- show any elimination control

Every figure SHALL appear in a cited source.

#### Scenario: Scanning for forbidden wording

- **WHEN** the content test scans every Exploration text field
- **THEN** it finds no mention of 2046, weights, scores, bands, recommendations, elimination or deprioritisation

### Requirement: The Exploration room

The room at `/rooms/exploration/` SHALL list E1–E4 and only E1–E4 as exhibits, with titles from the catalog and descriptions that are real text alternatives of the objects on display. Its central installation SHALL NOT be an exhibit or a decision item. Animated pieces SHALL stand still under reduced motion. The room SHALL use only procedural geometry and textures, so it ships no unlicensed media.

#### Scenario: Keyboard visitor

- **WHEN** a visitor without WebGL opens `/rooms/exploration/`
- **THEN** four "Walk to …" buttons are listed, one per exhibit E1–E4, and no fifth exhibit

#### Scenario: Reduced motion

- **WHEN** a visitor who prefers reduced motion opens the room
- **THEN** the satellites, the landing projection, the radar sweep and the bubbles do not move

### Requirement: Exploration installations

Each Exploration exhibit MAY have an installation, which the shared exhibit panel shows under its dossier. An installation SHALL:

- use real buttons operable by keyboard
- announce its result as text
- avoid motion when the visitor prefers reduced motion
- label illustrative or synthetic visuals as illustrations
- show no weight, score, recommendation or elimination control

#### Scenario: Ocean-depth gauge

- **WHEN** a keyboard visitor presses the descend button on E4's installation until it stops
- **THEN** the gauge reports the depth of the 2012 Deepsea Challenger dive, as given in its source, in a live text region

#### Scenario: Illustrative radar overlay

- **WHEN** a visitor switches E3's installation from the optical to the radar view
- **THEN** the view states that radar can see through cloud and darkness and labels the picture as an illustration, not satellite data
