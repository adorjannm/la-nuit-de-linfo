# Composing a room

Each room in the walkthrough is an empty canvas, and each has its own file: `planet.tsx`, `society.tsx`, `health.tsx`, `technology.tsx`, `culture.tsx` and `exploration.tsx`. Open one at `/rooms/<id>/` (for example `http://localhost:3000/rooms/planet/` with `npm run dev`). Its shell is built to whatever size you set: floor, walls, ceiling, lights and two doorways. Everything else is yours.

The room's name, wall colour and place in the chain are set in `chain.ts`.

## Room space

Distances are in metres. The origin is the centre of the floor.

- **x** runs from the left wall (`-width / 2`) to the right wall (`+width / 2`).
- **y** goes up from the floor (`0`) to the ceiling (`height`).
- **z** runs from the back wall (`-depth / 2`) to the front wall (`+depth / 2`). Visitors enter at the front, facing the back wall.

## The room file

```tsx
import { useRef } from 'react';
import type { Mesh } from 'three';
import { Exhibit, Plinth, Spotlight, standard, useRoomFrame, wallMount } from '../kit';
import type { RoomDefinition } from './types';

const SIZE = { width: 18, depth: 20, height: 7 };
const ocean = standard('#2f6fa3', 0.45);

function PlanetContents() {
  const earth = useRef<Mesh>(null);
  // Animation: runs every frame, stops for visitors who prefer reduced motion.
  useRoomFrame((_, delta) => {
    if (earth.current) earth.current.rotation.y += delta * 0.2;
  });
  const mural = wallMount(SIZE, 'left', { along: 2, height: 2.2 });

  return (
    <>
      {/* A huge Earth floating in the middle: click it to walk over and read about it. */}
      <Exhibit id="earth">
        <mesh ref={earth} position={[0, 3.2, -2]} material={ocean} castShadow>
          <sphereGeometry args={[2.6, 64, 32]} />
        </mesh>
      </Exhibit>
      <Spotlight target={[0, 3.2, -2]} />

      {/* Something flat on the left wall, facing into the room. */}
      <Exhibit id="mural" position={mural.position} rotation={mural.rotation}>
        <mesh position={[0, 0, 0.03]}>
          <boxGeometry args={[4, 2.4, 0.06]} />
          <meshStandardMaterial color="#c48b5c" />
        </mesh>
      </Exhibit>

      {/* Decoration needs no wrapper: anything, anywhere. */}
      <Plinth position={[5, 0, 4]} />
    </>
  );
}

export const planetRoom: RoomDefinition = {
  size: SIZE,
  // Optional. By default the next room's doorway is on the right wall, the previous room's on the left.
  doors: { next: { wall: 'back', offset: 5 } },
  exhibits: [
    // distance: how far from `look` the visitor stands. Raise it for big pieces.
    { id: 'earth', title: 'Earth', description: 'What the globe shows, in a sentence or two.', look: [0, 3.2, -2], distance: 5 },
    { id: 'mural', title: 'Mural', description: 'What the mural shows.', look: [-9, 2.2, 2] },
  ],
  Contents: PlanetContents,
};
```

### `size`

Width, depth and height. Keep the size at least 6 × 6 × 3.2 m.

### `doors`

Each of the two doorways, `previous` and `next`, takes a `wall` (`'left' | 'right' | 'back' | 'front'`) and an `offset` along that wall. On the side walls the offset runs along z (negative toward the back). On the back and front walls it runs along x (negative toward the left wall). Doorways are kept clear of the corners.

### `exhibits`

Exhibits are optional. Each one has text (`title`, `description`) and a `look` point. Wrapping objects in `<Exhibit id="…">` makes them clickable: the visitor walks to the exhibit's viewing point and its text appears. Every exhibit is also listed as a "Walk to …" button, which works with a keyboard, a screen reader or no WebGL at all. A description is the only way some visitors meet your piece, so write it as a real text alternative. Set `stand: [x, z]` to choose exactly where visitors stand.

### `Contents`

`Contents` is any React Three Fiber JSX. If it throws, the room still renders and stays walkable.

## The kit (`../kit`)

| Export | What it does |
|---|---|
| `Exhibit` | Makes its children clickable, walking to the exhibit with the same id. Takes group props (`position`, `rotation`, `scale`). |
| `wallMount(size, wall, { along, height, inset })` | Returns `{ position, rotation }` that hang something on a wall with its local +z facing into the room. |
| `Plinth` | A travertine plinth (`position`, `rotation`, `size`); put objects on top at `y = size[1]` (0.95 by default). |
| `Spotlight` | A ceiling spotlight aimed at `target`. Skipped on slow devices. `shadows` costs a shadow map, so use it sparingly. |
| `ContactShadow` | A soft dark patch on the floor under an object. |
| `useRoomFrame(callback, { shadows })` | Per-frame animation. The room otherwise draws frames only on demand. Pass `shadows: true` if a moving object casts a shadow. |
| `useRoom()` | The room's `size`, `quality` (`'full'` or `'lite'` on software renderers), `reducedMotion` and shared `surfaces` (floor, wall, stone, plinth, brass materials). |
| `Block`, `finishes`, `standard`, `glow` | Boxes with metre-scaled textures, shared materials, and material helpers. |

## Rules of the house

- **Assets:** use only openly licensed assets that you have downloaded into `public/`, and record each one in the asset registry (`ASSET_CREDITS.md`). Do not hotlink files or use AI-generated production images.
- **Fiction:** label simulated data and 2046 scenarios as fictional in their descriptions.
- **Walking:** visitors walk in straight lines and pass through objects. Leave clear floor around the doorways and the entrance (the front quarter of the room).
- **Clicks:** a floor click behind one of your objects is ignored, so solid pieces do not get walked through by accident.
- **Lights:** walking through a doorway draws the next room next to the current one, lights included. Every change in the number of lights makes three.js recompile its shaders, which shows as a pause while the next room comes into view. The shell's own lights are fixed for that reason. Prefer glowing materials (`glow`) to extra lights, and use at most one or two `Spotlight`s per room.
