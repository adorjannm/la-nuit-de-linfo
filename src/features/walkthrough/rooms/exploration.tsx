import type { ReactNode } from 'react';
import { explorationExhibits, type ExhibitId } from '@/content/exhibits/exploration';
import { Exhibit as KitExhibit, Spotlight } from '../kit';
import {
  Architecture,
  Constellation,
  DeepseaChallenger,
  FalconBooster,
  FloorInlay,
  FrontierObservatory,
  SentinelSatellite,
  type CladdingGap,
} from './exploration-art';
import type { RoomDefinition, RoomExhibit, Vec3 } from './types';

/*
 * Gallery 06, Exploration: "The Final Frontier". A tall vaulted observatory that rises from an
 * abyssal pool on the floor, past an Earth ringed by satellites, to the Moon under the vault.
 * Four decision-relevant exhibits (E1–E4, text in src/content/exhibits/exploration.ts) and one
 * central installation, the Frontier Observatory, which is supporting material, not an exhibit.
 * The exit to the Hall of Tomorrow is in the middle of the back wall, under the Earth and Moon.
 */

/**
 * The kit's `Exhibit` merges its string `id` with the group props, whose Object3D `id` is a
 * number, so `<Exhibit id="E1">` does not typecheck. TODO(integration): drop this adapter once
 * the kit omits the group's `id` (reported to D1); the runtime component is unchanged.
 */
const Exhibit = KitExhibit as (props: { id: ExhibitId; children: ReactNode }) => ReactNode;

const SIZE = { width: 16, depth: 18, height: 8.5 };

// Doorways: the Hall of Tomorrow straight ahead, Culture (the previous room) on the right.
const NEXT_DOOR = { wall: 'back', offset: 0 } as const;
const PREVIOUS_DOOR = { wall: 'right', offset: 2.5 } as const;
const GAPS: CladdingGap[] = [
  { wall: NEXT_DOOR.wall, along: NEXT_DOOR.offset },
  { wall: PREVIOUS_DOOR.wall, along: PREVIOUS_DOOR.offset },
];
// Vault ribs, kept clear of the right-hand doorway (z 1.35–3.65).
const RIBS = [-7.2, -3.0, 1.0, 5.2];

const EARTH: Vec3 = [0, 4.4, -2];
const MOON: Vec3 = [3.5, 6.95, -7.25];
const ORION: Vec3 = [-2.4, 6.45, -5.6];
const FALCON: Vec3 = [-5.3, 0, -4.8];
const SENTINEL: Vec3 = [5.5, 4.9, -4.4];
const SWATH = { center: [3.35, 0, -4.4] as Vec3, width: 1.8, length: 5 };
const CHALLENGER: Vec3 = [-5.2, 0, 3.2];

function ExplorationContents() {
  return (
    <>
      <Architecture size={SIZE} gaps={GAPS} ribs={RIBS} />

      {/* Central installation, the Frontier Observatory: ocean floor, orbit and Moon on one axis. */}
      <FloorInlay position={[EARTH[0], 0, EARTH[2]]} radius={2.8} />
      <FrontierObservatory moon={MOON} orion={ORION} ceiling={SIZE.height} />

      <Exhibit id="E1">
        <Constellation position={EARTH} ceiling={SIZE.height} />
      </Exhibit>
      <Spotlight target={EARTH} color="#cfe0ff" intensity={55} angle={0.42} />

      <Exhibit id="E2">
        <FalconBooster position={FALCON} />
      </Exhibit>
      <Spotlight target={[FALCON[0], 3.2, FALCON[2]]} intensity={60} angle={0.5} shadows />

      <Exhibit id="E3">
        <SentinelSatellite position={SENTINEL} footprint={SWATH} ceiling={SIZE.height} />
      </Exhibit>
      <Spotlight target={SENTINEL} color="#ffe6b8" intensity={45} angle={0.4} />

      <Exhibit id="E4">
        <DeepseaChallenger position={CHALLENGER} />
      </Exhibit>
      <Spotlight target={[CHALLENGER[0], 2.6, CHALLENGER[2]]} color="#bfe4ff" intensity={50} angle={0.5} />
    </>
  );
}

/**
 * Where each exhibit is seen from, and a text alternative of what stands there. Titles come from
 * the catalog; the descriptions describe the objects, because for some visitors they are the
 * whole piece. The full dossier (past, present, effects, compromise, sources) is the shared
 * exhibit panel's job (D1), keyed by the same IDs.
 */
const VIEWS: Partial<Record<ExhibitId, Omit<RoomExhibit, 'id' | 'title'>>> = {
  E1: {
    description:
      'A stylised Earth, almost three metres across, hangs under the vault inside a lattice of slowly turning orbits, each dotted with small satellites. It stands for the internet constellations that now ring the planet in low orbit.',
    look: EARTH,
    stand: [0, 3.4],
  },
  E2: {
    description:
      'A six-metre model of a Falcon 9 first stage, white with a black interstage, grid fins and four landing legs, stands on a circular landing pad. A translucent projection replays its descent and touchdown. Above it hangs a model of the Orion spacecraft that carried the Artemis II crew around the Moon.',
    look: [FALCON[0], 3.1, FALCON[2]],
    stand: [-1.2, 1.6],
  },
  E3: {
    description:
      'A model of the Sentinel-1 radar satellite hangs high on the right: a gold-foiled body, a long radar antenna and a solar wing. A pale beam falls from the antenna to a radar picture on the floor, crossed by a moving scan line. The picture is an illustration, not real satellite data.',
    look: SENTINEL,
    stand: [1.6, 1.8],
  },
  E4: {
    description:
      'The DEEPSEA CHALLENGER stands upright in a dark-blue pool: a lime-green, torpedo-like body over five metres tall, with the pilot’s steel sphere at its foot and a bar of lights. Bubbles rise around it, and a titanium gauge marks one tick for every kilometre of its dive.',
    look: [CHALLENGER[0], 2.4, CHALLENGER[2]],
    stand: [0.4, 4.4],
  },
};

export const explorationRoom: RoomDefinition = {
  size: SIZE,
  doors: { next: NEXT_DOOR, previous: PREVIOUS_DOOR },
  exhibits: explorationExhibits.flatMap((exhibit) => {
    const view = VIEWS[exhibit.id];
    return view ? [{ id: exhibit.id, title: exhibit.title, ...view }] : [];
  }),
  Contents: ExplorationContents,
};
