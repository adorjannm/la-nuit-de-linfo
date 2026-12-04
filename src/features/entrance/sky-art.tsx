import { memo, useEffect, useMemo } from 'react';
import {
  AdditiveBlending,
  BackSide,
  BufferAttribute,
  BufferGeometry,
  Color,
  DoubleSide,
  MeshBasicMaterial,
  PointsMaterial,
  ShaderMaterial,
  Vector3,
} from 'three';
import { NIGHT, haloMaterial } from './exterior-kit';

/*
 * The night over the museum: a gradient dome with a low cloud bank, stars, a ring of dark
 * hills and a moon. Lightning lights the clouds from within and draws a bolt across the sky.
 */

const SKY_RADIUS = 420;

/** Small deterministic PRNG, so every visit sees the same stars and hills. */
export function seeded(seed: number) {
  let state = seed >>> 0;
  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = state;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** The dome. `flash` (0..1) lights the sky, brightest around `flashDirection`. */
export function skyMaterial() {
  return new ShaderMaterial({
    side: BackSide,
    depthWrite: false,
    fog: false,
    toneMapped: false,
    uniforms: {
      zenith: { value: new Color(NIGHT.zenith) },
      sky: { value: new Color(NIGHT.sky) },
      horizon: { value: new Color(NIGHT.horizon) },
      flashColor: { value: new Color('#8fa9c4') },
      flash: { value: 0 },
      flashDirection: { value: new Vector3(0.3, 0.3, -1).normalize() },
    },
    vertexShader: /* glsl */ `
      varying vec3 vDirection;
      void main() {
        vDirection = normalize(position);
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: /* glsl */ `
      uniform vec3 zenith;
      uniform vec3 sky;
      uniform vec3 horizon;
      uniform vec3 flashColor;
      uniform float flash;
      uniform vec3 flashDirection;
      varying vec3 vDirection;

      float hash(vec2 p) {
        return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453);
      }
      float noise(vec2 p) {
        vec2 i = floor(p);
        vec2 f = fract(p);
        vec2 u = f * f * (3.0 - 2.0 * f);
        return mix(mix(hash(i), hash(i + vec2(1.0, 0.0)), u.x),
                   mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), u.x), u.y);
      }
      float fbm(vec2 p) {
        float total = 0.0;
        float weight = 0.5;
        for (int octave = 0; octave < 5; octave++) {
          total += noise(p) * weight;
          p *= 2.03;
          weight *= 0.5;
        }
        return total;
      }

      void main() {
        vec3 direction = normalize(vDirection);
        float height = max(direction.y, 0.0);
        vec3 colour = mix(horizon, sky, smoothstep(0.0, 0.22, height));
        colour = mix(colour, zenith, smoothstep(0.18, 0.85, height));

        // A low bank of cloud: a silhouette against the horizon glow, lit from inside by lightning.
        float azimuth = atan(direction.x, -direction.z);
        vec2 cloudSpace = vec2(azimuth * 2.6, height * 11.0);
        float cloud = smoothstep(0.48, 0.78, fbm(cloudSpace + vec2(0.0, fbm(cloudSpace * 0.7) * 1.4)));
        cloud *= 1.0 - smoothstep(0.12, 0.42, height);
        cloud *= smoothstep(-0.02, 0.05, direction.y);

        float towards = max(dot(direction, flashDirection), 0.0);
        float glow = flash * (0.12 + 0.88 * pow(towards, 8.0));
        colour = mix(colour, colour * 0.55, cloud);
        colour += flashColor * glow * (0.35 + cloud * 1.6);

        gl_FragColor = vec4(colour, 1.0);
        #include <colorspace_fragment>
      }
    `,
  });
}

function starGeometry() {
  const random = seeded(2046);
  const count = 700;
  const positions = new Float32Array(count * 3);
  for (let star = 0; star < count; star++) {
    // Uniform over the upper dome, thinning towards the hazy horizon.
    const azimuth = random() * Math.PI * 2;
    const height = 0.08 + Math.sqrt(random()) * 0.92;
    const ring = Math.sqrt(1 - height * height);
    positions.set([Math.sin(azimuth) * ring * 380, height * 380, Math.cos(azimuth) * ring * 380], star * 3);
  }
  const geometry = new BufferGeometry();
  geometry.setAttribute('position', new BufferAttribute(positions, 3));
  return geometry;
}

/** A ring of low hills around the plaza, so the horizon is a landscape rather than an edge. */
function hillGeometry() {
  const random = seeded(46);
  const steps = 180;
  const radius = 300;
  const positions = new Float32Array((steps + 1) * 2 * 3);
  const index: number[] = [];
  const peaks = Array.from({ length: 12 }, random);
  for (let step = 0; step <= steps; step++) {
    const turn = step / steps;
    const angle = turn * Math.PI * 2;
    // Rolling ridges from a few smoothed peaks, plus a fine rough edge.
    const ridge = peaks.reduce((sum, peak, k) => sum + Math.sin(angle * (k + 1) + peak * 6.28) * (0.5 / (k + 1)), 0);
    const height = 14 + ridge * 16 + random() * 1.6;
    const x = Math.sin(angle) * radius;
    const z = Math.cos(angle) * radius;
    positions.set([x, -4, z, x, height, z], step * 6);
    if (step < steps) {
      const a = step * 2;
      index.push(a, a + 2, a + 1, a + 1, a + 2, a + 3);
    }
  }
  const geometry = new BufferGeometry();
  geometry.setAttribute('position', new BufferAttribute(positions, 3));
  geometry.setIndex(index);
  return geometry;
}

/**
 * A lightning bolt as a flat ribbon, from the cloud base down toward the hills, with two
 * forks. Rebuilt with a new shape for every strike.
 */
export function boltGeometry(random: () => number) {
  const positions: number[] = [];
  function channel(x: number, y: number, length: number, width: number, depth: number) {
    let px = x;
    let py = y;
    const segments = Math.round(length / 9);
    for (let segment = 0; segment < segments; segment++) {
      const nx = px + (random() - 0.5) * 16;
      const ny = py - length / segments * (0.7 + random() * 0.6);
      const dx = nx - px;
      const dy = ny - py;
      const norm = Math.hypot(dx, dy) || 1;
      const ox = (-dy / norm) * width * 0.5;
      const oy = (dx / norm) * width * 0.5;
      positions.push(px - ox, py - oy, 0, px + ox, py + oy, 0, nx + ox, ny + oy, 0);
      positions.push(px - ox, py - oy, 0, nx + ox, ny + oy, 0, nx - ox, ny - oy, 0);
      if (depth > 0 && random() < 0.16) channel(nx, ny, length * 0.35, width * 0.55, depth - 1);
      px = nx;
      py = ny;
      width *= 0.93;
    }
  }
  channel(0, 0, 150, 3.2, 2);
  const geometry = new BufferGeometry();
  geometry.setAttribute('position', new BufferAttribute(new Float32Array(positions), 3));
  return geometry;
}

export function boltMaterial() {
  return new MeshBasicMaterial({
    color: new Color(NIGHT.bolt),
    blending: AdditiveBlending,
    transparent: true,
    depthWrite: false,
    toneMapped: false,
    fog: false,
    side: DoubleSide,
  });
}

export const SkyArt = memo(function SkyArt({ sky }: { sky: ShaderMaterial }) {
  const parts = useMemo(() => ({
    stars: starGeometry(),
    starMaterial: new PointsMaterial({
      color: '#dfe7ee',
      size: 1.6,
      sizeAttenuation: false,
      transparent: true,
      opacity: 0.75,
      fog: false,
      depthWrite: false,
    }),
    hills: hillGeometry(),
    hillMaterial: new MeshBasicMaterial({ color: '#070d0b', fog: false }),
    moon: new MeshBasicMaterial({ color: new Color('#e6eef0'), toneMapped: false, fog: false }),
    moonHalo: haloMaterial(NIGHT.moon, 0.45),
  }), []);
  useEffect(() => () => {
    parts.stars.dispose();
    parts.starMaterial.dispose();
    parts.hills.dispose();
    parts.hillMaterial.dispose();
    parts.moon.dispose();
    parts.moonHalo.dispose();
  }, [parts]);
  parts.moonHalo.fog = false;

  return (
    <group>
      <mesh material={sky} renderOrder={-2}>
        <sphereGeometry args={[SKY_RADIUS, 48, 24]} />
      </mesh>
      <points geometry={parts.stars} material={parts.starMaterial} renderOrder={-1} />
      <mesh geometry={parts.hills} material={parts.hillMaterial} />
      {/* The moon, high on the left, behind the cypresses. */}
      <group position={[-150, 165, -300]}>
        <mesh material={parts.moon}>
          <circleGeometry args={[6, 32]} />
        </mesh>
        <mesh material={parts.moonHalo} position={[0, 0, -1]}>
          <planeGeometry args={[90, 90]} />
        </mesh>
      </group>
    </group>
  );
});
