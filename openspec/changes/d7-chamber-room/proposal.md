# Proposal: the Decision Chamber as a walkable room

## Why

After the six galleries the visitor walks through Exploration's last doorway and lands on a flat page (`/council/`). The rest of the visit is one continuous walk. The chamber should be a room the visitor walks into: a book in the middle of the room holds the timeline, and opening it opens the erasure form.

## What changes

- A seventh walkable room, `chamber` (`/rooms/chamber/`), after Exploration in the room chain: Exploration's next doorway joins it with the usual continuous doorway walk, and its own next doorway leads to the Hall of Tomorrow.
- In the middle of the room, an open book on a lectern is the room's one exhibit. On entering, the visitor walks to it by themselves, and arriving opens the existing Decision Chamber form in a modal dialog; closing the dialog leaves the visitor at the book, and a button reopens it.
- Entering the chamber room does not count as visiting a gallery. The form keeps its gate: before all six rooms are entered it lists the missing rooms.
- `/council/` stays as the direct, flat version of the same form (direct URL, Hall link, accessible fallback). AURA's "Open the Decision Chamber" leads to the room.
- A room exhibit may declare a `dialog`: content shown in a modal when the visitor arrives at it.

## Impact

- D7: `src/features/walkthrough/rooms/chamber.tsx` (new), `decision-chamber.tsx` (dialog variant), tests.
- Cross-owner, small: `rooms/chain.ts`, `rooms/index.ts`, `rooms/types.ts`, `rooms-experience.tsx` (D3/D4), `components/ui/dialog.tsx` (D2, optional wide size), AURA's chamber link (D4).
- No contract change to domain types or persisted state.
