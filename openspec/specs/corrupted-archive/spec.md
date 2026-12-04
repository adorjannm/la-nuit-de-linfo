# corrupted-archive Specification

## Purpose

Hides four fictional archive anomalies in the museum's existing interface. Visitors can find them, log them and explain them in their field notes, and the visit stays the same whether or not they do.

## Requirements

### Requirement: Misfiled plaque number

Every exhibit plaque SHALL carry, in its fine print, an archive number `<year>.<gallery code>.<station number>`. Every number SHALL use the year 2046, except the Planet's present-station plaque, which SHALL read `1846.PL.02`.

#### Scenario: Comparing Planet plaques

- **WHEN** a visitor opens the Planet's past station and then its present station
- **THEN** the past plaque reads `Archive no. 2046.PL.01` as plain text
- **AND** the present plaque reads `Archive no. 1846.PL.02`, and that number can be selected

### Requirement: Backwards archive clock

The atrium's visit panel SHALL show an archive clock. It SHALL start at the visitor's local time and count backwards until its anomaly is logged, then rest at 20:46:00. The static HTML SHALL show the placeholder `--:--:--`.

#### Scenario: Watching the clock

- **WHEN** three seconds pass while the atrium is open
- **THEN** the archive clock shows a time three seconds earlier than before

#### Scenario: Stopping the clock

- **WHEN** a visitor selects the archive clock
- **THEN** the clock stops at 20:46:00
- **AND** it still shows 20:46:00 after a reload

### Requirement: Ledger certified in 2047

The Council's budget board SHALL show the stamp "Ledger certified · 3 December 2047" under the credits meter. Selecting the stamp SHALL NOT change any allocation.

#### Scenario: Logging the ledger

- **WHEN** a visitor who has spent 45 credits selects the ledger stamp
- **THEN** the find is logged
- **AND** the credits meter still reads 45

### Requirement: Remembered visit in the locked Hall

While the Hall of Tomorrow is locked, the atrium floor plan SHALL show "You were here" inside the Hall's room. The label SHALL disappear once the Hall opens.

#### Scenario: Hall locked

- **WHEN** a visitor who has completed fewer than six galleries views the floor plan
- **THEN** the locked Hall's room shows "You were here"

#### Scenario: Hall open

- **WHEN** a visitor who has completed all six galleries views the floor plan
- **THEN** the floor plan links to the Hall of Tomorrow
- **AND** no "You were here" label is shown

### Requirement: Spots look like their surroundings

Each anomaly SHALL be a keyboard-focusable control styled like the text around it, with the same colour, type, cursor and line height on light and dark surfaces.

#### Scenario: Nothing gives a spot away

- **WHEN** a visitor compares the misfiled plaque number with an ordinary one
- **THEN** both lines have the same height and the same text cursor

#### Scenario: Ledger stamp on the dark Council board

- **WHEN** a visitor views the ledger stamp under the credits meter
- **THEN** it has the colour and type of the board's own captions

### Requirement: Logging a find in place

Selecting an anomaly SHALL save its ID in the visitor's finds once, confirm "Logged in your field notes.", and mark the anomaly with ✦. A visible confirmation SHALL link to the field notes. Selecting it again SHALL say "Already in your field notes."

#### Scenario: Logging by keyboard

- **WHEN** a visitor focuses the misfiled plaque number and presses Enter
- **THEN** the status line says "Logged in your field notes." and links to the field notes
- **AND** the exhibit stays open

#### Scenario: Selecting a logged anomaly again

- **WHEN** a visitor selects an anomaly that is already logged
- **THEN** the status line says "Already in your field notes."

### Requirement: Confirmation on the floor plan

The floor plan has no room for a visible status line. There, the confirmation SHALL be read to screen readers only and SHALL NOT contain a focusable element.

#### Scenario: Logging on the floor plan

- **WHEN** a visitor selects "You were here" on the floor plan
- **THEN** the marker gains a ✦
- **AND** a status line for screen readers only says "Logged in your field notes." and contains no link

### Requirement: Finds wait for saved progress

An anomaly selected before the visitor's saved progress has loaded SHALL save nothing, notify no one, and ask the visitor to try again.

#### Scenario: Selecting too early

- **WHEN** a visitor selects an anomaly before saved progress has loaded
- **THEN** nothing is saved and AURA does not react
- **AND** the status line says the field notes are still opening

### Requirement: Saved finds

Logged finds SHALL be saved with the visit in this browser and SHALL survive reloads. Starting a new visit SHALL clear them.

#### Scenario: Reload

- **WHEN** a visitor logs an anomaly and reloads the field notes
- **THEN** the progress still counts that find

#### Scenario: New visit

- **WHEN** a visitor confirms "Start a new visit" on the entrance page
- **THEN** the field notes show "0 of 4 fragments restored"

### Requirement: Field notes page

The site SHALL provide a field notes page at `/archive/`, linked from the site footer. The page SHALL show "n of 4 fragments restored" and one card per anomaly. Each card SHALL have a clue that names a place but not the fault, a link to that place, a hint behind a disclosure, and an answer box.

#### Scenario: Opening the field notes

- **WHEN** a visitor who has found nothing opens `/archive/`
- **THEN** the page shows "0 of 4 fragments restored" and four cards

### Requirement: Typed answers

Each answer box SHALL accept its anomaly's answers in English or French, in digits or in words, as whole words, ignoring case, accents and punctuation. A correct answer SHALL log the find and replace the form with the restored text, which SHALL receive focus. A wrong answer SHALL be refused with a message attached to the input.

#### Scenario: Wrong answer, then right answer

- **WHEN** a visitor answers "The Hall of Tomorrow" on the floor plan card
- **THEN** the answer is refused, and the input is marked invalid and described by the message
- **AND** answering "It says “You were here”, in the Hall" restores the card and moves focus to its text

#### Scenario: Answer in French

- **WHEN** a visitor answers "deux mille quarante-sept" on the Council card
- **THEN** the card is restored

### Requirement: Closing note

When all four anomalies are logged, the field notes SHALL show "4 of 4 fragments restored" and a closing note. The note SHALL reveal that the visitor wrote the field notes in 2047, after this visit.

#### Scenario: Restoring the last fragment

- **WHEN** a visitor restores the fourth fragment
- **THEN** the closing note "A note in your own hand" appears

### Requirement: AURA acknowledges finds

In Discreet and Guided modes, AURA SHALL answer each logged find with a line about that anomaly and an "Open your field notes" action. AURA's usual pause between unprompted lines still applies. In Silent mode AURA SHALL stay quiet.

#### Scenario: Find in Discreet mode

- **WHEN** a visitor in Discreet mode logs the floor plan anomaly
- **THEN** AURA shows "Someone was here before you" with an "Open your field notes" link

#### Scenario: Find in Silent mode

- **WHEN** a visitor in Silent mode logs an anomaly
- **THEN** AURA shows no unprompted line

### Requirement: Fiction that never gates the visit

Anomalies SHALL NOT alter sourced facts, credits, strategies, gallery completion or access to any page. The stored anomaly IDs SHALL name places, not answers.

#### Scenario: Logging changes no visit state

- **WHEN** a visitor logs every anomaly
- **THEN** their credits, strategies and gallery completion are unchanged
