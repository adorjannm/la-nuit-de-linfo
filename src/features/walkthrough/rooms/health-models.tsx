import { RoundedBox } from '@react-three/drei';
import { useThree } from '@react-three/fiber';
import { useEffect, useLayoutEffect, useMemo, useRef, type ReactNode, type RefObject } from 'react';
import {
  CanvasTexture,
  CapsuleGeometry,
  CatmullRomCurve3,
  Color,
  CylinderGeometry,
  DoubleSide,
  Matrix4,
  Object3D,
  Quaternion,
  SphereGeometry,
  SRGBColorSpace,
  Vector3,
  type Group,
  type InstancedMesh,
} from 'three';
import { glow, standard, useRoom } from '../kit';
import type { Vec3 } from './types';
import { SIMULATED_SLEEP, SIMULATED_STEPS, simulatedHeartRate } from '@/features/exhibits/installations/health-data';

/*
 * The Health room's sculptural models: original procedural geometry only, so no downloaded
 * assets or licences are involved. Palette: white and pale limestone, translucent glass, brushed
 * metal, bronze details and turquoise scientific light.
 */

export const TURQUOISE = '#4fd6c8';

export const healthMaterials = {
  white: standard('#eeebe4', 0.5),
  porcelain: standard('#f6f4ef', 0.32),
  glass: standard('#d8f1ee', 0.06, 0.1, { transparent: true, opacity: 0.22, depthWrite: false, side: DoubleSide }),
  glassTint: standard('#9fe3da', 0.08, 0.1, { transparent: true, opacity: 0.32, depthWrite: false }),
  steel: standard('#c3c8cb', 0.32, 0.92),
  bronze: standard('#9a6c40', 0.38, 0.88),
  amber: standard('#c27a2c', 0.18, 0.05, { transparent: true, opacity: 0.72 }),
  rubber: standard('#2b3133', 0.7),
  screen: standard('#0d1a1c', 0.3),
  turquoise: standard(TURQUOISE, 0.35, 0.1, { emissive: new Color('#1f9e92'), emissiveIntensity: 0.9 }),
  coral: standard('#e07a6a', 0.45, 0, { emissive: new Color('#7a2a20'), emissiveIntensity: 0.35 }),
  sensitive: standard('#a8e6dc', 0.45),
  organoid: standard('#f1c9c0', 0.55, 0, { transparent: true, opacity: 0.92 }),
  light: glow(TURQUOISE),
};

const sphere = new SphereGeometry(1, 24, 16);
const lowSphere = new SphereGeometry(1, 12, 8);
const cylinder = new CylinderGeometry(1, 1, 1, 24);
const bacterium = new CapsuleGeometry(0.055, 0.2, 6, 12);

// ── Text drawn on canvases ───────────────────────────────────────────────────────────────────

/** The museum serif loaded by the page (next/font), with a system fallback. */
function serifFamily() {
  const value = getComputedStyle(document.documentElement).getPropertyValue('--font-museum-serif').trim();
  return value ? `${value}, Georgia, serif` : 'Georgia, serif';
}

type Draw = (context: CanvasRenderingContext2D, width: number, height: number, serif: string) => void;

/** Repaints a canvas texture with `draw` and flags it for upload. Returns false without a 2D context. */
function paintTexture(texture: CanvasTexture, draw: Draw) {
  const canvas = texture.image as HTMLCanvasElement;
  const context = canvas.getContext('2d');
  if (!context) return false;
  context.clearRect(0, 0, canvas.width, canvas.height);
  draw(context, canvas.width, canvas.height, serifFamily());
  texture.needsUpdate = true;
  return true;
}

/** A canvas texture painted by `draw`, repainted once the web fonts have loaded. */
function useDrawnTexture(width: number, height: number, draw: Draw) {
  const invalidate = useThree((state) => state.invalidate);
  const texture = useMemo(() => {
    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    const result = new CanvasTexture(canvas);
    result.colorSpace = SRGBColorSpace;
    result.anisotropy = 4;
    return result;
  }, [width, height]);

  useEffect(() => {
    let live = true;
    const paint = () => {
      if (live && paintTexture(texture, draw)) invalidate();
    };
    paint();
    void document.fonts?.ready.then(paint);
    return () => {
      live = false;
    };
  }, [texture, draw, invalidate]);

  useEffect(() => () => texture.dispose(), [texture]);
  return texture;
}

