'use client';

import { useEffect, useLayoutEffect, useMemo, useRef } from 'react';
import {
  BackSide,
  CatmullRomCurve3,
  CylinderGeometry,
  MeshStandardMaterial,
  Object3D,
  RingGeometry,
  TubeGeometry,
  Vector3,
  type InstancedMesh,
} from 'three';
import { TOPIC_IDS, type FutureReport, type MilestoneStatus, type RoomProps, type TopicFuture, type TopicId } from '../contracts';
import { TOPICS } from '../content';
import { computeFuture } from '../domain/future';
import { HoloBeam, HoloPanel, HoloRing, HoloSolid, HoloSpin } from '../kit/hologram';
import { BOX, CONE, CYLINDER, DISC, glow, haze, metal, stone, wallFinish } from '../kit/materials';
import { Box, Label } from '../kit/prims';
import { RoomShell } from '../kit/room-shell';
import { HALL_CENTER, HALL_STELE_RADIUS, ROOM_LAYOUTS, hallPoint } from '../layout';
import { useTourStore } from '../state/tour-store';
import { ROOM_THEMES, TIMELINE_COLORS } from '../theme';

const THEME = ROOM_THEMES.hall;
const [CX, CZ] = HALL_CENTER;
const HEIGHT = ROOM_LAYOUTS.hall.size.height;

/* Colonnade: sixteen columns between the slots, under a ring beam. */
const COLUMN_COUNT = 16;
const COLUMN_RADIUS = 12.7;
const BEAM_Y = 8.6;
const FLAT_DOWN: [number, number, number] = [Math.PI / 2, 0, 0];
const FLAT_UP: [number, number, number] = [-Math.PI / 2, 0, 0];

const FLOOR_BAND = new RingGeometry(9.1, 10.9, 72);
const FLOOR_LINE_OUTER = new RingGeometry(10.9, 11.02, 72);
const FLOOR_LINE_INNER = new RingGeometry(8.98, 9.1, 72);
const BEAM_SOFFIT = new RingGeometry(COLUMN_RADIUS - 0.6, COLUMN_RADIUS + 0.6, 72);
const BEAM_FACE = new CylinderGeometry(COLUMN_RADIUS - 0.6, COLUMN_RADIUS - 0.6, 1, 72, 1, true);
const OCULUS_RIM = new RingGeometry(4.2, 4.75, 64);
/** The inner face of the ring beam is seen from inside the drum. */
const BEAM_MATERIAL = new MeshStandardMaterial({ color: '#f1ebdc', roughness: 0.9, metalness: 0.05, side: BackSide });

/* Stele face layout (local metres, the face is at z = FACE). */
const FACE = 0.19;
const BAR_BASE = 1.2;
const BAR_MAX = 1.9;
const BAR_WIDTH = 0.36;
const BAR_X = 0.3;

/* Core: the two strands hang between these heights, above head height. */
const STRAND_BOTTOM = 3.1;
const STRAND_TOP = 6.7;

const face = (x: number, z: number) => Math.atan2(CX - x, CZ - z);
const barHeight = (index: number) => Math.max(0.06, (index / 100) * BAR_MAX);

