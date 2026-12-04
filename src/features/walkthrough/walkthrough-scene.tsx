'use client';

import { Html, OrbitControls, useCursor } from '@react-three/drei';
import { Canvas, useFrame, useThree, type ThreeEvent } from '@react-three/fiber';
import { Component, useEffect, useLayoutEffect, useRef, useState, type ReactNode } from 'react';
import {
  ACESFilmicToneMapping,
  MathUtils,
  Matrix4,
  MeshStandardMaterial,
  PerspectiveCamera,
  Quaternion,
  Vector3,
  type Group,
  type WebGLRenderer,
} from 'three';
import type { GalleryId, Station } from '@/domain/types';
import { ARCH_Z, DOOR_SIDE, DOOR_X, DOOR_Z, PLINTH_Z, RoomArt, STATION_X, type RoomArtProps } from './room-art';

/** Where the visitor can walk: a plinth, the Future arch, or a doorway to a neighbouring room. */
export type Waypoint = Station | Doorway;
export type Doorway = 'previous' | 'next';

interface Stop {
  /** Where the visitor stands on arrival. */
  x: number;
  z: number;
  /** What they look at from there. */
  look: Vector3;
}

// Visitors stop in front of a plinth, at the arch, or on a doorway's threshold.
const APPROACH_Z = -1.05;
const EYE_LOOK = 1.56;
function doorStop(side: -1 | 1): Stop {
  return { x: side * (DOOR_X - 1.15), z: DOOR_Z, look: new Vector3(side * (DOOR_X + 3), 1.5, DOOR_Z) };
}

const STOPS: Record<Waypoint, Stop> = {
  past: { x: STATION_X.past, z: APPROACH_Z, look: new Vector3(STATION_X.past, EYE_LOOK, PLINTH_Z) },
  present: { x: STATION_X.present, z: APPROACH_Z, look: new Vector3(STATION_X.present, EYE_LOOK, PLINTH_Z) },
  future: { x: STATION_X.future, z: ARCH_Z + 2.1, look: new Vector3(0, 1.7, ARCH_Z - 1) },
  previous: doorStop(DOOR_SIDE.previous),
  next: doorStop(DOOR_SIDE.next),
};
// Walking pace in metres per second, and the length of one step.
const WALK_SPEED = 2.6;
const STRIDE_LENGTH = 0.62;
// First-person eye height, and how far a pointer may move before a click counts as a drag.
const EYE_HEIGHT = 1.56;
const DRAG_THRESHOLD = 6;
// The first trip flies the camera from the entrance down to eye level.
const FIRST_PERSON_SECONDS = 1.4;
const UP = new Vector3(0, 1, 0);
const CAM_POSITION: [number, number, number] = [0, 3.45, 8.9];
const CAM_TARGET: [number, number, number] = [0, 0.95, -2.3];
// The camera keeps this horizontal field of view, so both plinths and both doorways stay in frame at any aspect.
const HORIZONTAL_FOV = 72;
const CAMERA = { position: CAM_POSITION, fov: 46, near: 0.1, far: 60 };
const START: [number, number, number] = [0, 0, 1.3];
// Rendering budget: never draw more than 1.75 device pixels per CSS pixel.
const MAX_DPR = 1.75;
// Software renderers rasterise on the CPU: fewer pixels and no MSAA keep them responsive.
const LITE_DPR = 0.75;

export type WalkthroughView = 'third-person' | 'transitioning' | 'first-person';

export interface WalkthroughSceneProps {
  galleryId: GalleryId;
  /** Theme accents of this room and of the rooms beyond each doorway. */
  accents: Pick<RoomArtProps, 'accent' | 'previousAccent' | 'nextAccent'>;
  /** Names of the rooms beyond each doorway, shown above the doors. */
  doorLabels: Record<Doorway, string>;
  destination: Waypoint | null;
  arrived: Waypoint | null;
  reducedMotion: boolean;
  onSelectWaypoint: (waypoint: Waypoint) => void;
  onArrive: (waypoint: Waypoint) => void;
  onViewChange: (view: WalkthroughView) => void;
  onAvailabilityChange: (available: boolean) => void;
}

/**
 * Software renderers (SwiftShader, llvmpipe, Windows' WARP under Remote Desktop) draw every
 * pixel on the CPU. They get the lite tier: no shadow maps, no track spotlights, no MSAA, 0.75 DPR.
 */
const SOFTWARE_RENDERER = /swiftshader|llvmpipe|softpipe|software|basic render|warp/i;

export type SceneQuality = 'full' | 'lite';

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

/** Keeps the horizontal field of view constant, so portrait phones still see every plinth. */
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
 * frames where the avatar moves. Dragging the view re-renders the scene without a shadow pass.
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

