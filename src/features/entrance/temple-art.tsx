import { memo, useEffect, useMemo } from 'react';
import {
  CylinderGeometry,
  ExtrudeGeometry,
  MeshStandardMaterial,
  Shape,
  type Material,
  type MeshBasicMaterial,
} from 'three';
import { Block, type Vec3 } from '@/features/walkthrough/room-kit';
import { inscriptionTexture, type ExteriorMaterials } from './exterior-kit';

/*
 * The museum seen from outside: a hexastyle temple on a podium, one column per gallery, with
 * a grand stair, an open lit doorway and a frieze carved with the years of the visit.
 * Original geometry, in metres: the plaza is y = 0 and the building faces +z.
 */

/** Podium top, where the columns stand. */
export const PODIUM = 2.4;
const PODIUM_FRONT = 0;
const PODIUM_BACK = -19.5;
const PODIUM_WIDTH = 25;

const STEP_RISE = PODIUM / 12;
const STEP_RUN = 0.42;
const STEP_COUNT = 12;
const STAIR_WIDTH = 13;
export const STAIR_FOOT = STEP_COUNT * STEP_RUN;

/** Front-row column centres: six columns, one per gallery. */
export const COLUMN_XS = [-9, -5.4, -1.8, 1.8, 5.4, 9] as const;
const FRONT_ROW_Z = -1.6;
const SIDE_ROW_ZS = [-5.4, -9.2, -13, -16.8] as const;

const COLUMN_BASE = 0.55;
const SHAFT_HEIGHT = 9.4;
const CAPITAL = 0.72;
/** Top of the capitals, where the entablature begins. */
const ENTABLATURE = PODIUM + COLUMN_BASE + SHAFT_HEIGHT + CAPITAL;
const ARCHITRAVE = 1.1;
const FRIEZE = 1.3;
const CORNICE = 0.55;
/** Base of the pediment. */
export const EAVES = ENTABLATURE + ARCHITRAVE + FRIEZE + CORNICE;
const PEDIMENT_HEIGHT = 3.6;
const PEDIMENT_WIDTH = 21;
/** The highest point of the building. */
export const APEX = EAVES + PEDIMENT_HEIGHT;

const BUILDING_BACK = -17.6;
const FRIEZE_FRONT = -0.78;

/** The cella and its open doorway. */
export const CELLA_FRONT = -5;
const CELLA_WIDTH = 14;
export const DOOR = { width: 3.6, height: 6.4 } as const;

/** Fluted shafts: a faceted cylinder reads as flutes under raking light. */
const shaft = new CylinderGeometry(0.56, 0.66, SHAFT_HEIGHT, 20, 1);
const torus = new CylinderGeometry(0.8, 0.84, 0.25, 24, 1);
const echinus = new CylinderGeometry(0.86, 0.58, 0.4, 24, 1);

function Column({ x, z, stone, fluted }: { x: number; z: number; stone: Material; fluted: Material }) {
  const base = PODIUM;
  return (
    <group position={[x, 0, z]}>
      <Block position={[0, base + 0.15, 0]} size={[1.85, 0.3, 1.85]} material={stone} cast />
      <mesh geometry={torus} material={stone} position={[0, base + 0.425, 0]} castShadow receiveShadow />
      <mesh
        geometry={shaft}
        material={fluted}
        position={[0, base + COLUMN_BASE + SHAFT_HEIGHT / 2, 0]}
        castShadow
        receiveShadow
      />
      <mesh
        geometry={echinus}
        material={stone}
        position={[0, base + COLUMN_BASE + SHAFT_HEIGHT + 0.2, 0]}
        castShadow
        receiveShadow
      />
      <Block position={[0, ENTABLATURE - 0.16, 0]} size={[1.85, 0.32, 1.85]} material={stone} cast />
    </group>
  );
}

