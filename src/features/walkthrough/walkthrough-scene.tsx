'use client';

import { Html, OrbitControls, useCursor } from '@react-three/drei';
import { Canvas, events as pointerEvents, useFrame, useThree, type RootStore, type ThreeEvent } from '@react-three/fiber';
import {
  Component,
  memo,
  useCallback,
  useEffect,
  useImperativeHandle,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
  type Ref,
  type RefObject,
} from 'react';
import {
  ACESFilmicToneMapping,
  CatmullRomCurve3,
  MathUtils,
  Matrix4,
  PerspectiveCamera,
  Quaternion,
  Raycaster,
  Vector3,
  type Group,
  type Intersection,
  type Object3D,
  type WebGLProgram,
  type WebGLRenderer,
} from 'three';
import { probeWebGL, type SceneQuality } from '@/lib/webgl-probe';
import { LightBudget, NEIGHBOUR_ROOM } from './light-budget';
import { compiledRoom, mountRoom, startPreparation, updatePreparation } from './preparation';
import { RoomSceneContext, roomMaterials, type RoomScene } from './room-context';
import {
  DRAG_THRESHOLD,
  EYE_HEIGHT,
  applyPlacement,
  arrivalStop,
  doorStop,
  doorwayPath,
  entrance,
  exhibitStop,
  floorStop,
  invertPlacement,
  joinRooms,
  orbitLimits,
  roomDoors,
  type DoorFrame,
  type OrbitLimits,
  type Placement,
  type Point,
  type Stop,
} from './room-geometry';
import { RoomShell, doorTransform, type DoorwayState } from './room-shell';
import { ROOMS } from './rooms';
import { ROOM_INFO, neighbourRoom, neighbours, type RoomId } from './rooms/chain';
import type { Doorway, Vec3 } from './rooms/types';
import { SceneLighting, roomBounds, type SceneBounds } from './scene-lighting';
import { VisitorFigure, emptyLimbs, poseStride, type VisitorLimbs } from './visitor-figure';

/**
 * Where the visitor can go: a point on the floor, an exhibit, a doorway, or (after coming through
 * a doorway from a neighbouring room) the spot just inside that doorway.
 */
export type Target =
  | { kind: 'floor'; id: number; point: Point }
  | { kind: 'exhibit'; id: string }
  | { kind: 'door'; id: Doorway }
  | { kind: 'arrival'; id: string; door: Doorway };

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
const IDENTITY: Placement = { position: [0, 0, 0], rotationY: 0 };
// A walk advances by at most this much per frame, or three typical frames on a slower device, so
// a stalled frame slows it instead of skipping it.
const MAX_WALK_STEP = 0.25;
// How long the visitor stands still before the next neighbouring room is prepared, in ms: long
// enough to stay clear of the page's own loading and of a first quick click.
const PREPARE_AFTER = 1500;
// The longest a room's shaders are waited for, in ms: past it a doorway walk starts anyway.
const PREPARE_TIMEOUT = 5000;

export type WalkthroughView = 'third-person' | 'transitioning' | 'first-person';

