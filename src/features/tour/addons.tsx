'use client';

import { TourAudio } from './audio/tour-audio';
import { TourMascotBridge } from './mascot/tour-mascot-bridge';

/**
 * Invisible companions of the tour: they only listen to the store. `TourExperience` mounts this
 * once, next to the HUD. Each child file has one owner; do not add logic here.
 */
export function TourAddons() {
  return (
    <>
      <TourAudio />
      <TourMascotBridge />
    </>
  );
}
