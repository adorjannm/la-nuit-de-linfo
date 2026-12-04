import { useThree } from '@react-three/fiber';
import { useEffect, useMemo, type ReactNode } from 'react';
import { CanvasTexture, MeshBasicMaterial, SRGBColorSpace } from 'three';
import { SOCIETY_REFLECTION, societyExhibits } from '@/content/exhibits/society';
import { societyIndicators } from '@/content/indicators/society';
import {
  FIGURE_COUNT,
  figureCell,
  installationSummary,
  litFigures,
  useHumanity100Selection,
} from '@/features/exhibits/installations/humanity-100';
import { Block, ContactShadow, Exhibit, Plinth, Spotlight, glow, standard, wallMount } from '../kit';
import type { RoomDefinition, RoomExhibit, Vec3 } from './types';

/*
 * Gallery 02, Society: "The Human Forum". A semicircular civic forum in warm limestone and brushed
 * bronze. Four exhibition zones (S1–S4, original geometry, no downloaded media) stand on an arc
 * around the central "Humanity in 100 People" installation: 100 figures on a 10 × 10 dais that
 * light up for the indicator chosen in an exhibit's panel. Content: src/content/exhibits/society.ts.
 */

// TODO(integration): #73's Exhibit props intersect `id: string` with three's numeric group `id`,
// which types `id` as never. Report to the kit owner; until fixed, use this narrowed alias.
const ExhibitZone = Exhibit as unknown as (props: { id: string; children: ReactNode }) => ReactNode;

const SIZE = { width: 18, depth: 18, height: 6 };
const limestone = standard('#d9c7a3', 0.7);
const sandstone = standard('#c8a77a', 0.8);
const bronze = standard('#a4743f', 0.35, 0.85);
const screen = standard('#1d2430', 0.3, 0.1);
const warmGlow = glow('#ffd79a');
const figureOff = standard('#6b5a44', 0.6, 0.3);
const figureOn = glow('#f3c27f');

// Exhibit zones on an arc (radius 6 m) facing the forum's centre.
const ARC_RADIUS = 6;
const CENTRE: Vec3 = [0, 0, -1.5];
const ZONE_ANGLES = [-62, -21, 21, 62].map((deg) => (deg * Math.PI) / 180);
function zone(index: number): { position: Vec3; rotation: number } {
  const angle = ZONE_ANGLES[index];
  return {
    position: [CENTRE[0] + Math.sin(angle) * ARC_RADIUS, 0, CENTRE[2] - Math.cos(angle) * ARC_RADIUS],
    rotation: -angle,
  };
}

/** S1: a monumental smartphone showing a network of connected people. */
function SocialMedia() {
  const nodes = useMemo(() => Array.from({ length: 9 }, (_, i) => [((i % 3) - 1) * 0.42, 1.55 + Math.floor(i / 3) * 0.5] as const), []);
  return (
    <>
      <Block position={[0, 1.6, 0]} size={[1.5, 2.9, 0.16]} material={bronze} cast />
      <Block position={[0, 1.62, 0.09]} size={[1.34, 2.6, 0.02]} material={screen} />
      {nodes.map(([x, y], i) => (
        <mesh key={i} position={[x, y, 0.11]} material={warmGlow}>
          <sphereGeometry args={[0.07, 12, 8]} />
        </mesh>
      ))}
    </>
  );
}

/** S2: a courier bicycle beside a delivery app terminal. */
function GigEconomy() {
  return (
    <>
      {[-0.55, 0.55].map((x) => (
        <mesh key={x} position={[x, 0.36, 0.3]} rotation-y={Math.PI / 2} material={bronze}>
          <torusGeometry args={[0.34, 0.03, 8, 32]} />
        </mesh>
      ))}
      <Block position={[0, 0.62, 0.3]} size={[1.1, 0.05, 0.05]} material={bronze} />
      <Block position={[0.55, 0.95, 0.3]} size={[0.45, 0.42, 0.42]} material={sandstone} cast />
      <Plinth position={[-1.1, 0, -0.2]} size={[0.6, 1.1, 0.5]} />
      <Block position={[-1.1, 1.35, -0.2]} size={[0.36, 0.62, 0.04]} material={screen} />
    </>
  );
}

/** S3: an aircraft model over an illuminated travel map, with a boarding pass. */
function Aviation() {
  return (
    <>
      <Plinth size={[2, 0.9, 1.2]} />
      <Block position={[0, 0.92, 0]} size={[1.8, 0.02, 1]} material={warmGlow} />
      <group position={[0, 1.7, 0]}>
        <mesh rotation-z={Math.PI / 2} material={limestone}>
          <cylinderGeometry args={[0.09, 0.07, 1.3, 16]} />
        </mesh>
        <Block position={[0, 0, 0]} size={[0.3, 0.02, 1.4]} material={limestone} />
        <Block position={[-0.58, 0.14, 0]} size={[0.16, 0.26, 0.02]} material={limestone} />
      </group>
      <Block position={[0.6, 0.95, 0.35]} size={[0.4, 0.01, 0.18]} material={limestone} />
    </>
  );
}

