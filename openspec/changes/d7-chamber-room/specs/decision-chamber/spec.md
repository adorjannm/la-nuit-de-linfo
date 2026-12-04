# Spec Delta

## ADDED Requirements

### Requirement: The chamber is a walkable room

The Decision Chamber SHALL be a walkable room after the Exploration room. Walking through Exploration's next doorway SHALL continue into it without a page reload, and its next doorway SHALL lead to the Hall of Tomorrow. Entering the chamber room SHALL NOT count as visiting a gallery.

#### Scenario: Walking from the last gallery
- **WHEN** a visitor walks through Exploration's next doorway
- **THEN** they are in the Decision Chamber room, whose next doorway leads to the Hall of Tomorrow

#### Scenario: Opening the chamber room first
- **WHEN** a visitor who has entered no gallery opens the chamber room and its book
- **THEN** the form lists all six galleries still to visit and shows no erase controls

### Requirement: The book opens the decision

An open book SHALL stand in the middle of the chamber room. On entering the room, the visitor SHALL walk to the book by themselves, without any click, and on arriving the Decision Chamber form SHALL open in a modal dialog. The book SHALL be reachable with a keyboard, a screen reader and without WebGL through the room's exhibit list.

#### Scenario: Walking to the book
- **WHEN** a visitor who has entered all six rooms walks into the chamber room and does nothing else
- **THEN** a dialog shows the Decision Chamber form with four items per gallery

#### Scenario: Without WebGL
- **WHEN** a visitor without WebGL opens the chamber room
- **THEN** the Decision Chamber dialog opens

### Requirement: The book can be closed and reopened

Escape or the close control SHALL close the dialog and return focus. While the visitor stays at the book, a control SHALL reopen the dialog with their choices kept.

#### Scenario: Closing and reopening the book
- **WHEN** a visitor chooses an erasure, presses Escape, then activates "Open the book"
- **THEN** the dialog closes, then reopens with the same erasure still chosen
