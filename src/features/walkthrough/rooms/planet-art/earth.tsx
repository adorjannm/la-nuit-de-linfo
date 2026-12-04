import { useFrame } from '@react-three/fiber';
import { useMemo, useRef } from 'react';
import {
  AdditiveBlending,
  BackSide,
  Color,
  ShaderMaterial,
  Vector4,
  type Mesh,
  type PointLight,
} from 'three';
import { standard, useRoom, useRoomFrame } from '../../kit';
import { earthTexture } from './earth-texture';
import { EARTH_POSITION, EARTH_RADIUS, FOCUS_COLOURS, FOCUS_ORDER, focusAt, type FocusId } from './layout';

/*
 * The observatory's centrepiece: a slowly turning Earth in a bronze armillary, on a graphite
 * pedestal. It reacts to the station the visitor attends. The Earth reads the camera position
 * on rendered frames (the room context exposes no selection), so arriving at a station, or
 * at the GAIA-46 lab, fades in that station's overlay and tints the atmosphere and its light.
 * Overlays are illustrative patterns, not data: haze for coal, woven threads for fashion, a
 * sunlit belt for solar and wind, a network of routes for electric mobility, a scan for GAIA-46.
 */

const AXIAL_TILT = (23.44 * Math.PI) / 180;
const SPIN = 0.06;
const FADE_PER_SECOND = 2.4;

const graphite = standard('#1d2321', 0.55, 0.2);
const bronze = standard('#a4783f', 0.32, 0.85);
const bronzeDark = standard('#6d5230', 0.45, 0.8);
/** Scratch colour for the focus target, reused every frame. */
const TARGET = new Color();

const OVERLAY_VERTEX = /* glsl */ `
  varying vec2 vUv;
  varying vec3 vNormal;
  void main() {
    vUv = uv;
    vNormal = normalize(normalMatrix * normal);
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

const OVERLAY_FRAGMENT = /* glsl */ `
  uniform float uTime;
  uniform vec4 uStations;
  uniform float uGaia;
  varying vec2 vUv;
  varying vec3 vNormal;
  const float PI = 3.14159265;

  float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
  float noise(vec2 p) {
    vec2 i = floor(p);
    vec2 f = fract(p);
    vec2 u = f * f * (3.0 - 2.0 * f);
    return mix(mix(hash(i), hash(i + vec2(1.0, 0.0)), u.x), mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), u.x), u.y);
  }
  float fbm(vec2 p) {
    float v = 0.0;
    float a = 0.5;
    for (int i = 0; i < 4; i++) { v += a * noise(p); p *= 2.03; a *= 0.5; }
    return v;
  }
  float line(float x, float width) {
    float d = abs(fract(x) - 0.5);
    return smoothstep(width, 0.0, d);
  }

  void main() {
    float lon = vUv.x * 2.0 * PI;
    float lat = (vUv.y - 0.5) * PI;
    // Seen edge-on, patterns fade, so the limb stays clean.
    float facing = clamp(vNormal.z * 1.4, 0.0, 1.0);
    vec3 colour = vec3(0.0);

    // P1 coal: drifting smog, warmest over the mid-latitudes.
    float haze = fbm(vec2(vUv.x * 9.0 + uTime * 0.02, vUv.y * 5.0));
    float midLatitudes = smoothstep(0.1, 0.45, cos(lat * 1.6) * 0.5 + 0.5);
    colour += uStations.x * vec3(0.62, 0.4, 0.22) * smoothstep(0.35, 0.8, haze) * (0.45 + 0.55 * midLatitudes);

    // P2 fast fashion: two crossing families of threads, like a weave around the globe.
    float warp = line(lon * 3.0 + sin(lat * 5.0 + uTime * 0.25) * 0.35, 0.05);
    float weft = line(lat * 4.0 + sin(lon * 3.0 - uTime * 0.2) * 0.25, 0.05);
    colour += uStations.y * vec3(0.9, 0.45, 0.72) * max(warp, weft) * 0.85;

    // P3 solar and wind: a sunlit belt across the tropics with streaks of wind through it.
    float belt = smoothstep(0.75, 0.1, abs(lat));
    float streaks = pow(sin(lon * 14.0 - uTime * 0.6 + lat * 5.0) * 0.5 + 0.5, 14.0);
    colour += uStations.z * (vec3(0.95, 0.78, 0.32) * belt * 0.45 + vec3(0.55, 0.95, 0.6) * streaks * belt * 0.7);

    // P4 electric mobility: a grid of routes with charge pulses travelling along them.
    float routes = max(line(lon * 2.0, 0.025), line(lat * 2.6, 0.03));
    float pulse = pow(fract(vUv.x * 6.0 - uTime * 0.15), 10.0) + pow(fract(vUv.y * 5.0 + uTime * 0.12), 10.0);
    colour += uStations.w * vec3(0.3, 0.95, 0.85) * routes * (0.35 + pulse);

    // GAIA-46: a scanning band sweeping pole to pole over a fine measurement grid.
    float scan = exp(-pow((vUv.y - fract(uTime * 0.12)) * 28.0, 2.0));
    float grid = max(line(lon * 6.0, 0.015), line(lat * 6.0, 0.015));
    colour += uGaia * vec3(0.45, 0.68, 1.0) * (scan * 0.9 + grid * 0.3);

    gl_FragColor = vec4(colour * facing, 1.0);
  }
