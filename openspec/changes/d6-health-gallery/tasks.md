# Tasks

## 1. Content

- [x] 1.1 Write H1–H4 in `src/content/exhibits/health.ts` against the V2 `MuseumExhibit` contract (local mirror, `TODO(integration)`), plus the Research Pipeline, room intro and closing reflection; verify with `health.test.ts` (IDs, eras, required fields, neutrality, pipeline links).
- [x] 1.2 Add verified sources in `src/content/sources/health.ts` and register them; verify every cited ID resolves and every source is used.

## 2. Room

- [x] 2.1 Compose `rooms/health.tsx` and `rooms/health-models.tsx` (helix, labs, wearable, dashboard, pipeline steles, inscription) with exhibits mapped from the content file; verify with `rooms/health.test.ts` (IDs, text from content, viewing points inside the room, clear entrance).
- [x] 2.2 Set the Health header text in `chain.ts` and wrap `<Exhibit>` in a local typed adapter until the foundation fixes the kit; verify typecheck.

## 3. Installations

- [x] 3.1 Add `healthInstallations` (H1 sorter, H2 methods, H3 simulated dashboard, H4 therapy steps) with pure data in `health-data.ts`; verify with `health-data.test.ts`.

## 4. Verification

- [x] 4.1 Run lint, typecheck, unit tests, the static build and the walkthrough e2e spec; check `/rooms/health/` in a browser from the export.
- [ ] 4.2 After the V2 foundation merges: import its types, add the one-line registrations in `src/content/exhibits/index.ts` and `src/features/exhibits/installations/index.ts`, and delete the local type mirror and the `<Exhibit>` adapter.
