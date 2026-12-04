'use client';

import { useFrame } from '@react-three/fiber';
import { useEffect, useLayoutEffect, useMemo, useRef, type ReactNode, type RefObject } from 'react';
import {
  CanvasTexture,
  CapsuleGeometry,
  CatmullRomCurve3,
  CircleGeometry,
  Color,
  DoubleSide,
  IcosahedronGeometry,
  InstancedMesh,
  LatheGeometry,
  MeshBasicMaterial,
  Object3D,
  OctahedronGeometry,
  PlaneGeometry,
  RingGeometry,
  SRGBColorSpace,
  TorusGeometry,
  TubeGeometry,
  Vector2,
  Vector3,
  type Group,
  type Material,
  type BufferGeometry,
} from 'three';
import type { ExhibitArtProps, RoomProps, TopicArt } from '../../contracts';
import { HOLO_TIME, HoloBeam, HoloRing, holoMaterial } from '../../kit/hologram';
import { BOX, CYLINDER, DISC, glow, metal, stone, type V3 } from '../../kit/materials';
import { TOPIC_ROOM_SIZE } from '../../layout';

/* ───────────────────────────── Shared geometry ───────────────────────────── */

const HEAD = new CapsuleGeometry(1, 0, 4, 12);
const LIMB = new CapsuleGeometry(1, 1, 4, 10);
const WHEEL = new TorusGeometry(1, 0.06, 10, 48);
const FLAME = new OctahedronGeometry(1, 1);
const TRACK_ARC = new RingGeometry(0.62, 0.86, 48, 1, Math.PI * 0.05, Math.PI * 0.9);
const PLANE_UNIT = new PlaneGeometry(1, 1);
const TRIANGLE = new CircleGeometry(1, 3);
const BLADE = new TubeGeometry(
  new CatmullRomCurve3([
    new Vector3(0, 0.62, 0),
    new Vector3(0, 0.42, 0),
    new Vector3(0.03, 0.22, 0),
    new Vector3(0.14, 0.06, 0),
    new Vector3(0.06, 0.015, 0),
    new Vector3(-0.16, 0.02, 0),
  ]),
  48,
  0.022,
  8,
  false,
);

const GHOST = '#9aa3ad';
const BRASS = '#cdb083';
const TRACK_RED = '#7c2a1e';

function phase(): number {
  return HOLO_TIME.value;
}

/** A canvas texture made once per mount and disposed with it. */
function useCanvasTexture(width: number, height: number, draw: (ctx: CanvasRenderingContext2D) => void): CanvasTexture | null {
  const texture = useMemo(() => {
    if (typeof document === 'undefined') return null;
    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext('2d');
    if (!ctx) return null;
    draw(ctx);
    const made = new CanvasTexture(canvas);
    made.colorSpace = SRGBColorSpace;
    made.anisotropy = 4;
    return made;
  }, [width, height, draw]);
  useEffect(() => () => texture?.dispose(), [texture]);
  return texture;
}

function useBasicMaterial(map: CanvasTexture | null, strength: number, transparent = false): MeshBasicMaterial {
  const material = useMemo(() => {
    const made = new MeshBasicMaterial({ map, color: new Color(1, 1, 1).multiplyScalar(strength), transparent, depthWrite: !transparent });
    made.toneMapped = false;
    return made;
  }, [map, strength, transparent]);
  useEffect(() => () => material.dispose(), [material]);
  return material;
}

function Part({ geometry, material, at, rot, scale }: { geometry: BufferGeometry; material: Material; at: V3; rot?: V3; scale?: V3 | number }) {
  const s: V3 = typeof scale === 'number' ? [scale, scale, scale] : (scale ?? [1, 1, 1]);
  return <mesh geometry={geometry} material={material} position={at} rotation={rot} scale={s} />;
}

/** Eases a 0..1 value toward `target` while the piece is watched; idle otherwise. */
function useEase(target: boolean, reducedMotion: boolean) {
  const value = useRef(target ? 1 : 0);
  useFrame((_, delta) => {
    const goal = target ? 1 : 0;
    if (reducedMotion) {
      value.current = goal;
      return;
    }
    if (value.current === goal) return;
    const next = value.current + Math.sign(goal - value.current) * Math.min(delta, 0.1) * 1.4;
    value.current = goal > value.current ? Math.min(next, goal) : Math.max(next, goal);
  });
  return value;
}

/* ───────────────────────────── Erased residue ───────────────────────────── */

