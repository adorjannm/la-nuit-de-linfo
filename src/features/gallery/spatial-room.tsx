import { Canvas } from '@react-three/fiber';
import { useEffect, useRef, useState, useSyncExternalStore, type MouseEvent, type PointerEvent, type RefObject } from 'react';
import type { GalleryTheme, Station } from '@/domain/types';
import { DRAG_THRESHOLD, ROOM_TARGETS, roomLabels, type RoomLook, type RoomTarget } from './room-view';
import { RoomUnavailable } from './spatial-room-boundary';
import { RoomScene, roomCamera } from './spatial-scene';
import styles from './spatial-room.module.css';

const reducedMotionQuery = '(prefers-reduced-motion: reduce)';

function subscribeToMotionPreference(onChange: () => void) {
  const query = window.matchMedia(reducedMotionQuery);
  query.addEventListener('change', onChange);
  return () => query.removeEventListener('change', onChange);
}

function getReducedMotion() {
  return window.matchMedia(reducedMotionQuery).matches;
}

function roomIsSupported() {
  try {
    const context = document.createElement('canvas').getContext('webgl2');
    context?.getExtension('WEBGL_lose_context')?.loseContext();
    return context !== null;
  } catch {
    return false;
  }
}

interface SpatialRoomProps {
  theme: GalleryTheme;
  target: RoomTarget;
  look: RefObject<RoomLook>;
  onMove: (target: RoomTarget) => void;
  onTurn: (dx: number, dy: number) => void;
  onOpenStation: (station: Station, opener: HTMLButtonElement) => void;
  onOpenDilemma: (opener: HTMLButtonElement) => void;
}

interface PointerGesture {
  id: number;
  x: number;
  y: number;
  dragged: boolean;
}

export default function SpatialRoom({ theme, target, look, onMove, onTurn, onOpenStation, onOpenDilemma }: SpatialRoomProps) {
  const [phase, setPhase] = useState<'checking' | 'initializing' | 'ready' | 'unavailable'>('checking');
  const reducedMotion = useSyncExternalStore(subscribeToMotionPreference, getReducedMotion, () => true);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const redraw = useRef<(() => void) | null>(null);
  const gesture = useRef<PointerGesture | null>(null);
  const suppressClick = useRef(false);
  const hasCanvas = phase === 'initializing' || phase === 'ready';

  useEffect(() => {
    const frame = requestAnimationFrame(() => setPhase(roomIsSupported() ? 'initializing' : 'unavailable'));
    return () => cancelAnimationFrame(frame);
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!hasCanvas || !canvas) return;

    function handleContextLost(event: Event) {
      event.preventDefault();
      redraw.current = null;
      setPhase('unavailable');
    }

    canvas.addEventListener('webglcontextlost', handleContextLost);
    return () => canvas.removeEventListener('webglcontextlost', handleContextLost);
  }, [hasCanvas]);

  function moveTo(next: RoomTarget) {
    onMove(next);
    redraw.current?.();
  }

  function beginDrag(event: PointerEvent<HTMLDivElement>) {
    if (!event.isPrimary || event.button !== 0) return;
    gesture.current = { id: event.pointerId, x: event.clientX, y: event.clientY, dragged: false };
    suppressClick.current = false;
  }

  function drag(event: PointerEvent<HTMLDivElement>) {
    const pointer = gesture.current;
    if (!pointer || pointer.id !== event.pointerId) return;
    if ((event.buttons & 1) === 0) {
      gesture.current = null;
      return;
    }

    const dx = event.clientX - pointer.x;
    const dy = event.clientY - pointer.y;
    if (!pointer.dragged) {
      if (Math.hypot(dx, dy) < DRAG_THRESHOLD) return;
      pointer.dragged = true;
      suppressClick.current = true;
      event.currentTarget.setPointerCapture(event.pointerId);
    }

    pointer.x = event.clientX;
    pointer.y = event.clientY;
    onTurn(dx, dy);
    redraw.current?.();
  }

  function endDrag(event: PointerEvent<HTMLDivElement>) {
    if (gesture.current?.id === event.pointerId) gesture.current = null;
  }

  function blockDragClick(event: MouseEvent<HTMLDivElement>) {
    if (suppressClick.current) event.stopPropagation();
  }

  if (phase === 'checking') return <p role="status" className={styles.unavailable}>Loading the spatial view…</p>;
  if (phase === 'unavailable') return <RoomUnavailable />;

  return (
    <section className={styles.room} aria-labelledby="spatial-room-title">
      <header className={styles.header}>
        <h2 id="spatial-room-title">Walk through the gallery</h2>
        <p>Click or tap a display to move. Drag to look around.</p>
      </header>
      <div
        className={styles.viewport}
        aria-hidden="true"
        onPointerDownCapture={beginDrag}
        onPointerMoveCapture={drag}
        onPointerUpCapture={endDrag}
        onPointerCancelCapture={endDrag}
        onLostPointerCapture={(event) => {
          // Touch transfers implicit capture from the canvas to this viewport.
          if (event.target === event.currentTarget) endDrag(event);
        }}
        onClickCapture={blockDragClick}
      >
        <Canvas
          ref={canvasRef}
          camera={roomCamera}
          dpr={[1, 1.5]}
          frameloop="demand"
          gl={{ powerPreference: 'low-power' }}
          onCreated={({ invalidate }) => {
            redraw.current = invalidate;
            setPhase('ready');
          }}
          fallback={<RoomUnavailable />}
        >
          <RoomScene theme={theme} target={target} look={look} reducedMotion={reducedMotion} onMove={moveTo} />
        </Canvas>
      </div>
      <div className={styles.controls}>
        <div className={styles.positions} role="group" aria-label="Move through the gallery">
          {ROOM_TARGETS.map((position) => (
            <button
              type="button"
              key={position}
              aria-pressed={target === position}
              aria-label={position === 'entrance' ? 'Reset view' : `Move to ${roomLabels[position]}`}
              disabled={phase !== 'ready'}
              onClick={() => moveTo(position)}
            >
              {position === 'entrance' ? 'Reset view' : roomLabels[position]}
            </button>
          ))}
        </div>
        <div className={styles.location}>
          <p role="status">Current view · {roomLabels[target]}</p>
          {target === 'decision' && (
            <button type="button" className={styles.open} onClick={(event) => onOpenDilemma(event.currentTarget)}>
              Open decision chamber
            </button>
          )}
          {target !== 'decision' && target !== 'entrance' && (
            <button type="button" className={styles.open} onClick={(event) => onOpenStation(target, event.currentTarget)}>
              Open this exhibit
            </button>
          )}
        </div>
      </div>
    </section>
  );
}
