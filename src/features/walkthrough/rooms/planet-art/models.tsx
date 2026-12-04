import { useLayoutEffect, useMemo, useRef } from 'react';
import {
  CanvasTexture,
  Color,
  DoubleSide,
  InstancedMesh,
  MeshStandardMaterial,
  Object3D,
  SRGBColorSpace,
  Vector2,
  type Group,
  type Mesh,
} from 'three';
import { glow, standard, useRoom, useRoomFrame } from '../../kit';
import { labelTexture } from './labels';

/*
 * The four station models, built from primitives at tabletop scale (about 2 m across). Each is
 * drawn in its station's local space: the origin is the centre of the plinth top, the front (+z)
 * faces the visitor. They illustrate the exhibits and carry no data of their own beyond the
 * captioned IPCC cost figures on the renewables chart, which the P3 text cites.
 */

const concrete = standard('#8d8b83', 0.9);
const concreteOpen = standard('#a9a69c', 0.85, 0, { side: DoubleSide });
const brick = standard('#6b3a2b', 0.85);
const steel = standard('#5c646a', 0.45, 0.65);
const coal = standard('#141414', 0.95);
const redBand = standard('#9a2a22', 0.6);
const whiteBand = standard('#d9d6cc', 0.7);
const warmWindow = glow('#ffc979');
const paint = standard('#e5e9e3', 0.5, 0.1);
const emerald = standard('#1f8a6a', 0.45, 0.2);
const tinted = standard('#0f1d22', 0.15, 0.4, { emissive: new Color('#0d3940'), emissiveIntensity: 0.6 });
const rubber = standard('#161817', 0.85);
const cyan = glow('#55e6d2');
const amber = glow('#ffb347');
const bronze = standard('#a4783f', 0.32, 0.85);
const bronzeDark = standard('#6d5230', 0.45, 0.8);
const graphite = standard('#22292a', 0.55, 0.25);
const glass = standard('#d6eee8', 0.05, 0, { transparent: true, opacity: 0.22, depthWrite: false });
const bladeWhite = standard('#eef0ea', 0.35);

