'use client';

import { Html, OrbitControls, useCursor } from '@react-three/drei';
import { Canvas, useFrame, useThree, type ThreeEvent } from '@react-three/fiber';
import { Component, useEffect, useRef, useState, type ReactNode } from 'react';
import { MathUtils, Matrix4, Quaternion, Vector3, type Group } from 'three';
import { STATIONS } from '@/domain/constants';
import type { Station } from '@/domain/types';
import { RoomArt, type RoomVariant } from './room-art';

const STATION_X: Record<Station, number> = { past: -3.7, present: 0, future: 3.7 };
const PLINTH_Z = -3.35;
const APPROACH_Z = -1.05;
const WALK_SECONDS = 0.9;
const EYE_HEIGHT = 1.56;
const DRAG_THRESHOLD = 6;
const CAM_POSITION: [number, number, number] = [0, 3.55, 8.2];
const CAM_TARGET: [number, number, number] = [0, 1.35, -1.4];
const CAMERA = { position: CAM_POSITION, fov: 47, near: 0.1, far: 55 };
const START: [number, number, number] = [0, 0, 2.4];
const UP = new Vector3(0, 1, 0);

export type WalkthroughView = 'third-person' | 'transitioning' | 'first-person';

export interface WalkthroughSceneProps {
  variant?: RoomVariant;
  destination: Station | null;
  arrived: Station | null;
  reducedMotion: boolean;
  onSelectStation: (station: Station) => void;
  onArrive: (station: Station) => void;
  onViewChange: (view: WalkthroughView) => void;
  onAvailabilityChange: (available: boolean) => void;
}