/** What a museum keeps when the achievement never happened: mounts, a dead label, a flickering ghost. */
function Erased({ children, reducedMotion }: { children: ReactNode; reducedMotion: boolean }) {
  const ghost = useRef<Group>(null);
  const brass = metal(BRASS);
  useFrame(() => {
    const g = ghost.current;
    if (!g) return;
    if (reducedMotion) {
      g.visible = true;
      return;
    }
    const t = phase();
    const n = Math.sin(t * 7.3) + Math.sin(t * 13.1 + 1.7) + Math.sin(t * 2.1);
    g.visible = n > -0.9;
    g.position.x = n > 1.6 ? 0.015 : 0;
  });
  return (
    <group>
      <Part geometry={CYLINDER} material={stone('#1a1712')} at={[0, 0.015, 0]} scale={[0.62, 0.03, 0.62]} />
      {[-0.42, 0.42].map((x) => (
        <group key={x}>
          <Part geometry={BOX} material={brass} at={[x, 0.2, 0]} scale={[0.03, 0.4, 0.03]} />
          <Part geometry={BOX} material={brass} at={[x * 0.85, 0.4, 0]} scale={[0.14, 0.02, 0.05]} />
        </group>
      ))}
      <Part geometry={BOX} material={stone('#0c0b09')} at={[0, 0.05, 0.62]} rot={[-0.5, 0, 0]} scale={[0.36, 0.1, 0.02]} />
      <Part geometry={BOX} material={glow('#3a1410', 0.6)} at={[0.15, 0.08, 0.635]} rot={[-0.5, 0, 0]} scale={[0.03, 0.012, 0.004]} />
      <HoloRing radius={0.58} at={[0, 0.04, 0]} color="#a8574d" opacity={0.35} />
      <group ref={ghost}>{children}</group>
    </group>
  );
}

/* ───────────────────────────── 0 · 9.58 seconds ───────────────────────────── */

function Sprinter({ material, at, stretch = 1 }: { material: Material; at: V3; stretch?: number }) {
  return (
    <group position={at} scale={[stretch, 1, 1]}>
      <Part geometry={HEAD} material={material} at={[0.16, 0.84, 0]} scale={0.07} />
      <Part geometry={LIMB} material={material} at={[0.06, 0.56, 0]} rot={[0, 0, -0.45]} scale={[0.06, 0.1, 0.05]} />
      <Part geometry={LIMB} material={material} at={[0.21, 0.55, 0]} rot={[0, 0, 1.1]} scale={[0.028, 0.085, 0.028]} />
      <Part geometry={LIMB} material={material} at={[-0.08, 0.58, 0]} rot={[0, 0, -1.2]} scale={[0.028, 0.085, 0.028]} />
      <Part geometry={LIMB} material={material} at={[0.12, 0.22, 0]} rot={[0, 0, 0.75]} scale={[0.035, 0.14, 0.035]} />
      <Part geometry={LIMB} material={material} at={[-0.1, 0.24, 0]} rot={[0, 0, -0.6]} scale={[0.035, 0.14, 0.035]} />
    </group>
  );
}

function StartingBlock() {
  const steel = metal('#c8c6c0');
  const dark = stone('#16130e');
  return (
    <group>
      <Part geometry={BOX} material={stone(TRACK_RED)} at={[0, 0.03, 0]} scale={[1.5, 0.06, 1.1]} />
      {[-0.52, 0.52].map((z) => (
        <Part key={z} geometry={BOX} material={stone('#e6e0d0')} at={[0, 0.062, z]} scale={[1.5, 0.004, 0.03]} />
      ))}
      <Part geometry={BOX} material={steel} at={[-0.1, 0.09, 0]} scale={[0.8, 0.05, 0.08]} />
      {[
        [-0.38, -0.12],
        [0.05, 0.12],
      ].map(([x, z]) => (
        <group key={x} position={[x, 0.16, z]} rotation={[0, 0, 0.85]}>
          <Part geometry={BOX} material={dark} at={[0, 0, 0]} scale={[0.2, 0.035, 0.16]} />
          <Part geometry={BOX} material={steel} at={[0, -0.03, 0]} scale={[0.04, 0.12, 0.12]} />
        </group>
      ))}
    </group>
  );
}

function drawClock(ctx: CanvasRenderingContext2D) {
  ctx.fillStyle = '#070604';
  ctx.fillRect(0, 0, 512, 200);
  ctx.fillStyle = '#ffd447';
  ctx.font = 'bold 150px "Bricolage Grotesque Variable", "Courier New", monospace';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('9.58', 256, 108);
}

