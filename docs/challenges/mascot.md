# Faire revenir une mascotte d’antan

AURA is the Adaptive Universal Research Archivist, Museum 2046’s fictional curator. The original SVG portrait is drawn in `src/features/aura/portrait.tsx` and uses the repository’s MIT license. Its projection effect is a single CSS scan and it uses no audio. The dialogue is scripted in English and uses the current route, exhibit events and validated visitor progress. [Official CESI Arras challenge brief](https://www.nuitdelinfo.com/defis/01a21535-bf5f-7f01-a633-6e0c4f96e38a)

## Jury walkthrough

| What to do | What AURA does |
|---|---|
| Open the museum entrance in a fresh browser session. | Welcomes you and offers a shortcut to the atrium. |
| Set **AURA frequency** to **Guided**, wait eight seconds after the welcome, then go to the atrium and open The Planet. | Introduces the gallery and explains which actions complete it. |
| In a completed visit (six erasures confirmed), open the Hall of Tomorrow. | Explains that the Hall shows the 2046 your six erasures made, invites you to reveal AURA’s original future, and links to the letter. |
| With the Hall still locked, open its URL and select **AURA**. | Shows how many galleries you’ve completed and links back to the atrium, or, once all six are visited, links to the Decision Chamber. |
| Open the Decision Chamber (header) before visiting every gallery and select **AURA**. | Explains that the chamber opens after the past and present exhibits of all six galleries. |
| After visiting all six, erase one item in the Decision Chamber and select **AURA**. | Explains the rule (one erasure per gallery; its benefits and costs both disappear), how many galleries are chosen and which are still missing. |

Completing a gallery offers a shortcut to the next gallery selection. Completing the sixth announces that the Decision Chamber is open and links to it. Once D3 adds the exhibit-open hook, **Guided** can also give a different suggestion for each past, present and future exhibit.

Automatic prompts share an eight-second minimum interval on client-side navigation. AURA suppresses consecutive identical tips and drops automatic prompts during that interval. You can dismiss and summon at any time. If an interaction tip was suppressed, opening AURA manually on the same page can still show it.

## Frequency and accessibility

1. Open AURA and choose **Silent**. Reload the entrance, then open a gallery. The panel should stay closed until you select **AURA**. Open it and confirm the selector still reads **Silent**.
2. Select **Discreet** and reload a gallery. Entry guidance stays quiet. Reload the entrance to see the welcome. Select **Guided** and reload a gallery to see its entry guidance.
3. Use **Tab** to focus **AURA** and **Enter** to open it. Tab to **Dismiss AURA**, the advice shortcut when available, and the frequency selector. Press **Escape** from inside AURA. The launcher should regain focus. When AURA appears automatically, focus should stay on the page.
4. With a screen reader, listen for a single polite announcement when a prompt appears. Change the frequency while the panel stays open and check that the unchanged tip is not repeated.
5. Enable reduced motion, reload and open AURA. The portrait stays visible and static. Repeat on a touch viewport, including opening, changing the setting and dismissing.
6. With local storage blocked, change the setting and verify AURA works in the current visit and explains that saving is unavailable.

Run `npm run check` and `npm run test:e2e` to validate the static export. The AURA browser test seeds five visited galleries, opens The Planet's present exhibit to complete the sixth, checks that AURA announces and links the Decision Chamber, then seeds six confirmed erasures and checks AURA's greeting in the Hall.

## Integration with D3 and D7

The root layout mounts AURA once. AURA handles entrance, gallery entry and Hall entry from the active route. It derives gallery completion and the Hall unlock from transitions in the hydrated visitor store.

D3 can use the typed event API from the client action that opens the actual exhibit detail:

```ts
import { emitCuratorEvent } from '@/features/aura/events';

emitCuratorEvent({ type: 'exhibit-open', galleryId, station });
```

Use the same action for spatial and accessible gallery controls. AURA already handles route and completion reactions through the root layout.
