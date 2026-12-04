'use client';

/**
 * Private preview of the room kit: one room, real lights from ROOM_LIGHTS, a fixed camera.
 *   /lab/kit?room=planet&wp=item-0        ?erased=1 erases the first item of every topic
 */
import { Canvas, useThree } from '@react-three/fiber';
import { useSearchParams } from 'next/navigation';
import { Suspense, useEffect, useMemo } from 'react';
import { ACESFilmicToneMapping, PointLight, SpotLight } from 'three';
import { ROOM_IDS, TOPIC_IDS, type Deletions, type LightSpec, type RoomId } from '@/features/tour/contracts';
import { TOPICS } from '@/features/tour/content';
import { EYE_HEIGHT, ROOM_LAYOUTS, getWaypoint } from '@/features/tour/layout';
import { ROOMS } from '@/features/tour/rooms';
import { ROOM_LIGHTS } from '@/features/tour/rooms/lights';
import { useTourStore } from '@/features/tour/state/tour-store';
import { ROOM_THEMES } from '@/features/tour/theme';

function RigLight({ spec }: { spec: LightSpec }) {
  const light = useMemo(() => {
    if (spec.kind === 'point') {
      const point = new PointLight(spec.color, spec.intensity, spec.distance ?? 0, 2);
      point.position.set(...spec.position);
      return point;
    }
    const spot = new SpotLight(spec.color, spec.intensity, spec.distance ?? 0, spec.angle ?? 0.5, spec.penumbra ?? 0.5, 2);
    spot.position.set(...spec.position);
    if (spec.target) spot.target.position.set(...spec.target);
    return spot;
  }, [spec]);
  useEffect(() => () => light.dispose(), [light]);
  return (
    <>
      <primitive object={light} />
      {light instanceof SpotLight ? <primitive object={light.target} /> : null}
    </>
  );
}

function Camera({ room, waypoint }: { room: RoomId; waypoint: string }) {
  const camera = useThree((state) => state.camera);
  useEffect(() => {
    const layout = ROOM_LAYOUTS[room];
    const spot = getWaypoint(room, waypoint) ?? getWaypoint(room, layout.arriveFromPrevious);
    if (!spot) return;
    camera.position.set(spot.position[0], EYE_HEIGHT, spot.position[1]);
    camera.lookAt(spot.lookAt[0], spot.lookAt[1], spot.lookAt[2]);
  }, [camera, room, waypoint]);
  return null;
}

function Preview() {
  const params = useSearchParams();
  const requested = params.get('room') ?? 'entrance';
  const room: RoomId = (ROOM_IDS as readonly string[]).includes(requested) ? (requested as RoomId) : 'entrance';
  const waypoint = params.get('wp') ?? ROOM_LAYOUTS[room].arriveFromPrevious;
  const erased = params.get('erased') === '1';
  const reducedMotion = params.get('still') === '1';
  const theme = ROOM_THEMES[room];
  const Room = ROOMS[room];

  useEffect(() => {
    const deletions: Deletions = {};
    if (erased) for (const id of TOPIC_IDS) deletions[id] = TOPICS[id].items[0].id;
    useTourStore.setState({ deletions, location: { room, waypoint } });
  }, [erased, room, waypoint]);

  return (
    <main style={{ position: 'fixed', inset: 0, background: theme.fog }} data-testid="kit-lab" data-room={room}>
      <Canvas
        camera={{ fov: 62, near: 0.1, far: 120, position: [0, EYE_HEIGHT, -3] }}
        gl={{ antialias: true, toneMapping: ACESFilmicToneMapping }}
        dpr={[1, 1.5]}
      >
        <color attach="background" args={[theme.fog]} />
        <fog attach="fog" args={[theme.fog, 14, 70]} />
        <hemisphereLight args={['#ffffff', theme.floor, room === 'hall' ? 1.1 : 0.22]} />
        {ROOM_LIGHTS[room].map((spec, index) => (
          <RigLight key={index} spec={spec} />
        ))}
        <Camera room={room} waypoint={waypoint} />
        <Room roomId={room} active quality="full" reducedMotion={reducedMotion} />
      </Canvas>
    </main>
  );
}

export default function KitLabPage() {
  return (
    <Suspense fallback={null}>
      <Preview />
    </Suspense>
  );
}