function Clock({ strength }: { strength: number }) {
  const map = useCanvasTexture(512, 200, drawClock);
  const face = useBasicMaterial(map, strength);
  return (
    <group position={[0, 1.5, -0.4]}>
      <Part geometry={BOX} material={metal('#2a2620')} at={[0, 0, -0.05]} scale={[0.96, 0.4, 0.08]} />
      <mesh geometry={PLANE_UNIT} material={face} position={[0, 0, -0.005]} scale={[0.88, 0.34, 1]} />
      <Part geometry={CYLINDER} material={metal('#2a2620')} at={[-0.36, -0.75, -0.05]} scale={[0.015, 1.1, 0.015]} />
      <Part geometry={CYLINDER} material={metal('#2a2620')} at={[0.36, -0.75, -0.05]} scale={[0.015, 1.1, 0.015]} />
    </group>
  );
}

function Sprint({ accent, erased, active, quality, reducedMotion }: ExhibitArtProps) {
  const trail = useRef<Group>(null);
  const ease = useEase(active, reducedMotion);
  useFrame(() => {
    const g = trail.current;
    if (!g) return;
    const t = reducedMotion ? 0 : phase();
    const e = ease.current;
    g.position.y = Math.sin(t * 0.9) * 0.03;
    g.position.x = -0.1 + e * 0.12 + Math.sin(t * 0.5) * 0.02;
    g.scale.x = 1 + e * 0.35;
  });

  if (erased) {
    return (
      <Erased reducedMotion={reducedMotion}>
        <Sprinter material={holoMaterial(GHOST, 0.14)} at={[-0.1, 0.45, 0]} />
        <Part geometry={BOX} material={holoMaterial(GHOST, 0.1)} at={[0, 1.5, -0.43]} scale={[0.96, 0.4, 0.08]} />
      </Erased>
    );
  }

  const lite = quality === 'lite';
  return (
    <group>
      <StartingBlock />
      <Clock strength={active ? 1.8 : 1.3} />
      <group ref={trail}>
        <Sprinter material={holoMaterial(accent, 0.7)} at={[0, 0.3, 0.12]} stretch={1.15} />
        {!lite && <Sprinter material={holoMaterial(accent, 0.28)} at={[-0.22, 0.3, 0.12]} stretch={1.5} />}
        {!lite && <Sprinter material={holoMaterial(accent, 0.12)} at={[-0.46, 0.3, 0.12]} stretch={1.9} />}
      </group>
      <HoloRing radius={0.66} at={[0, 0.08, 0]} color={accent} opacity={0.5} />
    </group>
  );
}

/* ───────────────────────────── 1 · Paralympics ───────────────────────────── */

function Wheelchair({ wheels }: { wheels: RefObject<Group | null> }) {
  const frame = metal('#9ea4ab');
  const rubber = stone('#141414');
  return (
    <group position={[-0.32, 0.06, 0]}>
      <group ref={wheels}>
        {[-0.2, 0.2].map((z) => (
          <group key={z} position={[0, 0.34, z]} rotation={[z > 0 ? -0.2 : 0.2, 0, 0]}>
            <Part geometry={WHEEL} material={rubber} at={[0, 0, 0]} scale={0.32} />
            <Part geometry={WHEEL} material={frame} at={[0, 0, z > 0 ? -0.01 : 0.01]} scale={[0.27, 0.27, 0.5]} />
            <Part geometry={CYLINDER} material={frame} at={[0, 0, 0]} rot={[Math.PI / 2, 0, 0]} scale={[0.03, 0.03, 0.03]} />
          </group>
        ))}
      </group>
      <Part geometry={BOX} material={frame} at={[0, 0.34, 0]} scale={[0.04, 0.04, 0.44]} />
      <Part geometry={BOX} material={stone('#222')} at={[0.02, 0.42, 0]} scale={[0.26, 0.06, 0.26]} />
      <Part geometry={BOX} material={frame} at={[0.36, 0.2, 0]} rot={[0, 0, -0.35]} scale={[0.62, 0.03, 0.04]} />
      <Part geometry={WHEEL} material={rubber} at={[0.66, 0.07, 0]} scale={0.07} />
      <Part geometry={WHEEL} material={rubber} at={[-0.22, 0.06, 0]} scale={0.05} />
    </group>
  );
}

function Blade() {
  const carbon = metal('#2c2f33');
  return (
    <group position={[0.5, 0.06, 0.05]}>
      <mesh geometry={BLADE} material={carbon} scale={[1, 1, 2.4]} />
      <Part geometry={CYLINDER} material={metal('#b9bcc0')} at={[0, 0.72, 0]} scale={[0.06, 0.2, 0.06]} />
      <Part geometry={BOX} material={stone('#141414')} at={[-0.05, 0.02, 0]} scale={[0.22, 0.012, 0.06]} />
    </group>
  );
}

