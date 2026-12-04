# Spec Delta

## Purpose

Defines what the Health gallery shows: four decision-relevant exhibits about improving human health, a supporting Research Pipeline installation, and interactive installations, all balanced, sourced and free of simulation results.

## ADDED Requirements

### Requirement: Four Health exhibits with shared IDs

The Health room SHALL present exactly four decision-relevant exhibits with the shared IDs `H1` Routine Livestock Antibiotics, `H2` Animal-Based Medical Research, `H3` Health Wearables and `H4` Genetic and Cellular Therapies. Three SHALL be past exhibits and `H4` SHALL be the present (2026) exhibit.

#### Scenario: Walk-to list

- **WHEN** a visitor opens `/rooms/health/`
- **THEN** the exhibit list offers H1–H4 by title, followed by the Research Pipeline and the closing reflection

### Requirement: Every exhibit teaches past, present, effects, compromise and sources

Each Health exhibit SHALL state its historical achievement, its 2026 capabilities and implications, at least one positive and one negative effect with the gallery each affects, a neutral compromise, and at least one source that exists in the shared source registry.

#### Scenario: Content check

- **WHEN** the Health content is validated
- **THEN** every exhibit is published with all fields filled and every source ID resolves

### Requirement: Balanced medical language

Exhibit text SHALL NOT recommend keeping or deprioritizing a path, SHALL NOT state scores, weights, outcome bands or 2046 consequences, SHALL distinguish necessary veterinary treatment from routine use (H1), and SHALL distinguish consumer wellness features from authorised medical devices (H3).

#### Scenario: Reading H1

- **WHEN** a visitor reads H1
- **THEN** it says that prescribed treatment of sick animals is necessary care and is not part of the path

### Requirement: Research Pipeline installation

The room SHALL show a Research Pipeline of five stages, Discovery, Preclinical research, Clinical trials, Regulatory evaluation and Patient access, with each of H1–H4 linked to at least one stage. The pipeline SHALL NOT be an exhibit ID and SHALL NOT count toward gallery completion.

#### Scenario: Pipeline without WebGL

- **WHEN** a visitor without WebGL walks to the Research Pipeline from the exhibit list
- **THEN** its text names all five stages in order

### Requirement: Accessible interactive installations

Each of H1–H4 SHALL have an interactive installation made of real buttons, operable by keyboard, with a text result announced to screen readers. Simulated data SHALL be labelled as simulated. No installation SHALL show a weight, score, recommendation or elimination control.

#### Scenario: Simulated wearable dashboard

- **WHEN** a visitor chooses "Rhythm alerts" in the H3 dashboard
- **THEN** the panel labels it a medical-device feature, states its limits in words and marks the data as simulated

### Requirement: Original, licence-free room art

The Health room's models SHALL be built from original procedural geometry, so the room needs no downloaded assets. Motion SHALL stop under reduced motion.

#### Scenario: Reduced motion

- **WHEN** a visitor who prefers reduced motion opens the room
- **THEN** the helix, the pipeline pulse and the watch pulse stand still
