# Bring Back a Mascot from the Past: AURA

## Jury: two minutes

1. Open `/?demo=1&at=planet:item-0`. AURA is the glass launcher in the corner; select it to open her panel.
2. Slide her frequency from Silent to **Clippy mode**, walk once, then press **Mute** and reload: the choices are kept.
3. In the Planet room, go to the gate before seeing all four exhibits: she names the one you missed and offers **Take me there**.
4. Open `/?demo=1&at=hall:audit`: in the Hall she explains cyan (the 2046 on record) against amber (yours).

The full script is below. AURA is also present in the rooms as a holographic guide.

AURA is the museum's holographic curator from 2046. In the 3D tour she is the visitor's companion:
she knows which room you are in, what you have seen and what you erased, and she offers help that
saves real effort. She also knows when to be quiet, and you decide how often she speaks.

## The five requirements, and where each is met

| # | Requirement | Where |
|---|---|---|
| 1 | A distinctive, original mascot | AURA is a hologram of the museum: a glass launcher with a breathing light, a projected portrait, and a flare when she has something to say. Her tone is a calm curator's, one line at a time. `src/features/aura/aura.module.css`, `portrait.tsx` |
| 2 | Responds to at least three contexts | Six situations, read from the tour store: entering a room for the first time; reaching the gate before seeing all four exhibits; trying the sealed exit; standing still for 45 s; after an erasure (which other rooms feel it); entering the Hall (cyan against amber) and the shop (the guestbook). `src/features/tour/mascot/tour-mascot-bridge.tsx` |
| 3 | An intervention with a concrete benefit | At the gate she names the exhibit you have not seen and offers **Take me there**, which walks you to it: erasing is final, so she prevents an uninformed choice. At the sealed exit, **Show me the four** opens the decision directly. When idle, **Take me there** walks to the nearest unseen exhibit. |
| 4 | User control | The launcher is the minimised state (the panel's **–** minimises her). **Mute** silences everything automatic. A slider from quiet to chatty: Silent, Discreet, Guided, Chatty, and **Clippy mode**, a deliberate joke about 1997 that comments on every step and re-opens herself. All remembered in localStorage. On the tour her automatic lines are a compact bubble beside the launcher that leaves after nine seconds (it waits while hovered or focused); the settings open only when you select the launcher; on the title screen she stays minimised; while a dialog is open she holds her line and shows an unread dot. |
| 5 | Accessible | Every control is a native button or range input, reachable by keyboard; Escape minimises; every message is also announced in a polite live region; nothing relies on sound; the breathing light and the flare stop under `prefers-reduced-motion` and when muted. She never pops up over an open modal dialog. |

## Two-minute demo script (in the tour at `/`)

1. **0:00** Start the visit. AURA greets you and offers **Take me there** to the lobby hologram.
2. **0:15** Walk through the door to Planet (Places: "Door to Planet"): she sums the room up in one line.
3. **0:30** Walk to exhibit 1, then straight to the gate. She stops you: "You have not seen ... Erasing is final." Press **Take me there**: the visitor walks to the missing piece.
4. **0:50** Try the sealed exit: she explains the rule and offers **Show me the four**.
5. **1:05** Erase an exhibit: she names the other rooms that will feel it, without numbers.
6. **1:20** Jump to the Hall (`/?demo=1&at=hall:entry`): cyan is the 2046 on record, amber is yours.
7. **1:35** Open her panel, slide to **Clippy mode**, walk once: she comments on every step; minimise her and she comes back on her own. Slide back to Discreet, press **Mute**: she goes quiet. Reload: the choices are kept.

Frequency stops: **Silent** (only on request) · **Discreet** (milestones and warnings that prevent a
mistake) · **Guided** (adds a tip per room) · **Chatty** (tips twice as often) · **Clippy mode**.
