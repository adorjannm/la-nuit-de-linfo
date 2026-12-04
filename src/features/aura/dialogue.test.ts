import { describe, expect, it, vi } from 'vitest';
import { GALLERY_IDS, ROUTES, STATIONS, galleryRoute } from '@/domain/constants';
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
    )?.message.action).toHaveProperty('href', ROUTES.council);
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
    expect(getRouteEvent(galleryRoute('planet'))).toEqual({ type: 'gallery-enter', galleryId: 'planet' });
    expect(getRouteEvent(ROUTES.future)).toEqual({ type: 'future-enter' });
    expect(getRouteEvent(ROUTES.council)).toBeUndefined();
    expect(getRouteEvent(ROUTES.letter)).toBeUndefined();
    expect(getRouteEvent('/museum/mars/')).toBeUndefined();
    expect(getRouteEvent('/museum/planet/unknown/')).toBeUndefined();
  });

  it('offers useful manual help from the current balance and Hall gate', () => {
    const state = createInitialVisitorState();
    state.galleries.planet.investment = 45;
    expect(getManualHelp(ROUTES.council, state).text).toContain('55 of your 100 credits');
    expect(getManualHelp(ROUTES.future, state).text).toContain('0 of 6 galleries');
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
    expect(getManualHelp(ROUTES.future, all).action).toHaveProperty('href', ROUTES.letter);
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

describe('tour hints and frequency stops', () => {
  const hint = (level: 'key' | 'tip' | 'chatter', id: string = level): CuratorEvent => ({
    type: 'tour-hint',
    hint: { id, level, title: `Title ${id}`, text: `Text ${id}`, action: { label: 'Take me there', actionId: 'go' } },
  });

  it('lets more through as the slider moves from quiet to chatty', () => {
    expect(getAutomaticPrompt(hint('key'), 'silent', undefined, 0)).toBeUndefined();
    expect(getAutomaticPrompt(hint('key'), 'discreet', undefined, 0)?.message.action).toEqual({ label: 'Take me there', actionId: 'go' });
    expect(getAutomaticPrompt(hint('tip'), 'discreet', undefined, 0)).toBeUndefined();
    expect(getAutomaticPrompt(hint('tip'), 'guided', undefined, 0)).toBeDefined();
    expect(getAutomaticPrompt(hint('chatter'), 'chatty', undefined, 0)).toBeUndefined();
    expect(getAutomaticPrompt(hint('chatter'), 'clippy', undefined, 0)).toBeDefined();
  });

  it('never makes a key warning wait, and Clippy mode never waits at all', () => {
    const previous = getAutomaticPrompt(hint('tip', 'a'), 'guided', undefined, 0);
    expect(getAutomaticPrompt(hint('tip', 'b'), 'guided', previous, 1)).toBeUndefined();
    expect(getAutomaticPrompt(hint('key', 'c'), 'guided', previous, 1)).toBeDefined();
    expect(getAutomaticPrompt(hint('tip', 'a'), 'clippy', previous, 1)).toBeDefined();
  });

  it('runs registered actions', async () => {
    const { registerCuratorAction, runCuratorAction } = await import('./events');
    const run = vi.fn();
    const unregister = registerCuratorAction('go', run);
    expect(runCuratorAction('go')).toBe(true);
    unregister();
    expect(runCuratorAction('go')).toBe(false);
    expect(run).toHaveBeenCalledOnce();
  });
});
