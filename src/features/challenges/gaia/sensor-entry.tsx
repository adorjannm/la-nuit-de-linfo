'use client';

import { useEffect, useRef } from 'react';
import { ButtonLink } from '@/components/ui/button';
import { ROUTES } from '@/domain/constants';
import type { GalleryId } from '@/domain/types';
import { SENSOR_ENTRY_ID, SENSOR_GALLERY } from './planet-entry';

const TITLE_ID = `${SENSOR_ENTRY_ID}-title`;

/**
 * Ctrl+Alt+Lab entry point inside the museum: a small card in The Planet gallery
 * (`SENSOR_GALLERY`) that leads to the GAIA-46 sensor page; other galleries render nothing.
 * It is labelled as simulated and fictional, and kept apart from the stations, the decision
 * chamber and the credits: it never changes gallery progress.
 */
export function GaiaSensorEntry({ galleryId }: { galleryId: GalleryId }) {
  return galleryId === SENSOR_GALLERY ? <SensorCard /> : null;
}

function SensorCard() {
  const section = useRef<HTMLElement>(null);

  // Coming back from the sensor page (#street-sensor): Next scrolls to the card but leaves
  // focus on <body>. Move focus here so keyboard visitors continue from the card.
  useEffect(() => {
    if (window.location.hash === `#${SENSOR_ENTRY_ID}`) section.current?.focus({ preventScroll: true });
  }, []);

  return (
    <section
      ref={section}
      id={SENSOR_ENTRY_ID}
      aria-labelledby={TITLE_ID}
      tabIndex={-1}
      className="mt-16 scroll-mt-6 border border-dashed border-line p-5 sm:p-8"
    >
      <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-2">
        <h2 id={TITLE_ID} className="text-[clamp(1.4rem,3vw,2rem)]">
          Street sensor GAIA-46
        </h2>
        <p className="rounded-[3px] border border-brass-deep px-2.5 py-1 text-sm font-semibold text-brass-deep">
          Simulated data · fictional device
        </p>
      </div>
      <p className="mt-2 max-w-[62ch]">
        How does a 2046 city street live through a summer day? GAIA-46, a fictional sensor on a
        lamp post, tracks heat, humidity and fine particles over a compressed day, and raises an
        alert when the street gets too hot.
      </p>
      <ButtonLink href={ROUTES.gaia46} variant="secondary" className="mt-5">
        Watch the live sensor
      </ButtonLink>
    </section>
  );
}
