# Spec Delta

## Purpose

Defines the Planet room, The Earth Observatory: its four decision-relevant exhibits, how the visitor meets them in 3D and without WebGL, and the GAIA-46 monitoring lab that supports them.

## ADDED Requirements

### Requirement: Four Planet exhibits

The Planet gallery SHALL contain exactly four exhibits, in this order: `P1` Coal power, `P2` Fast fashion, `P3` Solar and wind power and `P4` Electric mobility. Each SHALL give a period within 2006–2025, a plaque summary, its historical achievement, its relevance in 2026, at least one positive effect, at least one negative effect on a gallery other than Planet, a neutral compromise and at least one source from the source registry.

#### Scenario: Reading the catalog

- **WHEN** the Planet exhibit content is read
- **THEN** it lists `P1`, `P2`, `P3`, `P4` in order, every field above is filled, and every source ID resolves to a registered source

### Requirement: Exhibits stay neutral and factual

Exhibit text SHALL state effects in words only, SHALL NOT recommend keeping or deprioritising a path, and SHALL NOT show weights, scores, outcome bands, 2046 scenarios or elimination controls. Conditional consequences SHALL be worded as conditional.

#### Scenario: No score or recommendation

- **WHEN** any Planet exhibit text is checked
- **THEN** it contains no digit-based score, no "recommend", "should eliminate" or "2046" wording

### Requirement: Exhibits reachable in the room and without WebGL

The Planet room SHALL declare the four exhibits as room exhibits with the same IDs, titles and summaries. Each SHALL have a physical model in the room that walks the visitor to it when clicked, and SHALL be listed as a "Walk to" control that works with a keyboard and without WebGL.

#### Scenario: Keyboard visitor without WebGL

- **GIVEN** a browser without WebGL
- **WHEN** a visitor opens `/rooms/planet/` and activates "Walk to Coal power"
- **THEN** the HUD shows the Coal power title and its plaque summary

### Requirement: The central Earth reacts to the visited station

The room SHALL show a rotating Earth at its centre. When the visitor stands at an exhibit station, the Earth's overlay and light SHALL change to that station's theme. Under reduced motion the Earth SHALL NOT rotate and the change SHALL be immediate.

#### Scenario: Arriving at a station

- **WHEN** a visitor arrives at the Solar and wind power station
- **THEN** the Earth shows that station's overlay, and returns to its neutral look when the visitor walks away

### Requirement: GAIA-46 supports, and is not a fifth exhibit

GAIA-46 SHALL appear in the room as a sensor mast and lab console and SHALL NOT be a room exhibit or carry an exhibit ID. The P1 installation SHALL show live simulated temperature, humidity and PM2.5 readings labelled as simulated data from a fictional device, an illustrative temperature threshold with an alert announced as text, a control that forces a threshold breach, a reset control and a link to the full GAIA-46 monitor. The readings SHALL update only while the page is visible.

#### Scenario: Forcing a threshold breach

- **WHEN** a visitor activates "Simulate a heatwave" in the P1 installation
- **THEN** the next readings rise above the illustrative threshold and an alert is announced as text

#### Scenario: Reset

- **WHEN** the visitor activates "Reset"
- **THEN** the readings return to the normal simulated day and the alert clears
