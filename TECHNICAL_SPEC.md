> **Current product:** the 3D museum tour described in [`docs/emergency/PLAN.md`](docs/emergency/PLAN.md) replaces the six-gallery product below; this document describes the older site.

# MUSEUM 2046 — Technical specification

**Version:** 1.0 | **Date:** 2026-12-03

Read `PRODUCT_SPEC.md` for product behavior. This document fixes proposed engineering defaults for the hackathon. Prefer predictable, simple implementations over additional infrastructure.

## 1. Architecture and stack

- Next.js App Router, TypeScript strict mode, React, Tailwind CSS, npm and one committed lockfile. Use compatible stable versions installed by the scaffold; do not independently upgrade framework packages during the event.
- Static export (`output: 'export'`), deployed on Vercel. All pages generated at build time; interactive components execute in the browser. No API routes, server actions, server-only request data, cookies, database, authentication or runtime AI API.
- Hybrid UI: semantic HTML interface and SVG floor plan, one configurable spatial scene using Three.js + React Three Fiber if vertical slice succeeds; CSS perspective fallback is mandatory as a contingency. Motion for non-WebGL transitions only as needed. Zustand persisted visitor state; Recharts or lightweight SVG for scientific charts; Vitest and Playwright for essential tests. Lucide for icons. Minimize dependencies.
- Original source open-source (MIT proposed); third-party assets and fonts retain their licenses. Vercel and coding-agent accounts are tooling, not required to run the exported site. A plain static HTTP server can serve `out/`.

## 2. Scaffold and commands

Integrator performs once on main; everyone else installs from lockfile. Team baseline is Node 24.15+ (`.nvmrc`, `engines`, bootstrap scripts; agreed 2026-12-03). The app is scaffolded into the existing repository root, not a subfolder. Suggested initial commands (non-interactive):

```bash
npx create-next-app@latest museum-2046 --typescript --tailwind --eslint --app --src-dir --use-npm --import-alias '@/*' --yes
cd museum-2046
npm install zustand lucide-react motion three @react-three/fiber @react-three/drei recharts
npm install -D @types/three vitest @playwright/test
npx playwright install chromium
```

If current package peer dependencies conflict, resolve centrally and commit lockfile before branching. Remove optional packages if unused; no force installs. Add `.nvmrc`, `engines.node`, scripts and CI. The commands describe setup, not an already created or tested application.

`next.config.ts`:

```ts
import type { NextConfig } from 'next';
const nextConfig: NextConfig = {
  output: 'export',
  images: { unoptimized: true },
  trailingSlash: true,
  agentRules: false,                     // keep `next dev` from rewriting AGENTS.md
  experimental: { agentUpgrade: false },
  // + turbopack rule for @tailwindcss/turbopack (see the file)
};
export default nextConfig;
```

Next 16.5 does not support `cacheComponents` / `partialPrefetching` with `output: 'export'` (and they disable `dynamicParams`); keep them off.

Export gallery paths using `generateStaticParams()` in the server page, set `dynamicParams = false`, and render the client gallery shell with the gallery ID. Use the `params` type appropriate to the installed Next.js version. Unknown IDs render not-found. Browser-only modules and R3F canvas mount in client components; use `next/dynamic` with `ssr: false` from a client wrapper if necessary. Avoid browser globals in render paths during prerender. Use native `<img>` or locally optimized images with explicit dimensions; do not require a remote image optimizer or build-time remote fonts.

Required scripts (configure during scaffold):

| Command | Purpose |
|---|---|
| `npm ci` | Reproduce install |
| `npm run dev` | Local development |
| `npm run lint` | `eslint .` |
| `npm run typecheck` | `next typegen && tsc --noEmit` (route types must exist first) |
| `npm run test` | `vitest run` |
| `npm run build` | `next build`, generates `out/`, then `scripts/normalize-export-segments.mjs` (fixes a Next 16.5 Windows export bug; no-op on Linux) |
| `npm run test:e2e` | `playwright test` |
| `npm run check` | lint, typecheck, unit tests, build in sequence |

