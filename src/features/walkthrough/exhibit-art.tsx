import type { ReactNode } from 'react';
import type { GalleryId, Station } from '@/domain/types';
import { Block, finishes } from './room-kit';

/*
 * The object on each plinth, built from original geometry. Every piece is drawn in plinth space:
 * the origin is the plinth's footprint centre on the floor, and the top surface is at y 0.935.
 */

type RoomStation = Exclude<Station, 'future'>;

function SolarPanel() {
  return (
    <>
      <Block position={[0, 0.98, 0.055]} size={[0.94, 0.08, 0.46]} finish="brassDark" cast />
      <Block position={[0, 1.23, -0.04]} size={[0.08, 0.48, 0.18]} finish="wallShadow" cast />
      <group position={[0, 1.53, 0.045]} rotation={[-0.24, -0.14, 0]}>
        <Block position={[0, 0, 0]} size={[1.24, 0.92, 0.075]} finish="solarFrame" cast />
        <Block position={[0, 0, 0.038]} size={[1.16, 0.84, 0.01]} finish="solarGlass" cast />
        {[0, 1, 2, 3].map((column) => (
          <group key={column} position={[(column - 1.5) * 0.284, 0, 0.05]}>
            {[-0.273, 0, 0.273].map((y) => (
              <Block key={y} position={[0, y, 0]} size={[0.266, 0.255, 0.012]} finish="solarCell" cast />
            ))}
          </group>
        ))}
      </group>
    </>
  );
}

function TransitionModel() {
  return (
    <>
      <Block position={[0, 0.97, 0]} size={[1.43, 0.085, 0.93]} finish="modelBase" cast />
      <Block position={[-0.46, 1.1, 0.18]} size={[0.28, 0.18, 0.29]} finish="modelLight" cast />
      <Block position={[-0.46, 1.21, 0.18]} size={[0.32, 0.05, 0.32]} finish="modelRoof" cast />
      <Block position={[0.51, 1.12, -0.11]} size={[0.23, 0.22, 0.22]} finish="modelLight" cast />
      <Block position={[0.56, 1.045, 0.12]} size={[0.21, 0.07, 0.23]} finish="modelGreen" cast />
      {[-0.33, 0.38].map((x) => (
        <Block key={x} position={[x, 1.019, 0.12]} size={[0.25, 0.021, 0.018]} finish="lampWarm" shadows={false} />
      ))}
      <group position={[-0.15, 0.99, -0.12]}>
        <mesh position={[0, 0.355, 0]} material={finishes.turbine} castShadow>
          <cylinderGeometry args={[0.025, 0.065, 0.71, 12]} />
        </mesh>
        <group position={[0, 0.73, 0.045]} rotation={[0, 0.18, -0.26]}>
          {[0, 1, 2].map((blade) => (
            <group key={blade} rotation={[0, 0, blade * Math.PI * 2 / 3]}>
              <Block position={[0, 0.17, 0]} size={[0.06, 0.32, 0.023]} finish="turbine" cast />
            </group>
          ))}
          <mesh material={finishes.brassDark} castShadow>
            <sphereGeometry args={[0.064, 16, 12]} />
          </mesh>
        </group>
      </group>
    </>
  );
}

/** Precision agriculture: a guided tractor working straight furrows on a field section. */
function GuidedTractor() {
  return (
    <>
      <Block position={[0, 0.975, 0]} size={[1.46, 0.08, 0.96]} finish="soil" cast />
      {[-0.33, -0.11, 0.11, 0.33].map((z) => (
        <Block key={z} position={[0, 1.03, z]} size={[1.36, 0.03, 0.07]} finish="crop" cast />
      ))}
      <group position={[0.18, 1.02, 0]} rotation={[0, -0.35, 0]}>
        <Block position={[0, 0.16, 0]} size={[0.42, 0.14, 0.22]} finish="tractor" cast />
        <Block position={[-0.12, 0.31, 0]} size={[0.18, 0.18, 0.2]} finish="glass" shadows={false} />
        <Block position={[-0.12, 0.41, 0]} size={[0.21, 0.025, 0.23]} finish="tractor" cast />
        {/* The guidance receiver on the roof. */}
        <mesh position={[-0.12, 0.45, 0]} material={finishes.lampWarm}>
          <sphereGeometry args={[0.028, 12, 8]} />
        </mesh>
        {[-0.12, 0.12].map((z) => (
          <mesh key={z} position={[-0.12, 0.11, z * 1.05]} rotation={[Math.PI / 2, 0, 0]} material={finishes.tyre} castShadow>
            <cylinderGeometry args={[0.11, 0.11, 0.06, 20]} />
          </mesh>
        ))}
        {[-0.1, 0.1].map((z) => (
          <mesh key={z} position={[0.15, 0.07, z * 1.05]} rotation={[Math.PI / 2, 0, 0]} material={finishes.tyre} castShadow>
            <cylinderGeometry args={[0.07, 0.07, 0.05, 16]} />
          </mesh>
        ))}
      </group>
    </>
  );
}

/** Feeding the world sustainably: stacked growing trays under a lamp bar. */
function GrowingRack() {
  return (
    <>
      {[-0.42, 0.42].map((x) => (
        <Block key={x} position={[x, 1.38, 0]} size={[0.04, 0.88, 0.04]} finish="brassDark" cast />
      ))}
      {[1.02, 1.42].map((y) => (
        <group key={y}>
          <Block position={[0, y, 0]} size={[0.9, 0.06, 0.4]} finish="modelBase" cast />
          {[-0.3, -0.1, 0.1, 0.3].map((x) => (
            <mesh key={x} position={[x, y + 0.08, 0]} material={finishes.crop} castShadow>
              <coneGeometry args={[0.06, 0.12, 7]} />
            </mesh>
          ))}
          <Block position={[0, y + 0.33, 0]} size={[0.8, 0.018, 0.04]} finish="lampWarm" shadows={false} />
        </group>
      ))}
      <Block position={[0, 1.83, 0]} size={[0.9, 0.04, 0.42]} finish="brassDark" cast />
    </>
  );
}

/** For galleries whose exhibits have no model yet: a glass vitrine around a brass orb. */
function Vitrine() {
  return (
    <>
      <mesh position={[0, 1.24, 0]} material={finishes.hologram} castShadow>
        <icosahedronGeometry args={[0.2, 1]} />
      </mesh>
      <Block position={[0, 1.3, 0]} size={[0.8, 0.7, 0.8]} finish="glass" shadows={false} />
    </>
  );
}

const art: Partial<Record<GalleryId, Record<RoomStation, () => ReactNode>>> = {
  planet: { past: SolarPanel, present: TransitionModel },
  essentials: { past: GuidedTractor, present: GrowingRack },
};

export function ExhibitArt({ galleryId, station }: { galleryId: GalleryId; station: RoomStation }) {
  // The art functions are hook-free element builders, so they are called rather than mounted.
  return (art[galleryId]?.[station] ?? Vitrine)();
}
