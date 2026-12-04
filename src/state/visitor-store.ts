/**
 * The only owner of persistent visitor state (TECHNICAL_SPEC.md §5).
 *
 * - Persists validated *inputs* only, under `museum2046:visitor:v1`.
 * - Hydrates explicitly after mount (see `hydration.ts`); `isHydrated` and
 *   `storageAvailable` are ephemeral and never persisted.
 * - Every action validates its arguments at runtime and is a no-op on invalid input.
 * - Subscribe with a selector: `useVisitorStore((s) => s.galleries.planet)`.
 */
import { useStore } from 'zustand';
import { createJSONStorage, persist, type StateStorage } from 'zustand/middleware';
import { createStore } from 'zustand/vanilla';
import { STATIONS, VISITOR_SCHEMA_VERSION, VISITOR_STORAGE_KEY } from '@/domain/constants';
import { canAllocate, canAllocateAll } from '@/domain/decisions';
import {
  isAssistanceMode,
  isEvidenceDecision,
  isGalleryId,
  isNavigationMode,
  isStableId,
  isStation,
  isStrategyId,
  isTourMode,
} from '@/domain/guards';
import type {
  AssistanceMode,
  EvidenceDecision,
  GalleryId,
  GalleryProgress,
  NavigationMode,
  Station,
  StrategyId,
  TourMode,
  VisitorState,
} from '@/domain/types';
import {
  copyEvidenceDecision,
  createInitialGalleries,
  createInitialVisitorState,
  pickVisitorState,
  sanitizeVisitorState,
} from '@/domain/visitor';
import { createSafeStorage, getBrowserStorage } from './safe-storage';

export interface VisitorStatus {
  /** True once stored input has been read (or found missing/unreadable). Ephemeral. */
  isHydrated: boolean;
  /** False when the browser refused storage; the visit continues in memory. Ephemeral. */
  storageAvailable: boolean;
}

export interface VisitorActions {
  startVisit(tour: TourMode): void;
  /** Idempotent. Call only when a station's detail is actually opened. */
  markVisited(galleryId: GalleryId, station: Station): void;
  /** Commit on explicit confirmation only. Does not erase visits. */
  setStrategy(galleryId: GalleryId, strategy: StrategyId): void;
  /** Returns false (state unchanged) for invalid or over-budget amounts. */
  setInvestment(galleryId: GalleryId, amount: number): boolean;
  /** Atomic bulk reallocation; all-or-nothing. Returns false (state unchanged) if invalid. */
  setInvestments(allocations: Partial<Record<GalleryId, number>>): boolean;
  setAssistance(mode: AssistanceMode): void;
  setNavigation(mode: NavigationMode): void;
  /** Idempotent. `id` must be a stable kebab-case ID. */
  findAnomaly(id: string): void;
  /** Append-only audit entry. Ignores invalid entries and duplicate IDs. */
  recordEvidence(decision: EvidenceDecision): void;
  /** Clears visit data (progress, anomalies, evidence); keeps preferences. */
  resetVisit(): void;
  /** Clears everything including preferences and removes the stored record. Privacy page. */
  clearAllData(): void;
}

export type VisitorStore = VisitorState & VisitorStatus & VisitorActions;

export interface CreateVisitorStoreOptions {
  /** Defaults to the browser's localStorage (resolved lazily, never during prerender). */
  getStorage?: () => StateStorage | null;
}