Use a local static server for production smoke tests (e.g. `npx serve out -l 4173`; pin dev dependency `serve` if used in Playwright). Test the exported output rather than relying solely on the dev server. Vercel: import repository, framework Next.js, build `npm run build`, verify static `out/` output and direct route requests; configure output directory `out` if needed. No secrets required. Do not rely on Vercel-specific functions. Commit a working deployment before features accumulate.

## 3. Repository layout

```text
AGENTS.md                         # lightweight root instructions
PRODUCT_SPEC.md
TECHNICAL_SPEC.md
README.md                         # setup, deployment, jury entry points
LICENSE                           # team-approved original-code license
ASSET_CREDITS.md                  # generated or maintained from asset manifest
.claude/
  skills/greenskill-analyser/SKILL.md   # GreenSkill deliverable, invoked as /greenskill-analyser
  skills/greenskill-analyser/{references,scripts}/
docs/challenges/
  mascot.md
  ctrl-alt-lab.md
  corrupted-archive.md            # conditional on registration
  greenskill.md
  data-detective.md
public/
  assets/{architecture,exhibits,aura,fonts}/
src/
  app/
    layout.tsx
    globals.css
    page.tsx
    museum/page.tsx
    museum/[gallery]/page.tsx
    council/page.tsx
    future/page.tsx
    future/letter/page.tsx
    about/page.tsx
    sources/page.tsx
    credits/page.tsx
    privacy/page.tsx
    challenges/page.tsx
    not-found.tsx
  components/
    ui/                           # buttons, dialogs, typography, focus
    navigation/                   # map, progress, accessible controls
  features/
    entrance/
    atrium/
    gallery/                      # shell, scene, camera, stations, fallback
    aura/                         # visual, event handling, dialogue
    council/
    future/                       # outcome collection, letter, guard
    challenges/{gaia,evidence,archive}/
  content/
    galleries/{planet,human-body,human-mind,beyond-earth,living-together,essentials}.ts
    index.ts
    assets.ts
    sources.ts
  domain/
    types.ts                      # single source of shared types
    constants.ts                  # stable ID lists (GALLERY_IDS…), budget rules, ROUTES
    guards.ts                     # runtime validators for untrusted input
    visitor.ts                    # initial state + persisted-input sanitizer
    decisions.ts                  # pure validation + derivation
    completion.ts
    letter.ts
  state/
    visitor-store.ts              # Zustand; only persistent state owner
    safe-storage.ts               # never-throwing localStorage wrapper
    hydration.ts
  lib/
    assets.ts
    content-validation.ts
  tests/
    unit/
    e2e/
```

Feature directories contain their own tests where useful. Avoid separate services or generic repository/controller abstractions. Shared components must be driven by typed props; data lives outside UI. `@/*` maps to `src/*`.

## 4. Shared data contract

The integrator creates `domain/types.ts` and `constants.ts` first. The following is the proposed exact public contract; changes require coordination. IDs are stable, lowercase kebab-case. Future and present records never share IDs. All string fields are plain text rendered by React, not HTML. As implemented: `GALLERY_IDS` and the other ID lists live in `constants.ts`, and `types.ts` derives the unions from them (`tour` uses the equivalent `TourMode` alias).