export interface WalkthroughSceneProps {
  /** The room the page shows. During a doorway walk the next room is drawn joined to it. */
  roomId: RoomId;
  destination: Target | null;
  /** Key of the target the visitor has reached, if any. */
  arrived: string | null;
  reducedMotion: boolean;
  onSelect: (target: Target) => void;
  onArrive: (key: string) => void;
  onViewChange: (view: WalkthroughView) => void;
  onAvailabilityChange: (available: boolean) => void;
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

/** A walk: the points it passes through, where it ends, and how the camera behaves on the way. */
interface Trip {
  points: Point[];
  stop: Stop;
  /** Look along the path (a doorway walk) rather than turning toward the stop throughout. */
  follow: boolean;
  /** Arrive at once, without walking. */
  instant: boolean;
}

interface ExplorerHandle {
  /** Moves the visitor and camera by `placement`, leaving what is on screen unchanged. */
  rebase: (placement: Placement) => void;
}

interface ExplorerProps {
  destination: Target | null;
  /** The destination's trip cannot start yet (the room beyond its doorway is still compiling). */
  waiting: boolean;
  resolveTrip: (target: Target, from: Point) => Trip;
  start: Point;
  cameraPose: { position: Vec3; target: Vec3 };
  orbit: OrbitLimits;
  reducedMotion: boolean;
  onArrive: (key: string) => void;
  onViewChange: (view: WalkthroughView) => void;
  handle: Ref<ExplorerHandle>;
}

function Explorer({ destination, waiting, resolveTrip, start, cameraPose, orbit, reducedMotion, onArrive, onViewChange, handle }: ExplorerProps) {
  const avatar = useRef<Group>(null);
  const limbs = useRef<VisitorLimbs>(emptyLimbs());
  const firstPerson = useRef(false);
  const destinationKey = destination ? targetKey(destination) : null;
  const travel = useRef({
    key: null as string | null,
    trip: null as Trip | null,
    curve: null as CatmullRomCurve3 | null,
    lastFrame: 0,
    /** A running average of frame times while walking, in seconds. */
    frameTime: 1 / 60,
    elapsed: 0,
    duration: 1,
    firstTrip: false,
    cameraOffset: new Vector3(),
    rotationStart: new Quaternion(),
    rotationEnd: new Quaternion(),
    point: new Vector3(),
    tangent: new Vector3(),
    eye: new Vector3(),
    ahead: new Vector3(),
    lookMatrix: new Matrix4(),
    along: new Quaternion(),
    blend: new Quaternion(),
    turn: new Quaternion(),
  });
  const camera = useThree((state) => state.camera);
  const canvas = useThree((state) => state.gl.domElement);
  const invalidate = useThree((state) => state.invalidate);
  const atEntrance = destination === null;

  useEffect(() => invalidate(), [destinationKey, waiting, reducedMotion, invalidate]);

  // At the entrance: the visitor stands at the start, seen from the establishing camera. Runs on
  // mount, and whenever the visitor is sent back to the entrance of a (possibly different) room.
  useLayoutEffect(() => {
    if (!atEntrance) return;
    const player = avatar.current;
    if (player) {
      player.position.set(start[0], 0, start[1]);
      player.rotation.set(0, Math.PI, 0);
      player.visible = true;
    }
    camera.position.set(...cameraPose.position);
    camera.lookAt(...cameraPose.target);
    firstPerson.current = false;
    travel.current.key = null;
    travel.current.trip = null;
    onViewChange('third-person');
    invalidate();
  }, [atEntrance, start, cameraPose, camera, invalidate, onViewChange]);

  useImperativeHandle(handle, () => ({
    rebase(placement) {
      const walk = travel.current;
      const player = avatar.current;
      if (player) {
        const [x, z] = applyPlacement(placement, [player.position.x, player.position.z]);
        player.position.set(x, 0, z);
        player.rotation.y += placement.rotationY;
      }
      const [x, z] = applyPlacement(placement, [camera.position.x, camera.position.z]);
      camera.position.set(x, camera.position.y, z);
      camera.quaternion.premultiply(walk.turn.setFromAxisAngle(UP, placement.rotationY));
      // A finished walk stays finished; its stored path belonged to the old frame.
      walk.elapsed = walk.duration;
      walk.curve = null;
      invalidate();
    },
  }), [camera, invalidate]);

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
    if (!destination || !destinationKey || !player) {
      return;
    }

    const walk = travel.current;
    // Travel runs on wall-clock time from the trip's first frame: demand rendering may have been
    // idle before it, and a slow device takes bigger steps but still arrives on time. A frame far
    // longer than the device's usual (a shader compiling, say) advances it by no more than
    // MAX_WALK_STEP or three usual frames, so the walk is still seen.
    const now = performance.now();
    // While the new trip waits, a walk under way carries on to its end.
    if (walk.key !== destinationKey && !waiting) {
      const trip = resolveTrip(destination, [player.position.x, player.position.z]);
      walk.key = destinationKey;
      walk.trip = trip;
      walk.lastFrame = now;
      walk.elapsed = 0;
      walk.firstTrip = !firstPerson.current;
      const points = trip.points.map(([x, z]) => new Vector3(x, 0, z));
      const curve = points.length > 1 ? new CatmullRomCurve3(points, false, 'centripetal') : null;
      const length = curve ? curve.getLength() : 0;
      walk.curve = length > 0.01 ? curve : null;
      walk.duration = trip.instant || !walk.curve ? 0.001 : MathUtils.clamp(length / WALK_SPEED, 0.6, 7);
      // The first trip also flies the camera from the entrance down to eye level: give it time.
      if (walk.firstTrip && !trip.instant) walk.duration = Math.max(walk.duration, FIRST_PERSON_SECONDS);
      walk.cameraOffset.copy(camera.position).sub(walk.eye.set(player.position.x, EYE_HEIGHT, player.position.z));
      walk.rotationStart.copy(camera.quaternion);
      walk.ahead.set(...trip.stop.look);
      walk.lookMatrix.lookAt(walk.eye.set(trip.stop.x, EYE_HEIGHT, trip.stop.z), walk.ahead, UP);
      walk.rotationEnd.setFromRotationMatrix(walk.lookMatrix);
      // Already standing there (the rebase put the visitor in place): keep the view as it is.
      if (trip.instant && Math.hypot(trip.stop.x - player.position.x, trip.stop.z - player.position.z) < 0.01) {
        walk.rotationEnd.copy(camera.quaternion);
        walk.cameraOffset.set(0, camera.position.y - EYE_HEIGHT, 0);
      }
      if (walk.firstTrip && !reducedMotion && !trip.instant) onViewChange('transitioning');
    }
    if (walk.elapsed >= walk.duration || !walk.trip) return;

    const { stop, follow } = walk.trip;
    const frame = (now - walk.lastFrame) / 1000;
    const step = Math.min(frame, Math.max(MAX_WALK_STEP, walk.frameTime * 3));
    walk.frameTime += (Math.min(frame, 1) - walk.frameTime) * 0.25;
    walk.lastFrame = now;
    walk.elapsed = reducedMotion ? walk.duration : Math.min(walk.duration, walk.elapsed + step);
    const progress = walk.elapsed / walk.duration;
    const eased = MathUtils.smoothstep(progress, 0, 1);
    const at = walk.curve ? walk.curve.getPointAt(eased, walk.point) : walk.point.set(stop.x, 0, stop.z);
    player.position.set(at.x, 0, at.z);

    // Walk facing along the path, then turn to face what the stop looks at.
    const facing = Math.atan2(stop.look[0] - stop.x, stop.look[2] - stop.z);
    let heading = facing;
    if (walk.curve) {
      walk.curve.getTangentAt(Math.min(eased, 0.999), walk.tangent);
      heading = Math.atan2(walk.tangent.x, walk.tangent.z);
    }
    const turn = Math.atan2(Math.sin(facing - heading), Math.cos(facing - heading));
    player.rotation.y = heading + turn * MathUtils.smoothstep(progress, 0.76, 1);

    // Step count follows the distance walked, so short and long trips share one cadence.
    const steps = Math.max(2, Math.round((walk.duration * WALK_SPEED) / STRIDE_LENGTH));
    const phase = progress * Math.PI * steps;
    const envelope = reducedMotion || progress === 1 ? 0 : Math.sin(progress * Math.PI) ** 0.5;
    const stride = Math.sin(phase) * 0.55 * envelope;
    const bob = Math.abs(Math.sin(phase)) * envelope;
    poseStride(limbs.current, stride, bob);

    // The camera rides at eye height. Its starting offset (the entrance view on the first trip)
    // fades out early in the walk, so the descent and the walk are one movement.
    const settle = walk.firstTrip ? Math.min(1, FIRST_PERSON_SECONDS / walk.duration) : 0.3;
    walk.eye.set(at.x, EYE_HEIGHT, at.z);
    camera.position.copy(walk.eye).addScaledVector(walk.cameraOffset, 1 - MathUtils.smoothstep(progress, 0, settle));
    // In first person the avatar is hidden, so the step shows as a slight head bob instead.
    if (firstPerson.current) camera.position.y += bob * 0.03;

    if (follow && walk.curve) {
      // Look where the path goes, level, then settle on the stop's view at the end.
      walk.ahead.set(walk.tangent.x, 0, walk.tangent.z).normalize().add(walk.eye);
      walk.lookMatrix.lookAt(walk.eye, walk.ahead, UP);
      walk.along.setFromRotationMatrix(walk.lookMatrix);
      walk.blend.slerpQuaternions(walk.rotationStart, walk.along, MathUtils.smoothstep(progress, 0, Math.max(settle, 0.25)));
      camera.quaternion.slerpQuaternions(walk.blend, walk.rotationEnd, MathUtils.smoothstep(progress, 0.85, 1));
    } else {
      camera.quaternion.slerpQuaternions(walk.rotationStart, walk.rotationEnd, eased);
    }
    // Hide the mesh before the camera reaches the character's head.
    player.visible &&= camera.position.distanceToSquared(walk.eye) > 1;
    gl.shadowMap.needsUpdate = true;

    if (progress < 1) {
      invalidate();
      return;
    }
    if (!firstPerson.current) {
      firstPerson.current = true;
      player.visible = false;
      onViewChange('first-person');
    }
    if (walk.key === destinationKey) onArrive(destinationKey);
  });

  return (
    <>
      {atEntrance && (
        <OrbitControls
          target={cameraPose.target}
          enableDamping={!reducedMotion}
          enablePan={false}
          enableZoom={false}
          {...orbit}
        />
      )}
      <group ref={avatar} position={[start[0], 0, start[1]]} rotation-y={Math.PI}>
        <VisitorFigure limbsRef={limbs} />
      </group>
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
      {/* The HUD repeats the name for assistive technology. Html hides the sign behind the camera itself. */}
      {landscape && (
        <Html center position={[0.1, frame.height - 0.85, 0]} zIndexRange={[7, 1]} style={{
          ...labelStyle,
          color: '#f3ead6',
          background: hovered ? 'rgb(32 48 39 / 0.95)' : 'rgb(17 26 21 / 0.82)',
          border: '1px solid rgb(205 176 131 / 0.5)',
        }}>
          <span aria-hidden="true">{label}</span>
        </Html>
      )}
    </group>
  );
}

