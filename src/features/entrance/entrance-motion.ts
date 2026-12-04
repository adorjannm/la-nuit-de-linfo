/*
 * Timing for the entrance's only orchestrated motion, kept pure so it can be tested: the
 * floodlights come up once, then the doorway, then lightning flickers now and then.
 */

/** Smooth 0..1 ramp between two times, eased at both ends. */
function ramp(elapsed: number, start: number, duration: number) {
  const t = Math.min(1, Math.max(0, (elapsed - start) / duration));
  return t * t * (3 - 2 * t);
}

/** The floodlights' timing matches the old CSS facade: 0.15 s delay, 1.8 s rise. */
export const FLOOD_START_MS = 150;
export const FLOOD_MS = 1800;
/** The doorway lights after the facade: 1.1 s delay, 1.6 s rise. */
export const DOOR_START_MS = 1100;
export const DOOR_MS = 1600;
export const INTRO_MS = Math.max(FLOOD_START_MS + FLOOD_MS, DOOR_START_MS + DOOR_MS);

export interface IntroLevels {
  /** Floodlights on the facade and the colossus, 0..1. */
  flood: number;
  /** The open doorway, 0..1. */
  door: number;
}

/** Light levels `elapsed` milliseconds after the scene first draws. */
export function introLevels(elapsed: number): IntroLevels {
  return {
    flood: ramp(elapsed, FLOOD_START_MS, FLOOD_MS),
    door: ramp(elapsed, DOOR_START_MS, DOOR_MS),
  };
}

/** One lightning strike lasts this long: a bright stroke, a flicker, a fading return stroke. */
export const LIGHTNING_MS = 900;

const STROKES = [
  { at: 0, peak: 1, decay: 70 },
  { at: 170, peak: 0.55, decay: 50 },
  { at: 330, peak: 0.85, decay: 160 },
] as const;

/** Brightness of a strike `elapsed` milliseconds after it began, 0..1. Zero outside the strike. */
export function lightningEnvelope(elapsed: number): number {
  if (elapsed < 0 || elapsed >= LIGHTNING_MS) return 0;
  let level = 0;
  for (const stroke of STROKES) {
    const since = elapsed - stroke.at;
    if (since < 0) continue;
    // A sharp 25 ms attack, then an exponential fall.
    const attack = Math.min(1, since / 25);
    level = Math.max(level, stroke.peak * attack * Math.exp(-Math.max(0, since - 25) / stroke.decay));
  }
  // Fade the tail out so the strike ends exactly at zero.
  const tail = Math.min(1, (LIGHTNING_MS - elapsed) / 200);
  return Math.min(1, level * tail);
}

/** The first strike waits for the intro to finish; later ones come every 7 to 15 seconds. */
export const FIRST_LIGHTNING_MS = INTRO_MS + 2600;
export const LIGHTNING_GAP_MS = { min: 7000, max: 15000 } as const;

/** Delay before the next strike, given a random number in 0..1. */
export function nextLightningDelay(random: number): number {
  const clamped = Math.min(1, Math.max(0, random));
  return Math.round(LIGHTNING_GAP_MS.min + clamped * (LIGHTNING_GAP_MS.max - LIGHTNING_GAP_MS.min));
}

/*
 * Entering the museum: the visitor walks the paved axis, climbs the stair and steps through the
 * doorway into the light, with the camera following; then the first room opens.
 */

/** How long the walk from the plaza into the doorway takes. */
export const ENTER_MS = 6000;

/** Height of the ground on the axis at `z`: the plaza, then the stair, then the podium. */
export function groundAt(z: number, stairFoot: number, podium: number): number {
  if (z >= stairFoot) return 0;
  if (z <= 0) return podium;
  return ((stairFoot - z) / stairFoot) * podium;
}

const SET_OFF = 0.12;

/**
 * How far along the walk the visitor is, 0..1, `elapsed` milliseconds after setting off: a short
 * acceleration, then a steady pace with no slowing at the end, since the door opens onto the
 * first room.
 */
export function enterProgress(elapsed: number): number {
  const t = Math.min(1, Math.max(0, elapsed / ENTER_MS));
  // A quadratic start that hands over to the linear pace with matching position and speed.
  if (t < SET_OFF) return (t * t) / (2 * SET_OFF * (1 - SET_OFF / 2));
  return (t - SET_OFF / 2) / (1 - SET_OFF / 2);
}
