'use client';

import { Html, OrbitControls, useCursor } from '@react-three/drei';
import { Canvas, useFrame, useThree, type ThreeEvent } from '@react-three/fiber';
import { Component, useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState, type ReactNode, type RefObject } from 'react';
import {
  ACESFilmicToneMapping,
  MathUtils,
  Matrix4,
  MeshStandardMaterial,
  PerspectiveCamera,
  Quaternion,
  Raycaster,
  Vector3,
  type Group,
  type WebGLRenderer,
} from 'three';
import { RoomSceneContext, roomMaterials, type RoomScene, type SceneQuality } from './room-context';
import {
  DRAG_THRESHOLD,
  EYE_HEIGHT,
  doorStop,
  entrance,
  exhibitStop,
  floorStop,
  orbitLimits,
  roomDoors,
  type DoorFrame,
  type OrbitLimits,
  type Point,
  type Stop,
} from './room-geometry';
import { RoomShell, doorTransform } from './room-shell';
import type { Doorway, RoomDefinition, Vec3 } from './rooms/types';

/** Where the visitor can walk: a point on the floor, an exhibit, or a doorway to a neighbouring room. */
export type Target =
  | { kind: 'floor'; id: number; point: Point }
  | { kind: 'exhibit'; id: string }
  | { kind: 'door'; id: Doorway };

export function targetKey(target: Target) {
  return `${target.kind}:${target.id}`;
}

// Walking pace in metres per second, and the length of one step.
const WALK_SPEED = 2.6;
const STRIDE_LENGTH = 0.62;
// The first trip flies the camera from the entrance down to eye level.
const FIRST_PERSON_SECONDS = 1.4;
const UP = new Vector3(0, 1, 0);
// The camera keeps this horizontal field of view, so the room reads the same at any aspect.
const HORIZONTAL_FOV = 72;
// Rendering budget: never draw more than 1.75 device pixels per CSS pixel.
const MAX_DPR = 1.75;
// Software renderers rasterise on the CPU: fewer pixels and no MSAA keep them responsive.
const LITE_DPR = 0.75;

export type WalkthroughView = 'third-person' | 'transitioning' | 'first-person';

export interface WalkthroughSceneProps {
  room: RoomDefinition;
  /** This room's accent, and those of the rooms beyond each doorway. */
  accent: string;
  doorAccents: Record<Doorway, string>;
  /** Names of the rooms beyond each doorway, signed above the doors. */
  doorLabels: Record<Doorway, string>;
  destination: Target | null;
  /** Key of the target the visitor has reached, if any. */
  arrived: string | null;
  reducedMotion: boolean;
  onSelect: (target: Target) => void;
  onArrive: (key: string) => void;
  onViewChange: (view: WalkthroughView) => void;
  onAvailabilityChange: (available: boolean) => void;
}

/**
 * Software renderers (SwiftShader, llvmpipe, Windows' WARP under Remote Desktop) draw every
 * pixel on the CPU. They get the lite tier: no shadow maps, no area lights, no MSAA, 0.75 DPR.
 */
const SOFTWARE_RENDERER = /swiftshader|llvmpipe|softpipe|software|basic render|warp/i;

interface WebGLProbe {
  available: boolean;
  quality: SceneQuality;
}

function probeWebGL(): WebGLProbe {
  if (typeof document === 'undefined') return { available: false, quality: 'lite' };
  try {
    const context = document.createElement('canvas').getContext('webgl2');
    if (!context) return { available: false, quality: 'lite' };
    // Firefox reports a sanitised renderer directly; Chromium masks it unless asked for the debug name.
    let renderer = String(context.getParameter(context.RENDERER) ?? '');
    if (/webkit webgl/i.test(renderer)) {
      const debug = context.getExtension('WEBGL_debug_renderer_info');
      if (debug) renderer = String(context.getParameter(debug.UNMASKED_RENDERER_WEBGL) ?? '');
    }
    context.getExtension('WEBGL_lose_context')?.loseContext();
    return { available: true, quality: SOFTWARE_RENDERER.test(renderer) ? 'lite' : 'full' };
  } catch {
    return { available: false, quality: 'lite' };
  }
}

type AvailabilityCallback = WalkthroughSceneProps['onAvailabilityChange'];

function Unavailable({ onAvailabilityChange }: { onAvailabilityChange: AvailabilityCallback }) {
  useEffect(() => onAvailabilityChange(false), [onAvailabilityChange]);
  return null;
}

