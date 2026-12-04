'use client';

import { useFrame } from '@react-three/fiber';
import { useRef, type ReactNode } from 'react';
import type { Group } from 'three';
import { HOLO_TIME, HoloRing } from '../../../kit/hologram';
import { CYLINDER, glow, metal, stone } from '../../../kit/materials';
import { Box } from '../../../kit/prims';

export const BRASS = '#cdb083';

/** Deterministic pseudo-random numbers, so every mount shows the same piece. */
export function seeded(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** The brass base every piece stands on, and the small label lamp at the front edge. */
export function Mounts({ lampOn, accent }: { lampOn: boolean; accent: string }) {
  return (
    <group>
      <mesh geometry={CYLINDER} material={metal(BRASS)} position={[0, 0.02, 0]} scale={[0.55, 0.04, 0.55]} />
      <mesh geometry={CYLINDER} material={stone('#2a1c16')} position={[0, 0.045, 0]} scale={[0.5, 0.012, 0.5]} />
      <Box size={[0.36, 0.035, 0.08]} at={[0, 0.03, 0.72]} rotation={[-0.35, 0, 0]} material={metal('#3a2e26')} />
      <Box size={[0.3, 0.012, 0.02]} at={[0, 0.05, 0.75]} rotation={[-0.35, 0, 0]} material={lampOn ? glow(accent, 1.4) : stone('#140d0a')} />
    </group>
  );
}

/**
 * What a museum is left with when the object never existed: the mounts, a dead label lamp,
 * a ghost outline that stutters in and out, and a dim red ring where the light used to fall.
 */
export function ErasedRemains({ children, reducedMotion }: { children: ReactNode; reducedMotion: boolean }) {
  const ghost = useRef<Group>(null);
  useFrame(() => {
    const g = ghost.current;
    if (!g || reducedMotion) return;
    const t = HOLO_TIME.value;
    // Mostly present, with irregular drop-outs: a signal that cannot hold.
    const s = Math.sin(t * 2.3) + Math.sin(t * 5.7 + 1.3) + Math.sin(t * 0.9);
    g.visible = s > -1.2;
  });
  return (
    <group>
      <Mounts lampOn={false} accent="#000000" />
      <HoloRing radius={0.52} at={[0, 0.06, 0]} color="#a8574d" opacity={0.35} />
      <group ref={ghost}>{children}</group>
    </group>
  );
}
