/**
 * Text as a `CanvasTexture`, cached by content. Drawn at once with the fallback font and again
 * (under a new cache key) once 'Bricolage Grotesque Variable' is available.
 * `disposeLabelTextures()` frees the whole cache.
 */
import { CanvasTexture, LinearFilter, LinearMipmapLinearFilter, SRGBColorSpace } from 'three';

export const LABEL_FONT = "'Bricolage Grotesque Variable', system-ui, sans-serif";

export interface LabelStyle {
  color?: string;
  weight?: number;
  /** Draw a line through the text (erased exhibits). */
  strike?: boolean;
  /** Pass `useLabelFontReady()` so the texture is redrawn when the font arrives. */
  fontReady?: boolean;
}

export interface LabelTexture {
  texture: CanvasTexture;
  /** width / height of the drawn text. */
  aspect: number;
}

const cache = new Map<string, LabelTexture>();
/** Twice the first version: a 1 m year on a wall panel stays sharp from its stand point. */
const FONT_PX = 192;
const HEIGHT = 256;
const STRIKE = '#e0493a';

export function labelTexture(text: string, style: LabelStyle = {}): LabelTexture {
  const { color = '#ffffff', weight = 700, strike = false, fontReady = false } = style;
  const key = `${text}|${color}|${weight}|${strike}|${fontReady}`;
  const hit = cache.get(key);
  if (hit) return hit;

  const canvas = document.createElement('canvas');
  const font = `${weight} ${FONT_PX}px ${LABEL_FONT}`;
  const probe = canvas.getContext('2d');
  if (probe) probe.font = font;
  const textWidth = probe ? probe.measureText(text).width : text.length * FONT_PX * 0.6;
  canvas.width = Math.min(4096, Math.max(64, Math.ceil(textWidth) + 64));
  canvas.height = HEIGHT;
  const context = canvas.getContext('2d');
  if (context) {
    context.font = font;
    context.textAlign = 'center';
    context.textBaseline = 'middle';
    context.fillStyle = color;
    context.fillText(text, canvas.width / 2, HEIGHT / 2 + 8, canvas.width - 32);
    if (strike) {
      // a heavy red bar, wider than the word: struck out at a glance
      context.fillStyle = STRIKE;
      context.fillRect(0, HEIGHT / 2 - 12, canvas.width, 24);
    }
  }
  const texture = new CanvasTexture(canvas);
  texture.colorSpace = SRGBColorSpace;
  // mipmaps and anisotropy keep distant and floor-flat labels from shimmering
  texture.minFilter = LinearMipmapLinearFilter;
  texture.magFilter = LinearFilter;
  texture.generateMipmaps = true;
  texture.anisotropy = 8;
  const entry = { texture, aspect: canvas.width / HEIGHT };
  cache.set(key, entry);
  return entry;
}

export function disposeLabelTextures(): void {
  cache.forEach((entry) => entry.texture.dispose());
  cache.clear();
}

/* ── font readiness as an external store ── */

let ready = false;
let requested = false;
const listeners = new Set<() => void>();

export function subscribeLabelFont(listener: () => void): () => void {
  listeners.add(listener);
  if (!requested && typeof document !== 'undefined' && 'fonts' in document) {
    requested = true;
    Promise.all([document.fonts.load(`800 ${FONT_PX}px ${LABEL_FONT}`), document.fonts.ready])
      .catch(() => undefined)
      .then(() => {
        ready = true;
        listeners.forEach((notify) => notify());
      });
  }
  return () => {
    listeners.delete(listener);
  };
}

export function labelFontReady(): boolean {
  return ready;
}
