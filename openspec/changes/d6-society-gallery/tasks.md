# Tasks

## 1. Content

- [x] 1.1 Research and register the Society sources, reading every page on 2026-12-04 and dropping any figure whose page could not be read; verify that each figure in the text appears in its source comment.
- [x] 1.2 Write S1–S4 in the V2 `MuseumExhibit` shape (three past, S4 present) with benefits, costs and a neutral compromise; verify with `src/content/exhibits/society.test.ts`.
- [x] 1.3 Add the four Humanity in 100 People indicators from World Bank World Development Indicators series; verify years, ranges and sources in the same test.

## 2. Installation

- [x] 2.1 Add the pure helpers and the selection store (`humanity-100.ts`); verify with `humanity-100.test.ts`.
- [x] 2.2 Add the accessible HTML control and export `societyInstallations` and `societySupportingInstallations`; verify typecheck and lint.

## 3. Room

- [x] 3.1 Compose the Society forum room with four exhibit zones and the 100-figure grid, and set the room's subtitle; verify the room renders and its exhibits are listed at `/rooms/society/`.

## 4. Verification

- [x] 4.1 Run `npm run lint`, `npm run typecheck`, `npm run test`, `npm run build` and the walkthrough e2e spec.
- [ ] 4.2 After the V2 foundation merges, import its types, register the installations in its indexes and check the shared ExhibitPanel shows the dossiers (TODO(integration)).
