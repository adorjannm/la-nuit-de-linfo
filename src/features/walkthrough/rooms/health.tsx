import { useRef, type ComponentProps, type ComponentType, type ReactNode, type RefObject } from 'react';
import type { Group, Mesh } from 'three';
import { healthExhibits, healthPipeline, healthReflection, type ExhibitId } from '@/content/exhibits/health';
import { Block, Exhibit as KitExhibit, Plinth, Spotlight, useRoom, useRoomFrame, wallMount } from '../kit';
import {
  AntibioticLab,
  Dashboard,
  Helix,
  ImmuneCell,
  Inscription,
  Label,
  LightRing,
  PipelineStele,
  ResearchBalance,
  TURQUOISE,
  Wearable,
  healthMaterials,
} from './health-models';
import type { RoomDefinition, RoomExhibit, RoomSize, Vec3 } from './types';

/*
 * Gallery 03 — Health: "From Discovery to Bedside". A pale limestone research museum with four
 * decision-relevant exhibits (H1–H4) around the Research Pipeline, a supporting installation at
 * the centre. All text lives in src/content/exhibits/health.ts; this file only places things.
 *
 * Plan (metres; entrance at the front, +z):
 *   back left  H1 antimicrobial laboratory      back centre  H4 double helix on a lit dais
 *   back right H2 ethical research laboratory   centre       the Research Pipeline arc
 *   front right H3 wearable and its dashboard   left wall    closing reflection above the exit
 */

// TODO(integration): use the kit's <Exhibit> directly once the V2 foundation PR fixes its props type
// (Omit<ComponentProps<'group'>, 'id'>); today `{ id: string }` meets Object3D's numeric id as `never`.
const Exhibit = KitExhibit as unknown as ComponentType<{ id: string; children: ReactNode } & Omit<ComponentProps<'group'>, 'id'>>;

const SIZE: RoomSize = { width: 16, depth: 18, height: 6.2 };

/** Where each station stands on the floor and which way it faces (yaw, radians, +z = toward the viewer). */
const STATIONS = {
  H1: { at: [-5.3, -5.4], yaw: 0.78 },
  H2: { at: [5.3, -5.4], yaw: -0.78 },
  H3: { at: [5.0, 2.6], yaw: -1.39 },
  H4: { at: [0, -6.2], yaw: 0 },
} as const satisfies Record<'H1' | 'H2' | 'H3' | 'H4', { at: readonly [number, number]; yaw: number }>;

/** Viewing points for the walk-to list: what the visitor looks at, and where they stand. */
const VIEWS: Record<string, Pick<RoomExhibit, 'look' | 'stand'>> = {
  H1: { look: [-5.3, 1.25, -5.4], stand: [-3.5, -3.6] },
  H2: { look: [5.3, 1.3, -5.4], stand: [3.5, -3.6] },
  H3: { look: [5.0, 1.35, 2.6], stand: [2.55, 3.05] },
  H4: { look: [0, 2.7, -6.2], stand: [0.95, -1.75] },
  [healthPipeline.id]: { look: [0, 1.3, -0.9], stand: [0, 2.3] },
  'health-reflection': { look: [-8, 3.9, 2.5], stand: [-5.2, 2.5] },
};

/** The Research Pipeline's five steles, on an arc that opens toward the entrance. */
const PIPELINE_ARC: readonly [number, number][] = [
  [-4.2, -0.35],
  [-2.15, -0.95],
  [0, -1.15],
  [2.15, -0.95],
  [4.2, -0.35],
];
const ENTRANCE_Z = 4.8;

function facingEntrance([x, z]: readonly [number, number]) {
  return Math.atan2(-x, ENTRANCE_Z - z);
}

/** Short exhibit codes per stage, e.g. "H4 · H3", for the steles. */
const STAGE_LINKS = healthPipeline.stages.map((stage) => stage.links.map((link) => link.exhibitId).join(' · '));

function PipelineFloorLine({ pulse }: { pulse: RefObject<Mesh | null> }) {
  return (
    <group>
      {PIPELINE_ARC.slice(1).map(([x, z], index) => {
        const [px, pz] = PIPELINE_ARC[index];
        const length = Math.hypot(x - px, z - pz);
        return (
          <mesh
            key={index}
            material={healthMaterials.light}
            position={[(x + px) / 2, 0.012, (z + pz) / 2]}
            rotation={[0, Math.atan2(x - px, z - pz), 0]}
          >
            <boxGeometry args={[0.05, 0.01, length]} />
          </mesh>
        );
      })}
      <mesh ref={pulse} material={healthMaterials.light} position={[PIPELINE_ARC[0][0], 0.06, PIPELINE_ARC[0][1]]}>
        <sphereGeometry args={[0.07, 16, 12]} />
      </mesh>
    </group>
  );
}

