'use client';

import { Environment, Lightformer } from '@react-three/drei';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { Component, memo, useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState, type ReactNode, type RefObject } from 'react';
import {
  ACESFilmicToneMapping,
  AdditiveBlending,
  Color,
  ConeGeometry,
  CylinderGeometry,
  MathUtils,
  Object3D,
  PerspectiveCamera,
  Vector3,
  type DirectionalLight,
  type HemisphereLight,
  type Mesh,
  type MeshBasicMaterial,
  type PointLight,
  type RectAreaLight,
  type SpotLight,
  type WebGLRenderer,
} from 'three';
import { RectAreaLightUniformsLib } from 'three/addons/lights/RectAreaLightUniformsLib.js';
import { Block } from '@/features/walkthrough/room-kit';
import { doorwayGlowTexture } from '@/features/walkthrough/room-textures';
import { probeWebGL, type SceneQuality } from '@/lib/webgl-probe';
import { BOLT_WORLD, CHEST_WORLD, ColossusArt } from './colossus-art';
import {
  FIRST_LIGHTNING_MS,
  INTRO_MS,
  LIGHTNING_MS,
  introLevels,
  lightningEnvelope,
  nextLightningDelay,
} from './entrance-motion';
import { NIGHT, exteriorMaterials, glowMaterial, haloMaterial, type ExteriorMaterials } from './exterior-kit';
import { SkyArt, boltGeometry, boltMaterial, seeded, skyMaterial } from './sky-art';
import { APEX, BRAZIERS, CELLA_FRONT, DOOR, PODIUM, STAIR_FOOT, TempleArt } from './temple-art';

/*
 * The entrance at night: the museum's temple front in a limestone plaza, the bronze colossus
 * behind it and a sky that sometimes flashes. Rendered on demand: frames are drawn only during
 * the intro, a lightning strike, a drag, or a resize.
 */

const CAMERA_REST = new Vector3(0, 4.2, 62);
const CAMERA_TARGET = new Vector3(0, 15, 0);
/** The intro eases the camera in from a little lower and further back. */
const CAMERA_START = new Vector3(0, 2.6, 70);
// The view keeps this horizontal field of view, so phones still see the whole temple front;
// wide screens keep a minimum vertical one, so the colossus and the stair both stay in frame.
const HORIZONTAL_FOV = 60;
const MAX_DPR = 1.75;
const LITE_DPR = 0.75;
const MAX_YAW = 0.38;
const DRAG_THRESHOLD = 6;

export interface EntranceSceneProps {
  reducedMotion: boolean;
  onAvailabilityChange: (available: boolean) => void;
}

type AvailabilityCallback = EntranceSceneProps['onAvailabilityChange'];

function Unavailable({ onAvailabilityChange }: { onAvailabilityChange: AvailabilityCallback }) {
  useEffect(() => onAvailabilityChange(false), [onAvailabilityChange]);
  return null;
}

class SceneBoundary extends Component<{ children: ReactNode; onAvailabilityChange: AvailabilityCallback }> {
  state = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  render() {
    return this.state.failed
      ? <Unavailable onAvailabilityChange={this.props.onAvailabilityChange} />
      : this.props.children;
  }
}

/** Reports the canvas ready once it has drawn, and unavailable if the context is lost. */
function Availability({ onAvailabilityChange }: { onAvailabilityChange: AvailabilityCallback }) {
  const canvas = useThree((state) => state.gl.domElement);
  useEffect(() => {
    const available = () => onAvailabilityChange(true);
    const unavailable = () => onAvailabilityChange(false);
    onAvailabilityChange(true);
    canvas.addEventListener('webglcontextlost', unavailable);
    canvas.addEventListener('webglcontextrestored', available);
    return () => {
      canvas.removeEventListener('webglcontextlost', unavailable);
      canvas.removeEventListener('webglcontextrestored', available);
    };
  }, [canvas, onAvailabilityChange]);
  return null;
}

