# Spec Delta

## Purpose

The Culture gallery, "The Living Archive": four decision-relevant exhibits about how culture is shared and preserved, presented in a walkable room around a suspended Memory Core.

## ADDED Requirements

### Requirement: Four culture exhibits

The Culture gallery SHALL define exactly four exhibits, `C1` to `C4`, in that order, all in the `culture` gallery: three `past` exhibits with periods inside 2006–2025 and one `present` exhibit whose period ends in 2026. Each SHALL have a non-empty title, summary, past, present and compromise, at least one positive effect, at least one negative effect, and at least one source ID that exists in the source registry.

#### Scenario: Content is complete and sourced

- **WHEN** the culture exhibits are loaded
- **THEN** there are exactly C1, C2, C3 and C4, exactly one of them is `present`, and every source ID resolves in `sources`

### Requirement: No futures or decisions in the gallery

Exhibit text SHALL NOT contain numeric impact weights, scores, outcome bands, recommendations, 2046 futures or elimination controls. Effect text SHALL describe effects up to 2026.

#### Scenario: Neutral text

- **WHEN** any culture exhibit's text is checked
- **THEN** it contains no "2046", "score", "weight", "eliminate" or "deprioritize"

### Requirement: Supporting installations

The Memory Core, The Voice of Humanity and Voices of Identity SHALL be listed in the room as supporting installations, with plain-text summaries and IDs that are not exhibit IDs. They SHALL NOT add elimination choices. Voices of Identity SHALL NOT store or send the visitor's answer. The Voice of Humanity SHALL play only registered, openly licensed audio, never automatically, and each recording SHALL have a transcript.

#### Scenario: Six readings of Article 1

- **WHEN** the listening post renders
- **THEN** it lists the six registered `culture-voice-*` readings (Arabic, Hindi, Japanese, Kapampangan, Mandarin Chinese, Southern Sotho), each with an on-demand player, its credit and a transcript

#### Scenario: No recordings registered

- **WHEN** no audio asset with the `culture-voice-` prefix is registered
- **THEN** the listening post says that no recordings are installed yet and renders no player

### Requirement: The Living Archive room

The Culture room SHALL list C1–C4 and the three supporting installations as walkable exhibits, with each exhibit's summary as its text alternative. Each zone SHALL hold a centrepiece and an exhibition wall. The Memory Core SHALL take the colour of the exhibit zone the visitor faces, including when reduced motion is on, and its animation SHALL stop under reduced motion. The front quarter of the room and both doorways SHALL stay clear.

#### Scenario: Facing a zone

- **GIVEN** the visitor stands at C2's viewing point looking at its centrepiece
- **WHEN** a frame is drawn
- **THEN** the faced zone is C2

#### Scenario: Clear entrance

- **WHEN** the layout is checked
- **THEN** every centrepiece and viewing point lies inside the walls and behind the front quarter of the room
