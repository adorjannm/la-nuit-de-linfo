/**
 * The tour's single store: where the visitor is, what they erased, and which overlay is open.
 * The scene engine, the rooms and the HUD talk to each other only through it.
 *
 * Persisted (localStorage `museum2046:tour:v1`): the visit itself. Everything else is ephemeral.
 * Hydration is explicit: call `hydrateTourStore()` once from a client effect. Until then the
 * store holds the initial state and writes nothing, so a saved visit is never clobbered.
 *
 * Movement protocol:
 *   HUD or scene  → requestMove(to)   sets `travel` (same room only; sealed gates refuse)
 *   scene engine  → walks the camera, then arrive(travel)
 *   arrive(door)  → keeps walking: `travel` becomes the arrival spot in the neighbouring room
 *   teleport(to)  → jumps (map, accessibility, reduced motion); bumps `teleports` so the engine snaps
 */
import { create } from 'zustand';
import { createJSONStorage, persist, type StateStorage } from 'zustand/middleware';
import {
  TOPIC_IDS,
  type Deletions,
  type Overlay,
  type SceneStatus,
  type TopicId,
  type TourLocation,
  type TourReview,
  type TourSettings,
} from '../contracts';
import { TOPICS, getItem } from '../content';
import { validDeletions } from '../domain/future';
import {
  ROOM_LAYOUTS,
  START_LOCATION,
  canPass,
  getWaypoint,
  isRoomReachable,
  isTopicRoom,
  isValidLocation,
  linkedLocation,
  nextRoom,
} from '../layout';

export const TOUR_STORAGE_KEY = 'museum2046:tour:v1';
export const REVIEW_COMMENT_MAX = 600;

export const DEFAULT_SETTINGS: TourSettings = { quality: 'auto', sound: false, motion: 'system', hints: true };

/** Persisted. */
export interface TourVisit {
  /** The visitor left the title screen. */
  started: boolean;
  /** Where the visitor stands (or stood when the walk began). */
  location: TourLocation;
  /** Ids of exhibits the visitor has stood in front of. */
  seenItems: string[];
  /** One erased item id per decided topic. Final for this visit. */
  deletions: Deletions;
  review: TourReview | null;
  /** Ids of anomalies found (Glitch in the Matrix). */
  foundGlitches: string[];
  settings: TourSettings;
}

/** Ephemeral. */
export interface TourRuntime {
  hydrated: boolean;
  /** Destination while walking; null when standing. */
  travel: TourLocation | null;
  /** Incremented on every jump: the engine snaps the camera to `location`. */
  teleports: number;
  overlay: Overlay;
  /** Which topic the 'compare' overlay shows; null = the whole picture. */
  compareTopic: TopicId | null;
  sceneStatus: SceneStatus;
}

export interface TourActions {
  start(): void;
  /** Ask to walk to a waypoint of the current room. False if refused (unknown, sealed gate, mid-portal). */
  requestMove(to: TourLocation): boolean;
  /** Engine only: the camera reached `at`. */
  arrive(at: TourLocation): void;
  /** Jump to any reachable room. False if refused. */
  teleport(to: TourLocation): boolean;
  /** Erase one of the topic's four items. One decision per topic per visit. False if refused. */
  erase(topic: TopicId, itemId: string): boolean;
  openOverlay(overlay: Exclude<Overlay, null>, compareTopic?: TopicId | null): void;
  closeOverlay(): void;
  setSetting<K extends keyof TourSettings>(key: K, value: TourSettings[K]): void;
  /** False if the rating is not 1..5. */
  submitReview(rating: number, comment: string): boolean;
  findGlitch(id: string): void;
  setSceneStatus(status: SceneStatus): void;
  /** New visit: clears progress and decisions, keeps settings and the last review. */
  restart(): void;
}

export type TourStore = TourVisit & TourRuntime & TourActions;

export function createInitialVisit(settings: TourSettings = DEFAULT_SETTINGS): TourVisit {
  return {
    started: false,
    location: START_LOCATION,
    seenItems: [],
    deletions: {},
    review: null,
    foundGlitches: [],
    settings,
  };
}

const isRecord = (value: unknown): value is Record<string, unknown> => typeof value === 'object' && value !== null;
const strings = (value: unknown): string[] =>
  Array.isArray(value) ? value.filter((entry): entry is string => typeof entry === 'string') : [];

