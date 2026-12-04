# Glitch in the Matrix: what does not add up

## Jury: two minutes

1. Open `/?demo=1&at=planet:item-0`. On the left edge, open the quiet **Anomalies 0 / 5** button: the visitor's notebook with five leads.
2. Look around the room for something that does not add up, and click it; or, with the keyboard, choose **Report what you noticed** in the notebook and pick the true statement.
3. Each lead becomes specific once you have been in its room; use the **Places** list to visit other rooms.

The solutions follow, after the spoiler warning.

> **Spoiler warning.** This document contains the solutions. Please read it only after you have looked for the anomalies yourself.

## Overview

The visitor of Museum 2046 has come back from 2046 with fading memories, and erases achievements from history as they walk. A reality that is being edited shows seams. We hid **5 inconsistencies** in the 3D museum. Each is subtle (static, small, close to the colours of the room), fair once noticed, and tells part of the story.

The investigation: a quiet **"Anomalies 0 / 5"** button on the left edge of the screen opens the visitor's notebook. Each anomaly starts as a vague lead; once the visitor has been in its room the lead becomes specific. An anomaly is logged by clicking it in 3D (pointer cursor on hover, drags ignored) or, for keyboard and screen-reader users, by choosing "Report what you noticed" in the notebook and picking the one true statement out of three. A `role="status"` line confirms each find. Progress is saved with the visit. Finding all five reveals a short ending that ties them together.

Code: `src/features/tour/glitches/glitches.ts` (definitions, lead unlocking, answer checking, unit tests beside it), `glitch-notebook.tsx` (the notebook), `src/features/tour/extras/glitches.tsx` (the 3D anomalies).

## The five anomalies

| # | Anomaly | Form | Where | How to see it |
|---|---|---|---|---|
| 1 | The lobby is dated 2046 | Contradiction in displayed information | Entrance (lobby) | From the "Lobby" waypoint, turn to the left wall near the entry: a dark brass plate reads "4 · XII · 2046". |
| 2 | Eight galleries, seven rooms | Contradiction in displayed information | Entrance, far wall | From the "Lobby" waypoint look past the hologram at the gallery door: the brass sign to its right reads "Galleries 1–8 →". The museum has seven themed rooms. |
| 3 | An exhibit from 2031 | Visual / narrative inconsistency | Planet room | Between bays 1 and 3 on the left wall (Exhibit 1 and Exhibit 3 waypoints), the floor shows the faint outline of a fifth plinth and a small brass plaque "2031". |
| 4 | A shadow with nothing to cast it | Unsettling element | Culture room | From the room entrance or the bay waypoints, on the floor right of the centre aisle, halfway between the bays: a soft round shadow; nothing stands above it. |
| 5 | Someone signed before you | Unsettling / narrative | Gift shop | At the "Guestbook" waypoint, on the wall just to the left of the guestbook (towards the exit): a pinned note "I came back again. — you, <tomorrow's date>". |

## Intention of each

1. **The lobby is dated 2046.** Today's day and month, twenty years on. The building still keeps the time the visitor came from: the first hint that the visitor, not the museum, is out of place.
2. **Eight galleries.** In the 2046 the visitor witnessed there was an eighth room. Someone erased it before the visitor did: erasing has consequences, and the visitor is not the first.
3. **The 2031 plaque.** An achievement that has not happened yet. The museum remembers the future; the empty outline asks the visitor to protect the conditions that would let it happen.
4. **The shadow.** Erased things leave their shadow for a while: history takes time to forget. It mirrors the erased exhibits the visitor leaves behind at each gate.
5. **The note.** Dated tomorrow, in the visitor's own words: the visit is a loop, and the visitor keeps leaving themselves a warning.

Ending (all five found): the date, the missing room, the exhibit to come, the shadow of what is gone, the note you keep leaving: you did not only bring memories back, you brought the future with you, and it is still leaking through.

## Accessibility

Everything is static (no flicker, so `reducedMotion` is respected by construction) and drawn with unlit materials. The whole investigation can be completed by keyboard: Tab to the "Anomalies" button, open the notebook, choose "Report what you noticed" on an unlocked lead, pick the true statement. Escape closes the notebook.
