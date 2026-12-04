'use client';

import type { RoomProps } from '../contracts';
import { TOPICS } from '../content';
import { ExhibitBay } from '../kit/exhibit-bay';
import { glow, metal } from '../kit/materials';
import { Box, Label } from '../kit/prims';
import { RoomShell } from '../kit/room-shell';
import { BAYS, TOPIC_ROOM_SIZE, isTopicRoom } from '../layout';
import { useTourStore } from '../state/tour-store';
import { ROOM_THEMES } from '../theme';
import { TOPIC_ART } from './exhibits';

const TICKS = [2006, 2011, 2016, 2021, 2026] as const;
const FLAT: [number, number, number] = [-Math.PI / 2, 0, 0];
const START_Z = -3.6;
const END_Z = -18.6;

/** A themed room: shell, name and motto above the gate, four bays, the floor timeline, the decor. */
export function TopicRoom(props: RoomProps) {
  const { roomId, quality, reducedMotion } = props;
  const erasedId = useTourStore((state) => (isTopicRoom(roomId) ? state.deletions[roomId] : undefined));
  const standingAt = useTourStore((state) => (state.location.room === roomId ? state.location.waypoint : null));
  if (!isTopicRoom(roomId)) return null;

  const topic = TOPICS[roomId];
  const theme = ROOM_THEMES[roomId];
  const { depth, height } = TOPIC_ROOM_SIZE;
  const Decor = TOPIC_ART[roomId].Decor;
  const line = glow(theme.accent, 1.8);
  const brass = metal(theme.trim);

  return (
    <group>
      <RoomShell {...props} />

      {/* name and motto above the gate */}
      <Label text={topic.name.toUpperCase()} size={1.05} at={[0, height - 1.45, -depth + 0.06]} color="#f4efe4" weight={800} />
      <Label text={topic.motto} size={0.3} at={[0, height - 2.3, -depth + 0.06]} color={theme.accent} weight={500} />
      <Box size={[2.4, 0.02, 0.02]} at={[0, height - 2.02, -depth + 0.06]} material={brass} />

      {BAYS.map((bay) => {
        const item = topic.items[bay.slot];
        return (
          <ExhibitBay
            key={bay.slot}
            topic={roomId}
            bay={bay}
            item={item}
            erased={erasedId === item.id}
            standing={standingAt === `item-${bay.slot}`}
            quality={quality}
            reducedMotion={reducedMotion}
          />
        );
      })}

      {/* the timeline down the centre of the floor: 2006 → 2026, and 2046 at the gate */}
      <Box size={[0.05, 0.012, START_Z - END_Z]} at={[0, 0.008, (START_Z + END_Z) / 2]} material={line} />
      <Box size={[0.3, 0.01, START_Z - END_Z + 0.6]} at={[0, 0.004, (START_Z + END_Z) / 2]} material={brass} />
      {TICKS.map((year, index) => {
        const z = START_Z + ((END_Z - START_Z) * index) / (TICKS.length - 1);
        return (
          <group key={year}>
            <Box size={[0.9, 0.012, 0.04]} at={[0, 0.008, z]} material={line} />
            <Label text={String(year)} size={0.34} at={[0.95, 0.012, z]} rotation={FLAT} color={theme.accent} weight={700} opacity={0.9} />
          </group>
        );
      })}
      <Label text="2046" size={0.8} at={[0, 0.012, -depth + 2.4]} rotation={FLAT} color="#f4efe4" weight={800} />
      <Box size={[2.2, 0.012, 0.04]} at={[0, 0.008, -depth + 1.8]} material={line} />

      {Decor ? <Decor {...props} /> : null}
    </group>
  );
}