/** A point `t` (0–1) of the way along the pipeline's floor line. */
function alongPipeline(t: number): [number, number] {
  const segments = PIPELINE_ARC.length - 1;
  const position = Math.min(Math.max(t, 0), 0.9999) * segments;
  const index = Math.floor(position);
  const local = position - index;
  const [ax, az] = PIPELINE_ARC[index];
  const [bx, bz] = PIPELINE_ARC[index + 1];
  return [ax + (bx - ax) * local, az + (bz - az) * local];
}

/** Pale limestone cladding on the back wall, with bronze joints and a bronze cornice. */
function BackWall() {
  const { surfaces } = useRoom();
  const cladding = wallMount(SIZE, 'back', { height: 2.35, inset: 0.06 });
  const joints = [-6.2, -3.1, 3.1, 6.2];
  return (
    <group position={cladding.position} rotation={cladding.rotation}>
      <Block position={[0, 0, 0]} size={[SIZE.width - 0.5, 4.7, 0.08]} material={surfaces.stone} />
      {joints.map((x) => (
        <Block key={x} position={[x, 0, 0.05]} size={[0.05, 4.7, 0.03]} material={surfaces.brass} />
      ))}
      <Block position={[0, 2.38, 0.06]} size={[SIZE.width - 0.5, 0.07, 0.1]} material={surfaces.brass} />
    </group>
  );
}