class SceneBoundary extends Component<{
  children: ReactNode;
  onAvailabilityChange: AvailabilityCallback;
}> {
  state = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  render() {
    return this.state.failed
      ? <Unavailable onAvailabilityChange={this.props.onAvailabilityChange} />
      : this.props.children;
  }
}

/** A room's contents may fail on their own; the room around them stays walkable. */
class ContentsBoundary extends Component<{ children: ReactNode }> {
  state = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  componentDidCatch(error: unknown) {
    console.error('The room contents failed to render; showing the empty room instead.', error);
  }

  render() {
    return this.state.failed ? null : this.props.children;
  }
}

function Availability({ onAvailabilityChange }: { onAvailabilityChange: AvailabilityCallback }) {
  const canvas = useThree((state) => state.gl.domElement);
  const ready = useRef(true);
  useEffect(() => {
    const available = () => { ready.current = true; onAvailabilityChange(true); };
    const unavailable = () => { ready.current = false; onAvailabilityChange(false); };
    onAvailabilityChange(ready.current);
    canvas.addEventListener('webglcontextlost', unavailable);
    canvas.addEventListener('webglcontextrestored', available);
    return () => {
      canvas.removeEventListener('webglcontextlost', unavailable);
      canvas.removeEventListener('webglcontextrestored', available);
    };
  }, [canvas, onAvailabilityChange]);
  return null;
}

/** Keeps the horizontal field of view constant, so portrait phones still see across the room. */
function ResponsiveCamera() {
  const aspect = useThree((state) => state.size.width / Math.max(state.size.height, 1));
  const get = useThree((state) => state.get);
  useLayoutEffect(() => {
    const { camera, invalidate } = get();
    if (!(camera instanceof PerspectiveCamera)) return;
    const halfWidth = Math.tan(MathUtils.degToRad(HORIZONTAL_FOV / 2));
    camera.fov = MathUtils.clamp(MathUtils.radToDeg(2 * Math.atan(halfWidth / aspect)), 38, 64);
    camera.updateProjectionMatrix();
    invalidate();
  }, [aspect, get]);
  return null;
}

/**
 * Shadows are part of the rendering budget: the shadow map is drawn once, then again only on
 * frames where the visitor moves (or animated contents ask). Dragging the view skips the pass.
 */
function budgetShadows({ gl }: { gl: WebGLRenderer }) {
  gl.shadowMap.autoUpdate = false;
  gl.shadowMap.needsUpdate = true;
}

const avatarFinish = {
  coat: new MeshStandardMaterial({ color: '#b9c9b0', roughness: 0.72 }),
  sleeve: new MeshStandardMaterial({ color: '#a6bda8', roughness: 0.75 }),
  trousers: new MeshStandardMaterial({ color: '#4d6257', roughness: 0.85 }),
  shoes: new MeshStandardMaterial({ color: '#263630', roughness: 0.55, metalness: 0.1 }),
  pack: new MeshStandardMaterial({ color: '#263b35', roughness: 0.7 }),
  strap: new MeshStandardMaterial({ color: '#d1c28d', roughness: 0.35, metalness: 0.7 }),
  skin: new MeshStandardMaterial({ color: '#b78a69', roughness: 0.82 }),
  hair: new MeshStandardMaterial({ color: '#352c23', roughness: 0.9 }),
};

interface ExplorerProps {
  destination: Target | null;
  resolveStop: (target: Target, from: Point) => Stop;
  start: Point;
  orbitTarget: Vec3;
  orbit: OrbitLimits;
  reducedMotion: boolean;
  onArrive: (key: string) => void;
  onViewChange: (view: WalkthroughView) => void;
}

