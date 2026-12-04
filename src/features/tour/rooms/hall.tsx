'use client';

import { useMemo } from 'react';
import { TOPIC_IDS, type RoomProps } from '../contracts';
import { TOPICS } from '../content';
import { computeFuture } from '../domain/future';
import { HoloBeam, HoloPanel, HoloRing, HoloSolid, HoloSpin } from '../kit/hologram';
import { CONE, CYLINDER, DISC, glow, haze, metal, stone } from '../kit/materials';
import { Box, Label } from '../kit/prims';
import { RoomShell } from '../kit/room-shell';
import { HALL_CENTER, HALL_STELE_RADIUS, ROOM_LAYOUTS, hallPoint } from '../layout';
import { useTourStore } from '../state/tour-store';
import { ROOM_THEMES, TIMELINE_COLORS } from '../theme';

const BAR_MAX = 2.1;

/** The Hall of Tomorrow: the only bright room. Seven steles compare the two 2046s around a core of light. */
export function HallRoom(props: RoomProps) {
  const theme = ROOM_THEMES.hall;
  const { height } = ROOM_LAYOUTS.hall.size;
  const [cx, cz] = HALL_CENTER;
  const deletions = useTourStore((state) => state.deletions);
  const report = useMemo(() => computeFuture(deletions), [deletions]);
  const gold = metal(theme.trim);
  const slab = stone('#17181c');
  const witnessed = glow(TIMELINE_COLORS.witnessed, 2);
  const yours = glow(TIMELINE_COLORS.yours, 2);
  const face = (x: number, z: number) => Math.atan2(cx - x, cz - z);

  return (
    <group>
      <RoomShell {...props} />

      {/* oculus and its shaft of daylight */}
      <mesh geometry={DISC} material={glow('#fff8e6', 3.2)} position={[cx, height - 0.13, cz]} rotation={[Math.PI / 2, 0, 0]} scale={[4.2, 4.2, 1]} />
      <mesh geometry={CYLINDER} material={gold} position={[cx, height - 0.06, cz]} scale={[4.5, 0.1, 4.5]} />
      <mesh geometry={CONE} material={haze('#fff1cc', 0.06)} position={[cx, height / 2, cz]} scale={[5.2, height, 5.2]} />
      <mesh geometry={DISC} material={haze('#fff1cc', 0.22)} position={[cx, 0.012, cz]} rotation={[-Math.PI / 2, 0, 0]} scale={[5.2, 5.2, 1]} />

      {/* seven steles on the ring */}
      {TOPIC_IDS.map((id, index) => {
        const [x, z] = hallPoint(index, HALL_STELE_RADIUS);
        const future = report.topics[id];
        const w = Math.max(0.08, (future.witnessedIndex / 100) * BAR_MAX);
        const y = Math.max(0.08, (future.yourIndex / 100) * BAR_MAX);
        return (
          <group key={id} position={[x, 0, z]} rotation={[0, face(x, z), 0]}>
            <Box size={[1.9, 0.12, 0.9]} at={[0, 0.06, 0]} material={gold} />
            <Box size={[1.6, 4, 0.36]} at={[0, 2.12, 0]} material={slab} />
            <Box size={[1.6, 0.05, 0.38]} at={[0, 4.14, 0]} material={glow(ROOM_THEMES[id].accent, 2)} />
            <Label text={TOPICS[id].name.toUpperCase()} size={0.3} at={[0, 3.7, 0.19]} color="#f4efe4" weight={800} />
            <Label text="2046" size={0.15} at={[0, 3.38, 0.19]} color={ROOM_THEMES[id].accent} weight={600} />
            <Box size={[1.2, 0.015, 0.01]} at={[0, 0.78, 0.19]} material={gold} />
            <Box size={[0.34, w, 0.06]} at={[-0.3, 0.8 + w / 2, 0.2]} material={witnessed} />
            <Box size={[0.34, y, 0.06]} at={[0.3, 0.8 + y / 2, 0.2]} material={yours} />
            <Label text={String(future.witnessedIndex)} size={0.2} at={[-0.3, 0.6, 0.19]} color={TIMELINE_COLORS.witnessed} weight={700} />
            <Label text={String(future.yourIndex)} size={0.2} at={[0.3, 0.6, 0.19]} color={TIMELINE_COLORS.yours} weight={700} />
          </group>
        );
      })}

      {/* audit desk at the eighth slot */}
      {(() => {
        const [x, z] = hallPoint(7, HALL_STELE_RADIUS);
        return (
          <group position={[x, 0, z]} rotation={[0, face(x, z), 0]}>
            <Box size={[2.2, 0.95, 0.8]} at={[0, 0.475, 0]} material={slab} />
            <Box size={[2.3, 0.05, 0.9]} at={[0, 0.975, 0]} material={gold} />
            <HoloPanel size={[1.5, 0.9]} at={[0, 1.75, 0]} color="#8a6a1c" opacity={0.75} />
            <Label text="AUDIT DESK" size={0.24} at={[0, 1.9, 0.02]} color="#2a2416" weight={800} />
            <Label text="can you trust this result?" size={0.13} at={[0, 1.62, 0.02]} color="#3a3220" weight={500} />
          </group>
        );
      })()}

      {/* the core: two ribbons of light, witnessed and yours */}
      <group position={[cx, 0, cz]}>
        <mesh geometry={CYLINDER} material={slab} position={[0, 0.2, 0]} scale={[1.6, 0.4, 1.6]} />
        <mesh geometry={CYLINDER} material={gold} position={[0, 0.42, 0]} scale={[1.7, 0.04, 1.7]} />
        <HoloBeam radius={0.5} height={5.4} at={[0, 0.45, 0]} color="#b98a1e" opacity={0.5} />
        <HoloSpin speed={0.2} enabled={!props.reducedMotion} at={[0, 3.2, 0]}>
          <HoloRing radius={1.7} at={[0, 0, 0]} color={TIMELINE_COLORS.witnessed} tilt={0.5} opacity={1} />
          <HoloRing radius={1.62} at={[0, 0.05, 0]} color={TIMELINE_COLORS.witnessed} tilt={0.5} opacity={1} />
          <HoloRing radius={1.7} at={[0, 0, 0]} color={TIMELINE_COLORS.yours} tilt={-0.5} opacity={1} />
          <HoloRing radius={1.62} at={[0, 0.05, 0]} color={TIMELINE_COLORS.yours} tilt={-0.5} opacity={1} />
          <HoloSolid shape="sphere" size={0.55} at={[0, 0, 0]} color="#c79a2e" opacity={0.8} />
        </HoloSpin>
      </group>
      <Label text="HALL OF TOMORROW" size={0.8} at={[0, 6.2, -ROOM_LAYOUTS.hall.size.depth + 0.06]} color="#6f5413" weight={800} />
    </group>
  );
}
