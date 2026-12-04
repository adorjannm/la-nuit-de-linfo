'use client';

import { useEffect, useId, useRef, type ReactNode } from 'react';

/**
 * Accessible modal dialog built on the native `<dialog>` element (D2).
 *
 * - `showModal()` makes the rest of the page inert, so focus stays inside.
 * - Escape and a click on the backdrop call `onClose`.
 * - On open, focus moves to the element marked `data-autofocus` (else the first control);
 *   on close, focus returns to the element that was focused before opening, if still present.
 * - Controlled: the parent owns `open` and must set it to false in `onClose`.
 */
export function Dialog({
  open,
  onClose,
  title,
  description,
  size = 'default',
  children,
}: {
  open: boolean;
  onClose: () => void;
  title: string;
  description?: ReactNode;
  /** `wide` fits a form with several columns; it scrolls inside when taller than the screen. */
  size?: 'default' | 'wide';
  children: ReactNode;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  const returnFocusTo = useRef<HTMLElement | null>(null);
  const titleId = useId();
  const descriptionId = useId();

  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    if (open && !dialog.open) {
      returnFocusTo.current =
        document.activeElement instanceof HTMLElement ? document.activeElement : null;
      dialog.showModal();
      dialog.querySelector<HTMLElement>('[data-autofocus]')?.focus();
    } else if (!open && dialog.open) {
      dialog.close();
    }
  }, [open]);

  // Never leave a modal open (and the page inert) after unmount.
  useEffect(() => {
    const dialog = ref.current;
    return () => {
      if (dialog?.open) dialog.close();
    };
  }, []);

  const restoreFocus = () => {
    const target = returnFocusTo.current;
    returnFocusTo.current = null;
    if (target?.isConnected) target.focus();
  };

  return (
    <dialog
      ref={ref}
      aria-labelledby={titleId}
      aria-describedby={description ? descriptionId : undefined}
      onCancel={(event) => {
        // Escape: keep the parent in control of `open`.
        event.preventDefault();
        onClose();
      }}
      onClose={() => {
        // The close event is dispatched asynchronously: if the dialog was reopened meanwhile (a
        // remount closes and reopens it, as React's development StrictMode does), it is stale.
        if (ref.current?.open) return;
        restoreFocus();
        if (open) onClose();
      }}
      onClick={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
      className={`surface-paper m-auto ${
        size === 'wide'
          ? 'max-h-[calc(100dvh-2rem)] w-[min(72rem,calc(100vw-2rem))] overflow-y-auto'
          : 'w-[min(32rem,calc(100vw-2rem))]'
      } rounded-[2px] border-t-4 border-brass bg-ivory p-0 text-charcoal shadow-[0_24px_64px_-24px_rgb(0_0_0/0.7)] backdrop:bg-[#0d0c0a]/75 backdrop:backdrop-blur-[2px]`}
    >
      <div className="p-6 sm:p-8">
        <h2 id={titleId} className="text-2xl">
          {title}
        </h2>
        {description ? (
          <div id={descriptionId} className="mt-3 text-ink-muted">
            {description}
          </div>
        ) : null}
        <div className="mt-6">{children}</div>
      </div>
    </dialog>
  );
}
