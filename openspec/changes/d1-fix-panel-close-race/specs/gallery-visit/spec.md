## ADDED Requirements

### Requirement: Panels close within the visitor's action

A gallery panel SHALL finish closing, and SHALL return focus to the control that opened it, during the key press or click that closes it. The visitor's next action then always reaches the control they chose.

#### Scenario: Moving on right after Escape

- **WHEN** a visitor closes an exhibit with Escape and immediately opens the next station with the keyboard
- **THEN** the next station's exhibit opens and keeps focus
- **AND** the earlier exhibit's close neither moves focus nor closes the new exhibit

#### Scenario: Closing with the Close button

- **WHEN** a visitor activates an exhibit's Close button
- **THEN** the exhibit closes and focus returns to the station that opened it