function Explorer({ destination, resolveStop, start, orbitTarget, orbit, reducedMotion, onArrive, onViewChange }: ExplorerProps) {
  const avatar = useRef<Group>(null);
  const body = useRef<Group>(null);
  const leftLeg = useRef<Group>(null);
  const rightLeg = useRef<Group>(null);
  const leftArm = useRef<Group>(null);
  const rightArm = useRef<Group>(null);
  const firstPerson = useRef(false);
  const destinationKey = destination ? targetKey(destination) : null;
  const travel = useRef({
    key: null as string | null,
    stop: null as Stop | null,
    startedAt: 0,
    elapsed: 0,
    duration: 1,
    start: new Vector3(),
    cameraStart: new Vector3(),
    cameraEnd: new Vector3(),
    rotationStart: new Quaternion(),
    rotationEnd: new Quaternion(),
    lookTarget: new Vector3(),
    lookMatrix: new Matrix4(),
    eyePosition: new Vector3(),
  });
  const camera = useThree((state) => state.camera);
  const canvas = useThree((state) => state.gl.domElement);
  const invalidate = useThree((state) => state.invalidate);

  useEffect(() => invalidate(), [destinationKey, reducedMotion, invalidate]);

  // First-person look: once the visitor has left the entrance, dragging turns their head.
  useEffect(() => {
    if (destinationKey === null) return;
    let drag: { id: number; x: number; y: number; moved: boolean } | null = null;
    let suppressClick = false;

    function startLook(event: PointerEvent) {
      if (!event.isPrimary || event.button !== 0) return;
      suppressClick = false;
      const walk = travel.current;
      if (!firstPerson.current || walk.key !== destinationKey || walk.elapsed < walk.duration) return;
      camera.rotation.reorder('YXZ');
      drag = { id: event.pointerId, x: event.clientX, y: event.clientY, moved: false };
    }

    function moveLook(event: PointerEvent) {
      if (!drag || drag.id !== event.pointerId) return;
      const dx = event.clientX - drag.x;
      const dy = event.clientY - drag.y;
      if (!drag.moved && Math.hypot(dx, dy) <= DRAG_THRESHOLD) return;
      drag.moved = true;
      drag.x = event.clientX;
      drag.y = event.clientY;
      // Turning is free all the way round; looking up and down stops short of straight up or down.
      camera.rotation.y -= dx * 0.005;
      camera.rotation.x = MathUtils.clamp(camera.rotation.x - dy * 0.005, -1.05, 1.05);
      invalidate();
    }

    function endLook(event: PointerEvent) {
      if (!drag || drag.id !== event.pointerId) return;
      suppressClick = drag.moved;
      drag = null;
    }

    function cancelLook() {
      drag = null;
      suppressClick = false;
    }

    function ignoreDragClick(event: MouseEvent) {
      if (!suppressClick) return;
      event.stopPropagation();
      suppressClick = false;
    }

    canvas.addEventListener('pointerdown', startLook);
    canvas.addEventListener('click', ignoreDragClick, true);
    window.addEventListener('pointermove', moveLook);
    window.addEventListener('pointerup', endLook);
    window.addEventListener('pointercancel', cancelLook);
    window.addEventListener('blur', cancelLook);
    return () => {
      canvas.removeEventListener('pointerdown', startLook);
      canvas.removeEventListener('click', ignoreDragClick, true);
      window.removeEventListener('pointermove', moveLook);
      window.removeEventListener('pointerup', endLook);
      window.removeEventListener('pointercancel', cancelLook);
      window.removeEventListener('blur', cancelLook);
    };
  }, [camera, canvas, destinationKey, invalidate]);

  // The frame state's camera is the same object as the hook's; R3F hands it over for per-frame writes.
  useFrame(({ gl, camera }) => {
    const player = avatar.current;
    if (!destination || !destinationKey || !player || !body.current || !leftLeg.current || !rightLeg.current || !leftArm.current || !rightArm.current) {
      return;
    }

    const walk = travel.current;
    // Travel runs on wall-clock time from the trip's first frame. Demand rendering may have been
    // idle before it, and a slow device takes bigger steps but still arrives on time.
    const now = performance.now();
    if (walk.key !== destinationKey || !walk.stop) {
      const stop = resolveStop(destination, [player.position.x, player.position.z]);
      walk.key = destinationKey;
      walk.stop = stop;
      walk.start.copy(player.position);
      walk.startedAt = now;
      walk.elapsed = 0;
      const distance = Math.hypot(stop.x - walk.start.x, stop.z - walk.start.z);
      walk.duration = MathUtils.clamp(distance / WALK_SPEED, 0.6, 4.5);
      // The first trip also flies the camera from the entrance down to eye level: give it time.
      if (!firstPerson.current) walk.duration = Math.max(walk.duration, FIRST_PERSON_SECONDS);
      walk.cameraStart.copy(camera.position);
      walk.rotationStart.copy(camera.quaternion);
      walk.cameraEnd.set(stop.x, EYE_HEIGHT, stop.z);
      walk.lookTarget.set(...stop.look);
      walk.lookMatrix.lookAt(walk.cameraEnd, walk.lookTarget, UP);
      walk.rotationEnd.setFromRotationMatrix(walk.lookMatrix);
      if (!firstPerson.current && !reducedMotion) onViewChange('transitioning');
    }
    if (walk.elapsed >= walk.duration) return;

    const stop = walk.stop;
    walk.elapsed = reducedMotion ? walk.duration : Math.min(walk.duration, (now - walk.startedAt) / 1000);
    const progress = walk.elapsed / walk.duration;
    const eased = MathUtils.smoothstep(progress, 0, 1);
    const nextX = MathUtils.lerp(walk.start.x, stop.x, eased);
    const nextZ = MathUtils.lerp(walk.start.z, stop.z, eased);
    player.position.set(nextX, 0, nextZ);

    // Walk facing the direction of travel, then turn to face what the stop looks at.
    const moved = Math.hypot(stop.x - walk.start.x, stop.z - walk.start.z) > 1e-3;
    const facing = Math.atan2(stop.look[0] - stop.x, stop.look[2] - stop.z);
    const heading = moved ? Math.atan2(stop.x - walk.start.x, stop.z - walk.start.z) : facing;
    const turn = Math.atan2(Math.sin(facing - heading), Math.cos(facing - heading));
    player.rotation.y = heading + turn * MathUtils.smoothstep(progress, 0.76, 1);

    // Step count follows the distance walked, so short and long trips share one cadence.
    const steps = Math.max(2, Math.round((walk.duration * WALK_SPEED) / STRIDE_LENGTH));
    const phase = progress * Math.PI * steps;
    const envelope = reducedMotion || progress === 1 ? 0 : Math.sin(progress * Math.PI) ** 0.5;
    const stride = Math.sin(phase) * 0.55 * envelope;
    const bob = Math.abs(Math.sin(phase)) * envelope;
    leftLeg.current.rotation.x = stride;
    rightLeg.current.rotation.x = -stride;
    leftArm.current.rotation.x = -stride * 0.75;
    rightArm.current.rotation.x = stride * 0.75;
    body.current.position.y = bob * 0.045;

    camera.position.lerpVectors(walk.cameraStart, walk.cameraEnd, eased);
    // In first person the avatar is hidden, so the step shows as a slight head bob instead.
    if (firstPerson.current) camera.position.y += bob * 0.03;
    camera.quaternion.slerpQuaternions(walk.rotationStart, walk.rotationEnd, eased);
    // Hide the mesh before the camera reaches the character's head.
    player.visible &&= camera.position.distanceToSquared(walk.eyePosition.set(nextX, EYE_HEIGHT, nextZ)) > 1;
    gl.shadowMap.needsUpdate = true;

    if (progress < 1) {
      invalidate();
      return;
    }
    if (!firstPerson.current) {
      firstPerson.current = true;
      onViewChange('first-person');
    }
    onArrive(destinationKey);
  });

  return (
    <>
      {destination === null && (
        <OrbitControls
          target={orbitTarget}
          enableDamping={!reducedMotion}
          enablePan={false}
          enableZoom={false}
          {...orbit}
        />
      )}
      <group ref={avatar} position={[start[0], 0, start[1]]} rotation-y={Math.PI}>
        <group ref={body}>
          <group ref={leftLeg} position={[-0.13, 0.63, 0]}>
            <Leg />
          </group>
          <group ref={rightLeg} position={[0.13, 0.63, 0]}>
            <Leg />
          </group>
          <mesh position={[0, 0.94, 0]} material={avatarFinish.coat} castShadow>
            <capsuleGeometry args={[0.26, 0.32, 6, 16]} />
          </mesh>
          {[-1, 1].map((side) => (
            <group key={side} ref={side < 0 ? leftArm : rightArm} position={[side * 0.31, 1.14, 0.02]}>
              <mesh position={[0, -0.22, 0]} rotation-z={side * -0.2} material={avatarFinish.sleeve} castShadow>
                <capsuleGeometry args={[0.073, 0.31, 4, 10]} />
              </mesh>
            </group>
          ))}
          <mesh position={[0, 0.98, -0.23]} scale={[0.35, 0.4, 0.18]} material={avatarFinish.pack} castShadow>
            <boxGeometry />
          </mesh>
          <mesh position={[0, 1.045, -0.324]} scale={[0.21, 0.024, 0.01]} material={avatarFinish.strap}>
            <boxGeometry />
          </mesh>
          <mesh position={[0, 1.39, 0]} material={avatarFinish.skin} castShadow>
            <sphereGeometry args={[0.17, 24, 16]} />
          </mesh>
          <mesh position={[0, 1.43, -0.022]} scale={[1.045, 0.8, 1.025]} material={avatarFinish.hair}>
            <sphereGeometry args={[0.17, 24, 16]} />
          </mesh>
        </group>
      </group>
    </>
  );
}

