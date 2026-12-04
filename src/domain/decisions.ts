/**
 * @deprecated Credits, tiers and strategies left the visitor flow (docs/decision-chamber.md).
 * The Decision Chamber and the Hall use `@/domain/timeline`. These helpers stay only while the
 * gallery rooms (D3) and the store's deprecated actions still read them; a follow-up change
 * deletes this module.
 */
import { BUDGET_TOTAL, GALLERY_IDS, STRATEGY_IDS, TIER_THRESHOLDS } from './constants';
import { isGalleryId, isStrategyId, isValidInvestmentAmount } from './guards';
import type {
  FutureScenario,
  Gallery,
  GalleryId,
  GalleryProgress,
  InvestmentTier,
  Outcome,
  StrategyId,
  VisitorState,
} from './types';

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

/**
 * The future a visitor has built in one gallery: the submitted strategy picks the scenario,
 * the current allocation picks the description tier. Returns `null` before a strategy is
 * submitted. Deterministic: the same gallery and progress always give an equal outcome.
 * An invalid stored amount is reported as 0 credits (tier `none`).
 */
export function getOutcome(gallery: Gallery, progress: GalleryProgress): Outcome | null {
  if (!isStrategyId(progress.strategy)) return null;
  const scenario = gallery.future[progress.strategy];
  const investment = isValidInvestmentAmount(progress.investment) ? progress.investment : 0;
  const tier = getInvestmentTier(investment);
  return {
    galleryId: gallery.id,
    scenario,
    investment,
    tier,
    description: scenario.byInvestment[tier],
  };
}

/**
 * Outcomes for every gallery with a submitted strategy, in `GALLERY_IDS` (Hall) order.
 * Galleries without a strategy, or missing from the registry while content is in progress,
 * are skipped. The Hall itself is gated separately by `canEnterFuture`.
 */
export function getAllOutcomes(
  state: Pick<VisitorState, 'galleries'>,
  galleries: Partial<Record<GalleryId, Gallery>>,
): Outcome[] {
  return GALLERY_IDS.flatMap((id) => {
    const gallery = galleries[id];
    const outcome = gallery ? getOutcome(gallery, state.galleries[id]) : null;
    return outcome ? [outcome] : [];
  });
}

/**
 * Scenario shown in a gallery before the visitor submits a strategy. Always strategy A;
 * the UI must label it as a preview and must not call `setStrategy` for it.
 */
export function getPreviewScenario(gallery: Gallery): FutureScenario {
  return gallery.future.a;
}

export interface AlternativeFuture {
  strategyId: StrategyId;
  scenario: FutureScenario;
  description: string;
}

/**
 * The two paths not taken in a gallery, described at the visitor's current investment tier,
 * so the Hall can show what the same credits would have built elsewhere. Read-only: never
 * changes the submitted strategy. Order follows `STRATEGY_IDS`.
 */
export function getAlternativeFutures(gallery: Gallery, outcome: Outcome): AlternativeFuture[] {
  return STRATEGY_IDS.filter((id) => id !== outcome.scenario.strategyId).map((strategyId) => {
    const scenario = gallery.future[strategyId];
    return { strategyId, scenario, description: scenario.byInvestment[outcome.tier] };
  });
}

export interface InvestmentPreview {
  scenario: FutureScenario;
  tier: InvestmentTier;
  description: string;
  /** True while no strategy is submitted: the UI must label the text as a preview. */
  isPreview: boolean;
}

/**
 * What the visitor's current allocation means for one gallery, shown next to the credit
 * controls in the decision chamber. Uses the submitted strategy, or scenario A as a labelled
 * preview before a choice. Invalid stored amounts count as 0 credits.
 */
export function getInvestmentPreview(gallery: Gallery, progress: GalleryProgress): InvestmentPreview {
  const outcome = getOutcome(gallery, progress);
  if (outcome) {
    return { scenario: outcome.scenario, tier: outcome.tier, description: outcome.description, isPreview: false };
  }
  const scenario = getPreviewScenario(gallery);
  const investment = isValidInvestmentAmount(progress.investment) ? progress.investment : 0;
  const tier = getInvestmentTier(investment);
  return { scenario, tier, description: scenario.byInvestment[tier], isPreview: true };
}
