'use client';

import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { Bloom, EffectComposer, ToneMapping, Vignette } from '@react-three/postprocessing';
import { ToneMappingMode } from 'postprocessing';
import { Vector3 } from 'three';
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
import { AdaptiveQuality, adaptiveState, maxAdaptiveLevel, refreshShadows, rememberedLevel } from './adaptive';
import { disposeHoloMaterials } from '../kit/hologram';
import { disposeLabelTextures } from '../kit/label-texture';
import { disposeKitMaterials } from '../kit/materials';

const DRAG_SENSITIVITY = 0.0042;
const MAX_MOUNTED = 3;
/**
 * A lost context that has not come back after this long is gone for good. Generous on purpose: a
 * busy GPU (a room compiling its shaders on integrated graphics) can take several seconds to hand
 * the context back, and giving up early costs the visitor the whole 3D view.
 */
const CONTEXT_GRACE_MS = 10000;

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

/** The room behind is worth drawing only from this close to its door, or while looking back at it. */
const DOOR_NEAR = 9.5;
const DOOR_FAR = 11.5;
const LOOK_BACK = 0.35;
const LOOK_AWAY = 0.1;
const gaze = new Vector3();

interface DoorWatchProps {
  room: RoomId;
  onBehind: (visible: boolean) => void;
}

/**
 * Tells the scene whether the room behind the visitor can be seen: they stand near its door or
 * look towards it. Rooms run along -z, so the previous room is at +z.
 */
function DoorWatch({ room, onBehind }: DoorWatchProps) {
  const last = useRef(false);
  useFrame(({ camera }) => {
    const was = last.current;
    camera.getWorldDirection(gaze);
    const close = camera.position.z > roomOriginZ(room) - (was ? DOOR_FAR : DOOR_NEAR);
    const visible = close || gaze.z > (was ? LOOK_AWAY : LOOK_BACK);
    if (visible === was) return;
    last.current = visible;
    onBehind(visible);
  });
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

  const [level, setLevel] = useState(rememberedLevel);
  const [behind, setBehind] = useState(false);
  const viewport = useRef<HTMLDivElement | null>(null);
  const fade = useRef<HTMLDivElement | null>(null);
  const drag = useRef({ active: false, x: 0, y: 0 });

  // The camera's room, where it is heading, the room through an open gate, and the room behind
  // only while the visitor can see it.
  const mounted: RoomId[] = [cameraRoom];
  const consider = (room: RoomId | null) => {
    if (room && !mounted.includes(room) && mounted.length < MAX_MOUNTED) mounted.push(room);
  };
  consider(travelRoom);
  const gateOpen = isGateOpen(cameraRoom, deletions);
  if (gateOpen) consider(nextRoom(cameraRoom));
  if (behind) consider(previousRoom(cameraRoom));
  mounted.sort((a, b) => roomOriginZ(b) - roomOriginZ(a));
  const mountedKey = mounted.join(' ');

  // Shadows are drawn on request: ask again when what casts them changes.
  useEffect(() => {
    refreshShadows(90);
  }, [mountedKey, gateOpen, level]);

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
    // One finger looks around; a second finger does not hijack the drag.
    if (!event.isPrimary) return;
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
  const maxLevel = maxAdaptiveLevel(full);
  const adaptive = adaptiveState(Math.min(level, maxLevel), full);

  // The stage root tells tests and the lead what the engine settled on.
  useEffect(() => {
    const stage = viewport.current?.closest<HTMLElement>('[data-testid="tour-stage"]');
    if (stage) stage.dataset.quality = adaptive.label;
  }, [adaptive.label]);

  // The kit caches its materials and textures for the whole visit: free them with the scene.
  useEffect(
    () => () => {
      disposeKitMaterials();
      disposeLabelTextures();
      disposeHoloMaterials();
    },
    [],
  );

  return (
    <div
      ref={viewport}
      className={styles.viewport}
      role="application"
      aria-label="3D view of the museum. Drag or use the arrow keys to look around; use the guide to move."
      tabIndex={0}
      onPointerDown={onPointerDown}
      onKeyDown={onKeyDown}
    >
      <Canvas
        className={styles.canvas}
        dpr={adaptive.dpr}
        shadows={full && RIG_CASTS_SHADOWS}
        frameloop={visible ? 'always' : 'never'}
        gl={{ antialias: full, powerPreference: 'high-performance' }}
        camera={{ fov: 62, near: 0.1, far: 140, position: [0, 5.6, -2.6] }}
      >
        <AdaptiveQuality level={Math.min(level, maxLevel)} maxLevel={maxLevel} onLevel={setLevel} />
        <ContextWatch />
        <DoorWatch room={cameraRoom} onBehind={setBehind} />
        <Atmosphere room={cameraRoom} />
        <LightRig room={cameraRoom} quality={quality} shadows={adaptive.shadows} />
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
            {adaptive.bloom ? (
              <Bloom mipmapBlur levels={5} resolutionScale={0.5} luminanceThreshold={1} luminanceSmoothing={0.15} intensity={0.7} />
            ) : (
              <></>
            )}
            <Vignette offset={0.28} darkness={0.5} />
            <ToneMapping mode={ToneMappingMode.ACES_FILMIC} />
          </EffectComposer>
        ) : null}
      </Canvas>
      <div ref={fade} className={styles.fade} aria-hidden="true" />
    </div>
  );
}
