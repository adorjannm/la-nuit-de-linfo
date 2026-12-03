/**
 * Pure budget derivation (TECHNICAL_SPEC.md §5). No React or Zustand imports.
 * D7 owns this module going forward and adds `getOutcome` / `getAllOutcomes` here.
 */
import { BUDGET_TOTAL, GALLERY_IDS, TIER_THRESHOLDS } from './constants';
import { isGalleryId, isValidInvestmentAmount } from './guards';
import type { GalleryId, InvestmentTier, VisitorState } from './types';

type BudgetState = Pick<VisitorState, 'galleries'>;

export function getSpent(state: BudgetState): number {
  return GALLERY_IDS.reduce((sum, id) => sum + state.galleries[id].investment, 0);
}

export function getRemaining(state: BudgetState): number {
  return BUDGET_TOTAL - getSpent(state);
}

/** 0 → none; 5–10 → limited; 15–25 → moderate; 30–100 → high. Invalid input → none. */
export function getInvestmentTier(amount: number): InvestmentTier {
  if (!Number.isFinite(amount) || amount < TIER_THRESHOLDS.limited) return 'none';
  if (amount < TIER_THRESHOLDS.moderate) return 'limited';
  if (amount < TIER_THRESHOLDS.high) return 'moderate';
  return 'high';
}

/**
 * Whether setting `galleryId` to `amount` keeps every allocation valid and the total ≤ 100.
 * Lowering an allocation is always allowed when the amount itself is valid.
 */
export function canAllocate(state: BudgetState, galleryId: GalleryId, amount: number): boolean {
  if (!isGalleryId(galleryId) || !isValidInvestmentAmount(amount)) return false;
  const next = getSpent(state) - state.galleries[galleryId].investment + amount;
  return next <= BUDGET_TOTAL;
}

/** Atomic variant of `canAllocate` for a bulk reallocation. Unknown IDs are rejected. */
export function canAllocateAll(state: BudgetState, allocations: Record<string, unknown>): boolean {
  const entries = Object.entries(allocations);
  if (!entries.every(([id, amount]) => isGalleryId(id) && isValidInvestmentAmount(amount))) {
    return false;
  }
  const total = GALLERY_IDS.reduce((sum, id) => {
    const amount = Object.hasOwn(allocations, id)
      ? (allocations[id] as number)
      : state.galleries[id].investment;
    return sum + amount;
  }, 0);
  return total <= BUDGET_TOTAL;
}
