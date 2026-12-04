## ADDED Requirements

### Requirement: The entrance shows the museum from outside

The entrance SHALL show a 3D night exterior of the museum: a temple front with one column per gallery, an open lit doorway, and a colossal figure of Zeus holding a thunderbolt. The scene SHALL be decorative, hidden from assistive technology, and described by one text alternative. The `MUSEUM 2046` heading SHALL remain real HTML text.

#### Scenario: Opening the entrance with WebGL

- **WHEN** a visitor opens the entrance in a browser with WebGL
- **THEN** the 3D exterior fills the hero, the heading `MUSEUM 2046` is shown on one line within the viewport
- **AND** assistive technology reads a single description of the scene

#### Scenario: Opening the entrance without WebGL

- **WHEN** a visitor opens the entrance in a browser without WebGL
- **THEN** the drawn facade is shown instead and the **Enter the museum** link still opens the first room

### Requirement: The doorway is the way in

The entrance SHALL show the visitor waiting on the plaza in front of the open door. Its one way in SHALL be the doorway in the scene, with an equivalent real link named **Enter the museum** to the first room. While the scene animates, either SHALL walk the visitor through the door before the first room opens; otherwise the link SHALL open it at once. The first room SHALL link back to the entrance.

#### Scenario: Entering with the scene animating

- **WHEN** a visitor with WebGL and no reduced-motion preference selects the doorway or **Enter the museum**
- **THEN** the visitor walks in, a status line says they are walking into the museum, and the first room opens when they reach the door

#### Scenario: Entering by keyboard under reduced motion

- **WHEN** a visitor who requests reduced motion focuses **Enter the museum** and presses Enter
- **THEN** the first room opens without the walk

#### Scenario: Walking the whole chain

- **WHEN** a visitor enters and follows each room's next door
- **THEN** they pass the six rooms in order and arrive at the Hall of Tomorrow, sealed until six galleries are complete

### Requirement: No second way around the museum

The museum SHALL NOT offer an atrium, a floor plan or 2D gallery pages; their former URLs SHALL answer not found. The visit SHALL run entrance, rooms, Hall of Tomorrow through doorways.

#### Scenario: An old atrium link

- **WHEN** a visitor opens `/museum/` or `/museum/planet/`
- **THEN** the page is not found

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
