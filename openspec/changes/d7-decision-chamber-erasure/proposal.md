# Proposal

## Why

On 2026-12-04 the team replaced the Decision Chamber (`docs/decision-chamber.md`). Splitting 100 credits across six themes ignored everything the visitor had just seen in the galleries. Now the visitor erases one item per gallery from the timeline, and those six erasures select their 2046. The D7 code (credits, tiers, strategies, outcomes, Hall, letter) implements the old rule, so it has to be replaced before the graphics and futures teammates can build on it.

## What Changes

- **BREAKING** The Council at `/council/` becomes the **Decision Chamber**. It opens once the visitor has seen all six galleries. For each gallery it lists that gallery's 4 items, with year, benefit and cost, and the visitor marks exactly one item per gallery to erase. Confirming requires all six choices. Choices can be changed until confirmed, and changing a choice after confirming un-confirms it.
- **BREAKING** The credits budget leaves the visitor flow. There are no credit controls, no tiers and no "x of 100 credits" text in the Council, Hall, letter, atrium or home/about copy.
- **BREAKING** The Hall of Tomorrow at `/future/` opens only after the erasures are confirmed. It shows, in this order:
  1. the visitor's 2046: for each gallery, the erased item and what that gallery's 2046 looks like without it;
  2. a reveal of AURA's original 2046, the timeline where nothing was erased;
  3. a gallery-by-gallery comparison of the two;
  4. a link to the letter.
- The letter from 2046 is built from the six erasures instead of strategies and tiers.
- New shared data shapes:
  - a gallery **timeline**: exactly 4 items (3 past 2006–2025, then 1 present 2026), each with a benefit, a cost and a "2046 without it" text, plus the gallery's original 2046 text;
  - the visitor's **erasure selection**;
  - a deterministic **future key** from 0 to 4,095 (4^6 combinations).
- New persisted inputs `erasures` and `erasuresConfirmed`. They are added to the existing schema and validated like the other fields. Old stored visits load with no erasures.
- Gallery completion no longer needs a submitted strategy: a gallery counts as visited once its past and present exhibits have been opened.
- Until the items teammate publishes the real items, timelines are labelled demo stand-ins, following the existing demo-gallery pattern.
- Strategy/dilemma/investment fields and helpers stay in the code, marked deprecated, because the gallery rooms (D3) and content files (D5/D6) still read them. Removing them is the follow-up change below.

## Capabilities

### New Capabilities
- `decision-chamber`: choosing, validating, persisting and confirming one erased item per gallery, and gating the chamber on the galleries being visited.
- `hall-of-tomorrow`: deriving the visitor's 2046 and AURA's original 2046 from the erasures, revealing and comparing them, and building the letter.

### Modified Capabilities
- `museum-presentation`: the header and surfaces name the Decision Chamber instead of the Council. The Hall stays sealed until the erasures are confirmed, not just until the galleries are complete.

## Impact

- **D7 code, rewritten:**
  - `src/domain/decisions.ts`: the budget/outcome helpers become deprecated and new erasure helpers are added
  - `src/domain/letter.ts`, `src/domain/completion.ts`
  - `src/features/council/*`, `src/features/future/*`
- **Shared contract (D1 review):**
  - `src/domain/types.ts`, `src/domain/constants.ts`, `src/domain/guards.ts`, `src/domain/visitor.ts`
  - `src/state/visitor-store.ts`: new actions `eraseItem`, `restoreItem`, `confirmErasures`
- **Small cross-owner edits**, called out in the PR:
  - atrium credits line and completion copy (D2)
  - home and about copy
  - header label (D2)
  - AURA dialogue lines that mention credits or strategies (D4)
- **Tests:**
  - unit tests for the new domain and store
  - e2e `council`, `future`, `hall-depth`, and any flow spec that submits strategies or credits
- **Follow-up (not in this change):**
  - gallery rooms move from 3 stations (past/present/future + strategy form) to 4 items with no future station (D3);
  - content migrates to timelines (items teammate, D5/D6);
  - gallery IDs are aligned with Planet/Society/Health/Technology/Culture/Exploration (D1);
  - deprecated strategy/credit code is deleted.
- No new dependencies, no backend, no runtime AI.