function wrap(context: CanvasRenderingContext2D, text: string, maxWidth: number): string[] {
  const lines: string[] = [];
  let line = '';
  for (const word of text.split(' ')) {
    const attempt = line ? `${line} ${word}` : word;
    if (context.measureText(attempt).width > maxWidth && line) {
      lines.push(line);
      line = word;
    } else {
      line = attempt;
    }
  }
  if (line) lines.push(line);
  return lines;
}

/**
 * A flat label: a kicker in small capitals and a title in the museum serif, on a transparent
 * ground, `width` metres wide. Decorative in 3D: the same words reach every visitor as text.
 */
export function Label({
  kicker,
  title,
  width = 1.2,
  position,
  rotation,
  color = '#f4efe2',
  align = 'center',
  backed = false,
}: {
  kicker?: string;
  title: string;
  width?: number;
  position: Vec3;
  rotation?: Vec3;
  color?: string;
  align?: 'center' | 'left';
  /** Draw on a dark translucent plate, for labels over glass or bright stone. */
  backed?: boolean;
}) {
  const ratio = 0.3;
  const draw = useMemo<Draw>(
    () => (context, w, h, serif) => {
      if (backed) {
        context.fillStyle = 'rgba(9, 26, 28, 0.78)';
        context.fillRect(0, 0, w, h);
        context.fillStyle = TURQUOISE;
        context.fillRect(0, 0, w, h * 0.025);
      }
      context.fillStyle = color;
      context.textAlign = align;
      context.textBaseline = 'alphabetic';
      const x = align === 'center' ? w / 2 : 12;
      if (kicker) {
        context.font = `600 ${Math.round(h * 0.17)}px ui-sans-serif, system-ui, sans-serif`;
        context.globalAlpha = 0.82;
        context.fillText(kicker.toUpperCase().split('').join(String.fromCharCode(8202)), x, h * 0.3);
        context.globalAlpha = 1;
      }
      context.font = `500 ${Math.round(h * 0.34)}px ${serif}`;
      const lines = wrap(context, title, w - 24).slice(0, 2);
      const size = lines.length > 1 ? 0.27 : 0.34;
      context.font = `500 ${Math.round(h * size)}px ${serif}`;
      lines.forEach((line, index) => context.fillText(line, x, h * (kicker ? 0.62 : 0.5) + index * h * size * 1.05));
    },
    [kicker, title, color, align, backed],
  );
  const texture = useDrawnTexture(1024, Math.round(1024 * ratio), draw);
  return (
    <mesh position={position} rotation={rotation}>
      <planeGeometry args={[width, width * ratio]} />
      <meshBasicMaterial map={texture} transparent depthWrite={false} toneMapped={false} />
    </mesh>
  );
}

/** A paragraph of serif text on a wall, centred, `width` × `height` metres. */
export function Inscription({ text, width, height, position, rotation }: { text: string; width: number; height: number; position: Vec3; rotation?: Vec3 }) {
  const draw = useMemo<Draw>(
    () => (context, w, h, serif) => {
      context.fillStyle = '#efe6cf';
      context.textAlign = 'center';
      const size = Math.round(h * 0.14);
      context.font = `italic 500 ${size}px ${serif}`;
      const lines = wrap(context, text, w * 0.92);
      const top = h / 2 - ((lines.length - 1) * size * 1.25) / 2 + size * 0.35;
      lines.forEach((line, index) => context.fillText(line, w / 2, top + index * size * 1.25));
    },
    [text],
  );
  const texture = useDrawnTexture(2048, Math.round((2048 * height) / width), draw);
  return (
    <mesh position={position} rotation={rotation}>
      <planeGeometry args={[width, height]} />
      <meshBasicMaterial map={texture} transparent depthWrite={false} toneMapped={false} />
    </mesh>
  );
}

