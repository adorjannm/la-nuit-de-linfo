# museum-presentation Specification

## Purpose

Defines how each space of MUSEUM 2046 presents itself to a visitor, so that every page is recognisable as part of one building and stays readable on any surface.

## Requirements

### Requirement: Each space has its own surface

Every page SHALL present the surface of its space: night stone for the entrance, atrium, Council and sealed Hall; the gallery's own wall colour in each gallery; the bright Hall surface once the Hall is open; paper for reading pages, dialogs and the letter. A page's surface SHALL span the full viewport width.

#### Scenario: Visiting a gallery
- **WHEN** a visitor opens any of the six gallery routes
- **THEN** the page shows that gallery's wall colour from edge to edge, different from the other five galleries

#### Scenario: Reading inside a dark space
- **WHEN** a visitor opens an exhibit or decision dialog in a gallery
- **THEN** the dialog is shown on paper above the dark room

#### Scenario: Opening the Hall
- **WHEN** all six galleries are complete and the visitor opens the Hall of Tomorrow
- **THEN** the Hall is shown on its bright surface, while the sealed Hall is shown on night stone

### Requirement: Text stays readable on every surface

Body text and controls SHALL meet a WCAG 2.x contrast ratio of at least 4.5:1 against the surface they sit on, on every surface. Content written for paper and placed inside a dark space SHALL be shown on paper.

#### Scenario: Content made for paper inside a gallery
- **WHEN** the Planet gallery shows the archive intake record
- **THEN** the record is shown as a paper card and its text keeps its paper contrast

### Requirement: One shared header and footer

Every page SHALL show the site footer exactly once. Every page except the entrance SHALL show the site header exactly once, with links to the atrium, the Council and the Hall of Tomorrow.

#### Scenario: A page that used to render its own header
- **WHEN** a visitor opens the challenges hub
- **THEN** exactly one header and one footer are present

#### Scenario: The entrance
- **WHEN** a visitor opens the entrance
- **THEN** no site header is shown and the footer is shown once

### Requirement: Wayfinding shows progress

The atrium floor plan SHALL distinguish completed galleries from the others, and SHALL show the Hall of Tomorrow as sealed until all six galleries are complete. The sealed Hall SHALL show one lit seal segment per completed gallery and expose the same count as a progress value to assistive technology.

#### Scenario: Two galleries complete
- **WHEN** a visitor with two completed galleries opens the sealed Hall
- **THEN** two of six seal segments are lit and the progress value reads 2 of 6

### Requirement: Scenarios are labelled as scenarios

The 2046 station of every gallery SHALL state that it shows a possible scenario, not a prediction.

#### Scenario: Reading a 2046 station
- **WHEN** a visitor looks at a gallery's future station
- **THEN** the station's label says it is a possible scenario, not a prediction

### Requirement: Unpublished galleries read as being installed

A gallery whose exhibits are not yet published SHALL show its name and topic in its wall colour, say that it is being installed, and link back to the atrium. Scaffold notes naming an owner SHALL NOT appear in the production build.

#### Scenario: Visiting an unpublished gallery
- **WHEN** a visitor opens a gallery route that has no published exhibits
- **THEN** the page says the gallery is being installed and offers a link back to the atrium
- **AND** the exported HTML contains no owner note

### Requirement: No horizontal scrolling

No page SHALL scroll horizontally at viewport widths of 390 px and 1440 px.

#### Scenario: Phone width
- **WHEN** any route is opened at 390 px wide
- **THEN** the document is no wider than the viewport
