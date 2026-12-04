import { useFrame } from '@react-three/fiber';
import { useMemo, useRef, useState } from 'react';
import { Object3D, type Camera, type Group, type Light } from 'three';
import type { SceneQuality } from './room-context';

/*
 * three.js builds every lit shader for an exact number of point, spot and area lights. Rooms
 * bring their own lights (a spotlight per exhibit, a glow over a centrepiece), so showing the
 * next room during a doorway walk, or dropping the last one on arrival, would change those
 * numbers and recompile every material on screen: seconds of frozen frames. The budget keeps
 * the numbers fixed instead. It counts the lights in view every frame and makes up the
 * difference with dark stand-ins, so shaders compiled once stay valid in every room.
 */

/** Light counts by the kinds three.js compiles shaders for. */
export interface LightCounts {
  point: number;
  /** Spotlights without shadows. */
  spot: number;
  /** Spotlights casting shadows: each also has its own shadow map in the shader. */
  spotShadow: number;
  rect: number;
}

export const NO_LIGHTS: Readonly<LightCounts> = { point: 0, spot: 0, spotShadow: 0, rect: 0 };
const KINDS = Object.keys(NO_LIGHTS) as (keyof LightCounts)[];

/**
 * The most lights any room and a neighbour joined to it have shown together, measured on the
 * six rooms (2026-12-04: Health or Technology with a neighbour in full, Planet with Society in
 * lite). The budget grows past these on its own if a room adds more, at the cost of one recompile
 * while the visitor stands still; raise them when it warns in development.
 */
export const LIGHT_BUDGET: Record<SceneQuality, Readonly<LightCounts>> = {
  full: { point: 9, spot: 9, spotShadow: 1, rect: 8 },
  lite: { point: 1, spot: 0, spotShadow: 0, rect: 0 },
};

/** Marks a room drawn beside the current one: shown during a doorway walk, hidden otherwise. */
export const NEIGHBOUR_ROOM = 'walkthroughNeighbourRoom';
const STAND_IN = 'walkthroughLightStandIn';

function add(total: LightCounts, more: Readonly<LightCounts>) {
  for (const kind of KINDS) total[kind] += more[kind];
}

function lightKind(light: Light): keyof LightCounts | null {
  if ('isPointLight' in light) return 'point';
  if ('isSpotLight' in light) return light.castShadow ? 'spotShadow' : 'spot';
  if ('isRectAreaLight' in light) return 'rect';
  return null;
}

/** Counts the lights three.js would draw under `root`, which is treated as visible itself. */
export function countLights(root: Object3D, camera: Camera): LightCounts {
  const counts = { ...NO_LIGHTS };
  const visit = (object: Object3D) => {
    if ('isLight' in object && object.layers.test(camera.layers)) {
      const kind = lightKind(object as Light);
      if (kind) counts[kind] += 1;
    }
    for (const child of object.children) if (child.visible) visit(child);
  };
  visit(root);
  return counts;
}

export interface LightTally {
  /** Lights drawn now, stand-ins aside. */
  shown: LightCounts;
  /** Lights the current room needs with its busiest neighbour joined to it. */
  needed: LightCounts;
}

/**
 * Tallies the lights in `scene`. A neighbour room counts toward `shown` only while it is visible,
 * and toward `needed` whether or not it is, since any neighbour may be joined for a walk.
 * `neighbourLights` is asked for a neighbour's own lights: they do not change once it is mounted.
 */
export function tallyLights(
  scene: Object3D,
  camera: Camera,
  neighbourLights: (room: Object3D) => Readonly<LightCounts>,
): LightTally {
  const shown = { ...NO_LIGHTS };
  const beside = { ...NO_LIGHTS };
  let joined: Readonly<LightCounts> = NO_LIGHTS;
  const visit = (object: Object3D) => {
    if (object.userData[STAND_IN]) return;
    if (object.userData[NEIGHBOUR_ROOM]) {
      const own = neighbourLights(object);
      for (const kind of KINDS) beside[kind] = Math.max(beside[kind], own[kind]);
      if (object.visible) joined = own;
      return;
    }
    if (!object.visible) return;
    if ('isLight' in object && object.layers.test(camera.layers)) {
      const kind = lightKind(object as Light);
      if (kind) shown[kind] += 1;
    }
    for (const child of object.children) visit(child);
  };
  visit(scene);
  const needed = { ...shown };
  for (const kind of KINDS) needed[kind] += beside[kind];
  add(shown, joined);
  return { shown, needed };
}

/** The budget after `needed`: never smaller than before, so compiled shaders stay valid. */
export function growBudget(budget: Readonly<LightCounts>, needed: Readonly<LightCounts>): Readonly<LightCounts> {
  return KINDS.some((kind) => needed[kind] > budget[kind])
    ? Object.fromEntries(KINDS.map((kind) => [kind, Math.max(budget[kind], needed[kind])])) as unknown as LightCounts
    : budget;
}

// Far below every room, dark, reaching nowhere.
const OUT_OF_SIGHT: [number, number, number] = [0, -500, 0];
const range = (count: number) => Array.from({ length: count }, (_, index) => index);

/**
 * Dark stand-ins that keep the scene's light counts at the budget. Which of them are on is set
 * every drawn frame, before drawing, from the lights in view.
 */
export function LightBudget({ quality }: { quality: SceneQuality }) {
  const [budget, setBudget] = useState(LIGHT_BUDGET[quality]);
  const standIns = useRef<Group>(null);
  // A mounted neighbour's lights do not change: count them once.
  const ownLights = useMemo(() => new WeakMap<Object3D, LightCounts>(), []);
  const aim = useMemo(() => new Object3D(), []);

  useFrame(({ scene, camera }) => {
    const { shown, needed } = tallyLights(scene, camera, (room) => {
      let own = ownLights.get(room);
      if (!own) {
        own = countLights(room, camera);
        ownLights.set(room, own);
      }
      return own;
    });
    const next = growBudget(budget, needed);
    if (next !== budget) {
      if (process.env.NODE_ENV !== 'production') {
        console.warn('The rooms need more lights than LIGHT_BUDGET allows; raise it to', next, 'to avoid a recompile.');
      }
      setBudget(next);
    }
    const lit = { ...NO_LIGHTS };
    for (const child of standIns.current?.children ?? []) {
      const kind = 'isLight' in child ? lightKind(child as Light) : null;
      if (!kind) continue;
      child.visible = lit[kind] < next[kind] - shown[kind];
      lit[kind] += 1;
    }
  });

  return (
    <group ref={standIns} position={OUT_OF_SIGHT} userData={{ [STAND_IN]: true }}>
      <primitive object={aim} position={[0, -1, 0]} />
      {range(budget.point).map((index) => (
        <pointLight key={`point-${index}`} intensity={0} distance={0.01} />
      ))}
      {range(budget.spot).map((index) => (
        <spotLight key={`spot-${index}`} target={aim} intensity={0} distance={0.01} angle={0.01} />
      ))}
      {/* Its shadow map is never drawn: the light is dark, so the shader reads an empty map. */}
      {range(budget.spotShadow).map((index) => (
        <spotLight key={`shadow-${index}`} target={aim} intensity={0} distance={0.01} angle={0.01} castShadow shadow-autoUpdate={false} shadow-mapSize={[16, 16]} />
      ))}
      {range(budget.rect).map((index) => (
        <rectAreaLight key={`rect-${index}`} intensity={0} width={0.01} height={0.01} />
      ))}
    </group>
  );
}
