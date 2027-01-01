import { useCallback, useEffect, useRef, useState } from 'react';
import {
  calculateRemainingMs,
  calculateTimerProgress,
  formatTimerClock,
} from '../core/meditationLogic';
import { TimerStatus } from '../core/types';

interface UseMeditationTimerOptions {
  defaultMinutes?: number;
  onComplete: () => void;
}

export function useMeditationTimer({
  defaultMinutes = 10,
  onComplete,
}: UseMeditationTimerOptions) {
  const [selectedMinutes, setSelectedMinutes] = useState<number>(defaultMinutes);
  const [status, setStatus] = useState<TimerStatus>('idle');
  const [remainingMs, setRemainingMs] = useState<number>(defaultMinutes * 60 * 1000);

  const totalMs = selectedMinutes * 60 * 1000;
  const endTimestampRef = useRef<number | null>(null);
  const onCompleteRef = useRef(onComplete);
  onCompleteRef.current = onComplete;

  const syncFromClock = useCallback(() => {
    if (endTimestampRef.current === null) return;
    const nextRemaining = calculateRemainingMs(endTimestampRef.current, Date.now());
    setRemainingMs(nextRemaining);
    if (nextRemaining <= 0) {
      endTimestampRef.current = null;
      setStatus('completed');
      onCompleteRef.current();
    }
  }, []);

  useEffect(() => {
    if (status !== 'running') return;

    const intervalId = window.setInterval(syncFromClock, 250);
    const handleVisibility = () => {
      if (document.visibilityState === 'visible') {
        syncFromClock();
      }
    };
    document.addEventListener('visibilitychange', handleVisibility);

    return () => {
      window.clearInterval(intervalId);
      document.removeEventListener('visibilitychange', handleVisibility);
    };
  }, [status, syncFromClock]);

  const selectDuration = useCallback((minutes: number) => {
    const safeMinutes = Math.max(1, Math.min(180, minutes));
    endTimestampRef.current = null;
    setSelectedMinutes(safeMinutes);
    setRemainingMs(safeMinutes * 60 * 1000);
    setStatus('idle');
  }, []);

  const startOrResume = useCallback(() => {
    const baseMs = status === 'paused' ? remainingMs : selectedMinutes * 60 * 1000;
    const duration = baseMs > 0 ? baseMs : selectedMinutes * 60 * 1000;
    endTimestampRef.current = Date.now() + duration;
    setRemainingMs(duration);
    setStatus('running');
  }, [remainingMs, selectedMinutes, status]);

  const pause = useCallback(() => {
    if (status !== 'running' || endTimestampRef.current === null) return;
    const left = calculateRemainingMs(endTimestampRef.current, Date.now());
    endTimestampRef.current = null;
    setRemainingMs(left);
    setStatus('paused');
  }, [status]);

  const reset = useCallback(() => {
    endTimestampRef.current = null;
    setRemainingMs(selectedMinutes * 60 * 1000);
    setStatus('idle');
  }, [selectedMinutes]);

  const dismissCompletion = useCallback(() => {
    endTimestampRef.current = null;
    setRemainingMs(selectedMinutes * 60 * 1000);
    setStatus('idle');
  }, [selectedMinutes]);

  return {
    selectedMinutes,
    status,
    remainingMs,
    formattedClock: formatTimerClock(remainingMs),
    progress: calculateTimerProgress(totalMs, remainingMs),
    selectDuration,
    startOrResume,
    pause,
    reset,
    dismissCompletion,
  };
}