/** Keeps the horizontal field of view constant, so portrait phones still see the whole front. */
function ResponsiveCamera() {
  const aspect = useThree((state) => state.size.width / Math.max(state.size.height, 1));
  const get = useThree((state) => state.get);
  useLayoutEffect(() => {
    const { camera, invalidate } = get();
    if (!(camera instanceof PerspectiveCamera)) return;
    const halfWidth = Math.tan(MathUtils.degToRad(HORIZONTAL_FOV / 2));
    camera.fov = MathUtils.clamp(MathUtils.radToDeg(2 * Math.atan(halfWidth / aspect)), 46, 78);
    camera.updateProjectionMatrix();
    invalidate();
  }, [aspect, get]);
  return null;
}

/** Nothing in the scene moves, so the shadow maps are drawn only while the lights come up. */
function budgetShadows({ gl }: { gl: WebGLRenderer }) {
  gl.shadowMap.autoUpdate = false;
  gl.shadowMap.needsUpdate = true;
}

const cypressCrown = new ConeGeometry(1, 1, 7, 1);
const cypressTrunk = new CylinderGeometry(0.18, 0.24, 1, 6);
const bollardPost = new CylinderGeometry(0.09, 0.12, 1.1, 8);

/** Cypresses frame the temple: [x, z, height] on the left; the right side mirrors them. */
const CYPRESSES = [
  [-15, -1, 11],
  [-17.4, -5.5, 14],
  [-15.6, -10, 12.5],
  [-18.2, -14.5, 15.5],
  [-16, -19, 13],
  [-21, -3, 9.5],
] as const;

/** Lamp posts line the approach either side of the paved axis. */
const BOLLARD_ZS = [10, 15.5, 21, 26.5] as const;
const BOLLARD_X = 7.6;

/** Ground floodlights in the plaza, aimed up across the facade. */
const FLOODLIGHTS = [
  { position: new Vector3(-12.5, 0.35, 9.5), target: new Vector3(3, 9, -3) },
  { position: new Vector3(12.5, 0.35, 9.5), target: new Vector3(-3, 9, -3) },
] as const;

interface Glows {
  lamp: MeshBasicMaterial;
  flame: MeshBasicMaterial;
  door: MeshBasicMaterial;
  doorVeil: MeshBasicMaterial;
  pool: MeshBasicMaterial;
  boltCore: MeshBasicMaterial;
  boltHalo: MeshBasicMaterial;
}

const Grounds = memo(function Grounds({ materials, glows }: { materials: ExteriorMaterials; glows: Glows }) {
  return (
    <group>
      <Block position={[0, -0.1, 0]} size={[420, 0.2, 420]} material={materials.plaza} />
      {/* The paved axis from the plaza to the stair. */}
      <Block position={[0, 0.005, STAIR_FOOT + 22]} size={[11, 0.02, 44]} material={materials.stoneShade} />
      {([-1, 1] as const).map((side) => (
        <Block key={side} position={[side * 5.55, 0.012, STAIR_FOOT + 22]} size={[0.12, 0.024, 44]} material={materials.brass} />
      ))}
      {([-1, 1] as const).flatMap((side) =>
        CYPRESSES.map(([x, z, height]) => (
          <group key={`${side}:${x}:${z}`} position={[side * -x, 0, z]}>
            <mesh geometry={cypressTrunk} material={materials.bark} position={[0, 0.6, 0]} scale={[1, 1.2, 1]} />
            <mesh
              geometry={cypressCrown}
              material={materials.cypress}
              position={[0, 1 + height / 2, 0]}
              scale={[height * 0.13, height, height * 0.13]}
              castShadow
              receiveShadow
            />
          </group>
        )),
      )}
      {([-1, 1] as const).flatMap((side) =>
        BOLLARD_ZS.map((z) => (
          <group key={`${side}:${z}`} position={[side * BOLLARD_X, 0, z]}>
            <mesh geometry={bollardPost} material={materials.brass} position={[0, 0.55, 0]} castShadow />
            <mesh material={glows.lamp} position={[0, 1.16, 0]}>
              <sphereGeometry args={[0.13, 12, 8]} />
            </mesh>
            {/* The pool of light each lamp throws on the paving. */}
            <mesh material={glows.pool} position={[0, 0.02, 0]} rotation-x={-Math.PI / 2}>
              <planeGeometry args={[4.2, 4.2]} />
            </mesh>
          </group>
        )),
      )}
      {FLOODLIGHTS.map(({ position }) => (
        <group key={position.x} position={position}>
          <Block position={[0, -0.12, 0]} size={[1.1, 0.46, 0.8]} material={materials.brass} />
          <mesh material={glows.lamp} position={[0, 0.12, 0]} rotation-x={-Math.PI / 2}>
            <planeGeometry args={[0.9, 0.6]} />
          </mesh>
        </group>
      ))}
    </group>
  );
});