function Leg() {
  return (
    <>
      <mesh position={[0, -0.23, 0]} material={avatarFinish.trousers} castShadow>
        <capsuleGeometry args={[0.088, 0.33, 4, 10]} />
      </mesh>
      <mesh position={[0, -0.55, 0.025]} scale={[0.185, 0.126, 0.265]} material={avatarFinish.shoes} castShadow>
        <boxGeometry />
      </mesh>
    </>
  );
}

const labelStyle = {
  pointerEvents: 'none',
  borderRadius: '999px',
  padding: '0.3rem 0.75rem',
  whiteSpace: 'nowrap',
  fontSize: '0.75rem',
  fontWeight: 650,
} as const;

/** An invisible hit volume in the doorway, raycast only, with the next room's name above it. */
function DoorTarget({ doorway, frame, label, onSelect }: {
  doorway: Doorway;
  frame: DoorFrame;
  label: string;
  onSelect: (target: Target) => void;
}) {
  const canvas = useThree((state) => state.gl.domElement);
  // Portrait screens put side doorways at the very edges, where a sign would be cut off.
  const landscape = useThree((state) => state.size.width >= state.size.height);
  const [hovered, setHovered] = useState(false);
  useCursor(hovered, 'pointer', 'grab', canvas);
  const { position, rotationY } = doorTransform(frame);

  function choose(event: ThreeEvent<MouseEvent>) {
    if (event.delta > DRAG_THRESHOLD) return;
    event.stopPropagation();
    onSelect({ kind: 'door', id: doorway });
  }

  return (
    <group position={position} rotation-y={rotationY}>
      <mesh
        position={[0.3, frame.height / 2, 0]}
        visible={false}
        onClick={choose}
        onPointerOver={() => setHovered(true)}
        onPointerOut={() => setHovered(false)}
      >
        <boxGeometry args={[0.8, frame.height, frame.width + 0.3]} />
      </mesh>
      {/* The HUD repeats the name for assistive technology. */}
      <Html center position={[0.1, frame.height - 0.85, 0]} zIndexRange={[7, 1]} style={{
        ...labelStyle,
        display: landscape ? 'block' : 'none',
        color: '#f3ead6',
        background: hovered ? 'rgb(32 48 39 / 0.95)' : 'rgb(17 26 21 / 0.82)',
        border: '1px solid rgb(205 176 131 / 0.5)',
      }}>
        <span aria-hidden="true">{label}</span>
      </Html>
    </group>
  );
}

