import { CanvasTexture, SRGBColorSpace, type Texture } from 'three';

/*
 * Lettering for the observatory: plaques, the chart caption, the inscription and the GAIA-46
 * screen are canvas textures drawn by code. All of it is decorative; the same words reach
 * every visitor as text through the room's HUD and exhibit list.
 */

export interface LabelLine {
  text: string;
  /** Font size as a share of the canvas height. */
  size: number;
  colour?: string;
  /** 'serif' for titles, 'sans' for captions. */
  face?: 'serif' | 'sans';
  weight?: number;
  /** Letter spacing in em, for small capitals. */
  tracking?: number;
}

const FACES = {
  serif: '"Cormorant Garamond", Georgia, "Times New Roman", serif',
  sans: 'system-ui, "Segoe UI", Roboto, Arial, sans-serif',
};

const cache = new Map<string, Texture>();

/**
 * A plaque: lines of lettering, centred, on a transparent or tinted ground.
 * `aspect` is width / height of the surface it will cover.
 */
export function labelTexture(
  lines: readonly LabelLine[],
  { aspect, background = null, align = 'center' }: { aspect: number; background?: string | null; align?: 'center' | 'left' },
): Texture {
  const key = JSON.stringify([lines, aspect, background, align]);
  const cached = cache.get(key);
  if (cached) return cached;
  const height = 256;
  const width = Math.round(height * aspect);
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Canvas 2D is unavailable.');
  if (background) {
    ctx.fillStyle = background;
    ctx.fillRect(0, 0, width, height);
  }
  const total = lines.reduce((sum, line) => sum + line.size * 1.25, 0) * height;
  let y = (height - total) / 2;
  ctx.textBaseline = 'top';
  ctx.textAlign = align;
  const x = align === 'center' ? width / 2 : height * 0.12;
  for (const line of lines) {
    const px = line.size * height;
    ctx.font = `${line.weight ?? 500} ${px}px ${FACES[line.face ?? 'serif']}`;
    ctx.fillStyle = line.colour ?? '#e9d9b6';
    if ('letterSpacing' in ctx) (ctx as CanvasRenderingContext2D & { letterSpacing: string }).letterSpacing = `${(line.tracking ?? 0) * px}px`;
    ctx.fillText(line.text, x, y + px * 0.12, width * 0.94);
    y += px * 1.25;
  }
  const texture = new CanvasTexture(canvas);
  texture.colorSpace = SRGBColorSpace;
  texture.anisotropy = 4;
  cache.set(key, texture);
  return texture;
}
