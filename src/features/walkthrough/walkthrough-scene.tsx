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
import { STATIONS } from '@/domain/constants';
import type { Station } from '@/domain/types';
import { PLINTH_Z, RoomArt, STATION_XS } from './room-art';

const STATION_X: Record<Station, number> = { past: STATION_XS[0], present: STATION_XS[1], future: STATION_XS[2] };
const APPROACH_Z = -1.05;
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
// The camera keeps this horizontal field of view, so all three plinths stay in frame at any aspect.
const HORIZONTAL_FOV = 72;
const CAMERA = { position: CAM_POSITION, fov: 46, near: 0.1, far: 60 };
const START: [number, number, number] = [0, 0, 1.3];
// Rendering budget: never draw more than 1.75 device pixels per CSS pixel.
const MAX_DPR = 1.75;
// Software renderers rasterise on the CPU: fewer pixels and no MSAA keep them responsive.
const LITE_DPR = 0.75;

export type WalkthroughView = 'third-person' | 'transitioning' | 'first-person';

export interface WalkthroughSceneProps {
  destination: Station | null;
  arrived: Station | null;
  reducedMotion: boolean;
  onSelectStation: (station: Station) => void;
  onArrive: (station: Station) => void;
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
    station: null as Station | null,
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
    const stationX = STATION_X[destination];
    // Travel runs on wall-clock time from the trip's first frame. Demand rendering may have been
    // idle before it, and a slow device takes bigger steps but still arrives on time.
    const now = performance.now();
    if (walk.station !== destination) {
      walk.station = destination;
      walk.start.copy(player.position);
      walk.startedAt = now;
      walk.elapsed = 0;
      const distance = Math.hypot(stationX - walk.start.x, APPROACH_Z - walk.start.z);
      walk.duration = MathUtils.clamp(distance / WALK_SPEED, 0.6, 2.4);
      // The first trip also flies the camera from the entrance down to eye level: give it time.
      if (!firstPerson.current) walk.duration = Math.max(walk.duration, FIRST_PERSON_SECONDS);
      walk.cameraStart.copy(camera.position);
      walk.rotationStart.copy(camera.quaternion);
      walk.cameraEnd.set(stationX, EYE_HEIGHT, APPROACH_Z);
      walk.lookTarget.set(stationX, EYE_HEIGHT, PLINTH_Z);
      walk.lookMatrix.lookAt(walk.cameraEnd, walk.lookTarget, UP);
      walk.rotationEnd.setFromRotationMatrix(walk.lookMatrix);
      if (!firstPerson.current && !reducedMotion) onViewChange('transitioning');
    }
    if (walk.elapsed >= walk.duration) return;

    walk.elapsed = reducedMotion ? walk.duration : Math.min(walk.duration, (now - walk.startedAt) / 1000);
    const progress = walk.elapsed / walk.duration;
    const eased = MathUtils.smoothstep(progress, 0, 1);
    const nextX = MathUtils.lerp(walk.start.x, stationX, eased);
    const nextZ = MathUtils.lerp(walk.start.z, APPROACH_Z, eased);
    player.position.set(nextX, 0, nextZ);

    const heading = Math.atan2(stationX - walk.start.x, APPROACH_Z - walk.start.z);
    const turnToPlinth = Math.atan2(Math.sin(Math.PI - heading), Math.cos(Math.PI - heading));
    player.rotation.y = heading + turnToPlinth * MathUtils.smoothstep(progress, 0.76, 1);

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

function StationTarget({
  station,
  active,
  onSelectStation,
}: { station: Station; active: boolean; onSelectStation: (station: Station) => void }) {
  const x = STATION_X[station];
  const canvas = useThree((state) => state.gl.domElement);
  const [hovered, setHovered] = useState(false);
  useCursor(hovered, 'pointer', 'grab', canvas);

  function choose(event: ThreeEvent<MouseEvent>) {
    if (event.delta > DRAG_THRESHOLD) return;
    event.stopPropagation();
    onSelectStation(station);
  }

  return (
    <>
      {/* Invisible hit volume around the plinth: raycast only, never drawn. */}
      <mesh
        position={[x, 1.22, PLINTH_Z]}
        visible={false}
        onClick={choose}
        onPointerOver={() => setHovered(true)}
        onPointerOut={() => setHovered(false)}
      >
        <boxGeometry args={[2.85, 2.5, 2.05]} />
      </mesh>
      {active && (
        <>
          <mesh position={[x, 0.021, APPROACH_Z]} rotation-x={-Math.PI / 2}>
            <ringGeometry args={[0.46, 0.5, 48]} />
            <meshBasicMaterial color="#ffe1a8" toneMapped={false} transparent opacity={0.9} />
          </mesh>
          <Html
            center
            position={[x, 2.55, PLINTH_Z + 0.06]}
            zIndexRange={[8, 1]}
            style={{
              pointerEvents: 'none',
              color: '#1e1d19',
              background: '#ffe1a8',
              borderRadius: '999px',
              boxShadow: '0 0 1.6rem #ffe1a873',
              padding: '0.3rem 0.7rem',
              whiteSpace: 'nowrap',
              fontSize: '0.75rem',
              fontWeight: 650,
            }}
          >
            <span aria-hidden="true">Exhibit ready</span>
          </Html>
        </>
      )}
    </>
  );
}

export default function WalkthroughScene({
  destination,
  arrived,
  reducedMotion,
  onSelectStation,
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
        <RoomArt quality={probe.quality} />
        <Explorer
          destination={destination}
          reducedMotion={reducedMotion}
          onArrive={onArrive}
          onViewChange={onViewChange}
        />
        {STATIONS.map((station) => (
          <StationTarget key={station} station={station} active={arrived === station} onSelectStation={onSelectStation} />
        ))}
      </Canvas>
    </SceneBoundary>
  );
}
