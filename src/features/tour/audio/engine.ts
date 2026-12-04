import type { RoomId } from '../contracts';
import {
  CROSSFADE_SECONDS,
  ERASURE_SWELL_SECONDS,
  MASTER_DB,
  ROOM_SOUND,
  STEP_PERIOD,
  THIN_BED_LEVEL,
  THIN_BED_SECONDS,
  dbToGain,
  reversedSwell,
  stepPan,
  stepVariation,
  swellFrequency,
} from './sound-design';

interface Voice {
  gain: GainNode;
  sources: AudioScheduledSourceNode[];
}

const CURVE_STEPS = 32;
const FADE = 0.03;

/** One AudioContext and the museum's sounds. Everything is scheduled on the audio clock. */
export class MuseumAudio {
  private readonly ctx: AudioContext;
  private readonly master: GainNode;
  private readonly bed: GainNode;
  private readonly noise: AudioBuffer;
  private voice: Voice | null = null;
  private stepTimer: number | null = null;
  private nextStep = 0;
  private stepIndex = 0;
  private closed = false;
  private readonly swell: Float32Array<ArrayBuffer>;
  private readonly toneSwell: Float32Array<ArrayBuffer>;

  constructor() {
    this.ctx = new AudioContext();
    const ctx = this.ctx;
    this.master = ctx.createGain();
    this.master.gain.value = 0;
    const limiter = ctx.createDynamicsCompressor();
    limiter.threshold.value = -14;
    limiter.knee.value = 8;
    limiter.ratio.value = 12;
    limiter.attack.value = 0.004;
    limiter.release.value = 0.2;
    this.bed = ctx.createGain();
    this.bed.connect(this.master);
    this.master.connect(limiter).connect(ctx.destination);
    this.master.gain.setTargetAtTime(dbToGain(MASTER_DB), ctx.currentTime, 0.15);

    // Two seconds of looping soft noise, shared by every noise source.
    const length = ctx.sampleRate * 2;
    this.noise = ctx.createBuffer(1, length, ctx.sampleRate);
    const data = this.noise.getChannelData(0);
    let last = 0;
    for (let i = 0; i < length; i += 1) {
      last = last * 0.96 + (Math.random() * 2 - 1) * 0.2;
      data[i] = last;
    }
    this.swell = new Float32Array(CURVE_STEPS);
    this.toneSwell = new Float32Array(CURVE_STEPS);
    for (let i = 0; i < CURVE_STEPS; i += 1) {
      const value = reversedSwell(i / (CURVE_STEPS - 1));
      this.swell[i] = value * 0.9;
      this.toneSwell[i] = value * 0.25;
    }
  }

  resume(): void {
    if (!this.closed && this.ctx.state === 'suspended') void this.ctx.resume().catch(() => undefined);
  }

  suspend(): void {
    if (!this.closed && this.ctx.state === 'running') void this.ctx.suspend().catch(() => undefined);
  }

  /** Fade out, then release the context. */
  close(): void {
    if (this.closed) return;
    this.closed = true;
    this.stopSteps();
    const now = this.ctx.currentTime;
    this.master.gain.cancelScheduledValues(now);
    this.master.gain.setTargetAtTime(0, now, 0.03);
    window.setTimeout(() => void this.ctx.close().catch(() => undefined), 200);
  }

  private noiseSource(): AudioBufferSourceNode {
    const source = this.ctx.createBufferSource();
    source.buffer = this.noise;
    source.loop = true;
    return source;
  }

  /** A slow LFO that modulates `target` by +/- `depth`. */
  private modulate(target: AudioParam, rate: number, depth: number): OscillatorNode {
    const lfo = this.ctx.createOscillator();
    lfo.frequency.value = rate;
    const amount = this.ctx.createGain();
    amount.gain.value = depth;
    lfo.connect(amount).connect(target);
    return lfo;
  }

  /* ───────────────────────────────── Ambience ───────────────────────────── */

  setRoom(room: RoomId): void {
    if (this.closed) return;
    const ctx = this.ctx;
    const now = ctx.currentTime;
    const spec = ROOM_SOUND[room];
    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0, now);
    gain.gain.linearRampToValueAtTime(1, now + CROSSFADE_SECONDS);
    gain.connect(this.bed);
    const sources: AudioScheduledSourceNode[] = [];