function sanitizeSettings(value: unknown): TourSettings {
  if (!isRecord(value)) return DEFAULT_SETTINGS;
  const { quality, sound, motion, hints } = value;
  return {
    quality: quality === 'high' || quality === 'low' ? quality : 'auto',
    sound: sound === true,
    motion: motion === 'reduced' || motion === 'full' ? motion : 'system',
    hints: hints !== false,
  };
}

function sanitizeReview(value: unknown): TourReview | null {
  if (!isRecord(value)) return null;
  const { rating, comment, at } = value;
  if (typeof rating !== 'number' || !Number.isInteger(rating) || rating < 1 || rating > 5) return null;
  return {
    rating,
    comment: typeof comment === 'string' ? comment.slice(0, REVIEW_COMMENT_MAX) : '',
    at: typeof at === 'string' ? at : '',
  };
}

/** Never trust storage: anything invalid falls back to a fresh visit. */
export function sanitizeVisit(value: unknown): TourVisit {
  const initial = createInitialVisit();
  if (!isRecord(value)) return initial;

  const deletions = validDeletions(isRecord(value.deletions) ? (value.deletions as Deletions) : {});
  let location = START_LOCATION;
  const stored = value.location as TourLocation | undefined;
  if (isValidLocation(stored) && isRoomReachable(stored.room, deletions)) {
    // A visit saved in a doorway resumes inside the room.
    const door = getWaypoint(stored.room, stored.waypoint)?.kind === 'door';
    location = door ? { room: stored.room, waypoint: ROOM_LAYOUTS[stored.room].arriveFromPrevious } : { room: stored.room, waypoint: stored.waypoint };
  }

  return {
    started: value.started === true,
    location,
    seenItems: [...new Set(strings(value.seenItems).filter((id) => getItem(id) !== undefined))],
    deletions,
    review: sanitizeReview(value.review),
    foundGlitches: [...new Set(strings(value.foundGlitches))].slice(0, 32),
    settings: sanitizeSettings(value.settings),
  };
}

/* Storage that never throws; falls back to memory when the browser refuses localStorage. */
let writable = false;
const memory = new Map<string, string>();
/** The last record written per key: most updates change nothing that is saved. */
const lastWritten = new Map<string, string>();
const storage: StateStorage = {
  getItem(name) {
    try {
      return window.localStorage.getItem(name);
    } catch {
      return memory.get(name) ?? null;
    }
  },
  setItem(name, value) {
    if (!writable) return;
    // A walk or an overlay changes the store but not the saved visit: do not rewrite the same record.
    if (lastWritten.get(name) === value) return;
    lastWritten.set(name, value);
    try {
      window.localStorage.setItem(name, value);
    } catch {
      memory.set(name, value);
    }
  },
  removeItem(name) {
    lastWritten.delete(name);
    try {
      window.localStorage.removeItem(name);
    } catch {
      memory.delete(name);
    }
  },
};

