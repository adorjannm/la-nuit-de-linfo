# MUSEUM 2046

A virtual museum for La Nuit de l'Info 2026. Next.js App Router + TypeScript + Tailwind, exported as a static site (`out/`) and deployed on Vercel. No backend, accounts or runtime AI.

Specs: [`PRODUCT_SPEC.md`](PRODUCT_SPEC.md) · [`TECHNICAL_SPEC.md`](TECHNICAL_SPEC.md) · agent rules: [`AGENTS.md`](AGENTS.md) · agent tooling setup: [`DEVELOPMENT.md`](DEVELOPMENT.md).

## Jury entry points

Partner challenge juries can start at [`/challenges/`](https://la-nuit-de-linfo-two.vercel.app/challenges/). It lists the five challenges we registered for, each with our feature and the official brief. A ready entry also links our notes for the jury and, when the feature is on the site, where to try it. The entries live in `src/features/challenges/challenge-entries.ts`, and each owner updates their own.

## Setup

Node 24.15+ (`.nvmrc`). Install from the lockfile; only D1 changes dependencies.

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
| `npm run build` | Static export to `out/` |
| `npm run preview` | Serve `out/` on http://localhost:4173 |
| `npm run test:e2e` | Playwright (Chromium desktop + mobile) against `out/`; run `build` first |
| `npm run check` | lint → typecheck → test → build (CI gate) |
| `npm run credits` | Regenerate `ASSET_CREDITS.md` from `src/content/assets.ts` (tests fail while it is stale) |

## Shared contracts (D1 — coordinate before changing)

| Module | What it gives you |
|---|---|
| `@/domain/constants` | `GALLERY_IDS`, `STATIONS`, `STRATEGY_IDS`, budget rules, `ROUTES`, storage key |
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

## Shared UI (D2)

- Tokens in `src/app/globals.css` (Tailwind names: `ivory`, `limestone`, `stone`, `brass`, `brass-deep`, `forest`, `forest-deep`, `charcoal`, `ink-muted`, `line`; gallery accents as `var(--gallery-<id>)`). Contrast ratios are noted in the file; brass is decorative only.
- `@/components/ui/button`: `Button`, `ButtonLink`, `buttonClasses(variant)` (`primary` | `secondary` | `quiet`).
- `@/components/ui/dialog`: controlled modal on native `<dialog>` (Escape/backdrop close, focus restore, `data-autofocus`).
- `@/components/ui/storage-notice`: shows when storage is blocked.
- `@/components/navigation/site-header`, `site-footer`, `nav-link` (sets `aria-current`).
- `@/features/walkthrough/rooms/chain`: `ROOM_IDS`, `roomRoute(id)`, `FIRST_ROOM_HREF` and `neighbours(id)`. The visit runs entrance → six rooms → Hall of Tomorrow through doorways; there is no other wayfinding.

## Layout

```text
src/app/              routes (placeholders until each owner replaces them)
src/components/       ui/, navigation/ (D2)
src/features/         entrance (D2) · walkthrough rooms · aura (D4) · council, future (D7) · challenges/{gaia,evidence} (D5), archive (D6)
src/content/          galleries/<id>.ts, sources.ts, assets.ts (D5/D6); credits.ts validates assets
src/domain/           pure shared logic, no React
src/state/            Zustand store + hydration
src/tests/unit, e2e   cross-feature tests; features may colocate *.test.ts
public/assets/        locally stored, licence-verified media only
docs/challenges/      jury evidence per challenge
```

## Bug dans la matrice

> **Spoilers.** This section gives away every anomaly and its answer. Please read it after exploring the museum.

> **Being re-homed (#74).** The 2D atrium and gallery pages were removed when the museum became a walk from the entrance through the rooms. Anomalies 1, 2 and 4 lived on those pages and are not placed in the rooms yet (`TODO(integration)`); their cards in `/archive/` point at the Planet room meanwhile. Anomaly 3 and typed answers work today. The locations below are where each anomaly was.

**The project.** MUSEUM 2046 is an English virtual museum in six galleries. Each gallery shows moments from the past (2006–2025) and the present (2026). AURA, a holographic curator, guides the visit. After the six galleries, the Decision Chamber lets visitors erase one moment per gallery from the timeline (`docs/decision-chamber.md`); the six erasures open the Hall of Tomorrow, which compares their 2046 with AURA's original, and a printable letter from that possible future.

**The story.** The museum's archive came back from 2046, and it did not travel well. The visitor's field notes (`/archive/`) say that four details in the museum no longer add up. Each one belongs to an element the visitor already uses: a plaque, the atrium's visit panel, the Decision Chamber's ledger, the floor plan. Each looks like the type around it. Nothing in the visit depends on finding them.

**Number of anomalies: 4.**

### How the investigation works

- **Field notes.** The page is `/archive/`. It is linked as *Field notes* in the footer of every page and from the challenges page. Each find's confirmation line links to it too, except on the floor plan, where AURA does in Discreet and Guided modes. It counts *n of 4 fragments restored* and has one card per anomaly. Each card has a clue that names a place but not the fault, a *Visit …* link, a hint behind a disclosure, and an answer box.
- **Logging a find.** Select the odd detail where it appears. Each anomaly is a real button that looks exactly like the text around it: the same colour, type, cursor and line height on the museum's light and dark surfaces, no hover change, the usual keyboard focus ring. Or type what you noticed in its card. Answers are accepted in English or French, in digits or in words, ignoring case, accents and punctuation.
- **Feedback.** A line under the detail says *Logged in your field notes.* and links to them. The floor plan has no room for that line, so there it is read to screen readers only. A small ✦ then marks the detail. AURA has its own line for each find in Discreet and Guided modes and stays quiet in Silent. The card shows what was wrong.
- **Replay.** Finds are saved with the visit in this browser. To start over, open a private window or clear this site's data in the browser.

### The four anomalies

#### 1. A plaque catalogued in 1846

- **Description.** Every exhibit plaque carries an archive number in its fine print, `<year>.<gallery>.<station>`. Every object entered the archive in 2046 (`2046.PL.01`, `2046.PL.03`). The one exception is the 2026 exhibit, numbered **`1846.PL.02`**: catalogued two centuries before its object existed.
- **Location.** Was `/museum/planet/` (removed). Under *Explore the stations*, open the **Present** station. The number is the plaque's last line. The Past and Future stations give the comparison.
- **Clue.** “Every object entered the archive in the same year. One plaque disagrees.”
- **Accepted answers.** 1846, in digits or in English or French words, such as *eighteen forty-six* or *dix-huit cent quarante-six*.
- **Narrative intent.** The first slip is a record filed in the wrong century. It teaches the visitor to read the museum's fine print and compare like with like.

#### 2. A clock that runs backwards

- **Description.** Under *Your visit*, an *Archive clock* starts at the visitor's own local time and counts **backwards**. Once the anomaly is logged, the clock stops at **20:46:00**, the archive's year read as a time.
- **Location.** Was `/museum/` (the atrium, removed), the line under the *Your visit* heading.
- **Clue.** “In the atrium, one instrument disagrees with your watch, and the gap keeps growing.”
- **Accepted answers.** A phrase saying that it runs backwards, such as *backwards*, *in reverse*, *counting down*, *it goes back*, *à l'envers*, *à rebours* or *en arrière*.
- **Narrative intent.** Time inside the archive runs back towards the visitor's own time, like the traveler who carried it back. It is the first sign that the archive was written after this visit.

#### 3. A ledger certified in 2047

- **Description.** The Decision Chamber is stamped *Ledger certified · 3 December 2047*. That is a year after the archive itself, which ends in 2046.
- **Location.** `/council/`, reached through the last doorway of the Exploration room, from *Open the Decision Chamber* in the sealed Hall of Tomorrow, or directly. The stamp is directly under the chamber's introduction, whether or not the chamber is open yet.
- **Clue.** “Someone certified the Decision Chamber's ledger on a date the archive has not reached.”
- **Accepted answers.** 2047, in digits or in English or French words, such as *two thousand and forty-seven* or *deux mille quarante-sept*.
- **Narrative intent.** Someone handled the archive after 2046. The date is the first trace of who.

#### 4. “You were here”

- **Description.** The atrium floor plan says *You are here* in the rotunda. Inside the **locked** Hall of Tomorrow it also says **“You were here”**. The visitor cannot have entered that room yet. The marker shows only while the Hall is locked, so it must be found before all six galleries are complete, or after starting over (see *Replay*).
- **Location.** Was `/museum/` (removed), on the *Floor plan*: the top centre room, the Hall of Tomorrow, under its lock.
- **Clue.** “The floor plan tells you where you are. Read it again: it also remembers you somewhere else.”
- **Accepted answers.** What the plan says, in any person: *you were here*, *I was here*, *vous étiez ici* or *j'étais là*. Naming the room alone is not enough.
- **Narrative intent.** The archive remembers the visitor in a room they have not opened. Whoever wrote it has already been inside the Hall.

### The ending

Once all four anomalies are logged, the field notes end with *A note in your own hand*. The archive number slipped two centuries, the clock ran backwards, the ledger was signed in 2047, and the map remembered the visitor in a room not yet opened. The notes are the visitor's own: written in 2047, after this visit, and left for themselves. Read together, the four anomalies tell one time loop.

### Design choices

- **Discreet but identifiable.** Each anomaly sits in print a careful visitor already reads, in the type and position of its surroundings. Each card names the room, and each hint names the exact spot, so nobody stays stuck.
- **Fiction only.** The anomalies live in the museum's fictional interface: archive numbers, the archive clock, the ledger stamp and the plan's labels. They never change sourced facts, "not a prediction" labels, erasures or gallery completion.
- **Accessible.** Every anomaly is a real button with visible focus, and every result is announced politely. The clock's accessible name stays *Archive clock*, and the ticking time is not announced every second. Selecting the clock stops it for good. Nothing on screen says so, to keep the anomaly discreet, so we do not claim it as a WCAG 2.2.2 stop control. Every find can be typed instead of spotted. A restored card's text receives focus.
- **Static and private.** Finds are stored with the visit in `localStorage` and never sent anywhere. The static HTML shows `--:--:--` until the clock starts in the browser.

### Code and tests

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

## Docker (GHCR)

The `Dockerfile` exports the site and serves `out/` from an unprivileged nginx on port 8080 (config in `docker/nginx.conf`). `.github/workflows/docker.yml` pushes it to `ghcr.io/adorjannm/la-nuit-de-linfo` on every push to `main` (`:latest`, `:main`, `:sha-…`), to `last_minute_emergency` (`:last_minute_emergency`) and on `v*` tags; pull requests that touch the image only build and smoke-test it (`/`, `/about` and the 404).

```sh
docker build -t museum-2046 .                                  # local build
docker run --rm -p 8080:8080 ghcr.io/adorjannm/la-nuit-de-linfo:latest
```

## License

Original code: MIT, see [LICENSE](LICENSE). Third-party media keep their own licenses, listed in [ASSET_CREDITS.md](ASSET_CREDITS.md).