/** A deterministic PRNG, so the textile heap is the same on every visit. */
function random(seed: number) {
  let state = seed >>> 0;
  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = state;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** A caption panel that stands on the model, lettered like a museum label. */
function Caption({ lines, position, size, rotation = 0 }: {
  lines: Parameters<typeof labelTexture>[0];
  position: [number, number, number];
  size: [number, number];
  rotation?: number;
}) {
  const material = useMemo(() => {
    const map = labelTexture(lines, { aspect: size[0] / size[1], background: '#151c1b' });
    return standard('#ffffff', 0.7, 0, { map, emissiveMap: map, emissive: new Color('#ffffff'), emissiveIntensity: 0.35 });
  }, [lines, size]);
  return (
    <mesh position={position} rotation-x={rotation} material={material}>
      <planeGeometry args={size} />
    </mesh>
  );
}

/* ---------------------------------------------------------------- P1 Coal power */

const PUFFS = 6;

/** One rising column of smoke or steam: puffs that grow and fade as they climb. */
function Plume({ origin, colour, rise, spread, speed, seed }: {
  origin: [number, number, number];
  colour: string;
  rise: number;
  spread: number;
  speed: number;
  seed: number;
}) {
  const puffs = useRef<(Mesh | null)[]>([]);
  const materials = useMemo(
    () => Array.from({ length: PUFFS }, () => standard(colour, 1, 0, { transparent: true, depthWrite: false })),
    [colour],
  );
  const place = (time: number) => {
    puffs.current.forEach((puff, index) => {
      if (!puff) return;
      const phase = (time * speed + index / PUFFS + seed) % 1;
      puff.position.set(origin[0] + phase * spread, origin[1] + phase * rise, origin[2] - phase * spread * 0.3);
      puff.scale.setScalar(0.04 + phase * 0.13);
      materials[index].opacity = 0.3 * (1 - phase) * Math.min(1, phase * 6);
    });
  };
  // Place the puffs once, so they make a still plume under reduced motion; frames move them on.
  useLayoutEffect(() => place(0));
  useRoomFrame((state) => place(state.clock.elapsedTime));
  return (
    <group>
      {materials.map((material, index) => (
        <mesh
          key={index}
          ref={(mesh) => {
            puffs.current[index] = mesh;
          }}
          material={material}
        >
          <icosahedronGeometry args={[1, 2]} />
        </mesh>
      ))}
    </group>
  );
}

const towerProfile = [
  new Vector2(0.27, 0),
  new Vector2(0.23, 0.2),
  new Vector2(0.18, 0.44),
  new Vector2(0.19, 0.56),
  new Vector2(0.21, 0.64),
];

export function CoalPlant() {
  return (
    <group>
      <mesh position={[0, 0.025, 0]} material={concrete} receiveShadow>
        <boxGeometry args={[1.9, 0.05, 1.3]} />
      </mesh>
      {/* Boiler house and turbine hall, with a strip of lit windows. */}
      <mesh position={[-0.25, 0.475, -0.25]} material={brick} castShadow>
        <boxGeometry args={[0.55, 0.85, 0.5]} />
      </mesh>
      <mesh position={[0.36, 0.24, -0.05]} material={concrete} castShadow>
        <boxGeometry args={[0.8, 0.38, 0.42]} />
      </mesh>
      <mesh position={[0.36, 0.445, -0.05]} material={steel}>
        <boxGeometry args={[0.82, 0.03, 0.44]} />
      </mesh>
      <mesh position={[0.36, 0.3, 0.166]} material={warmWindow}>
        <boxGeometry args={[0.72, 0.04, 0.01]} />
      </mesh>
      <mesh position={[-0.25, 0.62, 0.006]} material={warmWindow}>
        <boxGeometry args={[0.4, 0.03, 0.01]} />
      </mesh>
      {/* Chimney with warning bands. */}
      <mesh position={[-0.68, 0.775, -0.42]} material={concrete} castShadow>
        <cylinderGeometry args={[0.05, 0.085, 1.45, 20]} />
      </mesh>
      <mesh position={[-0.68, 1.35, -0.42]} material={redBand}>
        <cylinderGeometry args={[0.058, 0.06, 0.07, 20]} />
      </mesh>
      <mesh position={[-0.68, 1.27, -0.42]} material={whiteBand}>
        <cylinderGeometry args={[0.06, 0.062, 0.07, 20]} />
      </mesh>
      <mesh position={[-0.68, 1.45, -0.42]} material={redBand}>
        <cylinderGeometry args={[0.052, 0.055, 0.05, 20]} />
      </mesh>
      {/* Two cooling towers. */}
      {[[0.28, -0.42], [0.74, -0.38]].map(([x, z]) => (
        <mesh key={x} position={[x, 0.05, z]} material={concreteOpen} castShadow>
          <latheGeometry args={[towerProfile, 32]} />
        </mesh>
      ))}
      {/* Coal stockpile and the conveyor that feeds the boiler. */}
      <mesh position={[-0.55, 0.15, 0.33]} material={coal} castShadow>
        <coneGeometry args={[0.3, 0.2, 18]} />
      </mesh>
      <mesh position={[-0.4, 0.4, 0.06]} rotation={[0.95, 0.25, 0]} material={steel}>
        <boxGeometry args={[0.06, 0.03, 0.62]} />
      </mesh>
      {/* A line of pylons carrying the power away. */}
      {[0.3, 0.8].map((x) => (
        <group key={x} position={[x, 0.05, 0.42]}>
          <mesh position={[0, 0.3, 0]} material={steel}>
            <boxGeometry args={[0.03, 0.6, 0.03]} />
          </mesh>
          <mesh position={[0, 0.56, 0]} material={steel}>
            <boxGeometry args={[0.03, 0.02, 0.26]} />
          </mesh>
        </group>
      ))}
      {[-0.11, 0.11].map((z) => (
        <mesh key={z} position={[0.55, 0.6, 0.42 + z]} rotation-z={Math.PI / 2} material={steel}>
          <cylinderGeometry args={[0.004, 0.004, 0.5, 4]} />
        </mesh>
      ))}
      <Plume origin={[-0.68, 1.52, -0.42]} colour="#6f6a63" rise={1.2} spread={0.4} speed={0.09} seed={0} />
      <Plume origin={[0.28, 0.72, -0.42]} colour="#dfe3e0" rise={0.7} spread={0.25} speed={0.11} seed={0.3} />
      <Plume origin={[0.74, 0.72, -0.38]} colour="#dfe3e0" rise={0.7} spread={0.25} speed={0.1} seed={0.65} />
    </group>
  );
}

/* ---------------------------------------------------------------- P2 Fast fashion */

const GARMENT_COLOURS = ['#c8423a', '#e7b23c', '#2f6fb0', '#e48aa8', '#3e9a6e', '#f0efe9', '#24242a', '#8f5bd0'];

/** Mixed, faded textile: the colours a heap of discarded clothing settles into. */
const WASTE_COLOURS = ['#8a6f63', '#5f6f7d', '#9b8c6a', '#6d5a72', '#a3796e', '#4f6355', '#b3a99a', '#7d5f4c', '#c08f8f', '#59616f'];

function TextileHeap({ lite }: { lite: boolean }) {
  const count = lite ? 70 : 140;
  const mesh = useMemo(() => {
    const next = random(46);
    const instanced = new InstancedMesh(undefined, standard('#ffffff', 0.95), count);
    const dummy = new Object3D();
    const colour = new Color();
    for (let i = 0; i < count; i++) {
      const angle = next() * Math.PI * 2;
      const r = Math.sqrt(next()) * 0.5;
      const height = 0.55 * Math.pow(1 - r / 0.55, 1.4);
      dummy.position.set(Math.cos(angle) * r, next() * height + 0.04, Math.sin(angle) * r * 0.8);
      dummy.rotation.set(next() * Math.PI, next() * Math.PI, next() * Math.PI);
      dummy.scale.set(0.08 + next() * 0.12, 0.025 + next() * 0.04, 0.06 + next() * 0.1);
      dummy.updateMatrix();
      instanced.setMatrixAt(i, dummy.matrix);
      instanced.setColorAt(i, colour.set(WASTE_COLOURS[Math.floor(next() * WASTE_COLOURS.length)]));
    }
    instanced.castShadow = true;
    instanced.receiveShadow = true;
    return instanced;
  }, [count]);
  return (
    <primitive object={mesh} position={[0.55, 0, -0.08]}>
      <boxGeometry attach="geometry" />
    </primitive>
  );
}

const BOLTS = [
  { material: standard('#3a5f8f', 0.85), y: 0.09 },
  { material: standard('#d2a24c', 0.85), y: 0.27 },
  { material: standard('#b94a5a', 0.85), y: 0.18 },
];
const crate = standard('#6d6a5e', 0.9);

export function FastFashion() {
  const { quality } = useRoom();
  const garments = useMemo(() => {
    const next = random(7);
    return GARMENT_COLOURS.map((colour, index) => ({
      colour: standard(colour, 0.8),
      x: -0.92 + index * 0.12,
      turn: (next() - 0.5) * 0.5,
      length: 0.34 + next() * 0.12,
    }));
  }, []);
  return (
    <group>
      {/* A rail of new garments in season colours. */}
      {[-1.0, -0.06].map((x) => (
        <mesh key={x} position={[x, 0.55, -0.15]} material={bronzeDark} castShadow>
          <cylinderGeometry args={[0.014, 0.014, 1.1, 8]} />
        </mesh>
      ))}
      <mesh position={[-0.53, 1.08, -0.15]} rotation-z={Math.PI / 2} material={bronze}>
        <cylinderGeometry args={[0.012, 0.012, 0.98, 8]} />
      </mesh>
      {garments.map(({ colour, x, turn, length }) => (
        <group key={x} position={[x, 1.05, -0.15]} rotation-y={turn}>
          <mesh position={[0, -0.02, 0]} material={steel}>
            <boxGeometry args={[0.1, 0.01, 0.01]} />
          </mesh>
          <mesh position={[0, -0.04 - length / 2, 0]} material={colour} castShadow>
            <boxGeometry args={[0.12, length, 0.02]} />
          </mesh>
          <mesh position={[0, -0.1, 0]} material={colour}>
            <boxGeometry args={[0.2, 0.06, 0.018]} />
          </mesh>
        </group>
      ))}
      {/* Bolts of fresh fabric. */}
      {BOLTS.map(({ material, y }, index) => (
        <mesh key={index} position={[-0.38 + index * 0.05, y, 0.38 - index * 0.04]} rotation-z={Math.PI / 2} material={material} castShadow>
          <cylinderGeometry args={[0.085, 0.085, 0.5, 20]} />
        </mesh>
      ))}
      {/* And where the garments end up: a heap of discarded textile. */}
      <TextileHeap lite={quality === 'lite'} />
      <mesh position={[0.62, 0.13, 0.5]} material={crate} castShadow>
        <boxGeometry args={[0.3, 0.26, 0.22]} />
      </mesh>
      {[0.06, 0.2].map((y) => (
        <mesh key={y} position={[0.62, y, 0.5]} material={steel}>
          <boxGeometry args={[0.31, 0.012, 0.225]} />
        </mesh>
      ))}
    </group>
  );
}

/* ---------------------------------------------------------------- P3 Solar and wind power */

let cellCache: MeshStandardMaterial | null = null;
function solarCells() {
  if (cellCache) return cellCache;
  const canvas = document.createElement('canvas');
  canvas.width = 192;
  canvas.height = 128;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.fillStyle = '#c9cfd4';
    ctx.fillRect(0, 0, 192, 128);
    for (let x = 0; x < 6; x++) {
      for (let y = 0; y < 4; y++) {
        const g = ctx.createLinearGradient(0, y * 32, 0, y * 32 + 32);
        g.addColorStop(0, '#1d3c66');
        g.addColorStop(1, '#0f2140');
        ctx.fillStyle = g;
        ctx.fillRect(x * 32 + 2, y * 32 + 2, 28, 28);
      }
    }
  }
  const texture = new CanvasTexture(canvas);
  texture.colorSpace = SRGBColorSpace;
  cellCache = standard('#ffffff', 0.22, 0.45, { map: texture });
  return cellCache;
}

