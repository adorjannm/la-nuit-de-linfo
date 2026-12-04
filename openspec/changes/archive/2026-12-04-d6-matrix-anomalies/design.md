## Context

See proposal.md for the motivation. The museum is a static export with one persisted Zustand store. The store already had the `findAnomaly(id)` action, the `foundAnomalies` list and the `anomaly-found` curator event, but no anomalies. The four anomalies sit in components owned by D2, D3 and D7, so each of those files may receive only a minimal hook.

## Goals / Non-Goals

**Goals:**
- Keep the anomalies discreet: they sit in fine print the visitor already reads and use the same type as their surroundings.
- Keep them identifiable: every card names the room, and every hint names the exact spot.
- Keep everything in `src/features/challenges/archive/`, so each hook in another owner's file is one import and one element.

**Non-Goals:**
- No correction step that edits museum data, and no gating of any page or gallery.
- No change to shared types, guards, the store API or the persisted format.

## Decisions

- **Spots are real buttons styled like text.** Each keeps the cursor and line height of the text around it: the text cursor, or the arrow on the floor plan, whose text cannot be selected. Nothing changes on hover, and the global focus ring is kept. Hover reveals or hidden links would be invisible to keyboard and screen-reader users. A real button gives every visitor the same discovery and needs no extra contract.
  - The floor plan's Hall cell has no room for a status line, so there the line is read to screen readers only and holds no link: a focusable link there would be invisible. The ✦ and AURA confirm the find on screen.
- **Spots use the museum's semantic colours** (`text-ink-soft`, `text-highlight`, `border-rule`), like their neighbours, so they follow its light and dark surfaces. The e2e spec compares each spot's computed colour and type with the text it imitates, so a redesign cannot expose one unnoticed.
- **One pure records module.** `anomalies.ts` holds the clues, hints, answers, restored texts and AURA lines.
  - The field notes and AURA's dialogue both read it. Both consumers stay in sync, and the solutions live in one file plus the tests and the README.
  - Each AURA line is unique, so AURA's de-duplication of repeated messages never drops a find.
- **Logging waits for hydration.** The persisted store's rehydration merge would overwrite a find written earlier, so `logAnomaly` returns `not-ready` until then, and the spot says so. It also emits the curator event only for a new find.
- **The clock is an external store read with `useSyncExternalStore`.**
  - The server snapshot is `null`, so the static HTML shows `--:--:--` and hydration never depends on the visitor's clock.
  - The timer runs only while something subscribes and the tab is visible.
  - The countdown origin is kept for the page's lifetime.
  - Alternative considered: a `useEffect` with `setInterval` per component. It would restart on every mount and is harder to test with fake timers.
- **Answers are matched after normalization.** Input is folded with NFKD, combining marks and punctuation are dropped, and it is capped at 200 characters. Accepted answers must then appear as whole words. This accepts sentences like "it runs backwards", but rejects naming the room alone for the floor plan card.
- **The field notes are a page, not a dialog.** A page can be linked from the footer, AURA and the challenges hub, and it keeps the investigation apart from the visit.
- **AURA in Discreet mode.** A find answers the visitor's own action, so it counts as a milestone. `anomaly-found` therefore joins the Discreet events, while Silent stays quiet.

## Risks / Trade-offs

- [The "Start a new visit" dialog (D2) clears finds without saying so] → This is documented in the PR and the demo notes. A wording change belongs to D2.
- [AURA pauses 8 s between unprompted lines, so a quick second find gets no comment] → The inline status line and the field notes always confirm a find.
- [An unrelated slip elsewhere in the museum, such as a wrong date, could be mistaken for an anomaly] → The README lists the four real anomalies for the jury.
- [A jury may never open the footer] → The field notes are also linked from each visible status line, from AURA and from the challenges hub.
- [The floor plan marker shows only while the Hall is locked, so a visitor who completes all six galleries first cannot find it] → The README and the demo notes say to find it first or to start over. Keeping the marker until it is found would change D2's floor plan and the approved design, so it waits for the supervising dev's decision.

## Migration Plan

None. The change uses the existing persisted `foundAnomalies` field. The IDs are new and stable, and earlier saved visits have an empty list.
