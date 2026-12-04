# Faire revenir une mascotte d’antan

AURA is the Adaptive Universal Research Archivist, Museum 2046’s fictional curator. The original SVG portrait is drawn in `src/features/aura/portrait.tsx` and uses the repository’s MIT license. Its projection effect is a single CSS scan and it uses no audio. The dialogue is scripted in English and uses the current route, exhibit events and validated visitor progress. [Official CESI Arras challenge brief](https://www.nuitdelinfo.com/defis/01a21535-bf5f-7f01-a633-6e0c4f96e38a)

## Jury walkthrough

| What to do | What AURA does |
|---|---|
| Open the museum entrance in a fresh browser session. | Welcomes you and offers a shortcut to the first room, *Go to the first room*. |
| In a completed visit, open the Hall of Tomorrow. | Explains what the six personalized artifacts represent and links to the letter. |
| With the Hall still locked, open its URL and select **AURA**. | Shows how many galleries you’ve completed and links to the first room. |
| Walk into the Society room and select **AURA**. | Names the room (2 of 6) and the next one, points visitors without a mouse to the exhibit buttons and room links, and offers *Continue to Health*. |
| In the last room, Exploration, select **AURA**. | Says the Hall of Tomorrow lies beyond the next doorway, and how many of the six galleries are complete until it opens. Once it is open, links to it. |
| On Sources, Challenges, the field notes, GAIA-46 or the Evidence Inspector, select **AURA**. | Explains what the page is for. On the field notes it counts the anomalies you’ve logged. |
| On the Council page, select **AURA**. | Shows your remaining credits and explains the five-credit increment. |
| In the Council, assign all 100 credits to one gallery and try adding five to another. | Explains how to free credits for the gallery whose allocation was rejected. |

Completing a gallery suggests walking on through the next doorway. Galleries cannot be completed while their exhibits move into the rooms (#74), so this and the gallery introduction are covered by unit tests for now (`TODO(integration)`). Completing the sixth announces the Hall unlock. Once D3 adds the exhibit-open hook, **Guided** can also give a different suggestion for each past, present and future exhibit.

Automatic prompts share an eight-second minimum interval on client-side navigation. AURA suppresses consecutive identical tips and drops automatic prompts during that interval. You can dismiss and summon at any time. If an interaction tip was suppressed, opening AURA manually on the same page can still show it.

## Frequency and accessibility

1. Open AURA and choose **Silent**. Reload the entrance, then open a gallery. The panel should stay closed until you select **AURA**. Open it and confirm the selector still reads **Silent**.
2. Select **Discreet** and reload a gallery. Entry guidance stays quiet. Reload the entrance to see the welcome. Select **Guided** and reload a gallery to see its entry guidance.
3. Use **Tab** to focus **AURA** and **Enter** to open it. Tab to **Dismiss AURA**, the advice shortcut when available, and the frequency selector. Press **Escape** from inside AURA. The launcher should regain focus. When AURA appears automatically, focus should stay on the page.
4. With a screen reader, listen for a single polite announcement when a prompt appears. Change the frequency while the panel stays open and check that the unchanged tip is not repeated.
5. Enable reduced motion, reload and open AURA. The portrait stays visible and static. Repeat on a touch viewport, including opening, changing the setting and dismissing.
6. With local storage blocked, change the setting and verify AURA works in the current visit and explains that saving is unavailable.

Run `npm run check` and `npm run test:e2e` to validate the static export. The Hall browser test seeds five completed galleries, confirms the last strategy through the Planet decision chamber, and follows AURA’s link to the Hall.

## Integration with D3 and D7

The root layout mounts AURA once. AURA handles entrance, gallery entry and Hall entry from the active route. It derives gallery completion and the Hall unlock from transitions in the hydrated visitor store.

AURA already receives rejected allocations from the Council. D3 can use the typed event API from the client action that opens the actual exhibit detail:

```ts
import { emitCuratorEvent } from '@/features/aura/events';

emitCuratorEvent({ type: 'exhibit-open', galleryId, station });
```

Use the same action for spatial and accessible gallery controls. AURA already handles route and completion reactions through the root layout.
