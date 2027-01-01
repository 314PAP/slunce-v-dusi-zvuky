import React from 'react';
import { CloudRain, Sunrise, Waves } from 'lucide-react';
import { TranslationBundle } from '../core/i18n';
import { PRESET_MIXES } from '../core/meditationLogic';
import { PresetMix } from '../core/types';

interface PresetMixRowProps {
  activePresetId: string | null;
  copy: TranslationBundle;
  onSelectPreset: (preset: PresetMix) => void;
}

const PRESET_ICONS: Record<string, React.FC<{ className?: string }>> = {
  morning_calm: Sunrise,
  rain_forest: CloudRain,
  by_the_sea: Waves,
};

export const PresetMixRow: React.FC<PresetMixRowProps> = ({
  activePresetId,
  copy,
  onSelectPreset,
}) => {
  return (
    <section
      aria-label={copy.presets.sectionTitle}
      className="w-full flex flex-col gap-2.5"
    >
      <h2
        className="font-medium text-stone-900 px-1"
        style={{ fontSize: 'clamp(0.95rem, 1.8vw, 1.08rem)' }}
      >
        {copy.presets.sectionTitle}
      </h2>

      <div className="grid grid-cols-3 gap-2 sm:gap-2.5">
        {PRESET_MIXES.map((preset) => {
          const Icon = PRESET_ICONS[preset.id] || Sunrise;
          const isActive = activePresetId === preset.id;
          const label = copy.presets[preset.labelKey];

          return (
            <button
              key={preset.id}
              type="button"
              onClick={() => onSelectPreset(preset)}
              aria-pressed={isActive}
              aria-label={isActive ? `${label} · ${copy.presets.appliedSuffix}` : label}
              className={`min-h-[48px] px-2.5 sm:px-4 py-2 sm:py-2.5 rounded-2xl border backdrop-blur-xl flex flex-col sm:flex-row items-center justify-center sm:justify-start text-center sm:text-left gap-1 sm:gap-2.5 transition-all focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-700 ${
                isActive
                  ? 'bg-teal-700/90 text-white border-teal-600 shadow-sm'
                  : 'bg-white/60 hover:bg-white/85 text-stone-900 border-white/75 shadow-xs'
              }`}
            >
              <Icon
                className={`w-4 h-4 shrink-0 ${isActive ? 'text-amber-200' : 'text-amber-700'}`}
                aria-hidden="true"
              />
              <span className="text-xs sm:text-sm font-semibold leading-tight">{label}</span>
            </button>
          );
        })}
      </div>
    </section>
  );
};