function HealthContents() {
  const { surfaces, quality } = useRoom();
  const helix = useRef<Group>(null);
  const pulse = useRef<Mesh>(null);
  const watchPulse = useRef<Group>(null);
  const reflection = wallMount(SIZE, 'left', { along: 2.5, height: 4.25, inset: 0.05 });

  // One frame loop for everything that moves; it stops for visitors who prefer reduced motion.
  useRoomFrame((state, delta) => {
    if (helix.current) helix.current.rotation.y += delta * 0.12;
    const elapsed = state.clock.elapsedTime;
    if (pulse.current) {
      const [x, z] = alongPipeline((elapsed / 9) % 1);
      pulse.current.position.set(x, 0.06, z);
    }
    if (watchPulse.current) watchPulse.current.scale.setScalar(1 + 0.25 * Math.max(0, Math.sin(elapsed * 7.5)));
  });

  const [h1x, h1z] = STATIONS.H1.at;
  const [h2x, h2z] = STATIONS.H2.at;
  const [h3x, h3z] = STATIONS.H3.at;
  const [h4x, h4z] = STATIONS.H4.at;
  const exhibitTitle = (id: ExhibitId) => healthExhibits.find((exhibit) => exhibit.id === id)?.title ?? id;

  return (
    <>
      <BackWall />

      {/* H4: the monumental double helix on a lit limestone dais, flanked by CAR-T cells. */}
      <Exhibit id="H4" position={[h4x, 0, h4z]}>
        <mesh material={surfaces.stone} position={[0, 0.15, 0]} receiveShadow castShadow>
          <cylinderGeometry args={[1.55, 1.6, 0.3, 64]} />
        </mesh>
        <mesh material={surfaces.brass} position={[0, 0.31, 0]} rotation-x={Math.PI / 2}>
          <torusGeometry args={[1.56, 0.025, 8, 96]} />
        </mesh>
        <group position={[0, 0.35, 0]}>
          <LightRing radius={1.25} />
          <Helix height={5.0} pairs={quality === 'full' ? 30 : 18} spin={helix} />
        </group>
        {[-2.35, 2.35].map((x) => (
          <group key={x} position={[x, 0, 0.8]}>
            <mesh material={healthMaterials.glass} position={[0, 0.55, 0]}>
              <cylinderGeometry args={[0.32, 0.36, 1.1, 32]} />
            </mesh>
            <ImmuneCell position={[0, 1.55, 0]} scale={1.1} />
          </group>
        ))}
        <Label kicker="H4 · 2012–2026" title={exhibitTitle('H4')} width={2.2} position={[0, 0.16, 1.62]} rotation={[-0.25, 0, 0]} color="#2c2a24" />
      </Exhibit>
      <Spotlight target={[h4x, 2.8, h4z]} color="#c8f5ee" intensity={55} angle={0.5} />

      {/* H1: the antimicrobial laboratory on a limestone bench. */}
      <Exhibit id="H1" position={[h1x, 0, h1z]} rotation={[0, STATIONS.H1.yaw, 0]}>
        <Plinth size={[2.8, 0.95, 1.05]} />
        <group position={[0, 0.95, 0]}>
          <AntibioticLab />
        </group>
        <mesh material={healthMaterials.glass} position={[0, 1.75, -0.48]}>
          <boxGeometry args={[2.6, 1.3, 0.04]} />
        </mesh>
        <Label kicker="H1 · 2006–2025" title={exhibitTitle('H1')} width={2.2} position={[0, 2.0, -0.45]} backed />
      </Exhibit>
      <Spotlight target={[h1x, 1.1, h1z]} />

      {/* H2: the ethical research laboratory: animal studies and alternatives, under a level balance. */}
      <Exhibit id="H2" position={[h2x, 0, h2z]} rotation={[0, STATIONS.H2.yaw, 0]}>
        <Plinth size={[3.0, 0.95, 1.15]} />
        <group position={[0, 0.95, 0.05]}>
          <ResearchBalance />
        </group>
        <Label kicker="H2 · 2010–2025" title={exhibitTitle('H2')} width={2.2} position={[0, 0.62, 0.59]} color="#2c2a24" />
      </Exhibit>
      <Spotlight target={[h2x, 1.3, h2z]} />

      {/* H3: an enlarged smartwatch and chest strap, with a glass dashboard of simulated data. */}
      <Exhibit id="H3" position={[h3x, 0, h3z]} rotation={[0, STATIONS.H3.yaw, 0]}>
        <Plinth size={[1.7, 0.95, 1.0]} />
        <group position={[0, 0.95, 0]}>
          <Wearable pulse={watchPulse} />
        </group>
        <group position={[0, 2.05, -0.62]}>
          <Dashboard width={2.1} height={1.25} />
          {[-1.0, 1.0].map((x) => (
            <mesh key={x} material={healthMaterials.bronze} position={[x, -1.02, -0.02]}>
              <boxGeometry args={[0.04, 2.05, 0.04]} />
            </mesh>
          ))}
        </group>
        <Label kicker="H3 · 2018–2025" title={exhibitTitle('H3')} width={1.5} position={[0, 0.62, 0.51]} color="#2c2a24" />
      </Exhibit>
      <Spotlight target={[h3x, 1.4, h3z]} color="#d8fbf5" />

      {/* The Research Pipeline: five glass steles on a turquoise floor line, from discovery to access. */}
      <Exhibit id={healthPipeline.id}>
        {healthPipeline.stages.map((stage, index) => {
          const [x, z] = PIPELINE_ARC[index];
          return (
            <group key={stage.id} position={[x, 0, z]} rotation={[0, facingEntrance([x, z]), 0]}>
              <PipelineStele index={index} title={stage.title} links={STAGE_LINKS[index]} />
            </group>
          );
        })}
        <PipelineFloorLine pulse={pulse} />
      </Exhibit>

      {/* The closing reflection, inscribed above the way out. */}
      <Exhibit id="health-reflection" position={reflection.position} rotation={reflection.rotation}>
        <Inscription text={healthReflection} width={5.6} height={1.25} position={[0, 0, 0.01]} />
        <mesh material={healthMaterials.light} position={[0, -0.72, 0.01]}>
          <boxGeometry args={[3.2, 0.015, 0.01]} />
        </mesh>
      </Exhibit>

      {quality === 'full' && <pointLight position={[0, 4.2, -1]} color={TURQUOISE} intensity={8} distance={9} decay={2} />}
    </>
  );
}

const pipelineDescription = [
  healthPipeline.summary,
  ...healthPipeline.stages.map((stage, index) => `${index + 1}. ${stage.title}: ${stage.text}`),
].join(' ');

const exhibits: RoomExhibit[] = [
  ...healthExhibits.map((exhibit) => ({
    id: exhibit.id,
    title: exhibit.title,
    description: exhibit.summary,
    ...VIEWS[exhibit.id],
  })),
  { id: healthPipeline.id, title: healthPipeline.title, description: pipelineDescription, ...VIEWS[healthPipeline.id] },
  { id: 'health-reflection', title: 'Closing reflection', description: healthReflection, ...VIEWS['health-reflection'] },
];

/** Exported for tests: the viewing points as placed. */
export const HEALTH_VIEW_POINTS: Readonly<Record<string, { look: Vec3; stand?: [number, number] }>> = VIEWS;

export const healthRoom: RoomDefinition = {
  size: SIZE,
  // The exit (next room) sits forward on the left wall, under the closing reflection.
  doors: { next: { wall: 'left', offset: 2.5 }, previous: { wall: 'right', offset: -1.5 } },
  exhibits,
  Contents: HealthContents,
};
