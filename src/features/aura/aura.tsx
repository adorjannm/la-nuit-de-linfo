'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useId, useRef, useState, useSyncExternalStore } from 'react';
import { canEnterFuture } from '@/domain/completion';
import { ASSISTANCE_MODES, ROUTES } from '@/domain/constants';
import { isAssistanceMode } from '@/domain/guards';
import type { AssistanceMode } from '@/domain/types';
import { useTourStore } from '@/features/tour/state/tour-store';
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
import { emitCuratorEvent, runCuratorAction, subscribeToCuratorEvents } from './events';
import { getMuted, getServerMuted, setMuted, subscribeToMuted } from './mute';
import { AuraPortrait } from './portrait';
import styles from './aura.module.css';

const assistanceLabels: Record<AssistanceMode, string> = {
  silent: 'Silent',
  discreet: 'Discreet',
  guided: 'Guided',
  chatty: 'Chatty',
  clippy: 'Clippy mode',
};

const assistanceHints: Record<AssistanceMode, string> = {
  silent: 'Only when you call her.',
  discreet: 'Milestones and warnings that prevent a mistake.',
  guided: 'Adds tips for each room.',
  chatty: 'Tips twice as often.',
  clippy: 'A joke about 1997: she comments on every step and will not stay closed.',
};

/** Clippy mode re-opens a dismissed AURA after this delay. */
const CLIPPY_RETURN_MS = 6_000;

/** On the tour, an automatic bubble leaves after this long (paused while hovered or focused). */
export const BUBBLE_MS = 9_000;

/** What AURA says on the tour when the visitor calls her: never the old site's atrium lines. */
const TOUR_HELP: CuratorMessage = {
  title: 'I am AURA, your guide',
  text: 'Select a glowing marker to walk there. I speak up when it saves you a mistake.',
};

