## Why

The #25 release audit found no runtime contract changes since the foundation, but three documentation gaps: the README contracts table and TECHNICAL_SPEC §5 miss the D7 helpers added in #15, #42 and #46, and `@/domain` does not re-export `letter`.

## What Changes

- README contracts table lists all `@/domain/decisions` helpers and adds `@/domain/letter`.
- TECHNICAL_SPEC §5 lists `getPreviewScenario`, `getInvestmentPreview` and `getAlternativeFutures`.
- `src/domain/index.ts` re-exports `./letter`; a unit test checks the barrel.

## Capabilities

### New Capabilities

- `domain-contracts`: the documented shared domain surface matches the code.

### Modified Capabilities

None.

## Impact

Docs plus one additive re-export. No behavior, type or persisted-state change. D1 reviews (shared barrel).
