'use client';

import { useMemo } from 'react';
import { SphereGeometry } from 'three';
import { TOPIC_IDS, type SceneQuality, type TopicId } from '../../contracts';
import { MUSEUM, TOPICS, getItem } from '../../content';
import { computeFuture } from '../../domain/future';
import { HoloSolid } from '../../kit/hologram';
import { CYLINDER, glass, glow, metal, stone, type V3 } from '../../kit/materials';
import { Box, Label } from '../../kit/prims';
import { useTourStore } from '../../state/tour-store';
import { ROOM_THEMES, TIMELINE_COLORS } from '../../theme';

const GLOBE = new SphereGeometry(1, 24, 16);
/** Labels on the left wall face the visitor standing at +x. */
const FACE: V3 = [0, Math.PI / 2, 0];
const EMBLEM: Record<TopicId, 'sphere' | 'ico' | 'octa' | 'knot'> = {
  planet: 'sphere',
  society: 'octa',
  health: 'ico',
  technology: 'knot',
  culture: 'octa',
  exploration: 'ico',
  sports: 'sphere',
};
/** Seven slots along the shelf (local z, the shelf is 5.4 m long). */
const SLOT_Z = TOPIC_IDS.map((_, index) => -2.4 + index * 0.8);

/**
 * The souvenir shelves, in the shelf group's local space (origin at the shelf centre, front at +x).
 * Top row: one snow globe per topic. Middle row: the "erased" stands. Bottom row: postcards and evergreens.
 */