function Paralympics({ accent, erased, active, quality, reducedMotion }: ExhibitArtProps) {
  const wheels = useRef<Group>(null);
  const roof = useRef<Group>(null);
  const ease = useEase(active, reducedMotion);
  useFrame(() => {
    if (reducedMotion) return;
    const t = phase();
    const e = ease.current;
    const ws = wheels.current?.children;
    if (ws) for (let i = 0; i < ws.length; i += 1) ws[i].rotation.z = -t * (0.4 + e * 2.6);
    if (roof.current) {
      roof.current.rotation.y = t * 0.15;
      roof.current.position.y = 1.9 + e * 0.1;
    }
  });

  if (erased) {
    return (
      <Erased reducedMotion={reducedMotion}>
        <Part geometry={WHEEL} material={holoMaterial(GHOST, 0.16)} at={[-0.32, 0.4, 0]} scale={0.32} />
        <mesh geometry={BLADE} material={holoMaterial(GHOST, 0.16)} position={[0.5, 0.06, 0.05]} scale={[1, 1, 2.4]} />
      </Erased>
    );
  }

  return (
    <group>
      <Part geometry={CYLINDER} material={stone('#1a1712')} at={[0, 0.02, 0]} scale={[0.86, 0.04, 0.86]} />
      <mesh geometry={TRACK_ARC} material={stone(TRACK_RED)} position={[0, 0.045, 0]} rotation={[-Math.PI / 2, 0, 0]} />
      <Wheelchair wheels={wheels} />
      <Blade />
      <group ref={roof} position={[0, 1.9, 0]}>
        <HoloRing radius={0.8} at={[0, 0, 0]} color={accent} opacity={0.8} />
        {quality === 'full' && <HoloRing radius={0.6} at={[0, 0.12, 0]} color={accent} opacity={0.45} />}
        {[0, 1, 2, 3, 4, 5].map((i) => (
          <Part
            key={i}
            geometry={BOX}
            material={glow(accent, 2.2)}
            at={[Math.cos((i / 6) * Math.PI * 2) * 0.8, 0, Math.sin((i / 6) * Math.PI * 2) * 0.8]}
            scale={0.04}
          />
        ))}
      </group>
      {quality === 'full' && <HoloBeam radius={0.8} height={1.85} at={[0, 0.05, 0]} color={accent} opacity={active ? 0.08 : 0.04} />}
    </group>
  );
}

/* ───────────────────────────── 2 · Messi, World Cup 2022 ───────────────────────────── */

const BALL_R = 0.15;
const TURF_TOP = 0.06;
const BALL_CORE = new IcosahedronGeometry(1, 3);
const PENTAGON = new CircleGeometry(1, 5);
const SKY_BLUE = '#75aadb';
const GOLD = '#d4a640';

/** The 12 dark panels of a classic ball sit on the icosahedron's vertices. */
const PANELS: readonly { at: V3; rot: V3 }[] = (() => {
  const phi = (1 + Math.sqrt(5)) / 2;
  const raw: V3[] = [];
  for (const a of [-1, 1]) {
    for (const b of [-phi, phi]) {
      raw.push([0, a, b], [a, b, 0], [b, 0, a]);
    }
  }
  const o = new Object3D();
  const origin = new Vector3();
  return raw.map((v) => {
    const dir = new Vector3(v[0], v[1], v[2]).normalize();
    o.position.copy(dir).multiplyScalar(1.004);
    o.lookAt(origin);
    o.rotateY(Math.PI);
    return { at: [o.position.x, o.position.y, o.position.z] as V3, rot: [o.rotation.x, o.rotation.y, o.rotation.z] as V3 };
  });
})();

/** A generic cup profile (not the real trophy): foot, stem, wide bowl, flared lip. */
const CUP = new LatheGeometry(
  [
    [0.0, 0.0],
    [0.17, 0.0],
    [0.17, 0.05],
    [0.1, 0.09],
    [0.05, 0.16],
    [0.04, 0.38],
    [0.07, 0.46],
    [0.15, 0.56],
    [0.2, 0.7],
    [0.21, 0.82],
    [0.24, 0.86],
    [0.23, 0.88],
    [0.0, 0.88],
  ].map(([x, y]) => new Vector2(x, y)),
  40,
);
const HANDLE = new TorusGeometry(1, 0.12, 8, 24, Math.PI);

function drawTen(ctx: CanvasRenderingContext2D) {
  ctx.clearRect(0, 0, 256, 256);
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 200px "Bricolage Grotesque Variable", Arial, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('10', 128, 140);
}

function drawTenOutline(ctx: CanvasRenderingContext2D) {
  ctx.clearRect(0, 0, 256, 256);
  ctx.strokeStyle = '#ffffff';
  ctx.lineWidth = 4;
  ctx.font = 'bold 200px "Bricolage Grotesque Variable", Arial, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.strokeText('10', 128, 140);
}

