import { useEffect, useLayoutEffect, useMemo, useRef } from 'react';
import {
  CanvasTexture,
  CatmullRomCurve3,
  Color,
  InstancedMesh,
  LatheGeometry,
  Object3D,
  SRGBColorSpace,
  Vector2,
  Vector3,
  type Group,
  type Mesh,
} from 'three';
import { glow, standard, useRoom, useRoomFrame } from '../../kit';
import type { Vec3 } from '../types';

/*
 * The four exhibition centrepieces of the Culture room, built from original procedural geometry.
 * Each stands on top of a plinth: local origin = centre of the plinth top. Motion runs through
 * useRoomFrame, so it stops under reduced motion and pauses with a hidden tab.
 */

const NO_RAYCAST = () => null;
const bronze = standard('#a07a48', 0.4, 0.85);
const darkMetal = standard('#2a2623', 0.5, 0.6);
const ivory = standard('#e4d8c0', 0.55);
const terracotta = standard('#9c5a3a', 0.75);
const wood = standard('#5a3b26', 0.7);
const burgundy = standard('#6b2433', 0.6);
const amberGlow = glow('#ffc072');
const screenGlow = glow('#f6d9a6');
const scanGlow = glow('#ffb35c');

const dummy = new Object3D();

/** A canvas-painted texture, created in the browser and disposed with its owner. */
function useCanvasTexture(width: number, height: number, paint: (context: CanvasRenderingContext2D) => void) {
  const texture = useMemo(() => {
    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    const context = canvas.getContext('2d');
    if (context) paint(context);
    const result = new CanvasTexture(canvas);
    result.colorSpace = SRGBColorSpace;
    return result;
    // The painters are module-level constants.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [width, height]);
  useEffect(() => () => texture.dispose(), [texture]);
  return texture;
}

function paintPhoneScreen(context: CanvasRenderingContext2D) {
  context.fillStyle = '#1b1411';
  context.fillRect(0, 0, 128, 256);
  context.fillStyle = '#f0b25e';
  context.fillRect(16, 24, 96, 96);
  context.fillStyle = '#1b1411';
  context.beginPath();
  context.moveTo(54, 52);
  context.lineTo(54, 92);
  context.lineTo(86, 72);
  context.fill();
  context.fillStyle = '#d9c3a0';
  for (let i = 0; i < 5; i += 1) context.fillRect(16, 140 + i * 22, 96 - (i % 3) * 18, 8);
}

/** C1 Digital Streaming: headphones, a cassette player, a turntable and a phone, under a floating waveform. */
export function StreamingInstallation() {
  const platter = useRef<Mesh>(null);
  const bars = useRef<InstancedMesh>(null);
  const screen = useCanvasTexture(128, 256, paintPhoneScreen);
  const count = 24;

  useLayoutEffect(() => {
    const mesh = bars.current;
    if (!mesh) return;
    for (let i = 0; i < count; i += 1) {
      dummy.position.set((i - count / 2) * 0.06, 0.75, 0);
      dummy.scale.set(1, 0.3 + Math.abs(Math.sin(i * 0.7)) * 0.9, 1);
      dummy.updateMatrix();
      mesh.setMatrixAt(i, dummy.matrix);
    }
    mesh.instanceMatrix.needsUpdate = true;
  }, []);

  useRoomFrame(({ clock }, delta) => {
    if (platter.current) platter.current.rotation.y += delta * 2.2;
    const mesh = bars.current;
    if (!mesh) return;
    const t = clock.elapsedTime;
    for (let i = 0; i < count; i += 1) {
      dummy.position.set((i - count / 2) * 0.06, 0.75, 0);
      dummy.scale.set(1, 0.25 + Math.abs(Math.sin(i * 0.55 + t * 1.6) * Math.cos(i * 0.21 - t * 0.7)) * 1.1, 1);
      dummy.updateMatrix();
      mesh.setMatrixAt(i, dummy.matrix);
    }
    mesh.instanceMatrix.needsUpdate = true;
  });

  return (
    <group>
      {/* Headphones on a bronze stand. */}
      <group position={[-0.55, 0, 0]}>
        <mesh position={[0, 0.18, 0]} material={bronze}>
          <cylinderGeometry args={[0.012, 0.05, 0.36, 10]} />
        </mesh>
        <mesh position={[0, 0.36, 0]} material={darkMetal} castShadow>
          <torusGeometry args={[0.15, 0.02, 8, 24, Math.PI]} />
        </mesh>
        {[-0.15, 0.15].map((x) => (
          <mesh key={x} position={[x, 0.33, 0]} rotation-z={Math.PI / 2} material={darkMetal} castShadow>
            <cylinderGeometry args={[0.07, 0.07, 0.05, 20]} />
          </mesh>
        ))}
      </group>
      {/* Cassette player. */}
      <mesh position={[-0.12, 0.035, 0.25]} material={ivory} castShadow>
        <boxGeometry args={[0.22, 0.07, 0.14]} />
      </mesh>
      <mesh position={[-0.12, 0.072, 0.25]} rotation-x={-Math.PI / 2} material={darkMetal}>
        <planeGeometry args={[0.13, 0.07]} />
      </mesh>
      {/* Turntable with a spinning record. */}
      <group position={[0.2, 0, -0.2]}>
        <mesh position={[0, 0.04, 0]} material={wood} castShadow>
          <boxGeometry args={[0.42, 0.08, 0.34]} />
        </mesh>
        <mesh ref={platter} position={[-0.03, 0.09, 0]} material={darkMetal}>
          <cylinderGeometry args={[0.14, 0.14, 0.012, 32]} />
        </mesh>
        <mesh position={[-0.03, 0.098, 0]} material={burgundy}>
          <cylinderGeometry args={[0.04, 0.04, 0.006, 16]} />
        </mesh>
      </group>
      {/* A phone standing upright, its screen showing a play button and a playlist. */}
      <group position={[0.55, 0, 0.15]} rotation-y={-0.4}>
        <mesh position={[0, 0.12, 0]} rotation-x={-0.15} material={darkMetal} castShadow>
          <boxGeometry args={[0.1, 0.2, 0.01]} />
        </mesh>
        <mesh position={[0, 0.12, 0.0065]} rotation-x={-0.15}>
          <planeGeometry args={[0.088, 0.18]} />
          <meshBasicMaterial map={screen} toneMapped={false} />
        </mesh>
      </group>
      {/* A waveform of light floating above the objects. */}
      <instancedMesh ref={bars} args={[undefined, amberGlow, count]} raycast={NO_RAYCAST}>
        <boxGeometry args={[0.03, 0.3, 0.03]} />
      </instancedMesh>
    </group>
  );
}

/** Deterministic pseudo-random numbers, so the miniature city is the same on every visit. */
function seeded(seed: number) {
  let state = seed;
  return () => {
    state = (state * 16807) % 2147483647;
    return (state - 1) / 2147483646;
  };
}

const FLOW_PATHS: Vec3[][] = [
  [[-1.2, 0.05, 1.2], [-0.6, 0.05, 0.6], [-0.2, 0.05, 0.25], [0, 0.05, 0]],
  [[1.2, 0.05, 1.0], [0.7, 0.05, 0.3], [0.25, 0.05, 0.1], [0, 0.05, 0]],
  [[0.2, 0.05, -1.2], [0.1, 0.05, -0.6], [0.05, 0.05, -0.2], [0, 0.05, 0]],
];

/** C2 Mass Cultural Tourism: a miniature historic city, with streams of visitors flowing to its square. */
export function TourismInstallation() {
  const { quality } = useRoom();
  const buildings = useRef<InstancedMesh>(null);
  const walkers = useRef<InstancedMesh>(null);
  const perPath = quality === 'full' ? 22 : 10;
  const curves = useMemo(() => FLOW_PATHS.map((points) => new CatmullRomCurve3(points.map((p) => new Vector3(...p)))), []);
  const lots = useMemo(() => {
    const random = seeded(46);
    const result: { x: number; z: number; w: number; d: number; h: number }[] = [];
    for (let gx = -4; gx <= 4; gx += 1) {
      for (let gz = -4; gz <= 4; gz += 1) {
        const x = gx * 0.2;
        const z = gz * 0.2;
        // Keep the central square and the three approach streets open.
        if (Math.hypot(x, z) < 0.32 || random() < 0.28) continue;
        result.push({ x, z, w: 0.12 + random() * 0.05, d: 0.12 + random() * 0.05, h: 0.08 + random() * 0.18 });
      }
    }
    return result;
  }, []);

  useLayoutEffect(() => {
    const mesh = buildings.current;
    if (!mesh) return;
    lots.forEach((lot, i) => {
      dummy.position.set(lot.x, lot.h / 2, lot.z);
      dummy.scale.set(lot.w, lot.h, lot.d);
      dummy.rotation.set(0, 0, 0);
      dummy.updateMatrix();
      mesh.setMatrixAt(i, dummy.matrix);
    });
    mesh.instanceMatrix.needsUpdate = true;
  }, [lots]);

  const placeWalkers = (time: number) => {
    const mesh = walkers.current;
    if (!mesh) return;
    curves.forEach((curve, path) => {
      for (let i = 0; i < perPath; i += 1) {
        const t = (i / perPath + time * 0.05 + path * 0.13) % 1;
        const point = curve.getPointAt(t);
        dummy.position.copy(point);
        dummy.scale.setScalar(1);
        dummy.updateMatrix();
        mesh.setMatrixAt(path * perPath + i, dummy.matrix);
      }
    });
    mesh.instanceMatrix.needsUpdate = true;
  };

  useLayoutEffect(() => placeWalkers(0));
  useRoomFrame(({ clock }) => placeWalkers(clock.elapsedTime));

  return (
    <group>
      <instancedMesh ref={buildings} args={[undefined, ivory, lots.length]} castShadow raycast={NO_RAYCAST}>
        <boxGeometry args={[1, 1, 1]} />
      </instancedMesh>
      {/* A domed church on the square and a bell tower beside it. */}
      <mesh position={[0.45, 0.12, -0.45]} material={terracotta} castShadow>
        <cylinderGeometry args={[0.12, 0.12, 0.24, 20]} />
      </mesh>
      <mesh position={[0.45, 0.24, -0.45]} material={bronze}>
        <sphereGeometry args={[0.12, 20, 10, 0, Math.PI * 2, 0, Math.PI / 2]} />
      </mesh>
      <mesh position={[-0.42, 0.3, -0.36]} material={terracotta} castShadow>
        <boxGeometry args={[0.08, 0.6, 0.08]} />
      </mesh>
      <mesh position={[-0.42, 0.66, -0.36]} material={bronze}>
        <coneGeometry args={[0.065, 0.12, 4]} />
      </mesh>
      {/* The flows of visitors: small lights moving along the streets to the square. */}
      <instancedMesh ref={walkers} args={[undefined, amberGlow, perPath * FLOW_PATHS.length]} raycast={NO_RAYCAST}>
        <sphereGeometry args={[0.018, 6, 4]} />
      </instancedMesh>
    </group>
  );
}

function paintStudioCanvas(context: CanvasRenderingContext2D) {
  // Left half: painted brushstrokes. Right half: the same scene as a grid of generated pixels.
  context.fillStyle = '#efe4cf';
  context.fillRect(0, 0, 512, 400);
  const random = seeded(2026);
  const palette = ['#6b2433', '#c97a3a', '#e8b86a', '#3d4a5c', '#8a6a4a'];
  context.lineCap = 'round';
  for (let i = 0; i < 60; i += 1) {
    context.strokeStyle = palette[i % palette.length];
    context.globalAlpha = 0.55;
    context.lineWidth = 6 + random() * 16;
    context.beginPath();
    const x = random() * 240;
    const y = random() * 400;
    context.moveTo(x, y);
    context.quadraticCurveTo(x + random() * 60, y - 30 + random() * 60, x + random() * 90, y + random() * 40 - 20);
    context.stroke();
  }
  context.globalAlpha = 1;
  for (let x = 256; x < 512; x += 16) {
    for (let y = 0; y < 400; y += 16) {
      context.fillStyle = palette[Math.floor(random() * palette.length)];
      context.globalAlpha = 0.45 + random() * 0.5;
      context.fillRect(x, y, 15, 15);
    }
  }
  context.globalAlpha = 1;
  context.fillStyle = '#1d1a18';
  context.fillRect(254, 0, 4, 400);
}

const GRID = 10;
const GENERATIVE_COLORS = ['#6b2433', '#c97a3a', '#e8b86a', '#3d4a5c', '#efe4cf'].map((hex) => new Color(hex));

/** C3 AI-Generated Art: an easel half painted, half generated, a palette and brushes, a tablet, and a frame where an image forms out of noise. */
export function StudioInstallation() {
  const canvas = useCanvasTexture(512, 400, paintStudioCanvas);
  const tiles = useRef<InstancedMesh>(null);
  const lastStep = useRef(-1);

  const paintTiles = (time: number) => {
    const mesh = tiles.current;
    if (!mesh) return;
    // Every ~6 s the frame goes from noise to a resolved concentric pattern, then dissolves again.
    const phase = (Math.sin(time * 0.5) + 1) / 2;
    const step = Math.round(phase * 20);
    if (step === lastStep.current) return;
    lastStep.current = step;
    const random = seeded(7 + step);
    const color = new Color();
    for (let i = 0; i < GRID * GRID; i += 1) {
      const x = (i % GRID) - (GRID - 1) / 2;
      const y = Math.floor(i / GRID) - (GRID - 1) / 2;
      const ordered = GENERATIVE_COLORS[Math.floor(Math.hypot(x, y) * 0.75) % GENERATIVE_COLORS.length];
      const noise = GENERATIVE_COLORS[Math.floor(random() * GENERATIVE_COLORS.length)];
      mesh.setColorAt(i, color.copy(noise).lerp(ordered, phase));
    }
    if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
  };

  useLayoutEffect(() => {
    const mesh = tiles.current;
    if (!mesh) return;
    for (let i = 0; i < GRID * GRID; i += 1) {
      dummy.position.set(((i % GRID) - (GRID - 1) / 2) * 0.062, (Math.floor(i / GRID) - (GRID - 1) / 2) * 0.062, 0);
      dummy.scale.setScalar(1);
      dummy.rotation.set(0, 0, 0);
      dummy.updateMatrix();
      mesh.setMatrixAt(i, dummy.matrix);
    }
    mesh.instanceMatrix.needsUpdate = true;
    paintTiles(Math.PI); // a resolved image for reduced motion
  });
  useRoomFrame(({ clock }) => paintTiles(clock.elapsedTime));

  return (
    <group>
      {/* The easel and its canvas, painted on the left and generated on the right. */}
      <group position={[0, 0, -0.15]}>
        {[-0.3, 0.3].map((x) => (
          <mesh key={x} position={[x, 0.55, 0]} rotation-z={x > 0 ? -0.08 : 0.08} material={wood} castShadow>
            <boxGeometry args={[0.035, 1.1, 0.035]} />
          </mesh>
        ))}
        <mesh position={[0, 0.5, -0.2]} rotation-x={0.3} material={wood}>
          <boxGeometry args={[0.035, 1.05, 0.035]} />
        </mesh>
        <mesh position={[0, 0.38, 0.03]} material={wood}>
          <boxGeometry args={[0.7, 0.03, 0.06]} />
        </mesh>
        <mesh position={[0, 0.72, 0.03]} castShadow>
          <boxGeometry args={[0.66, 0.52, 0.025]} />
          <meshStandardMaterial attach="material-0" color="#e4d8c0" />
          <meshStandardMaterial attach="material-1" color="#e4d8c0" />
          <meshStandardMaterial attach="material-2" color="#e4d8c0" />
          <meshStandardMaterial attach="material-3" color="#e4d8c0" />
          <meshStandardMaterial attach="material-4" map={canvas} roughness={0.85} />
          <meshStandardMaterial attach="material-5" color="#e4d8c0" />
        </mesh>
      </group>
      {/* Palette, brush jar and a drawing tablet. */}
      <mesh position={[-0.6, 0.01, 0.3]} scale={[1, 1, 0.7]} material={wood}>
        <cylinderGeometry args={[0.14, 0.14, 0.015, 24]} />
      </mesh>
      {['#6b2433', '#c97a3a', '#e8b86a', '#3d4a5c'].map((color, i) => (
        <mesh key={color} position={[-0.66 + i * 0.045, 0.022, 0.27 + (i % 2) * 0.04]}>
          <sphereGeometry args={[0.016, 8, 6]} />
          <meshStandardMaterial color={color} roughness={0.4} />
        </mesh>
      ))}
      <mesh position={[-0.6, 0.07, -0.1]} material={terracotta}>
        <cylinderGeometry args={[0.05, 0.045, 0.14, 14]} />
      </mesh>
      {[-0.02, 0, 0.02].map((x, i) => (
        <mesh key={x} position={[-0.6 + x, 0.2, -0.1]} rotation-z={(i - 1) * 0.15} material={wood}>
          <cylinderGeometry args={[0.006, 0.004, 0.26, 6]} />
        </mesh>
      ))}
      <mesh position={[0.58, 0.012, 0.28]} rotation-y={-0.3} material={darkMetal}>
        <boxGeometry args={[0.32, 0.012, 0.22]} />
      </mesh>
      <mesh position={[0.58, 0.019, 0.28]} rotation={[-Math.PI / 2, 0, -0.3]} material={screenGlow}>
        <planeGeometry args={[0.28, 0.18]} />
      </mesh>
      {/* The generative frame: an image that forms out of noise and dissolves again. */}
      <group position={[0.62, 0.62, -0.2]} rotation-y={-0.35}>
        <mesh material={bronze}>
          <boxGeometry args={[0.7, 0.7, 0.02]} />
        </mesh>
        <instancedMesh ref={tiles} args={[undefined, undefined, GRID * GRID]} position={[0, 0, 0.015]} raycast={NO_RAYCAST}>
          <planeGeometry args={[0.058, 0.058]} />
          <meshBasicMaterial toneMapped={false} />
        </instancedMesh>
      </group>
    </group>
  );
}

const AMPHORA_PROFILE = [
  [0, 0], [0.09, 0], [0.11, 0.03], [0.17, 0.12], [0.2, 0.25], [0.19, 0.38], [0.13, 0.48], [0.07, 0.54], [0.065, 0.62], [0.085, 0.66], [0.08, 0.67],
].map(([x, y]) => new Vector2(x, y));

function paintCatalogue(context: CanvasRenderingContext2D) {
  context.fillStyle = '#14100d';
  context.fillRect(0, 0, 256, 160);
  context.fillStyle = '#f0b25e';
  context.font = '600 16px Georgia, serif';
  context.fillText('Living Archive · catalogue', 14, 26);
  context.fillStyle = '#d9c3a0';
  for (let i = 0; i < 6; i += 1) {
    context.fillRect(14, 44 + i * 18, 22, 10);
    context.fillRect(44, 44 + i * 18, 150 - (i % 3) * 30, 10);
  }
}

/** C4 Digital Cultural Archives: a reconstructed vase beside its 3D-scan twin, a scanning ring and an archive terminal. */
export function ArchiveInstallation() {
  const amphora = useMemo(() => new LatheGeometry(AMPHORA_PROFILE, 32), []);
  useEffect(() => () => amphora.dispose(), [amphora]);
  const ring = useRef<Group>(null);
  const screen = useCanvasTexture(256, 160, paintCatalogue);
  useRoomFrame(({ clock }) => {
    if (ring.current) ring.current.position.y = 0.05 + ((Math.sin(clock.elapsedTime * 0.8) + 1) / 2) * 0.6;
  });

  return (
    <group>
      {/* The reconstructed object and its scan. */}
      <mesh geometry={amphora} position={[-0.35, 0, 0.05]} material={terracotta} castShadow />
      <group position={[0.15, 0, 0.05]}>
        <mesh geometry={amphora} raycast={NO_RAYCAST}>
          <meshBasicMaterial color="#ffb35c" wireframe transparent opacity={0.65} toneMapped={false} />
        </mesh>
        <group ref={ring} position-y={0.35}>
          <mesh rotation-x={Math.PI / 2} material={scanGlow} raycast={NO_RAYCAST}>
            <torusGeometry args={[0.27, 0.006, 6, 48]} />
          </mesh>
        </group>
      </group>
      {/* An archive terminal: a lectern with a glowing catalogue. */}
      <group position={[0.62, 0, -0.25]} rotation-y={-0.5}>
        <mesh position={[0, 0.16, 0]} material={darkMetal} castShadow>
          <boxGeometry args={[0.32, 0.32, 0.22]} />
        </mesh>
        <mesh position={[0, 0.36, 0.02]} rotation-x={-0.6} material={darkMetal}>
          <boxGeometry args={[0.34, 0.22, 0.02]} />
        </mesh>
        <mesh position={[0, 0.366, 0.031]} rotation-x={-0.6}>
          <planeGeometry args={[0.3, 0.19]} />
          <meshBasicMaterial map={screen} toneMapped={false} />
        </mesh>
      </group>
    </group>
  );
}

/**
 * A monumental exhibition wall inside an arch: the exhibit's code, title and period over a warm
 * field. The text repeats what the room's exhibit list says, so the panel itself is decorative.
 */
export function ExhibitionWall({ code, title, period, hue }: { code: string; title: string; period: string; hue: string }) {
  const texture = useMemo(() => {
    const canvas = document.createElement('canvas');
    canvas.width = 512;
    canvas.height = 768;
    const context = canvas.getContext('2d');
    if (context) {
      const field = context.createLinearGradient(0, 0, 0, 768);
      field.addColorStop(0, '#2a1a17');
      field.addColorStop(0.55, '#3d2420');
      field.addColorStop(1, '#1a1210');
      context.fillStyle = field;
      context.fillRect(0, 0, 512, 768);
      context.globalAlpha = 0.18;
      context.strokeStyle = hue;
      context.lineWidth = 2;
      for (let r = 60; r < 520; r += 34) {
        context.beginPath();
        context.arc(256, 300, r, 0, Math.PI * 2);
        context.stroke();
      }
      context.globalAlpha = 1;
      context.textAlign = 'center';
      context.fillStyle = hue;
      context.font = '500 150px Georgia, serif';
      context.fillText(code, 256, 340);
      context.fillStyle = '#efe4cf';
      context.font = '500 46px Georgia, serif';
      context.fillText(title, 256, 560);
      context.fillStyle = '#c9b08a';
      context.font = '28px Georgia, serif';
      context.fillText(period, 256, 615);
    }
    const result = new CanvasTexture(canvas);
    result.colorSpace = SRGBColorSpace;
    return result;
  }, [code, title, period, hue]);
  useEffect(() => () => texture.dispose(), [texture]);
  return (
    <mesh raycast={NO_RAYCAST}>
      <planeGeometry args={[2.4, 3.6]} />
      <meshStandardMaterial map={texture} emissiveMap={texture} emissive="#ffffff" emissiveIntensity={0.35} roughness={0.9} />
    </mesh>
  );
}
