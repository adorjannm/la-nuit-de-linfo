import { describe, expect, it, vi } from 'vitest';
import { GALLERY_IDS, ROUTES, STATIONS } from '@/domain/constants';
import type { CuratorEvent, GalleryProgress } from '@/domain/types';
import { createInitialVisitorState } from '@/domain/visitor';
import {
  getAutomaticPrompt,
  getCompletionEvent,
  getCuratorMessage,
  getManualHelp,
  getRouteEvent,
  PROMPT_INTERVAL_MS,
} from './dialogue';
import { emitCuratorEvent, subscribeToCuratorEvents } from './events';
import { ROOM_IDS, ROOM_INFO, roomRoute } from '@/features/walkthrough/rooms/chain';

const welcome = { type: 'welcome' } as const;
const exhibit = { type: 'exhibit-open', galleryId: 'planet', station: 'past' } as const;

describe('AURA prompting', () => {
  it('filters automatic dialogue by assistance level', () => {
    expect(getAutomaticPrompt(welcome, 'silent', undefined, 0)).toBeUndefined();
    expect(getAutomaticPrompt(exhibit, 'discreet', undefined, 0)).toBeUndefined();
    expect(getAutomaticPrompt(welcome, 'discreet', undefined, 0)?.message.title).toMatch(/welcome/i);
    expect(getAutomaticPrompt(exhibit, 'guided', undefined, 0)?.message.title).toMatch(/turning point/i);
    expect(getAutomaticPrompt(
      { type: 'insufficient-credits', galleryId: 'planet' }, 'discreet', undefined, 0,
    )?.message.action?.href).toBe(ROUTES.council);
  });

  it('waits eight seconds between unsolicited tips and suppresses repeated dialogue', () => {
    const previous = getAutomaticPrompt(welcome, 'guided', undefined, 0);
    expect(getAutomaticPrompt(exhibit, 'guided', previous, PROMPT_INTERVAL_MS - 1)).toBeUndefined();
    expect(getAutomaticPrompt(exhibit, 'guided', previous, PROMPT_INTERVAL_MS)?.time)
      .toBe(PROMPT_INTERVAL_MS);
    expect(getAutomaticPrompt(welcome, 'guided', previous, 30_000)).toBeUndefined();

    const firstExhibit = getAutomaticPrompt(exhibit, 'guided', undefined, 0);
    const sameDialogue = { ...exhibit, galleryId: 'essentials' } as const;
    expect(getAutomaticPrompt(sameDialogue, 'guided', firstExhibit, 30_000)).toBeUndefined();
  });

  it('gives each station meaningfully different guidance', () => {
    const messages = STATIONS.map((station) => getCuratorMessage({ ...exhibit, station }));
    expect(new Set(messages.map(({ text }) => text)).size).toBe(STATIONS.length);
  });

  it('matches only routes with dedicated automatic reactions', () => {
    expect(getRouteEvent(ROUTES.entrance)).toEqual(welcome);
    expect(getRouteEvent('/rooms/planet/')).toBeUndefined();
    expect(getRouteEvent(ROUTES.future)).toEqual({ type: 'future-enter' });
    expect(getRouteEvent(ROUTES.council)).toBeUndefined();
    expect(getRouteEvent(ROUTES.letter)).toBeUndefined();
    expect(getRouteEvent('/museum/')).toBeUndefined();
    expect(getRouteEvent('/museum/planet/')).toBeUndefined();
  });

  it('offers useful manual help from the current balance and Hall gate', () => {
    const state = createInitialVisitorState();
    state.galleries.planet.investment = 45;
    expect(getManualHelp(ROUTES.council, state).text).toContain('55 of your 100 credits');
    expect(getManualHelp(ROUTES.future, state).text).toContain('0 of 6 galleries');
  });

  it('tells the visitor where they are in each room and links the next room', () => {
    const state = createInitialVisitorState();
    ROOM_IDS.slice(0, -1).forEach((id, index) => {
      const next = ROOM_IDS[index + 1];
      const help = getManualHelp(roomRoute(id), state);
      expect(help.title).toBe(`You’re in the ${ROOM_INFO[id].title} room`);
      expect(help.text).toContain(`Room ${index + 1} of ${ROOM_IDS.length}.`);
      expect(help.text).toMatch(/drag to look around/i);
      expect(help.text).toMatch(/without a mouse/i);
      expect(help.text).toContain(`the ${ROOM_INFO[next].title} room`);
      expect(help.action).toEqual({ label: `Continue to ${ROOM_INFO[next].title}`, href: roomRoute(next) });
    });
    expect(getManualHelp('/rooms/society/', state).action?.href).toBe('/rooms/health/');
    expect(getManualHelp('/rooms/atrium/', state).title).toBe('Explore the museum');
  });

  it('points to the Hall from the last room and links it only once it is open', () => {
    const last = roomRoute(ROOM_IDS[ROOM_IDS.length - 1]);
    const locked = getManualHelp(last, createInitialVisitorState());
    expect(locked.text).toContain('Hall of Tomorrow');
    expect(locked.text).toContain('you’ve completed 0');
    expect(locked.action).toBeUndefined();

    const all = createInitialVisitorState();
    const complete: GalleryProgress = { visited: [...STATIONS], strategy: 'a', investment: 0 };
    for (const id of GALLERY_IDS) all.galleries[id] = complete;
    expect(getManualHelp(last, all).action?.href).toBe(ROUTES.future);
  });

  it('explains each secondary page with its own help', () => {
    const state = createInitialVisitorState();
    const pages = [ROUTES.sources, ROUTES.challenges, ROUTES.archive, ROUTES.gaia46, ROUTES.dataDetective];
    const fallback = getManualHelp(ROUTES.privacy, state);
    const help = pages.map((page) => getManualHelp(page, state));
    for (const message of help) expect(message.title).not.toBe(fallback.title);
    expect(new Set(help.map(({ title }) => title)).size).toBe(pages.length);
    expect(new Set(help.map(({ text }) => text)).size).toBe(pages.length);

    state.foundAnomalies = ['council-ledger'];
    expect(getManualHelp(ROUTES.archive, state).text).toContain('logged 1 of 4 archive anomalies');
  });

  it('answers each archive find in Discreet with its own line and the field notes', () => {
    const find = { type: 'anomaly-found', anomalyId: 'atrium-floor-plan' } as const;
    const prompt = getAutomaticPrompt(find, 'discreet', undefined, 0);
    expect(prompt?.message.title).toBe('Someone was here before you');
    expect(prompt?.message.action).toEqual({ label: 'Open your field notes', href: ROUTES.archive });
    const next = getAutomaticPrompt(
      { type: 'anomaly-found', anomalyId: 'council-ledger' }, 'discreet', prompt, PROMPT_INTERVAL_MS,
    );
    expect(next?.message.title).toBe('A signature from next year');
    expect(getAutomaticPrompt(find, 'silent', undefined, 0)).toBeUndefined();

    const unknown = getCuratorMessage({ type: 'anomaly-found', anomalyId: 'anomaly-1' });
    expect(unknown.title).toBe('An archive anomaly');
    expect(unknown.text).not.toMatch(/evidence/);
  });

  it('reacts once on completion and gives the Hall unlock priority for the sixth gallery', () => {
    const start = createInitialVisitorState();
    const first = createInitialVisitorState();
    const complete: GalleryProgress = { visited: [...STATIONS], strategy: 'a', investment: 0 };
    first.galleries.planet = complete;
    expect(getCompletionEvent(start, first)).toEqual({ type: 'gallery-complete', galleryId: 'planet' });
    expect(getCompletionEvent(first, start)).toBeUndefined();
    expect(getCompletionEvent(first, { ...first, galleries: { ...first.galleries } })).toBeUndefined();

    const all = createInitialVisitorState();
    for (const id of GALLERY_IDS) all.galleries[id] = complete;
    const five = { ...all, galleries: { ...all.galleries, planet: start.galleries.planet } };
    expect(getCompletionEvent(five, all)).toEqual({ type: 'all-complete' });
    expect(getManualHelp(ROUTES.future, all).action?.href).toBe(ROUTES.letter);
  });

  it('delivers typed events and removes the listener on cleanup', () => {
    const listener = vi.fn<(event: CuratorEvent) => void>();
    const unsubscribe = subscribeToCuratorEvents(listener);
    emitCuratorEvent(exhibit);
    unsubscribe();
    emitCuratorEvent(welcome);
    expect(listener).toHaveBeenCalledExactlyOnceWith(exhibit);
  });
});
