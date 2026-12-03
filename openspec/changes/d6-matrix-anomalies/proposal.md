## Why

The team entered the "Bug dans la matrice" partner challenge. Its brief asks for two things:
- discreet but identifiable inconsistencies woven into the existing interface, story or displayed information, with clues that lead to them;
- a README section that the jury reads after judging.

The anomalies must not touch the museum's sourced facts or the rules of the visit.

## What Changes

- **Four fictional anomalies** sit in elements visitors already use:
  - the archive number on a plaque in The Planet;
  - an archive clock in the atrium's visit panel;
  - a ledger stamp on the Council's budget board;
  - a "You were here" label in the locked Hall of Tomorrow on the atrium floor plan.
- **Logging in place.** A visitor can select each anomaly where it appears, by mouse, touch or keyboard. The find is saved with the visit and confirmed in place.
- **Field notes page.** A new page at `/archive/` (a new `ROUTES.archive` entry) is linked from the site footer, which the entrance, the atrium and the challenges page show.
  - It has one card per anomaly, with a clue, a hint and an answer box that accepts English or French.
  - It shows progress, and a closing note once all four anomalies are found.
- **AURA** reacts to each find with its own line, in Discreet and Guided modes.
- **Jury write-up.**
  - The README gets a "Bug dans la matrice" section, and `docs/challenges/corrupted-archive.md` gives the demo steps.
  - The challenges hub entry links to the field notes and the README section.

## Capabilities

### New Capabilities

- `corrupted-archive` covers four things:
  - the hidden archive anomalies;
  - how a visitor finds and logs them;
  - the field notes investigation page;
  - AURA's acknowledgement of finds.

### Modified Capabilities

None.

## Impact

- **New code:** `src/features/challenges/archive/` and the route `src/app/archive/`.
- **One-line hooks in other owners' files:**
  - `src/domain/constants.ts` (D1): `ROUTES.archive`;
  - `site-footer.tsx`, `atrium-overview.tsx` and `floor-plan.tsx` (D2);
  - `gallery-panel.tsx` (D3);
  - `council-board.tsx` (D7);
  - `aura/dialogue.ts` (D4);
  - the `bug-dans-la-matrice` entry in D1's `challenge-entries.ts`. D6 owns that entry.
- **No contract changes:** the change uses the existing `findAnomaly(id)` action, the `foundAnomalies` state and the `anomaly-found` curator event. There are no changes to shared contracts, the persisted format or dependencies.
- **Spec deviation:** PRODUCT_SPEC and TECHNICAL_SPEC describe three anomalies with a clue and a correction.
  - This change builds four, as approved by the supervising dev.
  - The restored text in the field notes takes the place of the correction.
