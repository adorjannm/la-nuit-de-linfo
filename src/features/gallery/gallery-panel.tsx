import { useEffect, useRef, useState, type ReactNode } from 'react';
import type { Dilemma, Exhibit, FutureScenario, InvestmentTier, StrategyId } from '@/domain/types';
import { ArchiveNumber } from '@/features/challenges/archive/spots';
import styles from './gallery.module.css';

interface GalleryPanelProps {
  title: string;
  period?: string;
  onOpened?: () => void;
  onClose: () => void;
  children: ReactNode;
}

export function GalleryPanel({ title, period, onOpened, onClose, children }: GalleryPanelProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const titleRef = useRef<HTMLHeadingElement>(null);
  // Set once this panel has told its parent to close it, so a later close event is ignored.
  const closing = useRef(false);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (dialog && !dialog.open && !closing.current) {
      dialog.showModal();
      titleRef.current?.focus();
      onOpened?.();
    }
  }, [onOpened]);

  // Close in the same task as the key press or click. The browser queues the native `close`
  // event, and on a busy device it can arrive after the visitor has already focused and opened
  // the next station. Acting on it then would close that new panel or pull focus back to this
  // panel's station (#61).
  function requestClose() {
    if (closing.current) return;
    closing.current = true;
    // Closing first ends the modal state, so the parent can move focus back to the station.
    dialogRef.current?.close();
    onClose();
  }

  return (
    <dialog
      ref={dialogRef}
      className={`surface-paper ${styles.panel}`}
      aria-labelledby="gallery-panel-title"
      onCancel={(event) => {
        // Escape (or another close request): handle it now rather than on the queued close event.
        event.preventDefault();
        requestClose();
      }}
      // Other native closes, such as the strategy form's `method="dialog"` submit.
      onClose={requestClose}
    >
      <div className={styles.panelHeader}>
        <div>
          {period && <p className={styles.period}>{period}</p>}
          <h2 id="gallery-panel-title" ref={titleRef} tabIndex={-1}>{title}</h2>
        </div>
        <button type="button" className={styles.secondary} onClick={requestClose}>
          Close
        </button>
      </div>
      {children}
    </dialog>
  );
}

export function ExhibitDetails({ exhibit }: { exhibit: Exhibit }) {
  return (
    <div className={styles.exhibit}>
      <p className={styles.summary}>{exhibit.summary}</p>
      <p>{exhibit.detail}</p>
      <h3>Why it matters</h3>
      <p>{exhibit.whyItMatters}</p>
      <h3>Connections</h3>
      <p>{exhibit.connections}</p>
      {/* Plaque fine print; one number is a Bug dans la matrice fault (features/challenges/archive). */}
      <ArchiveNumber exhibit={exhibit} />
    </div>
  );
}

export function FutureContext({ scenario, tier }: { scenario: FutureScenario; tier: InvestmentTier }) {
  return (
    <div className={styles.exhibit}>
      <h3>What would make it possible</h3>
      <p>{scenario.foundations} {scenario.enablingConditions}</p>
      <h3>Remaining challenge</h3>
      <p>{scenario.remainingChallenge}</p>
      <h3>At your current investment</h3>
      <p>{scenario.byInvestment[tier]}</p>
    </div>
  );
}

interface StrategyFormProps {
  dilemma: Dilemma;
  confirmed: StrategyId | null;
  onConfirm: (strategy: StrategyId) => void;
}

export function StrategyForm({ dilemma, confirmed, onConfirm }: StrategyFormProps) {
  const [selected, setSelected] = useState(confirmed);

  return (
    <form method="dialog" onSubmit={(event) => {
      if (selected === null) {
        event.preventDefault();
        return;
      }
      onConfirm(selected);
    }}>
      <fieldset className={styles.choices}>
        <legend>{dilemma.prompt}</legend>
        {dilemma.options.map((option) => (
          <div className={styles.choice} key={option.id}>
            <label>
              <input
                type="radio"
                name="strategy"
                value={option.id}
                checked={selected === option.id}
                aria-describedby={`strategy-description-${option.id}`}
                onChange={() => setSelected(option.id)}
              />
              {option.label}
            </label>
            <div className={styles.choiceDetails} id={`strategy-description-${option.id}`}>
              <p>{option.description}</p>
              <p><strong>Benefit.</strong> {option.benefit}</p>
              <p><strong>Trade-off.</strong> {option.tradeoff}</p>
            </div>
          </div>
        ))}
      </fieldset>
      <button className={styles.primary} type="submit" disabled={selected === null}>
        Confirm strategy
      </button>
    </form>
  );
}
