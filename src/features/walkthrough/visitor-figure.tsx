import type { RefObject } from 'react';
import { MeshStandardMaterial, type Group } from 'three';

/*
 * The visitor: one simple, friendly figure shared by the entrance plaza and every room. Built
 * at 1:1 scale with its feet at the origin, facing +z. Original geometry.
 */

const finish = {
  coat: new MeshStandardMaterial({ color: '#b9c9b0', roughness: 0.72 }),
  sleeve: new MeshStandardMaterial({ color: '#a6bda8', roughness: 0.75 }),
  trousers: new MeshStandardMaterial({ color: '#4d6257', roughness: 0.85 }),
  shoes: new MeshStandardMaterial({ color: '#263630', roughness: 0.55, metalness: 0.1 }),
  pack: new MeshStandardMaterial({ color: '#263b35', roughness: 0.7 }),
  strap: new MeshStandardMaterial({ color: '#d1c28d', roughness: 0.35, metalness: 0.7 }),
  skin: new MeshStandardMaterial({ color: '#b78a69', roughness: 0.82 }),
  hair: new MeshStandardMaterial({ color: '#352c23', roughness: 0.9 }),
};

/** The jointed parts a walk animates. */
export interface VisitorLimbs {
  body: Group | null;
  leftLeg: Group | null;
  rightLeg: Group | null;
  leftArm: Group | null;
  rightArm: Group | null;
}

export function emptyLimbs(): VisitorLimbs {
  return { body: null, leftLeg: null, rightLeg: null, leftArm: null, rightArm: null };
}

/**
 * Poses one moment of a stride: `stride` swings legs and arms (radians, signed), `bob` lifts
 * the body (0..1). Zero for both stands the visitor still.
 */
export function poseStride(limbs: VisitorLimbs, stride: number, bob: number) {
  if (limbs.leftLeg) limbs.leftLeg.rotation.x = stride;
  if (limbs.rightLeg) limbs.rightLeg.rotation.x = -stride;
  if (limbs.leftArm) limbs.leftArm.rotation.x = -stride * 0.75;
  if (limbs.rightArm) limbs.rightArm.rotation.x = stride * 0.75;
  if (limbs.body) limbs.body.position.y = bob * 0.045;
}

function Leg() {
  return (
    <>
      <mesh position={[0, -0.23, 0]} material={finish.trousers} castShadow>
        <capsuleGeometry args={[0.088, 0.33, 4, 10]} />
      </mesh>
      <mesh position={[0, -0.55, 0.025]} scale={[0.185, 0.126, 0.265]} material={finish.shoes} castShadow>
        <boxGeometry />
      </mesh>
    </>
  );
}

/** The figure itself. Place and turn it with a parent group; `limbsRef` receives its joints. */
export function VisitorFigure({ limbsRef }: { limbsRef: RefObject<VisitorLimbs> }) {
  return (
    <group ref={(group) => { limbsRef.current.body = group; }}>
      <group ref={(group) => { limbsRef.current.leftLeg = group; }} position={[-0.13, 0.63, 0]}>
        <Leg />
      </group>
      <group ref={(group) => { limbsRef.current.rightLeg = group; }} position={[0.13, 0.63, 0]}>
        <Leg />
      </group>
      <mesh position={[0, 0.94, 0]} material={finish.coat} castShadow>
        <capsuleGeometry args={[0.26, 0.32, 6, 16]} />
      </mesh>
      {([-1, 1] as const).map((side) => (
        <group
          key={side}
          ref={(group) => { limbsRef.current[side < 0 ? 'leftArm' : 'rightArm'] = group; }}
          position={[side * 0.31, 1.14, 0.02]}
        >
          <mesh position={[0, -0.22, 0]} rotation-z={side * -0.2} material={finish.sleeve} castShadow>
            <capsuleGeometry args={[0.073, 0.31, 4, 10]} />
          </mesh>
        </group>
      ))}
      <mesh position={[0, 0.98, -0.23]} scale={[0.35, 0.4, 0.18]} material={finish.pack} castShadow>
        <boxGeometry />
      </mesh>
      <mesh position={[0, 1.045, -0.324]} scale={[0.21, 0.024, 0.01]} material={finish.strap}>
        <boxGeometry />
      </mesh>
      <mesh position={[0, 1.39, 0]} material={finish.skin} castShadow>
        <sphereGeometry args={[0.17, 24, 16]} />
      </mesh>
      <mesh position={[0, 1.43, -0.022]} scale={[1.045, 0.8, 1.025]} material={finish.hair}>
        <sphereGeometry args={[0.17, 24, 16]} />
      </mesh>
    </group>
  );
}
