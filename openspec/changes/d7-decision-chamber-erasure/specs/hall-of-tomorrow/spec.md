# Spec Delta

## Purpose

Turns the visitor's six confirmed erasures into their 2046, reveals AURA's original 2046, compares the two gallery by gallery, and closes the visit with a letter.

## ADDED Requirements

### Requirement: The Hall opens after confirmed erasures

The Hall of Tomorrow and the letter SHALL stay sealed until all six galleries are visited and the visitor has confirmed six valid erasures. A sealed Hall SHALL say what is still missing and link to it.

#### Scenario: Erasures chosen but not confirmed
- **WHEN** a visitor with six chosen but unconfirmed erasures opens the Hall
- **THEN** the Hall is sealed and links to the Decision Chamber

### Requirement: The visitor's 2046 follows from the erasures

For each gallery, the Hall SHALL show the erased item and the authored text describing that gallery's 2046 without it. The result SHALL be deterministic: the same six erasures always produce the same 2046, and each of the 4^6 = 4,096 combinations maps to exactly one future key from 0 to 4,095.

#### Scenario: Erasing the AI data center
- **WHEN** the visitor erased the AI data center in Technology
- **THEN** the Technology panel names the AI data center as erased and shows its "2046 without it" text

#### Scenario: Same choices, same future
- **WHEN** two visits confirm the same six erasures
- **THEN** both show identical futures and the same future key

### Requirement: AURA's original 2046 is revealed after the visitor's

The Hall SHALL first show the visitor's 2046, then reveal AURA's original 2046 on an explicit visitor action. The original 2046 is the timeline in which no item was erased, and it SHALL NOT appear anywhere before the reveal.

#### Scenario: Revealing the original
- **WHEN** the visitor activates the reveal control
- **THEN** each gallery's original 2046 text appears and focus moves to the revealed section

### Requirement: Gallery-by-gallery comparison

After the reveal, the Hall SHALL compare, for each gallery, the original 2046 with the visitor's 2046, naming the item whose absence makes the difference. The comparison SHALL be readable as text, without relying on colour or images.

#### Scenario: Comparing Exploration
- **WHEN** the original is revealed and the visitor erased an Exploration item
- **THEN** the Exploration row shows the original text, the visitor's text and the erased item's name

### Requirement: Futures are labelled as scenarios

Every 2046 text in the Hall and the letter SHALL be labelled as a possible scenario, not a prediction.

#### Scenario: Reading the Hall
- **WHEN** a visitor reads any 2046 text in the Hall
- **THEN** a visible label states it is a possible scenario, not a prediction

### Requirement: Letter from the erasures

The letter from 2046 SHALL be assembled only from authored texts: an introduction naming the six erased items, one paragraph per gallery from its "2046 without it" text, the scenario caveat and AURA's closing. It SHALL be readable as plain text and printable.

#### Scenario: Opening the letter
- **WHEN** a visitor with confirmed erasures opens the letter
- **THEN** it names the six erased items and contains one paragraph per gallery in Hall order

### Requirement: The visitor can revise and return

From the Hall the visitor SHALL be able to return to the Decision Chamber. Changing an erasure there SHALL seal the Hall until they confirm again, after which the Hall and the letter reflect the new erasures.

#### Scenario: Revising after the Hall
- **WHEN** a visitor returns from the Hall, changes the Health erasure and confirms
- **THEN** the Hall's Health panel and the letter show the new erased item