// ── H4: the monumental double helix, Cas9 and immune cells ───────────────────────────────────

const BASE_COLOURS = ['#4fd6c8', '#e8d9b5', '#7fb0e0', '#e9a48f'];

/** A DNA double helix `height` metres tall, built from two tubes, base-pair rungs and a Cas9 shell. */
export function Helix({ height, radius = 0.85, pairs = 30, spin }: { height: number; radius?: number; pairs?: number; spin: RefObject<Group | null> }) {
  const turns = 2.3;
  const strands = useMemo(() => {
    return [0, Math.PI].map((phase) => {
      const points = Array.from({ length: 80 }, (_, index) => {
        const t = index / 79;
        const angle = t * turns * Math.PI * 2 + phase;
        return new Vector3(Math.cos(angle) * radius, t * height, Math.sin(angle) * radius);
      });
      return new CatmullRomCurve3(points);
    });
  }, [height, radius]);

  const rungs = useRef<InstancedMesh>(null);
  const nodes = useRef<InstancedMesh>(null);
  useLayoutEffect(() => {
    const matrix = new Matrix4();
    const holder = new Object3D();
    const colour = new Color();
    for (let index = 0; index < pairs; index += 1) {
      const t = (index + 0.5) / pairs;
      const angle = t * turns * Math.PI * 2;
      const y = t * height;
      // Each rung is two half-bars, one per base, meeting at the axis.
      for (let half = 0; half < 2; half += 1) {
        const direction = half === 0 ? angle : angle + Math.PI;
        holder.position.set(Math.cos(direction) * radius * 0.5, y, Math.sin(direction) * radius * 0.5);
        holder.rotation.set(0, -direction, Math.PI / 2);
        holder.scale.set(0.045, radius, 0.045);
        holder.updateMatrix();
        rungs.current?.setMatrixAt(index * 2 + half, holder.matrix);
        colour.set(BASE_COLOURS[(index * 3 + half * 2) % BASE_COLOURS.length]);
        rungs.current?.setColorAt(index * 2 + half, colour);
        matrix.compose(
          new Vector3(Math.cos(direction) * radius, y, Math.sin(direction) * radius),
          new Quaternion(),
          new Vector3(0.09, 0.09, 0.09),
        );
        nodes.current?.setMatrixAt(index * 2 + half, matrix);
      }
    }
    for (const mesh of [rungs.current, nodes.current]) {
      if (!mesh) continue;
      mesh.instanceMatrix.needsUpdate = true;
      if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
    }
  }, [pairs, height, radius]);

  return (
    <group ref={spin}>
      {strands.map((curve, index) => (
        <mesh key={index} material={healthMaterials.porcelain} castShadow>
          <tubeGeometry args={[curve, 220, 0.075, 10, false]} />
        </mesh>
      ))}
      <instancedMesh ref={rungs} args={[cylinder, undefined, pairs * 2]}>
        <meshStandardMaterial roughness={0.4} metalness={0.05} />
      </instancedMesh>
      <instancedMesh ref={nodes} args={[lowSphere, healthMaterials.white, pairs * 2]} />
      {/* Cas9, guided by its RNA, clasping the helix where it will cut. */}
      <mesh geometry={sphere} material={healthMaterials.glassTint} position={[0, height * 0.56, 0]} scale={[radius * 1.55, 0.62, radius * 1.55]} />
      <mesh position={[0, height * 0.56, 0]} rotation-x={Math.PI / 2} material={healthMaterials.light}>
        <torusGeometry args={[radius * 1.56, 0.018, 8, 64]} />
      </mesh>
    </group>
  );
}

