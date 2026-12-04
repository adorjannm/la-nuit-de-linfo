import { useFrame } from '@react-three/fiber';
import { useRef, type ReactNode } from 'react';
import { Color, Vector3, type Group, type MeshBasicMaterial } from 'three';
import { cultureExhibits } from '@/content/exhibits/culture';
import { cultureSupporting } from '@/content/exhibits/culture-supporting';
import { Exhibit as KitExhibit, Plinth, Spotlight, glow, standard, useRoomFrame, wallMount } from '../kit';
import {
  ArchiveInstallation,
  ExhibitionWall,
  StreamingInstallation,
  StudioInstallation,
  TourismInstallation,
} from './culture-archive/centerpieces';
import {
  ARCADE_BAYS,
  ARCH_SPAN,
  ARCH_SPRING,
  CORE_CENTER,
  CORE_RADIUS,
  CULTURE_DOORS,
  CULTURE_SIZE,
  CULTURE_SUPPORTING_PLACES,
  CULTURE_ZONES,
  facedZone,
  type CultureExhibitId,
} from './culture-archive/layout';
import type { RoomDefinition, RoomExhibit, Vec3 } from './types';

/** Each zone's centrepiece and its plinth (width, height, depth); objects sit on the plinth top. */
const CENTREPIECES: Record<CultureExhibitId, { Piece: () => ReactNode; plinth: Vec3 }> = {
  C1: { Piece: StreamingInstallation, plinth: [1.8, 0.95, 1.1] },
  C2: { Piece: TourismInstallation, plinth: [2.2, 0.7, 2.2] },
  C3: { Piece: StudioInstallation, plinth: [1.9, 0.4, 1.3] },
  C4: { Piece: ArchiveInstallation, plinth: [1.8, 0.95, 1.1] },
};

/*
 * Gallery 05 — Culture: "The Living Archive". Dark limestone arcades, brushed bronze, amber light
 * and restrained burgundy, with four exhibition zones (C1–C4) around the suspended Memory Core.
 * All geometry is original and procedural: no third-party media. Layout: ./culture-archive/layout.ts.
 */

const NO_RAYCAST = () => null;
// TODO(integration): the kit's `Exhibit` types `id` as string & Object3D's numeric `id` (never),
// so a string ID does not typecheck. Remove this alias once #73's kit omits `id` from group props.
const Exhibit = KitExhibit as unknown as (props: { id: string; children: ReactNode }) => ReactNode;
const limestone = standard('#6f665a', 0.86);
const bronze = standard('#9a7446', 0.42, 0.8);
const burgundy = standard('#5c1f2a', 0.7);
const charcoal = standard('#1d1a18', 0.6);
const coreGlow = glow('#ffc879');
const BASE = new Color('#ffc879');

/** One blind arch of the arcade on a side wall: two pilasters and a half-ring of stone. */
function Arch({ side, z }: { side: -1 | 1; z: number }) {
  const x = side * (CULTURE_SIZE.width / 2 - 0.2);
  const radius = ARCH_SPAN / 2;
  return (
    <group position={[x, 0, z]} rotation-y={Math.PI / 2}>
      {[-radius, radius].map((offset) => (
        <mesh key={offset} position={[offset, ARCH_SPRING / 2, 0]} material={limestone} raycast={NO_RAYCAST}>
          <boxGeometry args={[0.45, ARCH_SPRING, 0.4]} />
        </mesh>
      ))}
      <mesh position={[0, ARCH_SPRING, 0]} material={limestone} raycast={NO_RAYCAST}>
        <torusGeometry args={[radius, 0.22, 8, 24, Math.PI]} />
      </mesh>
    </group>
  );
}

/** The suspended Memory Core: a glowing sphere, a particle shell and sound-wave rings that turn toward the faced zone. */
function MemoryCore() {
  const spin = useRef<Group>(null);
  const rings = useRef<MeshBasicMaterial>(null);
  const forward = useRef(new Vector3());
  useRoomFrame((_, delta) => {
    if (spin.current) spin.current.rotation.y += delta * 0.15;
  });
  // Runs on every drawn frame, also under reduced motion: a colour change, not an animation.
  useFrame(({ camera }) => {
    camera.getWorldDirection(forward.current);
    const p = camera.position;
    const zone = facedZone([p.x, p.y, p.z], [forward.current.x, forward.current.y, forward.current.z]);
    const hue = zone ? CULTURE_ZONES.find((entry) => entry.id === zone)?.hue : undefined;
    rings.current?.color.copy(hue ? new Color(hue) : BASE);
  });
  return (
    <group position={CORE_CENTER}>
      {[-0.6, 0, 0.6].map((x) => (
        <mesh key={x} position={[x, (CULTURE_SIZE.height - CORE_CENTER[1]) / 2, 0]} material={bronze} raycast={NO_RAYCAST}>
          <cylinderGeometry args={[0.012, 0.012, CULTURE_SIZE.height - CORE_CENTER[1], 6]} />
        </mesh>
      ))}
      <mesh material={coreGlow}>
        <sphereGeometry args={[CORE_RADIUS, 48, 24]} />
      </mesh>
      <group ref={spin}>
        {[1.15, 1.4, 1.65].map((radius, index) => (
          <mesh key={radius} rotation={[Math.PI / 2 + index * 0.5, index * 0.8, 0]} raycast={NO_RAYCAST}>
            <torusGeometry args={[radius, 0.012, 6, 96]} />
            <meshBasicMaterial ref={index === 0 ? rings : undefined} color="#ffc879" toneMapped={false} />
          </mesh>
        ))}
      </group>
      <pointLight color="#ffbf73" intensity={14} distance={12} decay={2} />
    </group>
  );
}

