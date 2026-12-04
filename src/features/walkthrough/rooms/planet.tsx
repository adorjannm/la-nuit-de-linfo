import { useMemo, type ComponentType, type ReactNode } from 'react';
import { Color } from 'three';
import { planetExhibits, type ExhibitId } from '@/content/exhibits/planet';
import { ContactShadow, Exhibit as KitExhibit, Plinth, Spotlight, standard } from '../kit';
import { Earth } from './planet-art/earth';
import { GaiaLab } from './planet-art/gaia-console';
import { labelTexture } from './planet-art/labels';
import { DOOR_OFFSET, PLANET_SIZE, STATION_TOP, STATIONS, type StationId } from './planet-art/layout';
import { CoalPlant, ElectricMobility, FastFashion, Renewables } from './planet-art/models';
import { Rotunda } from './planet-art/rotunda';
import type { RoomDefinition, RoomExhibit, Vec3 } from './types';

/*
 * Gallery 01, Planet: "The Earth Observatory" (D5). A monumental circular planetarium in
 * graphite and stone, lit emerald and atmospheric blue, with brushed bronze details. A turning
 * Earth fills the centre and reacts to the station the visitor attends. Four stations stand on
 * a ring around it, P1–P4, each a model on a plinth; GAIA-46's air lab (fictional, simulated)
 * sits against the back wall. The texts are the gallery's content (src/content/exhibits/planet.ts);
 * the HUD lists every station as a "Walk to" button, so the room works with a keyboard, a screen
 * reader and without WebGL. Everything in the room is original code: no image or model files.
 */

/* The kit types `<Exhibit>` with the group's props, whose `id` is three's numeric Object3D id, so
 * `<Exhibit id="P1">` does not typecheck. TODO(integration): drop this adapter once the kit omits
 * the group's `id` (reported to D1); the runtime component is unchanged. */
const Exhibit = KitExhibit as (props: { id: ExhibitId; children: ReactNode; position?: Vec3; rotation?: Vec3 }) => ReactNode;

const MODELS: Record<StationId, ComponentType> = {
  P1: CoalPlant,
  P2: FastFashion,
  P3: Renewables,
  P4: ElectricMobility,
};

const PLINTH: Vec3 = [2.4, STATION_TOP, 1.8];

/** The bronze title plate on the front of a station's plinth. */
function TitlePlate({ id, title, period }: { id: string; title: string; period: string }) {
  const material = useMemo(() => {
    const map = labelTexture(
      [
        { text: `${id} · ${period}`, size: 0.17, face: 'sans', weight: 650, tracking: 0.14, colour: '#2a1e0e' },
        { text: title, size: 0.4, colour: '#1d1408', weight: 600 },
      ],
      { aspect: 4, background: '#b38a4e' },
    );
    return standard('#ffffff', 0.35, 0.6, { map, emissiveMap: map, emissive: new Color('#ffffff'), emissiveIntensity: 0.12 });
  }, [id, title, period]);
  return (
    <mesh position={[0, STATION_TOP * 0.55, PLINTH[2] / 2 + 0.012]} material={material}>
      <planeGeometry args={[1.2, 0.3]} />
    </mesh>
  );
}

function PlanetContents() {
  return (
    <>
      <Rotunda />
      <Earth />
      {STATIONS.map((station) => {
        const exhibit = planetExhibits.find((entry) => entry.id === station.id);
        const Model = MODELS[station.id];
        return (
          <group key={station.id}>
            <Exhibit id={station.id} position={[station.x, 0, station.z]} rotation={[0, station.yaw, 0]}>
              <Plinth size={PLINTH} />
              <group position={[0, STATION_TOP, 0]}>
                <Model />
              </group>
              {exhibit && <TitlePlate id={station.id} title={exhibit.title} period={exhibit.period} />}
            </Exhibit>
            <Spotlight target={[station.x, STATION_TOP + 0.5, station.z]} intensity={34} angle={0.42} />
          </group>
        );
      })}
      <GaiaLab />
      <ContactShadow position={[0, 0, -1]} size={[4.6, 4.6]} />
    </>
  );
}

/** The four stations, in order, with the content's summary as each one's text alternative. */
export const PLANET_ROOM_EXHIBITS: RoomExhibit[] = STATIONS.map((station) => {
  const exhibit = planetExhibits.find((entry) => entry.id === station.id);
  if (!exhibit) throw new Error(`Planet exhibit ${station.id} is missing from the content.`);
  return {
    id: exhibit.id,
    title: exhibit.title,
    description: exhibit.summary,
    look: station.look,
    stand: station.stand,
  };
});

export const planetRoom: RoomDefinition = {
  size: PLANET_SIZE,
  doors: {
    next: { wall: 'left', offset: DOOR_OFFSET },
    previous: { wall: 'right', offset: DOOR_OFFSET },
  },
  exhibits: PLANET_ROOM_EXHIBITS,
  Contents: PlanetContents,
};
