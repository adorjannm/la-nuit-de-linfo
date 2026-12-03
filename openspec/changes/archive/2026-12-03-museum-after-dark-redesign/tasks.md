# Tasks

## 1. Surfaces and shared shell

- [x] 1.1 Add the semantic surface tokens and gallery wall colours to `globals.css`, with contrast checked by script against WCAG AA on every surface (ratios recorded in the file header)
- [x] 1.2 Render the header and footer once from the root layout, hide the header on the entrance, and remove page-level copies; verify each route shows one header and one footer
- [x] 1.3 Paint width-limited pages edge to edge without horizontal overflow; verify with the overflow script at 390 px and 1440 px on every route

## 2. Spaces

- [x] 2.1 Redraw the entrance facade with the inscription in the frieze; verify at desktop and phone widths that the name fits the frieze
- [x] 2.2 Paint the floor plan in wall colours, light completed rooms and show the Hall sealed or open; verify with seeded states at 2 of 6 and 6 of 6 and the atrium e2e tests
- [x] 2.3 Restyle the gallery as a lit room with framed stations and labels, label the 2046 station as a possible scenario, and keep dialogs on paper; verify the gallery e2e tests pass and the Planet archive intake reads as a paper card
- [x] 2.4 Restyle the Council, the sealed Hall (seal with one segment per completed gallery and progressbar values), the open Hall and the letter; verify with seeded states and the future e2e tests
- [x] 2.5 Show unpublished galleries as being installed and hide owner notes outside development; verify the exported HTML has no owner note

## 3. Integration

- [x] 3.1 Merge main and keep D2's typography (Cormorant Garamond with the platform sans); verify lint, typecheck, unit tests, the static build and the full e2e suite on desktop and Pixel 7

## Workflow follow-up

- After merge, archive this change with `openspec-archive-change` so `openspec/specs/museum-presentation` becomes the current spec.