function drawScore(ctx: CanvasRenderingContext2D) {
  ctx.clearRect(0, 0, 512, 160);
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 120px "Bricolage Grotesque Variable", Arial, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('3 – 3', 256, 88);
}

function Ball() {
  const leather = stone('#f2efe6');
  const panel = stone('#15171b');
  return (
    <group scale={BALL_R}>
      <mesh geometry={BALL_CORE} material={leather} />
      {PANELS.map((p) => (
        <Part key={p.at.join(':')} geometry={PENTAGON} material={panel} at={p.at} rot={p.rot} scale={0.36} />
      ))}
    </group>
  );
}

function Cup() {
  const gold = metal(GOLD);
  return (
    <group position={[0, TURF_TOP, -0.36]} scale={1.25}>
      <Part geometry={CYLINDER} material={stone('#14110c')} at={[0, 0.03, 0]} scale={[0.2, 0.06, 0.2]} />
      <group position={[0, 0.06, 0]}>
        <mesh geometry={CUP} material={gold} />
        {[-1, 1].map((side) => (
          <Part key={side} geometry={HANDLE} material={gold} at={[side * 0.2, 0.62, 0]} rot={[0, 0, side > 0 ? -Math.PI / 2 : Math.PI / 2]} scale={0.1} />
        ))}
      </group>
    </group>
  );
}

function Football({ accent, erased, active, quality, reducedMotion }: ExhibitArtProps) {
  const ball = useRef<Group>(null);
  const holo = useRef<Group>(null);
  const ease = useEase(active, reducedMotion);
  const tenMap = useCanvasTexture(256, 256, erased ? drawTenOutline : drawTen);
  const scoreMap = useCanvasTexture(512, 160, drawScore);
  const ten = useBasicMaterial(tenMap, erased ? 0.5 : 1.6, true);
  const score = useBasicMaterial(scoreMap, 1.3, true);
  useFrame(() => {
    if (reducedMotion) return;
    const t = phase();
    const e = ease.current;
    if (ball.current) ball.current.rotation.y = t * 0.25;
    if (holo.current) holo.current.position.y = Math.sin(t * 0.7) * 0.03 + e * 0.05;
  });

  if (erased) {
    return (
      <Erased reducedMotion={reducedMotion}>
        <Part geometry={CYLINDER} material={stone('#2a2218')} at={[0, 0.035, 0]} scale={[0.5, 0.01, 0.5]} />
        <mesh geometry={PLANE_UNIT} material={ten} position={[0, 1.45, 0]} scale={[0.62, 0.62, 1]} />
      </Erased>
    );
  }

  const full = quality === 'full';
  return (
    <group>
      <Part geometry={CYLINDER} material={stone('#1a1712')} at={[0, 0.02, 0]} scale={[0.66, 0.04, 0.66]} />
      <Part geometry={CYLINDER} material={stone('#2f6b2c')} at={[0, 0.05, 0]} scale={[0.6, 0.02, 0.6]} />
      <Part geometry={BOX} material={glow('#f4f1e8', 1.2)} at={[0, 0.0615, 0]} scale={[1.1, 0.002, 0.012]} />
      <Cup />
      <group ref={ball} position={[0.12, TURF_TOP + BALL_R, 0.24]}>
        <Ball />
      </group>
      <group ref={holo}>
        <mesh geometry={PLANE_UNIT} material={ten} position={[0, 1.55, -0.1]} scale={[0.5, 0.5, 1]} />
        <mesh geometry={PLANE_UNIT} material={score} position={[0, 1.22, 0]} scale={[0.66, 0.2, 1]} />
      </group>
      <HoloRing radius={0.7} at={[0, 0.03, 0]} color={SKY_BLUE} opacity={0.75} />
      <HoloRing radius={0.74} at={[0, 0.09, 0]} color="#ffffff" opacity={0.55} />
      <HoloRing radius={0.78} at={[0, 0.15, 0]} color={SKY_BLUE} opacity={0.6} />
      {full && <HoloRing radius={0.82} at={[0, 0.21, 0]} color="#ffffff" opacity={0.35} />}
      {full && <HoloBeam radius={0.5} height={2.1} at={[0, 0.06, 0]} color={accent} opacity={active ? 0.08 : 0.05} />}
    </group>
  );
}

/* ───────────────────────────── 3 · Parity in Paris ───────────────────────────── */