```ts
export const GALLERY_IDS = [
  'planet', 'human-body', 'human-mind', 'beyond-earth',
  'living-together', 'essentials',
] as const;
export type GalleryId = typeof GALLERY_IDS[number];
export type Station = 'past' | 'present' | 'future';
export type StrategyId = 'a' | 'b' | 'c';
export type InvestmentTier = 'none' | 'limited' | 'moderate' | 'high';
export type AssistanceMode = 'silent' | 'discreet' | 'guided';
export type NavigationMode = 'immersive' | 'accessible';
export type Vec3 = readonly [number, number, number];

export interface Source {
  id: string;
  title: string;
  publisher: string;
  url: string;
  published?: string;
  accessed: string; // ISO date
}
export interface AssetCredit {
  id: string;
  path: string; // local public URL, starts /assets/
  kind: 'image' | 'model' | 'texture' | 'font' | 'audio';
  title: string;
  author: string;
  sourceUrl: string;
  license: string;
  licenseUrl?: string;
  modifications?: string;
  alt: string; // empty only for decorative media
}
export interface Exhibit {
  id: string;
  galleryId: GalleryId;
  period: Station;
  yearLabel: string;
  title: string;
  summary: string;
  detail: string;
  whyItMatters: string;
  connections: string;
  sourceIds: string[];
  assetIds: string[];
}
export interface FutureScenario {
  strategyId: StrategyId;
  exhibit: Exhibit; // period === 'future'
  foundations: string;
  enablingConditions: string;
  remainingChallenge: string;
  byInvestment: Record<InvestmentTier, string>;
  letterFragment: string;
}
export interface DilemmaOption {
  id: StrategyId;
  label: string;
  description: string;
  benefit: string;
  tradeoff: string;
}
export interface Dilemma {
  prompt: string;
  options: readonly [DilemmaOption, DilemmaOption, DilemmaOption];
}
export interface GalleryTheme {
  accent: string;
  wall: string;
  floor: string;
  text: string;
  lighting: 'daylight' | 'soft' | 'dramatic' | 'warm';
  textureAssetId?: string;
}
export interface Gallery {
  id: GalleryId;
  title: string;
  description: string;
  theme: GalleryTheme;
  past: Exhibit;
  present: Exhibit;
  future: Record<StrategyId, FutureScenario>;
  dilemma: Dilemma;
  curatorIntro: string;
}
export interface GalleryProgress {
  visited: Station[];
  strategy: StrategyId | null;
  investment: number;
}
export interface EvidenceDecision {
  id: string;
  datasetVersion: '1';
  originalPercent: number;
  correctedPercent: number;
  decision: 'accepted' | 'rejected';
  reason: string;
  recordedAt: string;
}
export interface VisitorState {
  schemaVersion: 1;
  started: boolean;
  tour: 'free' | 'guided';
  galleries: Record<GalleryId, GalleryProgress>;
  preferences: {
    assistance: AssistanceMode;
    navigation: NavigationMode;
  };
  foundAnomalies: string[];
  evidenceDecisions: EvidenceDecision[];
}
export type CuratorEvent =
  | { type: 'welcome' | 'all-complete' | 'future-enter' }
  | { type: 'gallery-enter' | 'gallery-complete' | 'insufficient-credits'; galleryId: GalleryId }
  | { type: 'exhibit-open'; galleryId: GalleryId; station: Station }
  | { type: 'anomaly-found'; anomalyId: string }
  | { type: 'inactivity'; galleryId?: GalleryId };
export interface SensorReading {
  timestamp: number; // epoch milliseconds
  temperatureC: number;
  pm25UgM3: number;
  humidityPercent: number;
}
export interface Outcome {
  galleryId: GalleryId;
  scenario: FutureScenario;
  investment: number;
  tier: InvestmentTier;
  description: string;
}
```

Define a registry `galleries: Record<GalleryId, Gallery>`, sources and assets keyed by ID; expose ordered `GALLERY_IDS` from domain. Validate at build/test time: exactly 6 galleries, 12 real and 18 speculative unique exhibit IDs, every gallery ID consistent, past/present periods correct, all three strategy IDs align with scenarios, references resolve, source URLs present, asset paths exist and license data provided. Do not introduce placeholder claims to pass validation. For work in progress, isolate seed/demo content and mark it explicitly; remove it from release.

## 5. Decision engine and persistence

Pure functions (implement in `domain`, import no React/Zustand):

