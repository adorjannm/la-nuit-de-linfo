## Why

Each page had its own look, so the visit did not feel like one building, and the interface read as a generic template. The museum needs a shared visual language that makes each space recognisable and keeps every page readable, before the team's content lands in it.

## What Changes

- Give each space a surface: the entrance, atrium, Council and sealed Hall are night stone; each gallery is a room in its own wall colour; the open Hall of Tomorrow is the one bright room; reading pages, dialogs and the letter stay on paper.
- Render the site header and footer once, from the root layout, on every page; the entrance shows the footer but no header.
- Redraw the entrance as a floodlit facade with the museum name carved in the frieze, and the atrium plan with each room in its wall colour, lit once complete.
- Show the sealed Hall's progress as a seal with one segment per completed gallery, with the same progress values exposed to assistive technology.
- Label the 2046 station in every gallery as a possible scenario, not a prediction.
- Show galleries whose exhibits are not published as "being installed", and hide scaffold owner notes outside development.
- Keep D2's typography (Cormorant Garamond for headings and the inscription, the platform sans for body text); no new font files.

## Capabilities

### New Capabilities

- `museum-presentation`: how each space of the museum presents itself (surface, shared header and footer, wayfinding states) and the readability guarantees that hold on every surface.

### Modified Capabilities

None.

## Impact

- Styles: `src/app/globals.css` (surface tokens), the gallery CSS module and the AURA panel CSS.
- Layout and shared UI: the root layout, header, footer, nav link, button, dialog and storage notice.
- Pages and features: entrance, atrium and floor plan, gallery shell and panel, Council, Hall (sealed and open), letter, About, 404, route placeholder, and one class each on the challenges hub, Data Detective page and the Planet archive intake.
- No change to routes, shared types, the visitor store or the domain logic. Accessible names used by the e2e tests are kept.