function Shoe({ material, at, flip }: { material: Material; at: V3; flip?: boolean }) {
  return (
    <group position={at} rotation={[0, flip ? 0.12 : -0.12, 0]}>
      <Part geometry={BOX} material={material} at={[0, 0.015, 0]} scale={[0.1, 0.03, 0.27]} />
      <Part geometry={LIMB} material={material} at={[0, 0.065, 0.02]} rot={[Math.PI / 2, 0, 0]} scale={[0.045, 0.08, 0.04]} />
      <Part geometry={LIMB} material={material} at={[0, 0.11, -0.08]} scale={[0.04, 0.03, 0.04]} />
    </group>
  );
}

function Parity({ accent, erased, active, quality, reducedMotion }: ExhibitArtProps) {
  const flame = useRef<Group>(null);
  const ease = useEase(active, reducedMotion);
  useFrame(() => {
    const f = flame.current;
    if (!f) return;
    const t = reducedMotion ? 0 : phase();
    const e = ease.current;
    const s = 1 + Math.sin(t * 3.1) * 0.06 + Math.sin(t * 5.3) * 0.04 + e * 0.3;
    f.scale.set(1, s, 1);
    f.rotation.y = t * 0.6;
  });

  if (erased) {
    return (
      <Erased reducedMotion={reducedMotion}>
        <Part geometry={BOX} material={holoMaterial(GHOST, 0.1)} at={[0, 0.25, 0]} scale={[1.4, 0.5, 0.6]} />
        <Part geometry={CYLINDER} material={holoMaterial(GHOST, 0.14)} at={[0, 0.85, 0]} scale={[0.04, 0.6, 0.04]} />
      </Erased>
    );
  }

  const podium = stone('#2a251c');
  const white = metal('#e4e0d6');
  const lite = quality === 'lite';
  return (
    <group>
      <Part geometry={BOX} material={podium} at={[-0.46, 0.15, 0]} scale={[0.44, 0.3, 0.5]} />
      <Part geometry={BOX} material={podium} at={[0.46, 0.15, 0]} scale={[0.44, 0.3, 0.5]} />
      <Part geometry={BOX} material={podium} at={[0, 0.22, 0]} scale={[0.46, 0.44, 0.5]} />
      <Part geometry={BOX} material={glow(accent, 1.6)} at={[0, 0.3, 0.252]} scale={[0.46, 0.012, 0.004]} />
      <Shoe material={white} at={[-0.52, 0.3, 0]} />
      <Shoe material={white} at={[-0.38, 0.3, 0]} flip />
      <Shoe material={holoMaterial(accent, 0.75)} at={[0.38, 0.3, 0]} />
      <Shoe material={holoMaterial(accent, 0.75)} at={[0.52, 0.3, 0]} flip />
      <group position={[0, 0.44, 0]}>
        <Part geometry={CYLINDER} material={metal(BRASS)} at={[0, 0.3, 0]} scale={[0.035, 0.6, 0.035]} />
        <Part geometry={CYLINDER} material={metal(BRASS)} at={[0, 0.64, 0]} scale={[0.08, 0.08, 0.08]} />
        <group ref={flame} position={[0, 0.7, 0]}>
          <Part geometry={FLAME} material={glow('#ffb14a', 3)} at={[0, 0.12, 0]} scale={[0.06, 0.14, 0.06]} />
          {!lite && <Part geometry={FLAME} material={holoMaterial(accent, 0.6)} at={[0, 0.16, 0]} scale={[0.1, 0.24, 0.1]} />}
        </group>
      </group>
      {!lite && <HoloRing radius={0.4} at={[0, 1.3, 0]} color={accent} opacity={0.45} tilt={0.2} />}
    </group>
  );
}

/* ───────────────────────────── Decor ───────────────────────────── */

const DUMMY = new Object3D();
/** A football centre circle painted under the lanes, near the gate end of the track. */
const CENTRE_RING = new RingGeometry(1.36, 1.42, 64);
const CENTRE_Z = -19;
const { width: W, depth: D, height: H } = TOPIC_ROOM_SIZE;
const LANE_XS = [-2.4, -1.8, -1.2, -0.6, 0, 0.6, 1.2, 1.8, 2.4];
const LANE_Z0 = -3.5;
const LANE_Z1 = -22.6;
const FINISH_Z = -22.2;
const CHECK = 0.15;
const CHECK_COLS = Math.round(4.8 / CHECK);
const BUNTING_STEP = 0.7;
const BUNTING_PER_SIDE = Math.floor((D - 1) / BUNTING_STEP);
const FLOOD_CORNERS: readonly [number, number][] = [
  [-(W / 2) + 0.4, -0.6],
  [W / 2 - 0.4, -0.6],
  [-(W / 2) + 0.4, -D + 0.6],
  [W / 2 - 0.4, -D + 0.6],
];

