import { Vector2 } from 'three';

type Point = [number, number, number];

const green = '#1c5943';
const deepGreen = '#173c31';
const ivory = '#e7e1ca';
const gold = '#dfb460';

function Block({ position, size, color }: { position: Point; size: Point; color: string }) {
  return (
    <mesh position={position}>
      <boxGeometry args={size} />
      <meshStandardMaterial color={color} roughness={0.78} />
    </mesh>
  );
}

function OriginsDisplay() {
  return (
    <>
      <Block position={[0, 0.965, 0.01]} size={[1.58, 0.06, 0.91]} color={deepGreen} />
      <mesh position={[-0.38, 1.028, 0.06]}>
        <cylinderGeometry args={[0.21, 0.25, 0.066, 12]} />
        <meshStandardMaterial color="#8f6f43" roughness={0.62} />
      </mesh>
      <group position={[-0.38, 1.325, 0.06]} rotation={[0.15, -0.5, 0.34]}>
        <mesh>
          <sphereGeometry args={[0.265, 22, 14]} />
          <meshStandardMaterial color="#a46737" flatShading roughness={0.9} />
        </mesh>
        <mesh>
          <torusGeometry args={[0.26, 0.007, 5, 24]} />
          <meshStandardMaterial color="#553620" roughness={1} />
        </mesh>
        <mesh rotation={[0, Math.PI / 2, 0]}>
          <torusGeometry args={[0.26, 0.007, 5, 24]} />
          <meshStandardMaterial color="#553620" roughness={1} />
        </mesh>
      </group>
      <Block position={[0.37, 1.09, -0.09]} size={[0.63, 0.19, 0.4]} color="#94784f" />
      <group position={[0.37, 1.235, 0.135]} rotation={[0.49, -0.2, 0.12]}>
        {[-3, -2, -1, 0, 1, 2, 3].map((stripe) => (
          <Block
            key={stripe}
            position={[stripe * 0.078, 0, 0]}
            size={[0.078, 0.46, 0.04]}
            color={stripe % 2 === 0 ? ivory : green}
          />
        ))}
        {[-3, -2, -1, 0, 1, 2, 3].map((fringe) => (
          <Block
            key={fringe}
            position={[fringe * 0.078, -0.257, 0]}
            size={[0.034, 0.065, 0.028]}
            color={ivory}
          />
        ))}
      </group>
    </>
  );
}

function StadiumModel() {
  return (
    <>
      <Block position={[0, 0.98, 0.01]} size={[1.66, 0.09, 1.02]} color={deepGreen} />
      <Block position={[0, 1.08, -0.11]} size={[1.41, 0.14, 0.66]} color="#a49979" />
      <group position={[0, 1.188, 0.01]} rotation-x={0.29}>
        <Block position={[0, 0, 0]} size={[1.51, 0.07, 0.92]} color={ivory} />
        {[-2.5, -1.5, -0.5, 0.5, 1.5, 2.5].map((stripe, index) => (
          <Block
            key={stripe}
            position={[stripe * 0.15, 0.04, 0.055]}
            size={[0.15, 0.012, 0.58]}
            color={index % 2 === 0 ? '#3d8252' : '#2c7145'}
          />
        ))}
        {[-0.217, 0.327].map((z) => (
          <Block key={z} position={[0, 0.048, z]} size={[0.84, 0.004, 0.012]} color={ivory} />
        ))}
        {[-0.415, 0, 0.415].map((x) => (
          <Block key={x} position={[x, 0.048, 0.055]} size={[0.012, 0.004, 0.55]} color={ivory} />
        ))}
        <mesh position={[0, 0.052, 0.055]} rotation-x={-Math.PI / 2}>
          <ringGeometry args={[0.083, 0.092, 20]} />
          <meshStandardMaterial color={ivory} />
        </mesh>
        {[-1, 1].map((side) => (
          <group key={side}>
            <Block position={[side * 0.545, 0.07, 0.055]} size={[0.15, 0.07, 0.56]} color={green} />
            <Block position={[side * 0.635, 0.11, 0.055]} size={[0.12, 0.15, 0.60]} color={deepGreen} />
            <Block position={[side * 0.635, 0.19, 0.055]} size={[0.126, 0.014, 0.60]} color="#77a37e" />
          </group>
        ))}
        <Block position={[0, 0.078, -0.286]} size={[1.39, 0.088, 0.10]} color={green} />
        <Block position={[0, 0.124, -0.355]} size={[1.39, 0.18, 0.10]} color={deepGreen} />
        {[-0.66, 0, 0.66].map((x) => (
          <Block key={x} position={[x, 0.229, -0.395]} size={[0.024, 0.31, 0.024]} color={ivory} />
        ))}
        <Block position={[0, 0.391, -0.346]} size={[1.46, 0.036, 0.21]} color={ivory} />
      </group>
    </>
  );
}

// Each radius and height pair traces the base, stem, bowl, and inside of an original cup.
const cupProfile = [
  new Vector2(0.08, 0),
  new Vector2(0.08, 0.035),
  new Vector2(0.034, 0.057),
  new Vector2(0.027, 0.12),
  new Vector2(0.071, 0.153),
  new Vector2(0.105, 0.225),
  new Vector2(0.118, 0.291),
  new Vector2(0.103, 0.291),
  new Vector2(0.081, 0.221),
  new Vector2(0.027, 0.17),
  new Vector2(0.002, 0.168),
];

function TenCupDisplay() {
  return (
    <>
      <Block position={[0, 1.03, 0.01]} size={[1.7, 0.19, 1.02]} color={deepGreen} />
      {[-0.77, 0.77].map((x) => (
        <Block key={x} position={[x, 1.35, -0.25]} size={[0.075, 0.47, 0.42]} color={deepGreen} />
      ))}
      {[{ y: 1.16, z: 0.24 }, { y: 1.61, z: -0.24 }].map(({ y, z }) => (
        <group key={y} position={[0, y, z]}>
          <Block position={[0, -0.025, 0]} size={[1.65, 0.055, 0.42]} color={deepGreen} />
          <Block position={[0, -0.014, 0.214]} size={[1.6, 0.018, 0.012]} color="#a48853" />
          {[-2, -1, 0, 1, 2].map((column) => (
            <mesh key={column} position={[column * 0.305, 0, 0]} rotation-y={Math.PI / 10}>
              <latheGeometry args={[cupProfile, 10]} />
              <meshStandardMaterial color={gold} metalness={0.27} roughness={0.49} flatShading />
            </mesh>
          ))}
        </group>
      ))}
    </>
  );
}

export function FerencvarosArt({
  stationXs,
  stationZ,
}: {
  stationXs: readonly [number, number, number];
  stationZ: number;
}) {
  return (
    <>
      <group position={[stationXs[0], 0, stationZ]}>
        <OriginsDisplay />
      </group>
      <group position={[stationXs[1], 0, stationZ]}>
        <StadiumModel />
      </group>
      <group position={[stationXs[2], 0, stationZ]}>
        <TenCupDisplay />
      </group>
    </>
  );
}