`;

const ATMOSPHERE_VERTEX = /* glsl */ `
  varying vec3 vNormal;
  void main() {
    vNormal = normalize(normalMatrix * normal);
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

const ATMOSPHERE_FRAGMENT = /* glsl */ `
  uniform vec3 uColour;
  varying vec3 vNormal;
  void main() {
    float rim = pow(clamp(0.72 - dot(vNormal, vec3(0.0, 0.0, 1.0)), 0.0, 1.0), 2.6);
    gl_FragColor = vec4(uColour * rim * 0.85, 1.0);
  }
`;

export function Earth() {
  const { quality, reducedMotion } = useRoom();
  const lite = quality === 'lite';
  const segments = lite ? 40 : 96;
  const globe = useRef<Mesh>(null);
  const light = useRef<PointLight>(null);
  const weights = useRef<number[]>(FOCUS_ORDER.map(() => 0));
  const clock = useRef(0);

  const surface = useMemo(
    () => standard('#ffffff', 0.78, 0.02, { map: earthTexture(lite), emissive: new Color('#123c3a'), emissiveIntensity: 0.55 }),
    [lite],
  );
  // Shader parameters are made once; frames reach the live materials through refs.
  const overlayParams = useMemo(
    () => ({
      uniforms: { uTime: { value: 0 }, uStations: { value: new Vector4() }, uGaia: { value: 0 } },
      vertexShader: OVERLAY_VERTEX,
      fragmentShader: OVERLAY_FRAGMENT,
      transparent: true,
      blending: AdditiveBlending,
      depthWrite: false,
    }),
    [],
  );
  const atmosphereParams = useMemo(
    () => ({
      uniforms: { uColour: { value: new Color(FOCUS_COLOURS.none) } },
      vertexShader: ATMOSPHERE_VERTEX,
      fragmentShader: ATMOSPHERE_FRAGMENT,
      side: BackSide,
      transparent: true,
      blending: AdditiveBlending,
      depthWrite: false,
    }),
    [],
  );
  const overlay = useRef<ShaderMaterial>(null);
  const atmosphere = useRef<ShaderMaterial>(null);

  // The turning globe and the overlays' drift: still under reduced motion and in hidden tabs.
  useRoomFrame((_, delta) => {
    clock.current += delta;
    if (overlay.current) overlay.current.uniforms.uTime.value = clock.current;
    if (globe.current) globe.current.rotation.y += delta * SPIN;
  });

  // Focus follows the camera on every rendered frame; fades keep drawing until they settle.
  useFrame(({ camera, invalidate }, delta) => {
    if (!overlay.current || !atmosphere.current) return;
    const focus: FocusId | null = focusAt(camera.position.x, camera.position.z);
    let settling = false;
    FOCUS_ORDER.forEach((id, index) => {
      const goal = focus === id ? 1 : 0;
      const current = weights.current[index];
      let next = reducedMotion ? goal : current + (goal - current) * Math.min(1, delta * FADE_PER_SECOND);
      if (Math.abs(next - goal) < 0.004) next = goal;
      else settling = true;
      weights.current[index] = next;
    });
    const [p1, p2, p3, p4, gaia] = weights.current;
    const uniforms = overlay.current.uniforms;
    (uniforms.uStations.value as Vector4).set(p1, p2, p3, p4);
    uniforms.uGaia.value = gaia;

    TARGET.set(FOCUS_COLOURS[focus ?? 'none']);
    const colour = atmosphere.current.uniforms.uColour.value as Color;
    if (reducedMotion) colour.copy(TARGET);
    else colour.lerp(TARGET, Math.min(1, delta * FADE_PER_SECOND));
    if (light.current) light.current.color.copy(colour);
    if (Math.abs(colour.r - TARGET.r) + Math.abs(colour.g - TARGET.g) + Math.abs(colour.b - TARGET.b) > 0.01) {
      settling = true;
    } else {
      colour.copy(TARGET);
    }
    if (settling) invalidate();
  });

  const [x, y, z] = EARTH_POSITION;
  const base = y - EARTH_RADIUS;

  return (
    <group position={[x, 0, z]}>
      {/* Pedestal: graphite drum, bronze band and a slender column under the globe. */}
      <mesh position={[0, 0.28, 0]} material={graphite} castShadow receiveShadow>
        <cylinderGeometry args={[1.7, 1.85, 0.56, lite ? 32 : 64]} />
      </mesh>
      <mesh position={[0, 0.58, 0]} material={bronze}>
        <cylinderGeometry args={[1.72, 1.72, 0.06, lite ? 32 : 64]} />
      </mesh>
      <mesh position={[0, 0.62 + (base - 0.62) / 2, 0]} material={bronzeDark} castShadow>
        <cylinderGeometry args={[0.16, 0.3, base - 0.62, 24]} />
      </mesh>

      <group position={[0, y, 0]}>
        {/* Armillary: the ecliptic-tilted equator ring, a meridian and their cradle. */}
        <group rotation-z={AXIAL_TILT}>
          <mesh rotation-x={Math.PI / 2} material={bronze}>
            <torusGeometry args={[EARTH_RADIUS + 0.5, 0.035, 10, lite ? 64 : 128]} />
          </mesh>
          <mesh material={bronze}>
            <torusGeometry args={[EARTH_RADIUS + 0.42, 0.028, 10, lite ? 64 : 128]} />
          </mesh>
          <group ref={globe}>
            <mesh material={surface} castShadow>
              <sphereGeometry args={[EARTH_RADIUS, segments, segments / 2]} />
            </mesh>
            <mesh renderOrder={2}>
              <sphereGeometry args={[EARTH_RADIUS * 1.012, segments, segments / 2]} />
              <shaderMaterial ref={overlay} args={[overlayParams]} />
            </mesh>
          </group>
        </group>
        <mesh renderOrder={3} scale={1.07}>
          <sphereGeometry args={[EARTH_RADIUS, lite ? 32 : 64, lite ? 16 : 32]} />
          <shaderMaterial ref={atmosphere} args={[atmosphereParams]} />
        </mesh>
        <mesh position={[0, -EARTH_RADIUS - 0.1, 0]} rotation-x={Math.PI / 2} material={bronzeDark}>
          <torusGeometry args={[0.55, 0.05, 8, 32]} />
        </mesh>
        {/* The Earth's own light: it takes the colour of the attended station. */}
        <pointLight ref={light} position={[0, 0.4, 0]} intensity={14} distance={11} decay={1.6} color={FOCUS_COLOURS.none} />
      </group>
    </group>
  );
}