function Stair({ stone }: { stone: Material }) {
  return (
    <group>
      {Array.from({ length: STEP_COUNT }, (_, step) => {
        const depth = (STEP_COUNT - step) * STEP_RUN;
        return (
          <Block
            key={step}
            position={[0, step * STEP_RISE + STEP_RISE / 2, PODIUM_FRONT + depth / 2 - 0.01]}
            size={[STAIR_WIDTH, STEP_RISE, depth]}
            material={stone}
          />
        );
      })}
    </group>
  );
}

/** A solid triangle extruded `depth` metres toward +z, its base on y = 0. */
function prism(width: number, height: number, depth: number) {
  const shape = new Shape();
  shape.moveTo(-width / 2, 0);
  shape.lineTo(width / 2, 0);
  shape.lineTo(0, height);
  shape.closePath();
  return new ExtrudeGeometry(shape, { depth, bevelEnabled: false });
}

function Pediment({ materials }: { materials: ExteriorMaterials }) {
  const roofDepth = -0.6 - BUILDING_BACK;
  const geometry = useMemo(() => ({
    roof: prism(PEDIMENT_WIDTH, PEDIMENT_HEIGHT, roofDepth),
    face: prism(PEDIMENT_WIDTH - 1.2, PEDIMENT_HEIGHT - 0.5, 0.3),
  }), [roofDepth]);
  useEffect(() => () => {
    geometry.roof.dispose();
    geometry.face.dispose();
  }, [geometry]);
  const slope = Math.atan2(PEDIMENT_HEIGHT, PEDIMENT_WIDTH / 2);
  const rake = Math.hypot(PEDIMENT_WIDTH / 2, PEDIMENT_HEIGHT) + 0.5;

  return (
    <group position={[0, EAVES, 0]}>
      <mesh geometry={geometry.roof} material={materials.roof} position={[0, 0, BUILDING_BACK]} castShadow receiveShadow />
      {/* The tympanum, set back under the raking cornices. */}
      <mesh geometry={geometry.face} material={materials.stoneShade} position={[0, 0.12, -0.6]} receiveShadow />
      {([-1, 1] as const).map((side) => (
        <Block
          key={side}
          position={[side * (PEDIMENT_WIDTH / 4), PEDIMENT_HEIGHT / 2 + 0.05, -0.3]}
          rotation={[0, 0, -side * slope]}
          size={[rake, 0.48, 0.7]}
          material={materials.stone}
        />
      ))}
      {/* A brass seal of six segments, one per gallery, in the tympanum. */}
      <group position={[0, 1.45, -0.26]}>
        {Array.from({ length: 6 }, (_, segment) => (
          <mesh key={segment} rotation-z={segment * (Math.PI / 3) + Math.PI / 6} material={materials.brass}>
            <ringGeometry args={[0.62, 0.95, 10, 1, 0.06, Math.PI / 3 - 0.12]} />
          </mesh>
        ))}
        <mesh material={materials.brass}>
          <circleGeometry args={[0.42, 32]} />
        </mesh>
      </group>
    </group>
  );
}

function Entablature({ materials, onInscriptionReady }: { materials: ExteriorMaterials; onInscriptionReady: () => void }) {
  const depthBack = BUILDING_BACK;
  const span = (front: number) => ({ z: (front + depthBack) / 2, depth: front - depthBack });
  const architrave = span(-0.62);
  const frieze = span(FRIEZE_FRONT);
  const cornice = span(-0.3);
  const lettering = useMemo(() => {
    const texture = inscriptionTexture(2048, 128, onInscriptionReady);
    return new MeshStandardMaterial({ map: texture, transparent: true, roughness: 0.8, depthWrite: false });
  }, [onInscriptionReady]);
  useEffect(() => () => {
    lettering.map?.dispose();
    lettering.dispose();
  }, [lettering]);

  return (
    <group>
      <Block position={[0, ENTABLATURE + ARCHITRAVE / 2, architrave.z]} size={[20.2, ARCHITRAVE, architrave.depth]} material={materials.stone} cast />
      <Block position={[0, ENTABLATURE + ARCHITRAVE - 0.08, -0.6]} size={[20.3, 0.16, 0.08]} material={materials.stoneShade} />
      <Block position={[0, ENTABLATURE + ARCHITRAVE + FRIEZE / 2, frieze.z]} size={[19.9, FRIEZE, frieze.depth]} material={materials.stone} cast />
      <mesh position={[0, ENTABLATURE + ARCHITRAVE + FRIEZE / 2, FRIEZE_FRONT + 0.012]} material={lettering}>
        <planeGeometry args={[17.6, 1.1]} />
      </mesh>
      <Block position={[0, ENTABLATURE + ARCHITRAVE + FRIEZE + CORNICE / 2, cornice.z]} size={[21.2, CORNICE, cornice.depth]} material={materials.stone} cast />
      <Block position={[0, ENTABLATURE + ARCHITRAVE + FRIEZE + 0.06, -0.38]} size={[21, 0.12, 0.2]} material={materials.brass} />
    </group>
  );
}

