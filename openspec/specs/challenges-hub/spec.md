# challenges-hub Specification

## Purpose

Gives partner challenge juries one page, `/challenges/`, that says for each challenge we registered for what our entry is, whether it is ready and where to try it, with no dead links and no claims about work that is not on main.

## Requirements

### Requirement: One entry per registered challenge

The hub SHALL list each of the five registered partner challenges once, in a fixed order. Each entry SHALL show the official name, our feature, what it shows, a status in text and a link to the official brief.

#### Scenario: Opening the hub

- **WHEN** a juror opens `/challenges/`
- **THEN** the page has exactly one h1 and five entries
- **AND** each entry shows "Ready to review" or "In progress" as text, and links its official brief

### Requirement: Only links that exist

An entry SHALL link only pages that the static export contains and jury notes that exist on main. An entry that is not ready SHALL explain why in a note. No entry SHALL claim compliance, submission, or work that is not on main.

#### Scenario: A deliverable is not merged yet

- **WHEN** an entry's deliverable is not on main
- **THEN** the entry shows "In progress" with a note
- **AND** it links only its official brief

#### Scenario: A dead link is introduced

- **WHEN** an entry links a page that is not exported, or jury notes (including a README heading) that do not exist
- **THEN** the project's checks fail

### Requirement: Demo links in visiting order

An entry SHALL be able to list several demo links, in the order a juror should follow them. A demo link MAY point at an element on a page.

#### Scenario: Data Detective starts in the museum

- **WHEN** a juror reads the Data Detective entry
- **THEN** it links "See the Data Detective figure in The Planet" (`/museum/planet/#archive-intake`) before "Open the Data Detective inspector" (`/challenges/data-detective/`)

#### Scenario: Every demo opens

- **WHEN** a juror follows any demo link
- **THEN** a page with exactly one h1 opens
- **AND** the element the link points at, if any, is on that page

#### Scenario: Keyboard path to the inspector

- **WHEN** a juror tabs to "Open the Data Detective inspector" and presses Enter
- **THEN** the Scientific Evidence Inspector opens and shows its duplicate-row check

### Requirement: Distinguishable link names

Each link to the official brief or to the jury notes SHALL have an accessible name that starts with its visible label and names its challenge.

#### Scenario: Screen reader link list

- **WHEN** a screen reader lists the links on the hub
- **THEN** each official-brief and jury-notes link reads "<visible label> for <official name>"

### Requirement: Language of official names

The official name of a challenge SHALL be marked as French only when it is in French.

#### Scenario: French and English names

- **WHEN** the hub renders the entry headings
- **THEN** "Faire revenir une mascotte d’antan" and "Bug dans la matrice" carry `lang="fr"`
- **AND** "Ctrl+Alt+Lab", "GreenSkill" and "Data Detective" inherit the page's English

### Requirement: Entries that owners edit separately

Each challenge SHALL be one separately editable entry in the hub's data. Owners update only their own entry when their deliverable lands. An entry SHALL record its demo links as an ordered list that is empty when there is nothing to open, its jury notes or none, its status and an optional status note.

#### Scenario: An owner marks their entry ready

- **WHEN** an owner adds a demo or jury notes to their entry and sets its status to ready
- **THEN** the hub shows that entry as "Ready to review" with those links
- **AND** no other entry changes
