'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useId, useRef, useState } from 'react';
import { canEnterFuture } from '@/domain/completion';
import { ASSISTANCE_MODES, ROUTES } from '@/domain/constants';
import { isAssistanceMode } from '@/domain/guards';
import type { AssistanceMode } from '@/domain/types';
import { useIsHydrated } from '@/state/hydration';
import { selectStorageAvailable, useVisitorStore, visitorStore } from '@/state/visitor-store';
import {
  getAutomaticPrompt,
  getCompletionEvent,
  getCuratorMessage,
  getManualHelp,
  getRouteEvent,
  type CuratorMessage,
  type PresentedPrompt,
} from './dialogue';
import { emitCuratorEvent, subscribeToCuratorEvents } from './events';
import { AuraPortrait } from './portrait';
import styles from './aura.module.css';

const assistanceLabels: Record<AssistanceMode, string> = {
  silent: 'Silent',
  discreet: 'Discreet',
  guided: 'Guided',
};

export function Aura() {
  const pathname = usePathname();
  const path = pathname.endsWith('/') ? pathname : `${pathname}/`;
  const hydrated = useIsHydrated();
  const assistance = useVisitorStore((state) => state.preferences.assistance);
  const setAssistance = useVisitorStore((state) => state.setAssistance);
  const storageAvailable = useVisitorStore(selectStorageAvailable);
  const futureUnlocked = useVisitorStore(canEnterFuture);
  const canGreet = hydrated && (path !== ROUTES.future || futureUnlocked);
  const [promptPath, setPromptPath] = useState(path);
  const [visible, setPrompt] = useState<CuratorMessage | null>(null);
  const [clearance, setClearance] = useState(0);
  const widget = useRef<HTMLElement>(null);
  const launcher = useRef<HTMLButtonElement>(null);
  const panel = useRef<HTMLElement>(null);
  const lastAutomatic = useRef<PresentedPrompt>(undefined);
  const contextualHelp = useRef<CuratorMessage>(undefined);
  const panelId = useId();
  const headingId = useId();
  const frequencyId = useId();
  const hintId = useId();
  // The root layout stays mounted during navigation. Close tips from the previous page.
  if (promptPath !== path) {
    setPromptPath(path);
    setPrompt(null);
  }

  useEffect(() => {
    contextualHelp.current = undefined;
    return subscribeToCuratorEvents((event) => {
      const state = visitorStore.getState();
      if (!state.isHydrated) return;
      if (event.type !== 'welcome' && event.type !== 'gallery-enter' && event.type !== 'future-enter') {
        contextualHelp.current = getCuratorMessage(event);
      }
      // An automatic update must not replace a control someone is using.
      if (panel.current?.contains(document.activeElement)) return;
      const next = getAutomaticPrompt(event, state.preferences.assistance, lastAutomatic.current, performance.now());
      if (!next) return;
      lastAutomatic.current = next;
      setPrompt(next.message);
    });
  }, [path]);

  useEffect(() => {
    if (!canGreet) return;
    const event = getRouteEvent(path);
    if (event) emitCuratorEvent(event);
  }, [path, canGreet]);

  useEffect(() => {
    return visitorStore.subscribe((current, previous) => {
      if (!current.isHydrated || !previous.isHydrated) return;
      const event = getCompletionEvent(previous, current);
      if (event) emitCuratorEvent(event);
    });
  }, []);

  // The widget overlays the bottom of the viewport: fixed in the corner on wide screens, sticky
  // across the bottom below 40rem. An open panel must never hide a control (PRODUCT_SPEC §6).
  // On wide screens the page could not scroll a control out from under it, so the spacer below
  // reserves the widget's footprint after the page. On both layouts root scroll padding keeps
  // keyboard focus above the widget (WCAG 2.4.11). The sticky layout needs no spacer because it
  // already ends the page flow.
  useEffect(() => {
    const element = widget.current;
    if (!element) return;
    const root = document.documentElement;
    const measure = () => {
      // No box when hidden for print: then nothing overlays the page.
      const shown = element.getClientRects().length > 0;
      const { position } = getComputedStyle(element);
      const bounds = element.getBoundingClientRect();
      const footprint = shown && position === 'fixed' ? Math.max(0, Math.ceil(root.clientHeight - bounds.top)) : 0;
      const overlay = shown && position === 'sticky' ? Math.ceil(bounds.height) : footprint;
      root.style.scrollPaddingBlockEnd = overlay ? `${overlay}px` : '';
      setClearance(footprint);
    };
    measure();
    // Opening or closing the panel resizes the widget; crossing 40rem switches fixed/sticky.
    const observer = new ResizeObserver(measure);
    observer.observe(element);
    window.addEventListener('resize', measure);
    return () => {
      observer.disconnect();
      window.removeEventListener('resize', measure);
      root.style.scrollPaddingBlockEnd = '';
    };
  }, []);

  function dismiss() {
    if (panel.current?.contains(document.activeElement)) launcher.current?.focus();
    setPrompt(null);
  }

  function summon() {
    if (visible) {
      dismiss();
      return;
    }
    setPrompt(contextualHelp.current ?? getManualHelp(path, visitorStore.getState()));
  }

  return (
    <>
      <aside
        ref={widget}
        aria-label="Museum curator"
        className={styles.widget}
        onKeyDown={(event) => {
          if (event.key === 'Escape' && visible) {
            event.stopPropagation();
            dismiss();
          }
        }}
      >
        <button
          type="button"
          className={styles.launcher}
          ref={launcher}
          onClick={summon}
          disabled={!hydrated}
          aria-expanded={visible !== null}
          aria-controls={panelId}
        >
          <span className={styles.emblem} aria-hidden="true">✦</span>
          AURA
        </button>
        <section
          ref={panel}
          id={panelId}
          aria-labelledby={headingId}
          className={styles.panel}
          hidden={visible === null}
        >
          <button type="button" className={styles.dismiss} onClick={dismiss} aria-label="Dismiss AURA">
            <span aria-hidden="true">×</span>
          </button>
          <div className={styles.intro}>
            <AuraPortrait />
            <div className={styles.copy}>
              <h2 id={headingId}>{visible?.title}</h2>
              <p>{visible?.text}</p>
              {visible?.action && visible.action.href !== path && (
                <Link href={visible.action.href} onClick={() => setPrompt(null)}>
                  {visible.action.label}
                </Link>
              )}
            </div>
          </div>
          <div className={styles.preferences}>
            <label htmlFor={frequencyId}>AURA frequency</label>
            <select
              id={frequencyId}
              aria-describedby={hintId}
              value={assistance}
              onChange={(event) => {
                const mode = event.currentTarget.value;
                if (isAssistanceMode(mode)) setAssistance(mode);
              }}
            >
              {ASSISTANCE_MODES.map((mode) => (
                <option key={mode} value={mode}>{assistanceLabels[mode]}</option>
              ))}
            </select>
            <p id={hintId}>Silent on request only · Discreet for milestones · Guided for more tips</p>
            {visible && !storageAvailable && <p>AURA can keep your frequency setting for this visit only.</p>}
          </div>
        </section>
        <div role="status" className="sr-only">
          {visible ? `${visible.title}. ${visible.text}` : ''}
        </div>
      </aside>
      {/* In-flow room after the page, sized to the fixed widget's footprint by the effect above. */}
      <div aria-hidden="true" className={styles.clearance} style={{ blockSize: clearance }} />
    </>
  );
}
