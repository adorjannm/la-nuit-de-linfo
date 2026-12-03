## ADDED Requirements

### Requirement: Spatial gallery navigation

The Planet gallery SHALL provide fixed camera positions for the entrance, stations and decision chamber.

#### Scenario: Clicking a display

- **WHEN** a visitor clicks or taps a display without dragging
- **THEN** the camera moves to that display and the visitor can open its dialog
- **AND** moving the camera does not record a station visit

#### Scenario: Dragging and switching view

- **WHEN** a visitor drags the room and then switches to the accessible view
- **THEN** the drag changes camera orientation without activating a display
- **AND** the accessible view shows the same station and strategy progress

#### Scenario: Opening a room without graphics

- **WHEN** WebGL2 is unavailable
- **THEN** the three station buttons and decision chamber remain usable
