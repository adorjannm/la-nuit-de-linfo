## 1. Anomaly records and pure logic

- [x] 1.1 Define the four anomaly records with stable place IDs in `src/features/challenges/archive/anomalies.ts`. Each record has a clue, hint, question, answers, restored text and AURA line. Verify with `anomalies.test.ts`: unique IDs, every answer accepted, clues free of answers, distinct AURA lines.
- [x] 1.2 Add the archive numbers, answer matching and the backwards clock store. Verify with `archive-number.test.ts`, `answers.test.ts` and `clock.test.ts`: one misfiled plaque, whole-word matching in English and French, the midnight wrap, and no timer while the tab is hidden.
- [x] 1.3 Add `logAnomaly`, which waits for saved progress, logs once and notifies AURA once. Verify with `log.test.ts`.

## 2. Anomalies in the museum

- [x] 2.1 Build the text-styled spot button with its status line and ✦ mark, and the four spots. Verify them by keyboard and pointer in `src/tests/e2e/archive.spec.ts`.
- [x] 2.2 Mount the spots with one line each: the gallery panel, the atrium overview, the floor plan (locked Hall only) and the Council board. Verify the plaque, clock, floor plan and ledger scenarios in `archive.spec.ts` on desktop and mobile.

## 3. Field notes and AURA

- [x] 3.1 Add `ROUTES.archive`, the `/archive/` page and the footer link. Verify that `npm run build` exports `/archive`, and run the field notes scenario in `archive.spec.ts`: typed answers, focus, and the closing note.
- [x] 3.2 Give AURA a line for each find in Discreet and Guided modes, with an "Open your field notes" action. Verify with `dialogue.test.ts` and the AURA scenario in `archive.spec.ts`.

## 4. Jury write-up and integration

- [x] 4.1 Write the README section "Bug dans la matrice" and `docs/challenges/corrupted-archive.md`. Verify that the README anchor passes `challenge-entries.test.ts`.
- [x] 4.2 Link the field notes and the write-up from the `bug-dans-la-matrice` hub entry. Verify with `challenge-entries.test.ts` and `challenges.spec.ts`.
- [x] 4.3 After merging `origin/main`, run `npm run check` and the full Playwright suite against the static export, and run `npx openspec validate d6-matrix-anomalies`.

## 5. Review fixes

- [x] 5.1 Give each spot the cursor and line height of its surroundings, and read the floor plan's status line to screen readers only, with no link. Verify the plaque line height, both cursors and the floor plan status in `archive.spec.ts`.
- [x] 5.2 Read the clock's time before its status line, and announce a repeated field notes message again. Verify both in the browser's accessibility tree and live region.
- [x] 5.3 Accept spelled-out years and natural phrasings, and keep hints and questions free of answers. Verify with `anomalies.test.ts`.
- [x] 5.4 Correct the README section, the demo notes and this change, then run `npx openspec validate d6-matrix-anomalies --strict`.
- [x] 5.5 Follow main's dark redesign: semantic colours matching each spot's neighbours, the Hall's label chip for the marker, and no page-level header or footer on `/archive/`. Verify with the look checks in `archive.spec.ts` and contrast measured in the browser.
- [x] 5.6 Refuse "C'était la salle" ("là" reads as "la" without accents), accept French plurals and more clock phrasings, and test the clock's reading order and a repeated announcement in `archive.spec.ts`.

## Workflow follow-up

- After adorjannm merges the PR, archive this change with `openspec-archive-change`, so `openspec/specs/corrupted-archive/` becomes the current truth.
