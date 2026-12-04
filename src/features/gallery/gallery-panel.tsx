import { useEffect, useRef, useState, type ReactNode } from 'react';
import type { Dilemma, Exhibit, FutureScenario, InvestmentTier, StrategyId } from '@/domain/types';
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

  useEffect(() => {
    const dialog = dialogRef.current;
    if (dialog && !dialog.open) {
      dialog.showModal();
      titleRef.current?.focus();
      onOpened?.();
    }
  }, [onOpened]);

  return (
    <dialog
      ref={dialogRef}
      className={`surface-paper ${styles.panel}`}
      aria-labelledby="gallery-panel-title"
      // The close event is queued after the dialog closes. If the visitor already opened the
      // next exhibit in this same dialog, the event is stale and must not close it.
      onClose={(event) => {
        if (!event.currentTarget.open) onClose();
      }}
    >
      <div className={styles.panelHeader}>
        <div>
          {period && <p className={styles.period}>{period}</p>}
          <h2 id="gallery-panel-title" ref={titleRef} tabIndex={-1}>{title}</h2>
        </div>
        <button type="button" className={styles.secondary} onClick={() => dialogRef.current?.close()}>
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
