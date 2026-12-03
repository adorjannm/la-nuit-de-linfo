# Bug dans la matrice: the corrupted archive

> **Spoilers.** These steps give away every anomaly. The full write-up (project, anomaly count, description, location and narrative intent of each) is in the README section [Bug dans la matrice](../../README.md#bug-dans-la-matrice).

**Where:**
- The anomalies are in `/museum/planet/`, `/museum/` and `/council/`.
- The investigation page is `/archive/`, linked as *Field notes* in every page footer.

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
4. **Floor plan.** On the same page, look at the Hall of Tomorrow on the floor plan. Under its lock it says *You were here*. Select it.
   - AURA comments on each find in Discreet (the default) and Guided modes, here with *Someone was here before you* and a link, *Open your field notes*.
   - AURA waits 8 seconds between unprompted lines, so a find made right after another of its lines gets no comment.
5. **Ledger.** Open *Council* in the header. Under the *Credits spent* meter it says *Ledger certified · 3 December 2047*. Select it. The credits do not change.
6. Return to `/archive/`. It reads *4 of 4 fragments restored*, every card shows what was wrong, and the closing note *A note in your own hand* appears.
7. Reload the page. Every find is still there.
8. **Typed answers.** Start again with a fresh visit: use *Start a new visit* → *Clear progress* on the entrance page, or a private window.
   1. In `/archive/`, type *Hall of Tomorrow* in card 4. It is refused with a message, because naming the room is not enough.
   2. Type *vous étiez ici* instead. The card is restored and its text receives focus.
   3. Other accepted answers include *dix-huit cent quarante-six*, *it runs backwards* and *2047*.

## Accessibility

- **Keyboard.** Every anomaly is a button in the tab order with the site's focus ring. Enter or Space logs it.
- **Screen readers.** Results are announced through polite status lines. The clock's accessible name stays *Archive clock*, and its time can be read without being announced every second. A restored card's text receives focus.
- **Stop control.** Selecting the clock stops it (WCAG 2.2.2), and it stays stopped after a reload.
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
  - clues that never contain answers;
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
- the misfiled plaque logged by keyboard, with the exhibit kept open;
- the clock counting backwards second by second, stopping at 20:46:00 and staying stopped after a reload;
- the floor plan marker, gone once the Hall opens;
- the ledger stamp, leaving credits unchanged;
- typed answers in English and French, with a wrong answer refused;
- the closing note at 4 of 4;
- AURA's reaction in Discreet mode, with its link to the field notes.

## Known limitations

- *Start a new visit* also clears the field notes, but its confirmation text does not say so.
- `/challenges` is still a placeholder. The field notes are reachable from every page footer.