/** A T cell with engineered receptors (CAR-T), enlarged: a sphere studded with turquoise receptors. */
export function ImmuneCell({ position, scale = 1 }: { position: Vec3; scale?: number }) {
  const receptors = useRef<InstancedMesh>(null);
  const count = 26;
  useLayoutEffect(() => {
    const holder = new Object3D();
    for (let index = 0; index < count; index += 1) {
      // Even points on a sphere (golden-angle spiral).
      const y = 1 - (2 * (index + 0.5)) / count;
      const ring = Math.sqrt(1 - y * y);
      const angle = index * 2.399963;
      const normal = new Vector3(Math.cos(angle) * ring, y, Math.sin(angle) * ring);
      holder.position.copy(normal).multiplyScalar(0.36);
      holder.quaternion.setFromUnitVectors(new Vector3(0, 1, 0), normal);
      holder.scale.set(0.022, 0.16, 0.022);
      holder.updateMatrix();
      receptors.current?.setMatrixAt(index, holder.matrix);
    }
    if (receptors.current) receptors.current.instanceMatrix.needsUpdate = true;
  }, []);
  return (
    <group position={position} scale={scale}>
      <mesh geometry={sphere} material={healthMaterials.white} scale={0.34} castShadow />
      <instancedMesh ref={receptors} args={[cylinder, healthMaterials.turquoise, count]} />
    </group>
  );
}

// ── H1: the antimicrobial laboratory ─────────────────────────────────────────────────────────

/** Deterministic scatter in a disc, so the models look the same on every visit. */
function scatter(count: number, radius: number, seed: number): [number, number, number][] {
  return Array.from({ length: count }, (_, index) => {
    const a = Math.sin((index + 1) * 12.9898 + seed) * 43758.5453;
    const b = Math.sin((index + 1) * 78.233 + seed) * 12345.6789;
    const r = radius * Math.sqrt(a - Math.floor(a));
    const angle = (b - Math.floor(b)) * Math.PI * 2;
    return [Math.cos(angle) * r, Math.sin(angle) * r, angle];
  });
}

const BACTERIA = scatter(11, 0.34, 3);

/** Vials, an enlarged culture dish of bacteria (a few resistant, in coral) and a model farm. */
export function AntibioticLab() {
  return (
    <group>
      {/* A rack of eight vials. */}
      <group position={[-0.75, 0, -0.15]}>
        <mesh material={healthMaterials.steel} position={[0, 0.04, 0]} scale={[0.85, 0.03, 0.2]} geometry={cylinder} />
        {Array.from({ length: 8 }, (_, index) => (
          <group key={index} position={[-0.35 + index * 0.1, 0.2, 0]}>
            <mesh geometry={cylinder} material={healthMaterials.amber} scale={[0.04, 0.28, 0.04]} />
            <mesh geometry={cylinder} material={index % 3 === 0 ? healthMaterials.turquoise : healthMaterials.white} position={[0, 0.16, 0]} scale={[0.045, 0.05, 0.045]} />
          </group>
        ))}
      </group>
      {/* The culture dish, enlarged: most bacteria sensitive, a few resistant. */}
      <group position={[0.15, 0, 0.12]}>
        <mesh geometry={cylinder} material={healthMaterials.glass} position={[0, 0.03, 0]} scale={[0.46, 0.06, 0.46]} />
        <mesh geometry={cylinder} material={healthMaterials.sensitive} position={[0, 0.012, 0]} scale={[0.44, 0.012, 0.44]} />
        {BACTERIA.map(([x, z, angle], index) => (
          <mesh
            key={index}
            geometry={bacterium}
            material={index % 4 === 0 ? healthMaterials.coral : healthMaterials.white}
            position={[x, 0.07, z]}
            rotation={[Math.PI / 2, 0, angle]}
          />
        ))}
      </group>
      {/* A model farm: a bronze barn frame and a herd in rows, routine use in miniature. */}
      <group position={[0.95, 0, -0.1]}>
        <mesh geometry={cylinder} material={healthMaterials.white} position={[0, 0.015, 0]} scale={[0.4, 0.03, 0.4]} />
        <mesh material={healthMaterials.white} position={[0, 0.12, -0.12]}>
          <boxGeometry args={[0.36, 0.18, 0.2]} />
        </mesh>
        <mesh material={healthMaterials.bronze} position={[0, 0.25, -0.12]} rotation={[0, 0, Math.PI / 2]}>
          <cylinderGeometry args={[0.12, 0.12, 0.38, 3]} />
        </mesh>
        {Array.from({ length: 6 }, (_, index) => (
          <mesh
            key={index}
            geometry={bacterium}
            material={healthMaterials.porcelain}
            position={[-0.14 + (index % 3) * 0.14, 0.06, 0.08 + Math.floor(index / 3) * 0.12]}
            rotation={[0, 0, Math.PI / 2]}
            scale={0.7}
          />
        ))}
      </group>
    </group>
  );
}

