'use client';

import { useFrame } from '@react-three/fiber';
import { useMemo, useRef } from 'react';
import type { Group } from 'three';
import type { RoomProps } from '../contracts';
import { DOOR_SIZE, PORTAL_DEPTH, ROOM_LAYOUTS, isGateOpen, isTopicRoom } from '../layout';
import { useTourStore } from '../state/tour-store';
import { ROOM_THEMES } from '../theme';
import { HoloClock, HoloRing } from './hologram';
import { CONE, DISC, DISC_LITE, PLANE, glow, haze, lightCone, metal, stone, wallFinish } from './materials';
import { Box } from './prims';

const DW = DOOR_SIZE.width;
const DH = DOOR_SIZE.height;
const LEAF = DW / 2;

/** The two sliding leaves of a themed room's exit. Sealed: glowing seam and lock glyph. */
function Gate({ roomId, active, reducedMotion }: RoomProps) {
  const open = useTourStore((state) => isGateOpen(roomId, state.deletions));
  const theme = ROOM_THEMES[roomId];
  const left = useRef<Group>(null);
  const right = useRef<Group>(null);
  const progress = useRef<number | null>(null);

  useFrame((_, delta) => {
    const target = open ? 1 : 0;
    const current = progress.current;
    if (current === target) return;
    const next =
      current === null || reducedMotion || !active
        ? target
        : target > current
          ? Math.min(target, current + delta / 0.9)
          : Math.max(target, current - delta / 0.9);
    progress.current = next;
    const eased = next * next * (3 - 2 * next);
    const offset = LEAF / 2 + eased * (LEAF + 0.05);
    if (left.current) left.current.position.x = -offset;
    if (right.current) right.current.position.x = offset;
  });

  const leaf = metal('#2a2d33');
  const line = glow(theme.accent, 2.6);
  return (
    <group>
      <group ref={left} position={[-LEAF / 2, DH / 2, 0]}>
        <Box size={[LEAF, DH, 0.12]} at={[0, 0, 0]} material={leaf} />
        <Box size={[LEAF - 0.3, 0.03, 0.02]} at={[0, 1.1, 0.07]} material={metal(theme.trim)} />
        <Box size={[LEAF - 0.3, 0.03, 0.02]} at={[0, -1.1, 0.07]} material={metal(theme.trim)} />
        {/* seam and lock glyph ride on the left leaf, so they vanish into the wall with it */}
        <Box size={[0.035, DH, 0.02]} at={[LEAF / 2 - 0.02, 0, 0.07]} material={line} />
        <group position={[LEAF / 2, 0, 0.09]}>
          <HoloRing radius={0.26} at={[0, 0.12, 0]} color={theme.accent} tilt={-Math.PI / 2} />
          <Box size={[0.3, 0.24, 0.02]} at={[0, -0.12, 0]} material={line} />
        </group>
      </group>
      <group ref={right} position={[LEAF / 2, DH / 2, 0]}>
        <Box size={[LEAF, DH, 0.12]} at={[0, 0, 0]} material={leaf} />
        <Box size={[LEAF - 0.3, 0.03, 0.02]} at={[0, 1.1, 0.07]} material={metal(theme.trim)} />
        <Box size={[LEAF - 0.3, 0.03, 0.02]} at={[0, -1.1, 0.07]} material={metal(theme.trim)} />
      </group>
    </group>
  );
}

/**
 * A room's architecture in room-local coordinates: floor, ceiling, walls with both doorways,
 * pilasters, skirting and ceiling light lines in the accent, ceiling fixtures, and the exit
 * portal with its gate. Mounts no real lights. Also mounts the room's hologram clock.
 */
