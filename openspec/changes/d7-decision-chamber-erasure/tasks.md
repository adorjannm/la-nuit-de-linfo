# Tasks

## 1. Domain contract

- [x] 1.1 Add `TimelineItem`, `GalleryTimeline`, `ErasureSelection` and the `erasures`/`erasuresConfirmed` fields of `VisitorState` to `src/domain/types.ts`; add `ITEMS_PER_GALLERY = 4`, `PAST_ITEMS_PER_GALLERY = 3` and `FUTURE_COMBINATIONS = 4 ** 6` to `constants.ts`; mark strategy, dilemma, investment and tier types `@deprecated`. Verify with `npm run typecheck`.
- [x] 1.2 Create `src/domain/timeline.ts` with:
  - `validateTimeline`
  - `isItemOfGallery`
  - `getValidErasures`
  - `isSelectionComplete`
  - `getFutureKey` / `decodeFutureKey`
  - `getVisitorFuture` (per gallery: erased item and `withoutIt2046`)
  - `getOriginalFuture`

  Unit tests must cover: the round trip of all 4,096 keys, the same selection giving the same key, a foreign or unknown item counting as no erasure, and the timeline validation errors (wrong count, order, gallery, duplicate IDs). Verify with `npm run test -- timeline`.
- [x] 1.3 Update `src/domain/completion.ts`:
  - `isGalleryVisited` (past + present opened, no strategy)
  - `canEnterChamber`
  - `canEnterHall(state, timelines)`
  - keep `isGalleryComplete`/`getCompletedCount` as visited-based aliases, and `canEnterFuture` redefined as the input-only Hall gate (chamber open, six entries, confirmed) for wayfinding in the atrium and AURA

  Update the unit tests for the new gates and verify they pass.
- [x] 1.4 Rewrite `src/domain/letter.ts` as `buildLetter(future)`: an intro naming the six erased items, one paragraph per gallery in `GALLERY_IDS` order, the scenario caveat and AURA's closing, with no credits text. Mark the old outcome and budget helpers in `decisions.ts` `@deprecated`, and export the new modules from `src/domain/index.ts`. Verify with the letter unit tests and the barrel test.

## 2. Persisted state

- [x] 2.1 Extend `src/domain/visitor.ts`: initial state `erasures: {}` and `erasuresConfirmed: false`; the sanitizer keeps only known gallery IDs with stable-ID values; a confirmation without six entries resets to `false`; a v1 record saved before the redesign keeps its gallery progress. Verify with sanitizer unit tests, including a pre-redesign fixture.
- [x] 2.2 Add the store actions `eraseItem`, `restoreItem` and `confirmErasures` (with the rules of design decision 2) and make `resetVisit` clear the erasures. Verify with `visitor-store` unit tests: replacing an erasure, un-confirming on change, rejecting a confirmation with five entries, persisting across a reload, and reset.

## 3. Timelines content

- [x] 3.1 Create `src/features/decision/demo-timelines.ts` (six labelled `[Demo]` timelines; `beyond-earth` uses the Exploration milestones from the brainstorm) and `timeline-registry.ts` (`PUBLISHED_TIMELINES` over demo, `DEMO_TIMELINE_IDS`, `USES_DEMO_TIMELINES`). Verify with a registry test that runs `validateTimeline` on all six timelines.

## 4. Decision Chamber UI

- [x] 4.1 Replace `CouncilBoard` with `DecisionChamber` in `src/features/decision/`:
  - a gate listing the galleries still to visit, with links
  - one fieldset per gallery with 4 radios showing year, title, benefit and cost, plus a struck-through "Erased from the timeline" state
  - a live "n of 6 chosen" count
  - a confirm button that stays disabled until six are chosen and, once confirmed, links to the Hall
  - a demo notice while demo timelines are in use

  Point `src/app/council/page.tsx` at it, delete `council-board.tsx` and `gallery-investment.tsx`, and verify in the browser at `/council/`, by keyboard and at 390 px.