/** S4: an old school desk and slate beside a modern learning screen. */
function DigitalEducation() {
  return (
    <>
      <Block position={[-0.7, 0.72, 0]} size={[0.9, 0.06, 0.6]} material={sandstone} cast />
      <Block position={[-0.7, 0.36, 0]} size={[0.8, 0.7, 0.04]} material={sandstone} />
      <Block position={[-0.7, 0.78, 0]} size={[0.4, 0.02, 0.3]} material={screen} />
      <Block position={[0.7, 1.4, -0.1]} size={[1.1, 0.7, 0.06]} material={bronze} cast />
      <Block position={[0.7, 1.4, -0.06]} size={[1, 0.6, 0.02]} material={warmGlow} />
      <Block position={[0.7, 0.55, -0.1]} size={[0.08, 1.1, 0.08]} material={bronze} />
    </>
  );
}

const PIECES = [SocialMedia, GigEconomy, Aviation, DigitalEducation];

/** The closing reflection, lettered onto the bronze plaque with a canvas texture (system serif). */
function ReflectionText() {
  const material = useMemo(() => {
    const canvas = document.createElement('canvas');
    canvas.width = 2048;
    canvas.height = 224;
    const context = canvas.getContext('2d');
    if (context) {
      context.fillStyle = '#f4e2bd';
      context.textAlign = 'center';
      context.textBaseline = 'middle';
      context.font = 'italic 46px Georgia, "Times New Roman", serif';
      const [first, ...rest] = SOCIETY_REFLECTION.split('. ');
      context.fillText(`${first}.`, 1024, 70);
      context.fillText(rest.join('. '), 1024, 154);
    }
    const map = new CanvasTexture(canvas);
    map.colorSpace = SRGBColorSpace;
    map.anisotropy = 4;
    return new MeshBasicMaterial({ map, transparent: true, toneMapped: false });
  }, []);
  useEffect(() => () => {
    material.map?.dispose();
    material.dispose();
  }, [material]);
  return (
    <mesh position={[0, 0, 0.06]} material={material}>
      <planeGeometry args={[8, 0.875]} />
    </mesh>
  );
}

/** The central installation: 100 figures, lit for the selected indicator and year. */
function HumanityIn100Figures() {
  const selection = useHumanity100Selection();
  const invalidate = useThree((state) => state.invalidate);
  const lit = litFigures(societyIndicators[selection.indicator][selection.observation].percent);
  // The room draws on demand: redraw when the selection changes.
  useEffect(() => invalidate(), [lit, invalidate]);
  return (
    <group position={CENTRE}>
      <ContactShadow size={[4.4, 4.4]} />
      <Block position={[0, 0.1, 0]} size={[3.8, 0.2, 3.8]} material={limestone} cast />
      <Block position={[0, 0.21, 0]} size={[3.9, 0.02, 3.9]} material={bronze} />
      {Array.from({ length: FIGURE_COUNT }, (_, index) => {
        const [x, z] = figureCell(index, 0.36);
        const material = index < lit ? figureOn : figureOff;
        return (
          <group key={index} position={[x, 0.22, z]}>
            <mesh position={[0, 0.17, 0]} material={material}>
              <cylinderGeometry args={[0.06, 0.09, 0.34, 8]} />
            </mesh>
            <mesh position={[0, 0.41, 0]} material={material}>
              <sphereGeometry args={[0.065, 10, 8]} />
            </mesh>
          </group>
        );
      })}
    </group>
  );
}

function SocietyContents() {
  return (
    <>
      {/* Two semicircular sandstone seating tiers behind the exhibits, open toward the entrance. */}
      {[0, 1].map((tier) => (
        <mesh key={tier} position={[0, 0.22 + tier * 0.22, CENTRE[2]]} rotation-x={-Math.PI / 2} material={sandstone}>
          <ringGeometry args={[6.75 + tier * 0.35, 7.1 + tier * 0.35, 48, 1, 0, Math.PI]} />
        </mesh>
      ))}
      {societyExhibits.map((exhibit, index) => {
        const { position, rotation } = zone(index);
        const Piece = PIECES[index];
        return (
          <group key={exhibit.id}>
            <group position={position} rotation-y={rotation}>
              <ExhibitZone id={exhibit.id}>
                <Piece />
              </ExhibitZone>
            </group>
            <Spotlight target={[position[0], 1.4, position[2]]} intensity={30} />
          </group>
        );
      })}
      <ExhibitZone id="society-humanity-100">
        <HumanityIn100Figures />
      </ExhibitZone>
      <Spotlight target={[CENTRE[0], 0.4, CENTRE[2]]} intensity={45} angle={0.6} />
      {/* Bronze inscription panel on the back wall for the gallery's closing reflection. */}
      <group {...wallMount(SIZE, 'back', { along: 0, height: 4.3 })}>
        <Block position={[0, 0, 0.03]} size={[8.2, 0.9, 0.05]} material={bronze} />
        <ReflectionText />
      </group>
    </>
  );
}

const exhibits: RoomExhibit[] = [
  ...societyExhibits.map((exhibit, index): RoomExhibit => {
    const { position } = zone(index);
    return { id: exhibit.id, title: exhibit.title, description: exhibit.summary, look: [position[0], 1.4, position[2]], distance: 3.8 };
  }),
  {
    id: 'society-humanity-100',
    title: 'Humanity in 100 People',
    description: `If the world were 100 people: 100 figures light up for one indicator at a time. ${installationSummary()} Source: World Bank World Development Indicators (ITU, ILO, UNESCO and UN data). ${SOCIETY_REFLECTION}`,
    look: [CENTRE[0], 0.5, CENTRE[2]],
    distance: 3.4,
  },
];

export const societyRoom: RoomDefinition = {
  size: SIZE,
  exhibits,
  Contents: SocietyContents,
};