/**
 * The floor: a click walks there, unless something in the room's contents stands in front of
 * the floor under the pointer. Contents without handlers are not in R3F's hit list, so check them.
 */
// One raycaster for floor clicks; it is only used synchronously inside a click handler.
const floorRay = new Raycaster();

function WalkableFloor({ room, contents, onSelect }: {
  room: RoomDefinition;
  contents: RefObject<Group | null>;
  onSelect: (target: Target) => void;
}) {
  const camera = useThree((state) => state.camera);
  const clicks = useRef(0);

  function walk(event: ThreeEvent<MouseEvent>) {
    if (event.delta > DRAG_THRESHOLD) return;
    if (event.intersections[0]?.eventObject !== event.eventObject) return;
    if (contents.current) {
      floorRay.set(event.ray.origin, event.ray.direction);
      floorRay.camera = camera;
      const blocker = floorRay.intersectObject(contents.current, true).find((hit) => hit.object.visible);
      if (blocker && blocker.distance < event.distance) return;
    }
    event.stopPropagation();
    clicks.current += 1;
    onSelect({ kind: 'floor', id: clicks.current, point: [event.point.x, event.point.z] });
  }

  return (
    <mesh position={[0, 0.002, 0]} rotation-x={-Math.PI / 2} visible={false} onClick={walk}>
      <planeGeometry args={[room.size.width, room.size.depth]} />
    </mesh>
  );
}

