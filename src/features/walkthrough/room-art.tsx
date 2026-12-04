import type { ThreeElements } from '@react-three/fiber';
import { FerencvarosArt } from './ferencvaros-art';

export type RoomVariant = 'ferencvaros';

const palette = {
  forest: '#30463b',
  shadow: '#192a24',
  stone: '#b8a98c',
  plinth: '#cabb9d',
  brass: '#a78954',
  floor: '#6f6552',
  seam: '#514d42',
  mint: '#a7f5d2',
};

type RoomPalette = typeof palette;

const footballPalette: RoomPalette = {
  forest: '#17523b',
  shadow: '#0c271e',
  stone: '#e5e1c9',
  plinth: '#e5dfc2',
  brass: '#b79956',
  floor: '#294738',
  seam: '#3b5c49',
  mint: '#a8ffcb',
};

const stationXs = [-3.7, 0, 3.7] as const;
const stationZ = -3.35;

function Block({
  position,
  size,
  color,
  metalness = 0,
}: {
  position: NonNullable<ThreeElements['mesh']['position']>;
  size: [number, number, number];
  color: string;
  metalness?: number;
}) {
  return (
    <mesh position={position}>
      <boxGeometry args={size} />
      <meshStandardMaterial color={color} metalness={metalness} roughness={0.76} />
    </mesh>
  );
}

function GalleryArchitecture({ colors: palette }: { colors: RoomPalette }) {
  return (
    <group>
      <Block position={[0, -0.08, 0.15]} size={[13, 0.16, 12.9]} color={palette.floor} />
      {[-5.7, -4.25, -2.8, -1.35, 0.15, 1.65, 3.15, 4.65, 6.15].map((z) => (
        <Block key={z} position={[0, 0.002, z]} size={[12.9, 0.006, 0.014]} color={palette.seam} />
      ))}
      {[-5.7, -3.6, -1.2, 1.2, 3.6, 5.7].map((x) => (
        <Block
          key={x}
          position={[x, 0.003, 0.15]}
          size={[0.014, 0.006, 12.8]}
          color={Math.abs(x) === 5.7 ? palette.brass : palette.seam}
        />
      ))}

      <Block position={[0, 2.2, -6.17]} size={[13, 4.4, 0.26]} color={palette.forest} />
      <Block position={[0, 0.13, -5.99]} size={[13, 0.26, 0.2]} color={palette.shadow} />
      <Block position={[0, 3.99, -5.93]} size={[13, 0.055, 0.2]} color={palette.brass} />
      <Block position={[0, 4.18, -5.9]} size={[13, 0.08, 0.22]} color={palette.stone} />
      <mesh position={[0, 4.08, -5.76]}>
        <boxGeometry args={[12.65, 0.035, 0.03]} />
        <meshBasicMaterial color="#d5aa6d" />
      </mesh>

      {stationXs.map((x) => (
        <group key={x} position={[x, 0, -5.95]}>
          <Block position={[0, 1.86, 0]} size={[2.98, 3.28, 0.1]} color={palette.shadow} />
          <Block position={[0, 3.52, 0.06]} size={[3.04, 0.1, 0.12]} color={palette.stone} />
          <Block position={[0, 0.2, 0.06]} size={[3.04, 0.1, 0.12]} color={palette.stone} />
          {[-1.51, 1.51].map((edge) => (
            <Block key={edge} position={[edge, 1.86, 0.06]} size={[0.07, 3.23, 0.12]} color={palette.stone} />
          ))}
          <mesh position={[0, 3.39, 0.065]}>
            <planeGeometry args={[2.78, 0.026]} />
            <meshBasicMaterial color="#93683b" />
          </mesh>
        </group>
      ))}

      {[-1, 1].map((side) => (
        <group key={side}>
          <Block position={[side * 6.42, 2.2, -1.15]} size={[0.16, 4.4, 10.1]} color={palette.forest} />
          <Block position={[side * 6.36, 0.18, 0.17]} size={[0.26, 0.36, 12.75]} color={palette.shadow} />
          <Block position={[side * 6.29, 1.14, -1.15]} size={[0.16, 0.045, 10.1]} color={palette.brass} />
          {[-4.8, -1.6, 1.6, 3.85].map((z) => (
            <group key={z}>
              <Block position={[side * 6.22, 2.15, z]} size={[0.29, 4.3, 0.35]} color={palette.stone} />
              <Block position={[side * 6.19, 0.18, z]} size={[0.42, 0.36, 0.56]} color={palette.stone} />
              <Block position={[side * 6.2, 4.02, z]} size={[0.4, 0.12, 0.54]} color={palette.brass} />
            </group>
          ))}
        </group>
      ))}
    </group>
  );
}

