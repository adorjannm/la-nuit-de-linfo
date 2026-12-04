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

const welcome = { type: 'welcome' } as const;
const exhibit = { type: 'exhibit-open', galleryId: 'planet', station: 'past' } as const;

describe('AURA prompting', () => {
  it('filters automatic dialogue by assistance level', () => {
    expect(getAutomaticPrompt(welcome, 'silent', undefined, 0)).toBeUndefined();
    expect(getAutomaticPrompt(exhibit, 'discreet', undefined, 0)).toBeUndefined();
    expect(getAutomaticPrompt(welcome, 'discreet', undefined, 0)?.message.title).toMatch(/welcome/i);
    expect(getAutomaticPrompt(exhibit, 'guided', undefined, 0)).toBeDefined();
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

  it('greets only on the tour and stays quiet on the information pages', () => {
    expect(getRouteEvent(ROUTES.entrance)).toEqual(welcome);
    for (const path of [ROUTES.sources, ROUTES.credits, ROUTES.privacy, ROUTES.challenges, ROUTES.gaia46]) {
      expect(getRouteEvent(path)).toBeUndefined();
    }
    expect(getRouteEvent('/museum/planet/')).toBeUndefined();
  });

  it('answers a request for help outside the tour with one line back to the museum', () => {
    for (const path of [ROUTES.sources, ROUTES.credits, ROUTES.privacy, ROUTES.challenges, '/nowhere/']) {
      const help = getManualHelp(path);
      expect(help.action).toEqual({ label: 'Back to the museum', href: ROUTES.entrance });
      expect(help.text).not.toMatch(/atrium|six galleries|credits|Council/i);
    }
    expect(getManualHelp(ROUTES.entrance).action).toBeUndefined();
  });

  it('never links to a page that was removed', () => {
    const events: CuratorEvent[] = [
      welcome,
      exhibit,
      { type: 'gallery-enter', galleryId: 'planet' },
      { type: 'insufficient-credits', galleryId: 'planet' },
      { type: 'gallery-complete', galleryId: 'planet' },
      { type: 'all-complete' },
      { type: 'future-enter' },
      { type: 'anomaly-found', anomalyId: 'atrium-floor-plan' },
      { type: 'inactivity' },
    ];
    for (const event of events) {
      const { action, text } = getCuratorMessage(event);
      if (action && 'href' in action) expect(action.href).toBe(ROUTES.entrance);
      expect(text).not.toMatch(/atrium|six galleries|Council/i);
    }
  });

  it('reacts once on completion and gives the full set priority', () => {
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
