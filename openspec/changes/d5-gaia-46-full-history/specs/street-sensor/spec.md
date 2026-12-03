## ADDED Requirements

### Requirement: Full history as text

Below the latest-readings table, the page SHALL offer an expandable full history that lists every reading the charts show, newest first, with the simulated time, temperature, humidity, PM2.5 and status.

#### Scenario: Earlier alert found in the full history

- **WHEN** a visitor triggers an exceedance, resets it and 11 more readings arrive
- **THEN** the latest-readings table no longer shows the alert reading
- **AND** after the visitor expands the full history, it lists that reading as "Above threshold"

#### Scenario: Collapsed until asked

- **WHEN** a visitor opens the sensor page
- **THEN** the full history is collapsed
- **AND** a keyboard user can expand it from its summary

### Requirement: Chart ends labelled by reading

The time axis SHALL label the position of the latest reading "Latest reading" and the position of the oldest reading shown "Oldest reading". It SHALL NOT label any position with an elapsed real time.

#### Scenario: Full history on the charts

- **WHEN** the charts show 60 readings
- **THEN** the left end of the time axis reads "Oldest reading" and the right end reads "Latest reading", under the simulated times of day

#### Scenario: History still filling

- **WHEN** fewer than 60 readings have arrived
- **THEN** "Latest reading" stays at the right end
- **AND** "Oldest reading" appears under the oldest point once the line is wide enough for both labels