/** Unit costs from IPCC AR6 WG III SPM B.4.1: 2010 = 100, 2019 after the reported falls. */
const COST_BARS = [
  { x: -0.82, height: 0.6, material: graphite },
  { x: -0.7, height: 0.6 * 0.15, material: standard('#e3c45a', 0.4, 0.5) },
  { x: -0.5, height: 0.6, material: graphite },
  { x: -0.38, height: 0.6 * 0.45, material: standard('#7fd6a8', 0.4, 0.4) },
];

const CHART_LINES = [
  { text: 'UNIT COST  2010 → 2019', size: 0.15, face: 'sans' as const, weight: 650, tracking: 0.12, colour: '#d8c08e' },
  { text: 'Solar −85%    Wind −55%', size: 0.24, colour: '#f1e6cc' },
  { text: 'IPCC AR6 WG III, SPM B.4.1', size: 0.12, face: 'sans' as const, colour: '#a9b4ad' },
];

export function Renewables() {
  const blades = useRef<Group>(null);
  useRoomFrame((_, delta) => {
    if (blades.current) blades.current.rotation.z -= delta * 1.1;
  });
  const cells = solarCells();
  return (
    <group>
      {/* Solar array: two rows of panels tilted toward the visitor. */}
      {[0.14, 0.46].map((z) =>
        [-0.92, -0.56, -0.2].map((x) => (
          <group key={`${x}${z}`} position={[x, 0.16, z]}>
            <mesh position={[0, -0.08, -0.04]} material={steel}>
              <boxGeometry args={[0.02, 0.16, 0.02]} />
            </mesh>
            <mesh rotation-x={0.5} material={cells} castShadow>
              <boxGeometry args={[0.34, 0.015, 0.23]} />
            </mesh>
          </group>
        )),
      )}
      {/* A wind turbine, turning slowly. */}
      <mesh position={[0.62, 0.85, -0.3]} material={bladeWhite} castShadow>
        <cylinderGeometry args={[0.025, 0.05, 1.7, 16]} />
      </mesh>
      <mesh position={[0.62, 1.72, -0.27]} material={bladeWhite}>
        <boxGeometry args={[0.08, 0.08, 0.2]} />
      </mesh>
      <group ref={blades} position={[0.62, 1.72, -0.15]}>
        <mesh material={bladeWhite} rotation-x={Math.PI / 2}>
          <coneGeometry args={[0.045, 0.09, 12]} />
        </mesh>
        {[0, 1, 2].map((index) => (
          <group key={index} rotation-z={(index * Math.PI * 2) / 3}>
            <mesh position={[0, 0.32, 0]} material={bladeWhite}>
              <boxGeometry args={[0.04, 0.6, 0.012]} />
            </mesh>
          </group>
        ))}
      </group>
      {/* The cost collapse, as bronze-and-colour bars with their caption. */}
      <mesh position={[-0.6, 0.015, -0.45]} material={bronze}>
        <boxGeometry args={[0.6, 0.03, 0.16]} />
      </mesh>
      {COST_BARS.map(({ x, height, material }) => (
        <mesh key={x} position={[x, 0.03 + height / 2, -0.45]} material={material} castShadow>
          <boxGeometry args={[0.09, height, 0.07]} />
        </mesh>
      ))}
      <Caption lines={CHART_LINES} position={[-0.6, 0.86, -0.53]} size={[0.62, 0.3]} />
    </group>
  );
}

