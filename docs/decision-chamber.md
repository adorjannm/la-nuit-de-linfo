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

## Open questions (do not decide alone, ask the team)

1. Writing and reviewing 4,096 complete futures is not realistic in a 14-hour hackathon. The recommended approach is to write 24 consequence blocks, one per item: "what 2046 looks like in this gallery without this item". The visitor's future is then the 6 blocks of their choices, optionally with a few cross-gallery interaction rules. That still gives 4,096 deterministic futures, but only 24 texts to write and check.
2. Is AURA's original 2046 the timeline where nothing was erased (all 24 items happened)?
3. Can the visitor go back and redo the Decision Chamber after seeing the Hall of Tomorrow?
4. The gallery IDs in the repo (`planet`, `human-body`, `human-mind`, `beyond-earth`, `living-together`, `essentials`) must be aligned with the six galleries above.

## Rules for AI assistants

- Do not reintroduce credits, coins, budgets, tiers, dilemmas or strategies.
- Do not reveal future consequences inside the galleries.
- Keep futures scientifically plausible and clearly labelled as speculative scenarios, not predictions.
- Flag conflicts with older documents instead of following them.
