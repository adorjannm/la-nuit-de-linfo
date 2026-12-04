# Spec Delta

## Purpose

The Society gallery ("The Human Forum") presents four decision-relevant developments in how humanity connects, works, travels and learns, with balanced, sourced information and a supporting data installation.

## ADDED Requirements

### Requirement: Four Society exhibits

The Society gallery SHALL contain exactly four decision-relevant exhibits with IDs `S1`, `S2`, `S3` and `S4`: Social Media, The Gig Economy, Affordable Aviation and Digital Education. Three SHALL be past exhibits whose period lies within 2006–2025, and exactly one, S4, SHALL be the present (2026) exhibit.

#### Scenario: Exhibit list

- **WHEN** the Society content is loaded
- **THEN** it lists S1, S2, S3 and S4 in that order, all in the `society` gallery, with three `past` exhibits and S4 as `present`

### Requirement: Balanced exhibit content

Every Society exhibit SHALL give a summary, its historical development, its present-day relevance, at least one benefit and at least one cost (each tagged with an affected gallery and an impact kind), a neutral compromise and at least one registered source. Exhibit text SHALL NOT contain future (2046) outcomes, numeric impact weights, scores, recommendations or elimination controls.

#### Scenario: Effects follow the brief

- **WHEN** the visitor reads the exhibits
- **THEN** S1 names a culture benefit and a health cost, S2 a technology benefit and a society cost, S3 a society benefit and a planet cost, and S4 a society benefit and a culture cost

#### Scenario: No speculation

- **WHEN** any exhibit text is checked
- **THEN** it contains no reference to 2046, weights, scores or recommendations

### Requirement: Verified sources

Every figure shown in the Society gallery SHALL come from a source registered in `src/content/sources/society.ts`, with an https URL and an access date, and every registered Society source SHALL be used by an exhibit or an indicator.

#### Scenario: Source lookup

- **WHEN** an exhibit or indicator cites a source ID
- **THEN** that ID resolves in the shared sources index

### Requirement: Humanity in 100 People

The gallery SHALL include a central installation of 100 human figures in a 10 × 10 grid that lights up, for a chosen indicator and year, as many figures as the published percentage rounded to a whole number.

#### Scenario: Choose an indicator

- **WHEN** the visitor selects Connectivity and the latest year
- **THEN** 74 of the 100 figures light up and the text reads "In 2025, about 74 of every 100 people used the internet (73.6%)."

### Requirement: Indicator data

The installation SHALL offer four indicators (connectivity, employment, education, mobility), each with a historical and a latest observation that shows its year, definition and source. No observation SHALL be later than 2026 or estimated by the museum.

#### Scenario: Observed values only

- **WHEN** the indicator data is checked
- **THEN** every indicator has a historical year before its latest year, the latest year is at most 2026, and its source resolves

### Requirement: Accessible installation

The installation's indicator and year controls SHALL be radio buttons, its result SHALL be announced as text, it SHALL not animate, and it SHALL NOT be an elimination choice or count toward gallery completion.

#### Scenario: Keyboard and screen reader

- **WHEN** a visitor uses only the keyboard
- **THEN** they can choose the indicator and year, and hear the result as text

### Requirement: Society room composition

The Society room SHALL present the four exhibits as clickable zones around the central installation, using exhibit IDs `S1`–`S4` as room exhibit IDs and `society-humanity-100` for the installation. Each room exhibit SHALL carry a text description, so every piece is reachable without WebGL.

#### Scenario: Walk to an exhibit

- **WHEN** a visitor activates "Walk to Social Media" in the room's exhibit list
- **THEN** the visitor reaches S1's zone and its summary appears
