'use client';

import type { RoomProps } from '../contracts';
import { HoloRing, HoloSolid } from '../kit/hologram';
import { glass, glow, haze, metal, wallFinish } from '../kit/materials';
import { Box, Label } from '../kit/prims';
import { RoomShell } from '../kit/room-shell';
import { ROOM_LAYOUTS } from '../layout';
import { ROOM_THEMES, TIMELINE_COLORS } from '../theme';

const SHELF_Y = [0.85, 1.5, 2.15] as const;
const SOUVENIR_Z = [-9.3, -8.1, -6.9, -5.7] as const;
const SHAPES = ['sphere', 'ico', 'octa', 'knot'] as const;
const COLORS = [TIMELINE_COLORS.yours, '#ff8364', TIMELINE_COLORS.witnessed, '#ffd447'] as const;

/** The warm gift shop: shelves of small glowing souvenirs, the guestbook lectern, a neon sign, daylight beyond. */
export function ShopRoom(props: RoomProps) {
  const theme = ROOM_THEMES.shop;
  const { depth, height } = ROOM_LAYOUTS.shop.size;
  const wood = wallFinish('#5a3b24');
  const brass = metal(theme.trim);
  const neon = glow(theme.accent, 2.6);

  return (
    <group>
      <RoomShell {...props} />

      {/* shelves at the `shelf` target (left wall) */}
      <group position={[-6.55, 0, -7.5]}>
        <Box size={[0.08, 2.9, 5.4]} at={[-0.36, 1.45, 0]} material={wood} />
        <Box size={[0.8, 0.5, 5.4]} at={[0, 0.25, 0]} material={wood} />
        {SHELF_Y.map((y) => (
          <group key={y}>
            <Box size={[0.75, 0.05, 5.4]} at={[0, y, 0]} material={wood} />
            <Box size={[0.02, 0.02, 5.4]} at={[0.37, y - 0.03, 0]} material={glow('#ffc98a', 2)} />
          </group>
        ))}
        {SHELF_Y.map((y, row) =>
          SOUVENIR_Z.map((z, column) => {
            const pick = (row + column) % 4;
            return (
              <group key={`${y}:${z}`} position={[0.05, y + 0.22, z + 7.5]}>
                <HoloSolid shape={SHAPES[pick]} size={pick === 3 ? 0.17 : 0.14} at={[0, 0, 0]} color={COLORS[(row * 2 + column) % 4]} opacity={0.9} />
                <Box size={[0.2, 0.03, 0.2]} at={[0, -0.18, 0]} material={brass} />
              </group>
            );
          }),
        )}
        <Label text="SOUVENIRS FROM YOUR 2046" size={0.2} at={[-0.3, 2.72, 0]} rotation={[0, Math.PI / 2, 0]} color="#ffd9b0" weight={700} />
      </group>

      {/* guestbook lectern at the `guestbook` target (right wall) */}
      <group position={[6, 0, -7.5]} rotation={[0, -Math.PI / 2, 0]}>
        <Box size={[0.9, 0.06, 0.7]} at={[0, 0.03, 0]} material={brass} />
        <Box size={[0.16, 1.05, 0.16]} at={[0, 0.55, 0]} material={wood} />
        <Box size={[0.95, 0.06, 0.7]} at={[0, 1.12, 0]} rotation={[0.45, 0, 0]} material={wood} />
        <Box size={[0.7, 0.03, 0.5]} at={[0, 1.17, 0.02]} rotation={[0.45, 0, 0]} material={glow('#fff2d8', 1.3)} />
        <Box size={[0.012, 0.035, 0.5]} at={[0, 1.175, 0.02]} rotation={[0.45, 0, 0]} material={brass} />
        <HoloRing radius={0.5} at={[0, 2.1, 0]} color={theme.accent} tilt={-Math.PI / 2} opacity={0.7} />
        <Label text="GUESTBOOK" size={0.22} at={[0, 2.1, 0]} color="#ffe2cf" weight={800} />
      </group>

      {/* counter with a glass case in the far right corner */}
      <Box size={[2.6, 0.95, 0.9]} at={[4.4, 0.475, -13.6]} material={wood} />
      <Box size={[2.7, 0.04, 1]} at={[4.4, 0.97, -13.6]} material={brass} />
      <Box size={[1.2, 0.5, 0.6]} at={[4.4, 1.24, -13.6]} material={glass()} />

      {/* neon sign above the exit, and its wash on the wall */}
      <Label text="GIFT SHOP" size={0.62} at={[0, height - 0.85, -depth + 0.07]} color="#ffb7a3" weight={800} />
      <Box size={[3.4, 0.03, 0.03]} at={[0, height - 1.28, -depth + 0.07]} material={neon} />
      <Box size={[3.4, 0.03, 0.03]} at={[0, height - 0.42, -depth + 0.07]} material={neon} />
      <mesh position={[0, height - 0.85, -depth + 0.055]} scale={[5, 1.6, 1]}>
        <planeGeometry args={[1, 1]} />
        <primitive object={haze(theme.accent, 0.1)} attach="material" />
      </mesh>
    </group>
  );
}
