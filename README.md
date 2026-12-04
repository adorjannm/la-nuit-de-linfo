# MUSEUM 2046

MUSEUM 2046 is a museum of human achievements from 2006 to 2046 that you walk through in your browser, in first person. Seven themed rooms hold four real achievements each, and at every gate you erase one of the four, so the museum can show you what that choice costs. In the Hall of Tomorrow it compares the 2046 the traveller witnessed with the 2046 you made. Both 2046s are fiction and labelled so; the 2006–2026 exhibits are real and sourced.

Built for La Nuit de l'Info 2026 by Team Mekk & Co. The current description of the product is [`docs/emergency/PLAN.md`](docs/emergency/PLAN.md).

## How to visit

Open the live site: https://la-nuit-de-linfo-two.vercel.app/ (no account, and nothing is sent anywhere).

- **Mouse:** select a glowing marker on the floor, or an exhibit, and you walk there. Drag to look around.
- **Touch:** tap a marker or an exhibit. Drag to look.
- **Keyboard:** Tab to the controls, and use the arrow keys to turn your head.
- **Places:** the Places list at the bottom left is the accessible way to walk. It lists every stop in the building and takes you there, with no pointing needed.
- **Sound** is optional and can be turned off.
- **No WebGL:** if the browser cannot draw the 3D scene, the museum still works as a text version with the same content and the same decisions.

## The ten rooms, in order

1. **Entrance:** a tall hologram explains what the museum is, how to move and what the gates ask.
2. **Planet** (Where we live): four achievements for the climate and nature.
3. **Society** (How we live together): four achievements for how people connect and share.
4. **Health** (How we live better): four medical advances.
5. **Technology** (What we create): four inventions that changed daily life.
6. **Culture** (Who we are): four moments of music, film, museums and heritage.
7. **Exploration** (Where we go next): four steps into space and fundamental science.
8. **Sports** (The essence of life): four records and turning points in sport.
9. **Hall of Tomorrow:** the one bright room, with a stele per topic comparing the witnessed 2046 and your 2046, and an audit desk that explains the arithmetic.
10. **Gift shop:** souvenirs from your own 2046, a guestbook, and the exit.

## Jury entry points

Team Mekk & Co. is registered for five partner challenges. Each link below opens the live tour at the right place (`demo=1` unlocks every room so a juror can go straight there).

