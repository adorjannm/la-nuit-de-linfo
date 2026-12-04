'use client';

import { useFrame } from '@react-three/fiber';
import { useLayoutEffect, useRef, type ReactNode } from 'react';
import {
  Color,
  MeshStandardMaterial,
  Object3D,
  type BufferGeometry,
  type Group,
  type InstancedMesh,
  type Material,
} from 'three';
import { HOLO_TIME, holoMaterial } from '../../../kit/hologram';
import { BOX, CYLINDER, glow, metal } from '../../../kit/materials';

/** Reused by every per-frame matrix update in this room: no allocations in `useFrame`. */
export const DUMMY = new Object3D();

export const BRASS = metal('#cdb083');
export const GOLD = metal('#d9ae4f');
export const DARK_METAL = metal('#2b2329');
export const GHOST = '#9aa0aa';
export const DEAD = '#3a1418';

/** Walnut plinth wood, matte black vinyl, dark stage stone: physical, lit by the room's spots. */
export const WALNUT = new MeshStandardMaterial({ color: '#3b2216', roughness: 0.5, metalness: 0.1 });
export const VINYL_BLACK = new MeshStandardMaterial({ color: '#0b0a0c', roughness: 0.22, metalness: 0.4 });
export const SHADOW_STONE = new MeshStandardMaterial({ color: '#1a1218', roughness: 0.6, metalness: 0.2 });
export const PALE_STONE = new MeshStandardMaterial({ color: '#b8aea2', roughness: 0.7, metalness: 0.05 });
export const STAINED_GLASS = new MeshStandardMaterial({
  color: '#3a1a40',
  emissive: new Color('#c0307a'),
  emissiveIntensity: 0.55,
  roughness: 0.2,
  metalness: 0.1,
});

export interface Transform {
  p: readonly [number, number, number];
  s: readonly [number, number, number];
  r?: readonly [number, number, number];
}

/** One draw call for many repeats of the same geometry and material, placed once. */
export function Instanced({ geometry, material, transforms }: { geometry: BufferGeometry; material: Material; transforms: readonly Transform[] }) {
  const ref = useRef<InstancedMesh>(null);
  useLayoutEffect(() => {
    const mesh = ref.current;
    if (!mesh) return;
    transforms.forEach((transform, index) => {
      DUMMY.position.set(transform.p[0], transform.p[1], transform.p[2]);
      if (transform.r) DUMMY.rotation.set(transform.r[0], transform.r[1], transform.r[2]);
      else DUMMY.rotation.set(0, 0, 0);
      DUMMY.scale.set(transform.s[0], transform.s[1], transform.s[2]);
      DUMMY.updateMatrix();
      mesh.setMatrixAt(index, DUMMY.matrix);
    });
    mesh.instanceMatrix.needsUpdate = true;
    mesh.computeBoundingSphere();
  }, [transforms]);
  return <instancedMesh key={transforms.length} ref={ref} args={[geometry, material, transforms.length]} />;
}

/** A 0..1 value that eases toward 1 while the visitor stands at the piece. */
export function useBoost(active: boolean, reducedMotion: boolean) {
  const boost = useRef({ value: 0 });
  useFrame((_, delta) => {
    const target = active ? 1 : 0;
    if (reducedMotion) {
      boost.current.value = target;
      return;
    }
    boost.current.value += (target - boost.current.value) * Math.min(1, delta * 1.6);
  });
  return boost;
}

/** The ghost of an erased piece: grey, faint and unstable. Still when time does not run. */
export function Flicker({ children, seed = 0 }: { children: ReactNode; seed?: number }) {
  const ref = useRef<Group>(null);
  useFrame(() => {
    const group = ref.current;
    if (!group) return;
    const t = HOLO_TIME.value + seed;
    const wave = Math.sin(t * 7.3) + Math.sin(t * 2.3 + 1.7) * 0.8 + Math.sin(t * 17.1) * 0.4;
    group.visible = wave > -1.1;
    group.position.x = wave > 1.4 ? 0.012 : 0;
  });
  return <group ref={ref}>{children}</group>;
}

/** The label light at the plinth's front edge: lit while the piece exists, dead once erased. */
export function LabelLight({ accent, erased }: { accent: string; erased: boolean }) {
  return (
    <group position={[0, 0.02, 0.74]}>
      <mesh geometry={BOX} material={DARK_METAL} scale={[0.5, 0.04, 0.1]} />
      <mesh geometry={BOX} material={erased ? glow(DEAD, 1) : glow(accent, 1.6)} position={[0, 0.022, 0.02]} scale={[0.42, 0.006, 0.03]} />
    </group>
  );
}

/** What a museum keeps when the object is gone: a base ring and empty mounting pins. */
export function EmptyMounts({ pins }: { pins: readonly (readonly [number, number])[] }) {
  return (
    <group>
      <mesh geometry={CYLINDER} material={BRASS} position={[0, 0.012, 0]} scale={[0.62, 0.024, 0.62]} />
      <mesh geometry={CYLINDER} material={SHADOW_STONE} position={[0, 0.026, 0]} scale={[0.56, 0.006, 0.56]} />
      {pins.map(([x, z]) => (
        <group key={`${x}:${z}`} position={[x, 0.024, z]}>
          <mesh geometry={CYLINDER} material={BRASS} position={[0, 0.09, 0]} scale={[0.018, 0.18, 0.018]} />
          <mesh geometry={BOX} material={BRASS} position={[0, 0.18, 0]} scale={[0.06, 0.012, 0.04]} />
        </group>
      ))}
    </group>
  );
}

export function ghostMaterial() {
  return holoMaterial(GHOST, 0.12);
}
