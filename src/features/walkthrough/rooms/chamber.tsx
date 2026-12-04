import { useEffect, useMemo, useRef, type ReactNode } from 'react';
import { Color, type Group } from 'three';
import { GALLERY_IDS } from '@/domain/constants';
import { DecisionChamber } from '@/features/decision/decision-chamber';
import { Block, ContactShadow, Exhibit as KitExhibit, Spotlight, glow, standard, useRoomFrame } from '../kit';
import { ROOM_INFO } from './chain';
import type { RoomDefinition, Vec3 } from './types';

/*
 * The Decision Chamber (D7, docs/decision-chamber.md): the room after the six galleries. A dark
 * round hall; six pillars, one per gallery in its accent colour, stand in a ring around a low
 * dais. On the dais a lectern holds the Book of Time, open and softly lit. On entering, the
 * visitor walks to the book by themselves (`autoVisit`), and arriving opens the Decision Chamber
 * form in a dialog (the exhibit's `dialog`), so the decision is made on the book itself. Without
 * WebGL the visitor arrives at once; the HUD's "Walk to" button and "Open the book" bring the
 * form back after it is closed. Original geometry only: no image or model files.
 */

/** The kit types `<Exhibit>` with the group's numeric `id`; same adapter as the gallery rooms. */
const Exhibit = KitExhibit as (props: { id: 'book'; children: ReactNode; position?: Vec3 }) => ReactNode;

const SIZE = { width: 14, depth: 14, height: 7 };
/** Centre of the dais and the book, a little behind the middle of the room. */
const CENTRE: Vec3 = [0, 0, -0.6];
const DAIS_HEIGHT = 0.18;
const LECTERN_TOP = 1.08;
const PILLAR_RING = 5.1;
/** Pillars stand on the back arc (about 150 degrees), clear of the doorways and the walk to the Hall. */
const PILLAR_STEP = Math.PI / 6.4;

const stone = standard('#1d2320', 0.85);
const daisStone = standard('#2a302c', 0.7);
const bronze = standard('#8a6a3a', 0.38, 0.75);
const leather = standard('#4a2418', 0.62);
const paper = standard('#f3e6c8', 0.9, 0, { emissive: new Color('#ffdca0'), emissiveIntensity: 0.35 });
const ink = standard('#2b2116', 0.9);
const halo = glow('#9fe8cf');

/** One gallery's pillar: a dark shaft with a glowing band in the gallery's accent. */
function Pillar({ angle, accent }: { angle: number; accent: string }) {
  const x = CENTRE[0] + Math.sin(angle) * PILLAR_RING;
  const z = CENTRE[2] + Math.cos(angle) * PILLAR_RING;
  const band = useMemo(() => glow(accent), [accent]);
  useEffect(() => () => band.dispose(), [band]);
  return (
    <group position={[x, 0, z]} rotation-y={angle}>
      <ContactShadow size={[1.1, 1.1]} />
      <Block position={[0, 0.1, 0]} size={[0.8, 0.2, 0.8]} material={daisStone} />
      <Block position={[0, 2.2, 0]} size={[0.42, 4, 0.42]} material={stone} cast />
      <Block position={[0, 1.4, 0]} size={[0.46, 0.08, 0.46]} material={band} shadows={false} />
      <Block position={[0, 3.6, 0]} size={[0.46, 0.08, 0.46]} material={band} shadows={false} />
      <Block position={[0, 4.25, 0]} size={[0.6, 0.1, 0.6]} material={bronze} />
    </group>
  );
}

