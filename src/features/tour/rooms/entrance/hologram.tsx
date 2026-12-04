'use client';

import { useFrame } from '@react-three/fiber';
import { useEffect, useLayoutEffect, useMemo, useRef } from 'react';
import {
  AdditiveBlending,
  BufferAttribute,
  BufferGeometry,
  Object3D,
  ShaderMaterial,
  TorusGeometry,
  type Group,
  type InstancedMesh,
  type Mesh,
} from 'three';
import { ROOM_IDS, type RoomId, type RoomProps } from '../../contracts';
import { MUSEUM } from '../../content';
import { HOLO_TIME, HoloBeam, HoloPanel, HoloRing, HoloSolid, holoMaterial } from '../../kit/hologram';
import { BOX, CYLINDER, glow, metal, stone } from '../../kit/materials';
import { Box, Label } from '../../kit/prims';
import { ROOM_THEMES } from '../../theme';

const ACCENT = ROOM_THEMES.entrance.accent;
const INK = '#eafaff';
const BEAM_HEIGHT = 5.6;

/* ───────────────────────────── dust in the beam ───────────────────────────── */

const DUST_VERTEX = /* glsl */ `
  uniform float uTime;
  uniform float uHeight;
  attribute float aSeed;
  varying float vFade;
  void main() {
    vec3 p = position;
    p.y = mod(position.y + uTime * (0.05 + aSeed * 0.12), uHeight);
    p.x += sin(uTime * 0.4 + aSeed * 40.0) * 0.05;
    vFade = smoothstep(0.0, 0.5, p.y) * (1.0 - smoothstep(uHeight - 1.2, uHeight, p.y));
    vec4 view = modelViewMatrix * vec4(p, 1.0);
    gl_PointSize = (10.0 + aSeed * 14.0) / max(1.0, -view.z);
    gl_Position = projectionMatrix * view;
  }
`;

const DUST_FRAGMENT = /* glsl */ `
  uniform vec3 uColor;
  varying float vFade;
  void main() {
    float d = length(gl_PointCoord - 0.5);
    float alpha = smoothstep(0.5, 0.1, d) * vFade * 0.75;
    gl_FragColor = vec4(uColor * 1.6, alpha);
  }
`;

/** Deterministic 0..1 noise, so the dust is the same on every mount (and pure during render). */
function hash(index: number): number {
  const value = Math.sin(index * 127.1 + 311.7) * 43758.5453;
  return value - Math.floor(value);
}

function Dust({ count }: { count: number }) {
  const { geometry, material } = useMemo(() => {
    const positions = new Float32Array(count * 3);
    const seeds = new Float32Array(count);
    for (let i = 0; i < count; i += 1) {
      const angle = hash(i) * Math.PI * 2;
      const radius = 0.15 + Math.sqrt(hash(i + 500)) * 1.0;
      positions[i * 3] = Math.cos(angle) * radius;
      positions[i * 3 + 1] = hash(i + 1000) * BEAM_HEIGHT;
      positions[i * 3 + 2] = Math.sin(angle) * radius;
      seeds[i] = hash(i + 1500);
    }
    const dustGeometry = new BufferGeometry();
    dustGeometry.setAttribute('position', new BufferAttribute(positions, 3));
    dustGeometry.setAttribute('aSeed', new BufferAttribute(seeds, 1));
    const dustMaterial = new ShaderMaterial({
      vertexShader: DUST_VERTEX,
      fragmentShader: DUST_FRAGMENT,
      uniforms: { uTime: HOLO_TIME, uHeight: { value: BEAM_HEIGHT }, uColor: { value: glow(ACCENT, 1).color.clone() } },
      transparent: true,
      blending: AdditiveBlending,
      depthWrite: false,
      toneMapped: false,
    });
    return { geometry: dustGeometry, material: dustMaterial };
  }, [count]);

  useEffect(
    () => () => {
      geometry.dispose();
      material.dispose();
    },
    [geometry, material],
  );

  return <points geometry={geometry} material={material} position={[0, 0.15, 0]} frustumCulled={false} />;
}