function Colonnade() {
  const shafts = useRef<InstancedMesh>(null);
  const blocks = useRef<InstancedMesh>(null);

  useLayoutEffect(() => {
    const dummy = new Object3D();
    for (let index = 0; index < COLUMN_COUNT; index += 1) {
      const angle = ((11.25 + index * 22.5) * Math.PI) / 180;
      const x = CX + COLUMN_RADIUS * Math.sin(angle);
      const z = CZ - COLUMN_RADIUS * Math.cos(angle);
      dummy.rotation.set(0, face(x, z), 0);
      dummy.position.set(x, 0.3 + (BEAM_Y - 0.6) / 2, z);
      dummy.scale.set(0.4, BEAM_Y - 0.6, 0.4);
      dummy.updateMatrix();
      shafts.current?.setMatrixAt(index, dummy.matrix);
      dummy.scale.set(1.05, 0.3, 1.05);
      dummy.position.set(x, 0.15, z);
      dummy.updateMatrix();
      blocks.current?.setMatrixAt(index * 2, dummy.matrix);
      dummy.position.set(x, BEAM_Y - 0.15, z);
      dummy.updateMatrix();
      blocks.current?.setMatrixAt(index * 2 + 1, dummy.matrix);
    }
    if (shafts.current) shafts.current.instanceMatrix.needsUpdate = true;
    if (blocks.current) blocks.current.instanceMatrix.needsUpdate = true;
  }, []);

  return (
    <group>
      <instancedMesh ref={shafts} args={[CYLINDER, wallFinish('#f4eee0'), COLUMN_COUNT]} frustumCulled={false} />
      <instancedMesh ref={blocks} args={[BOX, metal(THEME.trim), COLUMN_COUNT * 2]} frustumCulled={false} />
      {/* ring beam: soffit, inner face, a line of gold light under it */}
      <mesh geometry={BEAM_SOFFIT} material={wallFinish('#f1ebdc')} position={[CX, BEAM_Y, CZ]} rotation={FLAT_DOWN} />
      <mesh geometry={BEAM_FACE} material={BEAM_MATERIAL} position={[CX, BEAM_Y + 0.45, CZ]} scale={[1, 0.9, 1]} />
      <mesh geometry={BEAM_FACE} material={glow('#ffd98a', 1.6)} position={[CX, BEAM_Y + 0.03, CZ]} scale={[0.999, 0.05, 0.999]} />
    </group>
  );
}

/** One milestone of the witnessed 2046: whole, dimmed (delayed), half (diminished) or an empty mount (lost). */
function Token({ status, x, accent }: { status: MilestoneStatus; x: number; accent: string }) {
  const y = 0.52;
  if (status === 'lost') return <Box size={[0.2, 0.016, 0.02]} at={[x, y - 0.1, FACE + 0.01]} material={glow('#6b6257', 1)} />;
  if (status === 'diminished') return <Box size={[0.2, 0.1, 0.03]} at={[x, y - 0.05, FACE + 0.01]} material={glow(accent, 1.2)} />;
  return (
    <Box
      size={[0.16, 0.16, 0.03]}
      at={[x, y, FACE + 0.01]}
      rotation={[0, 0, Math.PI / 4]}
      material={glow(accent, status === 'intact' ? 2.2 : 0.4)}
    />
  );
}

function Stele({ topic, index, future, alive }: { topic: TopicId; index: number; future: TopicFuture; alive: boolean }) {
  const [x, z] = hallPoint(index, HALL_STELE_RADIUS);
  const accent = ROOM_THEMES[topic].accent;
  const gold = metal(THEME.trim);
  const w = barHeight(future.witnessedIndex);
  const y = barHeight(future.yourIndex);
  const strength = alive ? 2.8 : 1.5;
  const better = future.verdict === 'better';
  const delta = future.delta;

  return (
    <group position={[x, 0, z]} rotation={[0, face(x, z), 0]}>
      <Box size={[2, 0.14, 0.95]} at={[0, 0.07, 0]} material={gold} />
      <Box size={[1.6, 4, 0.36]} at={[0, 2.14, 0]} material={stone('#17181c')} />
      <Box size={[1.66, 0.06, 0.4]} at={[0, 4.17, 0]} material={glow(better ? '#ffe08a' : accent, alive || better ? 2.6 : 1.4)} />
      <Label text={TOPICS[topic].name.toUpperCase()} size={0.28} at={[0, 3.78, FACE + 0.005]} color="#f4efe4" weight={800} />
      <Label text={TOPICS[topic].motto} size={0.125} at={[0, 3.5, FACE + 0.005]} color={accent} weight={600} />

      {/* two columns of light: witnessed and yours; the notch on yours marks where witnessed stands */}
      <Box size={[BAR_WIDTH, w, 0.06]} at={[-BAR_X, BAR_BASE + w / 2, FACE + 0.02]} material={glow(TIMELINE_COLORS.witnessed, strength)} />
      <Box size={[BAR_WIDTH, y, 0.06]} at={[BAR_X, BAR_BASE + y / 2, FACE + 0.02]} material={glow(TIMELINE_COLORS.yours, strength)} />
      {delta !== 0 ? (
        <Box size={[BAR_WIDTH + 0.12, 0.014, 0.07]} at={[BAR_X, BAR_BASE + w, FACE + 0.02]} material={glow(TIMELINE_COLORS.witnessed, 1.6)} />
      ) : null}
      <Label text={String(future.witnessedIndex)} size={0.2} at={[-BAR_X, 0.98, FACE + 0.005]} color={TIMELINE_COLORS.witnessed} weight={700} />
      <Label text={String(future.yourIndex)} size={0.2} at={[BAR_X, 0.98, FACE + 0.005]} color={TIMELINE_COLORS.yours} weight={700} />
      {delta !== 0 ? (
        <Label
          text={delta > 0 ? `+${delta}` : String(delta)}
          size={0.15}
          at={[0, 0.98, FACE + 0.005]}
          color={better ? '#ffe08a' : '#b9b2a4'}
          weight={700}
        />
      ) : null}

      {future.milestones.map((milestone, slot) => (
        <Token key={milestone.id} status={milestone.status} x={(slot - 1) * 0.42} accent={accent} />
      ))}

      {/* a small win: a gold crown of light over a future that beat the witnessed one */}
      {better ? <HoloSolid shape="octa" size={0.16} at={[0, 4.5, 0]} color="#ffd257" opacity={1} /> : null}

      {/* the stele the visitor stands at comes alive */}
      {alive ? (
        <group>
          <HoloBeam radius={0.95} height={4.4} at={[0, 0.14, 0.1]} color={accent} opacity={0.2} />
          <HoloRing radius={1.35} at={[0, 0.05, 0.3]} color={accent} opacity={0.9} />
        </group>
      ) : null}
    </group>
  );
}