```ts
getSpent(state: VisitorState): number
getRemaining(state: VisitorState): number
getInvestmentTier(amount: number): InvestmentTier
isGalleryComplete(progress: GalleryProgress): boolean
getCompletedCount(state: VisitorState): number
canEnterFuture(state: VisitorState): boolean
getOutcome(gallery: Gallery, progress: GalleryProgress): Outcome | null
getAllOutcomes(state: VisitorState, galleries: Record<GalleryId, Gallery>): Outcome[]
buildLetter(outcomes: Outcome[]): { salutation: string; paragraphs: string[]; closing: string }
getPreviewScenario(gallery: Gallery): FutureScenario // scenario A, labelled preview, never saved
getInvestmentPreview(gallery: Gallery, progress: GalleryProgress): InvestmentPreview // tier text for the current allocation; isPreview before a choice
getAlternativeFutures(gallery: Gallery, outcome: Outcome): AlternativeFuture[] // the two paths not taken, at the same tier
```

Initial state: `started=false`, free tour, six progress records with `visited=[]`, `strategy=null`, `investment=0`; discreet assistance, immersive navigation; empty anomaly and evidence lists. Budget 100, step 5. Integer 0–100 per gallery and aggregate <=100. Tiers: 0 none; 5–10 limited; 15–25 moderate; 30–100 high. Store only inputs, not computed outcomes, completion flags or remaining budget. `getOutcome` returns null before choice; gallery preview uses scenario A with explicit preview label, never saves a strategy. Deterministic output from strategy + tier, with factual caveats. Hall order is `GALLERY_IDS`.

Store actions (proposed public API):

```ts
startVisit(tour: 'free' | 'guided'): void
markVisited(galleryId: GalleryId, station: Station): void
setStrategy(galleryId: GalleryId, strategy: StrategyId): void
setInvestment(galleryId: GalleryId, amount: number): boolean
setAssistance(mode: AssistanceMode): void
setNavigation(mode: NavigationMode): void
findAnomaly(id: string): void
recordEvidence(decision: EvidenceDecision): void
resetVisit(): void
// Implemented additions (agreed 2026-12-03):
setInvestments(allocations: Partial<Record<GalleryId, number>>): boolean // atomic bulk reallocation
clearAllData(): void // privacy page: clears preferences too and removes the stored record
// Ephemeral, not persisted: isHydrated, storageAvailable
```

Validate actions, including actual membership of IDs, at runtime. Reject invalid or over-budget allocation without changing state; UI emits insufficient-credits event when appropriate. For atomic budget reallocation, optionally add one validated bulk setter. `markVisited` is idempotent and invoked only when station detail is actually opened, not on camera hover. `setStrategy` commits on explicit confirmation. Completion is 3 station visits + non-null strategy. Zero credits are legal; all six completed unlock future. Revisiting or switching strategy does not erase visits. Reset clears visit data, keeps preferences by proposed default; provide a separate clear-all action on privacy page if needed.

Persist serializable data only under `museum2046:visitor:v1` using Zustand persist (version 1, partialize, explicit hydration after mount). Runtime validation of stored input: accept known IDs/enums, valid visits, finite in-range multiples of five and budget <=100; otherwise use safe defaults (reset invalid progress rather than silently fabricate choices). Ignore unknown keys. Catch storage failures, keep session in memory, inform users if saving unavailable. No sensitive inputs or server transmission; evidence rationale stays on device. `isHydrated` is ephemeral; future routes show loading until hydrated, then gated content or locked state. No fake unlocked state in static HTML. Use selectors to avoid entire-store subscriptions; no persistent camera poses, timers or derived arrays.

## 6. Spatial UI and accessible rendering

One `GalleryShell(gallery)` owns station selection, local camera/view state and dialog. Both `SpatialRoom` and `AccessibleRoom` consume the same gallery and action callbacks (`onOpenStation(station)`, `onOpenDilemma()`, `onExit()`). A single exhibit panel renders content. Atrium map uses SVG/HTML buttons with meaningful names; a conventional link list is always available. UI state and domain progress remain intact when changing view.

