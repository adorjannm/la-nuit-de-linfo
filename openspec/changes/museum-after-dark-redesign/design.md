## Context

See proposal.md for why. Components were written against literal palette classes (`text-charcoal`, `bg-ivory`) on light pages. The team chose Cormorant Garamond for headings and the platform sans for body text (D2, #40); this change keeps that choice.

## Goals / Non-Goals

**Goals:** one set of semantic colour tokens that every surface redefines, so a component reads correctly wherever it is placed; existing components keep working unchanged on paper.

**Non-Goals:** new typefaces, new routes, changes to the visitor store, domain logic or copy owned by content teams; any WebGL or animation beyond the entrance's single light-up.

## Decisions

- **Semantic tokens redefined per surface.** Components use `text-ink`, `bg-surface`, `border-rule`, `bg-accent`; `.surface-night`, `.surface-room`, `.surface-hall` and `.surface-paper` redefine them, and `[data-gallery]` supplies each room's wall colour. Literal palette names never change meaning. Alternative considered: a dark-mode style override of literal names, rejected because it silently changes colours that content owners chose and tested on paper.
- **Paper inside dark spaces.** Dialogs and content written for paper (the archive intake) get `.surface-paper` rather than per-colour overrides, so their tested contrast holds.
- **Full-bleed without overflow.** A page's `<main>` paints its surface edge to edge with a `border-image` outset, which adds no scrollable overflow and clips nothing; the gallery uses a spread shadow with a horizontal-only `clip-path`. Alternative considered: negatively inset pseudo-elements, rejected because they caused horizontal scrolling on phones.
- **Header and footer in the root layout.** One place renders them, so no page can drift; the header hides itself on the entrance.
- **Accessible names kept.** Visual separators use screen-reader-only text so names that tests rely on ("Past · 2006–2025", "Strategy confirmed · X") are unchanged.

## Risks / Trade-offs

- [New content written for paper placed in a dark space] → render it on `.surface-paper`, as with the archive intake; check new pages with the screenshot pass.
- [Cormorant ships one upright weight] → no serif italics or bold; serif numbers use lining figures.
- [Touches files owned by D1, D3, D4, D5 and D7] → each is listed in the PR for its owner to review.
