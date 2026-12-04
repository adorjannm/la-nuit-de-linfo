'use client';

import { useEffect, useMemo, useState, type ComponentType, type ReactNode } from 'react';
import type { ThreeEvent } from '@react-three/fiber';
import { MeshBasicMaterial } from 'three';
import type { RoomProps } from '../contracts';
import { labelTexture } from '../kit/label-texture';
import { PLANE } from '../kit/materials';
import { DRAG_THRESHOLD } from '../glitches/glitches';
import { useTourStore } from '../state/tour-store';

type V3 = [number, number, number];

/** Wraps an anomaly so selecting it (not dragging) logs it. */
function Findable({ id, children }: { id: string; children: ReactNode }) {
  const findGlitch = useTourStore((state) => state.findGlitch);
  // Leaving the room while hovering must not leave the pointer cursor stuck.
  useEffect(() => () => {
    document.body.style.cursor = '';
  }, []);
  return (
    <group
      onClick={(event: ThreeEvent<MouseEvent>) => {
        if (event.delta > DRAG_THRESHOLD) return;
        event.stopPropagation();
        findGlitch(id);
      }}
      onPointerOver={(event: ThreeEvent<PointerEvent>) => {
        event.stopPropagation();
        document.body.style.cursor = 'pointer';
      }}
      onPointerOut={() => {
        document.body.style.cursor = '';
      }}
    >
      {children}
    </group>
  );
}

/** Unlit text plane. */
function Label({ text, color, height, position, rotation }: { text: string; color: string; height: number; position: V3; rotation?: V3 }) {
  const { material, aspect } = useMemo(() => {
    const label = labelTexture(text, { color, weight: 650 });
    const mat = new MeshBasicMaterial({ map: label.texture, transparent: true, depthWrite: false });
    mat.toneMapped = false;
    return { material: mat, aspect: label.aspect };
  }, [text, color]);
  useEffect(() => () => material.dispose(), [material]);
  return <mesh geometry={PLANE} material={material} position={position} rotation={rotation} scale={[height * aspect, height, 1]} />;
}

/** Flat unlit panel. */
function Panel({ color, opacity = 1, position, rotation, scale }: { color: string; opacity?: number; position: V3; rotation?: V3; scale: V3 }) {
  const material = useMemo(() => {
    const mat = new MeshBasicMaterial({ color, transparent: opacity < 1, opacity, depthWrite: opacity >= 1 });
    mat.toneMapped = false;
    return mat;
  }, [color, opacity]);
  useEffect(() => () => material.dispose(), [material]);
  return <mesh geometry={PLANE} material={material} position={position} rotation={rotation} scale={scale} />;
}

const BRASS = '#cdb083';
const FLOOR: V3 = [-Math.PI / 2, 0, 0];

function Entrance() {
  return (
    <>
      {/* Lobby date plate: the building still keeps the visitor's time. Left wall, faces +x. */}
      <Findable id="lobby-date">
        <Panel color="#1c1a16" position={[-7.94, 2.6, -4.2]} rotation={[0, Math.PI / 2, 0]} scale={[1.5, 0.42, 1]} />
        <Label text="4 · XII · 2046" color={BRASS} height={0.22} position={[-7.92, 2.6, -4.2]} rotation={[0, Math.PI / 2, 0]} />
      </Findable>
      {/* "Galleries 1–8" beside the gallery door: there are seven. Far wall, faces +z. */}
      <Findable id="eight-galleries">
        <Panel color="#1c1a16" position={[2.7, 2.1, -19.94]} scale={[1.3, 0.36, 1]} />
        <Label text="Galleries 1–8 →" color={BRASS} height={0.2} position={[2.7, 2.1, -19.92]} />
      </Findable>
    </>
  );
}

function Planet() {
  // Between bays 0 (z −7) and 2 (z −14.5) on the left wall: a fifth plinth that is not there yet.
  return (
    <Findable id="plaque-2031">
      <Panel color="#8fdcff" opacity={0.07} position={[-5.4, 0.012, -10.75]} rotation={FLOOR} scale={[1.6, 1.6, 1]} />
      <Panel color="#2a2418" position={[-4.2, 0.014, -10.75]} rotation={FLOOR} scale={[0.5, 0.22, 1]} />
      <Label text="2031" color={BRASS} height={0.15} position={[-4.2, 0.016, -10.75]} rotation={FLOOR} />
    </Findable>
  );
}

function Culture() {
  // A soft shadow with nothing above it.
  return (
    <Findable id="cold-shadow">
      <mesh position={[2.6, 0.012, -10.8]} rotation={FLOOR} scale={[0.75, 0.55, 1]}>
        <circleGeometry args={[1, 40]} />
        <meshBasicMaterial color="#000000" transparent opacity={0.45} depthWrite={false} />
      </mesh>
    </Findable>
  );
}

function tomorrow(): string {
  const date = new Date(Date.now() + 86_400_000);
  return date.toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' });
}

function Shop() {
  const [dated] = useState(tomorrow);
  // Right wall, faces −x, just beside the guestbook (z −7.5).
  const rotation: V3 = [0, -Math.PI / 2, 0];
  return (
    <Findable id="signed-before">
      <Panel color="#efe6cf" position={[6.94, 1.55, -8.9]} rotation={rotation} scale={[0.62, 0.42, 1]} />
      <Label text="I came back again." color="#2b2418" height={0.07} position={[6.93, 1.62, -8.9]} rotation={rotation} />
      <Label text={`— you, ${dated}`} color="#2b2418" height={0.055} position={[6.93, 1.5, -8.9]} rotation={rotation} />
    </Findable>
  );
}

/** Glitch in the Matrix: the anomalies hidden in the rooms. Static: nothing animates. */
export const RoomGlitches: ComponentType<RoomProps> = ({ roomId }) => {
  switch (roomId) {
    case 'entrance':
      return <Entrance />;
    case 'planet':
      return <Planet />;
    case 'culture':
      return <Culture />;
    case 'shop':
      return <Shop />;
    default:
      return null;
  }
};