Spatial implementation: room primitives with reusable floor, ceiling, walls, plinths, framed images, four named targets; configurable lighting and materials, no heavy architecture downloads. Camera presets for entrance, past, present, future, decision; interpolate position/target over ~400–700ms, limit drag yaw/pitch to room bounds, disable animation under reduced motion. Pointer drag and click distinguish via movement threshold (~6px), handle touch and pointer cancellation; no pointer lock. Use visible HTML station controls in addition to in-scene hit targets. Canvas lazy-loaded client-only, error boundary + WebGL availability check falls back to CSS/list mode. Reuse scene geometry/materials and dispose resources. Cap DPR ~1.5, avoid real-time shadows/post-processing unless measured, use demand rendering or invalidate only during animation/interaction. Pause charts/scene updates when hidden/unmounted. Do not require WebGL to complete any interaction.

AURA: global client component with a simple `emitCuratorEvent(event)` interface; select dialogue templates from current content/progress, use ephemeral state. Silent suppresses automatic popups, Discreet handles milestones, Guided adds contextual guidance. Deduplicate events, rate limit prompts (e.g. 8 seconds), no unsolicited focus steal; manual summon always works. Human-like hologram drawn as original SVG or licensed model, subtle opacity/scanlines; reduced motion uses static portrait. Accessibility: semantic headings, visible focus, real buttons, dialog focus trap/restore, escape close, live regions for meaningful changes only, text labels not just color, adequate contrast, mobile and keyboard operation.

Design tokens in `globals.css`: shared ivory #F5F2EA, stone #D8CBB7, brass #AB9270, forest #35483D, charcoal #191C1B; use darker/lighter text as needed for contrast. Gallery theme supplies accents, surfaces and lighting; test colors, do not use brass for small low-contrast body text. Local openly licensed serif and sans fonts, or system fallback. CSS logical dimensions and responsive breakpoints; no fixed desktop-only scene.

## 7. Partner challenge implementation boundaries

**GAIA-46** (`features/challenges/gaia`): deterministic seeded or bounded pseudorandom simulated readings every 1–2 seconds while visible, capped history ~60 samples; units Celsius, micrograms/m3, relative humidity. Example illustrative threshold temperature >=35 C (not health guidance); manual trigger exceeds threshold, reset restores normal readings. Chart + text/table alternative, status announced on crossing, not every tick. Cleanup interval on unmount. Tests for bounds and threshold. Separate from real data.

**Evidence inspector** (`features/challenges/evidence`): pure calculation `100 * renewableMWh / totalMWh`, guard zero/invalid inputs; initial duplicate row, corrected preview, difference in percentage points, accept/reject with nonempty rationale. Accepted commits correction; rejected keeps flagged original. Record immutable audit entries locally (timestamp, id, both values, choice, reason); no user identity. Render audit history, refresh persistence and reset. Synthetic scenario only.

**Corrupted archive** (`features/challenges/archive`): conditional on registration and time. Three fictional anomalies with stable IDs, discover/solve flow and clues; no altered real-world scientific data. `docs/challenges/corrupted-archive.md` describes each solution and route. Anomalies never gate core progress.

**GreenSkill** (`.claude/skills/greenskill-analyser`, so the command is `/greenskill-analyser`; its description lists French and English trigger phrases): separate deliverable, portable SKILL.md with valid name/description metadata, focused workflow, evidence-based before/after optimization, test guardrails, references only when needed. Run it on actual code; record measured environment, command, metric and result; don't claim energy savings from unmeasured proxy. Do not invent benchmark numbers. It must not be required for app runtime.

**Mascot**: AURA implementation above. Document at least three event triggers, how to test frequency persistence and accessibility. `/challenges` links to actual demos and evidence; clearly mark conditional/unavailable challenge.

## 8. Content and asset workflow

