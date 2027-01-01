import { BreathingPhase } from '../core/types';
import { smoothAudioParam } from './noiseUtils';

export interface ActiveChannelHandle {
  stop: () => void;
  updateBreath?: (phase: BreathingPhase, progress: number) => void;
}

function easeSine(t: number): number {
  const c = Math.max(0, Math.min(1, t));
  return -(Math.cos(Math.PI * c) - 1) / 2;
}

export function createBreathChannel(
  ctx: AudioContext,
  destination: AudioNode,
): ActiveChannelHandle {
  const filter = ctx.createBiquadFilter();
  filter.type = 'lowpass';
  filter.frequency.value = 320;
  filter.Q.value = 0.8;

  const breathGain = ctx.createGain();
  breathGain.gain.value = 0.55;

  filter.connect(breathGain);
  breathGain.connect(destination);

  const oscConfigs = [
    { freq: 136.1, type: 'sine' as OscillatorType, gain: 0.42 },
    { freq: 204.15, type: 'sine' as OscillatorType, gain: 0.18 },
    { freq: 272.2, type: 'triangle' as OscillatorType, gain: 0.09 },
  ];

  const oscs: OscillatorNode[] = [];
  for (const cfg of oscConfigs) {
    const osc = ctx.createOscillator();
    osc.type = cfg.type;
    osc.frequency.value = cfg.freq;
    const g = ctx.createGain();
    g.gain.value = cfg.gain;
    osc.connect(g);
    g.connect(filter);
    osc.start();
    oscs.push(osc);
  }

  return {
    updateBreath(phase: BreathingPhase, progress: number) {
      const now = ctx.currentTime;
      let swell = 0.5;
      if (phase === 'inhale') {
        swell = easeSine(progress);
      } else if (phase === 'hold') {
        swell = 1;
      } else if (phase === 'exhale') {
        swell = 1 - easeSine(progress);
      }
      const targetCutoff = 250 + swell * 390;
      const targetAmp = 0.38 + swell * 0.44;
      smoothAudioParam(filter.frequency, targetCutoff, now, 0.14);
      smoothAudioParam(breathGain.gain, targetAmp, now, 0.14);
    },
    stop() {
      for (const osc of oscs) {
        try {
          osc.stop();
          osc.disconnect();
        } catch {
          // Ignore already stopped nodes
        }
      }
      filter.disconnect();
      breathGain.disconnect();
    },
  };
}

export function createRainChannel(
  ctx: AudioContext,
  destination: AudioNode,
  pinkBuffer: AudioBuffer,
): ActiveChannelHandle {
  const bedSrc = ctx.createBufferSource();
  bedSrc.buffer = pinkBuffer;
  bedSrc.loop = true;

  const bedFilter = ctx.createBiquadFilter();
  bedFilter.type = 'lowpass';
  bedFilter.frequency.value = 1150;

  const bedGain = ctx.createGain();
  bedGain.gain.value = 0.72;

  bedSrc.connect(bedFilter);
  bedFilter.connect(bedGain);
  bedGain.connect(destination);

  const mistSrc = ctx.createBufferSource();
  mistSrc.buffer = pinkBuffer;
  mistSrc.loop = true;

  const mistFilter = ctx.createBiquadFilter();
  mistFilter.type = 'bandpass';
  mistFilter.frequency.value = 3400;
  mistFilter.Q.value = 0.7;

  const mistGain = ctx.createGain();
  mistGain.gain.value = 0.22;

  mistSrc.connect(mistFilter);
  mistFilter.connect(mistGain);
  mistGain.connect(destination);

  const now = ctx.currentTime;
  bedSrc.start(now, 0);
  mistSrc.start(now, 2.3);

  return {
    stop() {
      for (const node of [bedSrc, mistSrc]) {
        try {
          node.stop();
          node.disconnect();
        } catch {
          // Ignore already stopped nodes
        }
      }
      bedFilter.disconnect();
      bedGain.disconnect();
      mistFilter.disconnect();
      mistGain.disconnect();
    },
  };
}

export function createSeaChannel(
  ctx: AudioContext,
  destination: AudioNode,
  brownBuffer: AudioBuffer,
  pinkBuffer: AudioBuffer,
): ActiveChannelHandle {
  const deepSrc = ctx.createBufferSource();
  deepSrc.buffer = brownBuffer;
  deepSrc.loop = true;

  const deepFilter = ctx.createBiquadFilter();
  deepFilter.type = 'lowpass';
  deepFilter.frequency.value = 340;

  const surfSrc = ctx.createBufferSource();
  surfSrc.buffer = pinkBuffer;
  surfSrc.loop = true;

  const surfFilter = ctx.createBiquadFilter();
  surfFilter.type = 'bandpass';
  surfFilter.frequency.value = 680;
  surfFilter.Q.value = 0.55;

  const waveGain = ctx.createGain();
  waveGain.gain.value = 0.52;

  const surfGain = ctx.createGain();
  surfGain.gain.value = 0.34;

  // Slow organic wave LFO (~10.5s period)
  const lfo = ctx.createOscillator();
  lfo.type = 'sine';
  lfo.frequency.value = 0.095;

  const lfoAmpGain = ctx.createGain();
  lfoAmpGain.gain.value = 0.3;

  const lfoFilterGain = ctx.createGain();
  lfoFilterGain.gain.value = 280;

  lfo.connect(lfoAmpGain);
  lfoAmpGain.connect(waveGain.gain);
  lfo.connect(lfoFilterGain);
  lfoFilterGain.connect(surfFilter.frequency);

  deepSrc.connect(deepFilter);
  deepFilter.connect(waveGain);
  surfSrc.connect(surfFilter);
  surfFilter.connect(surfGain);
  surfGain.connect(waveGain);
  waveGain.connect(destination);

  const now = ctx.currentTime;
  deepSrc.start(now, 0);
  surfSrc.start(now, 1.4);
  lfo.start(now);

  return {
    stop() {
      for (const node of [deepSrc, surfSrc, lfo]) {
        try {
          node.stop();
          node.disconnect();
        } catch {
          // Ignore
        }
      }
      deepFilter.disconnect();
      surfFilter.disconnect();
      waveGain.disconnect();
      surfGain.disconnect();
      lfoAmpGain.disconnect();
      lfoFilterGain.disconnect();
    },
  };
}