// ── H2: the ethical research laboratory ──────────────────────────────────────────────────────

const ORGANOID = scatter(34, 0.17, 7);

/** Animal studies on one side, organoids and cell cultures on the other, under a level balance. */
export function ResearchBalance() {
  const tail = useMemo(
    () => new CatmullRomCurve3([new Vector3(-0.17, 0.08, 0), new Vector3(-0.3, 0.1, 0.06), new Vector3(-0.42, 0.06, -0.02)]),
    [],
  );
  return (
    <group>
      {/* Left: an abstract mouse in a glass enclosure. */}
      <group position={[-0.75, 0, 0]}>
        <mesh material={healthMaterials.glass} position={[0, 0.25, 0]}>
          <boxGeometry args={[0.95, 0.5, 0.6]} />
        </mesh>
        <mesh geometry={sphere} material={healthMaterials.porcelain} position={[0, 0.1, 0]} scale={[0.18, 0.1, 0.11]} />
        <mesh geometry={sphere} material={healthMaterials.porcelain} position={[0.19, 0.12, 0]} scale={0.075} />
        {[-1, 1].map((side) => (
          <mesh key={side} geometry={sphere} material={healthMaterials.porcelain} position={[0.17, 0.2, side * 0.05]} scale={[0.02, 0.045, 0.04]} />
        ))}
        <mesh material={healthMaterials.porcelain}>
          <tubeGeometry args={[tail, 20, 0.01, 6, false]} />
        </mesh>
      </group>
      {/* Right: an organoid under a glass dome, and a well plate of cell cultures. */}
      <group position={[0.65, 0, 0]}>
        <group position={[-0.15, 0.2, 0]}>
          {ORGANOID.map(([x, z, angle], index) => (
            <mesh key={index} geometry={lowSphere} material={healthMaterials.organoid} position={[x, Math.sin(angle * 3) * 0.12, z]} scale={0.035 + (index % 4) * 0.008} />
          ))}
        </group>
        <mesh geometry={sphere} material={healthMaterials.glass} position={[-0.15, 0.02, 0]} scale={[0.3, 0.38, 0.3]} />
        <group position={[0.32, 0.03, 0.05]}>
          <mesh material={healthMaterials.white}>
            <boxGeometry args={[0.36, 0.04, 0.26]} />
          </mesh>
          {Array.from({ length: 12 }, (_, index) => (
            <mesh
              key={index}
              geometry={cylinder}
              material={index % 5 === 0 ? healthMaterials.organoid : healthMaterials.turquoise}
              position={[-0.12 + (index % 4) * 0.08, 0.025, -0.07 + Math.floor(index / 4) * 0.07]}
              scale={[0.025, 0.012, 0.025]}
            />
          ))}
        </group>
      </group>
      {/* A level bronze balance over both: a compromise, not a verdict. */}
      <group position={[0, 0, -0.42]}>
        <mesh geometry={cylinder} material={healthMaterials.bronze} position={[0, 0.55, 0]} scale={[0.03, 1.1, 0.03]} />
        <mesh material={healthMaterials.bronze} position={[0, 1.1, 0]}>
          <boxGeometry args={[2.0, 0.035, 0.035]} />
        </mesh>
        {[-0.95, 0.95].map((x) => (
          <group key={x} position={[x, 0, 0]}>
            <mesh geometry={cylinder} material={healthMaterials.steel} position={[0, 0.95, 0]} scale={[0.006, 0.3, 0.006]} />
            <mesh geometry={cylinder} material={healthMaterials.bronze} position={[0, 0.8, 0]} scale={[0.2, 0.015, 0.2]} />
          </group>
        ))}
      </group>
    </group>
  );
}

// ── H3: the wearable and its dashboard ───────────────────────────────────────────────────────

