'use client';

import { TOPIC_IDS, type RoomProps } from '../contracts';
import { MUSEUM, TOPICS } from '../content';
import { HoloBeam, HoloPanel, HoloRing, HoloSolid, HoloSpin } from '../kit/hologram';
import { CYLINDER, glow, metal, stone } from '../kit/materials';
import { Box, Label } from '../kit/prims';
import { RoomShell } from '../kit/room-shell';
import { HOLOGRAM_CENTER, ROOM_LAYOUTS } from '../layout';
import { ROOM_THEMES } from '../theme';

/** The night lobby: one tall hologram carrying the museum's name, and the directory of the seven rooms. */
export function EntranceRoom(props: RoomProps) {
  const theme = ROOM_THEMES.entrance;
  const { depth } = ROOM_LAYOUTS.entrance.size;
  const [cx, cz] = HOLOGRAM_CENTER;
  const brass = metal(theme.trim);
  const wallZ = -depth + 0.06;

  return (
    <group>
      <RoomShell {...props} />

      {/* floor emitter and hologram column */}
      <group position={[cx, 0, cz]}>
        <mesh geometry={CYLINDER} material={stone('#0b0c0f')} position={[0, 0.06, 0]} scale={[1.7, 0.12, 1.7]} />
        <mesh geometry={CYLINDER} material={brass} position={[0, 0.13, 0]} scale={[1.45, 0.02, 1.45]} />
        <mesh geometry={CYLINDER} material={glow(theme.accent, 2.4)} position={[0, 0.145, 0]} scale={[1.2, 0.012, 1.2]} />
        <HoloBeam radius={1.2} height={5.6} at={[0, 0.15, 0]} color={theme.accent} opacity={0.12} />
        <HoloBeam radius={0.75} height={5.2} at={[0, 0.15, 0]} color={theme.accent} opacity={0.08} />
        <HoloRing radius={1.32} at={[0, 0.2, 0]} color={theme.accent} />
        <HoloRing radius={1.2} at={[0, 1.2, 0]} color={theme.accent} opacity={0.5} />
        <HoloRing radius={1.2} at={[0, 4.3, 0]} color={theme.accent} opacity={0.5} />
        <HoloSpin speed={0.18} enabled={!props.reducedMotion} at={[0, 2.1, 0]}>
          <HoloSolid shape="ico" size={0.55} at={[0, 0, 0]} color={theme.accent} opacity={0.5} />
          <HoloRing radius={0.85} at={[0, 0, 0]} color="#ffffff" tilt={0.6} opacity={0.5} />
          <HoloRing radius={0.98} at={[0, 0, 0]} color={theme.accent} tilt={-0.5} opacity={0.6} />
        </HoloSpin>
        <HoloPanel size={[3.3, 0.75]} at={[0, 3.35, 0.2]} color={theme.accent} opacity={0.16} />
        <Label text={MUSEUM.name} size={0.6} at={[0, 3.38, 0.24]} color="#eafaff" weight={800} />
        <Label text="2006 — 2026 — 2046" size={0.17} at={[0, 2.92, 0.24]} color={theme.accent} weight={600} />
      </group>

      {/* directory on the far wall, either side of the gallery door */}
      <Label text="SEVEN ROOMS" size={0.34} at={[-4.8, 5.2, wallZ]} color="#f4efe4" weight={800} />
      <Label text="ONE TIMELINE" size={0.34} at={[4.8, 5.2, wallZ]} color="#f4efe4" weight={800} />
      <Box size={[4.4, 0.02, 0.02]} at={[-4.8, 4.86, wallZ]} material={brass} />
      <Box size={[4.4, 0.02, 0.02]} at={[4.8, 4.86, wallZ]} material={brass} />
      {TOPIC_IDS.map((id, index) => {
        const left = index < 4;
        const row = left ? index : index - 4;
        const x = left ? -4.8 : 4.8;
        const y = 4.35 - row * 0.72;
        return (
          <group key={id}>
            <Box size={[0.1, 0.34, 0.02]} at={[x - 2.1, y, wallZ]} material={glow(ROOM_THEMES[id].accent, 2)} />
            <Label text={`0${index + 1}`} size={0.2} at={[x - 1.7, y, wallZ]} color={ROOM_THEMES[id].accent} weight={600} />
            <Label text={TOPICS[id].name} size={0.4} at={[x + 0.2, y, wallZ]} color="#e9e4d8" weight={700} />
          </group>
        );
      })}
      <Label text="then the Hall of Tomorrow" size={0.22} at={[4.8, 4.35 - 3 * 0.72, wallZ]} color={theme.trim} weight={500} />
    </group>
  );
}
