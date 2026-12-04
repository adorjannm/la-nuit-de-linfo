'use client';

import { useRef, useState } from 'react';
import type { Station } from '@/domain/types';
import { GalleryPanel } from '@/features/gallery/gallery-panel';
import { ferencvarosExhibits, fictionalTitleSeasons, stationNames } from './ferencvaros-exhibits';
import { WalkthroughRoom } from './walkthrough-room';
import styles from './ferencvaros.module.css';

export function FerencvarosWalkthrough() {
  const [selected, setSelected] = useState<Station | null>(null);
  const reopenButton = useRef<HTMLButtonElement>(null);
  const exhibit = selected ? ferencvarosExhibits[selected] : null;

  function openExhibit(station: Station, trigger: HTMLButtonElement) {
    reopenButton.current = trigger;
    setSelected(station);
  }

  function closeExhibit() {
    setSelected(null);
    reopenButton.current?.focus();
    reopenButton.current = null;
  }

  return (
    <>
      <WalkthroughRoom
        label="Ferencváros walkthrough"
        variant="ferencvaros"
        stationNames={stationNames}
        exhibits={ferencvarosExhibits}
        onOpenStation={openExhibit}
      />
      {exhibit && (
        <GalleryPanel title={exhibit.title} period={exhibit.yearLabel} onClose={closeExhibit}>
          <div className={styles.exhibit}>
            <p className={styles.summary}>{exhibit.summary}</p>
            <dl className={styles.milestones}>
              {exhibit.milestones.map(({ label, detail }) => (
                <div key={label}>
                  <dt>{label}</dt>
                  <dd>{detail}</dd>
                </div>
              ))}
            </dl>
            {selected === 'future' && (
              <ol className={styles.seasons} aria-label="Ten consecutive titles" role="list">
                {fictionalTitleSeasons.map((season, index) => (
                  <li key={season}>
                    <span>Title {index + 1}</span>
                    <strong>{season}</strong>
                  </li>
                ))}
              </ol>
            )}
            {exhibit.sources && (
              <div className={styles.sources}>
                <h3>Sources</h3>
                <ul>
                  {exhibit.sources.map(({ label, href }) => (
                    <li key={href}><a href={href}>{label}</a></li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        </GalleryPanel>
      )}
    </>
  );
}
