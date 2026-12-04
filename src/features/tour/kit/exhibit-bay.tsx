'use client';

import type { ExhibitItem, SceneQuality, TopicId } from '../contracts';
import { PLINTH_HEIGHT, ROOM_LAYOUTS, type Bay } from '../layout';
import { TOPIC_ART } from '../rooms/exhibits';
import { ROOM_THEMES } from '../theme';
import { CONE, DISC, DISC_LITE, PLANE, glow, haze, lightCone, metal, stone } from './materials';
import { Box, Label } from './prims';

const PANEL_W = 4.2;
const PANEL_H = 4.9;
const PANEL_Y = 0.5 + PANEL_H / 2;
const BACK = -2.42;
const TEXT_W = PANEL_W - 0.5;
const SLASH_LENGTH = Math.hypot(PANEL_W, PANEL_H) - 0.5;
const SLASH_ANGLE = Math.atan2(PANEL_H, PANEL_W);

/**
 * One exhibit bay: plinth, backlit wall panel (year, title, era tag), down-light and the art slot.
 * Drawn in room-local coordinates; the piece's origin is the plinth top and it faces the aisle.
 */
export function ExhibitBay({
  topic,
  bay,
  item,
  erased,
  standing,
  quality,
  reducedMotion,
}: {
  topic: TopicId;
  bay: Bay;
  item: ExhibitItem;
  erased: boolean;
  /** The visitor stands at this bay. */
  standing: boolean;
  quality: SceneQuality;
  reducedMotion: boolean;
}) {
  const theme = ROOM_THEMES[topic];
  const height = ROOM_LAYOUTS[topic].size.height;
  const Piece = TOPIC_ART[topic].pieces[bay.slot];
  const accent = erased ? '#5b5f66' : theme.accent;
  const ink = erased ? '#6c7078' : '#f4efe4';
  const edge = glow(accent, erased ? 0.5 : 2.2);
  const dark = stone('#0b0c0f');
  const lite = quality === 'lite';

  return (
    <group position={[bay.plinth[0], 0, bay.plinth[1]]} rotation={[0, (-bay.side * Math.PI) / 2, 0]}>
      {/* plinth */}
      <Box size={[1.5, PLINTH_HEIGHT - 0.04, 1.5]} at={[0, (PLINTH_HEIGHT - 0.04) / 2, 0]} material={dark} />
      <Box size={[1.58, 0.04, 1.58]} at={[0, PLINTH_HEIGHT - 0.02, 0]} material={metal(theme.trim)} />
      <Box size={[1.54, 0.03, 1.54]} at={[0, 0.02, 0]} material={edge} />

      {/* backlit wall panel */}
      {lite ? null : (
        <mesh geometry={PLANE} material={haze(accent, erased ? 0.04 : 0.16)} position={[0, PANEL_Y, BACK - 0.04]} scale={[PANEL_W + 0.5, PANEL_H + 0.5, 1]} />
      )}
      <Box size={[PANEL_W, PANEL_H, 0.06]} at={[0, PANEL_Y, BACK]} material={dark} />
      <Box size={[PANEL_W, 0.03, 0.08]} at={[0, PANEL_Y + PANEL_H / 2, BACK]} material={edge} />
      <Box size={[PANEL_W, 0.03, 0.08]} at={[0, PANEL_Y - PANEL_H / 2, BACK]} material={edge} />
      <Box size={[0.03, PANEL_H, 0.08]} at={[-PANEL_W / 2, PANEL_Y, BACK]} material={edge} />
      <Box size={[0.03, PANEL_H, 0.08]} at={[PANEL_W / 2, PANEL_Y, BACK]} material={edge} />
      <Label
        text={item.era === 'past' ? 'PAST · 2006–2015' : 'PRESENT · 2016–2026'}
        size={0.17}
        at={[0, PANEL_Y + PANEL_H / 2 - 0.3, BACK + 0.05]}
        color={accent}
        weight={600}
        maxWidth={TEXT_W}
      />
      <Label text={item.yearLabel} size={item.yearLabel.length > 5 ? 0.72 : 1.05} at={[0, 4.42, BACK + 0.05]} color={ink} weight={800} strike={erased} maxWidth={TEXT_W} />
      <Label text={erased ? 'ERASED FROM THE TIMELINE' : item.title} size={0.22} at={[0, 3.68, BACK + 0.05]} color={erased ? '#e0695c' : accent} weight={600} maxWidth={TEXT_W} />
      <Box size={[1.2, 0.012, 0.01]} at={[0, 3.45, BACK + 0.05]} material={edge} />

      {/* erased: one red slash across the whole panel, behind the text */}
      {erased ? <Box size={[SLASH_LENGTH, 0.07, 0.01]} at={[0, PANEL_Y, BACK + 0.04]} rotation={[0, 0, SLASH_ANGLE]} material={glow('#c93a2c', 1.1)} /> : null}

      {/* down-light */}
      <mesh geometry={lite ? DISC_LITE : DISC} material={glow(erased ? '#3a3a3a' : '#ffe9c4', erased ? 1 : 3)} position={[0, height - 0.012, 0]} rotation={[Math.PI / 2, 0, 0]} scale={[0.22, 0.22, 1]} />
      {erased || lite ? null : (
        <mesh geometry={CONE} material={lightCone('#ffd9a0', 0.1)} position={[0, (height + PLINTH_HEIGHT) / 2, 0]} scale={[1.05, height - PLINTH_HEIGHT, 1.05]} />
      )}

      <group position={[0, PLINTH_HEIGHT, 0]}>
        <Piece item={item} accent={theme.accent} erased={erased} active={standing} quality={quality} reducedMotion={reducedMotion} />
      </group>
    </group>
  );
}