function ArrivalRing({ stop }: { stop: Stop }) {
  return (
    <mesh position={[stop.x, 0.021, stop.z]} rotation-x={-Math.PI / 2}>
      <ringGeometry args={[0.46, 0.5, 48]} />
      <meshBasicMaterial color="#ffe1a8" toneMapped={false} transparent opacity={0.9} />
    </mesh>
  );
}

const DOORWAYS: Doorway[] = ['previous', 'next'];

export default function WalkthroughScene({
  room,
  accent,
  doorAccents,
  doorLabels,
  destination,
  arrived,
  reducedMotion,
  onSelect,
  onArrive,
  onViewChange,
  onAvailabilityChange,
}: WalkthroughSceneProps) {
  const [probe] = useState(probeWebGL);
  const quality = probe.quality;
  const full = quality === 'full';
  const contents = useRef<Group>(null);
  const surfaces = useMemo(() => roomMaterials(!full, accent), [full, accent]);
  const doors = useMemo(() => roomDoors(room), [room]);
  const start = useMemo(() => entrance(room.size), [room.size]);
  const orbit = useMemo(() => orbitLimits(room.size, start), [room.size, start]);
  const exhibits = useMemo(() => new Map((room.exhibits ?? []).map((exhibit) => [exhibit.id, exhibit])), [room.exhibits]);
  const accents = useMemo(() => ({ previous: doorAccents.previous, next: doorAccents.next }), [doorAccents.previous, doorAccents.next]);

  const resolveStop = useCallback((target: Target, from: Point): Stop => {
    if (target.kind === 'door') return doorStop(doors[target.id]);
    if (target.kind === 'floor') return floorStop(room.size, from, target.point);
    const exhibit = exhibits.get(target.id);
    return exhibit ? exhibitStop(room.size, exhibit) : floorStop(room.size, from, from);
  }, [doors, exhibits, room.size]);

  const scene = useMemo<RoomScene>(() => ({
    size: room.size,
    quality,
    reducedMotion,
    surfaces,
    exhibitIds: new Set(exhibits.keys()),
    selectExhibit: (id) => onSelect({ kind: 'exhibit', id }),
  }), [room.size, quality, reducedMotion, surfaces, exhibits, onSelect]);

  const arrivedExhibit = destination?.kind === 'exhibit' && arrived === targetKey(destination)
    ? exhibits.get(destination.id)
    : undefined;
  const Contents = room.Contents;
  const camera = useMemo(() => ({
    position: start.camera,
    fov: 46,
    near: 0.1,
    far: Math.max(60, Math.max(room.size.width, room.size.depth) * 4),
  }), [start.camera, room.size]);

  if (!probe.available) return <Unavailable onAvailabilityChange={onAvailabilityChange} />;

  return (
    <SceneBoundary onAvailabilityChange={onAvailabilityChange}>
      <Canvas
        aria-hidden="true"
        data-testid="walkthrough-canvas"
        data-quality={quality}
        camera={camera}
        dpr={full ? [1, MAX_DPR] : LITE_DPR}
        frameloop="demand"
        shadows={full ? 'percentage' : false}
        gl={{ antialias: full, powerPreference: 'low-power', toneMapping: ACESFilmicToneMapping, toneMappingExposure: 1.05 }}
        onCreated={budgetShadows}
        style={{ touchAction: 'none', cursor: 'grab' }}
      >
        <Availability onAvailabilityChange={onAvailabilityChange} />
        <ResponsiveCamera />
        <RoomShell quality={quality} size={room.size} surfaces={surfaces} doors={doors} doorAccents={accents} />
        <RoomSceneContext.Provider value={scene}>
          <group ref={contents}>
            {Contents && (
              <ContentsBoundary>
                <Contents />
              </ContentsBoundary>
            )}
          </group>
        </RoomSceneContext.Provider>
        <WalkableFloor room={room} contents={contents} onSelect={onSelect} />
        {DOORWAYS.map((doorway) => (
          <DoorTarget key={doorway} doorway={doorway} frame={doors[doorway]} label={doorLabels[doorway]} onSelect={onSelect} />
        ))}
        {arrivedExhibit && <ArrivalRing stop={exhibitStop(room.size, arrivedExhibit)} />}
        <Explorer
          destination={destination}
          resolveStop={resolveStop}
          start={start.visitor}
          orbitTarget={start.target}
          orbit={orbit}
          reducedMotion={reducedMotion}
          onArrive={onArrive}
          onViewChange={onViewChange}
        />
      </Canvas>
    </SceneBoundary>
  );
}
