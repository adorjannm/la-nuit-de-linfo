# street-sensor Specification

## Purpose

GAIA-46 is a fictional street sensor from 2046, reached from The Planet gallery, for the Ctrl+Alt+Lab challenge. Its page shows clearly simulated readings on a compressed day, raises an alert at an illustrative temperature threshold and lets a visitor trigger and reset an exceedance.

## Requirements

### Requirement: Readings on a simulated clock

While the sensor page is visible, it SHALL add a simulated reading of temperature, relative humidity and PM2.5 every 1.5 seconds. Each reading SHALL stand for 15 simulated minutes on a clock that starts at 06:00. The page SHALL state this time scale and show the simulated time of the latest reading.

#### Scenario: Time scale and clock shown

- **WHEN** a visitor opens the sensor page
- **THEN** the page states that a reading stands for 15 simulated minutes and that a simulated day lasts 2 min 24 s
- **AND** it shows the simulated time of the latest reading as HH:MM

#### Scenario: Clock advances one step per reading

- **WHEN** a new reading arrives
- **THEN** its simulated time is 15 minutes after the previous reading's, wrapping from 23:45 to 00:00

#### Scenario: Same day on every visit

- **WHEN** a visitor reloads the sensor page
- **THEN** the readings start again at 06:00 and follow the same sequence of values

### Requirement: Temperature follows a daily cycle

In normal mode, the temperature SHALL follow a daily cycle, warmest around 15:00 and coolest around 03:00. It SHALL stay between 17 °C and 31 °C, so only the exceedance test reaches the illustrative 35 °C threshold.

#### Scenario: Warm afternoon, cool night

- **WHEN** the readings run for whole simulated days in normal mode
- **THEN** readings between 14:00 and 16:00 average more than 8 °C warmer than readings between 02:00 and 04:00

#### Scenario: Normal mode never alerts

- **WHEN** the readings run for many simulated days in normal mode
- **THEN** every temperature stays between 17 °C and 31 °C
- **AND** no reading reaches the 35 °C threshold

### Requirement: Humidity moves against temperature

Relative humidity SHALL be pulled the opposite way from the simulated temperature: it falls as the air warms and rises as it cools.

#### Scenario: Dry afternoon, humid night

- **WHEN** the readings run for whole simulated days in normal mode
- **THEN** temperature and humidity are strongly negatively correlated (correlation below −0.9)
- **AND** readings between 14:00 and 16:00 average more than 20 points drier than readings between 02:00 and 04:00

### Requirement: Fine particles peak at rush hours

PM2.5 SHALL sit on a low background, with a morning peak around 08:00 and an evening peak around 18:30.

#### Scenario: Rush-hour peaks

- **WHEN** the readings run for whole simulated days in normal mode
- **THEN** readings between 07:30 and 08:30 average more than 12 µg/m³ above the night level (02:00 to 04:00), and readings between 18:00 and 19:00 more than 8 µg/m³ above it
- **AND** each simulated day's highest PM2.5 reading falls between 06:30 and 09:30 or between 17:00 and 20:00

### Requirement: Readings change gradually

Each reading SHALL stay within plausible bounds and change gradually from the previous one, never jumping at random.

#### Scenario: No random jumps

- **WHEN** one normal reading follows another
- **THEN** the temperature changes by at most 1.5 °C, the humidity by at most 8 points and PM2.5 by at most 6 µg/m³

#### Scenario: Plausible bounds

- **WHEN** the readings run in normal mode
- **THEN** humidity stays between 25 % and 95 % and PM2.5 between 2 and 60 µg/m³, rounded to one decimal

### Requirement: Exceedance test

The page SHALL offer a button labelled « Simuler un dépassement », marked as French and described by an English hint. Activating it SHALL add the next reading at once, at or above the 35 °C threshold, even while readings are paused. A "Reset to normal" button SHALL bring the next reading back below the threshold at once.

#### Scenario: Immediate exceedance while paused

- **WHEN** a visitor pauses the readings and activates « Simuler un dépassement »
- **THEN** a reading 15 simulated minutes after the previous one appears at once, at or above 35 °C

#### Scenario: English hint

- **WHEN** assistive technology reads the button
- **THEN** the label is marked as French and the description reads "Simulate an exceedance: the next reading goes above 35 °C at once."

#### Scenario: Keyboard focus kept

- **WHEN** a keyboard user activates « Simuler un dépassement »
- **THEN** focus stays on the button, which is marked unavailable until the reset

