'use client';

import { Canvas } from '@react-three/fiber';
import { RoomDevices } from '@/features/tour/extras/devices';
import { DeviceOverlay } from '@/features/tour/hud/device-overlay';

/** Private preview: GAIA-46 on a dark wall plus its live panel. */
export default function DeviceLabPage() {
  return (
    <main className="flex min-h-screen flex-col gap-4 bg-[#08120d] p-4 lg:flex-row">
      <div className="h-[50vh] min-h-[320px] flex-1 lg:h-[90vh]">
        <Canvas camera={{ position: [-5.6, 1.8, -10.75], fov: 40 }} onCreated={({ camera }) => camera.lookAt(-7.85, 1.7, -10.75)}>
          <color attach="background" args={['#08120d']} />
          <ambientLight intensity={0.4} />
          <directionalLight position={[-4, 4, -9]} intensity={1.2} />
          <mesh position={[-7.9, 1.7, -10.75]} rotation={[0, Math.PI / 2, 0]}>
            <planeGeometry args={[6, 4]} />
            <meshStandardMaterial color="#10211a" roughness={0.8} />
          </mesh>
          <RoomDevices roomId="planet" active quality="full" reducedMotion={false} />
        </Canvas>
      </div>
      <div className="flex items-start justify-center lg:w-[36rem]">
        <DeviceOverlay />
      </div>
    </main>
  );
}