export const useTourStore = create<TourStore>()(
  persist<TourStore, [], [], TourVisit>(
    (set, get) => ({
      ...createInitialVisit(),
      hydrated: false,
      travel: null,
      teleports: 0,
      overlay: null,
      compareTopic: null,
      sceneStatus: 'loading',

      start() {
        set({ started: true, overlay: null });
      },

      requestMove(to) {
        const state = get();
        if (!state.started) return false;
        // Walking through a portal cannot be interrupted.
        if (state.travel && state.travel.room !== state.location.room) return false;
        if (to.room !== state.location.room) return false;
        const waypoint = getWaypoint(to.room, to.waypoint);
        if (!waypoint) return false;
        if (waypoint.kind === 'door' && waypoint.doorTo && !canPass(to.room, waypoint.doorTo, state.deletions)) return false;
        if (!state.travel && to.waypoint === state.location.waypoint) return false;
        set({ travel: { room: to.room, waypoint: to.waypoint }, overlay: null });
        return true;
      },

      arrive(at) {
        const waypoint = getWaypoint(at.room, at.waypoint);
        if (!waypoint) return;
        const state = get();
        const here: TourLocation = { room: at.room, waypoint: at.waypoint };

        if (waypoint.kind === 'door' && waypoint.doorTo) {
          const linked = canPass(at.room, waypoint.doorTo, state.deletions) ? linkedLocation(at.room, waypoint.doorTo) : null;
          if (linked) {
            set({ location: here, travel: linked });
            return;
          }
          // The shop's exit leads out of the museum.
          const leaving = waypoint.doorTo === 'next' && nextRoom(at.room) === null;
          set({ location: here, travel: null, overlay: leaving ? 'farewell' : state.overlay });
          return;
        }

        let seenItems = state.seenItems;
        if (waypoint.kind === 'exhibit' && waypoint.slot !== undefined && isTopicRoom(at.room)) {
          const itemId = TOPICS[at.room].items[waypoint.slot].id;
          if (!seenItems.includes(itemId)) seenItems = [...seenItems, itemId];
        }
        set({ location: here, travel: null, seenItems });
      },

      teleport(to) {
        const state = get();
        if (!isValidLocation(to) || !isRoomReachable(to.room, state.deletions)) return false;
        set({
          started: true,
          location: { room: to.room, waypoint: to.waypoint },
          travel: null,
          teleports: state.teleports + 1,
          overlay: null,
        });
        return true;
      },

      erase(topic, itemId) {
        const state = get();
        if (state.deletions[topic] !== undefined) return false;
        if (!TOPICS[topic]?.items.some((item) => item.id === itemId)) return false;
        set({ deletions: { ...state.deletions, [topic]: itemId } });
        return true;
      },

      openOverlay(overlay, compareTopic = null) {
        set({ overlay, compareTopic: overlay === 'compare' ? compareTopic : null });
      },

      closeOverlay() {
        set({ overlay: null });
      },

      setSetting(key, value) {
        set((state) => ({ settings: sanitizeSettings({ ...state.settings, [key]: value }) }));
      },

      submitReview(rating, comment) {
        const review = sanitizeReview({ rating, comment: comment.trim(), at: new Date().toISOString() });
        if (!review) return false;
        set({ review });
        return true;
      },

      findGlitch(id) {
        const state = get();
        if (typeof id !== 'string' || id === '' || state.foundGlitches.includes(id)) return;
        set({ foundGlitches: [...state.foundGlitches, id] });
      },

      setSceneStatus(status) {
        if (get().sceneStatus !== status) set({ sceneStatus: status });
      },

      restart() {
        set((state) => ({
          ...createInitialVisit(state.settings),
          review: state.review,
          travel: null,
          teleports: state.teleports + 1,
          overlay: null,
          compareTopic: null,
        }));
      },
    }),
    {
      name: TOUR_STORAGE_KEY,
      version: 1,
      storage: createJSONStorage(() => storage),
      skipHydration: true,
      partialize: (state) => ({
        started: state.started,
        location: state.location,
        seenItems: state.seenItems,
        deletions: state.deletions,
        review: state.review,
        foundGlitches: state.foundGlitches,
        settings: state.settings,
      }),
      merge: (persisted, current) => ({ ...current, ...sanitizeVisit(persisted) }),
    },
  ),
);

/** Read the saved visit. Call once from a client effect; safe to call again. */
export async function hydrateTourStore(): Promise<void> {
  if (useTourStore.getState().hydrated) return;
  await useTourStore.persist.rehydrate();
  writable = true;
  useTourStore.setState({ hydrated: true });
}

/**
 * Debugging and tests: decide every undecided room by erasing its first or last item, so every
 * room is reachable. `scripts/lme-shot.mjs --decide=first|last` uses it.
 */
export function decideAllRooms(which: 'first' | 'last' = 'first'): void {
  const next: Deletions = { ...useTourStore.getState().deletions };
  for (const topic of TOPIC_IDS) {
    if (next[topic] === undefined) next[topic] = TOPICS[topic].items[which === 'first' ? 0 : 3].id;
  }
  useTourStore.setState({ deletions: next });
}

declare global {
  interface Window {
    /** Test and debugging handles. Not an API. */
    __tourStore?: typeof useTourStore;
    __tourDebug?: { decideAll: typeof decideAllRooms };
  }
}

if (typeof window !== 'undefined') {
  window.__tourStore = useTourStore;
  window.__tourDebug = { decideAll: decideAllRooms };
}