export function createForestChannel(
  ctx: AudioContext,
  destination: AudioNode,
  pinkBuffer: AudioBuffer,
): ActiveChannelHandle {
  const windSrc = ctx.createBufferSource();
  windSrc.buffer = pinkBuffer;
  windSrc.loop = true;

  const windFilter = ctx.createBiquadFilter();
  windFilter.type = 'bandpass';
  windFilter.frequency.value = 480;
  windFilter.Q.value = 0.9;

  const windGain = ctx.createGain();
  windGain.gain.value = 0.42;

  const windLfo = ctx.createOscillator();
  windLfo.type = 'sine';
  windLfo.frequency.value = 0.13;

  const windLfoDepth = ctx.createGain();
  windLfoDepth.gain.value = 0.18;

  windLfo.connect(windLfoDepth);
  windLfoDepth.connect(windGain.gain);

  windSrc.connect(windFilter);
  windFilter.connect(windGain);
  windGain.connect(destination);

  const now = ctx.currentTime;
  windSrc.start(now, 0.7);
  windLfo.start(now);

  let stopped = false;
  let birdTimer: number | null = null;

  const triggerGentleBird = () => {
    if (stopped || ctx.state !== 'running') return;
    const t0 = ctx.currentTime + 0.05;
    const baseFreq = 2150 + Math.random() * 950;
    const notes = Math.random() > 0.45 ? 2 : 1;

    for (let i = 0; i < notes; i++) {
      const start = t0 + i * 0.18;
      const osc = ctx.createOscillator();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(baseFreq, start);
      osc.frequency.exponentialRampToValueAtTime(
        baseFreq * (1.12 + Math.random() * 0.18),
        start + 0.09,
      );

      const env = ctx.createGain();
      env.gain.setValueAtTime(0.0001, start);
      env.gain.linearRampToValueAtTime(0.075, start + 0.025);
      env.gain.exponentialRampToValueAtTime(0.0001, start + 0.15);

      osc.connect(env);
      env.connect(destination);
      osc.start(start);
      osc.stop(start + 0.17);
    }

    const nextDelay = 3400 + Math.random() * 4800;
    birdTimer = window.setTimeout(triggerGentleBird, nextDelay);
  };

  birdTimer = window.setTimeout(triggerGentleBird, 1200);

  return {
    stop() {
      stopped = true;
      if (birdTimer !== null) {
        window.clearTimeout(birdTimer);
        birdTimer = null;
      }
      for (const node of [windSrc, windLfo]) {
        try {
          node.stop();
          node.disconnect();
        } catch {
          // Ignore
        }
      }
      windFilter.disconnect();
      windGain.disconnect();
      windLfoDepth.disconnect();
    },
  };
}

export function triggerSingingBowlNote(
  ctx: AudioContext,
  destination: AudioNode,
  fundamentalHz: number,
  peakGain = 0.28,
  decaySeconds = 5.4,
  startOffsetSeconds = 0,
): void {
  const start = ctx.currentTime + startOffsetSeconds;
  const partials = [
    { ratio: 1, amp: 1, decay: decaySeconds },
    { ratio: 2.0, amp: 0.36, decay: decaySeconds * 0.72 },
    { ratio: 2.756, amp: 0.18, decay: decaySeconds * 0.5 },
  ];

  for (const p of partials) {
    const osc = ctx.createOscillator();
    osc.type = 'sine';
    osc.frequency.value = fundamentalHz * p.ratio;

    const env = ctx.createGain();
    env.gain.setValueAtTime(0.0001, start);
    env.gain.linearRampToValueAtTime(peakGain * p.amp, start + 0.055);
    env.gain.exponentialRampToValueAtTime(0.0001, start + p.decay);

    osc.connect(env);
    env.connect(destination);
    osc.start(start);
    osc.stop(start + p.decay + 0.1);
  }
}

export function createBellsChannel(
  ctx: AudioContext,
  destination: AudioNode,
): ActiveChannelHandle {
  let stopped = false;
  let bellTimer: number | null = null;
  const notes = [432, 528, 396, 480];
  let idx = 0;

  const scheduleNextChime = (delayMs: number) => {
    bellTimer = window.setTimeout(() => {
      if (stopped || ctx.state !== 'running') return;
      const freq = notes[idx % notes.length];
      idx += 1;
      triggerSingingBowlNote(ctx, destination, freq, 0.26, 5.8, 0.02);
      scheduleNextChime(9500);
    }, delayMs);
  };

  // Gentle initial chime shortly after activation
  scheduleNextChime(180);

  return {
    stop() {
      stopped = true;
      if (bellTimer !== null) {
        window.clearTimeout(bellTimer);
        bellTimer = null;
      }
    },
  };
}
