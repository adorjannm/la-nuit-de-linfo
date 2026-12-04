## Why

The Planet walkthrough establishes a way to visit exhibits in 3D. A Ferencváros bonus room uses that experience to tell the football club’s story, from its Budapest roots to a fictional 2046 season under Mekk Úr.

## What Changes

- Add a Ferencváros bonus exhibition at `/museum/ferencvaros/`, linked from the Atrium.
- Build three stations with original football objects, sourced history, and a clearly marked fictional run of ten consecutive UEFA Champions League titles.
- Reuse the walkthrough’s camera transition, keyboard and touch controls, exhibit dialogs, reduced motion, and WebGL fallback.

## Capabilities

### New Capabilities

- `ferencvaros-room`: An optional 3D football exhibition with historical and fictional exhibits.

### Modified Capabilities

None.

## Impact

- Adds a static museum route and an Atrium link.
- Extends the experimental walkthrough UI and room art for reuse.
- The bonus room uses local view state. The six required galleries keep their existing visit, strategy, and completion rules.
