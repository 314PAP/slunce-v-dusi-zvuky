import React from 'react';
import { Square, Volume2, WifiOff } from 'lucide-react';
import { TranslationBundle } from '../core/i18n';

interface MasterControlBarProps {
  masterVolume: number;
  hasActiveSound: boolean;
  isOnline: boolean;
  copy: TranslationBundle;
  onMasterVolumeChange: (volume: number) => void;
  onStopAll: () => void;
}

export const MasterControlBar: React.FC<MasterControlBarProps> = ({
  masterVolume,
  hasActiveSound,
  isOnline,
  copy,
  onMasterVolumeChange,
  onStopAll,
}) => {
  const pct = Math.round(masterVolume * 100);

  return (
    <div className="w-full flex flex-col gap-3">
      <div className="w-full rounded-3xl bg-white/62 backdrop-blur-xl border border-white/78 shadow-[0_8px_28px_rgba(120,74,36,0.06)] p-4 flex flex-col sm:flex-row sm:items-center gap-3.5 sm:gap-4">
        <div className="flex items-center gap-3 flex-1 min-w-0">
          <Volume2 className="w-5 h-5 text-teal-800 shrink-0" aria-hidden="true" />
          <label
            htmlFor="master-volume-slider"
            className="text-sm font-medium text-stone-900 whitespace-nowrap shrink-0"
          >
            {copy.mixer.masterVolume}
          </label>
          <input
            id="master-volume-slider"
            type="range"
            min={0}
            max={100}
            step={1}
            value={pct}
            aria-label={copy.mixer.masterVolume}
            onChange={(e) => onMasterVolumeChange(Number(e.target.value) / 100)}
            className="sunrise-slider w-full h-7 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-700"
          />
          <span className="text-xs font-semibold text-stone-800 tabular-nums w-10 text-right shrink-0">
            {pct}%
          </span>
        </div>

        <button
          type="button"
          onClick={onStopAll}
          disabled={!hasActiveSound}
          className={`min-h-[44px] px-4 py-2 rounded-2xl text-sm font-semibold inline-flex items-center justify-center gap-2 transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-700 ${
            hasActiveSound
              ? 'bg-stone-800 hover:bg-stone-900 text-white shadow-xs'
              : 'bg-white/50 text-stone-500 border border-white/60 cursor-not-allowed'
          }`}
        >
          <Square className="w-3.5 h-3.5 fill-current" aria-hidden="true" />
          {copy.mixer.stopAll}
        </button>
      </div>

      <footer className="w-full flex flex-wrap items-center justify-between gap-2 px-2 pt-1 text-xs text-stone-700/80">
        <span>
          {copy.brandCredit} · {copy.appTitle}
        </span>

        {!isOnline && (
          <span className="inline-flex items-center gap-1.5 text-teal-900 font-medium">
            <WifiOff className="w-3.5 h-3.5" aria-hidden="true" />
            {copy.pwa.offlineBadge}
          </span>
        )}
      </footer>
    </div>
  );
};
