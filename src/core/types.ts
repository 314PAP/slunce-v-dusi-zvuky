export type Language = 'cs' | 'en';

export type SoundChannelId = 'breath' | 'rain' | 'sea' | 'forest' | 'bells';

export type BreathingPhase = 'idle' | 'inhale' | 'hold' | 'exhale';

export type TimerStatus = 'idle' | 'running' | 'paused' | 'completed';

export interface SoundChannelState {
  id: SoundChannelId;
  active: boolean;
  volume: number; // 0 to 1
}

export type SoundMixerState = Record<SoundChannelId, SoundChannelState>;

export interface PresetMix {
  id: string;
  labelKey: 'morningCalm' | 'rainForest' | 'byTheSea';
  channels: Partial<Record<SoundChannelId, number>>;
}

export interface BreathingSnapshot {
  phase: BreathingPhase;
  phaseProgress: number; // 0..1 within current phase
  secondsInPhase: number;
  phaseDurationSeconds: number;
  orbScale: number; // smooth scale multiplier (0.86 .. 1.16)
}