function Cella({ materials, door, doorVeil }: { materials: ExteriorMaterials; door: MeshBasicMaterial; doorVeil: MeshBasicMaterial }) {
  const height = ENTABLATURE - PODIUM;
  const wallDepth = 0.6;
  const z = CELLA_FRONT - wallDepth / 2;
  const sideWidth = (CELLA_WIDTH - DOOR.width) / 2;
  const back = CELLA_FRONT - wallDepth;
  const frame = 0.32;
  return (
    <group>
      {/* The body behind the front wall, then the front wall around the doorway. */}
      <Block position={[0, PODIUM + height / 2, (back + BUILDING_BACK) / 2]} size={[CELLA_WIDTH, height, back - BUILDING_BACK]} material={materials.cella} />
      {([-1, 1] as const).map((side) => (
        <Block
          key={side}
          position={[side * (DOOR.width / 2 + sideWidth / 2), PODIUM + height / 2, z]}
          size={[sideWidth, height, wallDepth]}
          material={materials.cella}
        />
      ))}
      <Block position={[0, PODIUM + DOOR.height + (height - DOOR.height) / 2, z]} size={[DOOR.width, height - DOOR.height, wallDepth]} material={materials.cella} />

      {/* Brass frame, a stone lintel and the light inside. */}
      {([-1, 1] as const).map((side) => (
        <Block
          key={side}
          position={[side * (DOOR.width / 2 + frame / 2), PODIUM + DOOR.height / 2, CELLA_FRONT + 0.08]}
          size={[frame, DOOR.height, 0.2]}
          material={materials.brass}
        />
      ))}
      <Block position={[0, PODIUM + DOOR.height + 0.35, CELLA_FRONT + 0.12]} size={[DOOR.width + 1.4, 0.7, 0.3]} material={materials.stone} />
      <Block position={[0, PODIUM + DOOR.height + frame / 2, CELLA_FRONT + 0.08]} size={[DOOR.width + frame * 2, frame, 0.2]} material={materials.brass} />
      <mesh position={[0, PODIUM + DOOR.height / 2, back + 0.02]} material={door}>
        <planeGeometry args={[DOOR.width, DOOR.height]} />
      </mesh>
      <mesh position={[0, PODIUM + DOOR.height / 2, CELLA_FRONT - 0.25]} material={doorVeil}>
        <planeGeometry args={[DOOR.width, DOOR.height]} />
      </mesh>
    </group>
  );
}

