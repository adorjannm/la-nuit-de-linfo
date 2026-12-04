import { RoundedBox } from '@react-three/drei';
import { useThree } from '@react-three/fiber';
import { useEffect, useLayoutEffect, useMemo, useRef, type ComponentType, type ReactNode } from 'react';
import {
  CanvasTexture,
  Color,
  DoubleSide,
  EdgesGeometry,
  BoxGeometry,
  BufferGeometry,
  Float32BufferAttribute,
  LineBasicMaterial,
  MeshBasicMaterial,
  MeshStandardMaterial,
  Object3D,
  PlaneGeometry,
  PointsMaterial,
  Quaternion,
  RepeatWrapping,
  SRGBColorSpace,
  Vector3,
  type Group,
  type InstancedMesh,
  type Material,
  type Mesh,
} from 'three';
import { technologyExhibits, technologyReflection, type ExhibitId } from '@/content/exhibits/technology';
import { Block, Exhibit, Plinth, Spotlight, glow, standard, useRoom, useRoomFrame, wallMount } from '../kit';
import type { RoomDefinition, RoomExhibit, Vec3 } from './types';

/*
 * Gallery 04, Technology: "The Innovation Engine".
 *
 * A premium science-museum hall in graphite, brushed steel and bronze, lit in electric blue and
 * violet, with circuit traces in the wall cladding and floor inlays that carry data packets from
 * every exhibit into the Computing Core. Four exhibits, T1–T4 (text in src/content/exhibits):
 *
 *   T1  AI data centres      the Computing Core: server racks around a coolant column, with the
 *                            cooling and power plant in the back-right corner (centre, back)
 *   T2  Smartphones          an enlarged first-generation smartphone and a device timeline (left)
 *   T3  Facial recognition   a camera aimed at a SYNTHETIC bust with a landmark mesh (right)
 *   T4  Autonomous machines  a driverless vehicle with a perception sweep, and a robot arm
 *                            (back left)
 *
 * Everything here is original geometry and canvas-drawn texture: no downloaded assets. No camera,
 * microphone or visitor data is used. Animation runs through useRoomFrame, so it stops under
 * reduced motion; the still pose is composed to read well on its own.
 */

const SIZE = { width: 16, depth: 18, height: 5.6 };
/** Doorways near the front of the side walls keep the back of the hall free for the Core. */
const DOOR_OFFSET = 2.6;
const CORE: Vec3 = [0, 0, -4.4];
const PLATFORM_RADIUS = 3.3;
const RACK_RADIUS = 2.5;

const POSITIONS = {
  phone: [-5.6, 0, -1.2] as Vec3,
  face: [5.6, 0, -1.2] as Vec3,
  vehicle: [-5, 0, -5.9] as Vec3,
  arm: [-3.1, 0, -8] as Vec3,
  chiller: [5.5, 0, -7.6] as Vec3,
  power: [2.9, 0, -8.45] as Vec3,
};

// ── Materials ──────────────────────────────────────────────────────────────────────────────
// Shared for the page's lifetime, like the kit's finishes.

const graphite = standard('#272b33', 0.48, 0.5);
const graphiteDeep = standard('#15171c', 0.72, 0.3);
const steel = standard('#a7b0bb', 0.26, 0.92);
const bronze = standard('#a87b45', 0.3, 0.9);
const blackGlass = standard('#070910', 0.06, 0.55);
const pearl = standard('#e7eaef', 0.32, 0.35);
const mannequin = standard('#d5dae3', 0.55, 0.04);
const tyre = standard('#111215', 0.92);
const coneOrange = standard('#d9692a', 0.6);
const figureGrey = standard('#8d96a6', 0.7);
const floorGraphite = standard('#2b2e35', 0.38, 0.45);
const glassShell = standard('#b8ccfa', 0.04, 0, { transparent: true, opacity: 0.15, depthWrite: false });
const blue = glow('#58a6ff');
const violet = glow('#a98bff');
const coreLight = glow('#8fd0ff');
const warm = glow('#ff9a5a');
const packet = glow('#d6ecff');
const sweep = new MeshBasicMaterial({
  color: new Color('#5fa8ff'),
  transparent: true,
  opacity: 0.2,
  side: DoubleSide,
  depthWrite: false,
  toneMapped: false,
});
const scanBand = new MeshBasicMaterial({
  color: new Color('#b49cff'),
  transparent: true,
  opacity: 0.45,
  side: DoubleSide,
  depthWrite: false,
  toneMapped: false,
});
const frustum = new MeshBasicMaterial({ color: new Color('#a98bff'), wireframe: true, transparent: true, opacity: 0.35, toneMapped: false });
const landmarkLines = new LineBasicMaterial({ color: new Color('#b9a6ff'), transparent: true, opacity: 0.85, toneMapped: false });
const landmarkPoints = new PointsMaterial({ color: new Color('#e4dcff'), size: 0.022, toneMapped: false });
const boxEdges = new LineBasicMaterial({ color: new Color('#a98bff'), toneMapped: false });

// ── Canvas textures ────────────────────────────────────────────────────────────────────────

/** A small deterministic random source, so the textures look the same on every visit. */
function seeded(seed: number) {
  let state = seed >>> 0;
  return () => {
    state = (state * 1664525 + 1013904223) >>> 0;
    return state / 2 ** 32;
  };
}