/* ─────────────────────── the museum in miniature ─────────────────────── */

const MINI_GAP = 0.09;
const MINI_DEPTH = 0.34;

function miniWidth(room: RoomId): number {
  if (room === 'entrance') return 0.34;
  if (room === 'hall') return 0.5;
  if (room === 'shop') return 0.26;
  return 0.27;
}

function miniHeight(room: RoomId): number {
  if (room === 'hall') return 0.34;
  if (room === 'entrance') return 0.24;
  if (room === 'shop') return 0.16;
  return 0.2;
}

function miniColor(room: RoomId): string {
  if (room === 'hall') return '#fff0c2';
  return ROOM_THEMES[room].accent;
}

const MINI_TOTAL = ROOM_IDS.reduce((sum, room) => sum + miniWidth(room), 0) + MINI_GAP * (ROOM_IDS.length - 1);

/** Centre x of every room block and of every gate between two blocks. */
const MINI_ROOMS: { room: RoomId; x: number; width: number; height: number }[] = [];
const MINI_GATES: number[] = [];
{
  let cursor = -MINI_TOTAL / 2;
  ROOM_IDS.forEach((room, index) => {
    const width = miniWidth(room);
    MINI_ROOMS.push({ room, x: cursor + width / 2, width, height: miniHeight(room) });
    cursor += width;
    if (index < ROOM_IDS.length - 1) {
      MINI_GATES.push(cursor + MINI_GAP / 2);
      cursor += MINI_GAP;
    }
  });
}

const HERE = MINI_ROOMS[0];
const HALL = MINI_ROOMS[ROOM_IDS.indexOf('hall')];

/** The ten rooms as a glowing model of the route, left to right, with the gates between them. */
function Miniature({ animate }: { animate: boolean }) {
  const gates = useRef<InstancedMesh>(null);
  const marker = useRef<Mesh>(null);

  useLayoutEffect(() => {
    const mesh = gates.current;
    if (!mesh) return;
    const dummy = new Object3D();
    MINI_GATES.forEach((x, index) => {
      dummy.position.set(x, 0.13, 0);
      dummy.scale.set(0.018, 0.26, MINI_DEPTH * 0.7);
      dummy.updateMatrix();
      mesh.setMatrixAt(index, dummy.matrix);
    });
    mesh.instanceMatrix.needsUpdate = true;
  }, []);

  useFrame(() => {
    const mesh = marker.current;
    if (!animate || !mesh) return;
    mesh.position.y = HERE.height + 0.2 + Math.sin(HOLO_TIME.value * 1.6) * 0.035;
    mesh.rotation.y = HOLO_TIME.value * 0.8;
  });

  return (
    <group position={[0, 1.55, 0.35]} rotation={[0.42, 0, 0]} scale={0.8}>
      {/* the floor plate of the model */}
      <Box size={[MINI_TOTAL + 0.3, 0.012, MINI_DEPTH + 0.16]} at={[0, -0.02, 0]} material={holoMaterial(ACCENT, 0.5)} />
      <Box size={[MINI_TOTAL + 0.3, 0.014, 0.014]} at={[0, -0.01, MINI_DEPTH / 2 + 0.08]} material={glow(ACCENT, 1.6)} />
      {MINI_ROOMS.map(({ room, x, width, height }) => (
        <mesh
          key={room}
          geometry={BOX}
          material={holoMaterial(miniColor(room), room === 'hall' ? 1.5 : 1.15)}
          position={[x, height / 2, 0]}
          scale={[width, height, MINI_DEPTH]}
        />
      ))}
      <instancedMesh ref={gates} args={[BOX, glow('#ffffff', 1.5), MINI_GATES.length]} frustumCulled={false} />
      <mesh
        ref={marker}
        geometry={BOX}
        material={glow('#ffffff', 2.4)}
        position={[HERE.x, HERE.height + 0.2, 0]}
        rotation={[0.62, 0, 0.78]}
        scale={[0.075, 0.075, 0.075]}
      />
      <Label text="YOU ARE HERE" size={0.085} at={[HERE.x + 0.1, HERE.height + 0.4, 0]} color={INK} weight={700} />
      <Label text="HALL OF TOMORROW" size={0.085} at={[HALL.x, HALL.height + 0.16, 0]} color="#fff0c2" weight={700} />
      <Label text="SEVEN ROOMS, ONE GATE EACH" size={0.085} at={[-0.35, -0.16, MINI_DEPTH / 2 + 0.1]} color={ACCENT} weight={600} />
    </group>
  );
}