/*
 * A procedural environment filmed once: warm floodlit stone below, the cool sky above. It gives
 * the bronze and brass something to reflect without downloading an HDR.
 */
const ExteriorEnvironment = memo(function ExteriorEnvironment() {
  return (
    <Environment frames={1} resolution={128} environmentIntensity={0.42}>
      <color attach="background" args={[NIGHT.sky]} />
      <Lightformer form="rect" intensity={2.2} color={NIGHT.lamp} position={[0, 2, 30]} scale={[40, 5, 1]} />
      <Lightformer form="rect" intensity={1.2} color="#c79c5d" position={[0, -6, 0]} rotation-x={-Math.PI / 2} scale={[60, 60, 1]} />
      <Lightformer form="rect" intensity={0.7} color={NIGHT.moon} position={[-30, 40, -20]} scale={[30, 30, 1]} />
      <Lightformer form="rect" intensity={0.45} color="#6f9688" position={[0, 60, 0]} rotation-x={Math.PI / 2} scale={[80, 80, 1]} />
    </Environment>
  );
});

// Area lights need their lookup tables once per page.
if (typeof window !== 'undefined') RectAreaLightUniformsLib.init();

/** Base intensities, scaled by the intro and by lightning. */
const LEVELS = {
  hemisphere: { full: 0.32, lite: 0.75 },
  moon: { full: 0.55, lite: 0.9 },
  flood: 2600,
  uplight: 6500,
  brazier: 26,
  door: 7,
  thunder: 900,
  liteKey: 1.1,
} as const;

interface Rig {
  hemisphere: HemisphereLight | null;
  moon: DirectionalLight | null;
  key: DirectionalLight | null;
  floods: (SpotLight | null)[];
  uplight: SpotLight | null;
  braziers: (PointLight | null)[];
  door: RectAreaLight | null;
  thunder: PointLight | null;
  bolt: Mesh | null;
}

/** The scene's mutable parts, handed to the choreography through a ref: it animates them per frame. */
interface Stage {
  glows: Glows;
  baseColours: Record<keyof Glows, Color>;
  sky: ReturnType<typeof skyMaterial>;
}

