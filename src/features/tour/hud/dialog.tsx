'use client';

import { useEffect, useId, useRef, type KeyboardEvent, type ReactNode } from 'react';
import styles from './hud.module.css';

const FOCUSABLE =
  'a[href],button:not([disabled]),input:not([disabled]),select:not([disabled]),textarea:not([disabled]),[tabindex]:not([tabindex="-1"])';

interface DialogProps {
  title: string;
  kicker?: string;
  testId?: string;
  wide?: boolean;
  onClose(): void;
  children: ReactNode;
}

/** Modal dialog: focus moves in, Tab stays in, Escape closes, focus goes back where it was. */
export function Dialog({ title, kicker, testId, wide = false, onClose, children }: DialogProps) {
  const ref = useRef<HTMLDivElement>(null);
  const titleId = useId();

  useEffect(() => {
    const previous = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    ref.current?.focus();
    return () => {
      if (previous?.isConnected) previous.focus();
    };
  }, []);

  // A step inside the dialog can remove the focused button: take focus back so Tab and Escape keep working.
  useEffect(() => {
    if (ref.current && !ref.current.contains(document.activeElement)) ref.current.focus();
  });

  // A child can drop the focused control without re-rendering this component (the guestbook's form
  // becoming its thank-you note): focus then falls to the page. Catch the next key there.
  const close = useRef(onClose);
  useEffect(() => {
    close.current = onClose;
  });
  useEffect(() => {
    const onPageKey = (event: globalThis.KeyboardEvent) => {
      const node = ref.current;
      const active = document.activeElement;
      if (!node || (active !== null && active !== document.body)) return;
      if (event.key === 'Escape') {
        event.stopPropagation();
        close.current();
      } else if (event.key === 'Tab') {
        event.preventDefault();
        (node.querySelector<HTMLElement>(FOCUSABLE) ?? node).focus();
      }
    };
    document.addEventListener('keydown', onPageKey, true);
    return () => document.removeEventListener('keydown', onPageKey, true);
  }, []);

  const onKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (event.key === 'Escape') {
      event.stopPropagation();
      onClose();
      return;
    }
    if (event.key !== 'Tab' || !ref.current) return;
    const items = [...ref.current.querySelectorAll<HTMLElement>(FOCUSABLE)];
    const first = items[0];
    const last = items[items.length - 1];
    if (!first || !last) {
      event.preventDefault();
      return;
    }
    const active = document.activeElement;
    if (event.shiftKey && (active === first || active === ref.current)) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && active === last) {
      event.preventDefault();
      first.focus();
    }
  };

  return (
    <div className={styles.scrim} onMouseDown={(event) => event.target === event.currentTarget && onClose()}>
      <div
        ref={ref}
        className={wide ? `${styles.dialog} ${styles.dialogWide}` : styles.dialog}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        tabIndex={-1}
        data-testid={testId}
        onKeyDown={onKeyDown}
      >
        <header className={styles.dialogHead}>
          <div>
            {kicker && <p className={styles.kicker}>{kicker}</p>}
            <h2 id={titleId} className={styles.dialogTitle}>
              {title}
            </h2>
          </div>
          <button type="button" className={styles.ghost} onClick={onClose}>
            Close
          </button>
        </header>
        <div className={styles.dialogBody}>{children}</div>
      </div>
    </div>
  );
}
