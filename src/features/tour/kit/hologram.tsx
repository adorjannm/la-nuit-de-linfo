'use client';

/**
 * The museum's hologram look. Every bespoke exhibit piece is built from this file.
 *
 * API
 * - `holoMaterial(color, opacity?)`  cached shader material (fresnel rim, scanlines, flicker, additive).
 *     `<mesh geometry={myGeometry} material={holoMaterial(accent)} />`
 * - `<HoloPanel size={[1.2, 0.8]} at={[0, 1.2, 0]} color={accent} />`        a flat sheet of light
 * - `<HoloRing radius={0.6} at={[0, 1, 0]} color={accent} tilt={0.4} />`     a thin ring (lies flat at tilt 0)
 * - `<HoloBeam radius={0.5} height={2} at={[0, 0, 0]} color={accent} />`     a column of light standing on `at`
 * - `<HoloSolid shape="ico" size={0.5} at={[0, 1.1, 0]} color={accent} />`   'ico' | 'octa' | 'knot' | 'sphere'
 * - `<HoloSpin speed={0.3} enabled={!reducedMotion}>…</HoloSpin>`           slow turn around Y, driven by the clock
 * - `<HoloClock active={active} reducedMotion={reducedMotion} />`          mount once per room: advances the
 *     shared time only while the room is active (rooms from the kit already mount it).
 * - `HOLO_TIME.value`  seconds of hologram time, readable in your own `useFrame`.
 *
 * Witnessed 2046 is always `TIMELINE_COLORS.witnessed`, the visitor's is `TIMELINE_COLORS.yours`.
 */
import { useFrame } from '@react-three/fiber';
import { useRef, type ReactNode } from 'react';
import {
  AdditiveBlending,
  Color,
  CylinderGeometry,
  DoubleSide,
  IcosahedronGeometry,
  OctahedronGeometry,
  ShaderMaterial,
  SphereGeometry,
  TorusGeometry,
  TorusKnotGeometry,
  type BufferGeometry,
  type Group,
} from 'three';
import { PLANE, type V3 } from './materials';

/** Shared clock uniform of every hologram material. */
export const HOLO_TIME = { value: 0 };

const VERTEX = /* glsl */ `
  varying vec3 vNormal;
  varying vec3 vView;
  varying float vY;
  void main() {
    vec4 world = modelMatrix * vec4(position, 1.0);
    vec4 view = viewMatrix * world;
    vNormal = normalize(normalMatrix * normal);
    vView = normalize(-view.xyz);
    vY = world.y;
    gl_Position = projectionMatrix * view;
  }
`;

const FRAGMENT = /* glsl */ `
  uniform float uTime;
  uniform vec3 uColor;
  uniform float uOpacity;
  varying vec3 vNormal;
  varying vec3 vView;
  varying float vY;
  void main() {
    float rim = pow(1.0 - abs(dot(normalize(vNormal), normalize(vView))), 2.0);
    float scan = 0.72 + 0.28 * sin(vY * 85.0 - uTime * 2.2);
    float drift = 0.9 + 0.1 * sin(uTime * 7.0 + vY * 3.0) * sin(uTime * 1.3);
    float alpha = uOpacity * (0.35 + rim * 1.4) * scan * drift;
    gl_FragColor = vec4(uColor * (1.0 + rim), alpha);
  }
`;

const materials = new Map<string, ShaderMaterial>();

export function holoMaterial(color: string, opacity = 0.55): ShaderMaterial {
  const key = `${color}:${opacity}`;
  const hit = materials.get(key);
  if (hit) return hit;
  const material = new ShaderMaterial({
    vertexShader: VERTEX,
    fragmentShader: FRAGMENT,
    uniforms: { uTime: HOLO_TIME, uColor: { value: new Color(color) }, uOpacity: { value: opacity } },
    transparent: true,
    blending: AdditiveBlending,
    depthWrite: false,
    side: DoubleSide,
    toneMapped: false,
  });
  materials.set(key, material);
  return material;
}

export function disposeHoloMaterials(): void {
  materials.forEach((material) => material.dispose());
  materials.clear();
}

const RING = new TorusGeometry(1, 0.018, 8, 72);
const BEAM = new CylinderGeometry(1, 1, 1, 40, 1, true);
const SOLIDS: Record<'ico' | 'octa' | 'knot' | 'sphere', BufferGeometry> = {
  ico: new IcosahedronGeometry(1, 0),
  octa: new OctahedronGeometry(1, 0),
  knot: new TorusKnotGeometry(0.62, 0.2, 96, 12),
  sphere: new SphereGeometry(1, 32, 20),
};

export function HoloClock({ active, reducedMotion }: { active: boolean; reducedMotion: boolean }) {
  useFrame((_, delta) => {
    if (active && !reducedMotion) HOLO_TIME.value += Math.min(delta, 0.1);
  });
  return null;
}

export function HoloPanel({ size, at, rotation, color, opacity }: { size: [number, number]; at: V3; rotation?: V3; color: string; opacity?: number }) {
  return <mesh geometry={PLANE} material={holoMaterial(color, opacity)} position={at} rotation={rotation} scale={[size[0], size[1], 1]} />;
}

export function HoloRing({ radius, at, color, tilt = 0, opacity = 0.9 }: { radius: number; at: V3; color: string; tilt?: number; opacity?: number }) {
  return (
    <mesh geometry={RING} material={holoMaterial(color, opacity)} position={at} rotation={[Math.PI / 2 + tilt, 0, tilt * 0.5]} scale={[radius, radius, radius]} />
  );
}

export function HoloBeam({ radius, height, at, color, opacity = 0.22 }: { radius: number; height: number; at: V3; color: string; opacity?: number }) {
  return <mesh geometry={BEAM} material={holoMaterial(color, opacity)} position={[at[0], at[1] + height / 2, at[2]]} scale={[radius, height, radius]} />;
}

export function HoloSolid({
  shape,
  size,
  at,
  color,
  opacity,
}: {
  shape: keyof typeof SOLIDS;
  size: number;
  at: V3;
  color: string;
  opacity?: number;
}) {
  return <mesh geometry={SOLIDS[shape]} material={holoMaterial(color, opacity)} position={at} scale={[size, size, size]} />;
}

export function HoloSpin({ speed = 0.25, enabled = true, at, children }: { speed?: number; enabled?: boolean; at?: V3; children: ReactNode }) {
  const group = useRef<Group>(null);
  useFrame(() => {
    if (enabled && group.current) group.current.rotation.y = HOLO_TIME.value * speed;
  });
  return (
    <group ref={group} position={at}>
      {children}
    </group>
  );
}
