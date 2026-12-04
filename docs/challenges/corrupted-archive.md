# Bug dans la matrice: the corrupted archive

> **Spoilers.** These steps give away every anomaly. The full write-up (project, anomaly count, description, location and narrative intent of each) is in the README section [Bug dans la matrice](../../README.md#bug-dans-la-matrice).

> **Being re-homed (#74).** The 2D atrium and gallery pages were removed when the museum became a walk from the entrance through the rooms. Three of the four faults (the plaque, the archive clock and the floor plan) lived on those pages and are not placed yet: their cards in `/archive/` point at the Planet room meanwhile, and their browser tests are marked `fixme`. The Council ledger (step 5) and typed answers (step 8) work today. `TODO(integration)`: place the three faults in the rooms, then restore steps 2–4.

**Where:**
- The anomalies were in the Planet gallery, the atrium and `/council/`. Only the Council one is reachable today.
- The investigation page is `/archive/`. It is linked as *Field notes* in the footer of every page and from the challenges page entry. Each find's confirmation line links to it too, except on the floor plan.

**Code:**
- `src/features/challenges/archive/`: the anomaly records and pure logic, each with unit tests, plus `spots.tsx` and `field-notes.tsx`.
- The page route is `src/app/archive/`.
- The browser tests are in `src/tests/e2e/archive.spec.ts`.

## Story

The museum's archive came back from 2046, and it did not travel well. Four details in rooms the visitor already uses no longer add up. The visitor logs each one in their field notes, either by selecting it where it appears or by typing what they noticed. With all four logged, a closing note reveals who wrote the field notes: the visitor, in 2047, a year after this visit.

## Demo steps for the jury

1. Open `/archive/` from *Field notes* in the footer. It reads *0 of 4 fragments restored* and shows four cards. Each card has a clue, a *Visit …* link, a hint and an answer box.
2. **Plaque.** Follow *Visit The Planet*.
   1. Open the **Past** station. The plaque's last line reads *Archive no. 2046.PL.01*.
   2. Close it and open the **Present** station. This plaque reads *Archive no. 1846.PL.02*.
   3. Select that number: click it, or Tab to it and press Enter. The line below it says *Logged in your field notes.* and the number gains a ✦. The exhibit stays open.
3. **Clock.** Go to the atrium (*Atrium* in the header) and watch the *Archive clock* under *Your visit*. It counts backwards from your local time. Select it and it stops at 20:46:00.
4. **Floor plan.** On the same page, look at the Hall of Tomorrow on the floor plan. Under its lock it says *You were here*. Select it, and the marker gains a ✦.
   - The marker shows only while the Hall is locked, so do this before completing all six galleries.
   - The plan has no room for a sentence, so the confirmation is read to screen readers only.
   - AURA comments on each find in Discreet (the default) and Guided modes, here with *Someone was here before you* and a link, *Open your field notes*.
   - AURA waits 8 seconds between unprompted lines, so a find made right after another of its lines gets no comment.
5. **Ledger.** Open `/council/` (the last doorway of the Exploration room, or *Open the Decision Chamber* in the sealed Hall). Under its introduction it says *Ledger certified · 3 December 2047*. Select it. Your choices do not change.
6. Return to `/archive/`. It reads *4 of 4 fragments restored*, every card shows what was wrong, and the closing note *A note in your own hand* appears.
7. Reload the page. Every find is still there.
8. **Typed answers.** Start again with a fresh visit: open a private window, or clear this site's data in the browser.
   1. In `/archive/`, type *Hall of Tomorrow* in card 4. It is refused with a message, because naming the room is not enough.
   2. Type *vous étiez ici* instead. The card is restored and its text receives focus.
   3. Other accepted answers include *dix-huit cent quarante-six*, *it runs backwards* and *2047*.

## Accessibility

- **Keyboard.** Every anomaly is a button in the tab order with the site's focus ring. Enter or Space logs it.
- **Screen readers.** Results are announced through polite status lines, and the field notes announce a repeated wrong answer again. The clock's accessible name stays *Archive clock*, and its time is read right after it without being announced every second. A restored card's text receives focus.
- **Clock.** Selecting the clock stops it, and it stays stopped after a reload. Nothing on screen says so, to keep the anomaly discreet, so we do not claim it as a WCAG 2.2.2 stop control.
- **Mobile.** The floor plan's Hall cell fits its marker at 372 px wide (checked in a browser). The e2e spec runs on a Pixel 7 profile.

## Privacy and storage

Finds are stored only in this browser, as IDs in `foundAnomalies` under the `localStorage` key `museum2046:visitor:v1`. The IDs name places, not answers, and nothing is sent anywhere. If the browser blocks storage, the field notes say so, and finds last until the page is closed or reloaded.

## Tests

`npm run test` (Vitest) covers:
- **answer matching:** case, accents, punctuation, whole words, English and French, a length cap, and the room's name alone refused;
- **archive numbers:** exactly one misfiled plaque, and its own code for every gallery;
- **anomaly records:**
  - unique IDs that name places;
  - every listed answer accepted for its own anomaly;
  - clues, hints and questions that never contain answers;
  - natural phrasings accepted and near misses refused;
  - one AURA line per anomaly;
  - links that work before the visit is complete;
- **the backwards clock:**
  - a placeholder on the server;
  - wrapping past midnight;
  - no timer while the tab is hidden, then catching up;
  - cleanup after the last subscriber;
- **logging:** waits for stored progress, logs once and notifies AURA once, without touching progress or budget;
- **AURA:** its own line for each find in Discreet mode, none in Silent.

`npm run test:e2e` (Playwright, Chromium desktop and Pixel 7) runs `archive.spec.ts`:
- the misfiled plaque logged by keyboard, with the exhibit kept open, and the same line height and cursor as an ordinary plaque;
- the clock, the ledger stamp and the floor plan marker in the colour and type of the text they imitate;
- the clock's time read before its status line;
- the clock counting backwards second by second, stopping at 20:46:00 and staying stopped after a reload;
- the floor plan marker, with the plan's arrow cursor and a confirmation for screen readers only, gone once the Hall opens;
- the ledger stamp, leaving credits unchanged;
- typed answers in English and French, with a wrong answer refused and announced again when repeated;
- the closing note at 4 of 4;
- AURA's reaction in Discreet mode, with its link to the field notes.

## Known limitations

- *Start a new visit* also clears the field notes, but its confirmation text does not say so.
- The floor plan marker shows only while the Hall of Tomorrow is locked. A visitor who completes all six galleries first can no longer find anomaly 4 in the museum, and has to start over to see it.
