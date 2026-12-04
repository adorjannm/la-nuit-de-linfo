/** AURA's mute switch: silences every automatic message. Remembered in localStorage. */
export const AURA_MUTE_KEY = 'museum2046:aura:muted';

const listeners = new Set<() => void>();
let muted: boolean | undefined;

function read(): boolean {
  try {
    return window.localStorage.getItem(AURA_MUTE_KEY) === '1';
  } catch {
    return false;
  }
}

export function getMuted(): boolean {
  if (muted === undefined) muted = read();
  return muted;
}

export function getServerMuted(): boolean {
  return false;
}

export function setMuted(value: boolean): void {
  muted = value;
  try {
    window.localStorage.setItem(AURA_MUTE_KEY, value ? '1' : '0');
  } catch {
    // Private mode: the switch holds for this visit only.
  }
  for (const listener of listeners) listener();
}

export function subscribeToMuted(listener: () => void): () => void {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}