| Challenge | What we built | Where to see it | Document for the jury |
|---|---|---|---|
| Bring Back a Mascot from the Past | AURA, the museum's holographic curator. She reacts to what you do, offers help that saves effort, and you choose how often she speaks | On every screen of the tour: the launcher at the bottom right. [Open the tour](https://la-nuit-de-linfo-two.vercel.app/?demo=1) | [`docs/challenges/mascot.md`](docs/challenges/mascot.md) |
| Ctrl+Alt+Lab | GAIA-46, a simulated street sensor for heat, humidity and fine particles, shown as a wall-mounted unit with a live panel | In the Planet room: open Places and select "GAIA-46 sensor". [Open the Planet room](https://la-nuit-de-linfo-two.vercel.app/?demo=1&at=planet:item-0) | [`docs/challenges/ctrl-alt-lab.md`](docs/challenges/ctrl-alt-lab.md) |
| Glitch in the Matrix | Glitches placed inside the 3D museum for visitors to find | Anywhere in the tour. [Open the tour](https://la-nuit-de-linfo-two.vercel.app/?demo=1) | [`docs/challenges/glitch-in-the-matrix.md`](docs/challenges/glitch-in-the-matrix.md). **Spoiler warning:** it gives away every answer. Read it only after you have looked for the glitches yourself. This README does not describe any of them. |
| Data Detective | The audit desk, which rebuilds the 2046 index shown on the steles, flags an inconsistent copy and a duplicated entry, and logs each decision with a reason | In the Hall of Tomorrow, at the audit desk. [Open the desk](https://la-nuit-de-linfo-two.vercel.app/?demo=1&at=hall:audit) | [`docs/challenges/data-detective.md`](docs/challenges/data-detective.md) |
| GreenSkill | `greenskill-analyser`, a Claude skill that finds wasteful code, fixes the most valuable case and measures before and after | Not in the website: it runs in Claude Code. The skill is in [`.claude/skills/greenskill-analyser/`](.claude/skills/greenskill-analyser/) | [`docs/challenges/greenskill.md`](docs/challenges/greenskill.md) |

All jury documents are indexed in [`docs/challenges/README.md`](docs/challenges/README.md). The jury hub at [`/challenges/`](https://la-nuit-de-linfo-two.vercel.app/challenges/) lists the same five entries with the official briefs; its source is `src/features/challenges/challenge-entries.ts`.

## Setup

Node 24.15+ (`.nvmrc`). Install from the lockfile.

```bash
npm ci
npx playwright install chromium   # once, for e2e
npm run dev                       # http://localhost:3000
```

| Command | Purpose |
|---|---|
| `npm run dev` | Dev server |
| `npm run lint` | `eslint .` |
| `npm run typecheck` | `next typegen && tsc --noEmit` |
| `npm run test` | Vitest unit tests (`src/**/*.test.ts`) |
| `npm run build` | Static export to `out/`, then `scripts/normalize-export-segments.mjs` |
| `npm run preview` | Serve `out/` on http://localhost:4173 |
| `npm run test:e2e` | Playwright (Chromium desktop and mobile) against `out/`; run `build` first |
| `npm run check` | lint, typecheck, test, build (the CI gate) |
| `npm run credits` | Regenerate `ASSET_CREDITS.md` from `src/content/assets.ts` (tests fail while it is stale) |

Debug parameters for the tour: `?at=<room>:<waypoint>` jumps to a place, `?demo=1` pre-decides every room, `?q=high|low` forces the quality tier. Example: `/?demo=1&at=hall:core&q=high`.

## Tech

- Next.js 16 App Router as a static export (`out/`), deployed on Vercel. No backend, accounts, database or runtime AI.
- React Three Fiber, drei and three.js for the scene; zustand for the one store; the HUD is plain HTML over the canvas.
- Everything is procedural: no downloaded models, images or sounds. Geometry, canvas textures, shaders and WebAudio are written in this repository. The only third-party file is the Bricolage Grotesque font, credited in [ASSET_CREDITS.md](ASSET_CREDITS.md).
- The tour lives in `src/features/tour/`. Plan, architecture and art direction: [`docs/emergency/PLAN.md`](docs/emergency/PLAN.md).

## How the night was run

The final hours were run from GitHub issues. Each issue got its own branch (`lme/<issue>-<slug>`) in its own worktree, and each branch came back as a reviewed pull request into `last_minute_emergency`. File ownership was strict, so parallel branches did not conflict.

## The older six-gallery site

The first version of the museum, six galleries with a Council and a printable letter, is still in the repository and its pages still exist at `/museum/`. It is not the current product. Its specs are [`PRODUCT_SPEC.md`](PRODUCT_SPEC.md) and [`TECHNICAL_SPEC.md`](TECHNICAL_SPEC.md); agent rules are in [`AGENTS.md`](AGENTS.md) and [`DEVELOPMENT.md`](DEVELOPMENT.md).

### Shared contracts (D1 — coordinate before changing)

| Module | What it gives you |
|---|---|
| `@/domain/constants` | `GALLERY_IDS`, `STATIONS`, `STRATEGY_IDS`, budget rules, `ROUTES`, `galleryRoute(id)`, storage key |
| `@/domain/types` | Every shared type (`Gallery`, `Exhibit`, `VisitorState`, `CuratorEvent`, `Outcome`, …) |
| `@/domain/guards` | Runtime validators (`isGalleryId`, `isValidInvestmentAmount`, `isEvidenceDecision`, …) |
| `@/domain/decisions` | Budget: `getSpent`, `getRemaining`, `getInvestmentTier`, `canAllocate`, `canAllocateAll`. Outcomes (D7): `getOutcome`, `getAllOutcomes`, `getPreviewScenario`, `getInvestmentPreview`, `getAlternativeFutures` |
| `@/domain/letter` | `buildLetter(outcomes)` → `{ salutation, paragraphs, closing }` (D7) |
| `@/domain/completion` | `isGalleryComplete`, `getCompletedCount`, `canEnterFuture` |
| `@/state/visitor-store` | `useVisitorStore(selector)` + actions; the only persistent state |
| `@/state/hydration` | `useIsHydrated()`; `<VisitorStateHydrator/>` is already in the root layout |

Store usage (client components only):

```tsx
'use client';
import { useVisitorStore } from '@/state/visitor-store';
import { useIsHydrated } from '@/state/hydration';
import { canEnterFuture } from '@/domain/completion';

const progress = useVisitorStore((s) => s.galleries.planet);
const markVisited = useVisitorStore((s) => s.markVisited);
const unlocked = useVisitorStore(canEnterFuture);  // boolean selector, cheap
const hydrated = useIsHydrated();                  // gate future routes on this
```

Rules: always pass a selector; never persist derived values; actions validate input and are no-ops (or return `false`) when invalid; show a notice when `storageAvailable` is false.

### Shared UI (D2)

- Tokens in `src/app/globals.css` (Tailwind names: `ivory`, `limestone`, `stone`, `brass`, `brass-deep`, `forest`, `forest-deep`, `charcoal`, `ink-muted`, `line`; gallery accents as `var(--gallery-<id>)`). Contrast ratios are noted in the file; brass is decorative only.
- `@/components/ui/button`: `Button`, `ButtonLink`, `buttonClasses(variant)` (`primary` | `secondary` | `quiet`).
- `@/components/ui/dialog`: controlled modal on native `<dialog>` (Escape/backdrop close, focus restore, `data-autofocus`).
- `@/components/ui/storage-notice`: shows when storage is blocked.
- `@/components/navigation/site-header`, `site-footer`, `nav-link` (sets `aria-current`).
- `@/features/atrium/gallery-directory`: gallery names, topics and accents for wayfinding.

### Layout

```text
src/app/              routes (placeholders until each owner replaces them)
src/components/       ui/, navigation/ (D2)
src/features/         entrance, atrium (D2) · gallery (D3) · aura (D4) · council, future (D7) · challenges/{gaia,evidence} (D5), archive (D6)
src/content/          galleries/<id>.ts, sources.ts, assets.ts (D5/D6); credits.ts validates assets
src/domain/           pure shared logic, no React
src/state/            Zustand store + hydration
src/tests/unit, e2e   cross-feature tests; features may colocate *.test.ts
public/assets/        locally stored, licence-verified media only
docs/challenges/      jury evidence per challenge
```

### Bug dans la matrice

> **Spoilers.** This section gives away every anomaly and its answer. Please read it after exploring the museum.

**The project.** MUSEUM 2046 is an English virtual museum in six galleries. Each gallery shows a past (2006–2025), a present (2026) and a fictional 2046. AURA, a holographic curator, guides the visit. Visitors share 100 fictional credits between the galleries and choose one strategy in each. Completing all six galleries unlocks the Hall of Tomorrow and a printable letter from a possible future.

**The story.** The museum's archive came back from 2046, and it did not travel well. The visitor's field notes (`/archive/`) say that four details in the museum no longer add up. Each one belongs to an element the visitor already uses: a plaque, the atrium's visit panel, the Council's budget board, the floor plan. Each looks like the type around it. Nothing in the visit depends on finding them.

**Number of anomalies: 4.**

#### How the investigation works

- **Field notes.** The page is `/archive/`. It is linked as *Field notes* in the footer of every page and from the challenges page. Each find's confirmation line links to it too, except on the floor plan, where AURA does in Discreet and Guided modes. It counts *n of 4 fragments restored* and has one card per anomaly. Each card has a clue that names a place but not the fault, a *Visit …* link, a hint behind a disclosure, and an answer box.
- **Logging a find.** Select the odd detail where it appears. Each anomaly is a real button that looks exactly like the text around it: the same colour, type, cursor and line height on the museum's light and dark surfaces, no hover change, the usual keyboard focus ring. Or type what you noticed in its card. Answers are accepted in English or French, in digits or in words, ignoring case, accents and punctuation.
- **Feedback.** A line under the detail says *Logged in your field notes.* and links to them. The floor plan has no room for that line, so there it is read to screen readers only. A small ✦ then marks the detail. AURA has its own line for each find in Discreet and Guided modes and stays quiet in Silent. The card shows what was wrong.
- **Replay.** Finds are saved with the visit in this browser. To start over, open a private window, or use *Start a new visit* on the entrance page. That button appears once a visit has started, and it clears progress and finds.

#### The four anomalies

##### 1. A plaque catalogued in 1846

- **Description.** Every exhibit plaque carries an archive number in its fine print, `<year>.<gallery>.<station>`. Every object entered the archive in 2046 (`2046.PL.01`, `2046.PL.03`). The one exception is the 2026 exhibit, numbered **`1846.PL.02`**: catalogued two centuries before its object existed.
- **Location.** `/museum/planet/`. Under *Explore the stations*, open the **Present** station. The number is the plaque's last line. The Past and Future stations give the comparison.
- **Clue.** “Every object entered the archive in the same year. One plaque disagrees.”
- **Accepted answers.** 1846, in digits or in English or French words, such as *eighteen forty-six* or *dix-huit cent quarante-six*.
- **Narrative intent.** The first slip is a record filed in the wrong century. It teaches the visitor to read the museum's fine print and compare like with like.

##### 2. A clock that runs backwards

- **Description.** Under *Your visit*, an *Archive clock* starts at the visitor's own local time and counts **backwards**. Once the anomaly is logged, the clock stops at **20:46:00**, the archive's year read as a time.
- **Location.** `/museum/` (the atrium), the line under the *Your visit* heading.
- **Clue.** “In the atrium, one instrument disagrees with your watch, and the gap keeps growing.”
- **Accepted answers.** A phrase saying that it runs backwards, such as *backwards*, *in reverse*, *counting down*, *it goes back*, *à l'envers*, *à rebours* or *en arrière*.
- **Narrative intent.** Time inside the archive runs back towards the visitor's own time, like the traveler who carried it back. It is the first sign that the archive was written after this visit.

##### 3. A ledger certified in 2047

- **Description.** The Council's budget board is stamped *Ledger certified · 3 December 2047*. That is a year after the archive itself, which ends in 2046.
- **Location.** `/council/`, reached from *Council* in the header or *Review your budget in the Council* in the atrium. The stamp is directly under the *Credits spent* meter.
- **Clue.** “Someone certified the Council's accounts on a date the archive has not reached.”
- **Accepted answers.** 2047, in digits or in English or French words, such as *two thousand and forty-seven* or *deux mille quarante-sept*.
- **Narrative intent.** Someone handled the archive after 2046. The date is the first trace of who.

##### 4. “You were here”

- **Description.** The atrium floor plan says *You are here* in the rotunda. Inside the **locked** Hall of Tomorrow it also says **“You were here”**. The visitor cannot have entered that room yet. The marker shows only while the Hall is locked, so it must be found before all six galleries are complete, or after starting over (see *Replay*).
- **Location.** `/museum/`, on the *Floor plan*: the top centre room, the Hall of Tomorrow, under its lock.
- **Clue.** “The floor plan tells you where you are. Read it again: it also remembers you somewhere else.”
- **Accepted answers.** What the plan says, in any person: *you were here*, *I was here*, *vous étiez ici* or *j'étais là*. Naming the room alone is not enough.
- **Narrative intent.** The archive remembers the visitor in a room they have not opened. Whoever wrote it has already been inside the Hall.

#### The ending

Once all four anomalies are logged, the field notes end with *A note in your own hand*. The archive number slipped two centuries, the clock ran backwards, the ledger was signed in 2047, and the map remembered the visitor in a room not yet opened. The notes are the visitor's own: written in 2047, after this visit, and left for themselves. Read together, the four anomalies tell one time loop.

#### Design choices

- **Discreet but identifiable.** Each anomaly sits in print a careful visitor already reads, in the type and position of its surroundings. Each card names the room, and each hint names the exact spot, so nobody stays stuck.
- **Fiction only.** The anomalies live in the museum's fictional interface: archive numbers, the archive clock, the ledger stamp and the plan's labels. They never change sourced facts, "not a prediction" labels, credits, strategies or gallery completion.
- **Accessible.** Every anomaly is a real button with visible focus, and every result is announced politely. The clock's accessible name stays *Archive clock*, and the ticking time is not announced every second. Selecting the clock stops it for good. Nothing on screen says so, to keep the anomaly discreet, so we do not claim it as a WCAG 2.2.2 stop control. Every find can be typed instead of spotted. A restored card's text receives focus.
- **Static and private.** Finds are stored with the visit in `localStorage` and never sent anywhere. The static HTML shows `--:--:--` until the clock starts in the browser.

#### Code and tests

- `src/features/challenges/archive/` contains:
  - the anomaly records and answers (`anomalies.ts`);
  - the pure modules for archive numbers, answer matching, the backwards clock and logging, each with unit tests;
  - the anomalies themselves (`spots.tsx`, `anomaly-spot.tsx`);
  - the field notes (`field-notes.tsx`). The route is `src/app/archive/`.
- `src/tests/e2e/archive.spec.ts` runs on desktop and mobile. It covers:
  - each anomaly found with a pointer or the keyboard;
  - each anomaly's colour, type, line height and cursor checked against the text it imitates;
  - the clock's time read before its status line, and a repeated wrong answer announced again;
  - the clock counting backwards and stopping;
  - finds kept after a reload;
  - typed answers in English and French;
  - the closing note;
  - AURA's reaction.
- Demo steps for the jury: [`docs/challenges/corrupted-archive.md`](docs/challenges/corrupted-archive.md).

## Deploy (Vercel)

Live: https://la-nuit-de-linfo-two.vercel.app/ (auto-deploys `main`).

Import the repo, framework preset **Next.js**, build command `npm run build`, output directory `out`. No environment variables or secrets. Any static server can host `out/`.

## License

Original code: MIT, see [LICENSE](LICENSE). Third-party media keep their own licenses, listed in [ASSET_CREDITS.md](ASSET_CREDITS.md).
