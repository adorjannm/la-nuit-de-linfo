import { useFrame, useThree } from '@react-three/fiber';
import { useEffect, useRef, type RefObject } from 'react';
import { CanvasTexture, MathUtils, SRGBColorSpace, type MeshBasicMaterial } from 'three';
import type { GalleryTheme, Vec3 } from '@/domain/types';
import { DRAG_THRESHOLD, roomLabels, type RoomLook, type RoomTarget } from './room-view';

interface CameraPose extends RoomLook {
  position: Vec3;
}

const cameraPoses: Record<RoomTarget, CameraPose> = {
  entrance: { position: [0, 2.25, 5.65], yaw: 0, pitch: -0.048 },
  past: { position: [-2.85, 1.94, -1.55], yaw: 0.41, pitch: -0.06 },
  present: { position: [0, 1.9, -1.72], yaw: 0, pitch: -0.045 },
  future: { position: [2.85, 1.94, -1.55], yaw: -0.41, pitch: -0.06 },
  decision: { position: [2.8, 1.9, 2.5], yaw: -1.16, pitch: -0.048 },
};

export const roomCamera = { fov: 57, near: 0.07, far: 45 };
const travelSeconds = 0.56;

interface CameraRigProps {
  target: RoomTarget;
  look: RefObject<RoomLook>;
  reducedMotion: boolean;
}

function CameraRig({ target, look, reducedMotion }: CameraRigProps) {
  const pose = useRef(cameraPoses[target]);
  const travel = useRef({ target, from: cameraPoses[target], elapsed: travelSeconds });
  const invalidate = useThree((state) => state.invalidate);

  useEffect(() => {
    invalidate();
  }, [invalidate, reducedMotion, target]);

  useFrame(({ camera }, delta) => {
    if (travel.current.target !== target) {
      travel.current = { target, from: pose.current, elapsed: 0 };
    }

    const flight = travel.current;
    flight.elapsed = reducedMotion ? travelSeconds : Math.min(travelSeconds, flight.elapsed + Math.min(delta, 0.05));
    const fraction = flight.elapsed / travelSeconds;
    const progress = fraction * fraction * (3 - 2 * fraction);
    const destination = cameraPoses[target];
    const from = flight.from;
    pose.current = fraction === 1 ? destination : {
      position: [
        MathUtils.lerp(from.position[0], destination.position[0], progress),
        MathUtils.lerp(from.position[1], destination.position[1], progress),
        MathUtils.lerp(from.position[2], destination.position[2], progress),
      ],
      yaw: MathUtils.lerp(from.yaw, destination.yaw, progress),
      pitch: MathUtils.lerp(from.pitch, destination.pitch, progress),
    };

    camera.position.set(...pose.current.position);
    camera.rotation.set(pose.current.pitch + look.current.pitch, pose.current.yaw + look.current.yaw, 0, 'YXZ');
    if (fraction < 1) invalidate();
  });

  return null;
}

type DisplayTarget = Exclude<RoomTarget, 'entrance'>;
const displays: readonly { target: DisplayTarget; position: Vec3; rotation: number; color: string }[] = [
  { target: 'past', position: [-4.18, 0, -4.65], rotation: 0, color: '#819e86' },
  { target: 'present', position: [0, 0, -4.65], rotation: 0, color: '#d9ac71' },
  { target: 'future', position: [4.18, 0, -4.65], rotation: 0, color: '#9db9b6' },
  { target: 'decision', position: [5.72, 0, 1.2], rotation: -Math.PI / 2, color: '#c4aa7e' },
];

function Plaque({ text }: { text: string }) {
  const materialRef = useRef<MeshBasicMaterial>(null);
  const invalidate = useThree((state) => state.invalidate);

  useEffect(() => {
    const material = materialRef.current;
    const canvas = document.createElement('canvas');
    canvas.width = 512;
    canvas.height = 144;
    const context = canvas.getContext('2d');
    if (!context || !material) return;

    context.fillStyle = '#283831';
    context.fillRect(0, 0, canvas.width, canvas.height);
    context.strokeStyle = '#bdab83';
    context.lineWidth = 3;
    context.strokeRect(9, 9, 494, 126);
    context.fillStyle = '#fff6e2';
    context.font = '54px Georgia, serif';
    context.textAlign = 'center';
    context.textBaseline = 'middle';
    context.fillText(text, 256, 74, 460);

    const texture = new CanvasTexture(canvas);
    texture.colorSpace = SRGBColorSpace;
    material.map = texture;
    material.needsUpdate = true;
    invalidate();
    return () => {
      material.map = null;
      texture.dispose();
    };
  }, [invalidate, text]);

  return (
    <mesh position={[0, 2.91, 0.32]}>
      <planeGeometry args={[2.02, 0.57]} />
      <meshBasicMaterial ref={materialRef} color="#ffffff" toneMapped={false} />
    </mesh>
  );
}

