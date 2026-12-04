# Tasks

## 1. Entry model and content

- [x] 1.1 Replace `demo` with an ordered `demos` list and add `officialNameLang` to the entry type; verify `npm run typecheck` passes.
- [x] 1.2 Mark GreenSkill ready with `docs/challenges/greenskill.md`, quoting only figures from that doc; verify the unit test that the linked file exists passes.
- [x] 1.3 Give Data Detective the figure in The Planet, then the inspector; verify the e2e opens both demos and finds `#archive-intake` on The Planet.
- [x] 1.4 Correct the copy (AURA, Bug dans la matrice, page intro, README) so it states only what is on main; verify by reading `/challenges/` in the static export.
- [x] 1.5 Keep the Ctrl+Alt+Lab entry that #50 set to ready, with its GAIA-46 link written as `demos`; verify `npm run typecheck` and the hub's unit tests pass after merging main.

## 2. Rendering and tests

- [x] 2.1 Render the demos as an ordered list of buttons, and set `lang` only on French names; verify the e2e checks link counts, accessible names and `lang` on desktop and mobile.
- [x] 2.2 Extend the dead-link guards (gallery routes with a fragment, unique demo labels and targets, README anchors outside code fences); verify `npm run test` passes.
- [x] 2.3 Pin the spec's named data in unit tests (only the two French names are French, Data Detective's demo order, an in-progress entry links only its brief); verify `npm run test` passes.

## 3. Review fixes

- [x] 3.1 Apply the code review's copy fixes (meta description, Bug dans la matrice wording, GreenSkill wording, an unambiguous label for the Planet figure link) and render the demos as an `<ol>`; verify by reading `/challenges/` in the static export.

## 4. Integration

- [x] 4.1 Run `npm run check` and the full e2e suite against the static export; verify both pass.
- [x] 4.2 Merge main with #49 and #65; keep #49's Bug dans la matrice entry with its field-notes link written as `demos`; verify `npm run check` and the full e2e suite pass.

## Workflow follow-up

- After the merge, archive this change with `openspec-archive-change`, so `openspec/specs/challenges-hub/` holds the hub's current requirements.
