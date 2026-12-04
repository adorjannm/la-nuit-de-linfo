## Context

See proposal.md for the motivation. The floor plan (D2) renders the Hall of Tomorrow in two ways. While it is locked, the room is a plain block of labels, and the marker is one more label inside it. Once it is open, the whole room is one link to `/future/`. A button cannot sit inside a link, so the open-Hall marker needs its own place.

The plan's text sizes come from container units and the room is only about 96 × 83 px on a 372 px screen. There, the room's name takes two lines and the open lock one more, so a third line has little spare room.

## Goals / Non-Goals

**Goals:**
- Keep D2's link, its content and the SVG plan unchanged. Add only what the marker needs.
- Keep the rest of the room clickable and the keyboard order natural: the Hall's link, then the marker.

**Non-Goals:**
- No change to the locked Hall's marker, which keeps its ✦ after a find, as before.
- No new store state: whether the marker shows is derived from the existing finds.

## Decisions

- **Decided once per page view.** The atrium decides when the open Hall first renders, which happens only once saved progress is loaded. The marker shows only if the find is not in the field notes then. After a find it stays for that page view, so its ✦ and screen-reader status can show, and the next visit drops it.
  - Alternative considered: hide the marker as soon as it is found. The visitor would lose the ✦ and the status line, the only confirmations on the plan.
- **An overlay beside the link.** The marker is laid over the bottom of the Hall's room, after the Hall's link in the same list item. The overlay ignores the pointer; only the marker takes it. While the marker shows, the link gains bottom padding, the plan's own 8 px plus the marker's 24 px and the 4 px gap between labels, so its centred label moves up and clears the marker.
  - Alternative considered: one stretched link around both labels. It would move D2's focus ring and hover onto a pseudo-element and change the room for everyone.
- **Lit like the Hall page.** The marker uses the size of the atrium's "You are here" and the lit Hall's highlight, deep gold, on an ivory chip. The chip hides the plinth drawn behind it; deep gold reaches 5.6:1 on ivory. Its focus ring is deep gold too, as on the Hall page, because the atrium's lamp-coloured ring would vanish on ivory.
- **Texts true in both cases.** The hint, restored text, AURA line and closing note speak of "the Hall of Tomorrow", not of a locked or unopened room.

## Risks / Trade-offs

- [The marker lies over D2's link] → Only the marker takes the pointer, and `archive.spec.ts` checks on desktop and mobile that the link's label clears it and that a click on the room still opens the Hall.
- [On phone widths the ivory chip is wider than the lit circle at that height, so its corners overhang onto the dark floor] → The marker stays on one line and inside the room. On desktop the chip sits inside the circle.
- [A later restyle of the plan's room labels could make them taller than the padding allows] → The same e2e check compares the label's and the marker's positions.