Content authors own gallery data files; gather sources before writing claims, link primary references by stable IDs, mark speculative items. Keep plaque ~50–100 words, details optional. Download only explicitly licensed media (CC0, public domain, CC BY, CC BY-SA with compliance, or compatible font/software license). Free-to-download is insufficient. Verify exact asset page, author, license version, reuse/modification and redistribution conditions. No unknown licenses, NC/ND, brand-restricted or all-rights-reserved media. For share-alike adaptations retain required license and record changes. Avoid AI-generated production images under team's internet-asset constraint; original interface geometry/SVG allowed. Suggested sources: Poly Haven, ambientCG, Wikimedia Commons, Openverse, NASA (individual rights check), Google Fonts (individual license).

Save compressed local assets with stable names. Initial performance targets (proposed, not measured): hero <=500KB, exhibit images <=250KB where quality permits, individual optional models <=2MB compressed, first-route total <=2MB transferred, no preloading all galleries. Use WebP/AVIF where supported, explicit width/height, lazy load; prefer primitives and static textures. No remote image, font, API or analytics requests in core visit. Credits page and `ASSET_CREDITS.md` derive from manifest where practical; include licenses/NOTICE files when required. Never claim CC0 without evidence.

## 9. Testing and release

Unit: all budget boundary cases (negative, fractional, nonfinite, over-limit, exact 100, decrease/reallocate), strategy→scenario mapping for 18 variants, tiers, completion idempotence, gate after all six, persisted malformed data, evidence math/accept/reject, GAIA threshold. Content validation and file existence. E2E Chromium: start → atrium → gallery → open 3 stations → submit dilemma → verify partial Hall lock; complete six via accessible mode → Hall/letter → change a strategy → updated artifact → refresh persistence → reset locks Hall. Test direct URLs, unknown gallery and storage-disabled graceful behavior. Test mobile viewport, keyboard, reduced motion and WebGL-disabled fallback. Check at least one real immersive click/drag manually; no requirement to automate unstable WebGL pixels. Verify no critical console errors or 404s; spot-check assets and source links. Run `npm run check`, then E2E against exported site. CI on PR with npm ci/check, e2e on integrated main if time. Do not disable tests/type errors to merge.

## 10. Owners, integration and timeboxes

| Owner | Primary files / responsibilities |
|---|---|
| D1 Integrator | root config, `domain/types`, constants, `state`, CI/deploy, GreenSkill; review shared contracts |
| D2 Design | globals, components/ui/navigation, entrance, atrium, shell and floor plan |
| D3 Spatial | features/gallery, scene, camera, shared panel and accessible equivalent |
| D4 Curator | features/aura, event/dialogue, mascot demo, accessibility support |
| D5 Science | Planet/Essentials content, GAIA and evidence features |
| D6 Content | other four gallery files, conditional archive; other owners help sources/assets |
| D7 Future | features/council/future, domain decisions/completion/letter, Hall gate |

D1 and D7 agree domain/state interface first; D2 and D3 agree shell/theme; D3 and D4 agree event API; D5/D6 agree content schema and split assets/sources registry via separate files or coordinated edits. D1 owns lockfile changes. Keep branches small, merge working vertical slices early. Hour 3 fallback decision, hour 8 integrated primary functionality, hour 10 freeze, hours 10–14 test/deploy/submission. No broad refactors during freeze. Document actual challenge requirements before claiming satisfaction; registration for all five challenges, Bug dans la matrice included, was confirmed on 2026-12-03 (#10).

## 11. Technical assumptions and open decisions

Proposed defaults: npm/Node 24.15+, static export on Vercel, local-only state, 5-credit increments, zero initial allocations, three tiers plus none, typed data, R3F optional with CSS/list fallback, lightweight scripted AURA, MIT original-code license. Dependencies, exact versions and deployment behavior must be verified by the integrator in the actual repository. No scaffold, tests or deployment have been executed as part of this document. Prioritize a functioning complete accessible museum over sophisticated 3D.
