import { BreathingPhase, SoundChannelId, SoundMixerState } from '../core/types';
import {
  createBrownNoiseBuffer,
  createPinkNoiseBuffer,
  smoothAudioParam,
} from './noiseUtils';
import {
  ActiveChannelHandle,
  createBellsChannel,
  createBreathChannel,
  createForestChannel,
  createRainChannel,
  createSeaChannel,
  triggerSingingBowlNote,
} from './soundGenerators';

interface ChannelSlot {
  gain: GainNode;
  handle: ActiveChannelHandle | null;
  stopTimeoutId: number | null;
}

export class SoundEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private pinkBuffer: AudioBuffer | null = null;
  private brownBuffer: AudioBuffer | null = null;
  private slots: Partial<Record<SoundChannelId, ChannelSlot>> = {};
  private masterVolume = 0.8;

  private ensureContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return null;

    if (!this.ctx) {
      this.ctx = new AudioCtx();
      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.value = this.masterVolume;
      this.masterGain.connect(this.ctx.destination);
      this.pinkBuffer = createPinkNoiseBuffer(this.ctx, 6);
      this.brownBuffer = createBrownNoiseBuffer(this.ctx, 8);
    }

    if (this.ctx.state === 'suspended') {
      void this.ctx.resume();
    }
    return this.ctx;
  }

  private getOrCreateSlot(id: SoundChannelId, ctx: AudioContext): ChannelSlot {
    const existing = this.slots[id];
    if (existing) return existing;

    const gain = ctx.createGain();
    gain.gain.value = 0.0001;
    if (this.masterGain) {
      gain.connect(this.masterGain);
    }
    const slot: ChannelSlot = {
      gain,
      handle: null,
      stopTimeoutId: null,
    };
    this.slots[id] = slot;
    return slot;
  }

  private spawnHandle(id: SoundChannelId, ctx: AudioContext, dest: AudioNode): ActiveChannelHandle {
    switch (id) {
      case 'breath':
        return createBreathChannel(ctx, dest);
      case 'rain':
        return createRainChannel(ctx, dest, this.pinkBuffer!);
      case 'sea':
        return createSeaChannel(ctx, dest, this.brownBuffer!, this.pinkBuffer!);
      case 'forest':
        return createForestChannel(ctx, dest, this.pinkBuffer!);
      case 'bells':
        return createBellsChannel(ctx, dest);
    }
  }

  public syncMixer(mixer: SoundMixerState, masterVolume: number): void {
    this.masterVolume = masterVolume;
    const anyActive = Object.values(mixer).some((ch) => ch.active);

    if (!this.ctx && !anyActive) {
      return;
    }

    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain) return;

    const now = ctx.currentTime;
    smoothAudioParam(this.masterGain.gain, masterVolume, now, 0.06);

    (Object.keys(mixer) as SoundChannelId[]).forEach((id) => {
      const ch = mixer[id];
      const slot = this.getOrCreateSlot(id, ctx);

      if (ch.active) {
        if (slot.stopTimeoutId !== null) {
          window.clearTimeout(slot.stopTimeoutId);
          slot.stopTimeoutId = null;
        }
        if (!slot.handle) {
          slot.gain.gain.setValueAtTime(0.0001, now);
          slot.handle = this.spawnHandle(id, ctx, slot.gain);
        }
        smoothAudioParam(slot.gain.gain, Math.max(0.0001, ch.volume), now, 0.14);
      } else if (slot.handle) {
        smoothAudioParam(slot.gain.gain, 0.0001, now, 0.1);
        if (slot.stopTimeoutId === null) {
          slot.stopTimeoutId = window.setTimeout(() => {
            slot.handle?.stop();
            slot.handle = null;
            slot.stopTimeoutId = null;
          }, 420);
        }
      }
    });
  }

  public updateBreathing(phase: BreathingPhase, progress: number): void {
    const breathSlot = this.slots.breath;
    if (breathSlot?.handle?.updateBreath) {
      breathSlot.handle.updateBreath(phase, progress);
    }
  }

  public playCompletionChime(): void {
    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain) return;
    triggerSingingBowlNote(ctx, this.masterGain, 528, 0.3, 6.2, 0.03);
    triggerSingingBowlNote(ctx, this.masterGain, 660, 0.22, 6.5, 1.15);
  }

  public dispose(): void {
    (Object.keys(this.slots) as SoundChannelId[]).forEach((id) => {
      const slot = this.slots[id];
      if (!slot) return;
      if (slot.stopTimeoutId !== null) {
        window.clearTimeout(slot.stopTimeoutId);
      }
      slot.handle?.stop();
      slot.gain.disconnect();
    });
    this.slots = {};
    if (this.ctx) {
      void this.ctx.close();
      this.ctx = null;
      this.masterGain = null;
    }
  }
}
