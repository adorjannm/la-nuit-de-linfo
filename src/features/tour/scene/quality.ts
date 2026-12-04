import type { SceneQuality } from '../contracts';

export interface WebglProbe {
  /** A WebGL context can be created at all. */
  webgl: boolean;
  /** What the hardware suggests: software renderers are 'lite'. */
  tier: SceneQuality;
  /** `?q=high|low` in the address bar. */
  override: SceneQuality | null;
}

const SOFTWARE = /swiftshader|llvmpipe|software|basic render|softpipe/i;
let cached: WebglProbe | null = null;

function probe(): WebglProbe {
  let override: SceneQuality | null = null;
  try {
    const q = new URLSearchParams(window.location.search).get('q');
    override = q === 'high' ? 'full' : q === 'low' ? 'lite' : null;
  } catch {
    override = null;
  }
  try {
    const canvas = document.createElement('canvas');
    const gl = canvas.getContext('webgl2') ?? canvas.getContext('webgl');
    if (!gl) return { webgl: false, tier: 'lite', override };
    const info = gl.getExtension('WEBGL_debug_renderer_info');
    const renderer = String(gl.getParameter(info ? info.UNMASKED_RENDERER_WEBGL : gl.RENDERER) ?? '');
    const weak = SOFTWARE.test(renderer) || (navigator.hardwareConcurrency ?? 8) <= 2;
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    return { webgl: true, tier: weak ? 'lite' : 'full', override };
  } catch {
    return { webgl: false, tier: 'lite', override };
  }
}

/** Client only. Probed once per page load; the result is a stable reference. */
export function getWebglProbe(): WebglProbe {
  cached ??= probe();
  return cached;
}

export function getServerProbe(): WebglProbe | null {
  return null;
}

export function subscribeNever(): () => void {
  return () => {};
}

export function resolveQuality(probed: WebglProbe, setting: 'auto' | 'high' | 'low'): SceneQuality {
  if (probed.override) return probed.override;
  if (setting === 'high') return 'full';
  if (setting === 'low') return 'lite';
  return probed.tier;
}
