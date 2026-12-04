'use client';

import { useMemo, useSyncExternalStore } from 'react';
import type { Material } from 'three';
import { labelFontReady, labelTexture, subscribeLabelFont } from './label-texture';
import { BOX, PLANE, type V3 } from './materials';

/** A box from the shared unit geometry: `<Box size={[1, 2, 1]} at={[0, 1, 0]} material={stone('#111')} />`. */
export function Box({ size, at, material, rotation }: { size: V3; at: V3; material: Material; rotation?: V3 }) {
  return <mesh geometry={BOX} material={material} position={at} scale={size} rotation={rotation} />;
}

const serverReady = () => false;

export function useLabelFontReady(): boolean {
  return useSyncExternalStore(subscribeLabelFont, labelFontReady, serverReady);
}

/**
 * One line of text in the scene, `size` metres tall, centred on `at`.
 * `<Label text="2012" size={1} at={[0, 3, 0]} color="#fff" weight={800} />`
 */
export function Label({
  text,
  size = 0.3,
  at,
  rotation,
  color = '#ffffff',
  weight = 700,
  strike = false,
  opacity = 1,
  maxWidth,
}: {
  text: string;
  size?: number;
  at: V3;
  rotation?: V3;
  color?: string;
  weight?: number;
  strike?: boolean;
  opacity?: number;
  /** Shrink the line so it is never wider than this many metres. */
  maxWidth?: number;
}) {
  const fontReady = useLabelFontReady();
  const label = useMemo(() => labelTexture(text, { color, weight, strike, fontReady }), [text, color, weight, strike, fontReady]);
  const height = maxWidth ? Math.min(size, maxWidth / label.aspect) : size;
  return (
    <mesh geometry={PLANE} position={at} rotation={rotation} scale={[height * label.aspect, height, 1]}>
      <meshBasicMaterial map={label.texture} transparent opacity={opacity} toneMapped={false} depthWrite={false} />
    </mesh>
  );
}