/** The open book: two page blocks tilted towards the reader, inside a leather cover. */
function Book() {
  return (
    <group position={[0, LECTERN_TOP + 0.04, 0.05]} rotation-x={-0.32}>
      <Block position={[0, -0.02, 0]} size={[0.92, 0.03, 0.62]} material={leather} cast />
      <group position={[-0.225, 0.03, 0]} rotation-z={0.09}>
        <Block position={[0, 0, 0]} size={[0.43, 0.05, 0.58]} material={paper} />
        {[-0.16, -0.08, 0, 0.08, 0.16].map((z) => (
          <Block key={z} position={[0, 0.027, z]} size={[0.3, 0.004, 0.012]} material={ink} shadows={false} />
        ))}
      </group>
      <group position={[0.225, 0.03, 0]} rotation-z={-0.09}>
        <Block position={[0, 0, 0]} size={[0.43, 0.05, 0.58]} material={paper} />
        {[-0.16, -0.08, 0, 0.08].map((z) => (
          <Block key={z} position={[0, 0.027, z]} size={[0.3, 0.004, 0.012]} material={ink} shadows={false} />
        ))}
      </group>
    </group>
  );
}

/** A thin ring of light turning slowly above the book (still under reduced motion). */
function Halo() {
  const ring = useRef<Group>(null);
  useRoomFrame((_, delta) => {
    if (ring.current) ring.current.rotation.y += delta * 0.25;
  });
  return (
    <group ref={ring} position={[0, 2.35, 0]}>
      <mesh rotation-x={Math.PI / 2} material={halo}>
        <torusGeometry args={[0.7, 0.012, 8, 96]} />
      </mesh>
      <mesh rotation-x={Math.PI / 2 + 0.35} material={halo}>
        <torusGeometry args={[0.52, 0.008, 8, 96]} />
      </mesh>
    </group>
  );
}

function ChamberContents() {
  return (
    <>
      {GALLERY_IDS.map((id, index) => (
        <Pillar key={id} angle={Math.PI + (index - 2.5) * PILLAR_STEP} accent={ROOM_INFO[id].accent} />
      ))}

      <group position={CENTRE}>
        <ContactShadow size={[5.4, 5.4]} />
        <mesh position={[0, DAIS_HEIGHT / 2, 0]} material={daisStone} receiveShadow>
          <cylinderGeometry args={[2.3, 2.4, DAIS_HEIGHT, 64]} />
        </mesh>
        <mesh position={[0, DAIS_HEIGHT + 0.004, 0]} rotation-x={-Math.PI / 2} material={halo}>
          <ringGeometry args={[1.9, 1.94, 96]} />
        </mesh>

        <Exhibit id="book">
          {/* Lectern: a bronze-capped stone stem with a slanted reading top. */}
          <Block position={[0, DAIS_HEIGHT + 0.45, 0]} size={[0.36, 0.9, 0.3]} material={stone} cast />
          <Block position={[0, DAIS_HEIGHT + 0.03, 0]} size={[0.7, 0.06, 0.55]} material={bronze} />
          <group position={[0, 0, 0]}>
            <Block position={[0, LECTERN_TOP - 0.05, 0.05]} size={[1.02, 0.06, 0.7]} rotation={[-0.32, 0, 0]} material={bronze} cast />
            <Book />
          </group>
        </Exhibit>

        <Halo />
      </group>

      <Spotlight target={[CENTRE[0], LECTERN_TOP, CENTRE[2]]} position={[0, SIZE.height - 0.2, CENTRE[2] + 1.2]} intensity={46} angle={0.32} />
    </>
  );
}

/** The chamber form, opened from the book. */
function ChamberDialog() {
  return <DecisionChamber variant="dialog" />;
}

export const chamberRoom: RoomDefinition = {
  size: SIZE,
  // In through the front wall from Exploration, facing the book; out to the Hall on the right.
  doors: {
    previous: { wall: 'front', offset: 0 },
    next: { wall: 'right', offset: 2.4 },
  },
  // The visitor walks straight to the book on entering; arriving opens the form.
  autoVisit: 'book',
  exhibits: [
    {
      id: 'book',
      title: 'The Book of Time',
      description:
        'The timeline of the six galleries lies open here. Erase one moment from each gallery: its benefits and its costs both disappear from your 2046.',
      look: [CENTRE[0], LECTERN_TOP, CENTRE[2]],
      stand: [CENTRE[0], CENTRE[2] + 1.7],
      dialog: { title: 'The Book of Time', openLabel: 'Open the book', Content: ChamberDialog },
    },
  ],
  Contents: ChamberContents,
};