function Artifact({ target, color }: { target: DisplayTarget; color: string }) {
  return (
    <mesh position={[0, 1.6, 0.68]} rotation={[0.37, 0.34, 0.15]}>
      {target === 'past' && <boxGeometry args={[1.32, 0.83, 0.18]} />}
      {target === 'present' && <torusKnotGeometry args={[0.38, 0.105, 40, 8, 2, 3]} />}
      {target === 'future' && <icosahedronGeometry args={[0.65, 1]} />}
      {target === 'decision' && <octahedronGeometry args={[0.67]} />}
      <meshStandardMaterial color={color} metalness={0.28} roughness={0.42} />
    </mesh>
  );
}

function Display({
  target, position, rotation, color, accent, selected, onMove,
}: (typeof displays)[number] & {
  accent: string;
  selected: boolean;
  onMove: (target: RoomTarget) => void;
}) {
  return (
    <group
      position={position}
      rotation-y={rotation}
      onClick={(event) => {
        if (event.delta <= DRAG_THRESHOLD) {
          event.stopPropagation();
          onMove(target);
        }
      }}
    >
      <mesh position={[0, 1.63, -0.12]}>
        <boxGeometry args={[2.68, 3.26, 0.64]} />
        <meshStandardMaterial color={selected ? '#667a6a' : '#45584c'} roughness={0.86} />
      </mesh>
      <mesh position={[0, 0.48, 0.66]}>
        <boxGeometry args={[1.56, 0.96, 1.25]} />
        <meshStandardMaterial color="#d5c7ac" roughness={0.74} />
      </mesh>
      <mesh position={[0, 0.96, 0.66]}>
        <boxGeometry args={[1.62, 0.1, 1.31]} />
        <meshStandardMaterial color={accent} roughness={0.57} />
      </mesh>
      <Artifact target={target} color={color} />
      <Plaque text={roomLabels[target]} />
      <mesh position={[0, 1.6, 0.7]}>
        <boxGeometry args={[2.48, 3.22, 0.6]} />
        <meshBasicMaterial visible={false} />
      </mesh>
    </group>
  );
}

interface RoomSceneProps extends CameraRigProps {
  theme: GalleryTheme;
  onMove: (target: RoomTarget) => void;
}

export function RoomScene({ theme, target, look, reducedMotion, onMove }: RoomSceneProps) {
  return (
    <>
      <color attach="background" args={['#302f28']} />
      <ambientLight intensity={0.85} />
      <hemisphereLight args={['#f5edda', '#886d50', theme.lighting === 'daylight' ? 1.55 : 1.05]} />
      <directionalLight position={[2, 4.5, 6]} color="#fff4dd" intensity={2} />
      <directionalLight position={[-6, 5, -2]} color="#cddfd6" intensity={0.9} />

      <mesh position={[0, -0.14, 0]}>
        <boxGeometry args={[14.2, 0.28, 14.3]} />
        <meshStandardMaterial color={theme.floor} roughness={0.85} />
      </mesh>
      <mesh position={[0, 4.6, 0]}>
        <boxGeometry args={[14.2, 0.24, 14.3]} />
        <meshStandardMaterial color="#eee0c2" roughness={0.94} />
      </mesh>
      <mesh position={[0, 2.26, -6.1]}>
        <boxGeometry args={[14.2, 4.53, 0.32]} />
        <meshStandardMaterial color={theme.wall} roughness={0.92} />
      </mesh>
      {[-1, 1].map((side) => (
        <group key={side}>
          <mesh position={[side * 7.1, 2.26, 0.6]}>
            <boxGeometry args={[0.34, 4.53, 13.45]} />
            <meshStandardMaterial color={theme.wall} roughness={0.92} />
          </mesh>
          <mesh position={[side * 6.8, 0.16, 0.15]}>
            <boxGeometry args={[0.17, 0.31, 12.35]} />
            <meshStandardMaterial color={theme.accent} roughness={0.7} />
          </mesh>
        </group>
      ))}
      {[-6.2, -2.12, 2.12, 6.2].map((x) => (
        <mesh key={x} position={[x, 2.28, -5.74]}>
          <boxGeometry args={[0.28, 4.55, 0.38]} />
          <meshStandardMaterial color="#c6b898" roughness={0.84} />
        </mesh>
      ))}
      {displays.map((display) => (
        <Display
          key={display.target}
          {...display}
          accent={theme.accent}
          selected={target === display.target}
          onMove={onMove}
        />
      ))}
      <CameraRig target={target} look={look} reducedMotion={reducedMotion} />
    </>
  );
}
