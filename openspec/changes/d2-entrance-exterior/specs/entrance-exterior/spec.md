## ADDED Requirements

### Requirement: The entrance shows the museum from outside

The entrance SHALL show a 3D night exterior of the museum: a temple front with one column per gallery, an open lit doorway, and a colossal figure of Zeus holding a thunderbolt. The scene SHALL be decorative, hidden from assistive technology, and described by one text alternative. The `MUSEUM 2046` heading SHALL remain real HTML text.

#### Scenario: Opening the entrance with WebGL

- **WHEN** a visitor opens the entrance in a browser with WebGL
- **THEN** the 3D exterior fills the hero, the heading `MUSEUM 2046` is shown on one line within the viewport
- **AND** assistive technology reads a single description of the scene

#### Scenario: Opening the entrance without WebGL

- **WHEN** a visitor opens the entrance in a browser without WebGL
- **THEN** the drawn facade is shown instead and the visit can still be started or resumed

### Requirement: Entrance motion respects the visitor

The floodlights SHALL come up once on arrival, and lightning MAY flicker behind the colossus afterwards. Under reduced motion the scene SHALL appear fully lit with no lightning. No frames SHALL be rendered for lightning while the page or the hero is hidden.

#### Scenario: Reduced motion

- **WHEN** a visitor whose system requests reduced motion opens the entrance
- **THEN** the scene is shown fully lit immediately and never flashes

### Requirement: Looking around the building

Visitors SHALL be able to drag horizontally to turn the view within limits. Vertical touch gestures over the hero SHALL still scroll the page.

#### Scenario: Scrolling on a phone

- **WHEN** a visitor swipes vertically over the 3D hero on a touch screen
- **THEN** the page scrolls
