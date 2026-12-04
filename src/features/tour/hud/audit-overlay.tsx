'use client';

import { useEffect, useRef, useState, type KeyboardEvent } from 'react';
import { AuditDesk } from '../audit/audit-desk';
import { useTourStore } from '../state/tour-store';

const FOCUSABLE = 'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';

/**
 * Content of the 'audit' overlay (Data Detective). Inside a HUD dialog frame it renders plain
 * content; on its own it provides a glass dialog with a focus trap and Escape to close.
 */
export function AuditOverlay() {
  const ref = useRef<HTMLDivElement>(null);
  const [framed, setFramed] = useState(true);
  const closeOverlay = useTourStore((state) => state.closeOverlay);

  useEffect(() => {
    const own = ref.current?.parentElement?.closest('[role="dialog"]') == null;
    setFramed(!own);
  }, []);

  useEffect(() => {
    if (framed) return;
    const previous = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    ref.current?.querySelector<HTMLElement>(FOCUSABLE)?.focus();
    return () => previous?.focus();
  }, [framed]);

  function onKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    if (framed || !ref.current) return;
    if (event.key === 'Escape') {
      event.stopPropagation();
      closeOverlay();
      return;
    }
    if (event.key !== 'Tab') return;
    const items = Array.from(ref.current.querySelectorAll<HTMLElement>(FOCUSABLE));
    if (items.length === 0) return;
    const first = items[0];
    const last = items[items.length - 1];
    if (event.shiftKey && document.activeElement === first) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault();
      first.focus();
    }
  }

  if (framed) {
    return (
      <div ref={ref}>
        <AuditDesk />
      </div>
    );
  }

  return (
    <div
      ref={ref}
      role="dialog"
      aria-modal="true"
      aria-label="Audit desk"
      onKeyDown={onKeyDown}
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 40,
        display: 'grid',
        placeItems: 'center',
        padding: 12,
        background: 'rgb(4 6 10 / 0.55)',
      }}
    >
      <div
        style={{
          width: 'min(880px, 100%)',
          maxHeight: 'calc(100dvh - 24px)',
          overflowY: 'auto',
          padding: 'clamp(14px, 3vw, 28px)',
          borderRadius: 16,
          border: '1px solid rgb(255 255 255 / 0.16)',
          background: 'rgb(12 14 20 / 0.86)',
          backdropFilter: 'blur(14px)',
          boxShadow: '0 20px 60px rgb(0 0 0 / 0.5)',
        }}
      >
        <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
          <button
            type="button"
            onClick={closeOverlay}
            style={{
              font: 'inherit',
              color: '#f1ebdd',
              background: 'transparent',
              border: '1px solid rgb(255 255 255 / 0.25)',
              borderRadius: 8,
              padding: '6px 12px',
              cursor: 'pointer',
            }}
          >
            Close
          </button>
        </div>
        <AuditDesk />
      </div>
    </div>
  );
}