function AuditDesk({ alive }: { alive: boolean }) {
  const [x, z] = hallPoint(7, HALL_STELE_RADIUS);
  const gold = metal(THEME.trim);
  const page = alive ? 0.95 : 0.6;
  return (
    <group position={[x, 0, z]} rotation={[0, face(x, z), 0]}>
      <Box size={[1.5, 1.05, 0.7]} at={[0, 0.525, 0]} material={stone('#17181c')} />
      <Box size={[1.8, 0.06, 0.9]} at={[0, 1.08, 0.05]} rotation={[0.32, 0, 0]} material={gold} />
      {/* the open ledger of light */}
      <HoloPanel size={[0.72, 0.56]} at={[-0.38, 1.5, 0.1]} rotation={[-0.5, 0.22, 0]} color="#b98a1e" opacity={page} />
      <HoloPanel size={[0.72, 0.56]} at={[0.38, 1.5, 0.1]} rotation={[-0.5, -0.22, 0]} color="#b98a1e" opacity={page} />
      <Label text="AUDIT DESK" size={0.2} at={[0, 0.72, 0.36]} color="#f4efe4" weight={800} />
      <Label text="can you trust this result?" size={0.1} at={[0, 0.5, 0.36]} color={THEME.accent} weight={600} />
    </group>
  );
}

/**
 * The two strands of the core. They climb side by side; over each topic's stretch the visitor's
 * strand swings away from the witnessed one in proportion to that topic's drift.
 */
function strandGeometries(report: FutureReport, lite: boolean): [TubeGeometry, TubeGeometry] {
  const drift = [0, ...TOPIC_IDS.map((id) => Math.min(1, Math.abs(report.topics[id].delta) / 20)), 0];
  const steps = 48;
  const witnessed: Vector3[] = [];
  const yours: Vector3[] = [];
  for (let step = 0; step <= steps; step += 1) {
    const t = step / steps;
    const at = t * (drift.length - 1);
    const low = Math.min(drift.length - 2, Math.floor(at));
    const apart = drift[low] + (drift[low + 1] - drift[low]) * (at - low);
    const height = STRAND_BOTTOM + (STRAND_TOP - STRAND_BOTTOM) * t;
    const angle = t * Math.PI * 2.5;
    const pinch = Math.sin(Math.PI * t) * 0.3 + 0.04;
    witnessed.push(new Vector3(Math.cos(angle) * pinch, height, Math.sin(angle) * pinch));
    const radius = pinch - apart * 1.9;
    yours.push(new Vector3(Math.cos(angle + 0.5) * radius, height, Math.sin(angle + 0.5) * radius));
  }
  const tubular = lite ? 48 : 120;
  const radial = lite ? 5 : 8;
  return [
    new TubeGeometry(new CatmullRomCurve3(witnessed), tubular, 0.085, radial, false),
    new TubeGeometry(new CatmullRomCurve3(yours), tubular, 0.085, radial, false),
  ];
}

