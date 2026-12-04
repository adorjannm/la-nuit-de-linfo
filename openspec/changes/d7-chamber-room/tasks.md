# Tasks

## 1. Room chain

- [x] 1.1 Add `chamber` to `ROOM_IDS` after the six galleries, with its `ROOM_INFO`; the last room's next doorway leads to the Hall again. Add `isGalleryRoom`. Verify with `chain.test.ts`.
- [x] 1.2 Record a gallery visit only for gallery rooms (`rooms-experience.tsx`). Verify with the entrance e2e walk.

## 2. The chamber room

- [x] 2.1 `rooms/chamber.tsx`: a dark round chamber, six accent lights (one per gallery) around a dais, a lectern with an open, softly glowing book; original geometry only. One exhibit, `book`. Register it in `rooms/index.ts`. Verify in the browser at `/rooms/chamber/`.
- [x] 2.2 `RoomExhibit.dialog`: content opened in a modal on arrival; the exhibit prompt shows a button to reopen it. `Dialog` gains an optional wide size. Verify by keyboard: Walk to the book, Escape, reopen.
- [x] 2.4 `RoomDefinition.autoVisit`: on entering the chamber (entrance view or doorway arrival, once the scene has loaded) the visitor walks to the book by themselves and the form opens on arrival. Verify the WebGL doorway walk from Exploration and a direct load on the dev server, and the no-WebGL e2e.
- [x] 2.5 `Dialog` ignores a stale `close` event after a remount reopened it (development StrictMode closed the book right after opening it). Verify on the dev server.
- [x] 2.3 `DecisionChamber` dialog variant: no page heading or back link, same form and gate. Verify the form works inside the dialog.

## 3. Links and tests

- [x] 3.1 AURA's "Open the Decision Chamber" leads to the room. Update `dialogue.test.ts` if needed.
- [x] 3.2 e2e: entrance walk ends in the chamber room; without WebGL, walking to the book opens the dialog with 24 radios; Escape closes; reopen keeps choices; the chamber's next doorway is the Hall. Run `npm run check` and the affected e2e specs.
