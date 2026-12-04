'use client';

import { useEffect, useRef } from 'react';
import { useFrame, type ThreeEvent } from '@react-three/fiber';
import type { Mesh, MeshStandardMaterial } from 'three';
import { useDeviceStore } from './device-store';

export const ALARM_RED = '#ff3b30';

interface DeviceUnitProps {
  /** Room accent colour for the normal LED. */
  accent: string;
  /** Animate only while true. */
  active: boolean;
  reducedMotion: boolean;
  onSelect: () => void;
}

/**
 * GAIA-46's physical twin: a wall-mounted unit, local +Z facing out of the wall.
 * Emissive only (no real lights). In breach: red LED, pulsing warning ring, red wall strip.
 */
export function DeviceUnit({ accent, active, reducedMotion, onSelect }: DeviceUnitProps) {
  const breach = useDeviceStore((s) => s.breach);
  const watch = useDeviceStore((s) => s.watch);
  const ledMat = useRef<MeshStandardMaterial>(null);
  const ringMat = useRef<MeshStandardMaterial>(null);
  const ring = useRef<Mesh>(null);
  const stripMat = useRef<MeshStandardMaterial>(null);

  useEffect(() => {
    if (!active) return;
    return watch();
  }, [active, watch]);

  useFrame(({ clock }) => {
    if (!active) return;
    const t = clock.getElapsedTime();
    const led = ledMat.current;
    const ringM = ringMat.current;
    const strip = stripMat.current;
    if (!led || !ringM || !strip || !ring.current) return;
    if (reducedMotion) {
      led.emissiveIntensity = breach ? 3 : 1.6;
      ringM.opacity = breach ? 0.7 : 0;
      ring.current.scale.setScalar(1);
      strip.emissiveIntensity = breach ? 2.5 : 0.08;
      return;
    }
    if (breach) {
      const pulse = 0.5 + 0.5 * Math.sin(t * 5);
      led.emissiveIntensity = 2.2 + 1.8 * pulse;
      const phase = (t * 0.8) % 1;
      ring.current.scale.setScalar(1 + phase * 0.8);
      ringM.opacity = 0.9 * (1 - phase);
      strip.emissiveIntensity = 1.5 + 1.5 * pulse;
    } else {
      led.emissiveIntensity = 1.1 + 0.7 * (0.5 + 0.5 * Math.sin(t * 1.4));
      ringM.opacity = 0;
      ring.current.scale.setScalar(1);
      strip.emissiveIntensity = 0.08;
    }
  });

  const handleClick = (event: ThreeEvent<MouseEvent>) => {
    if (event.delta > 6) return;
    event.stopPropagation();
    onSelect();
  };

  const ledColor = breach ? ALARM_RED : accent;

  return (
    <group>
      {/* Housing */}
      <group onClick={handleClick}>
        <mesh position={[0, 0, 0.06]}>
          <boxGeometry args={[0.42, 0.56, 0.12]} />
          <meshStandardMaterial color="#1d2a24" metalness={0.6} roughness={0.35} />
        </mesh>
        {/* Back plate */}
        <mesh position={[0, 0, 0.005]}>
          <boxGeometry args={[0.52, 0.66, 0.01]} />
          <meshStandardMaterial color="#b7c9a8" metalness={0.8} roughness={0.3} />
        </mesh>
        {/* Lens */}
        <mesh position={[0, 0.08, 0.13]} rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[0.09, 0.1, 0.04, 32]} />
          <meshStandardMaterial color="#0b1512" metalness={0.2} roughness={0.05} />
        </mesh>
        <mesh position={[0, 0.08, 0.152]}>
          <circleGeometry args={[0.055, 32]} />
          <meshStandardMaterial color="#163a4a" emissive="#6fd6ff" emissiveIntensity={0.4} toneMapped={false} />
        </mesh>
        {/* LED ring */}
        <mesh position={[0, 0.08, 0.155]}>
          <ringGeometry args={[0.1, 0.125, 48]} />
          <meshStandardMaterial
            ref={ledMat}
            color="#000000"
            emissive={ledColor}
            emissiveIntensity={1.5}
            toneMapped={false}
          />
        </mesh>
        {/* Vent slots */}
        {[-0.12, -0.16, -0.2].map((y) => (
          <mesh key={y} position={[0, y, 0.122]}>
            <boxGeometry args={[0.28, 0.012, 0.005]} />
            <meshStandardMaterial color="#0a0f0d" roughness={0.9} />
          </mesh>
        ))}
        {/* Antenna */}
        <mesh position={[0.15, 0.42, 0.06]}>
          <cylinderGeometry args={[0.008, 0.008, 0.3, 8]} />
          <meshStandardMaterial color="#b7c9a8" metalness={0.9} roughness={0.25} />
        </mesh>
        <mesh position={[0.15, 0.58, 0.06]}>
          <sphereGeometry args={[0.018, 12, 12]} />
          <meshStandardMaterial color="#000000" emissive={ledColor} emissiveIntensity={2} toneMapped={false} />
        </mesh>
      </group>
      {/* Warning ring around the unit */}
      <mesh ref={ring} position={[0, 0, 0.02]}>
        <ringGeometry args={[0.42, 0.45, 64]} />
        <meshStandardMaterial
          ref={ringMat}
          color="#000000"
          emissive={ALARM_RED}
          emissiveIntensity={2.5}
          transparent
          opacity={0}
          depthWrite={false}
          toneMapped={false}
        />
      </mesh>
      {/* Wall strip beside the unit */}
      <mesh position={[0.5, -0.2, 0.012]}>
        <boxGeometry args={[0.03, 1.6, 0.02]} />
        <meshStandardMaterial
          ref={stripMat}
          color="#1a0b0a"
          emissive={ALARM_RED}
          emissiveIntensity={breach ? 2.5 : 0.08}
          toneMapped={false}
        />
      </mesh>
    </group>
  );
}
