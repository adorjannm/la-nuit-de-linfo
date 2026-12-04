/**
 * Software renderers (SwiftShader, llvmpipe, Windows' WARP under Remote Desktop) draw every
 * pixel on the CPU. They get the lite tier: no shadow maps, no spotlights, no MSAA, low DPR.
 */
const SOFTWARE_RENDERER = /swiftshader|llvmpipe|softpipe|software|basic render|warp/i;

export type SceneQuality = 'full' | 'lite';

export interface WebGLProbe {
  available: boolean;
  quality: SceneQuality;
}

/** Checks for WebGL 2 once, on the client, and picks a rendering tier for the GPU it finds. */
export function probeWebGL(): WebGLProbe {
  if (typeof document === 'undefined') return { available: false, quality: 'lite' };
  try {
    const context = document.createElement('canvas').getContext('webgl2');
    if (!context) return { available: false, quality: 'lite' };
    // Firefox reports a sanitised renderer directly; Chromium masks it unless asked for the debug name.
    let renderer = String(context.getParameter(context.RENDERER) ?? '');
    if (/webkit webgl/i.test(renderer)) {
      const debug = context.getExtension('WEBGL_debug_renderer_info');
      if (debug) renderer = String(context.getParameter(debug.UNMASKED_RENDERER_WEBGL) ?? '');
    }
    context.getExtension('WEBGL_lose_context')?.loseContext();
    return { available: true, quality: SOFTWARE_RENDERER.test(renderer) ? 'lite' : 'full' };
  } catch {
    return { available: false, quality: 'lite' };
  }
}
