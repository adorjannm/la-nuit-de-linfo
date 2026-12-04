import type { RoomId } from './contracts';

/**
 * Art direction per room. One architecture, ten atmospheres: dark polished galleries lit by warm
 * spots, each room owning one accent colour that tints its light strips, holograms and HUD.
 * The Hall of Tomorrow is the only bright room: the visit walks from night into daylight.
 */
export interface RoomTheme {
  /** Signature colour: light strips, holograms, HUD accent. Bright enough for text on `wall`. */
  accent: string;
  /** Deep tint of the accent for large surfaces and fog. */
  wall: string;
  floor: string;
  /** Metal trims, door frames, plinth edges. */
  trim: string;
  /** Scene fog and clear colour. */
  fog: string;
  /** One line of direction for whoever dresses the room. */
  mood: string;
}

export const ROOM_THEMES: Record<RoomId, RoomTheme> = {
  entrance: {
    accent: '#8fdcff',
    wall: '#14171d',
    floor: '#0c0e12',
    trim: '#cdb083',
    fog: '#0a0c10',
    mood: 'Night lobby: black stone, brass lines, one tall cyan hologram as the only bright thing.',
  },
  planet: {
    accent: '#5fdc94',
    wall: '#10211a',
    floor: '#0a1410',
    trim: '#b7c9a8',
    fog: '#08120d',
    mood: 'Greenhouse at dusk: moss green light, living textures, daylight leaking from above.',
  },
  society: {
    accent: '#ff9d5c',
    wall: '#241712',
    floor: '#150e0b',
    trim: '#e0b48a',
    fog: '#120b08',
    mood: 'Warm civic square: terracotta glow, human-scale shapes, many small lights like windows.',
  },
  health: {
    accent: '#46e5d2',
    wall: '#0e2325',
    floor: '#081415',
    trim: '#cfe9e4',
    fog: '#06100f',
    mood: 'Clean lab at night: turquoise, frosted glass, slow pulse like a heartbeat.',
  },
  technology: {
    accent: '#7f97ff',
    wall: '#11152c',
    floor: '#090b18',
    trim: '#aab4d8',
    fog: '#070914',
    mood: 'Server-hall cobalt: precise grids, thin light lines, quiet machine rhythm.',
  },
  culture: {
    accent: '#f078c8',
    wall: '#241221',
    floor: '#140a13',
    trim: '#e2b9d6',
    fog: '#110810',
    mood: 'Theatre backstage: magenta wash, velvet darkness, stage spots and screens.',
  },
  exploration: {
    accent: '#ab93ff',
    wall: '#0d0f1d',
    floor: '#06070f',
    trim: '#c9c6e6',
    fog: '#04050b',
    mood: 'Observatory: near-black, starfield ceiling, violet instruments, sense of depth.',
  },
  sports: {
    accent: '#ffd447',
    wall: '#201b0e',
    floor: '#121008',
    trim: '#f0dfa0',
    fog: '#0f0c06',
    mood: 'Stadium tunnel before kick-off: floodlight yellow, track lines on the floor, energy.',
  },
  hall: {
    accent: '#c79a2e',
    wall: '#e8e1cf',
    floor: '#d9d1bd',
    trim: '#b8963f',
    fog: '#efe9da',
    mood: 'The bright room: ivory stone and gold, daylight from an oculus, two timelines in light.',
  },
  shop: {
    accent: '#ff8364',
    wall: '#2a1f18',
    floor: '#1a130e',
    trim: '#d9a36a',
    fog: '#150f0b',
    mood: 'Cosy museum shop: warm wood, coral neon sign, shelves of small glowing souvenirs.',
  },
};

/** The two timelines always use the same pair of colours, in 3D and in the HUD. */
export const TIMELINE_COLORS = {
  /** The 2046 the traveller saw. Fixed. */
  witnessed: '#6fd6ff',
  /** The 2046 the visitor's erasures produce. */
  yours: '#ffb14a',
} as const;
