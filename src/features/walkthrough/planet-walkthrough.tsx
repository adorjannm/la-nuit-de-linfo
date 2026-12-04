'use client';

import { galleryRoute } from '@/domain/constants';
import type { Gallery } from '@/domain/types';
import { emitCuratorEvent } from '@/features/aura/events';
import { GalleryShell, type GalleryRoomProps } from '@/features/gallery/gallery-shell';
import { WalkthroughRoom } from './walkthrough-room';
import styles from './walkthrough.module.css';

function PlanetRoom({ exhibits, progress, ready, onOpenStation, onOpenDilemma }: GalleryRoomProps) {
  return (
    <WalkthroughRoom
      label="Planet walkthrough"
      exhibits={exhibits}
      ready={ready}
      visited={progress.visited}
      onOpenStation={onOpenStation}
      extraControls={
        <button
          type="button"
          className={styles.strategy}
          aria-haspopup="dialog"
          disabled={!ready}
          onClick={(event) => onOpenDilemma(event.currentTarget)}
        >
          {progress.strategy === null ? 'Choose a strategy' : 'Review your strategy'}
        </button>
      }
    />
  );
}

export function PlanetWalkthrough({ gallery }: { gallery: Gallery }) {
  return (
    <GalleryShell
      gallery={gallery}
      navigationLink={{ href: galleryRoute(gallery.id), label: 'Back to the Planet gallery' }}
      RoomView={PlanetRoom}
      onExhibitOpened={(station) => emitCuratorEvent({ type: 'exhibit-open', galleryId: gallery.id, station })}
    />
  );
}
