## Context

#50 kept #32's fixed chart slots. The latest reading always sits at the right end, and until 60 readings have arrived the line starts part of the way across. The only text alternative is the table of the latest 10 readings. See proposal.md for the review points.

## Goals / Non-Goals

**Goals:**

- Every reading the charts show is also available as text.
- The axis ends say which reading they mark, and stay true at any pace.

**Non-Goals:**

- Changing the simulation, the 60-reading history or the chart scales.
- Paging, sorting or a scrollable table.

## Decisions

- **Native `<details>` for the full history.** A second table, with the same columns, sits inside a `<details>` element below the latest-readings table. The browser provides the keyboard behavior and the expanded state, and the summary text stays true whether the element is open or closed. Alternative: one table with a "show all" button, which needs a custom expanded state and a label that changes.
- **One table component.** Both tables render the same component, so their columns cannot drift apart.
- **Labels by reading, not by time.** The end labels have their own row under the simulated times, so they never collide with them.
  - "Latest reading" is fixed at the right end.
  - "Oldest reading" is anchored at the oldest point. It is shown only when the line is wide enough for both labels, so it never marks an empty part of the axis.
  - Alternative: stretching the line across the full width while the history fills. Both labels would sit at the edges, but the chart would rescale with every reading for the first 90 seconds.

## Risks / Trade-offs

- [On a narrow phone, "Oldest reading" appears only once most of the history has arrived] → The line itself shows where the data starts, and the full history lists every reading.
- [Text width is estimated, not measured, when deciding whether both labels fit] → The estimate is generous, and was checked in the browser at desktop width and 375 px.
