'use client';

import type { ExhibitArtProps } from '../../contracts';
import { HoloBeam, HoloPanel, HoloRing, HoloSolid, HoloSpin } from '../../kit/hologram';
import { CYLINDER, metal } from '../../kit/materials';
import { Box } from '../../kit/prims';

const SHAPES = ['ico', 'octa', 'knot', 'sphere'] as const;

/**
 * The generic hologram sculpture every bay shows until its bespoke piece lands (wave 2).
 * It varies by slot. Erased: only the brass mounts and a faint ghost outline are left.
 */
export function DefaultPiece({ item, accent, erased, active, reducedMotion }: ExhibitArtProps) {
  const shape = SHAPES[item.slot];
  const brass = metal('#cdb083');
  const mounts = (
    <group>
      <mesh geometry={CYLINDER} material={brass} position={[0, 0.02, 0]} scale={[0.5, 0.04, 0.5]} />
      <Box size={[0.03, 0.5, 0.03]} at={[-0.3, 0.25, 0]} material={brass} />
      <Box size={[0.03, 0.5, 0.03]} at={[0.3, 0.25, 0]} material={brass} />
    </group>
  );

  if (erased) {
    return (
      <group>
        {mounts}
        <HoloSolid shape={shape} size={0.5} at={[0, 1.15, 0]} color="#8a8f99" opacity={0.08} />
        <HoloRing radius={0.5} at={[0, 0.06, 0]} color="#a8574d" opacity={0.5} />
      </group>
    );
  }

  return (
    <group>
      {mounts}
      <HoloBeam radius={0.46} height={1.9} at={[0, 0.04, 0]} color={accent} opacity={active ? 0.16 : 0.1} />
      <HoloRing radius={0.5} at={[0, 0.06, 0]} color={accent} />
      <HoloSpin speed={0.22 + item.slot * 0.05} enabled={!reducedMotion} at={[0, 1.15, 0]}>
        <HoloSolid shape={shape} size={shape === 'knot' ? 0.62 : 0.5} at={[0, 0, 0]} color={accent} opacity={0.6} />
        <HoloSolid shape={shape} size={shape === 'knot' ? 0.3 : 0.24} at={[0, 0, 0]} color="#ffffff" opacity={0.35} />
        <HoloRing radius={0.78} at={[0, 0, 0]} color={accent} tilt={0.5 + item.slot * 0.3} />
        {item.slot % 2 === 1 ? <HoloRing radius={0.92} at={[0, 0, 0]} color={accent} tilt={-0.7} opacity={0.5} /> : null}
      </HoloSpin>
      {item.slot >= 2 ? (
        <group>
          <HoloPanel size={[0.5, 0.3]} at={[-0.62, 1.75, 0.2]} rotation={[0, 0.5, 0]} color={accent} opacity={0.3} />
          <HoloPanel size={[0.5, 0.3]} at={[0.62, 0.75, 0.2]} rotation={[0, -0.5, 0]} color={accent} opacity={0.3} />
        </group>
      ) : null}
    </group>
  );
}
