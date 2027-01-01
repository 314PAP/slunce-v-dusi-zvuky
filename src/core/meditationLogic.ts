import {
  BreathingSnapshot,
  Language,
  PresetMix,
  SoundChannelId,
  SoundMixerState,
} from './types';

export const CHANNEL_ORDER: SoundChannelId[] = ['breath', 'rain', 'sea', 'forest', 'bells'];

export const TIMER_PRESETS_MINUTES = [5, 10, 15, 20, 30] as const;

export const INHALE_SECONDS = 4;
export const HOLD_SECONDS = 4;
export const EXHALE_SECONDS = 6;
export const BREATH_CYCLE_SECONDS = INHALE_SECONDS + HOLD_SECONDS + EXHALE_SECONDS;

export const LANGUAGE_STORAGE_KEY = 'slunce_v_dusi_lang';

export const PRESET_MIXES: PresetMix[] = [
  {
    id: 'morning_calm',
    labelKey: 'morningCalm',
    channels: { breath: 0.7, bells: 0.55 },
  },
  {
    id: 'rain_forest',
    labelKey: 'rainForest',
    channels: { rain: 0.65, forest: 0.6 },
  },
  {
    id: 'by_the_sea',
    labelKey: 'byTheSea',
    channels: { sea: 0.7, breath: 0.55 },
  },
];

export function createInitialMixerState(): SoundMixerState {
  return {
    breath: { id: 'breath', active: false, volume: 0.7 },
    rain: { id: 'rain', active: false, volume: 0.65 },
    sea: { id: 'sea', active: false, volume: 0.7 },
    forest: { id: 'forest', active: false, volume: 0.6 },
    bells: { id: 'bells', active: false, volume: 0.55 },
  };
}

export function applyPresetMix(
  current: SoundMixerState,
  preset: PresetMix,
): SoundMixerState {
  const next: SoundMixerState = { ...current };
  for (const id of CHANNEL_ORDER) {
    const presetVol = preset.channels[id];
    if (typeof presetVol === 'number') {
      next[id] = { id, active: true, volume: presetVol };
    } else {
      next[id] = { ...current[id], active: false };
    }
  }
  return next;
}

export function getMatchingPresetId(mixer: SoundMixerState): string | null {
  for (const preset of PRESET_MIXES) {
    const matches = CHANNEL_ORDER.every((id) => {
      const shouldBeActive = typeof preset.channels[id] === 'number';
      return mixer[id].active === shouldBeActive;
    });
    if (matches) return preset.id;
  }
  return null;
}

function easeInOutSine(t: number): number {
  const clamped = Math.max(0, Math.min(1, t));
  return -(Math.cos(Math.PI * clamped) - 1) / 2;
}

export function getBreathingSnapshot(
  elapsedSeconds: number,
  isBreathGuiding: boolean,
): BreathingSnapshot {
  if (!isBreathGuiding) {
    return {
      phase: 'idle',
      phaseProgress: 0,
      secondsInPhase: 0,
      phaseDurationSeconds: 0,
      orbScale: 1,
    };
  }

  const pos = ((elapsedSeconds % BREATH_CYCLE_SECONDS) + BREATH_CYCLE_SECONDS) % BREATH_CYCLE_SECONDS;
  const minScale = 0.86;
  const maxScale = 1.16;

  if (pos < INHALE_SECONDS) {
    const progress = pos / INHALE_SECONDS;
    return {
      phase: 'inhale',
      phaseProgress: progress,
      secondsInPhase: Math.ceil(INHALE_SECONDS - pos),
      phaseDurationSeconds: INHALE_SECONDS,
      orbScale: minScale + (maxScale - minScale) * easeInOutSine(progress),
    };
  }

  if (pos < INHALE_SECONDS + HOLD_SECONDS) {
    const holdPos = pos - INHALE_SECONDS;
    const progress = holdPos / HOLD_SECONDS;
    return {
      phase: 'hold',
      phaseProgress: progress,
      secondsInPhase: Math.ceil(HOLD_SECONDS - holdPos),
      phaseDurationSeconds: HOLD_SECONDS,
      orbScale: maxScale,
    };
  }

  const exhalePos = pos - INHALE_SECONDS - HOLD_SECONDS;
  const progress = exhalePos / EXHALE_SECONDS;
  return {
    phase: 'exhale',
    phaseProgress: progress,
    secondsInPhase: Math.ceil(EXHALE_SECONDS - exhalePos),
    phaseDurationSeconds: EXHALE_SECONDS,
    orbScale: maxScale - (maxScale - minScale) * easeInOutSine(progress),
  };
}

export function calculateRemainingMs(endTimestampMs: number, nowMs: number): number {
  return Math.max(0, endTimestampMs - nowMs);
}

export function formatTimerClock(totalRemainingMs: number): string {
  const totalSeconds = Math.max(0, Math.ceil(totalRemainingMs / 1000));
  const mins = Math.floor(totalSeconds / 60);
  const secs = totalSeconds % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

export function calculateTimerProgress(totalMs: number, remainingMs: number): number {
  if (totalMs <= 0) return 0;
  const elapsed = Math.max(0, Math.min(totalMs, totalMs - remainingMs));
  return elapsed / totalMs;
}

export function clampCustomMinutes(raw: string): number | null {
  const parsed = Number.parseInt(raw.trim(), 10);
  if (!Number.isFinite(parsed) || parsed < 1) return null;
  return Math.min(180, parsed);
}

export function loadSavedLanguage(): Language {
  try {
    if (typeof window === 'undefined' || !window.localStorage) return 'cs';
    const stored = window.localStorage.getItem(LANGUAGE_STORAGE_KEY);
    return stored === 'en' ? 'en' : 'cs';
  } catch {
    return 'cs';
  }
}

export function saveLanguage(lang: Language): void {
  try {
    if (typeof window !== 'undefined' && window.localStorage) {
      window.localStorage.setItem(LANGUAGE_STORAGE_KEY, lang);
    }
  } catch {
    // Ignore storage quota / privacy mode failures
  }
}
