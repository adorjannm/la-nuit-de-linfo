# Spec Delta

Aligned with `d2-entrance-exterior` (#74): no atrium, no header wayfinding links; the visit moves through the rooms' doorways, and the last room's doorway leads to the Decision Chamber.

## MODIFIED Requirements

### Requirement: Wayfinding shows progress

The sealed Hall SHALL show one lit seal segment per visited gallery and expose the same count as a progress value to assistive technology. A gallery counts as visited once the visitor has entered its room. Once all six are visited, the sealed Hall SHALL link to the Decision Chamber; before that it SHALL link each unvisited gallery's room. The last room's next doorway SHALL lead to the Decision Chamber.

#### Scenario: Two galleries complete
- **WHEN** a visitor who has entered two rooms opens the sealed Hall
- **THEN** two of six seal segments are lit, the progress value reads 2 of 6 and the four other rooms are linked

#### Scenario: All galleries visited, erasures not confirmed
- **WHEN** a visitor who has entered all six rooms, with unconfirmed erasures, opens the Hall
- **THEN** the Hall is sealed with six of six segments lit and links to the Decision Chamber

#### Scenario: Leaving the last room
- **WHEN** a visitor walks through the Exploration room's next doorway
- **THEN** they arrive in the Decision Chamber
