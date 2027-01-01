import React from 'react';
import { Bell, CloudRain, Pause, Play, Trees, Waves, Wind } from 'lucide-react';
import { TranslationBundle } from '../core/i18n';
import { CHANNEL_ORDER } from '../core/meditationLogic';
import { SoundChannelId, SoundMixerState } from '../core/types';

interface SoundMixerGridProps {
  mixer: SoundMixerState;
  copy: TranslationBundle;
  onToggleChannel: (id: SoundChannelId) => void;
  onVolumeChange: (id: SoundChannelId, volume: number) => void;
}

const CHANNEL_ICONS: Record<SoundChannelId, React.FC<{ className?: string }>> = {
  breath: Wind,
  rain: CloudRain,
  sea: Waves,
  forest: Trees,
  bells: Bell,
};

export const SoundMixerGrid: React.FC<SoundMixerGridProps> = ({
  mixer,
  copy,
  onToggleChannel,
  onVolumeChange,
}) => {
  const activeCount = CHANNEL_ORDER.filter((id) => mixer[id].active).length;

  return (
    <section
      aria-label={copy.mixer.sectionTitle}
      className="w-full flex flex-col gap-3"
    >
      <div className="flex items-baseline justify-between gap-2 px-1">
        <h2
          className="font-medium text-stone-900"
          style={{ fontSize: 'clamp(0.95rem, 1.8vw, 1.08rem)' }}
        >
          {copy.mixer.sectionTitle}
        </h2>
        <span className="text-xs font-medium text-stone-700/80">
          {activeCount > 0 ? copy.mixer.activeCount(activeCount) : copy.mixer.noneActive}
        </span>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        {CHANNEL_ORDER.map((id, index) => {
          const channel = mixer[id];
          const Icon = CHANNEL_ICONS[id];
          const chCopy = copy.channels[id];
          const pct = Math.round(channel.volume * 100);
          const spanLastOnDesktop = index === CHANNEL_ORDER.length - 1 ? 'sm:col-span-2' : '';

          return (
            <div
              key={id}
              data-testid={`sound-card-${id}`}
              data-active={channel.active ? 'true' : 'false'}
              className={`rounded-3xl p-4 backdrop-blur-xl border transition-all flex flex-col gap-3 ${spanLastOnDesktop} ${
                channel.active
                  ? 'bg-white/78 border-amber-500/45 shadow-[0_10px_28px_rgba(180,83,9,0.10)]'
                  : 'bg-white/55 border-white/75 shadow-[0_6px_24px_rgba(120,74,36,0.05)]'
              }`}
            >
              <div className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-3 min-w-0">
                  <div
                    className={`w-11 h-11 rounded-2xl flex items-center justify-center shrink-0 transition-colors ${
                      channel.active
                        ? 'bg-amber-600 text-white'
                        : 'bg-amber-100/85 text-amber-800'
                    }`}
                    aria-hidden="true"
                  >
                    <Icon className="w-5 h-5" />
                  </div>
                  <div className="min-w-0">
                    <h3
                      className="font-semibold text-stone-900 truncate"
                      style={{ fontSize: 'clamp(0.95rem, 1.7vw, 1.05rem)' }}
                    >
                      {chCopy.name}
                    </h3>
                    <p className="text-xs text-stone-700/85 leading-snug">{chCopy.subtitle}</p>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => onToggleChannel(id)}
                  aria-pressed={channel.active}
                  aria-label={`${channel.active ? copy.mixer.pause : copy.mixer.play}: ${chCopy.name}`}
                  className={`min-h-[44px] min-w-[44px] px-3.5 rounded-2xl font-medium text-xs sm:text-sm inline-flex items-center justify-center gap-1.5 transition-colors shrink-0 whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-700 ${
                    channel.active
                      ? 'bg-teal-700 hover:bg-teal-800 text-white'
                      : 'bg-white/80 hover:bg-white text-stone-800 border border-stone-200/80'
                  }`}
                >
                  {channel.active ? (
                    <Pause className="w-4 h-4" aria-hidden="true" />
                  ) : (
                    <Play className="w-4 h-4" aria-hidden="true" />
                  )}
                </button>
              </div>

              <div className="flex items-center gap-3">
                <label htmlFor={`volume-${id}`} className="sr-only">
                  {copy.mixer.volumeFor} {chCopy.name}
                </label>
                <input
                  id={`volume-${id}`}
                  type="range"
                  min={0}
                  max={100}
                  step={1}
                  value={pct}
                  aria-label={`${copy.mixer.volumeFor} ${chCopy.name}`}
                  onChange={(e) => onVolumeChange(id, Number(e.target.value) / 100)}
                  className="sunrise-slider w-full h-7 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-700"
                />
                <span className="text-xs font-semibold text-stone-700 tabular-nums w-10 text-right shrink-0">
                  {pct}%
                </span>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
};