export function Souvenirs({ rows, quality }: { rows: readonly [number, number, number]; quality: SceneQuality }) {
  const deletions = useTourStore((state) => state.deletions);
  const report = useMemo(() => computeFuture(deletions), [deletions]);
  const [low, mid, top] = rows;
  const brass = metal('#cdb083');
  const ticket = MUSEUM.shop.souvenirs.find((item) => item.id === 'ticket');

  return (
    <group>
      {/* snow globes: dark and cracked when the topic collapsed, glowing when it did better */}
      {TOPIC_IDS.map((topic, index) => {
        const future = report.topics[topic];
        const accent = ROOM_THEMES[topic].accent;
        const dark = future.verdict === 'collapsed';
        const bright = future.verdict === 'better';
        const z = SLOT_Z[index];
        return (
          <group key={topic} position={[0.05, top, z]}>
            <Box size={[0.24, 0.07, 0.24]} at={[0, 0.035, 0]} material={stone('#2a1a10')} />
            <Box size={[0.25, 0.012, 0.25]} at={[0, 0.072, 0]} material={dark ? stone('#1a1a1a') : glow(accent, bright ? 2.6 : 1.2)} />
            <mesh geometry={GLOBE} material={dark ? glass('#30343a') : glass(accent)} position={[0, 0.2, 0]} scale={[0.13, 0.13, 0.13]} />
            <HoloSolid shape={EMBLEM[topic]} size={0.055} at={[0, 0.19, 0]} color={dark ? '#4a4a4a' : accent} opacity={dark ? 0.25 : 0.95} />
            {dark ? <Box size={[0.006, 0.17, 0.006]} at={[0.125, 0.2, 0.02]} rotation={[0.5, 0, 0.3]} material={glow('#e8e8e8', 1.1)} /> : null}
            {bright ? <mesh geometry={GLOBE} material={glow(accent, 0.35)} position={[0, 0.2, 0]} scale={[0.05, 0.05, 0.05]} /> : null}
            <Label text={TOPICS[topic].name.toUpperCase()} size={0.06} at={[0.39, -0.05, 0]} rotation={FACE} color={dark ? '#9a8f86' : '#ffe2c4'} weight={700} />
          </group>
        );
      })}

      {/* the "erased" shelf: empty stands for what never happened */}
      <Label text="OUT OF STOCK SINCE NEVER" size={0.09} at={[0.39, mid - 0.06, 0]} rotation={FACE} color={TIMELINE_COLORS.yours} weight={800} />
      {TOPIC_IDS.map((topic, index) => {
        const item = getItem(deletions[topic]);
        const z = SLOT_Z[index];
        return (
          <group key={topic} position={[0.05, mid, z]}>
            <mesh geometry={CYLINDER} material={brass} position={[0, 0.015, 0]} scale={[0.08, 0.03, 0.08]} />
            <Box size={[0.012, 0.22, 0.012]} at={[0, 0.14, 0]} material={brass} />
            <Box size={[0.13, 0.008, 0.1]} at={[0, 0.25, 0]} material={item ? glass('#c9d6df') : brass} />
            <Label
              text={item ? item.title : 'still here'}
              size={0.045}
              at={[0.12, index % 2 === 0 ? 0.36 : 0.44, 0]}
              rotation={FACE}
              color={item ? '#ffd0c0' : '#8f8379'}
              weight={600}
              strike={Boolean(item)}
            />
          </group>
        );
      })}

      {/* postcard rack with the name of the visitor's timeline */}
      <group position={[0.05, low, -1.9]}>
        <Box size={[0.03, 0.5, 0.03]} at={[-0.12, 0.25, 0]} material={brass} />
        {[-0.3, 0, 0.3].map((dz, index) => (
          <group key={dz} position={[0, 0.16 + index * 0.12, dz]}>
            <Box size={[0.01, 0.2, 0.28]} at={[0, 0, 0]} rotation={[0, 0, -0.12]} material={glow(index === 1 ? '#ffd9b0' : '#f3e4cf', 0.9)} />
            <Label text={report.archetype.title} size={0.028} at={[0.012, 0.03, 0]} rotation={FACE} color="#3a2414" weight={800} />
            <Label text="GREETINGS FROM 2046" size={0.02} at={[0.012, -0.04, 0]} rotation={FACE} color="#9a5a3a" weight={700} />
          </group>
        ))}
      </group>

      {/* the return ticket: always in stock */}
      <group position={[0.1, low + 0.02, 0.3]}>
        <Box size={[0.02, 0.12, 0.34]} at={[0, 0.06, 0]} rotation={[0, 0, -0.3]} material={glow('#ffd447', 1.6)} />
        <Label text={ticket ? ticket.name.toUpperCase() : 'RETURN TICKET'} size={0.035} at={[0.16, 0.18, 0]} rotation={FACE} color="#ffe9a8" weight={800} />
        <Label text="valid for other choices" size={0.025} at={[0.16, 0.13, 0]} rotation={FACE} color="#d9c6a8" weight={600} />
      </group>

      {quality === 'full' ? (
        <group>
          {/* mugs */}
          {[1.3, 1.65, 2.0].map((z, index) => (
            <group key={z} position={[0.05, low, z]}>
              <mesh geometry={CYLINDER} material={stone(index === 1 ? '#e9ddc8' : '#c9694f')} position={[0, 0.08, 0]} scale={[0.07, 0.16, 0.07]} />
              <Box size={[0.02, 0.08, 0.02]} at={[0, 0.09, 0.085]} material={stone(index === 1 ? '#e9ddc8' : '#c9694f')} />
            </group>
          ))}
          {/* tote bag leaning on the back panel */}
          <group position={[-0.1, low, 2.45]}>
            <Box size={[0.04, 0.4, 0.34]} at={[0, 0.2, 0]} material={stone('#d8cbb3')} />
            <Box size={[0.03, 0.12, 0.02]} at={[0, 0.46, -0.08]} material={stone('#d8cbb3')} />
            <Box size={[0.03, 0.12, 0.02]} at={[0, 0.46, 0.08]} material={stone('#d8cbb3')} />
            <Label text="I SAW 2046" size={0.045} at={[0.025, 0.2, 0]} rotation={FACE} color="#c9694f" weight={800} />
          </group>
        </group>
      ) : null}
    </group>
  );
}