    const air = this.noiseSource();
    const airFilter = ctx.createBiquadFilter();
    airFilter.type = 'lowpass';
    airFilter.frequency.value = spec.airHz;
    const airGain = ctx.createGain();
    airGain.gain.value = spec.air * 0.35;
    air.connect(airFilter).connect(airGain).connect(gain);
    air.start(now, Math.random() * 1.5);
    sources.push(air);

    // Partials: detuned, each drifting on its own slow LFO.
    spec.partials.forEach((ratio, index) => {
      const osc = ctx.createOscillator();
      osc.type = spec.wave;
      osc.frequency.value = spec.root * ratio;
      osc.detune.value = (index % 2 === 0 ? 1 : -1) * (4 + index * 2);
      const level = ctx.createGain();
      level.gain.value = (spec.tone * 0.12) / (1 + index * 0.4);
      const lfo = this.modulate(level.gain, 0.05 + index * 0.031, level.gain.value * 0.5);
      osc.connect(level).connect(gain);
      osc.start(now);
      lfo.start(now);
      sources.push(osc, lfo);
    });

    if (spec.pulseHz > 0) {
      // Heartbeat: a soft low sine whose level beats.
      const osc = ctx.createOscillator();
      osc.frequency.value = spec.root * 0.5;
      const level = ctx.createGain();
      level.gain.value = 0.05;
      const lfo = this.modulate(level.gain, spec.pulseHz, 0.05);
      osc.connect(level).connect(gain);
      osc.start(now);
      lfo.start(now);
      sources.push(osc, lfo);
    }

    if (spec.shimmer > 0) {
      const osc = ctx.createOscillator();
      osc.frequency.value = spec.root * spec.shimmer;
      const level = ctx.createGain();
      level.gain.value = 0.006;
      const lfo = this.modulate(level.gain, 0.23, 0.005);
      osc.connect(level).connect(gain);
      osc.start(now);
      lfo.start(now);
      sources.push(osc, lfo);
    }

    if (spec.crowd > 0) {
      const crowd = this.noiseSource();
      const band = ctx.createBiquadFilter();
      band.type = 'bandpass';
      band.frequency.value = 650;
      band.Q.value = 0.7;
      const level = ctx.createGain();
      level.gain.value = spec.crowd * 0.08;
      const lfo = this.modulate(level.gain, 0.11, spec.crowd * 0.07);
      crowd.connect(band).connect(level).connect(gain);
      crowd.start(now, Math.random() * 1.5);
      lfo.start(now);
      sources.push(crowd, lfo);
    }

