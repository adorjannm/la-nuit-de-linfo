# Proposal

## Why

The visit now runs through the entrance and the room chain (#73, #79, #74); the atrium and the 2D gallery pages are gone. AURA's manual help still answers every page except the entrance, the Council and the Hall with the same generic line: "Step through the entrance and walk from room to room". Inside a room, the visitor asks AURA for help and is told to go where they already are. On Sources, Challenges, the field notes, GAIA-46 and the Evidence Inspector, AURA says nothing about the page.

Gallery progress cannot guide AURA yet: no page records visited exhibits or strategies since the 2D galleries were removed, and the V2 exhibit foundation that will record them is not on `main`. This change therefore uses only what is stable now: the room chain and the pages themselves.

## What Changes

- In a room (`/rooms/<room>/`), selecting **AURA** names the room and its place in the chain and the next room, with a link to continue there, and points visitors without a mouse to the exhibit buttons and room links. The room's own hint already explains dragging and floor clicks. In the last room AURA points to the Hall of Tomorrow, links to it only once it is open, and otherwise says that it opens after all six galleries.
- On Sources, Challenges, the field notes, GAIA-46 and the Evidence Inspector, selecting **AURA** explains what the page is for and what to do there. The field notes help counts the visitor's logged anomalies.
- Every other page keeps the current fallback.
- The open panel becomes more compact so that it covers less of the room: narrower (21rem), a smaller portrait and heading, and one settings row whose options describe themselves ("Silent: only when asked", "Discreet: milestones", "Guided: more tips") instead of a separate hint line. On narrow screens the panel is capped at 18rem or 45% of the viewport height.
- No automatic prompt is added. A room-entry prompt for **Guided** would need a new `CuratorEvent` type, which is a shared contract change (D1/D7); it is left for a follow-up.

AURA is D4's area. This change is made by D5 with the supervising dev's agreement and is limited to `src/features/aura/` (dialogue, component and styles), its tests and `docs/challenges/mascot.md`.

## Capabilities

### New Capabilities

- `curator-help`: what AURA answers when the visitor summons it on rooms and secondary pages.

### Modified Capabilities

None.

## Impact

- `src/features/aura/dialogue.ts`: `getManualHelp` gains room and page help. Its signature is unchanged.
- `src/features/aura/dialogue.test.ts`: tests for every room, the last room's Hall gate and each page.
- `docs/challenges/mascot.md`: jury walkthrough rows for the new help.
- `src/features/aura/aura.tsx` and `aura.module.css`: self-describing frequency options, no hint line, compact sizes.
- No change to shared types, the visitor store or routes.
