import { beforeEach, describe, expect, it } from 'vitest';
import { type TourSettings } from '../contracts';
import { TOPICS } from '../content';
import { ROOM_LAYOUTS, START_LOCATION } from '../layout';
import { DEFAULT_SETTINGS, createInitialVisit, sanitizeVisit, useTourStore, type TourStore } from './tour-store';

const planetItem = (slot: 0 | 1 | 2 | 3) => TOPICS.planet.items[slot].id;

function reset(patch: Partial<TourStore> = {}) {
  useTourStore.setState({
    ...createInitialVisit(),
    hydrated: false,
    travel: null,
    teleports: 0,
    overlay: null,
    compareTopic: null,
    sceneStatus: 'loading',
    started: true,
    ...patch,
  });
}

const state = () => useTourStore.getState();

describe('tour store: requestMove', () => {
  beforeEach(() => reset());

  it('refuses before the tour started', () => {
    reset({ started: false });
    expect(state().requestMove({ room: 'entrance', waypoint: 'hologram' })).toBe(false);
    expect(state().travel).toBeNull();
  });

  it('accepts a waypoint of the current room and closes the overlay', () => {
    reset({ overlay: 'settings' });
    expect(state().requestMove({ room: 'entrance', waypoint: 'hologram' })).toBe(true);
    expect(state().travel).toEqual({ room: 'entrance', waypoint: 'hologram' });
    expect(state().overlay).toBeNull();
  });

  it('refuses another room', () => {
    expect(state().requestMove({ room: 'planet', waypoint: 'entry' })).toBe(false);
  });

  it('refuses an unknown waypoint', () => {
    expect(state().requestMove({ room: 'entrance', waypoint: 'nowhere' })).toBe(false);
  });

  it('refuses a sealed exit and accepts it once the room is decided', () => {
    reset({ location: { room: 'planet', waypoint: 'entry' } });
    expect(state().requestMove({ room: 'planet', waypoint: 'exit' })).toBe(false);
    expect(state().erase('planet', planetItem(0))).toBe(true);
    expect(state().requestMove({ room: 'planet', waypoint: 'exit' })).toBe(true);
  });

  it('refuses the spot the visitor already stands on', () => {
    expect(state().requestMove({ room: 'entrance', waypoint: 'spawn' })).toBe(false);
  });

  it('refuses while walking through a portal', () => {
    reset({ location: { room: 'entrance', waypoint: 'exit' }, travel: { room: 'planet', waypoint: 'entry' } });
    expect(state().requestMove({ room: 'entrance', waypoint: 'hologram' })).toBe(false);
  });
});

describe('tour store: arrive', () => {
  beforeEach(() => reset({ location: { room: 'planet', waypoint: 'entry' } }));

  it('records the exhibit as seen, once', () => {
    state().arrive({ room: 'planet', waypoint: 'item-1' });
    expect(state().location).toEqual({ room: 'planet', waypoint: 'item-1' });
    expect(state().seenItems).toEqual([planetItem(1)]);
    state().arrive({ room: 'planet', waypoint: 'item-1' });
    expect(state().seenItems).toEqual([planetItem(1)]);
  });

  it('clears travel when standing', () => {
    useTourStore.setState({ travel: { room: 'planet', waypoint: 'item-0' } });
    state().arrive({ room: 'planet', waypoint: 'item-0' });
    expect(state().travel).toBeNull();
  });

  it('continues into the neighbour at an open door', () => {
    reset({ location: { room: 'entrance', waypoint: 'spawn' } });
    state().arrive({ room: 'entrance', waypoint: 'exit' });
    expect(state().location).toEqual({ room: 'entrance', waypoint: 'exit' });
    expect(state().travel).toEqual({ room: 'planet', waypoint: ROOM_LAYOUTS.planet.arriveFromPrevious });
  });

  it('continues backwards through the back door', () => {
    state().arrive({ room: 'planet', waypoint: 'back' });
    expect(state().travel).toEqual({ room: 'entrance', waypoint: ROOM_LAYOUTS.entrance.arriveFromNext });
  });

  it('stops at a sealed gate', () => {
    state().arrive({ room: 'planet', waypoint: 'exit' });
    expect(state().travel).toBeNull();
    expect(state().location).toEqual({ room: 'planet', waypoint: 'exit' });
  });

  it("opens 'farewell' at the shop exit", () => {
    reset({ location: { room: 'shop', waypoint: 'entry' } });
    state().arrive({ room: 'shop', waypoint: 'exit' });
    expect(state().overlay).toBe('farewell');
    expect(state().travel).toBeNull();
  });

  it('ignores unknown waypoints', () => {
    state().arrive({ room: 'planet', waypoint: 'nowhere' });
    expect(state().location).toEqual({ room: 'planet', waypoint: 'entry' });
  });
});

describe('tour store: teleport', () => {
  beforeEach(() => reset());

  it('jumps to reachable rooms and bumps teleports', () => {
    expect(state().teleport({ room: 'planet', waypoint: 'item-2' })).toBe(true);
    expect(state().location).toEqual({ room: 'planet', waypoint: 'item-2' });
    expect(state().teleports).toBe(1);
  });

  it('refuses unreachable rooms and unknown waypoints', () => {
    expect(state().teleport({ room: 'society', waypoint: 'entry' })).toBe(false);
    expect(state().teleport({ room: 'hall', waypoint: 'core' })).toBe(false);
    expect(state().teleport({ room: 'planet', waypoint: 'nowhere' })).toBe(false);
    expect(state().teleports).toBe(0);
    expect(state().location).toEqual(START_LOCATION);
  });

  it('opens more rooms as decisions are made', () => {
    state().erase('planet', planetItem(0));
    expect(state().teleport({ room: 'society', waypoint: 'entry' })).toBe(true);
  });
});

