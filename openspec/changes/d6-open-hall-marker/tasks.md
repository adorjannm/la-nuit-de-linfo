## 1. The marker in the open Hall

- [x] 1.1 Keep "You were here" in the open Hall until it is found: decided once when the open Hall first renders, after the Hall's link in D2's `floor-plan.tsx`, with the link's label moved up to clear it, in the lit Hall's deep gold with a matching focus ring. Verify in `archive.spec.ts` on desktop and mobile: the marker clear of the label and inside the room, focus right after the link with a ring the colour of its text, the rest of the room still opening the Hall, a find that stays on the atrium, and no marker after a reload.
- [x] 1.2 Make the floor plan card's hint and restored text, AURA's line and the closing note true whether the Hall was locked or open. Verify with `anomalies.test.ts` (hints free of answers, distinct AURA lines) and the field notes scenario in `archive.spec.ts`.
- [x] 1.3 Describe the open-Hall marker in the README section "Bug dans la matrice" and in `docs/challenges/corrupted-archive.md`, and drop the limitation. Verify by reading both against the running export.

## 2. Integration

- [x] 2.1 On the latest `origin/main`, run `npm run check`, the full Playwright suite against the static export, and `npx openspec validate d6-open-hall-marker --strict`.

## Workflow follow-up

- After adorjannm merges the PR, archive this change with `openspec-archive-change`, so `openspec/specs/corrupted-archive/` describes the open-Hall marker.