function Instanced({
  geometry,
  material,
  count,
  place,
  colors,
}: {
  geometry: BufferGeometry;
  material: Material;
  count: number;
  place: (i: number, o: Object3D) => void;
  colors?: (i: number) => string;
}) {
  const ref = useRef<InstancedMesh>(null);
  useLayoutEffect(() => {
    const mesh = ref.current;
    if (!mesh) return;
    const c = new Color();
    for (let i = 0; i < count; i += 1) {
      DUMMY.position.set(0, 0, 0);
      DUMMY.rotation.set(0, 0, 0);
      DUMMY.scale.set(1, 1, 1);
      place(i, DUMMY);
      DUMMY.updateMatrix();
      mesh.setMatrixAt(i, DUMMY.matrix);
      if (colors) mesh.setColorAt(i, c.set(colors(i)));
    }
    mesh.instanceMatrix.needsUpdate = true;
    if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
    mesh.computeBoundingSphere();
  }, [count, place, colors]);
  return <instancedMesh ref={ref} args={[geometry, material, count]} frustumCulled={false} />;
}

const placeLane = (i: number, o: Object3D) => {
  o.position.set(LANE_XS[i], 0.004, (LANE_Z0 + LANE_Z1) / 2);
  o.scale.set(0.035, 0.004, LANE_Z0 - LANE_Z1);
};
const placeCheck = (i: number, o: Object3D) => {
  const col = Math.floor(i / 2);
  const row = i % 2;
  const odd = (col + row) % 2;
  o.position.set(-2.4 + CHECK / 2 + col * CHECK, 0.005 + odd * 0.0005, FINISH_Z + (row - 0.5) * CHECK);
  o.scale.set(CHECK, 0.003, CHECK);
};
const checkColor = (i: number) => ((Math.floor(i / 2) + (i % 2)) % 2 ? '#141210' : '#f4efe2');
const placeBunting = (i: number, o: Object3D) => {
  const side = i < BUNTING_PER_SIDE ? -1 : 1;
  const k = i % BUNTING_PER_SIDE;
  o.position.set(side * (W / 2 - 0.06), H - 0.75 - Math.sin(((k % 6) / 6) * Math.PI) * 0.12, -0.8 - k * BUNTING_STEP);
  o.rotation.set(0, side * (Math.PI / 2), -Math.PI / 2);
  o.scale.set(0.2, 0.17, 1);
};
const buntingColor = (i: number) => (['#ffd447', '#f4efe2', '#c8372d', '#2c6fd6'] as const)[i % 4];
const placePole = (i: number, o: Object3D) => {
  const [x, z] = FLOOD_CORNERS[i];
  o.position.set(x, (H - 0.6) / 2, z);
  o.scale.set(0.07, H - 0.6, 0.07);
};
const placeLamp = (i: number, o: Object3D) => {
  const corner = Math.floor(i / 6);
  const k = i % 6;
  const [x, z] = FLOOD_CORNERS[corner];
  const inward = x < 0 ? 1 : -1;
  o.position.set(x + inward * 0.12, H - 1.05 + Math.floor(k / 3) * 0.3, z + ((k % 3) - 1) * 0.3 * (z < -D / 2 ? 1 : -1));
  o.rotation.set(0, inward * (Math.PI / 2), 0);
  o.scale.set(0.24, 0.24, 1);
};
const placeLampFrame = (i: number, o: Object3D) => {
  const [x, z] = FLOOD_CORNERS[i];
  o.position.set(x + (x < 0 ? 0.04 : -0.04), H - 0.9, z);
  o.scale.set(0.12, 0.72, 1.02);
};

function drawNumbers(ctx: CanvasRenderingContext2D) {
  ctx.clearRect(0, 0, 1024, 96);
  ctx.fillStyle = '#f4efe2';
  ctx.font = 'bold 72px "Bricolage Grotesque Variable", system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  for (let i = 0; i < 8; i += 1) ctx.fillText(String(i + 1), (1024 / 8) * (i + 0.5), 52);
}

function drawBoard(ctx: CanvasRenderingContext2D) {
  ctx.fillStyle = '#070604';
  ctx.fillRect(0, 0, 1024, 320);
  ctx.fillStyle = '#ffd447';
  for (let x = 8; x < 1024; x += 14) for (let y = 8; y < 320; y += 14) if ((x * 7 + y * 3) % 97 < 2) ctx.fillRect(x, y, 3, 3);
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = 'bold 54px "Bricolage Grotesque Variable", system-ui, sans-serif';
  ctx.fillText('SPORTS · THE ESSENCE OF LIFE', 512, 70);
  ctx.fillStyle = '#f4efe2';
  ctx.font = 'bold 150px "Bricolage Grotesque Variable", system-ui, sans-serif';
  ctx.fillText('2006 – 2026', 512, 210);
}