function hasWebGL(): boolean {
  if (typeof document === 'undefined') return false;
  try {
    const context = document.createElement('canvas').getContext('webgl2');
    context?.getExtension('WEBGL_lose_context')?.loseContext();
    return context !== null;
  } catch {
    return false;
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

function Explorer({
  destination,
  reducedMotion,
  onArrive,
  onViewChange,
}: Pick<WalkthroughSceneProps, 'destination' | 'reducedMotion' | 'onArrive' | 'onViewChange'>) {
  const avatar = useRef<Group>(null);
  const leftLeg = useRef<Group>(null);
  const rightLeg = useRef<Group>(null);
  const firstPerson = useRef(false);
  const travel = useRef({
    station: null as Station | null,
    elapsed: 0,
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

  useEffect(() => {
    if (destination === null) return;
    let drag: { id: number; x: number; y: number; moved: boolean } | null = null;
    let suppressClick = false;

    function startLook(event: PointerEvent) {
      if (!event.isPrimary || event.button !== 0) return;
      suppressClick = false;
      const walk = travel.current;
      if (!firstPerson.current || walk.station !== destination || walk.elapsed < WALK_SECONDS) return;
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

  useFrame((_, delta) => {
    const player = avatar.current;
    if (!destination || !player || !leftLeg.current || !rightLeg.current) return;

    const walk = travel.current;
    const stationX = STATION_X[destination];
    if (walk.station !== destination) {
      walk.station = destination;
      walk.start.copy(player.position);
      walk.elapsed = 0;
      walk.cameraStart.copy(camera.position);
      walk.rotationStart.copy(camera.quaternion);
      walk.cameraEnd.set(stationX, EYE_HEIGHT, APPROACH_Z);
      walk.lookTarget.set(stationX, EYE_HEIGHT, PLINTH_Z);
      walk.lookMatrix.lookAt(walk.cameraEnd, walk.lookTarget, UP);
      walk.rotationEnd.setFromRotationMatrix(walk.lookMatrix);
      if (!firstPerson.current && !reducedMotion) onViewChange('transitioning');
    }
    if (walk.elapsed >= WALK_SECONDS) return;

    // Demand rendering may have been idle before this trip. Clamp the first time step.
    walk.elapsed = reducedMotion ? WALK_SECONDS : Math.min(WALK_SECONDS, walk.elapsed + Math.min(delta, 0.05));
    const progress = walk.elapsed / WALK_SECONDS;
    const eased = MathUtils.smoothstep(progress, 0, 1);
    const nextX = MathUtils.lerp(walk.start.x, stationX, eased);
    const nextZ = MathUtils.lerp(walk.start.z, APPROACH_Z, eased);
    player.position.set(nextX, 0, nextZ);

    const heading = Math.atan2(stationX - walk.start.x, APPROACH_Z - walk.start.z);
    const turnToPlinth = Math.atan2(Math.sin(Math.PI - heading), Math.cos(Math.PI - heading));
    player.rotation.y = heading + turnToPlinth * MathUtils.smoothstep(progress, 0.76, 1);
    const stride = reducedMotion || progress === 1
      ? 0
      : Math.sin(progress * Math.PI * 8) * Math.sin(progress * Math.PI) * 0.5;
    leftLeg.current.rotation.x = stride;
    rightLeg.current.rotation.x = -stride;

    camera.position.lerpVectors(walk.cameraStart, walk.cameraEnd, eased);
    camera.quaternion.slerpQuaternions(walk.rotationStart, walk.rotationEnd, eased);
    // Hide the mesh before the camera reaches the character's head.
    player.visible &&= camera.position.distanceToSquared(walk.eyePosition.set(nextX, EYE_HEIGHT, nextZ)) > 1;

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
          minPolarAngle={0.99}
          maxPolarAngle={1.46}
        />
      )}
      <group ref={avatar} position={START} rotation-y={Math.PI}>
        <mesh position={[0, 0.014, 0]} rotation-x={-Math.PI / 2} scale={[1, 0.8, 1]}>
          <circleGeometry args={[0.4, 24]} />
          <meshBasicMaterial color="#071715" opacity={0.32} transparent depthWrite={false} />
        </mesh>
        <group ref={leftLeg} position={[-0.13, 0.63, 0]}>
          <Leg />
        </group>
        <group ref={rightLeg} position={[0.13, 0.63, 0]}>
          <Leg />
        </group>
        <mesh position={[0, 0.94, 0]}>
          <capsuleGeometry args={[0.26, 0.32, 4, 12]} />
          <meshStandardMaterial color="#b9c9b0" roughness={0.75} />
        </mesh>
        {[-0.3, 0.3].map((x) => (
          <mesh key={x} position={[x, 0.91, 0.02]} rotation-z={x * -0.82}>
            <capsuleGeometry args={[0.073, 0.31, 4, 8]} />
            <meshStandardMaterial color="#a6bda8" roughness={0.78} />
          </mesh>
        ))}
        <mesh position={[0, 0.98, -0.23]}>
          <boxGeometry args={[0.35, 0.4, 0.18]} />
          <meshStandardMaterial color="#263b35" roughness={0.78} />
        </mesh>
        <mesh position={[0, 1.045, -0.324]}>
          <boxGeometry args={[0.21, 0.024, 0.01]} />
          <meshBasicMaterial color="#d1c28d" />
        </mesh>
        <mesh position={[0, 1.39, 0]}>
          <sphereGeometry args={[0.17, 16, 12]} />
          <meshStandardMaterial color="#b78a69" roughness={0.9} />
        </mesh>
        <mesh position={[0, 1.43, -0.022]} scale={[1.045, 0.8, 1.025]}>
          <sphereGeometry args={[0.17, 16, 12]} />
          <meshStandardMaterial color="#352c23" roughness={0.94} />
        </mesh>
      </group>
    </>
  );
}

function Leg() {
  return (
    <>
      <mesh position={[0, -0.23, 0]}>
        <capsuleGeometry args={[0.088, 0.33, 4, 8]} />
        <meshStandardMaterial color="#4d6257" roughness={0.87} />
      </mesh>
      <mesh position={[0, -0.55, 0.025]}>
        <boxGeometry args={[0.185, 0.126, 0.265]} />
        <meshStandardMaterial color="#263630" roughness={0.9} />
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
      <mesh
        position={[x, 1.22, PLINTH_Z]}
        onClick={choose}
        onPointerOver={() => setHovered(true)}
        onPointerOut={() => setHovered(false)}
      >
        <boxGeometry args={[2.85, 2.5, 2.05]} />
        <meshBasicMaterial opacity={0} transparent depthWrite={false} />
      </mesh>
      {active && (
        <>
          <mesh position={[x, 0.021, APPROACH_Z]} rotation-x={-Math.PI / 2}>
            <ringGeometry args={[0.46, 0.49, 32]} />
            <meshBasicMaterial color="#96f6c5" transparent opacity={0.9} />
          </mesh>
          <Html
            center
            position={[x, 2.43, PLINTH_Z + 0.06]}
            zIndexRange={[8, 1]}
            style={{
              pointerEvents: 'none',
              color: '#bdf8db',
              background: '#112720ee',
              border: '1px solid #61be9a',
              boxShadow: '0 0 1.4rem #62e2b65c',
              padding: '0.33rem 0.6rem',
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
  variant,
  destination,
  arrived,
  reducedMotion,
  onSelectStation,
  onArrive,
  onViewChange,
  onAvailabilityChange,
}: WalkthroughSceneProps) {
  const [webGLAvailable] = useState(hasWebGL);
  if (!webGLAvailable) return <Unavailable onAvailabilityChange={onAvailabilityChange} />;

  return (
    <SceneBoundary onAvailabilityChange={onAvailabilityChange}>
      <Canvas
        aria-hidden="true"
        data-testid="walkthrough-canvas"
        camera={CAMERA}
        dpr={[1, 1.5]}
        frameloop="demand"
        gl={{ antialias: true, powerPreference: 'low-power' }}
        style={{ touchAction: 'none', cursor: 'grab' }}
      >
        <Availability onAvailabilityChange={onAvailabilityChange} />
        <RoomArt variant={variant} />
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
