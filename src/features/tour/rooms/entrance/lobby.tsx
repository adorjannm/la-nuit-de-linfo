'use client';

import { useEffect, useMemo } from 'react';
import { CanvasTexture, DoubleSide, MeshBasicMaterial, SRGBColorSpace } from 'three';
import { TOPIC_IDS, type RoomProps } from '../../contracts';
import { MUSEUM, TOPICS } from '../../content';
import { PLANE, glow, haze, metal, stone } from '../../kit/materials';
import { Box, Label } from '../../kit/prims';
import { DOOR_SIZE, ROOM_LAYOUTS } from '../../layout';
import { ROOM_THEMES } from '../../theme';

const THEME = ROOM_THEMES.entrance;
const GREEN = ROOM_THEMES.planet.accent;
const { width: W, depth: D } = ROOM_LAYOUTS.entrance.size;

function hash(index: number): number {
  const value = Math.sin(index * 91.7 + 13.3) * 43758.5453;
  return value - Math.floor(value);
}

/** The street at night, seen through the lobby's tall windows: a skyline, a few lit windows, stars. */
function nightTexture(): CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 512;
  const context = canvas.getContext('2d');
  if (context) {
    const sky = context.createLinearGradient(0, 0, 0, 512);
    sky.addColorStop(0, '#05070d');
    sky.addColorStop(0.7, '#0d1626');
    sky.addColorStop(1, '#1b2338');
    context.fillStyle = sky;
    context.fillRect(0, 0, 256, 512);
    context.fillStyle = '#c9d6ea';
    for (let i = 0; i < 46; i += 1) {
      const size = hash(i) > 0.8 ? 2 : 1;
      context.globalAlpha = 0.35 + hash(i + 70) * 0.5;
      context.fillRect(hash(i + 10) * 256, hash(i + 20) * 300, size, size);
    }
    context.globalAlpha = 1;
    for (let i = 0; i < 9; i += 1) {
      const x = i * 30 - 6;
      const height = 90 + hash(i + 200) * 150;
      context.fillStyle = '#070a11';
      context.fillRect(x, 512 - height, 27, height);
      context.fillStyle = '#e8b76a';
      for (let w = 0; w < 7; w += 1) {
        if (hash(i * 13 + w) > 0.55) continue;
        context.globalAlpha = 0.5;
        context.fillRect(x + 4 + hash(i * 7 + w + 300) * 17, 512 - height + 10 + hash(i * 5 + w + 400) * (height - 24), 3, 4);
      }
      context.globalAlpha = 1;
    }
  }
  const texture = new CanvasTexture(canvas);
  texture.colorSpace = SRGBColorSpace;
  return texture;
}

function NightWindows() {
  const material = useMemo(() => {
    const night = new MeshBasicMaterial({ map: nightTexture(), side: DoubleSide });
    night.toneMapped = false;
    return night;
  }, []);
  useEffect(
    () => () => {
      material.map?.dispose();
      material.dispose();
    },
    [material],
  );
  const brass = metal(THEME.trim);
  return (
    <group>
      {[-1, 1].map((side) => (
        <group key={side} position={[side * 4.7, 3.2, -0.03]}>
          <mesh geometry={PLANE} material={material} scale={[side * 2.4, 4.6, 1]} />
          <Box size={[0.05, 4.6, 0.05]} at={[0, 0, -0.03]} material={brass} />
          <Box size={[2.5, 0.06, 0.06]} at={[0, -2.33, -0.03]} material={brass} />
        </group>
      ))}
    </group>
  );
}

/** What a visitor expects of a lobby, kept quiet so the hologram stays the only bright thing. */
export function Lobby({ quality }: RoomProps) {
  const brass = metal(THEME.trim);
  const dark = stone('#101216');
  const wallZ = -D + 0.06;
  const leftX = -W / 2 + 0.06;
  const rightX = W / 2 - 0.06;

  return (
    <group>
      <NightWindows />

      {/* reception desk, on the right */}
      <group position={[5.3, 0, -8]}>
        <Box size={[1.0, 1.02, 3.0]} at={[0, 0.51, 0]} material={dark} />
        <Box size={[1.16, 0.05, 3.16]} at={[0, 1.045, 0]} material={brass} />
        <Box size={[0.02, 0.03, 2.8]} at={[-0.515, 0.16, 0]} material={glow('#ffd9a0', 1.1)} />
        <Label text="RECEPTION" size={0.16} at={[-0.515, 0.7, 0]} rotation={[0, -Math.PI / 2, 0]} color={THEME.trim} weight={700} />
      </group>
      <Label text="Open tonight only" size={0.2} at={[rightX, 3.05, -8]} rotation={[0, -Math.PI / 2, 0]} color={THEME.trim} weight={600} />
      <Label text="Admission: one memory" size={0.2} at={[rightX, 2.7, -8]} rotation={[0, -Math.PI / 2, 0]} color="#8d8a82" weight={500} />

      {/* bench under the inscription, on the left */}
      <group position={[-5.9, 0, -8]}>
        <Box size={[0.62, 0.09, 2.6]} at={[0, 0.47, 0]} material={stone('#2a2520')} />
        <Box size={[0.4, 0.42, 2.1]} at={[0, 0.21, 0]} material={dark} />
      </group>
      <Box size={[0.03, 0.55, 0.55]} at={[leftX, 3.95, -8]} rotation={[Math.PI / 4, 0, 0]} material={brass} />
      <Label text={MUSEUM.name} size={0.42} at={[leftX, 3.15, -8]} rotation={[0, Math.PI / 2, 0]} color={THEME.trim} weight={800} />
      <Box size={[0.02, 0.02, 2.6]} at={[leftX, 2.84, -8]} material={brass} />
      <Label text="Twenty years back. Twenty years ahead." size={0.15} at={[leftX, 2.62, -8]} rotation={[0, Math.PI / 2, 0]} color="#a8a399" weight={500} />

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
            <Box size={[0.1, 0.34, 0.02]} at={[x - 2.1, y, wallZ]} material={glow(ROOM_THEMES[id].accent, 1.6)} />
            <Label text={`0${index + 1}  ${TOPICS[id].name}`} size={0.4} at={[x, y, wallZ]} color={ROOM_THEMES[id].accent} weight={700} />
          </group>
        );
      })}
      <Label text="then the Hall of Tomorrow" size={0.22} at={[4.8, 4.35 - 3 * 0.72, wallZ]} color={THEME.trim} weight={500} />

      {/* the way in glows in Planet's green */}
      <group position={[0, 0, -D + 0.2]}>
        {[-1, 1].map((side) => (
          <Box key={side} size={[0.05, DOOR_SIZE.height, 0.05]} at={[side * (DOOR_SIZE.width / 2 - 0.04), DOOR_SIZE.height / 2, 0]} material={glow(GREEN, 2.4)} />
        ))}
        <Box size={[DOOR_SIZE.width, 0.05, 0.05]} at={[0, DOOR_SIZE.height - 0.1, 0]} material={glow(GREEN, 2.4)} />
        {quality === 'lite' ? null : (
          <mesh geometry={PLANE} material={haze(GREEN, 0.1)} position={[0, 0.02, 2.2]} rotation={[-Math.PI / 2, 0, 0]} scale={[DOOR_SIZE.width, 4.4, 1]} />
        )}
      </group>
    </group>
  );
}