describe('tour store: erase', () => {
  beforeEach(() => reset());

  it('erases once per topic', () => {
    expect(state().erase('planet', planetItem(0))).toBe(true);
    expect(state().erase('planet', planetItem(1))).toBe(false);
    expect(state().deletions).toEqual({ planet: planetItem(0) });
  });

  it("only with that topic's item", () => {
    expect(state().erase('planet', TOPICS.society.items[0].id)).toBe(false);
    expect(state().erase('planet', 'nope')).toBe(false);
    expect(state().deletions).toEqual({});
  });

  it('keeps decisions of other topics', () => {
    state().erase('planet', planetItem(0));
    state().erase('society', TOPICS.society.items[2].id);
    expect(Object.keys(state().deletions)).toEqual(['planet', 'society']);
  });
});

describe('tour store: restart', () => {
  it('clears the visit but keeps settings and review', () => {
    const settings: TourSettings = { quality: 'low', sound: true, motion: 'reduced', hints: false };
    const review = { rating: 4, comment: 'Great', at: '2026-12-04T00:00:00.000Z' };
    reset({
      settings,
      review,
      deletions: { planet: planetItem(0) },
      seenItems: [planetItem(0)],
      foundGlitches: ['g1'],
      location: { room: 'hall', waypoint: 'core' },
      overlay: 'farewell',
    });
    state().restart();
    expect(state().settings).toEqual(settings);
    expect(state().review).toEqual(review);
    expect(state().started).toBe(false);
    expect(state().deletions).toEqual({});
    expect(state().seenItems).toEqual([]);
    expect(state().foundGlitches).toEqual([]);
    expect(state().location).toEqual(START_LOCATION);
    expect(state().overlay).toBeNull();
    expect(state().teleports).toBe(1);
  });

  it('does not mutate the default settings', () => {
    reset({ settings: DEFAULT_SETTINGS });
    state().setSetting('sound', true);
    expect(DEFAULT_SETTINGS.sound).toBe(false);
  });
});

describe('sanitizeVisit', () => {
  const fresh = createInitialVisit();

  it('falls back to a fresh visit for garbage', () => {
    for (const garbage of [null, undefined, 42, 'x', true]) expect(sanitizeVisit(garbage)).toEqual(fresh);
  });

  it('survives garbage fields', () => {
    const visit = sanitizeVisit({
      started: 'yes',
      location: 'planet',
      seenItems: 'no',
      deletions: 7,
      review: { rating: 9 },
      foundGlitches: [1, 'a', 'a'],
      settings: 'x',
    });
    expect(visit.started).toBe(false);
    expect(visit.location).toEqual(START_LOCATION);
    expect(visit.seenItems).toEqual([]);
    expect(visit.deletions).toEqual({});
    expect(visit.review).toBeNull();
    expect(visit.foundGlitches).toEqual(['a']);
    expect(visit.settings).toEqual(DEFAULT_SETTINGS);
  });

  it('drops unknown and misfiled deletions and unknown seen items', () => {
    const visit = sanitizeVisit({
      deletions: { planet: 'nope', society: planetItem(0), health: TOPICS.health.items[0].id, bogus: 'x' },
      seenItems: [planetItem(0), planetItem(0), 'nope', 3],
    });
    expect(visit.deletions).toEqual({ health: TOPICS.health.items[0].id });
    expect(visit.seenItems).toEqual([planetItem(0)]);
  });

  it('resets unknown or unreachable rooms to the start', () => {
    expect(sanitizeVisit({ location: { room: 'moon', waypoint: 'spawn' } }).location).toEqual(START_LOCATION);
    expect(sanitizeVisit({ location: { room: 'planet', waypoint: 'nowhere' } }).location).toEqual(START_LOCATION);
    expect(sanitizeVisit({ location: { room: 'hall', waypoint: 'core' } }).location).toEqual(START_LOCATION);
    expect(sanitizeVisit({ location: { room: 'society', waypoint: 'entry' } }).location).toEqual(START_LOCATION);
  });

  it('keeps a reachable location', () => {
    const deletions = { planet: planetItem(0) };
    expect(sanitizeVisit({ deletions, location: { room: 'society', waypoint: 'item-1' } }).location).toEqual({
      room: 'society',
      waypoint: 'item-1',
    });
  });

  it('resumes inside the room when saved at a door waypoint', () => {
    const visit = sanitizeVisit({ location: { room: 'planet', waypoint: 'back' } });
    expect(visit.location).toEqual({ room: 'planet', waypoint: ROOM_LAYOUTS.planet.arriveFromPrevious });
    const exit = sanitizeVisit({ location: { room: 'entrance', waypoint: 'exit' } });
    expect(exit.location).toEqual({ room: 'entrance', waypoint: ROOM_LAYOUTS.entrance.arriveFromPrevious });
  });
});
