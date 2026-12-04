import { describe, expect, it, vi } from 'vitest';
import { GALLERY_IDS, ROUTES, STATIONS } from '@/domain/constants';
import type { CuratorEvent, GalleryProgress } from '@/domain/types';
import { createInitialVisitorState } from '@/domain/visitor';
import { TIMELINES } from '@/features/decision/timeline-registry';
import { roomRoute } from '@/features/walkthrough/rooms/chain';
import {
  getAutomaticPrompt,
  getCompletionEvent,
  getCuratorMessage,
  getManualHelp,
  getRouteEvent,
  PROMPT_INTERVAL_MS,
} from './dialogue';
import { emitCuratorEvent, subscribeToCuratorEvents } from './events';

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
    )?.message.action?.href).toBe(roomRoute('chamber'));
  });

  it('waits eight seconds between unsolicited tips and suppresses repeated dialogue', () => {
    const previous = getAutomaticPrompt(welcome, 'guided', undefined, 0);
    expect(getAutomaticPrompt(exhibit, 'guided', previous, PROMPT_INTERVAL_MS - 1)).toBeUndefined();
    expect(getAutomaticPrompt(exhibit, 'guided', previous, PROMPT_INTERVAL_MS)?.time)
      .toBe(PROMPT_INTERVAL_MS);
    expect(getAutomaticPrompt(welcome, 'guided', previous, 30_000)).toBeUndefined();

    const firstExhibit = getAutomaticPrompt(exhibit, 'guided', undefined, 0);
    const sameDialogue = { ...exhibit, galleryId: 'culture' } as const;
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

  it('offers useful manual help in the Decision Chamber and at the Hall gate', () => {
    const state = createInitialVisitorState();
    expect(getManualHelp(ROUTES.council, state).title).toBe('Visit every gallery first');
    expect(getManualHelp(ROUTES.future, state).text).toContain('0 of 6 galleries');

    for (const id of GALLERY_IDS) state.galleries[id].visited = ['past', 'present'];
    state.erasures = { planet: TIMELINES.planet.items[0].id };
    const help = getManualHelp(ROUTES.council, state);
    expect(help.text).toContain('Erase exactly one moment in each gallery');
    expect(help.text).toContain('You have chosen 1 of 6');
    expect(help.text).not.toMatch(/credit/i);
    expect(getManualHelp(ROUTES.future, state).action?.href).toBe(roomRoute('chamber'));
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
    expect(getCuratorMessage({ type: 'all-complete' }).action?.href).toBe(roomRoute('chamber'));
    expect(getManualHelp(ROUTES.future, all).action?.href).toBe(roomRoute('chamber'));
    all.erasures = Object.fromEntries(GALLERY_IDS.map((id) => [id, TIMELINES[id].items[1].id]));
    all.erasuresConfirmed = true;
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