function Explorer({
  destination,
  reducedMotion,
  onArrive,
  onViewChange,
}: Pick<WalkthroughSceneProps, 'destination' | 'reducedMotion' | 'onArrive' | 'onViewChange'>) {
  const avatar = useRef<Group>(null);
  const body = useRef<Group>(null);
  const leftLeg = useRef<Group>(null);
  const rightLeg = useRef<Group>(null);
  const leftArm = useRef<Group>(null);
  const rightArm = useRef<Group>(null);
  const firstPerson = useRef(false);
  const travel = useRef({
    station: null as Waypoint | null,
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

  useEffect(() => invalidate(), [destination, reducedMotion, invalidate]);

  // First-person look: once the visitor has left the entrance, dragging turns their head.
  useEffect(() => {
    if (destination === null) return;
    let drag: { id: number; x: number; y: number; moved: boolean } | null = null;
    let suppressClick = false;

    function startLook(event: PointerEvent) {
      if (!event.isPrimary || event.button !== 0) return;
      suppressClick = false;
      const walk = travel.current;
      if (!firstPerson.current || walk.station !== destination || walk.elapsed < walk.duration) return;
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
      camera.rotation.y = MathUtils.clamp(camera.rotation.y - dx * 0.005, -1.5, 1.5);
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
  }, [camera, canvas, destination, invalidate]);

  // The frame state's camera is the same object as the hook's; R3F hands it over for per-frame writes.
  useFrame(({ gl, camera }) => {
    const player = avatar.current;
    if (!destination || !player || !body.current || !leftLeg.current || !rightLeg.current || !leftArm.current || !rightArm.current) {
      return;
    }

    const walk = travel.current;
    const stop = STOPS[destination];
    // Travel runs on wall-clock time from the trip's first frame. Demand rendering may have been
    // idle before it, and a slow device takes bigger steps but still arrives on time.
    const now = performance.now();
    if (walk.station !== destination) {
      walk.station = destination;
      walk.start.copy(player.position);
      walk.startedAt = now;
      walk.elapsed = 0;
      const distance = Math.hypot(stop.x - walk.start.x, stop.z - walk.start.z);
      walk.duration = MathUtils.clamp(distance / WALK_SPEED, 0.6, 2.8);
      // The first trip also flies the camera from the entrance down to eye level: give it time.
      if (!firstPerson.current) walk.duration = Math.max(walk.duration, FIRST_PERSON_SECONDS);
      walk.cameraStart.copy(camera.position);
      walk.rotationStart.copy(camera.quaternion);
      walk.cameraEnd.set(stop.x, EYE_HEIGHT, stop.z);
      walk.lookTarget.copy(stop.look);
      walk.lookMatrix.lookAt(walk.cameraEnd, walk.lookTarget, UP);
      walk.rotationEnd.setFromRotationMatrix(walk.lookMatrix);
      if (!firstPerson.current && !reducedMotion) onViewChange('transitioning');
    }
    if (walk.elapsed >= walk.duration) return;

    walk.elapsed = reducedMotion ? walk.duration : Math.min(walk.duration, (now - walk.startedAt) / 1000);
    const progress = walk.elapsed / walk.duration;
    const eased = MathUtils.smoothstep(progress, 0, 1);
    const nextX = MathUtils.lerp(walk.start.x, stop.x, eased);
    const nextZ = MathUtils.lerp(walk.start.z, stop.z, eased);
    player.position.set(nextX, 0, nextZ);

    // Walk facing the direction of travel, then turn to face what the stop looks at.
    const heading = Math.atan2(stop.x - walk.start.x, stop.z - walk.start.z);
    const facing = Math.atan2(stop.look.x - stop.x, stop.look.z - stop.z);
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
    onArrive(destination);
  });

  return (
    <>
      {destination === null && (
        <OrbitControls
          target={CAM_TARGET}
          enableDamping={!reducedMotion}
          enablePan={false}
          enableZoom={false}
          minAzimuthAngle={-0.42}
          maxAzimuthAngle={0.42}
          minPolarAngle={1.02}
          maxPolarAngle={1.42}
        />
      )}
      <group ref={avatar} position={START} rotation-y={Math.PI}>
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

/** Invisible hit volumes, raycast only and never drawn: around each plinth, the arch and each doorway. */
const HIT_BOXES: Record<Waypoint, { position: Vec3; size: Vec3 }> = {
  past: { position: [STATION_X.past, 1.22, PLINTH_Z], size: [2.85, 2.5, 2.05] },
  present: { position: [STATION_X.present, 1.22, PLINTH_Z], size: [2.85, 2.5, 2.05] },
  future: { position: [0, 1.6, ARCH_Z - 0.3], size: [1.9, 3.2, 0.8] },
  previous: { position: [DOOR_SIDE.previous * (DOOR_X + 0.3), 1.5, DOOR_Z], size: [0.8, 3, 1.9] },
  next: { position: [DOOR_SIDE.next * (DOOR_X + 0.3), 1.5, DOOR_Z], size: [0.8, 3, 1.9] },
};

type Vec3 = [number, number, number];

const labelStyle = {
  pointerEvents: 'none',
  borderRadius: '999px',
  padding: '0.3rem 0.75rem',
  whiteSpace: 'nowrap',
  fontSize: '0.75rem',
  fontWeight: 650,
} as const;

function WaypointTarget({
  waypoint,
  active,
  label,
  onSelectWaypoint,
}: { waypoint: Waypoint; active: boolean; label?: string; onSelectWaypoint: (waypoint: Waypoint) => void }) {
  const canvas = useThree((state) => state.gl.domElement);
  // Portrait screens put the doorways at the very edges, where a sign would be cut off.
  const landscape = useThree((state) => state.size.width >= state.size.height);
  const [hovered, setHovered] = useState(false);
  useCursor(hovered, 'pointer', 'grab', canvas);
  const stop = STOPS[waypoint];
  const box = HIT_BOXES[waypoint];
  const exhibit = waypoint === 'past' || waypoint === 'present' || waypoint === 'future';

  function choose(event: ThreeEvent<MouseEvent>) {
    if (event.delta > DRAG_THRESHOLD) return;
    event.stopPropagation();
    onSelectWaypoint(waypoint);
  }

  return (
    <>
      <mesh
        position={box.position}
        visible={false}
        onClick={choose}
        onPointerOver={() => setHovered(true)}
        onPointerOut={() => setHovered(false)}
      >
        <boxGeometry args={box.size} />
      </mesh>
      {/* Doorways carry the name of the room beyond; the HUD repeats it for assistive technology. */}
      {label && (
        // Hung inside the doorway, below the gallery title that overlays the top of the stage.
        <Html center position={[box.position[0] * 0.97, 2.05, DOOR_Z]} zIndexRange={[7, 1]} style={{
          ...labelStyle,
          display: landscape ? 'block' : 'none',
          color: '#f3ead6',
          background: hovered ? 'rgb(32 48 39 / 0.95)' : 'rgb(17 26 21 / 0.82)',
          border: '1px solid rgb(205 176 131 / 0.5)',
        }}>
          <span aria-hidden="true">{label}</span>
        </Html>
      )}
      {exhibit && (
        <>
          <mesh position={[stop.x, 0.021, stop.z]} rotation-x={-Math.PI / 2} visible={active}>
            <ringGeometry args={[0.46, 0.5, 48]} />
            <meshBasicMaterial color="#ffe1a8" toneMapped={false} transparent opacity={0.9} />
          </mesh>
          {/* Always mounted and only hidden: unmounting drei's Html root during a render warns in React 19. */}
          <Html
            center
            position={waypoint === 'future' ? [0, 3.55, ARCH_Z + 0.1] : [stop.x, 2.55, PLINTH_Z + 0.06]}
            zIndexRange={[8, 1]}
            style={{
              ...labelStyle,
              display: active ? 'block' : 'none',
              color: '#1e1d19',
              background: '#ffe1a8',
              boxShadow: '0 0 1.6rem #ffe1a873',
            }}
          >
            <span aria-hidden="true">{waypoint === 'future' ? 'A glimpse of 2046' : 'Exhibit ready'}</span>
          </Html>
        </>
      )}
    </>
  );
}

const WAYPOINTS: Waypoint[] = ['past', 'present', 'future', 'previous', 'next'];

export default function WalkthroughScene({
  galleryId,
  accents,
  doorLabels,
  destination,
  arrived,
  reducedMotion,
  onSelectWaypoint,
  onArrive,
  onViewChange,
  onAvailabilityChange,
}: WalkthroughSceneProps) {
  const [probe] = useState(probeWebGL);
  if (!probe.available) return <Unavailable onAvailabilityChange={onAvailabilityChange} />;
  const full = probe.quality === 'full';

  return (
    <SceneBoundary onAvailabilityChange={onAvailabilityChange}>
      <Canvas
        aria-hidden="true"
        data-testid="walkthrough-canvas"
        data-quality={probe.quality}
        camera={CAMERA}
        dpr={full ? [1, MAX_DPR] : LITE_DPR}
        frameloop="demand"
        shadows={full ? 'percentage' : false}
        gl={{ antialias: full, powerPreference: 'low-power', toneMapping: ACESFilmicToneMapping, toneMappingExposure: 1.05 }}
        onCreated={budgetShadows}
        style={{ touchAction: 'none', cursor: 'grab' }}
      >
        <Availability onAvailabilityChange={onAvailabilityChange} />
        <ResponsiveCamera />
        <RoomArt
          quality={probe.quality}
          galleryId={galleryId}
          accent={accents.accent}
          previousAccent={accents.previousAccent}
          nextAccent={accents.nextAccent}
        />
        <Explorer
          destination={destination}
          reducedMotion={reducedMotion}
          onArrive={onArrive}
          onViewChange={onViewChange}
        />
        {WAYPOINTS.map((waypoint) => (
          <WaypointTarget
            key={waypoint}
            waypoint={waypoint}
            active={arrived === waypoint}
            label={waypoint === 'previous' || waypoint === 'next' ? doorLabels[waypoint] : undefined}
            onSelectWaypoint={onSelectWaypoint}
          />
        ))}
      </Canvas>
    </SceneBoundary>
  );
}