/** A modal dialog is open: AURA must not pop up over it. */
function isModalOpen(): boolean {
  return document.querySelector('dialog[open]:modal, [aria-modal="true"]') !== null;
}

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
  const [alerts, setAlerts] = useState(0);
  const muted = useSyncExternalStore(subscribeToMuted, getMuted, getServerMuted);
  const onTour = path === '/';
  const tourStarted = useTourStore((state) => state.started);
  const tourOverlay = useTourStore((state) => state.overlay);
  // On the tour she waits for the visit to start and never speaks over a dialog.
  const held = onTour && (!tourStarted || tourOverlay !== null);
  const [manual, setManual] = useState(false);
  const [unread, setUnread] = useState(false);
  const [hovered, setHovered] = useState(false);
  const [focused, setFocused] = useState(false);
  const pending = useRef<CuratorMessage>(undefined);
  const clippyTimer = useRef<ReturnType<typeof setTimeout>>(undefined);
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
      if (getMuted()) return;
      const tour = useTourStore.getState();
      const tourPath = path === '/';
      // Title screen: launcher only, nothing automatic.
      if (tourPath && !tour.started) return;
      const next = getAutomaticPrompt(event, state.preferences.assistance, lastAutomatic.current, performance.now());
      if (!next) return;
      lastAutomatic.current = next;
      clearTimeout(clippyTimer.current);
      if (!tourPath && isModalOpen()) {
        // Older pages: the dialog that caused this is closing. Speak once it has, instead of over it.
        const message = next.message;
        const speakWhenClosed = (attempt: number) => {
          if (!isModalOpen()) {
            setManual(false);
            setPrompt(message);
            setAlerts((count) => count + 1);
          } else if (attempt < 20) {
            setTimeout(() => speakWhenClosed(attempt + 1), 150);
          }
        };
        setTimeout(() => speakWhenClosed(0), 0);
        return;
      }
      if (tourPath && (tour.overlay !== null || isModalOpen())) {
        // A dialog is open: keep the line for later and show an unread dot on the launcher.
        pending.current = next.message;
        setUnread(true);
        return;
      }
      setManual(false);
      setPrompt(next.message);
      setAlerts((count) => count + 1);
    });
  }, [path]);

  // The dialog closed: say what she kept back.
  useEffect(() => {
    if (held || !pending.current) return;
    const message = pending.current;
    pending.current = undefined;
    const timer = setTimeout(() => {
      setUnread(false);
      setManual(false);
      setPrompt(message);
    }, 0);
    return () => clearTimeout(timer);
  }, [held]);

  // Bubbles leave on their own, except in Clippy mode and while hovered or focused.
  useEffect(() => {
    if (!onTour || !visible || manual || held || hovered || focused || assistance === 'clippy') return;
    const timer = setTimeout(() => setPrompt(null), BUBBLE_MS);
    return () => clearTimeout(timer);
  }, [onTour, visible, manual, held, hovered, focused, assistance]);

  useEffect(() => {
    // The tour greets visitors itself (see TourMascotBridge); the old site's welcome is not for '/'.
    if (!canGreet || onTour) return;
    const event = getRouteEvent(path);
    if (event) emitCuratorEvent(event);
  }, [path, canGreet, onTour]);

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

  useEffect(() => () => clearTimeout(clippyTimer.current), []);

  function dismiss() {
    if (panel.current?.contains(document.activeElement)) launcher.current?.focus();
    setPrompt(null);
    setManual(false);
    clearTimeout(clippyTimer.current);
    // Clippy mode is deliberately persistent: she comes back on her own.
    if (visitorStore.getState().preferences.assistance === 'clippy' && !getMuted()) {
      clippyTimer.current = setTimeout(() => {
        if (getMuted() || isModalOpen() || useTourStore.getState().overlay !== null || visitorStore.getState().preferences.assistance !== 'clippy') return;
        setPrompt({
          title: 'It looks like you closed me!',
          text: 'Would you like help closing me? Move the frequency slider down to send me back to 2046, or mute me.',
        });
        setAlerts((count) => count + 1);
      }, CLIPPY_RETURN_MS);
    }
  }

  function summon() {
    if (visible && (manual || !onTour)) {
      dismiss();
      return;
    }
    if (pending.current) {
      setPrompt(pending.current);
      pending.current = undefined;
    } else if (!visible) {
      setPrompt(onTour ? (contextualHelp.current ?? TOUR_HELP) : (contextualHelp.current ?? getManualHelp(path, visitorStore.getState())));
    }
    setUnread(false);
    setManual(true);
  }

  return (
    <>
      <aside
        ref={widget}
        aria-label="Museum curator"
        className={onTour ? `${styles.widget} ${styles.tour}` : styles.widget}
        data-bubble={(onTour && !manual) || undefined}
        data-under-dialog={(onTour && tourOverlay !== null) || undefined}
        onPointerEnter={() => setHovered(true)}
        onPointerLeave={() => setHovered(false)}
        onFocus={() => setFocused(true)}
        onBlur={(event) => {
          if (!event.currentTarget.contains(event.relatedTarget)) setFocused(false);
        }}
        data-alert={alerts % 2 === 0 ? 'even' : 'odd'}
        data-muted={muted || undefined}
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
          aria-expanded={visible !== null && !(held && !manual)}
          aria-controls={panelId}
          aria-label={unread ? 'AURA, new message' : undefined}
        >
          <span className={styles.emblem} aria-hidden="true">✦</span>
          <span className={styles.name}>AURA</span>
          {unread && <span className={styles.unread} aria-hidden="true" />}
          {muted && <span className={styles.mutedTag}>muted</span>}
        </button>
        <section
          ref={panel}
          id={panelId}
          aria-labelledby={headingId}
          className={styles.panel}
          hidden={visible === null || (held && !manual)}
        >
          <button type="button" className={styles.dismiss} onClick={dismiss} aria-label="Minimise AURA">
            <span aria-hidden="true">–</span>
          </button>
          <div className={styles.intro}>
            <AuraPortrait />
            <div className={styles.copy}>
              <h2 id={headingId}>{visible?.title}</h2>
              <p>{visible?.text}</p>
              {visible?.action && 'actionId' in visible.action && (
                <button
                  type="button"
                  className={styles.act}
                  onClick={() => {
                    const action = visible.action;
                    if (action && 'actionId' in action) runCuratorAction(action.actionId);
                    dismiss();
                  }}
                >
                  {visible.action.label}
                </button>
              )}
              {visible?.action && 'href' in visible.action && visible.action.href !== path && (
                <Link href={visible.action.href} onClick={() => setPrompt(null)}>
                  {visible.action.label}
                </Link>
              )}
            </div>
          </div>
          <div className={styles.preferences} hidden={onTour && !manual}>
            <label htmlFor={frequencyId}>
              How often AURA speaks: <strong>{assistanceLabels[assistance]}</strong>
            </label>
            <button
              type="button"
              className={styles.mute}
              aria-pressed={muted}
              onClick={() => setMuted(!muted)}
            >
              {muted ? 'Unmute' : 'Mute'}
            </button>
            <input
              id={frequencyId}
              type="range"
              min={0}
              max={ASSISTANCE_MODES.length - 1}
              step={1}
              aria-describedby={hintId}
              aria-valuetext={assistanceLabels[assistance]}
              value={ASSISTANCE_MODES.indexOf(assistance)}
              onChange={(event) => {
                const mode = ASSISTANCE_MODES[Number(event.currentTarget.value)];
                if (isAssistanceMode(mode)) setAssistance(mode);
              }}
            />
            <ol className={styles.stops} aria-hidden="true">
              {ASSISTANCE_MODES.map((mode) => (
                <li key={mode} data-active={mode === assistance || undefined}>{assistanceLabels[mode]}</li>
              ))}
            </ol>
            <p id={hintId}>
              {assistanceHints[assistance]}
              {muted && ' Muted: nothing automatic until you unmute.'}
            </p>
            {visible && !storageAvailable && <p>AURA can keep your frequency setting for this visit only.</p>}
          </div>
        </section>
        <div role="status" className="sr-only">
          {visible && !(held && !manual) ? `${visible.title}. ${visible.text}` : ''}
        </div>
      </aside>
      {/* In-flow room after the page, sized to the fixed widget's footprint by the effect above. */}
      <div aria-hidden="true" className={styles.clearance} style={{ blockSize: clearance }} />
    </>
  );
}