#### Scenario: Reset at any time of day

- **WHEN** the visitor activates "Reset to normal" at any simulated time of day
- **THEN** the next reading is below 35 °C and the status returns to normal

### Requirement: Threshold alert

While the latest reading is at or above 35 °C, the page SHALL show an alert with a warning symbol and text, the simulated time the alert started and a clearly simulated automatic response. The threshold SHALL be described as illustrative.

#### Scenario: Alert shown

- **WHEN** the latest reading is at or above 35 °C
- **THEN** the page shows "Alert since HH:MM" with the temperature and the illustrative threshold, next to a warning symbol
- **AND** it describes the simulated automatic response
- **AND** the table marks that reading "Above threshold"

#### Scenario: Threshold included

- **WHEN** a reading is exactly 35.0 °C
- **THEN** it counts as above the threshold

### Requirement: Status announced only when it changes

The page SHALL announce the alert status to assistive technology only when a reading crosses the threshold, never on every reading.

#### Scenario: Crossing announced

- **WHEN** a reading crosses to at or above the threshold
- **THEN** the status announces "Alert: temperature threshold exceeded."
- **AND** when a later reading falls below it, the status announces "Status normal."

#### Scenario: No repeat

- **WHEN** consecutive readings stay on the same side of the threshold
- **THEN** the announced status text does not change

### Requirement: Pause and resume

The page SHALL let a visitor pause and resume the readings, and SHALL add no reading on its own while paused or while the page is hidden.

#### Scenario: Paused and resumed

- **WHEN** a visitor activates "Pause readings"
- **THEN** no reading arrives on its own and the button reads "Resume readings"
- **AND** after "Resume readings", the simulated clock moves on again

#### Scenario: Hidden page

- **WHEN** the page is hidden, for example behind another tab
- **THEN** no reading is added until the page is visible again

### Requirement: Readings available as text

The charts SHALL be hidden from assistive technology. As their text alternative, the page SHALL list the latest 10 readings, newest first, in a table with the simulated time, temperature, humidity, PM2.5 and status.

#### Scenario: Newest reading in the table

- **WHEN** a reading arrives
- **THEN** the table's first row shows its simulated time, its three values and its status

#### Scenario: Charts cover the history

- **WHEN** more than 60 readings have arrived
- **THEN** the temperature, humidity and PM2.5 charts show the latest 60 readings, 15 simulated minutes apart, on one simulated time axis, with the threshold line on the temperature chart only

### Requirement: Device identity

The sensor page SHALL describe the device: its name, what it measures, where it would be installed and why it matters to The Planet gallery. It SHALL quote no real-world statistics.

#### Scenario: Identity shown

- **WHEN** a visitor opens the sensor page
- **THEN** a section titled "The device" gives the name GAIA-46, the three measured quantities, its place on a lamp post in a busy 2046 city square beside a bus stop and a main road, and its link to The Planet gallery's question

### Requirement: Simulated and fictional labels

Every view of the sensor SHALL label its data as simulated and the device as fictional.

#### Scenario: Labels on every view

- **WHEN** a visitor sees the Planet card, the sensor panel or the identity section
- **THEN** the card and the panel read "Simulated data · fictional device" and the identity section reads "Fictional · from the 2046 collection"

### Requirement: Way in from The Planet

The Planet gallery SHALL show a "Street sensor GAIA-46" card that links to the sensor page, and the sensor page SHALL link back to that card. No other gallery SHALL show the card.

#### Scenario: There and back

- **WHEN** a visitor follows "Watch the live sensor" from the Planet card
- **THEN** the sensor page opens with the heading "GAIA-46, the street that measures itself"
- **AND** following "Back to the sensor in The Planet" returns to `/museum/planet/#street-sensor` with keyboard focus on the card

#### Scenario: Planet only

- **WHEN** a visitor opens any other gallery
- **THEN** no sensor card is shown

### Requirement: Shared route

The sensor page SHALL be a static page at `/challenges/gaia-46/`, which other features link through the shared route `ROUTES.gaia46`.

#### Scenario: Direct URL

- **WHEN** a visitor requests `/challenges/gaia-46/` directly on the static export
- **THEN** the page loads without errors

#### Scenario: Challenges hub

- **WHEN** a visitor opens `/challenges/`
- **THEN** the Ctrl+Alt+Lab entry is marked "Ready to review" and links to the sensor page ("Open the GAIA-46 sensor") and to the jury notes
