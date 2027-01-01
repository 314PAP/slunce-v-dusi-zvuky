import React, { useState } from 'react';
import { Pause, Play, RotateCcw } from 'lucide-react';
import { TranslationBundle } from '../core/i18n';
import { clampCustomMinutes, TIMER_PRESETS_MINUTES } from '../core/meditationLogic';
import { TimerStatus } from '../core/types';

interface TimerControlsProps {
  selectedMinutes: number;
  status: TimerStatus;
  copy: TranslationBundle;
  onSelectDuration: (minutes: number) => void;
  onStartOrResume: () => void;
  onPause: () => void;
  onReset: () => void;
}

export const TimerControls: React.FC<TimerControlsProps> = ({
  selectedMinutes,
  status,
  copy,
  onSelectDuration,
  onStartOrResume,
  onPause,
  onReset,
}) => {
  const [customValue, setCustomValue] = useState('');

  const handleCustomSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const valid = clampCustomMinutes(customValue);
    if (valid !== null) {
      onSelectDuration(valid);
      setCustomValue('');
    }
  };

  return (
    <section
      aria-label={copy.timer.sectionTitle}
      className="w-full rounded-3xl bg-white/58 backdrop-blur-xl border border-white/75 shadow-[0_8px_30px_rgba(120,74,36,0.07)] p-4 sm:p-5 flex flex-col gap-4"
    >
      <div className="flex items-center justify-between gap-2">
        <h2
          className="font-medium text-stone-900"
          style={{ fontSize: 'clamp(0.95rem, 1.8vw, 1.08rem)' }}
        >
          {copy.timer.sectionTitle}
        </h2>
        <span className="text-xs font-medium text-stone-700/80 tabular-nums">
          {selectedMinutes} {copy.timer.minuteShort}
        </span>
      </div>

      {/* Duration presets */}
      <div
        role="group"
        aria-label={copy.timer.presetsAria}
        className="grid grid-cols-5 gap-1.5 sm:gap-2"
      >
        {TIMER_PRESETS_MINUTES.map((mins) => {
          const isSelected = selectedMinutes === mins;
          return (
            <button
              key={mins}
              type="button"
              onClick={() => onSelectDuration(mins)}
              aria-pressed={isSelected}
              className={`min-h-[44px] rounded-xl text-xs sm:text-sm font-semibold tabular-nums transition-colors whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-700 ${
                isSelected
                  ? 'bg-teal-700 text-white shadow-xs'
                  : 'bg-white/65 hover:bg-white/90 text-stone-800 border border-white/75'
              }`}
            >
              {mins} {copy.timer.minuteShort}
            </button>
          );
        })}
      </div>

      {/* Custom duration form */}
      <form onSubmit={handleCustomSubmit} className="flex items-center gap-2">
        <label htmlFor="custom-minutes-input" className="sr-only">
          {copy.timer.customLabel}
        </label>
        <input
          id="custom-minutes-input"
          type="number"
          inputMode="numeric"
          min={1}
          max={180}
          value={customValue}
          onChange={(e) => setCustomValue(e.target.value)}
          placeholder={copy.timer.customPlaceholder}
          aria-label={copy.timer.customLabel}
          className="min-h-[44px] w-full rounded-xl bg-white/70 border border-white/80 px-3.5 text-sm text-stone-900 placeholder:text-stone-500 tabular-nums focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-700"
        />
        <button
          type="submit"
          className="min-h-[44px] px-4 rounded-xl bg-white/75 hover:bg-white text-stone-800 border border-white/80 text-sm font-medium transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-700"
        >
          {copy.timer.applyCustom}
        </button>
      </form>

      {/* Primary Start/Pause & Reset row */}
      <div className="flex items-center gap-2.5">
        {status === 'running' ? (
          <button
            type="button"
            onClick={onPause}
            className="flex-1 min-h-[48px] px-5 rounded-2xl bg-amber-600 hover:bg-amber-700 text-white font-semibold text-sm sm:text-base inline-flex items-center justify-center gap-2 shadow-sm transition-colors whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-700"
          >
            <Pause className="w-4 h-4" aria-hidden="true" />
            {copy.timer.pause}
          </button>
        ) : (
          <button
            type="button"
            onClick={onStartOrResume}
            className="flex-1 min-h-[48px] px-5 rounded-2xl bg-teal-700 hover:bg-teal-800 text-white font-semibold text-sm sm:text-base inline-flex items-center justify-center gap-2 shadow-sm transition-colors whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-700"
          >
            <Play className="w-4 h-4" aria-hidden="true" />
            {status === 'paused' ? copy.timer.resume : copy.timer.start}
          </button>
        )}

        <button
          type="button"
          onClick={onReset}
          aria-label={copy.timer.reset}
          className="min-h-[48px] min-w-[48px] px-4 rounded-2xl bg-white/70 hover:bg-white/95 text-stone-800 border border-white/80 font-medium text-sm inline-flex items-center justify-center gap-2 transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-700"
        >
          <RotateCcw className="w-4 h-4" aria-hidden="true" />
          <span className="hidden sm:inline">{copy.timer.reset}</span>
        </button>
      </div>
    </section>
  );
};