/* ───────────────────────────── the brief ───────────────────────────── */

/** A few words each: the HUD carries the full text of `MUSEUM.brief`. */
const BRIEF: readonly (readonly [string, string])[] = [
  ['WELCOME TO 2046', 'twenty years back, twenty ahead'],
  ['28 REAL ACHIEVEMENTS', 'seven rooms, 2006 to today'],
  ['ERASE ONE PER ROOM', 'see what it costs in 2046'],
];

function Brief({ lite }: { lite: boolean }) {
  return (
    <group position={[0, 3.52, 0.25]}>
      {BRIEF.map(([title, line], index) => {
        const x = (index - 1) * 1.62;
        return (
          <group key={title} position={[x, 0, index === 1 ? 0.12 : 0]} rotation={[0, (1 - index) * 0.22, 0]}>
            {lite ? null : <HoloPanel size={[1.5, 0.56]} at={[0, 0, -0.02]} color={ACCENT} opacity={0.2} />}
            <Label text={title} size={0.15} at={[0, 0.09, 0]} color={INK} weight={800} />
            {lite ? null : <Label text={line} size={0.1} at={[0, -0.12, 0]} color={ACCENT} weight={500} />}
          </group>
        );
      })}
    </group>
  );
}

/* ───────────────────────────── the tutorial ───────────────────────────── */

const ARC = new TorusGeometry(0.2, 0.014, 6, 28, Math.PI * 0.8);
const PICTO_X = [-0.85, 0, 0.85] as const;
const PICTO_PERIOD = 2.8;

/** Three pictograms in light that take turns: move (floor marker), look (arc), decide (four tokens, one fading). */
function Tutorial({ animate }: { animate: boolean }) {
  const pictos = useRef<(Group | null)[]>([null, null, null]);
  const cursor = useRef<Mesh>(null);
  const line = glow(INK, 1.5);

  useFrame(() => {
    if (!animate) return;
    const turn = Math.floor(HOLO_TIME.value / PICTO_PERIOD) % 3;
    for (let index = 0; index < 3; index += 1) {
      const group = pictos.current[index];
      if (!group) continue;
      const target = index === turn ? 1.18 : 0.82;
      const scale = group.scale.x + (target - group.scale.x) * 0.08;
      group.scale.set(scale, scale, scale);
    }
    if (cursor.current) cursor.current.position.x += (PICTO_X[turn] - cursor.current.position.x) * 0.1;
  });

  const titles = [MUSEUM.tutorial[0]?.title ?? 'Move', MUSEUM.tutorial[1]?.title ?? 'Look', MUSEUM.tutorial[3]?.title ?? 'Decide'];

  return (
    <group position={[0, 2.62, 0.3]}>
      {/* move: a marker on the floor */}
      <group
        ref={(node) => {
          pictos.current[0] = node;
        }}
        position={[PICTO_X[0], 0, 0]}
      >
        <HoloRing radius={0.2} at={[0, -0.04, 0]} color={INK} tilt={0.5} />
        <HoloRing radius={0.09} at={[0, -0.04, 0]} color={ACCENT} tilt={0.5} />
        <Label text={titles[0].toUpperCase()} size={0.12} at={[0, -0.34, 0]} color={INK} weight={700} />
      </group>
      {/* look: an arc swept by the eye */}
      <group
        ref={(node) => {
          pictos.current[1] = node;
        }}
        position={[PICTO_X[1], 0, 0]}
      >
        <mesh geometry={ARC} material={line} position={[0, -0.12, 0]} rotation={[0, 0, Math.PI * 0.1]} />
        <mesh geometry={CYLINDER} material={glow(ACCENT, 2)} position={[0, -0.1, 0]} rotation={[Math.PI / 2, 0, 0]} scale={[0.045, 0.01, 0.045]} />
        <Label text={titles[1].toUpperCase()} size={0.12} at={[0, -0.34, 0]} color={INK} weight={700} />
      </group>
      {/* decide: four tokens, one fading out */}
      <group
        ref={(node) => {
          pictos.current[2] = node;
        }}
        position={[PICTO_X[2], 0, 0]}
      >
        {[0, 1, 2].map((token) => (
          <Box key={token} size={[0.09, 0.14, 0.02]} at={[-0.21 + token * 0.14, -0.02, 0]} material={line} />
        ))}
        <Box size={[0.09, 0.14, 0.02]} at={[0.21, -0.02, 0]} material={holoMaterial('#ffb14a', 0.45)} />
        <Label text={titles[2].toUpperCase()} size={0.12} at={[0, -0.34, 0]} color={INK} weight={700} />
      </group>
      <mesh ref={cursor} geometry={BOX} material={glow(ACCENT, 2)} position={[PICTO_X[0], -0.46, 0]} scale={[0.42, 0.012, 0.012]} />
    </group>
  );
}