export function createVisitorStore({ getStorage = getBrowserStorage }: CreateVisitorStoreOptions = {}) {
  // Assigned once the store exists; storage failures flip `storageAvailable`.
  let reportStorageFailure = () => {};
  const storage = createSafeStorage(getStorage, () => reportStorageFailure());

  const store = createStore<VisitorStore>()(
    persist<VisitorStore, [], [], VisitorState>(
      (set, get) => {
        const updateGallery = (
          galleryId: GalleryId,
          update: (progress: GalleryProgress) => GalleryProgress,
        ) =>
          set((state) => ({
            galleries: { ...state.galleries, [galleryId]: update(state.galleries[galleryId]) },
          }));

        return {
          ...createInitialVisitorState(),
          isHydrated: false,
          storageAvailable: true,

          startVisit(tour) {
            if (!isTourMode(tour)) return;
            set({ started: true, tour });
          },

          markVisited(galleryId, station) {
            if (!isGalleryId(galleryId) || !isStation(station)) return;
            if (get().galleries[galleryId].visited.includes(station)) return;
            updateGallery(galleryId, (progress) => ({
              ...progress,
              visited: STATIONS.filter((s) => s === station || progress.visited.includes(s)),
            }));
          },

          setStrategy(galleryId, strategy) {
            if (!isGalleryId(galleryId) || !isStrategyId(strategy)) return;
            if (get().galleries[galleryId].strategy === strategy) return;
            updateGallery(galleryId, (progress) => ({ ...progress, strategy }));
          },

          setInvestment(galleryId, amount) {
            if (!canAllocate(get(), galleryId, amount)) return false;
            if (get().galleries[galleryId].investment !== amount) {
              updateGallery(galleryId, (progress) => ({ ...progress, investment: amount }));
            }
            return true;
          },

          setInvestments(allocations) {
            if (typeof allocations !== 'object' || allocations === null) return false;
            if (!canAllocateAll(get(), allocations)) return false;
            set((state) => {
              const galleries = { ...state.galleries };
              for (const [id, amount] of Object.entries(allocations) as [GalleryId, number][]) {
                galleries[id] = { ...galleries[id], investment: amount };
              }
              return { galleries };
            });
            return true;
          },

          setAssistance(mode) {
            if (!isAssistanceMode(mode)) return;
            set((state) => ({ preferences: { ...state.preferences, assistance: mode } }));
          },

          setNavigation(mode) {
            if (!isNavigationMode(mode)) return;
            set((state) => ({ preferences: { ...state.preferences, navigation: mode } }));
          },

          findAnomaly(id) {
            if (!isStableId(id) || get().foundAnomalies.includes(id)) return;
            set((state) => ({ foundAnomalies: [...state.foundAnomalies, id] }));
          },

          recordEvidence(decision) {
            if (!isEvidenceDecision(decision)) return;
            if (get().evidenceDecisions.some((d) => d.id === decision.id)) return;
            set((state) => ({
              evidenceDecisions: [...state.evidenceDecisions, copyEvidenceDecision(decision)],
            }));
          },

          resetVisit() {
            const initial = createInitialVisitorState();
            set({
              started: initial.started,
              tour: initial.tour,
              galleries: createInitialGalleries(),
              foundAnomalies: [],
              evidenceDecisions: [],
            });
          },

          clearAllData() {
            set(createInitialVisitorState());
            store.persist.clearStorage();
          },
        };
      },
      {
        name: VISITOR_STORAGE_KEY,
        version: VISITOR_SCHEMA_VERSION,
        storage: createJSONStorage(() => storage),
        skipHydration: true,
        partialize: pickVisitorState,
        // Stored data is untrusted: validate field by field, ignore unknown keys.
        merge: (persisted, current) =>
          persisted == null ? current : { ...current, ...sanitizeVisitorState(persisted) },
        // No earlier schema exists; anything with another version is validated (→ defaults).
        migrate: (persisted) => sanitizeVisitorState(persisted),
        onRehydrateStorage: () => () => {
          // Runs after success *and* after errors such as malformed JSON (defaults kept).
          storage.enableWrites();
          store.setState({ isHydrated: true });
        },
      },
    ),
  );

  reportStorageFailure = () => {
    if (store.getState().storageAvailable) store.setState({ storageAvailable: false });
  };

  return store;
}

export type VisitorStoreApi = ReturnType<typeof createVisitorStore>;

/** App-wide singleton. Module evaluation is safe during prerender (no storage access). */
export const visitorStore = createVisitorStore();

/** React hook. A selector is required to avoid whole-store subscriptions. */
export function useVisitorStore<T>(selector: (state: VisitorStore) => T): T {
  return useStore(visitorStore, selector);
}

// Small, stable selectors shared across features.
export const selectIsHydrated = (s: VisitorStore) => s.isHydrated;
export const selectStorageAvailable = (s: VisitorStore) => s.storageAvailable;
export const selectPreferences = (s: VisitorStore) => s.preferences;
export const selectGalleries = (s: VisitorStore) => s.galleries;
export const selectGalleryProgress = (galleryId: GalleryId) => (s: VisitorStore) =>
  s.galleries[galleryId];