function Podium({ materials }: { materials: ExteriorMaterials }) {
  const depth = PODIUM_FRONT - PODIUM_BACK;
  const z = (PODIUM_FRONT + PODIUM_BACK) / 2;
  return (
    <group>
      <Block position={[0, PODIUM / 2, z]} size={[PODIUM_WIDTH, PODIUM, depth]} material={materials.stoneShade} />
      <Block position={[0, 0.22, z + 0.1]} size={[PODIUM_WIDTH + 0.5, 0.44, depth + 0.5]} material={materials.stone} />
      <Block position={[0, PODIUM - 0.14, z + 0.06]} size={[PODIUM_WIDTH + 0.3, 0.28, depth + 0.3]} material={materials.stone} />
      {/* Cheek blocks flank the stair; each carries a bronze brazier. */}
      {([-1, 1] as const).map((side) => (
        <group key={side}>
          <Block
            position={[side * (STAIR_WIDTH / 2 + 0.85), (PODIUM + 0.5) / 2, STAIR_FOOT / 2]}
            size={[1.7, PODIUM + 0.5, STAIR_FOOT]}
            material={materials.stone}
            cast
          />
          <Block
            position={[side * (STAIR_WIDTH / 2 + 0.85), PODIUM + 0.56, STAIR_FOOT / 2]}
            size={[1.9, 0.12, STAIR_FOOT + 0.2]}
            material={materials.stoneShade}
          />
        </group>
      ))}
    </group>
  );
}

/** Where the braziers burn, on the cheek blocks either side of the stair. */
export const BRAZIERS: Vec3[] = ([-1, 1] as const).map((side) => [side * (STAIR_WIDTH / 2 + 0.85), PODIUM + 1.75, STAIR_FOOT - 1.2]);

const bowl = new CylinderGeometry(0.62, 0.22, 0.5, 12, 1, true);
const stem = new CylinderGeometry(0.07, 0.14, 1, 8);

function Brazier({ position, materials, flame }: { position: Vec3; materials: ExteriorMaterials; flame: MeshBasicMaterial }) {
  const [x, y, z] = position;
  return (
    <group position={[x, y, z]}>
      <mesh geometry={bowl} material={materials.brass} castShadow />
      <mesh geometry={stem} material={materials.brass} position={[0, -0.72, 0]} castShadow />
      <mesh material={flame} position={[0, 0.16, 0]}>
        <cylinderGeometry args={[0.5, 0.5, 0.04, 16]} />
      </mesh>
    </group>
  );
}

export interface TempleArtProps {
  materials: ExteriorMaterials;
  door: MeshBasicMaterial;
  doorVeil: MeshBasicMaterial;
  flame: MeshBasicMaterial;
  onInscriptionReady: () => void;
}

// Memoised: the building is static, so the choreography's state changes never reconcile it.
export const TempleArt = memo(function TempleArt({ materials, door, doorVeil, flame, onInscriptionReady }: TempleArtProps) {
  // Faceted stone for the shafts. Their geometry has its own UVs in 0..1, so the travertine is
  // retiled around and along each shaft.
  const fluted = useMemo(() => {
    const material = materials.stone.clone();
    material.flatShading = true;
    material.map = materials.stone.map?.clone() ?? null;
    material.bumpMap = materials.stone.bumpMap?.clone() ?? null;
    material.map?.repeat.set(3.4, SHAFT_HEIGHT / 1.2);
    material.bumpMap?.repeat.set(3.4, SHAFT_HEIGHT / 1.2);
    return material;
  }, [materials.stone]);
  useEffect(() => () => {
    fluted.map?.dispose();
    fluted.bumpMap?.dispose();
    fluted.dispose();
  }, [fluted]);

  return (
    <group>
      <Podium materials={materials} />
      <Stair stone={materials.stone} />
      {COLUMN_XS.map((x) => (
        <Column key={`front${x}`} x={x} z={FRONT_ROW_Z} stone={materials.stone} fluted={fluted} />
      ))}
      {SIDE_ROW_ZS.flatMap((z) =>
        ([-1, 1] as const).map((side) => (
          <Column key={`${side}:${z}`} x={side * 9} z={z} stone={materials.stone} fluted={fluted} />
        )),
      )}
      <Cella materials={materials} door={door} doorVeil={doorVeil} />
      <Entablature materials={materials} onInscriptionReady={onInscriptionReady} />
      <Pediment materials={materials} />
      {BRAZIERS.map((position) => (
        <Brazier key={position[0]} position={position} materials={materials} flame={flame} />
      ))}
    </group>
  );
});
