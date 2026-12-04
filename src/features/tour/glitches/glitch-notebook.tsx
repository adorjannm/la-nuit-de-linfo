'use client';

import { useEffect, useRef, useState, type CSSProperties } from 'react';
import { useTourStore } from '../state/tour-store';
import styles from './notebook.module.css';
import { ENDING, GLITCHES, GLITCH_COUNT, checkReport, foundCount, getGlitch, isLeadUnlocked, leadText } from './glitches';

const glass: CSSProperties = {
  background: 'rgb(10 12 16 / 0.9)',
  backdropFilter: 'blur(10px)',
  border: '1px solid rgb(255 255 255 / 0.16)',
  borderRadius: 12,
  color: '#eef2f6',
  fontFamily: "'Bricolage Grotesque Variable', system-ui, sans-serif",
};

const toggleStyle: CSSProperties = {
  ...glass,
  minHeight: 44,
  padding: '0.4rem 0.7rem',
  fontSize: '0.85rem',
  cursor: 'pointer',
  opacity: 0.85,
};

const panelStyle: CSSProperties = {
  ...glass,
  padding: '0.8rem 1rem',
  fontSize: '0.9rem',
  lineHeight: 1.4,
};

const srOnly: CSSProperties = {
  position: 'fixed',
  width: 1,
  height: 1,
  overflow: 'hidden',
  clip: 'rect(0 0 0 0)',
  whiteSpace: 'nowrap',
};

const button: CSSProperties = {
  background: 'rgb(255 255 255 / 0.08)',
  border: '1px solid rgb(255 255 255 / 0.2)',
  borderRadius: 8,
  color: 'inherit',
  font: 'inherit',
  padding: '0.35rem 0.6rem',
  minHeight: 36,
  cursor: 'pointer',
  textAlign: 'left',
};

function Report({ id, onDone }: { id: string; onDone: (ok: boolean) => void }) {
  const glitch = getGlitch(id);
  const findGlitch = useTourStore((state) => state.findGlitch);
  if (!glitch) return null;
  return (
    <fieldset style={{ border: 0, padding: 0, margin: '0.4rem 0 0', display: 'grid', gap: 6 }}>
      <legend style={{ marginBottom: 4, opacity: 0.8 }}>Which one did you notice?</legend>
      {glitch.statements.map((statement, index) => (
        <button
          key={statement}
          type="button"
          style={button}
          onClick={() => {
            const ok = checkReport(id, index);
            if (ok) findGlitch(id);
            onDone(ok);
          }}
        >
          {statement}
        </button>
      ))}
    </fieldset>
  );
}

/** The visitor's notes on what does not add up (Glitch in the Matrix). */
export function GlitchNotebook() {
  const found = useTourStore((state) => state.foundGlitches);
  const location = useTourStore((state) => state.location);
  const started = useTourStore((state) => state.started);
  const [open, setOpen] = useState(false);
  const [reporting, setReporting] = useState<string | null>(null);
  const [message, setMessage] = useState('');
  const toggleRef = useRef<HTMLButtonElement>(null);

  useEffect(
    () =>
      useTourStore.subscribe((state, previous) => {
        if (!state.hydrated || !previous.hydrated) return;
        const added = state.foundGlitches.find((id) => !previous.foundGlitches.includes(id));
        const glitch = added ? getGlitch(added) : undefined;
        if (glitch) setMessage(`Anomaly logged in your notebook: ${glitch.title}.`);
      }),
    [],
  );

  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key !== 'Escape') return;
      setOpen(false);
      toggleRef.current?.focus();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open]);

  if (!started) return null;
  const count = foundCount(found);

  return (
    <>
      <p role="status" className={message && !open ? styles.status : undefined} style={message && !open ? { ...glass, padding: '0.3rem 0.6rem', fontSize: '0.8rem' } : srOnly}>
        {message}
      </p>
      <button
        ref={toggleRef}
        type="button"
        className={styles.toggle}
        style={toggleStyle}
        aria-expanded={open}
        aria-controls="glitch-notebook"
        onClick={() => {
          setOpen((value) => !value);
          setMessage('');
        }}
      >
        <span aria-hidden="true">◇ </span>Anomalies {count} / {GLITCH_COUNT}
      </button>
      {open ? (
        <section id="glitch-notebook" aria-label="Your notebook: what does not add up" className={styles.panel} style={panelStyle}>
          <h2 style={{ margin: '0 0 0.3rem', fontSize: '1rem', fontFamily: 'inherit', fontWeight: 700 }}>Notebook</h2>
          <p style={{ margin: '0 0 0.6rem', opacity: 0.75 }}>
            Your memories of 2046 are fading, and this museum has seams. Note what does not add up.
          </p>
          <ol style={{ listStyle: 'none', margin: 0, padding: 0, display: 'grid', gap: 10 }}>
            {GLITCHES.map((glitch, index) => {
              const isFound = found.includes(glitch.id);
              const unlocked = isLeadUnlocked(glitch, location);
              return (
                <li key={glitch.id} style={{ borderTop: '1px solid rgb(255 255 255 / 0.12)', paddingTop: 8 }}>
                  {isFound ? (
                    <>
                      <strong>✓ {glitch.title}</strong>
                      <p style={{ margin: '0.2rem 0' }}>{glitch.noticed}</p>
                      <p style={{ margin: 0, fontStyle: 'italic', opacity: 0.8 }}>{glitch.why}</p>
                    </>
                  ) : (
                    <>
                      <strong>Lead {index + 1}</strong>
                      <p style={{ margin: '0.2rem 0' }}>{leadText(glitch, unlocked)}</p>
                      {unlocked && reporting !== glitch.id ? (
                        <button type="button" style={button} onClick={() => setReporting(glitch.id)}>
                          Report what you noticed
                        </button>
                      ) : null}
                      {reporting === glitch.id ? (
                        <Report
                          id={glitch.id}
                          onDone={(ok) => {
                            setReporting(null);
                            if (!ok) setMessage('That is not quite it. Look again.');
                          }}
                        />
                      ) : null}
                    </>
                  )}
                </li>
              );
            })}
          </ol>
          {count === GLITCH_COUNT ? <p style={{ marginTop: '0.8rem', color: '#cdb083' }}>{ENDING}</p> : null}
        </section>
      ) : null}
    </>
  );
}