/* ---------------------------------------------------------------- P4 Electric mobility */

/** Concentric layers of the enlarged cell, outermost first: can, then a wound electrode stack. */
const CELL_LAYERS = [
  { radius: 0.2, colour: '#8f979c', metal: 0.8 },
  { radius: 0.185, colour: '#b5693a', metal: 0.7 },
  { radius: 0.165, colour: '#2b2b2b', metal: 0.1 },
  { radius: 0.148, colour: '#e8e6df', metal: 0 },
  { radius: 0.13, colour: '#6f7b82', metal: 0.5 },
  { radius: 0.11, colour: '#c0c6c8', metal: 0.8 },
  { radius: 0.09, colour: '#b5693a', metal: 0.7 },
  { radius: 0.07, colour: '#2b2b2b', metal: 0.1 },
  { radius: 0.05, colour: '#e8e6df', metal: 0 },
  { radius: 0.03, colour: '#6f7b82', metal: 0.5 },
];

const RECOVERED = [
  { colour: '#ecebe4', fill: 0.08 },
  { colour: '#9aa598', fill: 0.07 },
  { colour: '#2f4fa0', fill: 0.05 },
  { colour: '#262626', fill: 0.09 },
].map((jar) => ({ ...jar, material: standard(jar.colour, 0.8, 0.2) }));

