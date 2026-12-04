# Design

## Context

The motivation is in proposal.md, under Why; the team rules are in `docs/decision-chamber.md`. Today:

- `src/domain/decisions.ts` derives `Outcome = scenario[strategy].byInvestment[tier]`.
- `src/domain/completion.ts` requires three visited stations and a strategy.
- The store persists `galleries[id] = { visited, strategy, investment }` under `museum2046:visitor:v1`.
- The Hall (`src/features/future/*`) and the Council (`src/features/council/*`) read those fields.
- The gallery rooms (D3: `gallery-shell`, `gallery-panel`, `walkthrough/*`) still render a future station and a strategy form, and the published content (`planet`, `essentials`, D6's four galleries in flight) still carries dilemmas and three futures.

This change must therefore coexist with the old gallery code for one merge cycle.

## Goals / Non-Goals

**Goals:**
- A pure, tested domain for erasures and futures, so the graphics and futures teammates can build against a fixed data shape today.
- A working, accessible Decision Chamber and Hall that use labelled demo timelines until real items land.
- No breakage for the other owners' rooms or content in this change.

**Non-Goals:**
- Restyling the rooms (graphics teammate) or writing the real 24 items and futures (items and futures teammates).
- Moving the gallery rooms to 4 items, or renaming the gallery IDs. Both are follow-up changes.
- Cross-gallery interaction rules between erasures.

## Decisions

1. **Timeline data shape.** The shape is:

   ```ts
   interface TimelineItem {
     id: string;
     galleryId: GalleryId;
     period: 'past' | 'present';
     yearLabel: string;
     title: string;
     summary: string;
     benefit: string;
     cost: string;
     withoutIt2046: string;
     sourceIds: string[];
     assetIds: string[];
   }

   interface GalleryTimeline {
     galleryId: GalleryId;
     items: readonly [TimelineItem, TimelineItem, TimelineItem, TimelineItem];
     original2046: string;
   }
   ```

   The items are ordered three `past` and then one `present`, which validation checks. The visitor's 2046 is composed from the six `withoutIt2046` texts of their erasures. This means 24 texts to write and review instead of 4,096.
   - *Alternative:* one pre-generated text per combination (4,096). Rejected as the base because nobody can review that many texts in 14 hours.
   - *Extension point:* the deterministic future key (decision 4) lets a per-combination table be added later. It would change only the resolver, not the chamber, the store or the Hall layout.

2. **The store keeps inputs only and knows no content.** The store holds `erasures: Partial<Record<GalleryId, string>>` and `erasuresConfirmed: boolean`.
   - `eraseItem(galleryId, itemId)` checks the gallery ID and the stable-ID format, replaces the gallery's entry and clears `erasuresConfirmed`.
   - `restoreItem(galleryId)` removes an entry and clears `erasuresConfirmed`.
   - `confirmErasures()` sets the flag only if all six entries exist.
   - Whether an item really belongs to its gallery is checked in the domain at derive time, against the timeline registry. An unknown ID counts as "no erasure", so the Hall stays sealed.
   - *Alternative:* validating membership inside the store. Rejected because it would make the persisted-state module depend on content files.

3. **No schema bump.** The two fields are added to `VisitorState` with version 1. The sanitizer defaults missing or invalid values to `{}` and `false`, which satisfies the "visit stored before the redesign" scenario without a migration.
   - *Alternative:* v2 plus a migration. Unnecessary for additive fields.

4. **Future key.** `key = Σ index(erased item in gallery g) × 4^g`, with `g` the position in `GALLERY_IDS`. It is a number from 0 to 4,095. `decodeFutureKey` is its inverse. Both are tested exhaustively over all 4,096 keys.

5. **Gates.**
   - `isGalleryVisited` means `past` and `present` are both in `visited`. Strategy is no longer required.
   - `canEnterChamber` means all six galleries are visited.
   - `canEnterHall` means the chamber is open, the erasures are confirmed and all six are valid against the registry.
   - `completion.ts` stays the single place to switch "visited" to item-based tracking when D3 moves the rooms to 4 items.
   - `isGalleryComplete` becomes an alias of `isGalleryVisited`, so the atrium and the AURA code keep compiling.

6. **Registry.** `src/features/decision/timeline-registry.ts` merges `PUBLISHED_TIMELINES` over `DEMO_TIMELINES` and exposes `DEMO_TIMELINE_IDS`, mirroring `gallery-registry.ts`.
   - Demo items are visibly labelled `[Demo]`.
   - The Exploration-like gallery (`beyond-earth`) gets real milestone titles from the brainstorm, but its "2046 without it" texts are still marked demo.
   - Every timeline runs through `validateTimeline` in a unit test.

7. **Routes and naming.** `ROUTES.council` (`/council/`) is kept to avoid route churn; its visible name becomes "Decision Chamber". The Hall keeps `/future/` and the letter keeps `/future/letter/`.

8. **Chamber UI.** One `fieldset` per gallery, with a `legend` holding the gallery name and one native radio per item. Each label carries the year, title, benefit and cost, so keyboard and screen-reader use work without custom widgets. A live status reads "n of 6 chosen", and the confirm button is disabled until six are chosen. The erase metaphor is shown with a struck-through title and the text "Erased from the timeline", not colour alone. The graphics teammate restyles through the existing tokens.

9. **Hall reveal.** The reveal of the original 2046 is ephemeral component state: after a reload the visitor's 2046 shows first again. After the reveal, focus moves to the original section's heading.

10. **Deprecations, not deletions.** `Dilemma`, `StrategyId`, `investment`, `setStrategy`, `setInvestment(s)`, the `decisions.ts` budget and outcome helpers and `FutureScenario` get `@deprecated` JSDoc and stay until the follow-up change. The Council board, civilization chart, choices summary and per-strategy future artifact are deleted, because only D7 uses them.

## Risks / Trade-offs

- **[Risk]** Cross-owner edits (atrium copy, header label, AURA lines, home and about) conflict with in-flight PRs such as `d6-four-galleries`. → Keep each edit to the specific lines, list them in the PR and ask D1 to review.
- **[Risk]** The gallery rooms still offer a strategy form and a future station, which contradicts the new rule. → The chamber and Hall ignore strategies. The follow-up D3 change removes them, and is listed in the proposal.
- **[Risk]** Old e2e flows submit strategies or credits. → `council`, `future`, `hall-depth` and the affected flow specs are rewritten in this change. A flow is never skipped to make CI pass.
- **[Trade-off]** Composed futures cannot express interactions between galleries (for example, erasing a Planet item that changes Technology). → They are accepted as independent for now; decision 1 shows how a table could be added later.
- **[Risk]** The gallery IDs (`human-body`, `beyond-earth`, …) do not match the new six themes. → The domain is keyed by `GalleryId`, whatever its values, so renaming the IDs later touches constants and content, not this logic.

## Migration Plan

1. Merge this change: the new domain and store fields, the chamber, the Hall and the letter, with deprecations. Stored visits keep their gallery progress.
2. Follow-up changes:
   - D3: rooms with 4 items and no future station or strategy form.
   - Items teammate, D5/D6: publish the real timelines, delete the demo ones.
   - D1: gallery ID rename and removal of the deprecated code.
3. Rollback: revert the PR. The added persisted fields are ignored by the old sanitizer, so no stored data breaks.

## Open Questions

- Final wording of AURA's lines in the chamber and at the reveal (D4). They can be added without changing this design.