- [x] 4.2 Rename the visible "Council" to "Decision Chamber" in the header, the page metadata and links. Verify the header link text in the browser and in the e2e header check.
- [x] 4.3 Keep the Bug dans la matrice anomaly: render `LedgerStamp` (anomaly ID `council-ledger`, unchanged) inside the Decision Chamber and update step 5 of `docs/challenges/corrupted-archive.md` to say where it now sits. Verify with the archive anomaly tests and by finding the stamp at `/council/`.
- [x] 4.4 Keep the GreenSkill evidence honest:
  - memoize the per-gallery fieldsets so that choosing in one gallery re-renders only that gallery (props: the gallery's selected item ID plus a stable callback)
  - in `docs/challenges/greenskill.md`, add a note that `council-board.tsx` was replaced on 2026-12-04, that the measured fix stays valid for its commit, and that the same pattern is applied in the Decision Chamber (not re-measured)

  Verify by reviewing the component props and the doc diff.

## 5. Hall of Tomorrow and letter UI

- [x] 5.1 Rewrite `hall-of-tomorrow.tsx`:
  - gate with `canEnterHall`
  - "Your 2046": six panels showing the erased item and its `withoutIt2046`, each labelled as a possible scenario
  - a reveal button for "AURA's original 2046" that moves focus to the revealed heading
  - a comparison table, per gallery: original, yours and the erased item
  - links to the letter and back to the Decision Chamber

  Delete `civilization-chart.tsx`, `choices-summary.tsx` and `future-artifact.tsx`, and adapt `hall-locked.tsx` so it links to the Decision Chamber when the galleries are visited but nothing is confirmed. Verify in the browser at `/future/`.
- [x] 5.2 Point `letter-from-2046.tsx` at the new `buildLetter` and gate. Verify that the letter at `/future/letter/` names the six erased items and prints.

## 6. Cross-owner copy (called out in the PR)

- [x] 6.1 Remove the credits and strategy wording from the atrium overview, `src/app/page.tsx`, `src/app/about/page.tsx` and the AURA dialogue lines that mention credits, the Council or strategies. Leave the `insufficient-credits` event type deprecated, not removed. Verify with `grep -ri "credits\|strategy" src/app src/features/atrium src/features/aura`: the only hits left are the asset-credits page and deprecated code.
- [x] 6.2 Mascot evidence: AURA's manual help in the Decision Chamber explains the rule (erase one item per gallery) and how many galleries still need a choice, instead of the remaining credits. Update the jury steps in `docs/challenges/mascot.md` that used credits. Verify with the updated `dialogue.test.ts`.

## 7. End-to-end and integration

- [x] 7.1 Rewrite the e2e specs `council.spec.ts`, `future.spec.ts` and `hall-depth.spec.ts`, and update the flow specs (`first-visit`, `two-galleries`, `gallery`, `aura`) that submit strategies or credits. They must cover: visit six galleries in accessible mode, see the chamber open, choose five then six, confirm, open the Hall, reveal the original, read the letter, change one erasure so the Hall seals, confirm again, then reload and reset. Verify with `npm run test:e2e`.
- [x] 7.2 Run `npm run check` and `npx openspec validate d7-decision-chamber-erasure`, and do a manual mobile and keyboard pass of `/council/` and `/future/`. Record the results in the PR handoff.

## Workflow follow-up

- Open the follow-up changes: futures teammate review of the 30 texts in `museum-timelines.ts`; D1 deleting the deprecated strategy/credit code and the legacy `Gallery` content.
- Archive this change after merge (`openspec-archive-change`).

## 8. Integration with the rooms on main (2026-12-04, after #74, #81, #83–#87, #100)

- [x] 8.1 Merge `origin/main`: keep main's removal of the atrium and the 2D gallery pages, keep this change's removal of the credits Council. Verify that no `galleryRoute`/`ROUTES.museum` reference is left.
- [x] 8.2 Rename `GALLERY_IDS` to the room IDs (`planet`, `society`, `health`, `technology`, `culture`, `exploration`, same order as `ROOM_IDS`). Legacy 2D content (`Gallery`, `Exhibit`, sources page) is typed with the deprecated `LegacyGalleryId` (adds `essentials`). Gallery titles come from `ROOM_INFO`. Verify with `npm run typecheck` and the unit tests.
- [x] 8.3 Replace the demo timelines with `src/features/decision/museum-timelines.ts`, built from the published exhibits P1–E4: title, summary, benefit (positive effects), cost (negative effects) and sources unchanged; three past items in room order, then the present one shown as 2026; 30 AI-assisted speculative 2046 texts (24 "without it", 6 originals) with no figures. Remove the demo notices. Verify with `timeline-registry.test.ts` (valid timelines, 24 unique IDs, items match the room exhibits and their sources, 30 distinct texts).
- [x] 8.4 Gallery visited = its room was entered: store action `markRoomEntered` (records past and present in one write), called by the rooms after hydration. Exploration's next doorway leads to the Decision Chamber. Verify with the store unit tests and the entrance e2e walk (six rooms → open chamber with 24 radios).
