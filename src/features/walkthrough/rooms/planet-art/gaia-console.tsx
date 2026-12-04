import { useEffect, useMemo, useRef } from 'react';
import { useThree } from '@react-three/fiber';
import { CanvasTexture, Color, SRGBColorSpace, type Mesh } from 'three';
import { formatSimulatedTime, TICK_MS } from '@/features/challenges/gaia/simulation';
import {
  createLab,
  labAlert,
  latestReading,
  tickLab,
  TEMPERATURE_THRESHOLD_C,
  type LabState,
} from '@/features/exhibits/installations/gaia-lab';
import { glow, standard, useRoomFrame } from '../../kit';
import { GAIA_CONSOLE, GAIA_MAST } from './layout';
import { labelTexture } from './labels';

/*
 * GAIA-46's lab against the back wall: a lamp-post sensor mast and a reading console whose
 * screen shows the fictional device's SIMULATED readings. The screen is decoration: the same
 * readings, with the heatwave test and the reset, are in the GAIA-46 installation panel and on
 * the full monitor, as text and real buttons. It ticks only while the page is visible.
 */

const graphite = standard('#1f2524', 0.5, 0.3);
const bronze = standard('#a4783f', 0.32, 0.85);
const pole = standard('#3a4140', 0.45, 0.6);
const sensorShell = standard('#d9ddd8', 0.4, 0.1);
const ledOn = glow('#55e6d2');
const lampLight = glow('#ffe1a8');
/** The screen before its first frame is drawn. */
const screenOff = standard('#071315', 0.4);

const SCREEN_W = 768;
const SCREEN_H = 432;

