# Decision Chamber: current rules (team decision, 2026-12-04)

This is the current source of truth for the Decision Chamber, the futures and the Hall of Tomorrow. It overrides anything that conflicts with it in older material: the 100 credits budget, investment tiers, per-gallery dilemmas and strategies (`a`/`b`/`c`), the per-gallery low/high (A/B) future scenarios, and the related parts of `PRODUCT_SPEC.md`, `TECHNICAL_SPEC.md`, `src/domain/decisions.ts` and the gallery brainstorming prompts. If you find a conflict, follow this document and point the conflict out. Never silently follow the old version. Code and specs still implement the old system until they are migrated through OpenSpec.

## Why we changed

In the old design the visitor split 100 credits across the six themes. Everything they had just seen in the museum played no role in that decision. In the new design the decision is made directly on the exhibits themselves.

## The museum

- AURA, a holographic AI curator from 2046, guides the visitor through a museum of human achievement from 2006 to 2026.
- Six galleries: Planet, Society, Health, Technology, Culture, Exploration.
- Every gallery has exactly 4 items: 3 from the past (2006–2025) and 1 from the present (2026). That makes 24 items in total.
- Every item carries a trade-off, a real benefit AND a real cost. Example: the AI data center gives huge computing power, but it uses large amounts of water and energy.
- Galleries show the past and the present only. They present both sides of every item, but they never reveal future consequences.
- All visitor-facing content is in English. The open-license rules for assets are unchanged.

## The Decision Chamber

- After visiting all six galleries, the visitor enters the Decision Chamber.
- AURA gives the visitor the power to change the timeline. In every gallery, the visitor MUST erase (destroy) exactly ONE of its 4 items from history.
- Erasing a past item means it never happened. Erasing the 2026 item means it is stopped now.
- When an item is erased, BOTH its benefit and its cost disappear from the future. Example: erase the AI data center → in 2046 there is less computing power, but much less water and energy is wasted.
- Exactly one erasure per gallery is mandatory, so 6 erasures in total. The visitor can change their selections freely until they confirm.
- There are NO credits, NO coins, NO budget, NO dilemmas and NO strategies anymore.

## The futures

- One erased item per gallery, 4 options in each of 6 galleries: 4^6 = 4,096 possible combinations. The set is finite and deterministic: the same choices always give the same future.
- Futures are fixed, pre-written content prepared before the event (AI-assisted). They are NOT generated live during the visit, and there are no AI or API calls at runtime.
- Hall of Tomorrow sequence:
  1. The visitor's 2046.
  2. Reveal of AURA's original 2046.
  3. Gallery-by-gallery comparison.
  4. Personal letter from 2046.

## Team roles

- Items and trade-offs: defines the 4 items per gallery (24 total) with year, benefit and cost.
- Decision Chamber logic and programming (D7): selection state, validation, future lookup, Hall, letter.
- Decision Chamber visuals: the room, the erase interaction, the Hall of Tomorrow visuals.
- Futures: writes or calculates the futures for every combination.

## Proposed logic contract (to confirm by the team)

- Every item has a stable kebab-case ID, e.g. `technology-ai-data-center`.
- Visitor selection: `Record<GalleryId, ItemId>`. It needs exactly 6 entries, and each item must belong to its gallery.
- Future key: the 6 chosen item indexes (0–3) in fixed gallery order, which gives a number from 0 to 4,095.
- Only the visitor's inputs are stored (localStorage). Futures are derived from them, never stored.

## Decisions taken (2026-12-04)

1. Futures are composed from 24 authored "2046 without it" blocks, one per item, plus AURA's original 2046 per gallery (`src/features/decision/museum-timelines.ts`, AI-assisted, labelled speculative, pending review by the futures teammate). Same choices, same future; the future key (0–4,095) allows a per-combination table later.
2. AURA's original 2046 is the timeline where nothing was erased.
3. The visitor can return from the Hall and change erasures; the Hall reseals until they confirm again.
4. The gallery IDs are the room IDs: `planet`, `society`, `health`, `technology`, `culture`, `exploration`. A gallery counts as visited once its room is entered; the Exploration room's last doorway leads to the Decision Chamber.
5. The exhibit files say deprioritising a past exhibit "never erases history"; this document wins: an erased past item never happened.

## Rules for AI assistants

- Do not reintroduce credits, coins, budgets, tiers, dilemmas or strategies.
- Do not reveal future consequences inside the galleries.
- Keep futures scientifically plausible and clearly labelled as speculative scenarios, not predictions.
- Flag conflicts with older documents instead of following them.
