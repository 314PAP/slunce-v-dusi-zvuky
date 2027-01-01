import React from 'react';
import { RotateCcw, Sparkles } from 'lucide-react';
import { TranslationBundle } from '../core/i18n';
import { BreathingSnapshot, TimerStatus } from '../core/types';

interface BreathingSunOrbProps {
  breathing: BreathingSnapshot;
  isBreathActive: boolean;
  formattedClock: string;
  timerProgress: number;
  timerStatus: TimerStatus;
  copy: TranslationBundle;
  prefersReducedMotion: boolean;
  onDismissCompletion: () => void;
  onRestartTimer: () => void;
}

export const BreathingSunOrb: React.FC<BreathingSunOrbProps> = ({
  breathing,
  isBreathActive,
  formattedClock,
  timerProgress,
  timerStatus,
  copy,
  prefersReducedMotion,
  onDismissCompletion,
  onRestartTimer,
}) => {
  const radius = 45;
  const circumference = 2 * Math.PI * radius;
  const strokeOffset = circumference * (1 - Math.max(0, Math.min(1, timerProgress)));

  const phaseText =
    breathing.phase === 'inhale'
      ? copy.breathing.inhale
      : breathing.phase === 'hold'
        ? copy.breathing.hold
        : breathing.phase === 'exhale'
          ? copy.breathing.exhale
          : copy.breathing.idle;

  const statusText =
    timerStatus === 'running'
      ? copy.timer.statusRunning
      : timerStatus === 'paused'
        ? copy.timer.statusPaused
        : timerStatus === 'completed'
          ? copy.timer.statusCompleted
          : copy.timer.statusIdle;

  const visualScale = prefersReducedMotion ? 1 : breathing.orbScale;

  return (
    <div className="flex flex-col items-center justify-center w-full py-2 sm:py-4">
      <div
        className="relative flex items-center justify-center w-[min(66vw,290px)] sm:w-[min(50vw,320px)] lg:w-[min(28vw,340px)] aspect-square select-none"
        aria-label={copy.breathing.cycleAria}
        data-testid="sun-orb-container"
      >
        {/* Outer gentle ambient aura */}
        <div
          className="absolute inset-[8%] rounded-full bg-gradient-to-br from-amber-300/45 via-orange-200/35 to-teal-200/35 blur-2xl pointer-events-none transition-transform duration-300 ease-out"
          style={{ transform: `scale(${visualScale})` }}
          aria-hidden="true"
        />

        {/* SVG progress ring around the sun orb */}
        <svg
          className="absolute inset-0 w-full h-full -rotate-90 pointer-events-none"
          viewBox="0 0 100 100"
          aria-hidden="true"
        >
          <circle
            cx="50"
            cy="50"
            r={radius}
            fill="none"
            stroke="rgba(255,255,255,0.55)"
            strokeWidth="2.4"
          />
          <circle
            cx="50"
            cy="50"
            r={radius}
            fill="none"
            stroke="#0f766e"
            strokeWidth="2.8"
            strokeLinecap="round"
            strokeDasharray={circumference}
            strokeDashoffset={strokeOffset}
            className="transition-[stroke-dashoffset] duration-300 ease-out"
          />
        </svg>

        {/* Breathing sun disc */}
        <div
          className="relative w-[72%] h-[72%] rounded-full bg-gradient-to-b from-amber-100/95 via-amber-200/90 to-orange-200/85 border border-white/85 shadow-[0_12px_40px_rgba(217,119,6,0.22)] flex flex-col items-center justify-center text-center px-4 transition-transform duration-200 ease-out"
          style={{ transform: `scale(${visualScale})` }}
        >
          <span
            className="font-medium text-teal-900 tracking-wide"
            style={{ fontSize: 'clamp(0.8rem, 1.8vw, 0.95rem)' }}
          >
            {isBreathActive
              ? `${phaseText} · ${breathing.secondsInPhase}s`
              : phaseText}
          </span>

          <div
            className="font-serif font-semibold text-stone-900 tabular-nums leading-none my-1.5"
            style={{ fontSize: 'clamp(2.15rem, 6vw, 3.25rem)' }}
            aria-live="off"
            data-testid="timer-countdown"
          >
            {formattedClock}
          </div>

          <span
            className="text-stone-700/85"
            style={{ fontSize: 'clamp(0.72rem, 1.4vw, 0.82rem)' }}
          >
            {isBreathActive ? copy.breathing.cycleHint : statusText}
          </span>
        </div>
      </div>

      {timerStatus === 'completed' && (
        <div
          role="status"
          aria-live="polite"
          data-testid="completion-banner"
          className="mt-4 w-full max-w-md rounded-2xl bg-white/75 backdrop-blur-xl border border-white/85 p-4 shadow-sm text-center"
        >
          <div className="flex items-center justify-center gap-2 text-teal-800 font-semibold mb-1">
            <Sparkles className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span style={{ fontSize: 'clamp(0.95rem, 1.8vw, 1.05rem)' }}>
              {copy.timer.completionTitle}
            </span>
          </div>
          <p
            className="text-stone-700 mb-3"
            style={{ fontSize: 'clamp(0.82rem, 1.5vw, 0.9rem)' }}
          >
            {copy.timer.completionBody}
          </p>
          <div className="flex items-center justify-center gap-2">
            <button
              type="button"
              onClick={onRestartTimer}
              className="min-h-[44px] px-4 py-2 rounded-xl bg-teal-700 hover:bg-teal-800 text-white text-sm font-medium inline-flex items-center gap-2 transition-colors whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-700"
            >
              <RotateCcw className="w-4 h-4" aria-hidden="true" />
              {copy.timer.completionRestart}
            </button>
            <button
              type="button"
              onClick={onDismissCompletion}
              className="min-h-[44px] px-4 py-2 rounded-xl bg-white/70 hover:bg-white text-stone-800 border border-stone-300/60 text-sm font-medium transition-colors whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-700"
            >
              {copy.timer.completionDismiss}
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