export function RoomShell(props: RoomProps) {
  const { roomId, active, reducedMotion } = props;
  const lite = props.quality === 'lite';
  const { width: w, depth: d, height: h } = ROOM_LAYOUTS[roomId].size;
  const theme = ROOM_THEMES[roomId];
  const floor = stone(theme.floor);
  const wall = wallFinish(theme.wall);
  const trim = metal(theme.trim);
  const line = glow(theme.accent, 2.2);
  const lamp = glow('#ffe9c4', 3);
  const wing = (w - DW) / 2;
  const lintel = h - DH;
  const topic = isTopicRoom(roomId);

  const pilasters = useMemo(() => {
    if (topic) return [-2.6, -10.75, -18.4, -22];
    const zs: number[] = [];
    for (let z = -2; z > -d + 1; z -= 4) zs.push(z);
    return zs;
  }, [topic, d]);
  const fixtures = useMemo(() => {
    const zs: number[] = [];
    for (let z = -3; z > -d + 2; z -= 5) zs.push(z);
    return zs;
  }, [d]);

  return (
    <group>
      <HoloClock active={active} reducedMotion={reducedMotion} />
      <Box size={[w, 0.1, d]} at={[0, -0.05, -d / 2]} material={floor} />
      <Box size={[w, 0.1, d]} at={[0, h + 0.05, -d / 2]} material={wall} />
      {[-1, 1].map((side) => (
        <group key={side}>
          <Box size={[0.1, h, d]} at={[side * (w / 2 + 0.05), h / 2, -d / 2]} material={wall} />
          {/* skirting light, brass rail, ceiling cove */}
          <Box size={[0.04, 0.05, d - 0.4]} at={[side * (w / 2 - 0.03), 0.09, -d / 2]} material={line} />
          <Box size={[0.05, 0.06, d]} at={[side * (w / 2 - 0.03), DH, -d / 2]} material={trim} />
          <Box size={[0.12, 0.04, d - 0.4]} at={[side * w * 0.24, h - 0.02, -d / 2]} material={line} />
          {pilasters.map((z) => (
            <group key={z}>
              <Box size={[0.22, h, 0.7]} at={[side * (w / 2 - 0.11), h / 2, z]} material={wall} />
              <Box size={[0.24, 0.06, 0.74]} at={[side * (w / 2 - 0.12), 0.03, z]} material={trim} />
            </group>
          ))}
        </group>
      ))}
      {fixtures.map((z) => (
        <mesh key={z} geometry={lite ? DISC_LITE : DISC} material={lamp} position={[0, h - 0.01, z]} rotation={[Math.PI / 2, 0, 0]} scale={[0.28, 0.28, 1]} />
      ))}
      {/* end walls with their doorways */}
      {[0, -d].map((z) => (
        <group key={z} position={[0, 0, z]}>
          {[-1, 1].map((side) => (
            <Box key={side} size={[wing, h, 0.1]} at={[side * (DW / 2 + wing / 2), h / 2, z === 0 ? 0.05 : -0.05]} material={wall} />
          ))}
          <Box size={[DW, lintel, 0.1]} at={[0, DH + lintel / 2, z === 0 ? 0.05 : -0.05]} material={wall} />
          {/* brass frame on the room side */}
          {[-1, 1].map((side) => (
            <Box key={side} size={[0.16, DH, 0.16]} at={[side * (DW / 2 + 0.08), DH / 2, z === 0 ? -0.08 : 0.08]} material={trim} />
          ))}
          <Box size={[DW + 0.32, 0.16, 0.16]} at={[0, DH + 0.08, z === 0 ? -0.08 : 0.08]} material={trim} />
          <Box size={[DW, 0.03, 0.03]} at={[0, DH - 0.03, z === 0 ? -0.02 : 0.02]} material={line} />
        </group>
      ))}
      {/* the entrance's street doors stay closed */}
      {roomId === 'entrance' ? (
        <group position={[0, DH / 2, 0.02]}>
          {[-1, 1].map((side) => (
            <group key={side}>
              <Box size={[LEAF, DH, 0.1]} at={[side * (LEAF / 2), 0, 0]} material={metal('#1d2026')} />
              <Box size={[0.05, 1.3, 0.06]} at={[side * 0.14, -0.3, -0.08]} material={trim} />
              <Box size={[LEAF - 0.4, 1.2, 0.02]} at={[side * (LEAF / 2), 0.9, -0.06]} material={haze('#31445f', 0.5)} />
            </group>
          ))}
        </group>
      ) : null}
      {/* exit portal: the tunnel to the next room */}
      <group position={[0, 0, -d - PORTAL_DEPTH / 2]}>
        <Box size={[DW, 0.1, PORTAL_DEPTH]} at={[0, -0.05, 0]} material={floor} />
        <Box size={[DW, 0.1, PORTAL_DEPTH]} at={[0, DH + 0.05, 0]} material={trim} />
        {[-1, 1].map((side) => (
          <group key={side}>
            <Box size={[0.1, DH, PORTAL_DEPTH]} at={[side * (DW / 2 + 0.05), DH / 2, 0]} material={stone(theme.wall)} />
            <Box size={[0.03, 0.03, PORTAL_DEPTH]} at={[side * (DW / 2 - 0.03), 0.03, 0]} material={line} />
          </group>
        ))}
        {topic ? <Gate {...props} /> : null}
        {roomId === 'shop' ? (
          <group>
            {/* the museum ends in daylight */}
            <mesh geometry={PLANE} material={glow('#fff3d9', 3.2)} position={[0, DH / 2, -PORTAL_DEPTH / 2]} scale={[DW, DH, 1]} />
            {lite ? null : (
              <>
                <mesh geometry={PLANE} material={haze('#ffe9c0', 0.35)} position={[0, 0.02, 1.6]} rotation={[-Math.PI / 2, 0, 0]} scale={[DW * 1.4, 6, 1]} />
                <mesh geometry={CONE} material={lightCone('#fff0cf', 0.12)} position={[0, DH / 2, 2.4]} rotation={[Math.PI / 2, 0, 0]} scale={[3.4, 5, 2.6]} />
              </>
            )}
          </group>
        ) : null}
      </group>
    </group>
  );
}