function SportsDecor({ active, reducedMotion, quality }: RoomProps) {
  const theme = '#ffd447';
  const lineMat = glow('#f4efe2', 0.55);
  const lampMat = glow('#fff3c4', 3.2);
  const frameMat = metal('#2b2822');
  const flagMat = useMemo(() => {
    const m = new MeshBasicMaterial({ side: DoubleSide });
    m.toneMapped = false;
    return m;
  }, []);
  const checkMat = useMemo(() => {
    const m = new MeshBasicMaterial();
    m.toneMapped = false;
    return m;
  }, []);
  useEffect(
    () => () => {
      flagMat.dispose();
      checkMat.dispose();
    },
    [flagMat, checkMat],
  );

  const numbers = useCanvasTexture(1024, 96, drawNumbers);
  const numbersMat = useBasicMaterial(numbers, 0.8, true);

  const board = useCanvasTexture(1024, 320, drawBoard);
  const boardMat = useBasicMaterial(board, 1.25);

  const scoreGlow = useRef<MeshBasicMaterial>(null);
  useFrame(() => {
    const m = scoreGlow.current;
    if (!m || !active || reducedMotion) return;
    const s = 1.6 + Math.sin(HOLO_TIME.value * 1.4) * 0.5;
    m.color.setRGB(1 * s, 0.83 * s, 0.28 * s);
  });

  const laneLen = LANE_Z0 - LANE_Z1;
  return (
    <group>
      <Instanced geometry={BOX} material={lineMat} count={LANE_XS.length} place={placeLane} />
      <Instanced geometry={BOX} material={checkMat} count={CHECK_COLS * 2} place={placeCheck} colors={checkColor} />
      <mesh geometry={PLANE_UNIT} material={numbersMat} position={[0, 0.008, FINISH_Z + 0.55]} rotation={[-Math.PI / 2, 0, 0]} scale={[4.8, 0.45, 1]} />
      <mesh geometry={PLANE_UNIT} material={numbersMat} position={[0, 0.008, LANE_Z0 - 0.4]} rotation={[-Math.PI / 2, 0, Math.PI]} scale={[4.8, 0.45, 1]} />
      <mesh geometry={CENTRE_RING} material={lineMat} position={[0, 0.0035, CENTRE_Z]} rotation={[-Math.PI / 2, 0, 0]} />
      <mesh geometry={BOX} material={lineMat} position={[0, 0.0035, CENTRE_Z]} scale={[W - 0.4, 0.002, 0.06]} />
      <mesh geometry={DISC} material={lineMat} position={[0, 0.0036, CENTRE_Z]} rotation={[-Math.PI / 2, 0, 0]} scale={0.1} />
      {laneLen > 0 && quality === 'full' && <mesh geometry={BOX} material={stone('#4a1b13')} position={[0, 0.003, (LANE_Z0 + LANE_Z1) / 2]} scale={[4.9, 0.002, laneLen]} />}

      <group position={[0, H - 1.25, -D + 0.25]}>
        <mesh geometry={BOX} material={frameMat} position={[0, 0, -0.08]} scale={[4.4, 1.5, 0.2]} />
        <mesh geometry={PLANE_UNIT} material={boardMat} position={[0, 0, 0.025]} scale={[4.2, 1.31, 1]} />
        <mesh geometry={BOX} position={[0, -0.8, 0.02]} scale={[4.4, 0.04, 0.04]}>
          <meshBasicMaterial ref={scoreGlow} color={new Color(theme).multiplyScalar(1.6)} toneMapped={false} />
        </mesh>
      </group>

      <Instanced geometry={CYLINDER} material={frameMat} count={4} place={placePole} />
      <Instanced geometry={BOX} material={frameMat} count={4} place={placeLampFrame} />
      <Instanced geometry={PLANE_UNIT} material={lampMat} count={24} place={placeLamp} />
      <Instanced geometry={TRIANGLE} material={flagMat} count={BUNTING_PER_SIDE * 2} place={placeBunting} colors={buntingColor} />
      {[-1, 1].map((side) => (
        <mesh key={side} geometry={BOX} material={metal('#8a7a52')} position={[side * (W / 2 - 0.06), H - 0.62, -D / 2]} scale={[0.01, 0.01, D - 1]} />
      ))}
    </group>
  );
}

/** The four pieces of the sports room, by slot, and its stadium-tunnel dressing. */
export const sportsArt: TopicArt = {
  pieces: [Sprint, Paralympics, Football, Parity],
  Decor: SportsDecor,
};
