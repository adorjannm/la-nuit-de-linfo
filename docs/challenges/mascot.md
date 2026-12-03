# Faire revenir une mascotte d’antan

AURA is the Adaptive Universal Research Archivist, Museum 2046’s fictional curator. The original SVG portrait is drawn in `src/features/aura/portrait.tsx` and uses the repository’s MIT license. Its projection effect is a single CSS scan and it uses no audio. The dialogue is scripted in English and uses the current route, exhibit events and validated visitor progress. [Official CESI Arras challenge brief](https://www.nuitdelinfo.com/defis/01a21535-bf5f-7f01-a633-6e0c4f96e38a)

## Jury walkthrough

| What to do | What AURA does |
|---|---|
| Open the museum entrance in a fresh browser session. | Welcomes you and offers a shortcut to the atrium. |
| Set **AURA frequency** to **Guided**, wait eight seconds after the welcome, then go to the atrium and open The Planet. | Introduces the gallery and explains which actions complete it. |
| In a completed visit, open the Hall of Tomorrow. | Explains what the six personalized artifacts represent and links to the letter. |
| With the Hall still locked, open its URL and select **AURA**. | Shows how many galleries you’ve completed and links back to the atrium. |
| On the Council page, select **AURA**. | Shows your remaining credits and explains the five-credit increment. |

Once the gallery and Council UI integrations are in place, **Guided** gives a different suggestion when each past, present and future exhibit opens. An over-budget allocation gives a correction in **Discreet** and **Guided**. Completing a gallery offers a shortcut to the next gallery selection. Completing the sixth announces the Hall unlock.

Automatic prompts share an eight-second minimum interval on client-side navigation. AURA suppresses consecutive identical tips and drops automatic prompts during that interval. You can dismiss and summon at any time. If an interaction tip was suppressed, opening AURA manually on the same page can still show it.

## Frequency and accessibility

1. Open AURA and choose **Silent**. Reload the entrance, then open a gallery. The panel should stay closed until you select **AURA**. Open it and confirm the selector still reads **Silent**.
2. Select **Discreet** and reload a gallery. Entry guidance stays quiet. Reload the entrance to see the welcome. Select **Guided** and reload a gallery to see its entry guidance.
3. Use **Tab** to focus **AURA** and **Enter** to open it. Tab to **Dismiss AURA**, the advice shortcut when available, and the frequency selector. Press **Escape** from inside AURA. The launcher should regain focus. When AURA appears automatically, focus should stay on the page.
4. With a screen reader, listen for a single polite announcement when a prompt appears. Change the frequency while the panel stays open and check that the unchanged tip is not repeated.
5. Enable reduced motion, reload and open AURA. The portrait stays visible and static. Repeat on a touch viewport, including opening, changing the setting and dismissing.
6. With local storage blocked, change the setting and verify AURA works in the current visit and explains that saving is unavailable.

Run `npm run check` and `npm run test:e2e` to validate the static export. The browser test for the unlocked Hall seeds the same validated progress the finished gallery flow will save. That lets it verify the Hall reaction while gallery and Council screens are still being implemented.

## Integration with D3 and D7

The root layout mounts AURA once. AURA handles entrance, gallery entry and Hall entry from the active route. It derives gallery completion and the Hall unlock from transitions in the hydrated visitor store.

Call the existing typed event API from client code for the actions only the feature owner can observe:

```ts
import { emitCuratorEvent } from '@/features/aura/events';

// D3: in the shared action that opens the actual exhibit detail.
emitCuratorEvent({ type: 'exhibit-open', galleryId, station });

// D3 / D7: after an allocation attempt fails because it exceeds the budget.
emitCuratorEvent({ type: 'insufficient-credits', galleryId });
```

For D3, use the same action for the spatial and accessible gallery controls. For D7, pass the affected gallery ID for the rejected allocation. A D3 or D7 flow that already emits route or completion events can use the root-owned triggers instead. The integration points above are ready for owner review.