// One raycaster for floor clicks; it is only used synchronously inside a click handler.
const floorRay = new Raycaster();

/**
 * The floor: a click walks there, unless something in the room's contents stands in front of
 * the floor under the pointer. Contents without handlers are not in R3F's hit list, so check them.
 */
function WalkableFloor({ width, depth, contents, onSelect }: {
  width: number;
  depth: number;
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
      <planeGeometry args={[width, depth]} />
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
const JOIN_ORDER: Doorway[] = ['next', 'previous'];
const ignoreExhibit = () => {};
type JoinedDoorway = { doorway: Doorway; state: Exclude<DoorwayState, 'closed'> };

interface RoomInstanceProps {
  id: RoomId;
  placement: Placement;
  /** The room the visitor is in: only it takes clicks and shows doorway signs. */
  primary: boolean;
  /** Drawn. A neighbouring room waits hidden until a doorway walk joins it. */
  shown: boolean;
  joined: JoinedDoorway | null;
  quality: SceneQuality;
  reducedMotion: boolean;
  onSelect: (target: Target) => void;
  /** Called once the shaders of a room mounted hidden are compiled. */
  onPrepared: (id: RoomId) => void;
}

/** three.js's WebGLProgram as it is at runtime: its typings leave out `isReady`. */
type PreparedProgram = WebGLProgram & { isReady: () => boolean };

const NEIGHBOUR = { [NEIGHBOUR_ROOM]: true };
const CURRENT = { [NEIGHBOUR_ROOM]: false };

/**
 * Compiles the shaders of a room mounted hidden, so the doorway walk that shows it does not wait
 * on the GPU. Where the browser compiles in parallel (KHR_parallel_shader_compile) this is off the
 * main thread; elsewhere each shader is finished in its own task, between frames.
 */
function usePrecompile(root: RefObject<Group | null>, enabled: boolean, onDone: () => void) {
  const get = useThree((state) => state.get);
  const done = useRef(onDone);
  useLayoutEffect(() => {
    done.current = onDone;
  });
  useEffect(() => {
    if (!enabled) return;
    let cancelled = false;
    let finished = false;
    let timer = 0;
    const finish = () => {
      if (cancelled || finished) return;
      finished = true;
      done.current();
    };
    // Should the browser never report the shaders ready, the room is used as it is.
    const safety = window.setTimeout(finish, PREPARE_TIMEOUT * 2);
    // Two frames on, the light budget has made room for this room's lights: the shaders are
    // then compiled for the light counts they will be drawn with.
    let frame = requestAnimationFrame(() => {
      frame = requestAnimationFrame(() => {
        const { gl, camera, scene } = get();
        if (!root.current) return finish();
        gl.compileAsync(root.current, camera, scene).then(() => {
          // A program's first use waits for its link (at once for programs already in use): use
          // each now, one per task, rather than on the frame that first draws with it. A program
          // still compiling in parallel is retried a frame later, for a few seconds at most.
          // Without parallel compiling, three.js reports every program ready.
          const pending = [...(gl.info.programs ?? [])] as PreparedProgram[];
          const giveUp = performance.now() + PREPARE_TIMEOUT;
          const next = () => {
            if (cancelled) return;
            if (!pending.length || performance.now() > giveUp) return finish();
            const program = pending.shift()!;
            const ready = program.isReady();
            if (ready) program.getUniforms();
            else pending.push(program);
            timer = window.setTimeout(next, ready ? 0 : 16);
          };
          next();
        }).catch(finish);
      });
    });
    get().invalidate();
    return () => {
      cancelled = true;
      cancelAnimationFrame(frame);
      window.clearTimeout(timer);
      window.clearTimeout(safety);
    };
  }, [enabled, get, root]);
}

/**
 * One room placed in the scene: its shell, its contents and, for the current room, its controls.
 * Memoised: walking changes the destination often; a room changes only when joined or rebased.
 */
const RoomInstance = memo(function RoomInstance({ id, placement, primary, shown, joined, quality, reducedMotion, onSelect, onPrepared }: RoomInstanceProps) {
  const room = ROOMS[id];
  const accent = ROOM_INFO[id].accent;
  const doorways = useMemo(() => neighbours(id), [id]);
  const doorAccents = useMemo(() => ({ previous: doorways.previous.accent, next: doorways.next.accent }), [doorways]);
  const surfaces = useMemo(() => roomMaterials(quality === 'lite', accent), [quality, accent]);
  const doors = useMemo(() => roomDoors(room), [room]);
  const root = useRef<Group>(null);
  const contents = useRef<Group>(null);
  const shownRef = useRef(shown);
  useLayoutEffect(() => {
    shownRef.current = shown;
  }, [shown]);
  // A room mounted as a hidden neighbour is compiled ahead; the room the scene opens with is
  // compiled by its first frame anyway.
  const [mountedHidden] = useState(!shown);
  usePrecompile(root, mountedHidden, () => onPrepared(id));
  const scene = useMemo<RoomScene>(() => ({
    size: room.size,
    quality,
    reducedMotion,
    shown: shownRef,
    surfaces,
    exhibitIds: new Set((room.exhibits ?? []).map((exhibit) => exhibit.id)),
    selectExhibit: primary ? (exhibit) => onSelect({ kind: 'exhibit', id: exhibit }) : ignoreExhibit,
  }), [room, quality, reducedMotion, surfaces, primary, onSelect]);
  const Contents = room.Contents;

  return (
    <group
      ref={root}
      position={placement.position}
      rotation-y={placement.rotationY}
      visible={shown}
      userData={primary ? CURRENT : NEIGHBOUR}
    >
      <RoomShell quality={quality} size={room.size} surfaces={surfaces} doors={doors} doorAccents={doorAccents} joined={joined} />
      <RoomSceneContext.Provider value={scene}>
        <group ref={contents}>
          {Contents && (
            <ContentsBoundary>
              <Contents />
            </ContentsBoundary>
          )}
        </group>
      </RoomSceneContext.Provider>
      {primary && (
        <>
          <WalkableFloor width={room.size.width} depth={room.size.depth} contents={contents} onSelect={onSelect} />
          {DOORWAYS.map((doorway) => (
            <DoorTarget key={doorway} doorway={doorway} frame={doors[doorway]} label={doorways[doorway].name} onSelect={onSelect} />
          ))}
        </>
      )}
    </group>
  );
});

interface Join {
  id: RoomId;
  /** The doorway of the current room the visitor walks through, and the one they arrive by. */
  from: Doorway;
  into: Doorway;
  frame: DoorFrame;
  placement: Placement;
}

/** Everything inside the canvas. Lives as long as the rooms layout, across room changes. */
function RoomsScene({
  roomId,
  destination,
  arrived,
  reducedMotion,
  onSelect,
  onArrive,
  onViewChange,
  quality,
}: Omit<WalkthroughSceneProps, 'onAvailabilityChange'> & { quality: SceneQuality }) {
  const room = ROOMS[roomId];
  const doors = useMemo(() => roomDoors(room), [room]);
  const start = useMemo(() => entrance(room.size), [room.size]);
  const cameraPose = useMemo(() => ({ position: start.camera, target: start.target }), [start]);
  const orbit = useMemo(() => orbitLimits(room.size, start), [room.size, start]);
  const explorer = useRef<ExplorerHandle>(null);
  const invalidate = useThree((state) => state.invalidate);

  // Each neighbouring room has one place in the scene: joined at the doorway that leads to it.
  // The next room comes first, as the one a visitor most likely heads for.
  const besides = useMemo(() => JOIN_ORDER.flatMap((from): Join[] => {
    const id = neighbourRoom(roomId, from);
    if (!id) return [];
    const into: Doorway = from === 'next' ? 'previous' : 'next';
    const frame = roomDoors(ROOMS[id])[into];
    return [{ id, from, into, frame, placement: joinRooms(doors[from], frame) }];
  }), [roomId, doors]);

  // During a walk through a doorway to a neighbouring room, that room is drawn joined to this one.
  const doorway = destination?.kind === 'door' ? destination.id : null;
  const wanted = besides.find((beside) => beside.from === doorway) ?? null;

  // Neighbouring rooms are prepared ahead, hidden, while the visitor stands still: mounted one at
  // a time and their shaders compiled, so a doorway walk only has to show them. Toward a room not
  // prepared yet, it is prepared at once, and the walk waits for its shaders.
  const [preparation, setPreparation] = useState(() => startPreparation(roomId));
  const besideIds = useMemo(() => besides.map((beside) => beside.id), [besides]);
  const prepared = updatePreparation(preparation, roomId, besideIds, wanted?.id ?? null);
  if (prepared !== preparation) setPreparation(prepared);
  const join = wanted && prepared.compiled.includes(wanted.id) ? wanted : null;
  const waiting = wanted !== null && join === null;
  const markPrepared = useCallback((id: RoomId) => setPreparation((current) => compiledRoom(current, id)), [setPreparation]);

  const resting = !destination || arrived === targetKey(destination);
  const unprepared = besideIds.find((id) => !prepared.mounted.includes(id));
  useEffect(() => {
    if (!resting || !unprepared) return;
    // Safari has no idle callbacks: there the delay alone stands in for idleness.
    const idleCallbacks = 'requestIdleCallback' in window;
    let idle = 0;
    const prepare = () => setPreparation((current) => mountRoom(current, roomId, unprepared));
    const timer = window.setTimeout(() => {
      if (idleCallbacks) idle = window.requestIdleCallback(prepare, { timeout: 2000 });
      else prepare();
    }, PREPARE_AFTER);
    return () => {
      window.clearTimeout(timer);
      if (idle) window.cancelIdleCallback(idle);
    };
  }, [resting, unprepared, roomId]);

  const resolveTrip = useCallback((target: Target, from: Point): Trip => {
    const straight = (stop: Stop): Trip => ({ points: [from, [stop.x, stop.z]], stop, follow: false, instant: false });
    switch (target.kind) {
      case 'arrival': {
        const stop = arrivalStop(doors[target.door]);
        return { points: [[stop.x, stop.z]], stop, follow: false, instant: true };
      }
      case 'door': {
        if (join && join.from === target.id) {
          const arrival = arrivalStop(join.frame);
          const [x, z] = applyPlacement(join.placement, [arrival.x, arrival.z]);
          const [lookX, lookZ] = applyPlacement(join.placement, [arrival.look[0], arrival.look[2]]);
          return {
            points: doorwayPath(from, doors[target.id], join.placement, join.frame),
            stop: { x, z, look: [lookX, arrival.look[1], lookZ] },
            follow: true,
            instant: false,
          };
        }
        return straight(doorStop(doors[target.id]));
      }
      case 'floor':
        return straight(floorStop(room.size, from, target.point));
      case 'exhibit': {
        const exhibit = room.exhibits?.find((entry) => entry.id === target.id);
        return straight(exhibit ? exhibitStop(room.size, exhibit) : floorStop(room.size, from, from));
      }
    }
  }, [doors, join, room]);

  // Arriving in the joined room: it becomes the room at the origin. Move the visitor and camera by
  // the inverse of its placement in the same commit, so nothing on screen moves. Declared before
  // the effect that records the join, so it still sees the join when both change together.
  const lastJoin = useRef<Join | null>(null);
  useLayoutEffect(() => {
    const previous = lastJoin.current;
    if (previous && previous.id === roomId) explorer.current?.rebase(invertPlacement(previous.placement));
    lastJoin.current = null;
    invalidate();
  }, [roomId, invalidate]);
  useLayoutEffect(() => {
    lastJoin.current = join;
  }, [join]);

  const bounds = useMemo<SceneBounds>(() => {
    const own = roomBounds(room.size);
    if (!join) return own;
    const { width, depth } = ROOMS[join.id].size;
    const corners = ([[-1, -1], [1, -1], [-1, 1], [1, 1]] as const).map(([sx, sz]) =>
      applyPlacement(join.placement, [(sx * width) / 2, (sz * depth) / 2]));
    return {
      minX: Math.min(own.minX, ...corners.map(([x]) => x)),
      maxX: Math.max(own.maxX, ...corners.map(([x]) => x)),
      minZ: Math.min(own.minZ, ...corners.map(([, z]) => z)),
      maxZ: Math.max(own.maxZ, ...corners.map(([, z]) => z)),
    };
  }, [room.size, join]);

  const joinedHere = useMemo<JoinedDoorway | null>(() => (join ? { doorway: join.from, state: 'open' } : null), [join]);
  const joinedThere = useMemo<JoinedDoorway | null>(() => (join ? { doorway: join.into, state: 'open-without-passage' } : null), [join]);
  const arrivedExhibit = destination?.kind === 'exhibit' && arrived === targetKey(destination)
    ? room.exhibits?.find((exhibit) => exhibit.id === destination.id)
    : undefined;

  return (
    <>
      <SceneLighting quality={quality} size={room.size} bounds={bounds} />
      {/* Keyed by room, so a neighbour keeps its meshes when it becomes the current room, and back. */}
      <RoomInstance key={roomId} id={roomId} placement={IDENTITY} primary shown joined={joinedHere} quality={quality} reducedMotion={reducedMotion} onSelect={onSelect} onPrepared={markPrepared} />
      {besides.filter((beside) => prepared.mounted.includes(beside.id)).map((beside) => (
        <RoomInstance
          key={beside.id}
          id={beside.id}
          placement={beside.placement}
          primary={false}
          shown={beside === join}
          joined={beside === join ? joinedThere : null}
          quality={quality}
          reducedMotion={reducedMotion}
          onSelect={onSelect}
          onPrepared={markPrepared}
        />
      ))}
      {/* Keeps the light counts fixed, so showing or dropping a room never recompiles the shaders. */}
      <LightBudget quality={quality} />
      {arrivedExhibit && <ArrivalRing stop={exhibitStop(room.size, arrivedExhibit)} />}
      <Explorer
        handle={explorer}
        destination={destination}
        waiting={waiting}
        resolveTrip={resolveTrip}
        start={start.visitor}
        cameraPose={cameraPose}
        orbit={orbit}
        reducedMotion={reducedMotion}
        onArrive={onArrive}
        onViewChange={onViewChange}
      />
    </>
  );
}

/** Whether `object` sits in a neighbouring room waiting hidden. Hit volumes are invisible meshes, so look only at rooms. */
function inHiddenRoom(object: Object3D | null) {
  for (let node = object; node; node = node.parent) {
    if (node.userData[NEIGHBOUR_ROOM] && !node.visible) return true;
  }
  return false;
}

/** Pointer events as usual, except that rooms waiting hidden cannot be clicked or hovered. */
function shownEvents(store: RootStore) {
  return {
    ...pointerEvents(store),
    filter: (hits: Intersection[]) => hits.filter((hit) => !inHiddenRoom(hit.object)),
  };
}

export default function WalkthroughScene({ onAvailabilityChange, ...scene }: WalkthroughSceneProps) {
  const [probe] = useState(probeWebGL);
  // Fixed at creation: later rooms place the camera themselves, and R3F re-applies changed options.
  const [camera] = useState(() => ({ position: entrance(ROOMS[scene.roomId].size).camera, fov: 46, near: 0.1, far: 200 }));
  const full = probe.quality === 'full';

  if (!probe.available) return <Unavailable onAvailabilityChange={onAvailabilityChange} />;

  return (
    <SceneBoundary onAvailabilityChange={onAvailabilityChange}>
      <Canvas
        aria-hidden="true"
        data-testid="walkthrough-canvas"
        data-quality={probe.quality}
        camera={camera}
        dpr={full ? [1, MAX_DPR] : LITE_DPR}
        frameloop="demand"
        shadows={full ? 'percentage' : false}
        gl={{ antialias: full, powerPreference: 'low-power', toneMapping: ACESFilmicToneMapping, toneMappingExposure: 1.05 }}
        onCreated={budgetShadows}
        events={shownEvents}
        style={{ touchAction: 'none', cursor: 'grab' }}
      >
        <Availability onAvailabilityChange={onAvailabilityChange} />
        <ResponsiveCamera />
        <RoomsScene {...scene} quality={probe.quality} />
      </Canvas>
    </SceneBoundary>
  );
}