/** An enlarged smartwatch, its face showing a heart rate, beside a chest-strap sensor. */
export function Wearable({ pulse }: { pulse: RefObject<Group | null> }) {
  const draw = useMemo<Draw>(
    () => (context, w, h, serif) => {
      context.fillStyle = '#0d1a1c';
      context.fillRect(0, 0, w, h);
      context.fillStyle = TURQUOISE;
      context.textAlign = 'center';
      context.font = `500 ${Math.round(h * 0.26)}px ${serif}`;
      context.fillText('72', w / 2, h * 0.52);
      context.font = `600 ${Math.round(h * 0.08)}px ui-sans-serif, system-ui, sans-serif`;
      context.fillText('BPM · SIMULATED', w / 2, h * 0.68);
      context.strokeStyle = TURQUOISE;
      context.lineWidth = h * 0.012;
      context.beginPath();
      const y = h * 0.82;
      context.moveTo(w * 0.1, y);
      [0.3, 0.36, 0.4, 0.44, 0.5, 0.9].forEach((x, index) => context.lineTo(w * x, y - [0, 0, h * 0.09, -h * 0.05, 0, 0][index]));
      context.stroke();
    },
    [],
  );
  const face = useDrawnTexture(512, 600, draw);
  return (
    <group>
      <group position={[-0.15, 0.5, 0]} rotation={[-0.35, 0.25, 0]}>
        <mesh material={healthMaterials.rubber} position={[0, 0.5, -0.02]} scale={[0.36, 0.5, 0.05]}>
          <boxGeometry />
        </mesh>
        <mesh material={healthMaterials.rubber} position={[0, -0.5, -0.02]} scale={[0.36, 0.5, 0.05]}>
          <boxGeometry />
        </mesh>
        <RoundedBox args={[0.5, 0.6, 0.14]} radius={0.07} smoothness={4} material={healthMaterials.steel} castShadow />
        <mesh position={[0, 0, 0.072]}>
          <planeGeometry args={[0.42, 0.5]} />
          <meshBasicMaterial map={face} toneMapped={false} />
        </mesh>
        {/* The pulse light: the room scales the group, so the mesh keeps its own small size. */}
        <group ref={pulse} position={[0.28, 0.12, 0.02]}>
          <mesh geometry={cylinder} rotation-z={Math.PI / 2} scale={[0.035, 0.06, 0.035]} material={healthMaterials.light} />
        </group>
      </group>
      <group position={[0.45, 0.06, 0.1]} rotation-x={-Math.PI / 2}>
        <mesh material={healthMaterials.rubber}>
          <torusGeometry args={[0.3, 0.022, 10, 48]} />
        </mesh>
        <mesh material={healthMaterials.steel} position={[0, -0.3, 0]}>
          <boxGeometry args={[0.16, 0.05, 0.07]} />
        </mesh>
      </group>
    </group>
  );
}

const DASHBOARD_HR = simulatedHeartRate();

