# Spec Delta

## Purpose

Lets the visitor change the timeline after the galleries: in the Decision Chamber they erase exactly one item per gallery, and those six erasures are the only input that shapes their 2046.

## ADDED Requirements

### Requirement: Every gallery offers four erasable items

For each of the six galleries, the Decision Chamber SHALL list that gallery's 4 items in timeline order: three past items (2006–2025) followed by one present item (2026). The items SHALL be the four exhibits the gallery's room shows, with the same title, benefits, costs and sources. Each item SHALL show its year, title, benefit and cost in text.

#### Scenario: Reading a gallery's items
- **WHEN** a visitor opens the Decision Chamber after visiting all six galleries
- **THEN** each gallery shows four items, the 2026 item last, each with year, title, benefit and cost

#### Scenario: Same items as the room
- **WHEN** a visitor compares the Technology items in the chamber with the Technology room
- **THEN** both show AI data centres, smartphones, facial recognition and autonomous machines, with the same benefits and costs

### Requirement: Exactly one erasure per gallery

The visitor SHALL select exactly one item to erase in each gallery. Selecting another item in the same gallery SHALL replace the previous selection. An item SHALL only be selectable within its own gallery.

#### Scenario: Changing the erased item
- **WHEN** a visitor has marked one Technology item and then marks another Technology item
- **THEN** only the second item is marked for erasure in Technology

#### Scenario: Unknown item in stored data
- **WHEN** stored data names an item that does not belong to that gallery
- **THEN** that gallery is treated as having no erasure

### Requirement: Confirmation needs all six erasures

The visitor SHALL be able to confirm only when all six galleries have a valid erasure. Changing or clearing any erasure after confirming SHALL withdraw the confirmation until the visitor confirms again.

#### Scenario: Five of six chosen
- **WHEN** a visitor has chosen erasures in five galleries
- **THEN** the confirm control is unavailable and the chamber says which gallery still needs a choice

#### Scenario: Changing a confirmed choice
- **WHEN** a visitor who has confirmed changes the erased item in one gallery
- **THEN** the erasures are no longer confirmed and the Hall of Tomorrow is sealed until they confirm again

### Requirement: The chamber opens after the galleries

The Decision Chamber SHALL accept erasures only after the visitor has entered the rooms of all six galleries. Before that it SHALL list the galleries still to visit, with links to their rooms. Visiting a gallery SHALL NOT require any choice inside the gallery.

#### Scenario: Galleries still to visit
- **WHEN** a visitor who has entered four rooms opens the Decision Chamber
- **THEN** the chamber shows no erase controls and links the two remaining rooms

#### Scenario: Walking the six rooms
- **WHEN** a visitor walks from the entrance through the six rooms
- **THEN** the last doorway leads into the Decision Chamber, open, with four items per gallery

### Requirement: Choices persist locally

Erasures and their confirmation SHALL be stored only in the visitor's browser, together with the other visit inputs, and SHALL survive a page reload. Resetting the visit SHALL clear them. Stored data from before this change SHALL load as a visit with no erasures.

#### Scenario: Reloading mid-decision
- **WHEN** a visitor has chosen three erasures and reloads the page
- **THEN** the same three items are still marked

#### Scenario: Visit stored before the redesign
- **WHEN** the browser holds a visit saved without erasures
- **THEN** the visit loads with its gallery progress kept and no erasures

### Requirement: No credits or strategies in the visitor flow

The Decision Chamber, Hall of Tomorrow, letter, rooms and home and about pages SHALL NOT show credits, budgets, investment tiers or strategy choices.

#### Scenario: Opening the Decision Chamber
- **WHEN** a visitor opens the Decision Chamber
- **THEN** no credit amount, budget or strategy control is shown
