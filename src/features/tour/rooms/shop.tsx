'use client';

import type { RoomProps } from '../contracts';
import { HoloRing } from '../kit/hologram';
import { glass, glow, haze, metal, stone, wallFinish } from '../kit/materials';
import { Box, Label } from '../kit/prims';
import { RoomShell } from '../kit/room-shell';
import { ROOM_LAYOUTS } from '../layout';
import { useTourStore } from '../state/tour-store';
import { ROOM_THEMES } from '../theme';
import { Souvenirs } from './shop/souvenirs';

const SHELF_Y = [0.85, 1.5, 2.15] as const;

/** The warm gift shop: shelves of small glowing souvenirs, the guestbook lectern, a neon sign, daylight beyond. */
export function ShopRoom(props: RoomProps) {
  const theme = ROOM_THEMES.shop;
  const { depth, height } = ROOM_LAYOUTS.shop.size;
  const wood = wallFinish('#5a3b24');
  const brass = metal(theme.trim);
  const neon = glow(theme.accent, 2.6);
  const review = useTourStore((state) => state.review);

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
        <Souvenirs rows={SHELF_Y} quality={props.quality} />
        <Label text="SOUVENIRS FROM YOUR 2046" size={0.2} at={[-0.3, 2.72, 0]} rotation={[0, Math.PI / 2, 0]} color="#ffd9b0" weight={700} />
      </group>

      {/* guestbook lectern at the `guestbook` target (right wall) */}
      <group position={[6, 0, -7.5]} rotation={[0, -Math.PI / 2, 0]}>
        <Box size={[0.9, 0.06, 0.7]} at={[0, 0.03, 0]} material={brass} />
        <Box size={[0.16, 1.05, 0.16]} at={[0, 0.55, 0]} material={wood} />
        <Box size={[0.95, 0.06, 0.7]} at={[0, 1.12, 0]} rotation={[0.45, 0, 0]} material={wood} />
        <Box size={[0.7, 0.03, 0.5]} at={[0, 1.17, 0.02]} rotation={[0.45, 0, 0]} material={glow('#fff2d8', 1.3)} />
        <Box size={[0.012, 0.035, 0.5]} at={[0, 1.175, 0.02]} rotation={[0.45, 0, 0]} material={brass} />
        <Box size={[0.012, 0.012, 0.22]} at={[0.18, 1.2, 0.05]} rotation={[0.45, 0.5, 0]} material={glow('#2b1a10', 1)} />
        {[0, 1, 2, 3, 4].map((index) => (
          <Box
            key={index}
            size={[0.06, 0.06, 0.012]}
            at={[-0.2 + index * 0.1, 1.36, -0.05]}
            rotation={[0.45, 0, Math.PI / 4]}
            material={review && index < review.rating ? glow('#ffd447', 3) : metal('#6b5a44')}
          />
        ))}
        <HoloRing radius={0.5} at={[0, 2.1, 0]} color={theme.accent} tilt={-Math.PI / 2} opacity={0.7} />
        <Label text="GUESTBOOK" size={0.22} at={[0, 2.1, 0]} color="#ffe2cf" weight={800} />
        <Label text={review ? `You left ${review.rating} of 5 stars. Thank you.` : 'Leave a line for the next visitor'} size={0.07} at={[0, 1.75, 0]} color="#ffd9b0" weight={600} />
      </group>

      {/* counter with a glass case in the far right corner */}
      <Box size={[2.6, 0.95, 0.9]} at={[4.4, 0.475, -13.6]} material={wood} />
      <Box size={[2.7, 0.04, 1]} at={[4.4, 0.97, -13.6]} material={brass} />
      <Box size={[1.2, 0.5, 0.6]} at={[4.4, 1.24, -13.6]} material={glass()} />
      <Box size={[0.45, 0.22, 0.35]} at={[3.4, 1.1, -13.5]} material={metal('#3a2a1c')} />
      <Box size={[0.3, 0.12, 0.01]} at={[3.4, 1.28, -13.32]} rotation={[-0.3, 0, 0]} material={glow('#9fffc4', 1.4)} />

      {/* rug down the middle */}
      <Box size={[3.2, 0.01, 7]} at={[0, 0.005, -8]} material={stone('#6e2f22')} />
      {props.quality === 'full' ? <Box size={[2.8, 0.012, 6.6]} at={[0, 0.006, -8]} material={stone('#8a4a2f')} /> : null}

      {/* the way out: open glass doors, an EXIT sign, a doormat */}
      {[-1, 1].map((side) => (
        <group key={side} position={[side * 1.6, 1.9, -depth + 0.55]} rotation={[0, side * 1.1, 0]}>
          <Box size={[1.5, 3.7, 0.04]} at={[side * -0.75, 0, 0]} material={glass('#d8eef7')} />
          <Box size={[0.05, 3.7, 0.06]} at={[side * -1.5, 0, 0]} material={brass} />
        </group>
      ))}
      <Box size={[1.3, 0.4, 0.06]} at={[2.6, 4.05, -depth + 0.08]} material={stone('#101410')} />
      <Label text="EXIT" size={0.28} at={[2.6, 4.05, -depth + 0.12]} color="#5dff9a" weight={800} />
      <Box size={[2.2, 0.015, 0.9]} at={[0, 0.008, -depth + 0.7]} material={stone('#3b2a1a')} />
      <Label text="See you in 2046" size={0.22} at={[0, 0.02, -depth + 0.7]} rotation={[-Math.PI / 2, 0, 0]} color="#e8c48f" weight={800} />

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