const RECOVERY_LINES = [
  { text: 'RECOVERED FROM SPENT CELLS', size: 0.15, face: 'sans' as const, weight: 650, tracking: 0.1, colour: '#d8c08e' },
  { text: 'Li  ·  Ni  ·  Co  ·  C', size: 0.3, colour: '#f1e6cc' },
];

export function ElectricMobility() {
  const layers = useMemo(
    () => CELL_LAYERS.map((layer) => ({ ...layer, material: standard(layer.colour, 0.5, layer.metal) })),
    [],
  );
  return (
    <group>
      {/* An all-electric city bus: no exhaust pipe, batteries on the roof. */}
      <group position={[-0.25, 0, 0.12]}>
        <mesh position={[0, 0.29, 0]} material={paint} castShadow>
          <boxGeometry args={[1.25, 0.36, 0.34]} />
        </mesh>
        <mesh position={[0, 0.14, 0]} material={emerald}>
          <boxGeometry args={[1.255, 0.07, 0.345]} />
        </mesh>
        <mesh position={[0, 0.36, 0]} material={tinted}>
          <boxGeometry args={[1.17, 0.13, 0.347]} />
        </mesh>
        <mesh position={[0.628, 0.31, 0]} material={tinted}>
          <boxGeometry args={[0.01, 0.2, 0.3]} />
        </mesh>
        <mesh position={[0.632, 0.43, 0]} material={amber}>
          <boxGeometry args={[0.006, 0.035, 0.2]} />
        </mesh>
        {[-0.3, 0, 0.3].map((x) => (
          <mesh key={x} position={[x, 0.495, 0]} material={steel}>
            <boxGeometry args={[0.24, 0.05, 0.22]} />
          </mesh>
        ))}
        {[-0.42, 0.42].map((x) =>
          [-0.17, 0.17].map((z) => (
            <mesh key={`${x}${z}`} position={[x, 0.075, z]} rotation-x={Math.PI / 2} material={rubber}>
              <cylinderGeometry args={[0.075, 0.075, 0.05, 20]} />
            </mesh>
          )),
        )}
      </group>
      {/* Its charging post. */}
      <mesh position={[0.55, 0.24, -0.25]} material={graphite} castShadow>
        <boxGeometry args={[0.09, 0.48, 0.07]} />
      </mesh>
      <mesh position={[0.55, 0.33, -0.214]} material={cyan}>
        <boxGeometry args={[0.03, 0.18, 0.005]} />
      </mesh>
      {/* An enlarged lithium-ion cell, cut open to show the wound layers inside. */}
      <group position={[0.72, 0, 0.42]} rotation-y={-Math.PI / 4}>
        {layers.map(({ radius, material }, index) => (
          <mesh key={radius} position={[0, 0.3 - index * 0.004, 0]} material={material} castShadow={index === 0}>
            <cylinderGeometry args={[radius, radius, 0.6 - index * 0.008, 40, 1, false, Math.PI * 0.5, Math.PI * 1.5]} />
          </mesh>
        ))}
        <mesh position={[0, 0.615, 0]} material={steel}>
          <cylinderGeometry args={[0.05, 0.05, 0.03, 20]} />
        </mesh>
      </group>
      {/* Materials recovered from spent cells, in glass jars on a bronze tray. */}
      <group position={[-0.3, 0, -0.42]}>
        <mesh position={[0, 0.015, 0]} material={bronze}>
          <boxGeometry args={[0.66, 0.03, 0.18]} />
        </mesh>
        {RECOVERED.map(({ colour, fill, material }, index) => (
          <group key={colour} position={[-0.24 + index * 0.16, 0.03, 0]}>
            <mesh position={[0, fill / 2, 0]} material={material}>
              <cylinderGeometry args={[0.052, 0.052, fill, 18]} />
            </mesh>
            <mesh position={[0, 0.075, 0]} material={glass}>
              <cylinderGeometry args={[0.06, 0.06, 0.15, 18]} />
            </mesh>
          </group>
        ))}
        <Caption lines={RECOVERY_LINES} position={[0, 0.36, -0.06]} size={[0.62, 0.22]} />
      </group>
    </group>
  );
}
