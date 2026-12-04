import { useCursor } from '@react-three/drei';
import { useFrame, useThree, type RootState, type ThreeEvent } from '@react-three/fiber';
import { useEffect, useLayoutEffect, useMemo, useRef, useState, type ComponentProps, type ReactNode } from 'react';
import { MeshBasicMaterial, Object3D } from 'three';
import { DRAG_THRESHOLD } from './room-geometry';
import { useRoom } from './room-context';
import { Block } from './room-kit';
import { contactShadowTexture } from './room-textures';
import type { Vec3 } from './rooms/types';

/*
 * The toolkit for room contents. Everything here is optional: a room can hold any React Three
 * Fiber JSX. See ./rooms/README.md.
 */

export { useRoom } from './room-context';
export { Block, finishes, standard, glow } from './room-kit';
export { wallMount } from './room-geometry';
export type { RoomDefinition, RoomExhibit, Vec3 } from './rooms/types';

/**
 * Makes everything inside it a clickable exhibit: clicking walks the visitor to the exhibit with
 * the same `id` in the room file and shows its title and description. Takes any group props.
 */
export function Exhibit({ id, children, ...group }: { id: string; children: ReactNode } & ComponentProps<'group'>) {
  const { exhibitIds, selectExhibit } = useRoom();
  const canvas = useThree((state) => state.gl.domElement);
  const [hovered, setHovered] = useState(false);
  const known = exhibitIds.has(id);
  useCursor(hovered && known, 'pointer', 'grab', canvas);

  useEffect(() => {
    if (!known && process.env.NODE_ENV !== 'production') {
      console.warn(`<Exhibit id="${id}"> has no matching entry in the room's exhibits, so it is not clickable.`);
    }
  }, [id, known]);

  function choose(event: ThreeEvent<MouseEvent>) {
    if (!known || event.delta > DRAG_THRESHOLD) return;
    event.stopPropagation();
    selectExhibit(id);
  }

  function hover(event: ThreeEvent<PointerEvent>, value: boolean) {
    event.stopPropagation();
    setHovered(value);
  }

  return (
    <group
      {...group}
      onClick={choose}
      onPointerOver={(event) => hover(event, true)}
      onPointerOut={(event) => hover(event, false)}
    >
      {children}
    </group>
  );
}

/**
 * Runs `callback` every frame to animate contents. The room only draws frames on demand, so this
 * keeps drawing while mounted: use it only for things that really move. It stops under reduced
 * motion, pauses with a hidden tab or while the room waits hidden beside the current one, and
 * with `shadows` redraws the shadow maps each frame.
 */
export function useRoomFrame(
  callback: (state: RootState, delta: number) => void,
  { shadows = false }: { shadows?: boolean } = {},
) {
  const { reducedMotion, shown } = useRoom();
  const invalidate = useThree((state) => state.invalidate);
  const latest = useRef(callback);
  useLayoutEffect(() => {
    latest.current = callback;
  });
  useEffect(() => {
    if (!reducedMotion) invalidate();
  }, [reducedMotion, invalidate]);
  // A hidden room resumes when shown: the doorway walk that shows it draws every frame.
  useFrame((state, delta) => {
    if (reducedMotion || !shown.current) return;
    // After an idle spell the first delta can be seconds long; cap it so motion does not jump.
    latest.current(state, Math.min(delta, 0.1));
    if (shadows) state.gl.shadowMap.needsUpdate = true;
    state.invalidate();
  });
}

/** A travertine plinth with a brass band, standing on the floor at `position` ([x, 0, z] usually). */
export function Plinth({
  position = [0, 0, 0],
  rotation = 0,
  size = [1.8, 0.95, 1.2],
}: {
  position?: Vec3;
  /** Turn about the vertical axis, in radians. */
  rotation?: number;
  /** Width, height and depth. Put objects on top at y = height. */
  size?: Vec3;
}) {
  const { surfaces } = useRoom();
  const [width, height, depth] = size;
  return (
    <group position={position} rotation-y={rotation}>
      <ContactShadow size={[width + 0.7, depth + 0.7]} />
      <Block position={[0, 0.06, 0]} size={[width + 0.16, 0.12, depth + 0.15]} finish="wallShadow" cast />
      <Block position={[0, (height - 0.22) / 2 + 0.11, 0]} size={[width, height - 0.22, depth]} material={surfaces.plinth} cast />
      <Block position={[0, height - 0.07, 0]} size={[width + 0.1, 0.08, depth + 0.08]} material={surfaces.brass} cast />
      <Block position={[0, height - 0.015, 0]} size={[width, 0.03, depth]} finish="wallShadow" cast />
    </group>
  );
}

/** A soft dark patch on the floor where an object stands, faking the occlusion at its foot. */
export function ContactShadow({ position = [0, 0, 0], size = [1.5, 1.5] }: { position?: Vec3; size?: [number, number] }) {
  const material = useMemo(
    () => new MeshBasicMaterial({ color: '#000000', alphaMap: contactShadowTexture(), transparent: true, depthWrite: false }),
    [],
  );
  useEffect(() => () => material.dispose(), [material]);
  return (
    <mesh position={[position[0], position[1] + 0.004, position[2]]} rotation-x={-Math.PI / 2} material={material} renderOrder={1}>
      <planeGeometry args={size} />
    </mesh>
  );
}

/**
 * A ceiling track light aimed at `target`. Hung above and in front of it unless `position` is
 * given. Skipped on software renderers; `shadows` costs a shadow map, so use it sparingly.
 */
export function Spotlight({
  target,
  position,
  color = '#ffe1a8',
  intensity = 40,
  angle = 0.45,
  shadows = false,
}: {
  target: Vec3;
  position?: Vec3;
  color?: string;
  intensity?: number;
  angle?: number;
  shadows?: boolean;
}) {
  const { quality, size } = useRoom();
  const aim = useMemo(() => new Object3D(), []);
  if (quality === 'lite') return null;
  const from: Vec3 = position ?? [target[0], size.height - 0.15, target[2] + 1.9];
  return (
    <>
      <primitive object={aim} position={target} />
      <spotLight
        position={from}
        target={aim}
        color={color}
        intensity={intensity}
        distance={Math.hypot(from[0] - target[0], from[1] - target[1], from[2] - target[2]) * 2.2}
        angle={angle}
        penumbra={0.8}
        decay={2}
        castShadow={shadows}
        shadow-mapSize={[1024, 1024]}
        shadow-bias={-0.0004}
        shadow-normalBias={0.02}
        shadow-radius={4}
      />
    </>
  );
}