function CultureContents() {
  return (
    <>
      {ARCADE_BAYS.flatMap((z) => [<Arch key={`l${z}`} side={-1} z={z} />, <Arch key={`r${z}`} side={1} z={z} />])}
      {/* Burgundy runner from the entrance to the core's dais. */}
      <mesh position={[0, 0.006, 3.6]} rotation-x={-Math.PI / 2} material={burgundy} raycast={NO_RAYCAST}>
        <planeGeometry args={[1.6, 9]} />
      </mesh>
      <Exhibit id="memory-core">
        <MemoryCore />
      </Exhibit>
      {CULTURE_ZONES.map((zone) => {
        const exhibit = cultureExhibits.find((entry) => entry.id === zone.id);
        const { Piece, plinth } = CENTREPIECES[zone.id];
        // Plinths and centrepieces turn to face the middle of the room.
        const facing = zone.wall === 'left' ? Math.PI / 2 : -Math.PI / 2;
        const wall = wallMount(CULTURE_SIZE, zone.wall, { along: zone.floor[1], height: 2.6, inset: 0.24 });
        return (
          <group key={zone.id}>
            <group position={wall.position} rotation={wall.rotation}>
              <ExhibitionWall code={zone.id} title={exhibit?.title ?? ''} period={exhibit?.period ?? ''} hue={zone.hue} />
            </group>
            <Exhibit id={zone.id}>
              <Plinth position={[zone.floor[0], 0, zone.floor[1]]} rotation={facing} size={plinth} />
              <group position={[zone.floor[0], plinth[1], zone.floor[1]]} rotation-y={facing}>
                <Piece />
              </group>
            </Exhibit>
            <Spotlight target={zone.look} color="#ffcf8a" />
          </group>
        );
      })}
      <Exhibit id="voice-of-humanity">
        <mesh position={[2.3, 0.6, 0.6]} material={bronze} castShadow>
          <cylinderGeometry args={[0.09, 0.14, 1.2, 16]} />
        </mesh>
        <mesh position={[2.3, 1.35, 0.6]} rotation-x={-Math.PI / 2} material={bronze}>
          <coneGeometry args={[0.28, 0.4, 24, 1, true]} />
        </mesh>
      </Exhibit>
      <Exhibit id="voices-of-identity">
        <mesh position={[-2.9, 0.25, -9.9]} material={limestone} castShadow>
          <boxGeometry args={[1.8, 0.5, 0.6]} />
        </mesh>
        <mesh position={[-2.9, 0.51, -9.9]} material={charcoal}>
          <boxGeometry args={[1.7, 0.02, 0.5]} />
        </mesh>
      </Exhibit>
    </>
  );
}

const zoneExhibits: RoomExhibit[] = cultureExhibits.map((exhibit) => {
  const zone = CULTURE_ZONES.find((entry) => entry.id === exhibit.id);
  if (!zone) throw new Error(`Culture exhibit ${exhibit.id} has no zone.`);
  return { id: exhibit.id, title: exhibit.title, description: exhibit.summary, look: zone.look, stand: zone.stand };
});

const supportingExhibits: RoomExhibit[] = cultureSupporting.map((installation) => {
  const place = CULTURE_SUPPORTING_PLACES.find((entry) => entry.id === installation.id);
  if (!place) throw new Error(`Culture installation ${installation.id} has no place.`);
  return { id: installation.id, title: installation.title, description: installation.summary, look: place.look, stand: place.stand };
});

export const cultureRoom: RoomDefinition = {
  size: CULTURE_SIZE,
  doors: CULTURE_DOORS,
  exhibits: [...zoneExhibits, ...supportingExhibits],
  Contents: CultureContents,
};