function Choreography({
  rigRef,
  stageRef,
  quality,
  reducedMotion,
}: {
  rigRef: RefObject<Rig>;
  stageRef: RefObject<Stage>;
  quality: SceneQuality;
  reducedMotion: boolean;
}) {
  const invalidate = useThree((state) => state.invalidate);
  const canvas = useThree((state) => state.gl.domElement);
  const clock = useRef({ start: -1, strike: -1 });
  const full = quality === 'full';

  // Lightning: a timer starts each strike, which then renders a short burst of frames. It skips
  // strikes under reduced motion, while the tab is hidden, and while the hero is scrolled away.
  useEffect(() => {
    if (reducedMotion) return;
    let visible = true;
    const observer = new IntersectionObserver(([entry]) => { visible = entry?.isIntersecting ?? true; });
    observer.observe(canvas);
    let timer = 0;
    const schedule = (delay: number) => {
      timer = window.setTimeout(() => {
        if (visible && document.visibilityState === 'visible') {
          const bolt = rigRef.current.bolt;
          const { sky } = stageRef.current;
          if (bolt) {
            const random = Math.random;
            bolt.geometry.dispose();
            bolt.geometry = boltGeometry(random);
            // Strike somewhere behind the colossus, left or right of him.
            const side = random() < 0.5 ? -1 : 1;
            bolt.position.set(side * (60 + random() * 110), 205, -300);
            sky.uniforms.flashDirection.value.copy(bolt.position).setY(120).normalize();
          }
          clock.current.strike = performance.now();
          invalidate();
        }
        schedule(nextLightningDelay(Math.random()));
      }, delay);
    };
    schedule(FIRST_LIGHTNING_MS);
    return () => {
      window.clearTimeout(timer);
      observer.disconnect();
    };
  }, [canvas, invalidate, reducedMotion, rigRef, stageRef]);

  useFrame(({ gl }) => {
    const { glows, baseColours, sky } = stageRef.current;
    const now = performance.now();
    if (clock.current.start < 0) clock.current.start = now;
    const elapsed = now - clock.current.start;
    const intro = reducedMotion ? { flood: 1, door: 1 } : introLevels(elapsed);
    const strike = clock.current.strike < 0 ? 0 : lightningEnvelope(now - clock.current.strike);
    const lights = rigRef.current;

    if (lights.hemisphere) lights.hemisphere.intensity = LEVELS.hemisphere[quality] + strike * 1.4;
    if (lights.moon) lights.moon.intensity = LEVELS.moon[quality] + strike * 4;
    if (lights.key) lights.key.intensity = LEVELS.liteKey * intro.flood;
    lights.floods.forEach((light) => { if (light) light.intensity = LEVELS.flood * intro.flood; });
    if (lights.uplight) lights.uplight.intensity = LEVELS.uplight * intro.flood;
    lights.braziers.forEach((light) => { if (light) light.intensity = LEVELS.brazier * intro.flood; });
    if (lights.door) lights.door.intensity = LEVELS.door * intro.door;
    // The thunderbolt is the first light on: it already glows faintly in the dark.
    const thunder = 0.3 + 0.7 * intro.flood + strike * 0.8;
    if (lights.thunder) lights.thunder.intensity = LEVELS.thunder * thunder;

    glows.lamp.color.copy(baseColours.lamp).multiplyScalar(intro.flood);
    glows.flame.color.copy(baseColours.flame).multiplyScalar(intro.flood);
    glows.pool.color.copy(baseColours.pool).multiplyScalar(intro.flood);
    glows.door.color.copy(baseColours.door).multiplyScalar(0.08 + 0.92 * intro.door);
    glows.doorVeil.color.copy(baseColours.doorVeil).multiplyScalar(intro.door);
    glows.boltCore.color.copy(baseColours.boltCore).multiplyScalar(thunder);
    glows.boltHalo.color.copy(baseColours.boltHalo).multiplyScalar(thunder);
    sky.uniforms.flash.value = strike;
    if (lights.bolt) {
      lights.bolt.visible = strike > 0.02;
      (lights.bolt.material as MeshBasicMaterial).color.set(NIGHT.bolt).multiplyScalar(strike * 3.6);
    }

    const introRunning = !reducedMotion && elapsed < INTRO_MS;
    // Shadow maps only matter where the floodlights are on; draw them until the lights settle.
    if (full && (introRunning || elapsed < 200)) gl.shadowMap.needsUpdate = true;
    const striking = clock.current.strike >= 0 && now - clock.current.strike < LIGHTNING_MS;
    if (introRunning || striking) invalidate();
  });

  return null;
}

/** Horizontal drag turns the view around the building; vertical touch gestures still scroll. */
function LookAround({ reducedMotion }: { reducedMotion: boolean }) {
  const canvas = useThree((state) => state.gl.domElement);
  const invalidate = useThree((state) => state.invalidate);
  const view = useRef({ yaw: 0, target: 0, start: -1 });
  const offset = useMemo(() => new Vector3(), []);
  const base = useMemo(() => new Vector3(), []);

  useEffect(() => {
    let drag: { id: number; x: number; moved: boolean } | null = null;
    function start(event: PointerEvent) {
      if (!event.isPrimary || event.button !== 0) return;
      drag = { id: event.pointerId, x: event.clientX, moved: false };
    }
    function move(event: PointerEvent) {
      if (!drag || drag.id !== event.pointerId) return;
      const dx = event.clientX - drag.x;
      if (!drag.moved && Math.abs(dx) <= DRAG_THRESHOLD) return;
      drag.moved = true;
      drag.x = event.clientX;
      view.current.target = MathUtils.clamp(view.current.target - dx * 0.0032, -MAX_YAW, MAX_YAW);
      invalidate();
    }
    function end(event: PointerEvent) {
      if (drag?.id === event.pointerId) drag = null;
    }
    function cancel() {
      drag = null;
    }
    canvas.addEventListener('pointerdown', start);
    window.addEventListener('pointermove', move);
    window.addEventListener('pointerup', end);
    window.addEventListener('pointercancel', cancel);
    window.addEventListener('blur', cancel);
    return () => {
      canvas.removeEventListener('pointerdown', start);
      window.removeEventListener('pointermove', move);
      window.removeEventListener('pointerup', end);
      window.removeEventListener('pointercancel', cancel);
      window.removeEventListener('blur', cancel);
    };
  }, [canvas, invalidate]);

  useFrame(({ camera }, delta) => {
    const state = view.current;
    const now = performance.now();
    if (state.start < 0) state.start = now;
    const intro = reducedMotion ? 1 : MathUtils.smootherstep((now - state.start) / (INTRO_MS + 600), 0, 1);
    state.yaw = reducedMotion
      ? state.target
      : MathUtils.damp(state.yaw, state.target, 7, Math.min(delta, 0.1));
    base.lerpVectors(CAMERA_START, CAMERA_REST, intro);
    offset.copy(base).sub(CAMERA_TARGET).applyAxisAngle(Object3D.DEFAULT_UP, state.yaw);
    camera.position.copy(CAMERA_TARGET).add(offset);
    camera.lookAt(CAMERA_TARGET);
    if (Math.abs(state.yaw - state.target) > 1e-4 || intro < 1) invalidate();
  });

  return null;
}