function Core({ report, lite, spin }: { report: FutureReport; lite: boolean; spin: boolean }) {
  const strands = useMemo(() => strandGeometries(report, lite), [report, lite]);
  useEffect(
    () => () => {
      strands[0].dispose();
      strands[1].dispose();
    },
    [strands],
  );
  const gold = metal(THEME.trim);
  const title = report.archetype.title.toUpperCase();
  const caption = report.divergence === 0 ? 'the two 2046s agree' : `${report.divergence}% away from the 2046 you witnessed`;

  return (
    <group position={[CX, 0, CZ]}>
      {/* the thread it hangs from, and the knots where both futures start and end together */}
      <mesh geometry={CYLINDER} material={gold} position={[0, (STRAND_TOP + HEIGHT) / 2, 0]} scale={[0.02, HEIGHT - STRAND_TOP, 0.02]} />
      <HoloSolid shape="octa" size={0.2} at={[0, STRAND_TOP + 0.1, 0]} color="#ffd257" opacity={1} />
      <HoloSolid shape="octa" size={0.2} at={[0, STRAND_BOTTOM - 0.1, 0]} color="#ffd257" opacity={1} />
      <HoloSpin speed={0.18} enabled={spin}>
        <mesh geometry={strands[0]} material={glow(TIMELINE_COLORS.witnessed, 2.4)} />
        <mesh geometry={strands[1]} material={glow(TIMELINE_COLORS.yours, 2.4)} />
      </HoloSpin>
      {/* the name of the visitor's timeline, readable from the entry and from the far side */}
      {[0, Math.PI].map((turn) => (
        <group key={turn} rotation={[0, turn, 0]}>
          <Label text={title} size={0.4} at={[0, 2.62, 0.02]} color="#5c430c" weight={800} />
          <Label text={caption} size={0.15} at={[0, 2.3, 0.02]} color="#7a5c18" weight={600} />
        </group>
      ))}
    </group>
  );
}

/** The Hall of Tomorrow: the only bright room. Seven steles compare the two 2046s around a core of light. */
export function HallRoom(props: RoomProps) {
  const deletions = useTourStore((state) => state.deletions);
  const waypoint = useTourStore((state) => (state.location.room === 'hall' ? state.location.waypoint : ''));
  const report = useMemo(() => computeFuture(deletions), [deletions]);
  const gold = metal(THEME.trim);

  return (
    <group>
      <RoomShell {...props} />
      <Colonnade />

      {/* oculus and its shaft of daylight */}
      <mesh geometry={DISC} material={glow('#fff8e6', 3.2)} position={[CX, HEIGHT - 0.13, CZ]} rotation={FLAT_DOWN} scale={[4.2, 4.2, 1]} />
      <mesh geometry={OCULUS_RIM} material={gold} position={[CX, HEIGHT - 0.12, CZ]} rotation={FLAT_DOWN} />
      <mesh geometry={CONE} material={haze('#fff1cc', 0.07)} position={[CX, HEIGHT / 2, CZ]} scale={[5.2, HEIGHT, 5.2]} />
      <mesh geometry={DISC} material={haze('#fff1cc', 0.24)} position={[CX, 0.03, CZ]} rotation={FLAT_UP} scale={[5.2, 5.2, 1]} />

      {/* the inlaid ring the eight slots sit on */}
      <mesh geometry={FLOOR_BAND} material={stone('#f2ecdd')} position={[CX, 0.012, CZ]} rotation={FLAT_UP} />
      <mesh geometry={FLOOR_LINE_OUTER} material={gold} position={[CX, 0.016, CZ]} rotation={FLAT_UP} />
      <mesh geometry={FLOOR_LINE_INNER} material={gold} position={[CX, 0.016, CZ]} rotation={FLAT_UP} />

      {TOPIC_IDS.map((id, index) => (
        <Stele key={id} topic={id} index={index} future={report.topics[id]} alive={waypoint === `stele-${id}`} />
      ))}
      <AuditDesk alive={waypoint === 'audit'} />
      <Core report={report} lite={props.quality === 'lite'} spin={props.active && !props.reducedMotion} />

      <Label text="HALL OF TOMORROW" size={0.8} at={[0, 6.2, -ROOM_LAYOUTS.hall.size.depth + 0.06]} color="#6f5413" weight={800} />
    </group>
  );
}
