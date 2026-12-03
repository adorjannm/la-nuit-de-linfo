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

## Shared UI (D2)

- Tokens in `src/app/globals.css` (Tailwind names: `ivory`, `limestone`, `stone`, `brass`, `brass-deep`, `forest`, `forest-deep`, `charcoal`, `ink-muted`, `line`; gallery accents as `var(--gallery-<id>)`). Contrast ratios are noted in the file; brass is decorative only.
- `@/components/ui/button`: `Button`, `ButtonLink`, `buttonClasses(variant)` (`primary` | `secondary` | `quiet`).
- `@/components/ui/dialog`: controlled modal on native `<dialog>` (Escape/backdrop close, focus restore, `data-autofocus`).
- `@/components/ui/storage-notice`: shows when storage is blocked.
- `@/components/navigation/site-header`, `site-footer`, `nav-link` (sets `aria-current`).
- `@/features/atrium/gallery-directory`: gallery names, topics and accents for wayfinding.

## Layout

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

## Deploy (Vercel)

Live: https://la-nuit-de-linfo-two.vercel.app/ (auto-deploys `main`).

Import the repo, framework preset **Next.js**, build command `npm run build`, output directory `out`. No environment variables or secrets. Any static server can host `out/`.

## License

Original code: MIT, see [LICENSE](LICENSE). Third-party media keep their own licenses, listed in [ASSET_CREDITS.md](ASSET_CREDITS.md).