function Exterior({ quality, reducedMotion }: { quality: SceneQuality; reducedMotion: boolean }) {
  const full = quality === 'full';
  const invalidate = useThree((state) => state.invalidate);
  const materials = useMemo(() => exteriorMaterials(!full), [full]);
  const sky = useMemo(() => skyMaterial(), []);
  const glows = useMemo<Glows>(() => {
    const doorVeil = glowMaterial('#ffd79a');
    doorVeil.map = doorwayGlowTexture();
    doorVeil.blending = AdditiveBlending;
    doorVeil.transparent = true;
    doorVeil.depthWrite = false;
    return {
      lamp: glowMaterial(NIGHT.lamp),
      flame: glowMaterial('#ffb766'),
      door: glowMaterial('#ffe7bd'),
      doorVeil,
      pool: haloMaterial(NIGHT.lamp, 0.22),
      boltCore: glowMaterial('#f4fffb'),
      boltHalo: haloMaterial(NIGHT.thunder, 1.3),
    };
  }, []);
  const baseColours = useMemo(
    () => Object.fromEntries(Object.entries(glows).map(([key, material]) => [key, material.color.clone()])) as Record<keyof Glows, Color>,
    [glows],
  );
  // Each strike rebuilds the bolt's shape; this first one is never seen.
  const bolt = useMemo(() => ({ geometry: boltGeometry(seeded(1)), material: boltMaterial() }), []);
  const stageRef = useRef<Stage>({ glows, baseColours, sky });
  useEffect(() => {
    stageRef.current = { glows, baseColours, sky };
  }, [glows, baseColours, sky]);
  useEffect(() => () => {
    Object.values(materials).forEach((material) => material.dispose());
    Object.values(glows).forEach((material) => material.dispose());
    sky.dispose();
    bolt.material.dispose();
  }, [materials, glows, sky, bolt]);

  const rigRef = useRef<Rig>({
    hemisphere: null,
    moon: null,
    key: null,
    floods: [],
    uplight: null,
    braziers: [],
    door: null,
    thunder: null,
    bolt: null,
  });
  const floodTargets = useMemo(() => FLOODLIGHTS.map(() => new Object3D()), []);
  const uplightTarget = useMemo(() => new Object3D(), []);
  // The frieze lettering is drawn when the serif arrives, possibly after the intro has settled.
  const redraw = useCallback(() => invalidate(), [invalidate]);

  return (
    <>
      <fog attach="fog" args={[NIGHT.fog, 90, 330]} />
      <ExteriorEnvironment />
      <SkyArt sky={sky} />
      <mesh
        ref={(mesh) => { rigRef.current.bolt = mesh; }}
        geometry={bolt.geometry}
        material={bolt.material}
        visible={false}
        renderOrder={-1}
      />

      <hemisphereLight ref={(light) => { rigRef.current.hemisphere = light; }} args={['#6f8f9a', '#3b2f24', LEVELS.hemisphere[quality]]} />
      {/* Moonlight from high behind on the left: a cool rim on the colossus and the cornices. */}
      <directionalLight
        ref={(light) => { rigRef.current.moon = light; }}
        position={[-60, 90, -70]}
        color={NIGHT.moon}
        intensity={LEVELS.moon[quality]}
      />
      {full ? (
        <>
          {FLOODLIGHTS.map(({ position, target }, index) => (
            <group key={position.x}>
              <primitive object={floodTargets[index]} position={target} />
              <spotLight
                ref={(light) => { rigRef.current.floods[index] = light; }}
                position={position}
                target={floodTargets[index]}
                color={NIGHT.lamp}
                intensity={0}
                angle={0.62}
                penumbra={0.65}
                decay={2}
                distance={70}
                castShadow
                shadow-mapSize={[2048, 2048]}
                shadow-bias={-0.0004}
                shadow-normalBias={0.04}
                shadow-radius={4}
                shadow-camera-near={2}
                shadow-camera-far={60}
              />
            </group>
          ))}
          {/* An uplight on the roof washes the colossus from below. */}
          <primitive object={uplightTarget} position={CHEST_WORLD} />
          <spotLight
            ref={(light) => { rigRef.current.uplight = light; }}
            position={[0, APEX + 1, -6]}
            target={uplightTarget}
            color="#ffd9a6"
            intensity={0}
            angle={0.52}
            penumbra={0.8}
            decay={2}
            distance={0}
          />
          <rectAreaLight
            ref={(light) => { rigRef.current.door = light; }}
            position={[0, PODIUM + DOOR.height / 2, CELLA_FRONT + 0.05]}
            width={DOOR.width}
            height={DOOR.height}
            color="#ffd9a6"
            intensity={0}
          />
          {BRAZIERS.map((position, index) => (
            <pointLight
              key={position[0]}
              ref={(light) => { rigRef.current.braziers[index] = light; }}
              position={[position[0], position[1] + 0.6, position[2]]}
              color="#ffb766"
              intensity={0}
              distance={14}
              decay={2}
            />
          ))}
        </>
      ) : (
        // The lite tier has no spotlights: one warm key light stands in for the floodlights.
        <directionalLight
          ref={(light) => { rigRef.current.key = light; }}
          position={[6, 14, 30]}
          color={NIGHT.lamp}
          intensity={0}
        />
      )}
      <pointLight
        ref={(light) => { rigRef.current.thunder = light; }}
        position={[BOLT_WORLD[0], BOLT_WORLD[1], BOLT_WORLD[2] + 6]}
        color={NIGHT.thunder}
        intensity={0}
        distance={0}
        decay={2}
      />

      <Grounds materials={materials} glows={glows} />
      <TempleArt materials={materials} door={glows.door} doorVeil={glows.doorVeil} flame={glows.flame} onInscriptionReady={redraw} />
      <ColossusArt materials={materials} boltCore={glows.boltCore} boltHalo={glows.boltHalo} />
      <Choreography rigRef={rigRef} stageRef={stageRef} quality={quality} reducedMotion={reducedMotion} />
      <LookAround reducedMotion={reducedMotion} />
    </>
  );
}