function drawScreen(ctx: CanvasRenderingContext2D, lab: LabState) {
  const reading = latestReading(lab);
  const alert = labAlert(lab);
  ctx.fillStyle = '#071315';
  ctx.fillRect(0, 0, SCREEN_W, SCREEN_H);
  ctx.textBaseline = 'top';
  ctx.textAlign = 'left';

  ctx.fillStyle = '#7fd6c4';
  ctx.font = '600 30px system-ui, "Segoe UI", sans-serif';
  ctx.fillText('GAIA-46 · AIR LAB', 28, 22);
  ctx.textAlign = 'right';
  ctx.fillStyle = '#e3c45a';
  ctx.font = '600 20px system-ui, "Segoe UI", sans-serif';
  ctx.fillText('SIMULATED DATA · FICTIONAL DEVICE', SCREEN_W - 28, 30);
  ctx.textAlign = 'left';

  const values: [string, string][] = [
    ['TEMPERATURE', `${reading.temperatureC.toFixed(1)} °C`],
    ['HUMIDITY', `${reading.humidityPercent.toFixed(0)} %`],
    ['PM2.5', `${reading.pm25UgM3.toFixed(1)} µg/m³`],
  ];
  values.forEach(([label, value], index) => {
    const x = 28 + index * 246;
    ctx.fillStyle = '#8fa7a2';
    ctx.font = '600 18px system-ui, "Segoe UI", sans-serif';
    ctx.fillText(label, x, 84);
    ctx.fillStyle = index === 0 && alert ? '#ff9a7a' : '#eef6f2';
    ctx.font = '500 44px system-ui, "Segoe UI", sans-serif';
    ctx.fillText(value, x, 108);
  });

  // Temperature trace with the illustrative threshold.
  const top = 186;
  const bottom = 362;
  const left = 28;
  const right = SCREEN_W - 28;
  const min = 10;
  const max = 45;
  const y = (t: number) => bottom - ((t - min) / (max - min)) * (bottom - top);
  ctx.strokeStyle = '#1d3a3c';
  ctx.lineWidth = 1;
  ctx.strokeRect(left, top, right - left, bottom - top);
  ctx.setLineDash([10, 8]);
  ctx.strokeStyle = '#e3c45a';
  ctx.beginPath();
  ctx.moveTo(left, y(TEMPERATURE_THRESHOLD_C));
  ctx.lineTo(right, y(TEMPERATURE_THRESHOLD_C));
  ctx.stroke();
  ctx.setLineDash([]);
  ctx.fillStyle = '#e3c45a';
  ctx.font = '500 16px system-ui, "Segoe UI", sans-serif';
  ctx.fillText(`${TEMPERATURE_THRESHOLD_C} °C illustrative threshold`, left + 10, y(TEMPERATURE_THRESHOLD_C) - 22);
  const points = lab.history;
  const step = (right - left) / Math.max(1, 23);
  ctx.strokeStyle = alert ? '#ff9a7a' : '#55e6d2';
  ctx.lineWidth = 4;
  ctx.beginPath();
  points.forEach((point, index) => {
    const px = left + index * step;
    const py = y(point.temperatureC);
    if (index === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  });
  ctx.stroke();

  ctx.font = '500 20px system-ui, "Segoe UI", sans-serif';
  ctx.fillStyle = alert ? '#ff9a7a' : '#8fa7a2';
  ctx.fillText(alert ? 'ALERT · above the threshold' : 'Status · below the threshold', left, 380);
  ctx.textAlign = 'right';
  ctx.fillStyle = '#8fa7a2';
  ctx.fillText(`Simulated time ${formatSimulatedTime(reading.timestamp)}`, right, 380);
}

function Screen() {
  const invalidate = useThree((state) => state.invalidate);
  const screen = useRef<Mesh>(null);

  // The canvas, its texture and the screen material live in this effect, with the ticker.
  useEffect(() => {
    const mesh = screen.current;
    const canvas = document.createElement('canvas');
    canvas.width = SCREEN_W;
    canvas.height = SCREEN_H;
    const ctx = canvas.getContext('2d');
    if (!mesh || !ctx) return;
    const texture = new CanvasTexture(canvas);
    texture.colorSpace = SRGBColorSpace;
    const material = standard('#ffffff', 0.4, 0, { map: texture, emissiveMap: texture, emissive: new Color('#ffffff'), emissiveIntensity: 0.9 });
    const previous = mesh.material;
    mesh.material = material;

    let lab = createLab();
    const draw = () => {
      drawScreen(ctx, lab);
      texture.needsUpdate = true;
      invalidate();
    };
    draw();
    // A visible-page-only ticker: a hidden tab neither advances the simulation nor redraws.
    let timer: ReturnType<typeof setInterval> | null = null;
    const start = () => {
      if (timer === null && document.visibilityState === 'visible') {
        timer = setInterval(() => {
          lab = tickLab(lab);
          draw();
        }, TICK_MS);
      }
    };
    const stop = () => {
      if (timer !== null) clearInterval(timer);
      timer = null;
    };
    const onVisibility = () => (document.visibilityState === 'visible' ? start() : stop());
    start();
    document.addEventListener('visibilitychange', onVisibility);
    return () => {
      stop();
      document.removeEventListener('visibilitychange', onVisibility);
      mesh.material = previous;
      texture.dispose();
      material.dispose();
    };
  }, [invalidate]);

  return (
    <mesh ref={screen} position={[0, 1.42, 0.02]} rotation-x={-0.32} material={screenOff}>
      <planeGeometry args={[1.6, 0.9]} />
    </mesh>
  );
}

const PLATE_LINES = [
  { text: 'GAIA-46', size: 0.34, colour: '#f1e6cc' },
  { text: 'FICTIONAL SENSOR · SIMULATED DATA', size: 0.15, face: 'sans' as const, weight: 650, tracking: 0.1, colour: '#e3c45a' },
];

/** The sensor box's status lamp: a slow blink, steady under reduced motion. */
function StatusLamp() {
  const lamp = useRef<Mesh>(null);
  useRoomFrame((state) => {
    if (lamp.current) lamp.current.visible = Math.sin(state.clock.elapsedTime * 3) > -0.6;
  });
  return (
    <mesh ref={lamp} position={[0, 0, 0.12]} material={ledOn}>
      <sphereGeometry args={[0.025, 10, 8]} />
    </mesh>
  );
}

export function GaiaLab() {
  const plate = useMemo(() => {
    const map = labelTexture(PLATE_LINES, { aspect: 3, background: '#151c1b' });
    return standard('#ffffff', 0.6, 0, { map, emissiveMap: map, emissive: new Color('#ffffff'), emissiveIntensity: 0.3 });
  }, []);
  const [cx, cz] = GAIA_CONSOLE;
  const [mx, mz] = GAIA_MAST;
  return (
    <group>
      {/* The console: a graphite lectern with a tilted screen and a bronze rail. */}
      <group position={[cx, 0, cz]}>
        <mesh position={[0, 0.5, -0.1]} material={graphite} castShadow receiveShadow>
          <boxGeometry args={[1.9, 1.0, 0.7]} />
        </mesh>
        <mesh position={[0, 1.35, -0.05]} rotation-x={-0.32} material={graphite} castShadow>
          <boxGeometry args={[1.85, 1.1, 0.08]} />
        </mesh>
        <mesh position={[0, 1.02, 0.25]} material={bronze}>
          <boxGeometry args={[1.95, 0.05, 0.08]} />
        </mesh>
        <group position={[0, 0, 0.002]}>
          <Screen />
        </group>
        <mesh position={[0, 0.62, 0.256]} material={plate}>
          <planeGeometry args={[0.9, 0.3]} />
        </mesh>
      </group>
      {/* The mast: a street-lamp post carrying the sensor box, as it would stand on a pavement. */}
      <group position={[mx, 0, mz]}>
        <mesh position={[0, 0.05, 0]} material={bronze}>
          <cylinderGeometry args={[0.22, 0.26, 0.1, 24]} />
        </mesh>
        <mesh position={[0, 1.8, 0]} material={pole} castShadow>
          <cylinderGeometry args={[0.05, 0.07, 3.6, 16]} />
        </mesh>
        <mesh position={[0, 3.62, 0.18]} rotation-x={Math.PI / 2} material={pole}>
          <cylinderGeometry args={[0.03, 0.03, 0.4, 10]} />
        </mesh>
        <group position={[0, 2.5, 0.12]}>
          <mesh material={sensorShell} castShadow>
            <boxGeometry args={[0.26, 0.32, 0.2]} />
          </mesh>
          {[-0.08, 0, 0.08].map((y) => (
            <mesh key={y} position={[0, y, 0.102]} material={graphite}>
              <boxGeometry args={[0.2, 0.02, 0.004]} />
            </mesh>
          ))}
          <StatusLamp />
        </group>
        <mesh position={[0, 3.55, 0.38]} material={lampLight}>
          <boxGeometry args={[0.22, 0.03, 0.12]} />
        </mesh>
      </group>
    </group>
  );
}