function Plinth({ x, colors: palette }: { x: number; colors: RoomPalette }) {
  return (
    <group position={[x, 0, stationZ]}>
      <Block position={[0, 0.06, 0]} size={[1.94, 0.12, 1.33]} color={palette.shadow} />
      <Block position={[0, 0.48, 0]} size={[1.78, 0.73, 1.18]} color={palette.plinth} />
      <Block position={[0, 0.87, 0]} size={[1.88, 0.08, 1.26]} color={palette.brass} metalness={0.18} />
      <Block position={[0, 0.91, 0]} size={[1.78, 0.05, 1.18]} color={palette.shadow} />
      <mesh position={[0, 0.01, -1.05 - stationZ]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[0.42, 0.44, 40]} />
        <meshBasicMaterial color="#ba9b69" />
      </mesh>
    </group>
  );
}

function SolarPanel() {
  const cells = ['#2b5677', '#375d81', '#254762', '#3a637f'];
  return (
    <group position={[stationXs[0], 0, stationZ]}>
      <Block position={[0, 0.98, 0.055]} size={[0.94, 0.08, 0.46]} color={palette.brass} metalness={0.16} />
      <Block position={[0, 1.23, -0.04]} size={[0.08, 0.48, 0.18]} color={palette.shadow} />
      <group position={[0, 1.53, 0.045]} rotation={[-0.24, -0.14, 0]}>
        <Block position={[0, 0, 0]} size={[1.24, 0.92, 0.075]} color="#aa9b79" metalness={0.25} />
        <Block position={[0, 0, 0.038]} size={[1.16, 0.84, 0.01]} color="#0d1d2b" />
        {cells.map((color, column) => (
          <group key={color} position={[(column - 1.5) * 0.284, 0, 0.05]}>
            {[-0.273, 0, 0.273].map((y) => (
              <Block key={y} position={[0, y, 0]} size={[0.266, 0.255, 0.012]} color={color} metalness={0.15} />
            ))}
          </group>
        ))}
      </group>
    </group>
  );
}

function TransitionModel() {
  return (
    <group position={[stationXs[1], 0, stationZ]}>
      <Block position={[0, 0.97, 0]} size={[1.43, 0.085, 0.93]} color="#465449" />
      <Block position={[-0.46, 1.1, 0.18]} size={[0.28, 0.18, 0.29]} color={palette.stone} />
      <Block position={[-0.46, 1.21, 0.18]} size={[0.32, 0.05, 0.32]} color="#38596d" />
      <Block position={[0.51, 1.12, -0.11]} size={[0.23, 0.22, 0.22]} color="#d2c4a4" />
      <Block position={[0.56, 1.045, 0.12]} size={[0.21, 0.07, 0.23]} color="#93b9a2" />
      {[-0.33, 0.38].map((x) => (
        <mesh key={x} position={[x, 1.019, 0.12]}>
          <boxGeometry args={[0.25, 0.021, 0.018]} />
          <meshBasicMaterial color="#c3a16b" />
        </mesh>
      ))}
      <group position={[-0.15, 0.99, -0.12]}>
        <mesh position={[0, 0.355, 0]}>
          <cylinderGeometry args={[0.025, 0.065, 0.71, 10]} />
          <meshStandardMaterial color="#dce1cb" roughness={0.65} />
        </mesh>
        <group position={[0, 0.73, 0.045]} rotation={[0, 0.18, -0.26]}>
          {[0, 1, 2].map((blade) => (
            <group key={blade} rotation={[0, 0, blade * Math.PI * 2 / 3]}>
              <Block position={[0, 0.17, 0]} size={[0.06, 0.32, 0.023]} color="#edf0dc" />
            </group>
          ))}
          <mesh>
            <sphereGeometry args={[0.064, 12, 8]} />
            <meshStandardMaterial color="#c0ac78" roughness={0.53} />
          </mesh>
        </group>
      </group>
    </group>
  );
}