/** A canvas texture drawn once in the browser and released with the room. */
function useCanvasTexture(
  width: number,
  height: number,
  draw: (context: CanvasRenderingContext2D, width: number, height: number) => void,
  repeat = false,
) {
  const texture = useMemo(() => {
    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    const context = canvas.getContext('2d');
    if (context) draw(context, width, height);
    const result = new CanvasTexture(canvas);
    result.colorSpace = SRGBColorSpace;
    result.anisotropy = 4;
    if (repeat) {
      result.wrapS = RepeatWrapping;
      result.wrapT = RepeatWrapping;
    }
    return result;
    // The draw functions are module-level constants; size alone identifies the texture.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [width, height, repeat]);
  useEffect(() => () => texture.dispose(), [texture]);
  return texture;
}

/*
 * Three.js objects are mutable by design. These helpers make the few per-frame or post-load
 * changes explicit, outside the components, so React's compiler rules stay satisfied.
 */
function redrawLabel(texture: CanvasTexture, lines: readonly LabelLine[]) {
  drawLabel(texture.image as HTMLCanvasElement, lines);
  texture.needsUpdate = true;
}

function setGlow(material: MeshStandardMaterial | MeshBasicMaterial, value: number) {
  if (material instanceof MeshStandardMaterial) material.emissiveIntensity = value;
  else material.opacity = value;
}

/** Fine circuit traces with solder pads, white on black: used as an emissive map. */
function drawCircuit(context: CanvasRenderingContext2D, width: number, height: number) {
  const random = seeded(46);
  context.fillStyle = '#000';
  context.fillRect(0, 0, width, height);
  context.lineCap = 'square';
  for (let trace = 0; trace < 46; trace += 1) {
    let x = Math.round(random() * 32) * 16;
    let y = Math.round(random() * 32) * 16;
    const bright = random() > 0.7;
    context.strokeStyle = bright ? 'rgba(255,255,255,0.95)' : 'rgba(255,255,255,0.35)';
    context.lineWidth = bright ? 2.2 : 1.4;
    context.beginPath();
    context.moveTo(x, y);
    for (let leg = 0; leg < 4; leg += 1) {
      const length = (2 + Math.floor(random() * 6)) * 16;
      const direction = Math.floor(random() * 4);
      if (direction === 0) x += length;
      else if (direction === 1) x -= length;
      else if (direction === 2) y += length;
      else { x += length * 0.7; y += length * 0.7; }
      context.lineTo(x, y);
    }
    context.stroke();
    context.fillStyle = context.strokeStyle;
    context.beginPath();
    context.arc(x, y, bright ? 4 : 3, 0, Math.PI * 2);
    context.fill();
  }
}

/** A rack's front: server units with vents, as a colour map. */
function drawRackFront(context: CanvasRenderingContext2D, width: number, height: number) {
  context.fillStyle = '#1b1e25';
  context.fillRect(0, 0, width, height);
  const unit = height / 16;
  for (let row = 0; row < 16; row += 1) {
    const y = row * unit;
    context.fillStyle = row % 4 === 0 ? '#2b3039' : '#23272f';
    context.fillRect(4, y + 2, width - 8, unit - 4);
    context.fillStyle = '#121419';
    for (let slot = 0; slot < 7; slot += 1) context.fillRect(width * 0.42 + slot * 9, y + unit * 0.35, 5, unit * 0.3);
  }
}

/** The same rack's status lights, white on black: used as an emissive map so only the LEDs glow. */
function drawRackLights(context: CanvasRenderingContext2D, width: number, height: number) {
  const random = seeded(2026);
  context.fillStyle = '#000';
  context.fillRect(0, 0, width, height);
  const unit = height / 16;
  for (let row = 0; row < 16; row += 1) {
    const y = row * unit + unit * 0.4;
    for (let led = 0; led < 3; led += 1) {
      const on = random();
      if (on < 0.25) continue;
      context.fillStyle = on > 0.93 ? '#ffb36b' : on > 0.6 ? '#7fffc0' : '#6fb6ff';
      context.fillRect(10 + led * 10, y, 6, 4);
    }
    context.fillStyle = 'rgba(120,180,255,0.6)';
    context.fillRect(width - 22, y, 12, 3);
  }
}

/** A generic early touchscreen home screen: a grid of rounded app tiles and a dock. No logos. */
function drawHomeScreen(context: CanvasRenderingContext2D, width: number, height: number) {
  const gradient = context.createLinearGradient(0, 0, 0, height);
  gradient.addColorStop(0, '#0d1a3a');
  gradient.addColorStop(1, '#1d0f33');
  context.fillStyle = gradient;
  context.fillRect(0, 0, width, height);
  context.fillStyle = 'rgba(255,255,255,0.8)';
  context.fillRect(width * 0.42, 8, width * 0.16, 6);
  const colours = ['#4fa3ff', '#7fd67a', '#f2b64a', '#e96a6a', '#9d7bff', '#46c7c2', '#f07fb6', '#c9d2e0'];
  const size = width * 0.17;
  const gap = (width - size * 4) / 5;
  const tile = (x: number, y: number, colour: string) => {
    context.fillStyle = colour;
    context.beginPath();
    context.roundRect(x, y, size, size, size * 0.22);
    context.fill();
  };
  for (let row = 0; row < 4; row += 1) {
    for (let column = 0; column < 4; column += 1) {
      tile(gap + column * (size + gap), 30 + row * (size + gap * 1.4), colours[(row * 4 + column * 3) % colours.length]);
    }
  }
  context.fillStyle = 'rgba(255,255,255,0.14)';
  context.fillRect(0, height - size - gap * 2, width, size + gap * 2);
  for (let column = 0; column < 4; column += 1) tile(gap + column * (size + gap), height - size - gap, colours[(column * 2 + 1) % colours.length]);
}

// ── Text in the room ───────────────────────────────────────────────────────────────────────

interface LabelLine {
  text: string;
  /** Cap height in canvas pixels; the canvas has 320 px per metre. */
  px: number;
  weight?: number;
  serif?: boolean;
  colour?: string;
  tracking?: number;
}

const PX_PER_METRE = 320;

function serifFamily() {
  const root = getComputedStyle(document.body).getPropertyValue('--font-museum-serif').trim()
    || getComputedStyle(document.documentElement).getPropertyValue('--font-museum-serif').trim();
  return root ? `${root}, Georgia, serif` : 'Georgia, "Times New Roman", serif';
}

function drawLabel(canvas: HTMLCanvasElement, lines: readonly LabelLine[]) {
  const context = canvas.getContext('2d');
  if (!context) return;
  context.clearRect(0, 0, canvas.width, canvas.height);
  context.textAlign = 'center';
  context.textBaseline = 'middle';
  const serif = serifFamily();
  const sans = 'system-ui, "Segoe UI", Roboto, Arial, sans-serif';
  const total = lines.reduce((sum, line) => sum + line.px * 1.45, 0);
  let y = (canvas.height - total) / 2;
  for (const line of lines) {
    y += line.px * 0.725;
    context.font = `${line.weight ?? 500} ${line.px}px ${line.serif ? serif : sans}`;
    if ('letterSpacing' in context) context.letterSpacing = `${line.tracking ?? 0}px`;
    context.fillStyle = line.colour ?? '#e8ecf7';
    context.fillText(line.text, canvas.width / 2, y, canvas.width - 24);
    y += line.px * 0.725;
  }
}

/**
 * Flat text facing local +z: plaques, signs and inscriptions. Every text is also available to
 * assistive technology through the room's exhibit descriptions and introduction.
 */
function Label({ lines, size, position, rotation }: { lines: readonly LabelLine[]; size: [number, number]; position?: Vec3; rotation?: Vec3 }) {
  const invalidate = useThree((state) => state.invalidate);
  const [width, height] = size;
  const key = JSON.stringify(lines);
  const texture = useMemo(() => {
    const canvas = document.createElement('canvas');
    canvas.width = Math.round(width * PX_PER_METRE);
    canvas.height = Math.round(height * PX_PER_METRE);
    const result = new CanvasTexture(canvas);
    result.colorSpace = SRGBColorSpace;
    result.anisotropy = 4;
    return result;
  }, [width, height]);
  useEffect(() => {
    const status = { live: true };
    const draw = () => {
      if (!status.live) return;
      redrawLabel(texture, JSON.parse(key) as LabelLine[]);
      invalidate();
    };
    draw();
    // Redraw once the museum's serif has loaded.
    document.fonts?.ready.then(draw).catch(() => undefined);
    return () => {
      status.live = false;
    };
  }, [texture, key, invalidate]);
  useEffect(() => () => texture.dispose(), [texture]);
  return (
    <mesh position={position} rotation={rotation} renderOrder={2}>
      <planeGeometry args={size} />
      <meshBasicMaterial map={texture} transparent depthWrite={false} toneMapped={false} />
    </mesh>
  );
}

/** A slanted graphite lectern carrying an exhibit's number, title and period. */
function Lectern({ id, position, rotation = 0 }: { id: ExhibitId; position: Vec3; rotation?: number }) {
  const exhibit = technologyExhibits.find((entry) => entry.id === id);
  if (!exhibit) return null;
  return (
    <group position={position} rotation-y={rotation}>
      <Block position={[0, 0.45, 0]} size={[0.12, 0.9, 0.12]} material={steel} />
      <Block position={[0, 0.03, 0]} size={[0.5, 0.06, 0.36]} material={graphiteDeep} />
      <group position={[0, 0.98, 0]} rotation-x={-0.55}>
        <Block position={[0, 0, 0]} size={[0.86, 0.04, 0.5]} material={graphite} />
        <Block position={[0, -0.005, 0.255]} size={[0.86, 0.05, 0.012]} material={bronze} />
        <Label
          size={[0.8, 0.44]}
          position={[0, 0.022, 0]}
          rotation={[-Math.PI / 2, 0, 0]}
          lines={[
            { text: `${exhibit.id} · ${exhibit.period}`, px: 26, weight: 650, colour: '#8fb8ff', tracking: 4 },
            { text: exhibit.title, px: 46, serif: true },
          ]}
        />
      </group>
    </group>
  );
}

/**
 * Floor-level pieces skip raycasting, so the walkthrough's floor clicks pass through them: the
 * scene ignores a floor click when any room contents sit in front of the floor under the pointer.
 */
const passThrough = () => undefined;

// ── Shapes ─────────────────────────────────────────────────────────────────────────────────

const UP = new Vector3(0, 1, 0);

/** A cylinder from one point to another: pipes, cables and busbars. */
function Strut({ from, to, radius, material }: { from: Vec3; to: Vec3; radius: number; material: Material }) {
  const start = new Vector3(...from);
  const direction = new Vector3(...to).sub(start);
  const length = direction.length();
  const quaternion = new Quaternion().setFromUnitVectors(UP, direction.clone().normalize());
  const middle = start.addScaledVector(direction, 0.5);
  return (
    <mesh position={middle.toArray() as Vec3} quaternion={quaternion} material={material}>
      <cylinderGeometry args={[radius, radius, length, 14]} />
    </mesh>
  );
}

/** A thin glowing line flush with the floor, from one floor point to another. */
function Inlay({ from, to, material = blue }: { from: [number, number]; to: [number, number]; material?: Material }) {
  const dx = to[0] - from[0];
  const dz = to[1] - from[1];
  return (
    <mesh
      position={[(from[0] + to[0]) / 2, 0.007, (from[1] + to[1]) / 2]}
      rotation={[0, Math.atan2(dx, dz), 0]}
      scale={[0.045, 0.008, Math.hypot(dx, dz)]}
      material={material}
      raycast={passThrough}
    >
      <boxGeometry />
    </mesh>
  );
}

/** Where a straight line from `point` toward the Core meets the Core platform's rim. */
function rimPoint([x, z]: [number, number], inset = 0): [number, number] {
  const dx = x - CORE[0];
  const dz = z - CORE[2];
  const length = Math.hypot(dx, dz);
  const radius = PLATFORM_RADIUS - inset;
  return [CORE[0] + (dx / length) * radius, CORE[2] + (dz / length) * radius];
}

/** Floor points where each exhibit's data line starts. */
const FEEDS: [number, number][] = [
  [-4.6, -0.6],
  [4.6, -0.6],
  [-2.85, -5.7],
];

// ── Architecture ───────────────────────────────────────────────────────────────────────────

/** Graphite cladding with glowing circuit traces, a bronze rail and an LED skirting line. */
function CircuitCladding() {
  const circuit = useCanvasTexture(512, 512, drawCircuit, true);
  const material = useMemo(() => {
    return new MeshStandardMaterial({
      color: '#1f2229',
      roughness: 0.5,
      metalness: 0.55,
      emissive: new Color('#4d7dff'),
      emissiveMap: circuit,
      emissiveIntensity: 0.55,
    });
  }, [circuit]);
  useEffect(() => () => material.dispose(), [material]);

  const half = SIZE.depth / 2;
  const doorEdge = 0.85;
  // Side-wall runs avoid the doorway at DOOR_OFFSET; the back wall is one run.
  const runs: { wall: 'left' | 'right' | 'back'; from: number; to: number }[] = [
    { wall: 'left', from: -half + 0.3, to: DOOR_OFFSET - doorEdge - 0.1 },
    { wall: 'left', from: DOOR_OFFSET + doorEdge + 0.1, to: half - 0.3 },
    { wall: 'right', from: -half + 0.3, to: DOOR_OFFSET - doorEdge - 0.1 },
    { wall: 'right', from: DOOR_OFFSET + doorEdge + 0.1, to: half - 0.3 },
    { wall: 'back', from: -SIZE.width / 2 + 0.3, to: SIZE.width / 2 - 0.3 },
  ];
  const panelHeight = 3;

  return (
    <>
      {runs.map((run) => {
        const length = run.to - run.from;
        const mount = wallMount(SIZE, run.wall, { along: (run.from + run.to) / 2, height: 0, inset: 0.06 });
        return (
          <group key={`${run.wall}${run.from}`} position={mount.position} rotation={mount.rotation}>
            <CladdingPanel length={length} height={panelHeight} material={material} />
            <Block position={[0, panelHeight + 0.06, 0.03]} size={[length, 0.08, 0.06]} material={bronze} />
            <Block position={[0, 0.1, 0.04]} size={[length, 0.025, 0.02]} material={blue} shadows={false} />
          </group>
        );
      })}
    </>
  );
}

/** One cladding panel, with UVs in units of 3.2 m so the circuit keeps its scale. */
function CladdingPanel({ length, height, material }: { length: number; height: number; material: Material }) {
  const geometry = useMemo(() => {
    const plane = new PlaneGeometry(length, height);
    const uv = plane.getAttribute('uv');
    for (let index = 0; index < uv.count; index += 1) uv.setXY(index, (uv.getX(index) * length) / 3.2, (uv.getY(index) * height) / 3.2);
    return plane;
  }, [length, height]);
  useEffect(() => () => geometry.dispose(), [geometry]);
  return <mesh geometry={geometry} material={material} position={[0, height / 2 + 0.15, 0]} receiveShadow />;
}

/** The room's title over the Core, and the final reflection over the entrance. */
function Inscriptions() {
  const title = wallMount(SIZE, 'back', { along: 0, height: 4.55, inset: 0.05 });
  const reflection = wallMount(SIZE, 'front', { along: 0, height: 4.2, inset: 0.05 });
  const sentences = technologyReflection.split(/(?<=\.)\s+/);
  return (
    <>
      <Label
        size={[7, 0.85]}
        position={title.position}
        rotation={title.rotation}
        lines={[
          { text: 'GALLERY 04 · TECHNOLOGY', px: 40, weight: 650, colour: '#8fb8ff', tracking: 14 },
          { text: 'The Innovation Engine', px: 112, serif: true, colour: '#f1ebdd' },
        ]}
      />
      <Label
        size={[9, 1]}
        position={reflection.position}
        rotation={reflection.rotation}
        lines={sentences.map((text) => ({ text, px: 82, serif: true, colour: '#f1ebdd' }))}
      />
    </>
  );
}

// ── T1: the Computing Core ─────────────────────────────────────────────────────────────────

const RACK_SIZE: Vec3 = [0.8, 2.6, 1];
/** Rack bearings around the Core, in radians from +z; the two facing the entrance are left out. */
const RACK_ANGLES = Array.from({ length: 10 }, (_, index) => (index * Math.PI) / 5 + Math.PI / 10).filter(
  (angle) => Math.abs(Math.atan2(Math.sin(angle), Math.cos(angle))) > 0.6,
);

function ComputingCore() {
  const { quality } = useRoom();
  const front = useCanvasTexture(128, 384, drawRackFront);
  const lights = useCanvasTexture(128, 384, drawRackLights);
  const rackFace = useMemo(
    () => new MeshStandardMaterial({ map: front, emissive: new Color('#ffffff'), emissiveMap: lights, emissiveIntensity: 1.4, roughness: 0.55, metalness: 0.4 }),
    [front, lights],
  );
  useEffect(() => () => rackFace.dispose(), [rackFace]);

  // The status lights breathe slowly; under reduced motion they simply stay on.
  useRoomFrame(({ clock }) => {
    setGlow(rackFace, 1.15 + Math.sin(clock.elapsedTime * 2.1) * 0.3);
  });

  const [cx, , cz] = CORE;
  return (
    <group>
      {/* Platform and glowing rim. */}
      <mesh position={[cx, 0.03, cz]} material={graphiteDeep} receiveShadow raycast={passThrough}>
        <cylinderGeometry args={[PLATFORM_RADIUS, PLATFORM_RADIUS + 0.05, 0.06, 64]} />
      </mesh>
      <mesh position={[cx, 0.065, cz]} rotation-x={-Math.PI / 2} material={blue} raycast={passThrough}>
        <ringGeometry args={[PLATFORM_RADIUS - 0.06, PLATFORM_RADIUS - 0.02, 96]} />
      </mesh>

      {/* Server racks, fronts facing out, a gap toward the entrance to see the column inside. */}
      {RACK_ANGLES.map((angle) => (
        <group key={angle} position={[cx + Math.sin(angle) * RACK_RADIUS, 0.06, cz + Math.cos(angle) * RACK_RADIUS]} rotation-y={angle}>
          <Block position={[0, RACK_SIZE[1] / 2, 0]} size={RACK_SIZE} material={graphite} cast />
          <mesh position={[0, RACK_SIZE[1] / 2, RACK_SIZE[2] / 2 + 0.004]} material={rackFace}>
            <planeGeometry args={[RACK_SIZE[0] - 0.08, RACK_SIZE[1] - 0.12]} />
          </mesh>
          <Block position={[0, RACK_SIZE[1] + 0.03, 0]} size={[RACK_SIZE[0] + 0.04, 0.06, RACK_SIZE[2] + 0.04]} material={bronze} />
          {/* Cold aisle glow along the base. */}
          <Block position={[0, 0.05, RACK_SIZE[2] / 2 + 0.02]} size={[RACK_SIZE[0], 0.02, 0.02]} material={blue} shadows={false} />
        </group>
      ))}

      {/* The coolant column, floor to ceiling, with its bright core. */}
      <mesh position={[cx, SIZE.height / 2, cz]} material={glassShell}>
        <cylinderGeometry args={[0.6, 0.6, SIZE.height, 40, 1, true]} />
      </mesh>
      <mesh position={[cx, SIZE.height / 2, cz]} material={coreLight}>
        <cylinderGeometry args={[0.13, 0.13, SIZE.height, 20]} />
      </mesh>
      {[0.35, 2.9, SIZE.height - 0.35].map((y) => (
        <mesh key={y} position={[cx, y, cz]} rotation-x={Math.PI / 2} material={steel}>
          <torusGeometry args={[0.62, 0.045, 10, 48]} />
        </mesh>
      ))}

      {/* Overhead cable ring with its data light, and spokes to the column. */}
      <mesh position={[cx, 3.45, cz]} rotation-x={Math.PI / 2} material={steel}>
        <torusGeometry args={[RACK_RADIUS, 0.07, 10, 96]} />
      </mesh>
      <mesh position={[cx, 3.36, cz]} rotation-x={Math.PI / 2} material={violet}>
        <torusGeometry args={[RACK_RADIUS, 0.018, 6, 96]} />
      </mesh>
      {[0, 1, 2, 3].map((index) => {
        const angle = (index * Math.PI) / 2 + Math.PI / 4;
        return (
          <Strut
            key={index}
            from={[cx + Math.sin(angle) * 0.6, 3.45, cz + Math.cos(angle) * 0.6]}
            to={[cx + Math.sin(angle) * RACK_RADIUS, 3.45, cz + Math.cos(angle) * RACK_RADIUS]}
            radius={0.035}
            material={steel}
          />
        );
      })}

      <CoolingAndPower />
      <DataPackets />

      {quality === 'full' && <pointLight position={[cx, 2.4, cz]} color="#6fb4ff" intensity={7} distance={9} decay={2} />}
    </group>
  );
}

/** The chiller and switchgear that keep the Core running, piped and wired into it. */
function CoolingAndPower() {
  const [chillerX, , chillerZ] = POSITIONS.chiller;
  const [powerX, , powerZ] = POSITIONS.power;
  const [inletX, inletZ] = rimPoint([chillerX, chillerZ], 0.4);
  return (
    <group>
      {/* Chiller with two fans on top. */}
      <Block position={[chillerX, 0.95, chillerZ]} size={[2.6, 1.9, 1.3]} material={graphite} cast />
      <Block position={[chillerX, 1.92, chillerZ]} size={[2.66, 0.05, 1.36]} material={bronze} />
      {[-0.62, 0.62].map((offset) => (
        <group key={offset} position={[chillerX + offset, 1.96, chillerZ]}>
          <mesh material={graphiteDeep}>
            <cylinderGeometry args={[0.46, 0.46, 0.04, 32]} />
          </mesh>
          <mesh position={[0, 0.025, 0]} rotation-x={-Math.PI / 2} material={steel}>
            <ringGeometry args={[0.38, 0.46, 32]} />
          </mesh>
        </group>
      ))}
      <Label
        size={[1.6, 0.34]}
        position={[chillerX, 1.45, chillerZ + 0.66]}
        lines={[{ text: 'COOLING PLANT', px: 44, weight: 650, colour: '#8fb8ff', tracking: 10 }]}
      />
      {/* Supply (cold, blue) and return (warm, amber) lines into the Core. */}
      <Strut from={[chillerX - 1.3, 0.22, chillerZ + 0.3]} to={[inletX, 0.22, inletZ]} radius={0.075} material={steel} />
      <Strut from={[chillerX - 1.3, 0.22, chillerZ + 0.3]} to={[inletX, 0.22, inletZ]} radius={0.08} material={blue} />
      <Strut from={[chillerX - 1.3, 0.44, chillerZ - 0.1]} to={[inletX + 0.25, 0.44, inletZ - 0.25]} radius={0.075} material={warm} />

      {/* Switchgear, with a bronze busbar climbing to the cable ring. */}
      <Block position={[powerX, 1.2, powerZ]} size={[1.5, 2.4, 0.7]} material={graphite} cast />
      {[-0.36, 0.36].map((offset) => (
        <Block key={offset} position={[powerX + offset, 1.3, powerZ + 0.36]} size={[0.62, 1.9, 0.02]} material={graphiteDeep} />
      ))}
      <Block position={[powerX, 2.25, powerZ + 0.37]} size={[1.2, 0.04, 0.02]} material={warm} shadows={false} />
      <Label
        size={[1.3, 0.28]}
        position={[powerX, 1.85, powerZ + 0.38]}
        lines={[{ text: 'GRID POWER', px: 40, weight: 650, colour: '#ffc08a', tracking: 10 }]}
      />
      <Strut from={[powerX, 2.4, powerZ]} to={[powerX, 3.45, powerZ]} radius={0.06} material={bronze} />
      <Strut
        from={[powerX, 3.45, powerZ]}
        to={[CORE[0] + Math.sin(2.6) * RACK_RADIUS, 3.45, CORE[2] + Math.cos(2.6) * RACK_RADIUS]}
        radius={0.06}
        material={bronze}
      />
    </group>
  );
}

const PACKETS_PER_FEED = 4;
const COLUMN_PACKETS = 7;
const PACKET_COUNT = FEEDS.length * PACKETS_PER_FEED + COLUMN_PACKETS;

/** Light pulses running along the floor lines into the Core, then up its column. */
function DataPackets() {
  const mesh = useRef<InstancedMesh>(null);
  const dummy = useMemo(() => new Object3D(), []);
  const paths = useMemo(() => FEEDS.map((start) => ({ start, end: rimPoint(start, 0.3) })), []);

  const place = useMemo(() => (time: number) => {
    const instanced = mesh.current;
    if (!instanced) return;
    let index = 0;
    for (const { start, end } of paths) {
      for (let packetIndex = 0; packetIndex < PACKETS_PER_FEED; packetIndex += 1) {
        const t = (time * 0.22 + packetIndex / PACKETS_PER_FEED) % 1;
        dummy.position.set(start[0] + (end[0] - start[0]) * t, 0.05, start[1] + (end[1] - start[1]) * t);
        dummy.scale.setScalar(1);
        dummy.updateMatrix();
        instanced.setMatrixAt(index, dummy.matrix);
        index += 1;
      }
    }
    for (let packetIndex = 0; packetIndex < COLUMN_PACKETS; packetIndex += 1) {
      const t = (time * 0.16 + packetIndex / COLUMN_PACKETS) % 1;
      dummy.position.set(CORE[0], 0.3 + t * (SIZE.height - 0.6), CORE[2]);
      dummy.scale.setScalar(1.6);
      dummy.updateMatrix();
      instanced.setMatrixAt(index, dummy.matrix);
      index += 1;
    }
    instanced.instanceMatrix.needsUpdate = true;
  }, [dummy, paths]);

  useLayoutEffect(() => place(0), [place]);
  useRoomFrame(({ clock }) => place(clock.elapsedTime));

  return (
    <>
      {paths.map(({ start, end }) => (
        <Inlay key={start.join()} from={start} to={end} />
      ))}
      <instancedMesh ref={mesh} args={[undefined, packet, PACKET_COUNT]} frustumCulled={false} raycast={passThrough}>
        <sphereGeometry args={[0.055, 12, 8]} />
      </instancedMesh>
    </>
  );
}

// ── T2: Smartphones ────────────────────────────────────────────────────────────────────────

/** The enlarged first-generation smartphone, about eight times life size, on a bronze easel. */
function Smartphone() {
  const screen = useCanvasTexture(240, 360, drawHomeScreen);
  const display = useMemo(() => new MeshBasicMaterial({ map: screen, toneMapped: false }), [screen]);
  useEffect(() => () => display.dispose(), [display]);
  const [x, , z] = POSITIONS.phone;
  return (
    <group position={[x, 0, z]}>
      <Plinth size={[1.3, 0.95, 1]} />
      <group position={[0, 0.95, 0]} rotation-y={0.94}>
        <Block position={[0, 0.03, 0.05]} size={[0.62, 0.06, 0.34]} material={bronze} cast />
        <group position={[0, 0.55, -0.02]} rotation-x={-0.1}>
          <RoundedBox args={[0.49, 0.92, 0.09]} radius={0.06} smoothness={4} material={steel} castShadow />
          <RoundedBox args={[0.47, 0.9, 0.012]} radius={0.05} smoothness={4} position={[0, 0, 0.04]} material={blackGlass} />
          <mesh position={[0, 0.03, 0.0475]} material={display}>
            <planeGeometry args={[0.4, 0.6]} />
          </mesh>
          <mesh position={[0, -0.37, 0.0475]} material={graphite}>
            <circleGeometry args={[0.04, 32]} />
          </mesh>
          <mesh position={[0, -0.37, 0.048]} material={steel}>
            <ringGeometry args={[0.032, 0.04, 32]} />
          </mesh>
          <Block position={[0, 0.39, 0.047]} size={[0.08, 0.012, 0.002]} material={graphite} />
        </group>
      </group>
      <DeviceTimeline />
    </group>
  );
}

const TIMELINE = [
  { era: 'Before 2007', size: [0.11, 0.25, 0.05] as Vec3, screen: [0.08, 0.07] as [number, number], keypad: true },
  { era: '2007', size: [0.13, 0.25, 0.025] as Vec3, screen: [0.1, 0.15] as [number, number], keypad: false },
  { era: '2010s', size: [0.14, 0.29, 0.02] as Vec3, screen: [0.12, 0.21] as [number, number], keypad: false },
  { era: '2020s', size: [0.16, 0.33, 0.018] as Vec3, screen: [0.15, 0.31] as [number, number], keypad: false },
];

/** A glass shelf on the left wall: four generic phones in chronological order, left to right. */
function DeviceTimeline() {
  // Mounted in the T2 group's frame, which sits at POSITIONS.phone; convert the wall mount back.
  const mount = wallMount(SIZE, 'left', { along: POSITIONS.phone[2], height: 1.3, inset: 0.32 });
  const position: Vec3 = [mount.position[0] - POSITIONS.phone[0], mount.position[1], mount.position[2] - POSITIONS.phone[2]];
  return (
    <group position={position} rotation={mount.rotation}>
      <Block position={[0, 0, 0]} size={[2.6, 0.04, 0.5]} material={glassShell} />
      <Block position={[0, -0.02, 0.25]} size={[2.6, 0.06, 0.02]} material={bronze} />
      <Block position={[0, -0.055, 0.262]} size={[2.6, 0.012, 0.006]} material={blue} shadows={false} />
      {TIMELINE.map((device, index) => {
        const x = -0.96 + index * 0.64;
        return (
          <group key={device.era} position={[x, 0.02, 0]}>
            <RoundedBox
              args={device.size}
              radius={Math.min(device.size[2] / 2.2, 0.02)}
              smoothness={3}
              position={[0, device.size[1] / 2, 0]}
              rotation-x={-0.08}
              material={device.keypad ? graphite : steel}
            />
            <mesh position={[0, device.keypad ? device.size[1] * 0.68 : device.size[1] / 2, device.size[2] / 2 + 0.003]} rotation-x={-0.08} material={device.keypad ? blue : blackGlass}>
              <planeGeometry args={device.screen} />
            </mesh>
            {device.keypad && (
              <Block position={[0, device.size[1] * 0.27, device.size[2] / 2 + 0.002]} size={[0.08, 0.09, 0.004]} material={steel} />
            )}
            <Label size={[0.6, 0.12]} position={[0, -0.03, 0.263]} lines={[{ text: device.era, px: 26, weight: 650, colour: '#cdd7f0', tracking: 3 }]} />
          </group>
        );
      })}
      <Label
        size={[2.4, 0.3]}
        position={[0, 0.78, -0.2]}
        lines={[{ text: 'From keypad to touchscreen', px: 56, serif: true, colour: '#f1ebdd' }]}
      />
    </group>
  );
}

// ── T3: Facial recognition (synthetic) ─────────────────────────────────────────────────────

const HEAD_RADII: Vec3 = [0.24, 0.32, 0.27];
const HEAD_CENTRE: Vec3 = [0, 1.47, 0];

/** A point on the front of the head from face coordinates u (left–right) and v (down–up), −1…1. */
function facePoint(u: number, v: number): Vec3 {
  const x = u * 0.74;
  const y = v * 0.84;
  const z = Math.sqrt(Math.max(0.04, 1 - x * x - y * y));
  return [x * HEAD_RADII[0] * 1.02, y * HEAD_RADII[1] * 1.02, z * HEAD_RADII[2] * 1.02];
}

function contour(cx: number, cy: number, rx: number, ry: number, count: number): [number, number][] {
  return Array.from({ length: count }, (_, index) => {
    const angle = (index / count) * Math.PI * 2;
    return [cx + Math.cos(angle) * rx, cy + Math.sin(angle) * ry];
  });
}

/** Landmarks of a fictional face, as a recognition system measures them: points and their links. */
function landmarkGeometry() {
  const features: { points: [number, number][]; closed: boolean }[] = [
    { points: contour(-0.36, 0.2, 0.14, 0.055, 8), closed: true },
    { points: contour(0.36, 0.2, 0.14, 0.055, 8), closed: true },
    { points: [[-0.58, 0.38], [-0.44, 0.43], [-0.3, 0.43], [-0.16, 0.38]], closed: false },
    { points: [[0.16, 0.38], [0.3, 0.43], [0.44, 0.43], [0.58, 0.38]], closed: false },
    { points: [[0, 0.3], [0, 0.12], [0, -0.06], [-0.13, -0.2], [0, -0.24], [0.13, -0.2], [0, -0.06]], closed: false },
    { points: contour(0, -0.48, 0.26, 0.075, 10), closed: true },
    {
      points: Array.from({ length: 13 }, (_, index) => {
        const angle = Math.PI * (1.05 + (index / 12) * 0.9);
        return [Math.cos(angle) * 0.86, 0.1 + Math.sin(angle) * 1.0];
      }),
      closed: false,
    },
  ];
  // Cross-links: the measured distances between features.
  const links: [number, number][][] = [
    [[-0.36, 0.2], [0, -0.24]],
    [[0.36, 0.2], [0, -0.24]],
    [[-0.36, 0.2], [0.36, 0.2]],
    [[-0.26, -0.48], [0, -0.24]],
    [[0.26, -0.48], [0, -0.24]],
    [[-0.36, 0.2], [-0.26, -0.48]],
    [[0.36, 0.2], [0.26, -0.48]],
  ];

  const points: number[] = [];
  const segments: number[] = [];
  for (const feature of features) {
    const mapped = feature.points.map(([u, v]) => facePoint(u, v));
    for (const point of mapped) points.push(...point);
    const ends = feature.closed ? mapped.length : mapped.length - 1;
    for (let index = 0; index < ends; index += 1) segments.push(...mapped[index], ...mapped[(index + 1) % mapped.length]);
  }
  for (const [a, b] of links) segments.push(...facePoint(...a), ...facePoint(...b));

  const pointGeometry = new BufferGeometry();
  pointGeometry.setAttribute('position', new Float32BufferAttribute(points, 3));
  const lineGeometry = new BufferGeometry();
  lineGeometry.setAttribute('position', new Float32BufferAttribute(segments, 3));
  return { pointGeometry, lineGeometry };
}

function FaceScanner() {
  const { quality } = useRoom();
  const band = useRef<Mesh>(null);
  const { pointGeometry, lineGeometry } = useMemo(() => landmarkGeometry(), []);
  useEffect(() => () => {
    pointGeometry.dispose();
    lineGeometry.dispose();
  }, [pointGeometry, lineGeometry]);

  // The scan band sweeps up and down the face; under reduced motion it rests across the eyes.
  useRoomFrame(({ clock }) => {
    if (band.current) band.current.position.y = HEAD_CENTRE[1] + Math.sin(clock.elapsedTime * 1.3) * HEAD_RADII[1] * 0.85;
  });

  // The camera on its pole looks at the face; the frustum runs from the lens to the face.
  const lens: Vec3 = [0.62, 1.95, 0.7];
  const target = new Vector3(...HEAD_CENTRE).add(new Vector3(0, 0, 0.1));
  const toFace = target.clone().sub(new Vector3(...lens));
  const distance = toFace.length();
  const aim = new Quaternion().setFromUnitVectors(new Vector3(0, -1, 0), toFace.clone().normalize());
  const cameraYaw = Math.atan2(-toFace.x, -toFace.z);
  const cameraPitch = Math.atan2(toFace.y, Math.hypot(toFace.x, toFace.z));
  const frustumCentre = new Vector3(...lens).addScaledVector(toFace, 0.5);

  const [x, , z] = POSITIONS.face;
  return (
    <group position={[x, 0, z]} rotation-y={-0.94}>
      <Plinth size={[1.3, 0.95, 1]} />
      {/* The synthetic bust: matte, featureless, measured. */}
      <mesh position={[0, 1.04, 0]} scale={[0.42, 0.14, 0.24]} material={mannequin} castShadow>
        <sphereGeometry args={[1, 32, 16]} />
      </mesh>
      <mesh position={[0, 1.13, 0]} material={mannequin}>
        <cylinderGeometry args={[0.09, 0.11, 0.22, 20]} />
      </mesh>
      <mesh position={HEAD_CENTRE} scale={HEAD_RADII} material={mannequin} castShadow>
        <sphereGeometry args={[1, 40, 28]} />
      </mesh>
      <group position={HEAD_CENTRE}>
        <lineSegments geometry={lineGeometry} material={landmarkLines} />
        <points geometry={pointGeometry} material={landmarkPoints} />
      </group>
      <mesh ref={band} position={[0, HEAD_CENTRE[1] + 0.08, 0]} material={scanBand}>
        <cylinderGeometry args={[HEAD_RADII[2] + 0.03, HEAD_RADII[2] + 0.03, 0.012, 40, 1, true]} />
      </mesh>

      {/* Camera on a steel pole beside the plinth. */}
      <Strut from={[lens[0], 0, lens[2]]} to={[lens[0], lens[1] - 0.1, lens[2]]} radius={0.03} material={steel} />
      <Block position={[lens[0], 0.02, lens[2]]} size={[0.34, 0.04, 0.34]} material={graphiteDeep} />
      <group position={lens} rotation={[cameraPitch, cameraYaw, 0, 'YXZ']}>
        <Block position={[0, 0, 0.1]} size={[0.16, 0.14, 0.3]} material={graphite} cast />
        <mesh position={[0, 0, -0.06]} rotation-x={Math.PI / 2} material={blackGlass}>
          <cylinderGeometry args={[0.05, 0.05, 0.04, 24]} />
        </mesh>
        <mesh position={[0, 0, -0.081]} material={violet}>
          <ringGeometry args={[0.045, 0.055, 24]} />
        </mesh>
      </group>
      <mesh position={frustumCentre.toArray() as Vec3} quaternion={aim} material={frustum}>
        <coneGeometry args={[0.32, distance, 4, 1, true]} />
      </mesh>

      <Label
        size={[1.2, 0.3]}
        position={[0, 0.62, 0.505]}
        lines={[
          { text: 'SYNTHETIC FACE', px: 30, weight: 700, colour: '#c9b8ff', tracking: 6 },
          { text: 'No camera image of you is taken or stored', px: 22, colour: '#e8ecf7' },
        ]}
      />
      {quality === 'full' && <pointLight position={[0.3, 1.9, 0.9]} color="#a98bff" intensity={2.2} distance={3.5} decay={2} />}
    </group>
  );
}

// ── T4: Autonomous machines ────────────────────────────────────────────────────────────────

function edgesOf(size: Vec3) {
  const box = new BoxGeometry(...size);
  const edges = new EdgesGeometry(box);
  box.dispose();
  return edges;
}

/** A detected object, with the box the perception system draws around it. */
function Perceived({ position, size, children }: { position: Vec3; size: Vec3; children: ReactNode }) {
  const edges = useMemo(() => edgesOf(size), [size]);
  useEffect(() => () => edges.dispose(), [edges]);
  return (
    <group position={position}>
      {children}
      <lineSegments geometry={edges} material={boxEdges} position={[0, size[1] / 2, 0]} />
    </group>
  );
}

const CONE_BOX: Vec3 = [0.36, 0.5, 0.36];
const PERSON_BOX: Vec3 = [0.5, 1.25, 0.42];

function AutonomousVehicle() {
  const sweeper = useRef<Group>(null);
  const rings = useRef<(Mesh | null)[]>([]);
  const ringMaterials = useMemo(
    () => [0, 1].map(() => new MeshBasicMaterial({ color: new Color('#6fb6ff'), transparent: true, opacity: 0.5, depthWrite: false, toneMapped: false, side: DoubleSide })),
    [],
  );
  useEffect(() => () => ringMaterials.forEach((material) => material.dispose()), [ringMaterials]);

  const pose = useMemo(() => (time: number) => {
    if (sweeper.current) sweeper.current.rotation.y = -time * 1.6 + 0.6;
    rings.current.forEach((ring, index) => {
      if (!ring) return;
      const t = (time * 0.35 + index * 0.5) % 1;
      ring.scale.setScalar(0.7 + t * 1.25);
      setGlow(ringMaterials[index], 0.55 * (1 - t));
    });
  }, [ringMaterials]);
  useLayoutEffect(() => pose(0.6), [pose]);
  useRoomFrame(({ clock }) => pose(clock.elapsedTime));

  const [x, , z] = POSITIONS.vehicle;
  return (
    <group position={[x, 0, z]}>
      {/* Turntable platform with a glowing rim. */}
      <mesh position={[0, 0.04, 0]} material={graphiteDeep} receiveShadow raycast={passThrough}>
        <cylinderGeometry args={[2.05, 2.1, 0.08, 64]} />
      </mesh>
      <mesh position={[0, 0.085, 0]} rotation-x={-Math.PI / 2} material={blue} raycast={passThrough}>
        <ringGeometry args={[2.0, 2.04, 96]} />
      </mesh>

      <group position={[0, 0.08, 0]} rotation-y={0.75}>
        {/* Body, cabin, wheels and roof sensor. */}
        <RoundedBox args={[1.25, 0.55, 2.7]} radius={0.14} smoothness={4} position={[0, 0.6, 0]} material={pearl} castShadow />
        <RoundedBox args={[1.12, 0.5, 1.75]} radius={0.16} smoothness={4} position={[0, 1.05, -0.12]} material={blackGlass} castShadow />
        {[[-0.62, 0.9], [0.62, 0.9], [-0.62, -0.88], [0.62, -0.88]].map(([wx, wz]) => (
          <mesh key={`${wx}${wz}`} position={[wx, 0.3, wz]} rotation-z={Math.PI / 2} material={tyre} castShadow>
            <cylinderGeometry args={[0.3, 0.3, 0.2, 24]} />
          </mesh>
        ))}
        <Block position={[0, 0.66, 1.36]} size={[1.0, 0.05, 0.02]} material={blue} shadows={false} />
        <Block position={[0, 0.7, -1.36]} size={[1.0, 0.05, 0.02]} material={warm} shadows={false} />
        <mesh position={[0, 1.38, -0.1]} material={graphite}>
          <cylinderGeometry args={[0.13, 0.15, 0.16, 24]} />
        </mesh>
        <mesh position={[0, 1.48, -0.1]} material={violet}>
          <cylinderGeometry args={[0.1, 0.1, 0.04, 24]} />
        </mesh>
        {[-1, 1].map((side) => (
          <Block key={side} position={[side * 0.64, 0.95, 0.75]} size={[0.06, 0.08, 0.12]} material={graphite} />
        ))}
      </group>

      {/* What the vehicle perceives: a rotating lidar sweep and expanding range rings. */}
      <group ref={sweeper} position={[0, 0.1, 0]}>
        <mesh rotation-x={-Math.PI / 2} material={sweep} raycast={passThrough}>
          <ringGeometry args={[0.3, 1.98, 48, 1, 0, 0.7]} />
        </mesh>
      </group>
      {ringMaterials.map((material, index) => (
        <mesh key={index} ref={(node) => { rings.current[index] = node; }} position={[0, 0.095, 0]} rotation-x={-Math.PI / 2} material={material} raycast={passThrough}>
          <ringGeometry args={[1, 1.02, 96]} />
        </mesh>
      ))}

      <Perceived position={[1.25, 0.08, 1.05]} size={CONE_BOX}>
        <mesh position={[0, 0.22, 0]} material={coneOrange}>
          <coneGeometry args={[0.14, 0.42, 20]} />
        </mesh>
        <Block position={[0, 0.02, 0]} size={[0.32, 0.04, 0.32]} material={coneOrange} />
      </Perceived>
      <Perceived position={[-0.35, 0.08, 1.55]} size={PERSON_BOX}>
        <mesh position={[0, 0.55, 0]} material={figureGrey}>
          <capsuleGeometry args={[0.15, 0.62, 6, 14]} />
        </mesh>
        <mesh position={[0, 1.1, 0]} material={figureGrey}>
          <sphereGeometry args={[0.11, 20, 14]} />
        </mesh>
      </Perceived>
      <Label size={[0.7, 0.14]} position={[-0.35, 1.5, 1.55]} rotation={[0, 0.75, 0]} lines={[{ text: 'PEDESTRIAN', px: 30, weight: 700, colour: '#c9b8ff', tracking: 6 }]} />
      <Label size={[0.6, 0.14]} position={[1.25, 0.72, 1.05]} rotation={[0, 0.75, 0]} lines={[{ text: 'CONE', px: 30, weight: 700, colour: '#c9b8ff', tracking: 6 }]} />

      <RobotArm />
    </group>
  );
}

/** An industrial robot arm on its own base, slowly picking and placing. */
function RobotArm() {
  const turret = useRef<Group>(null);
  const shoulder = useRef<Group>(null);
  const elbow = useRef<Group>(null);
  const pose = useMemo(() => (time: number) => {
    if (turret.current) turret.current.rotation.y = Math.sin(time * 0.45) * 0.9;
    if (shoulder.current) shoulder.current.rotation.x = -0.55 + Math.sin(time * 0.9) * 0.22;
    if (elbow.current) elbow.current.rotation.x = 1.1 + Math.sin(time * 0.9 + 1) * 0.3;
  }, []);
  useLayoutEffect(() => pose(0), [pose]);
  useRoomFrame(({ clock }) => pose(clock.elapsedTime));

  // In the vehicle group's frame.
  const position: Vec3 = [POSITIONS.arm[0] - POSITIONS.vehicle[0], 0, POSITIONS.arm[2] - POSITIONS.vehicle[2]];
  return (
    <group position={position}>
      <mesh position={[0, 0.006, 0]} rotation-x={-Math.PI / 2} material={warm} raycast={passThrough}>
        <ringGeometry args={[0.92, 0.96, 64]} />
      </mesh>
      <mesh position={[0, 0.15, 0]} material={graphite} castShadow>
        <cylinderGeometry args={[0.34, 0.4, 0.3, 32]} />
      </mesh>
      <group ref={turret} position={[0, 0.3, 0]}>
        <mesh position={[0, 0.12, 0]} material={bronze} castShadow>
          <cylinderGeometry args={[0.24, 0.26, 0.24, 28]} />
        </mesh>
        <group ref={shoulder} position={[0, 0.3, 0]}>
          <mesh rotation-z={Math.PI / 2} material={steel}>
            <cylinderGeometry args={[0.13, 0.13, 0.36, 20]} />
          </mesh>
          <Block position={[0, 0.45, 0]} size={[0.18, 0.9, 0.2]} material={graphite} cast />
          <group ref={elbow} position={[0, 0.9, 0]}>
            <mesh rotation-z={Math.PI / 2} material={steel}>
              <cylinderGeometry args={[0.1, 0.1, 0.3, 20]} />
            </mesh>
            <Block position={[0, 0.36, 0]} size={[0.13, 0.72, 0.15]} material={bronze} cast />
            <group position={[0, 0.74, 0]}>
              <mesh material={steel}>
                <cylinderGeometry args={[0.07, 0.07, 0.1, 16]} />
              </mesh>
              {[-1, 1].map((side) => (
                <Block key={side} position={[side * 0.05, 0.1, 0]} size={[0.025, 0.14, 0.06]} material={graphite} />
              ))}
              <mesh position={[0, 0.02, 0]} material={blue}>
                <sphereGeometry args={[0.025, 10, 8]} />
              </mesh>
            </group>
          </group>
        </group>
      </group>
    </group>
  );
}

// ── The room ───────────────────────────────────────────────────────────────────────────────

/** Where each exhibit is looked at from. Text comes from the exhibit catalog. */
const VIEWS: Record<string, Pick<RoomExhibit, 'look' | 'stand' | 'distance'>> = {
  T1: { look: [CORE[0], 1.75, CORE[2]], stand: [0.5, 2.3] },
  T2: { look: [POSITIONS.phone[0], 1.4, POSITIONS.phone[2]], stand: [-2.9, 0.95] },
  T3: { look: [POSITIONS.face[0], 1.4, POSITIONS.face[2]], stand: [2.9, 0.95] },
  T4: { look: [POSITIONS.vehicle[0] + 0.4, 0.85, POSITIONS.vehicle[2] - 0.4], stand: [-4.1, -2.5] },
};

// TODO(integration): use <Exhibit> directly once kit.tsx's Exhibit omits Object3D's numeric `id`
// from its group props (fixed in the d1-v2-exhibit-foundation PR). Until then the intersection
// types `id` as never, so this local adapter restores `id: string`.
const TechExhibit = Exhibit as unknown as ComponentType<{ id: string; children: ReactNode }>;

function TechnologyContents() {
  const { quality } = useRoom();
  return (
    <>
      {/* Polished graphite over the shell's stone floor; clicks pass through to the floor. */}
      <mesh position={[0, 0.004, 0]} rotation-x={-Math.PI / 2} material={floorGraphite} receiveShadow raycast={passThrough}>
        <planeGeometry args={[SIZE.width - 0.3, SIZE.depth - 0.3]} />
      </mesh>
      <CircuitCladding />
      <Inscriptions />

      <TechExhibit id="T1">
        <ComputingCore />
      </TechExhibit>
      <TechExhibit id="T2">
        <Smartphone />
      </TechExhibit>
      <TechExhibit id="T3">
        <FaceScanner />
      </TechExhibit>
      <TechExhibit id="T4">
        <AutonomousVehicle />
      </TechExhibit>

      <Lectern id="T1" position={[1.9, 0, -0.75]} rotation={-0.25} />
      <Lectern id="T2" position={[-4.35, 0, 0.05]} rotation={0.9} />
      <Lectern id="T3" position={[4.35, 0, 0.05]} rotation={-0.9} />
      <Lectern id="T4" position={[-3.4, 0, -3.35]} rotation={0.75} />

      {/* Cool white spotlights from the ceiling; skipped on software renderers. */}
      <Spotlight target={[CORE[0], 1.6, CORE[2] + 1.2]} color="#dfe9ff" intensity={46} angle={0.55} />
      <Spotlight target={[POSITIONS.phone[0], 1.4, POSITIONS.phone[2]]} color="#e8eeff" intensity={30} />
      <Spotlight target={[POSITIONS.face[0], 1.45, POSITIONS.face[2]]} color="#e6e0ff" intensity={30} />
      <Spotlight target={[POSITIONS.vehicle[0], 0.8, POSITIONS.vehicle[2]]} color="#dfe9ff" intensity={36} angle={0.6} />
      {quality === 'full' && <pointLight position={[0, 4.6, 2]} color="#8f7bff" intensity={3} distance={12} decay={2} />}
    </>
  );
}

export const technologyRoom: RoomDefinition = {
  size: SIZE,
  doors: {
    previous: { wall: 'right', offset: DOOR_OFFSET },
    next: { wall: 'left', offset: DOOR_OFFSET },
  },
  exhibits: technologyExhibits.map((exhibit) => ({
    id: exhibit.id,
    title: exhibit.title,
    description: exhibit.summary,
    ...VIEWS[exhibit.id],
  })),
  Contents: TechnologyContents,
};