/* ───────────────────────────── the hologram ───────────────────────────── */

/**
 * The lobby's tall hologram, in a group centred on `HOLOGRAM_CENTER` at floor level and facing +Z
 * (the visitor arrives from there). Everything animates off the shared hologram clock, which the
 * room shell stops when the room is inactive or motion is reduced.
 */
export function EntranceHologram({ active, quality, reducedMotion }: RoomProps) {
  const lite = quality === 'lite';
  const animate = active && !reducedMotion;
  const light = useRef<Group>(null);
  const brass = metal(ROOM_THEMES.entrance.trim);

  // The projector remembers the future imperfectly: a rare double blink and a sideways slip.
  useFrame(() => {
    const group = light.current;
    if (!group) return;
    if (!animate) {
      group.visible = true;
      group.position.x = 0;
      return;
    }
    const phase = HOLO_TIME.value % 11;
    const blink = (phase > 10.5 && phase < 10.56) || (phase > 10.68 && phase < 10.72);
    group.visible = !blink;
    group.position.x = phase > 10.56 && phase < 10.68 ? 0.03 : 0;
  });

  return (
    <group>
      {/* floor emitter */}
      <mesh geometry={CYLINDER} material={stone('#0b0c0f')} position={[0, 0.06, 0]} scale={[1.7, 0.12, 1.7]} />
      <mesh geometry={CYLINDER} material={brass} position={[0, 0.13, 0]} scale={[1.45, 0.02, 1.45]} />
      <mesh geometry={CYLINDER} material={glow(ACCENT, 0.6)} position={[0, 0.145, 0]} scale={[1.2, 0.012, 1.2]} />
      <HoloRing radius={1.32} at={[0, 0.2, 0]} color={ACCENT} />
      <HoloBeam radius={1.2} height={BEAM_HEIGHT} at={[0, 0.15, 0]} color={ACCENT} opacity={0.1} />
      {lite ? null : <HoloBeam radius={0.5} height={BEAM_HEIGHT - 0.4} at={[0, 0.15, 0]} color={ACCENT} opacity={0.07} />}
      <Dust count={lite ? 40 : 140} />

      <group ref={light}>
        {/* the museum's name in light */}
        <HoloSolid shape="ico" size={0.2} at={[0, 5.28, 0.2]} color={ACCENT} opacity={0.7} />
        <Label text={MUSEUM.name} size={0.62} at={[0, 4.6, 0.3]} color={INK} weight={800} />
        <Label text="2006  ·  2026  ·  2046" size={0.17} at={[0, 4.12, 0.3]} color={ACCENT} weight={600} />
        <HoloRing radius={1.2} at={[0, 3.95, 0]} color={ACCENT} opacity={0.45} />

        <Brief lite={lite} />
        <Tutorial animate={animate} />
        <Miniature animate={animate} />
      </group>
    </group>
  );
}
