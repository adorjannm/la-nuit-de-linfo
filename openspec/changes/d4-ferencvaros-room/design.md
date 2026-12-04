## Context

The Planet walkthrough already renders a three-station room with a third-person entrance and a first-person arrival. Its scene can reuse the same station layout for football objects, while the shared museum progress model describes six science and society galleries.

## Goals / Non-Goals

**Goals**

- Offer the Ferencváros room from the Atrium and from a direct static URL.
- Cover founding, major European milestones, and the modern club with original text and primary-source links.
- Present ten fictional Champions League wins from 2036/37 through 2045/46 under Mekk Úr.

**Non-Goals**

- Expanding the gallery registry, Hall gate, or budget.
- Adding remote images, team marks, or a new rendering dependency.

## Decisions

- Use the same walkthrough component and camera controller with a football scene variant and station labels.
- Use three stations for Origins, European nights, and Ten titles. The future label appears before visitors enter the exhibit and again in its dialog.
- Model a ball and scarf, stadium, and ten original cups in the shared scene. The exhibit dialog carries the full timeline in accessible text.
- Keep museum progress and strategy separate from this standalone bonus room. Reuse the gallery's modal and restore focus to the exhibit button when it closes.

## Risks / Trade-offs

- The new branch depends on the Planet walkthrough. Target its branch for review until that work lands on main.
- Some devices lack WebGL2. The same three station buttons and exhibit dialogs provide access to the history and fictional timeline.
