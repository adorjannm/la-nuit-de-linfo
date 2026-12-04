'use client';

import { Canvas, useThree } from '@react-three/fiber';
import { Bloom, EffectComposer, ToneMapping, Vignette } from '@react-three/postprocessing';
import { ToneMappingMode } from 'postprocessing';
import {
  Suspense,
  useCallback,
  useEffect,
  useRef,
  useState,
  useSyncExternalStore,
  type KeyboardEvent as ReactKeyboardEvent,
  type PointerEvent as ReactPointerEvent,
} from 'react';
import type { RoomId, RoomProps, SceneQuality } from '../contracts';
import { RoomExtras } from '../extras';
import { isGateOpen, nextRoom, previousRoom, roomOriginZ } from '../layout';
import { ROOMS } from '../rooms';
import { useTourStore } from '../state/tour-store';
import styles from '../tour.module.css';
import { CameraRig, turnHead } from './camera-rig';
import { Atmosphere, LightRig, RIG_CASTS_SHADOWS } from './light-rig';
import { Waypoints } from './waypoints';

const DRAG_SENSITIVITY = 0.0042;
const MAX_MOUNTED = 3;
/** A lost context that has not come back after this long is gone for good. */
const CONTEXT_GRACE_MS = 4000;

function subscribeVisibility(notify: () => void): () => void {
  document.addEventListener('visibilitychange', notify);
  return () => document.removeEventListener('visibilitychange', notify);
}
const isVisible = () => document.visibilityState !== 'hidden';
const assumeVisible = () => true;

function ContextWatch() {
  const canvas = useThree((state) => state.gl.domElement);
  useEffect(() => {
    let timer: ReturnType<typeof setTimeout> | undefined;
    const lost = (event: Event) => {
      event.preventDefault();
      clearTimeout(timer);
      timer = setTimeout(() => useTourStore.getState().setSceneStatus('unavailable'), CONTEXT_GRACE_MS);
    };
    const restored = () => clearTimeout(timer);
    canvas.addEventListener('webglcontextlost', lost);
    canvas.addEventListener('webglcontextrestored', restored);
    return () => {
      clearTimeout(timer);
      canvas.removeEventListener('webglcontextlost', lost);
      canvas.removeEventListener('webglcontextrestored', restored);
    };
  }, [canvas]);
  return null;
}

function RoomSlot(props: RoomProps) {
  const Room = ROOMS[props.roomId];
  return (
    <group position={[0, 0, roomOriginZ(props.roomId)]}>
      <Room {...props} />
      <RoomExtras {...props} />
    </group>
  );
}

interface TourSceneProps {
  quality: SceneQuality;
  reducedMotion: boolean;
}

/** The one canvas of the museum: rooms around the camera, the light rig, markers and atmosphere. */
export default function TourScene({ quality, reducedMotion }: TourSceneProps) {
  const [cameraRoom, setCameraRoom] = useState<RoomId>('entrance');
  const travelRoom = useTourStore((state) => state.travel?.room ?? null);
  const standingAt = useTourStore((state) => (state.travel ? null : state.location.waypoint));
  const deletions = useTourStore((state) => state.deletions);
  const hints = useTourStore((state) => state.settings.hints);
  const started = useTourStore((state) => state.started);
  const visible = useSyncExternalStore(subscribeVisibility, isVisible, assumeVisible);

  const fade = useRef<HTMLDivElement | null>(null);
  const drag = useRef({ active: false, x: 0, y: 0 });

  // The camera's room, where it is heading, then the neighbours it can see into.
  const mounted: RoomId[] = [cameraRoom];
  const consider = (room: RoomId | null) => {
    if (room && !mounted.includes(room) && mounted.length < MAX_MOUNTED) mounted.push(room);
  };
  consider(travelRoom);
  if (isGateOpen(cameraRoom, deletions)) consider(nextRoom(cameraRoom));
  consider(previousRoom(cameraRoom));
  mounted.sort((a, b) => roomOriginZ(b) - roomOriginZ(a));

  useEffect(() => {
    const move = (event: PointerEvent) => {
      const state = drag.current;
      if (!state.active) return;
      turnHead((event.clientX - state.x) * DRAG_SENSITIVITY, (event.clientY - state.y) * DRAG_SENSITIVITY);
      state.x = event.clientX;
      state.y = event.clientY;
    };
    const end = () => {
      drag.current.active = false;
    };
    window.addEventListener('pointermove', move);
    window.addEventListener('pointerup', end);
    window.addEventListener('pointercancel', end);
    return () => {
      window.removeEventListener('pointermove', move);
      window.removeEventListener('pointerup', end);
      window.removeEventListener('pointercancel', end);
    };
  }, []);

  const onPointerDown = useCallback((event: ReactPointerEvent<HTMLDivElement>) => {
    if (event.button !== 0 && event.pointerType === 'mouse') return;
    drag.current.active = true;
    drag.current.x = event.clientX;
    drag.current.y = event.clientY;
  }, []);

  const onKeyDown = useCallback((event: ReactKeyboardEvent<HTMLDivElement>) => {
    const turn = event.key === 'ArrowLeft' ? 1 : event.key === 'ArrowRight' ? -1 : 0;
    const tilt = event.key === 'ArrowUp' ? 1 : event.key === 'ArrowDown' ? -1 : 0;
    if (turn === 0 && tilt === 0) return;
    event.preventDefault();
    turnHead(turn * 0.14, tilt * 0.09);
  }, []);

  const onFade = useCallback((opacity: number) => {
    if (fade.current) fade.current.style.opacity = opacity.toFixed(3);
  }, []);

  const full = quality === 'full';

  return (
    <div
      className={styles.viewport}
      role="application"
      aria-label="3D view of the museum. Drag or use the arrow keys to look around; use the guide to move."
      tabIndex={0}
      onPointerDown={onPointerDown}
      onKeyDown={onKeyDown}
    >
      <Canvas
        className={styles.canvas}
        dpr={[1, full ? 1.75 : 1]}
        shadows={full && RIG_CASTS_SHADOWS}
        frameloop={visible ? 'always' : 'never'}
        gl={{ antialias: full, powerPreference: 'high-performance' }}
        camera={{ fov: 62, near: 0.1, far: 140, position: [0, 5.6, -2.6] }}
        onCreated={() => useTourStore.getState().setSceneStatus('ready')}
      >
        <ContextWatch />
        <Atmosphere room={cameraRoom} />
        <LightRig room={cameraRoom} quality={quality} />
        <CameraRig onFade={onFade} reducedMotion={reducedMotion} onRoom={setCameraRoom} />
        <Suspense fallback={null}>
          {mounted.map((id) => (
            <RoomSlot key={id} roomId={id} active={id === cameraRoom} quality={quality} reducedMotion={reducedMotion} />
          ))}
        </Suspense>
        {started ? (
          <Waypoints
            room={cameraRoom}
            sealed={!isGateOpen(cameraRoom, deletions)}
            hints={hints}
            standingAt={standingAt}
            reducedMotion={reducedMotion}
          />
        ) : null}
        {full ? (
          <EffectComposer multisampling={0}>
            <Bloom mipmapBlur luminanceThreshold={1} luminanceSmoothing={0.15} intensity={0.7} />
            <Vignette offset={0.28} darkness={0.5} />
            <ToneMapping mode={ToneMappingMode.ACES_FILMIC} />
          </EffectComposer>
        ) : null}
      </Canvas>
      <div ref={fade} className={styles.fade} aria-hidden="true" />
    </div>
  );
}
