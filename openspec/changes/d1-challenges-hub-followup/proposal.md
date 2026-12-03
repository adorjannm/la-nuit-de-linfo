# Proposal

## Why

The jury hub at `/challenges/` (#45) was merged at a head that predates its review fixes and its updates for GreenSkill (#47) and the Data Detective figure in The Planet (#44), although both had landed minutes before. The live page still marks GreenSkill as in progress, links only the inspector for Data Detective, and states things that are not on main yet. Juries will judge from this page, so it has to match main.

## What Changes

- An entry lists its demo links in the order a juror should follow (`demos` replaces the single `demo`). Ctrl+Alt+Lab, set to ready by #50, keeps its GAIA-46 link in the new form. **BREAKING** for #49, which sets `demo`: its line becomes `demos: [{…}]`.
- GreenSkill is ready to review and links its jury notes. Its text quotes only figures measured in `docs/challenges/greenskill.md`.
- Data Detective links the figure on display in The Planet first, then the inspector.
- Only the official names in French are marked as French.
- The copy states only what is on main:
  - Bug dans la matrice no longer says its anomalies are in the museum.
  - AURA points to the atrium rather than suggesting a gallery.
  - The page intro and the README no longer promise a demo for every entry.

## Capabilities

### New Capabilities

- `challenges-hub`: the `/challenges/` page that gives partner challenge juries one entry per registered challenge, each with an honest status and only links that exist.

### Modified Capabilities

None.

## Impact

D1 files only:
- `src/features/challenges/challenge-entries.ts`, the hub file that other owners edit;
- `challenge-card.tsx`;
- `src/app/challenges/page.tsx`;
- `README.md`;
- the hub's unit and e2e tests.

There is no route, dependency, shared type, store or persisted-format change. Open PR #49 needs its `demo` line turned into `demos` if it lands after this change.