function FutureSculpture() {
  return (
    <group position={[stationXs[2], 0, stationZ]}>
      <mesh position={[0, 0.985, 0]}>
        <cylinderGeometry args={[0.38, 0.48, 0.105, 28]} />
        <meshStandardMaterial color={palette.brass} metalness={0.24} roughness={0.59} />
      </mesh>
      <group position={[0, 1.51, 0]} rotation={[-0.09, -0.25, 0]}>
        <mesh>
          <torusGeometry args={[0.49, 0.038, 10, 52]} />
          <meshStandardMaterial color="#c5a36d" metalness={0.23} roughness={0.53} />
        </mesh>
        <mesh rotation={[0, 0.94, -0.52]}>
          <torusGeometry args={[0.42, 0.02, 8, 42]} />
          <meshStandardMaterial color="#81bfaa" roughness={0.45} />
        </mesh>
        <mesh rotation={[0.17, 0.42, 0.2]}>
          <octahedronGeometry args={[0.26]} />
          <meshStandardMaterial color="#66dcb4" emissive="#245840" emissiveIntensity={0.65} roughness={0.42} flatShading />
        </mesh>
      </group>
    </group>
  );
}

function PitchMarkings() {
  return (
    <group>
      {[-4, -2, 0, 2, 4].map((x, index) => (
        <Block key={x} position={[x, 0.008, 1.65]} size={[2, 0.006, 5.1]} color={index % 2 ? '#2b503b' : '#355741'} />
      ))}
      <Block position={[0, 0.014, 1.65]} size={[0.022, 0.006, 5.1]} color="#9ab999" />
      {[-0.9, 4.2].map((z) => (
        <Block key={z} position={[0, 0.014, z]} size={[10, 0.006, 0.022]} color="#9ab999" />
      ))}
      {[-5, 5].map((x) => (
        <Block key={x} position={[x, 0.014, 1.65]} size={[0.022, 0.006, 5.1]} color="#9ab999" />
      ))}
      <mesh position={[0, 0.019, 1.65]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[0.8, 0.822, 36]} />
        <meshBasicMaterial color="#9ab999" />
      </mesh>
    </group>
  );
}

export function RoomArt({ variant }: { variant?: RoomVariant }) {
  const football = variant === 'ferencvaros';
  const colors = football ? footballPalette : palette;
  return (
    <>
      <hemisphereLight args={['#d5e8dd', '#564436', 1.12]} />
      <directionalLight position={[2.5, 6.3, 5.8]} intensity={1.6} color="#ffe4bd" />
      {stationXs.map((x) => (
        <pointLight key={x} position={[x, 2.8, -2.25]} intensity={5.5} color={x > 0 ? colors.mint : '#ffd7a6'} />
      ))}
      <GalleryArchitecture colors={colors} />
      {stationXs.map((x) => <Plinth key={x} x={x} colors={colors} />)}
      {football ? (
        <>
          <PitchMarkings />
          <FerencvarosArt stationXs={stationXs} stationZ={stationZ} />
        </>
      ) : (
        <>
          <SolarPanel />
          <TransitionModel />
          <FutureSculpture />
        </>
      )}
    </>
  );
}
