## Purpose

Let visitors explore a single spatial Planet exhibition through a visible character and the museum's existing exhibits.

## ADDED Requirements

### Requirement: Planet walkthrough entry

The Planet gallery SHALL link to a directly loadable walkthrough of its three stations.

#### Scenario: Enter from the Planet gallery

- **WHEN** a visitor follows the walkthrough link from the Planet gallery
- **THEN** the walkthrough opens at `/museum/planet/walkthrough/` with controls for past, present, and future

### Requirement: Spatial exhibit selection

The walkthrough SHALL let visitors move a visible character between stations and inspect each exhibit.

#### Scenario: Walk to a station

- **WHEN** a visitor selects a station in the 3D view
- **THEN** the visitor moves to that station and a holographic prompt appears on arrival
- **AND** dragging the view adjusts the camera

#### Scenario: Transition from the entrance to first person

- **GIVEN** a visitor is behind the avatar at the entrance
- **WHEN** they select their first station
- **THEN** the camera animates to eye level as they approach the exhibit
- **AND** subsequent station selections retain the first-person view

#### Scenario: Select a station with reduced motion

- **WHEN** a visitor with reduced motion enabled selects a station
- **THEN** the camera moves to eye level and the prompt appears immediately

### Requirement: Reduced-motion notice

The walkthrough SHALL explain why travel is instant when the visitor's system requests reduced motion, without overriding that preference.

#### Scenario: Visitor's system requests reduced motion

- **WHEN** the 3D scene is ready and `prefers-reduced-motion: reduce` matches
- **THEN** the walkthrough shows a notice saying the visitor moves instantly because reduced motion is on, and that turning it off in the system settings shows the walk
- **AND** the avatar still moves without animated travel

### Requirement: Immersive stage

The walkthrough SHALL present the 3D room as the main content of the page.

#### Scenario: Desktop layout

- **WHEN** the walkthrough loads in a viewport at least 48rem wide
- **THEN** the 3D stage spans the full page width and fills the viewport height below the site header
- **AND** the gallery title, progress and station controls are laid over the stage without blocking the plinths

#### Scenario: Narrow layout

- **WHEN** the walkthrough loads in a viewport narrower than 48rem
- **THEN** the title and progress sit above the stage and the station controls sit below it, so the scene stays unobstructed

### Requirement: Rendering budget

The walkthrough SHALL keep its visual upgrades within a fixed rendering budget.

#### Scenario: Idle scene

- **WHEN** the avatar is not travelling and the visitor is not dragging the view
- **THEN** the scene renders no new frames
- **AND** the device pixel ratio is capped at 1.75 and the shadow map is redrawn only while the avatar moves

### Requirement: Accessible selection and shared progress

The walkthrough SHALL offer keyboard and touch station controls and share exhibit progress with the Planet gallery.

#### Scenario: Visit an exhibit without WebGL

- **WHEN** WebGL is unavailable and a visitor selects a station with a native control
- **THEN** the visitor can open and close the regular exhibit dialog with keyboard or touch
- **AND** closing the dialog restores focus to its opener

#### Scenario: Record a visit

- **WHEN** a visitor opens an exhibit after selecting a station
- **THEN** the visit is recorded for the Planet gallery and AURA receives the exhibit-open event
