'use client';

import type { ComponentType } from 'react';
import type { RoomProps } from '../contracts';
import { ROOM_THEMES } from '../theme';
import { useTourStore } from '../state/tour-store';
import { DeviceUnit } from '../device/device-unit';

/** Ctrl+Alt+Lab: GAIA-46's 3D twin on the Planet room's left wall, between the two bays. */
export const RoomDevices: ComponentType<RoomProps> = ({ roomId, active, reducedMotion }) => {
  const openOverlay = useTourStore((s) => s.openOverlay);
  if (roomId !== 'planet') return null;
  return (
    <group position={[-7.85, 1.7, -10.75]} rotation={[0, Math.PI / 2, 0]}>
      <DeviceUnit
        accent={ROOM_THEMES.planet.accent}
        active={active}
        reducedMotion={reducedMotion}
        onSelect={() => openOverlay('device')}
      />
    </group>
  );
};