    const previous = this.voice;
    this.voice = { gain, sources };
    if (previous) this.retire(previous);
  }

  private retire(voice: Voice): void {
    const now = this.ctx.currentTime;
    voice.gain.gain.cancelScheduledValues(now);
    voice.gain.gain.setValueAtTime(voice.gain.gain.value, now);
    voice.gain.gain.linearRampToValueAtTime(0, now + CROSSFADE_SECONDS);
    const stopAt = now + CROSSFADE_SECONDS + 0.05;
    for (const source of voice.sources) source.stop(stopAt);
    window.setTimeout(() => voice.gain.disconnect(), (CROSSFADE_SECONDS + 0.3) * 1000);
  }

  /* ──────────────────────────────── Footsteps ───────────────────────────── */

  startSteps(): void {
    if (this.closed || this.stepTimer !== null) return;
    this.nextStep = this.ctx.currentTime + 0.05;
    this.stepTimer = window.setInterval(() => this.scheduleSteps(), 90);
    this.scheduleSteps();
  }

  stopSteps(): void {
    if (this.stepTimer !== null) window.clearInterval(this.stepTimer);
    this.stepTimer = null;
  }

  private scheduleSteps(): void {
    if (this.ctx.state !== 'running') {
      this.nextStep = this.ctx.currentTime + 0.05;
      return;
    }
    while (this.nextStep < this.ctx.currentTime + 0.2) {
      this.tap(this.nextStep, this.stepIndex);
      this.nextStep += STEP_PERIOD;
      this.stepIndex += 1;
    }
  }

  private tap(at: number, index: number): void {
    const ctx = this.ctx;
    const source = this.noiseSource();
    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = 340 * stepVariation(index);
    filter.Q.value = 0.8;
    const pan = ctx.createStereoPanner();
    pan.pan.value = stepPan(index);
    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0, at);
    gain.gain.linearRampToValueAtTime(0.9 * stepVariation(index), at + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.001, at + 0.16);
    gain.gain.linearRampToValueAtTime(0, at + 0.18);
    source.connect(filter).connect(gain).connect(pan).connect(this.master);
    source.start(at, Math.random() * 1.5);
    source.stop(at + 0.2);
    source.onended = () => pan.disconnect();
  }

  /* ──────────────────────────────── One-shots ───────────────────────────── */

  /** A low sliding rumble: the gate opens. */
  gate(delay = 0): void {
    if (this.closed) return;
    const ctx = this.ctx;
    const at = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(70, at);
    osc.frequency.exponentialRampToValueAtTime(34, at + 2.2);
    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(260, at);
    filter.frequency.exponentialRampToValueAtTime(90, at + 2.2);
    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0, at);
    gain.gain.linearRampToValueAtTime(0.5, at + 0.35);
    gain.gain.linearRampToValueAtTime(0.35, at + 1.6);
    gain.gain.linearRampToValueAtTime(0, at + 2.4);
    const grit = this.noiseSource();
    const gritFilter = ctx.createBiquadFilter();
    gritFilter.type = 'lowpass';
    gritFilter.frequency.value = 180;
    const gritGain = ctx.createGain();
    gritGain.gain.setValueAtTime(0, at);
    gritGain.gain.linearRampToValueAtTime(0.5, at + 0.4);
    gritGain.gain.linearRampToValueAtTime(0, at + 2.4);
    osc.connect(filter).connect(gain).connect(this.master);
    grit.connect(gritFilter).connect(gritGain).connect(this.master);
    osc.start(at);
    grit.start(at, Math.random() * 1.5);
    osc.stop(at + 2.5);
    grit.stop(at + 2.5);
    osc.onended = () => {
      gain.disconnect();
      gritGain.disconnect();
    };
  }

  /** A reversed swell that cuts into silence; the ambience then returns thinner. */
  erasure(): void {
    if (this.closed) return;
    const ctx = this.ctx;
    const at = ctx.currentTime;
    const end = at + ERASURE_SWELL_SECONDS;

    const source = this.noiseSource();
    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.Q.value = 1.4;
    filter.frequency.setValueAtTime(swellFrequency(0), at);
    filter.frequency.exponentialRampToValueAtTime(swellFrequency(1), end);
    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0, at);
    gain.gain.setValueCurveAtTime(this.swell, at, ERASURE_SWELL_SECONDS - 0.02);
    gain.gain.setValueAtTime(0, end);
    const tone = ctx.createOscillator();
    tone.type = 'sine';
    tone.frequency.setValueAtTime(330, at);
    tone.frequency.exponentialRampToValueAtTime(110, end);
    const toneGain = ctx.createGain();
    toneGain.gain.setValueAtTime(0, at);
    toneGain.gain.setValueCurveAtTime(this.toneSwell, at, ERASURE_SWELL_SECONDS - 0.02);
    toneGain.gain.setValueAtTime(0, end);
    source.connect(filter).connect(gain).connect(this.master);
    tone.connect(toneGain).connect(this.master);
    source.start(at, Math.random() * 1.5);
    source.stop(end + 0.1);
    tone.start(at);
    tone.stop(end + 0.1);
    tone.onended = () => {
      gain.disconnect();
      toneGain.disconnect();
    };

    // Silence, then the room returns thinner for a few seconds.
    const param = this.bed.gain;
    param.cancelScheduledValues(at);
    param.setValueAtTime(param.value, at);
    param.linearRampToValueAtTime(0, at + 0.4);
    param.setValueAtTime(0, end);
    param.linearRampToValueAtTime(THIN_BED_LEVEL, end + 1.2);
    param.setValueAtTime(THIN_BED_LEVEL, end + THIN_BED_SECONDS);
    param.linearRampToValueAtTime(1, end + THIN_BED_SECONDS + 4);
  }

  /** A very soft tick. */
  tick(): void {
    if (this.closed) return;
    const ctx = this.ctx;
    const at = ctx.currentTime;
    const osc = ctx.createOscillator();
    osc.type = 'sine';
    osc.frequency.value = 1760;
    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0, at);
    gain.gain.linearRampToValueAtTime(0.06, at + FADE / 3);
    gain.gain.exponentialRampToValueAtTime(0.0005, at + FADE + 0.04);
    gain.gain.linearRampToValueAtTime(0, at + FADE + 0.06);
    osc.connect(gain).connect(this.master);
    osc.start(at);
    osc.stop(at + FADE + 0.08);
    osc.onended = () => gain.disconnect();
  }
}