/** A glass dashboard drawn from the same simulated data the H3 installation shows. */
export function Dashboard({ width, height }: { width: number; height: number }) {
  const draw = useMemo<Draw>(
    () => (context, w, h, serif) => {
      context.fillStyle = 'rgba(8, 30, 32, 0.78)';
      context.fillRect(0, 0, w, h);
      context.strokeStyle = 'rgba(79, 214, 200, 0.6)';
      context.lineWidth = 3;
      context.strokeRect(6, 6, w - 12, h - 12);
      context.fillStyle = '#e9f6f3';
      context.font = `500 ${Math.round(h * 0.075)}px ${serif}`;
      context.fillText('A day on the wrist', w * 0.05, h * 0.13);
      context.font = `600 ${Math.round(h * 0.038)}px ui-sans-serif, system-ui, sans-serif`;
      context.fillStyle = TURQUOISE;
      context.fillText('SIMULATED DATA · FICTIONAL WEARER', w * 0.05, h * 0.2);

      // Heart rate across 24 hours.
      const top = h * 0.27;
      const chartHeight = h * 0.3;
      const low = Math.min(...DASHBOARD_HR) - 5;
      const high = Math.max(...DASHBOARD_HR);
      context.strokeStyle = TURQUOISE;
      context.lineWidth = 4;
      context.beginPath();
      DASHBOARD_HR.forEach((value, index) => {
        const x = w * 0.05 + (index / (DASHBOARD_HR.length - 1)) * w * 0.9;
        const y = top + chartHeight - ((value - low) / (high - low)) * chartHeight;
        if (index === 0) context.moveTo(x, y);
        else context.lineTo(x, y);
      });
      context.stroke();
      context.fillStyle = '#e9f6f3';
      context.font = `500 ${Math.round(h * 0.036)}px ui-sans-serif, system-ui, sans-serif`;
      context.fillText(`Heart rate ${Math.min(...DASHBOARD_HR)}–${high} bpm`, w * 0.05, top + chartHeight + h * 0.06);

      // Steps for a week and one night of sleep.
      const barsTop = h * 0.7;
      const barHeight = h * 0.18;
      const maxSteps = Math.max(...SIMULATED_STEPS);
      SIMULATED_STEPS.forEach((steps, index) => {
        const barWidth = w * 0.045;
        const x = w * 0.05 + index * barWidth * 1.45;
        const height = (steps / maxSteps) * barHeight;
        context.fillStyle = 'rgba(79, 214, 200, 0.85)';
        context.fillRect(x, barsTop + barHeight - height, barWidth, height);
      });
      context.fillStyle = '#e9f6f3';
      context.fillText('Steps, one week', w * 0.05, barsTop + barHeight + h * 0.06);
      const total = SIMULATED_SLEEP.reduce((sum, entry) => sum + entry.minutes, 0);
      let x = w * 0.55;
      const shades = ['#6b7f80', '#8fd9cf', '#2f9e93', '#d9c48f'];
      SIMULATED_SLEEP.forEach((entry, index) => {
        const span = (entry.minutes / total) * w * 0.4;
        context.fillStyle = shades[index];
        context.fillRect(x, barsTop + barHeight * 0.4, span, barHeight * 0.45);
        x += span;
      });
      context.fillStyle = '#e9f6f3';
      context.fillText(`Sleep ${Math.floor(total / 60)} h ${total % 60} min, estimated`, w * 0.55, barsTop + barHeight + h * 0.06);
    },
    [],
  );
  const texture = useDrawnTexture(1280, Math.round((1280 * height) / width), draw);
  return (
    <mesh>
      <planeGeometry args={[width, height]} />
      <meshBasicMaterial map={texture} transparent toneMapped={false} side={DoubleSide} />
    </mesh>
  );
}

// ── The Research Pipeline ────────────────────────────────────────────────────────────────────

/** One stage of the pipeline: a glass stele on a bronze foot, numbered and named. */
export function PipelineStele({ index, title, links }: { index: number; title: string; links: string }) {
  return (
    <group>
      <mesh material={healthMaterials.bronze} position={[0, 0.06, 0]} castShadow>
        <boxGeometry args={[1.0, 0.12, 0.34]} />
      </mesh>
      <mesh material={healthMaterials.glass} position={[0, 0.98, 0]}>
        <boxGeometry args={[0.92, 1.72, 0.05]} />
      </mesh>
      <mesh material={healthMaterials.light} position={[0, 1.86, 0]}>
        <boxGeometry args={[0.92, 0.025, 0.06]} />
      </mesh>
      <Label kicker={`Stage ${index + 1}${links ? ` · ${links}` : ''}`} title={title} width={0.86} position={[0, 1.5, 0.03]} backed />
    </group>
  );
}

/** A soft vertical cone of turquoise light rising from a floor ring, for the helix dais. */
export function LightRing({ radius, children }: { radius: number; children?: ReactNode }) {
  const { quality } = useRoom();
  return (
    <group>
      <mesh rotation-x={-Math.PI / 2} position={[0, 0.02, 0]} material={healthMaterials.light}>
        <ringGeometry args={[radius - 0.04, radius, 96]} />
      </mesh>
      {quality === 'full' && <pointLight position={[0, 0.6, 0]} color={TURQUOISE} intensity={6} distance={4} decay={2} />}
      {children}
    </group>
  );
}
