## ADDED Requirements

### Requirement: Static gallery details share draw submissions

The tour SHALL draw same-material fixed decorations in batches local to the doorway, exhibit or timeline while preserving their appearance in full and lite quality.

#### Scenario: Stationary visitor at the Planet entrance

- **WHEN** a visitor stands at Planet entry in lite quality with reduced motion
- **THEN** the scene submits fewer than the baseline 221 draw calls at an 800 × 450 viewport, device pixel ratio 1 and adaptive DPR 0.75
- **AND** the year labels, tick marks, exhibit borders and doorway trim retain their positions and colours

#### Scenario: Visitor views an erased exhibit

- **WHEN** the visitor returns to an erased exhibit
- **THEN** its border uses the erased colour and the individual exhibit, slash and labels remain visible at their original positions