export default function EntranceScene({ reducedMotion, onAvailabilityChange }: EntranceSceneProps) {
  const [probe] = useState(probeWebGL);
  if (!probe.available) return <Unavailable onAvailabilityChange={onAvailabilityChange} />;
  const full = probe.quality === 'full';

  return (
    <SceneBoundary onAvailabilityChange={onAvailabilityChange}>
      <Canvas
        aria-hidden="true"
        data-testid="entrance-canvas"
        data-quality={probe.quality}
        camera={{ position: CAMERA_START.toArray(), fov: 50, near: 0.5, far: 1000 }}
        dpr={full ? [1, MAX_DPR] : LITE_DPR}
        frameloop="demand"
        shadows={full ? 'percentage' : false}
        gl={{ antialias: full, powerPreference: 'low-power', toneMapping: ACESFilmicToneMapping, toneMappingExposure: 1.05 }}
        onCreated={budgetShadows}
        style={{ touchAction: 'pan-y', cursor: 'grab' }}
      >
        <color attach="background" args={[NIGHT.sky]} />
        <Availability onAvailabilityChange={onAvailabilityChange} />
        <ResponsiveCamera />
        <Exterior quality={probe.quality} reducedMotion={reducedMotion} />
      </Canvas>
    </SceneBoundary>
  );
}
