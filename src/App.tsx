import { useCallback, useEffect, useRef, useState } from 'react';
import { SoundEngine } from './audio/SoundEngine';
import { BreathingSunOrb } from './components/BreathingSunOrb';
import { HeaderBar } from './components/HeaderBar';
import { IOSInstallModal } from './components/IOSInstallModal';
import { MasterControlBar } from './components/MasterControlBar';
import { PresetMixRow } from './components/PresetMixRow';
import { SoundMixerGrid } from './components/SoundMixerGrid';
import { TimerControls } from './components/TimerControls';
import { TRANSLATIONS } from './core/i18n';
import {
  applyPresetMix,
  CHANNEL_ORDER,
  createInitialMixerState,
  getBreathingSnapshot,
  getMatchingPresetId,
  loadSavedLanguage,
  saveLanguage,
} from './core/meditationLogic';
import { Language, PresetMix, SoundChannelId, SoundMixerState } from './core/types';
import { useMeditationTimer } from './hooks/useMeditationTimer';
import { useOnlineStatus, usePWAInstall } from './hooks/usePWAInstall';

export default function App() {
  const [language, setLanguage] = useState<Language>(() => loadSavedLanguage());
  const [mixer, setMixer] = useState<SoundMixerState>(() => createInitialMixerState());
  const [masterVolume, setMasterVolume] = useState<number>(0.8);
  const [breathElapsedSeconds, setBreathElapsedSeconds] = useState<number>(0);
  const [showIOSGuide, setShowIOSGuide] = useState<boolean>(false);
  const [prefersReducedMotion, setPrefersReducedMotion] = useState<boolean>(false);

  const engineRef = useRef<SoundEngine | null>(null);
  if (!engineRef.current) {
    engineRef.current = new SoundEngine();
  }

  const copy = TRANSLATIONS[language];
  const isOnline = useOnlineStatus();
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();

  const handleTimerComplete = useCallback(() => {
    engineRef.current?.playCompletionChime();
  }, []);

  const timer = useMeditationTimer({
    defaultMinutes: 10,
    onComplete: handleTimerComplete,
  });

  useEffect(() => {
    document.documentElement.lang = language === 'cs' ? 'cs' : 'en';
    saveLanguage(language);
  }, [language]);

  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    setPrefersReducedMotion(mq.matches);
    const onChange = (e: MediaQueryListEvent) => setPrefersReducedMotion(e.matches);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  useEffect(() => {
    return () => {
      engineRef.current?.dispose();
    };
  }, []);

  const isBreathGuiding = mixer.breath.active || timer.status === 'running';
  const breathing = getBreathingSnapshot(breathElapsedSeconds, isBreathGuiding);

  useEffect(() => {
    if (!isBreathGuiding) {
      setBreathElapsedSeconds(0);
      return;
    }

    let rafId = 0;
    const startTs = performance.now();

    const tick = (now: number) => {
      const elapsed = (now - startTs) / 1000;
      setBreathElapsedSeconds(elapsed);
      const snap = getBreathingSnapshot(elapsed, true);
      engineRef.current?.updateBreathing(snap.phase, snap.phaseProgress);
      rafId = window.requestAnimationFrame(tick);
    };

    rafId = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(rafId);
  }, [isBreathGuiding]);

  const syncAudio = useCallback((nextMixer: SoundMixerState, nextMaster: number) => {
    engineRef.current?.syncMixer(nextMixer, nextMaster);
  }, []);

  const handleToggleChannel = useCallback(
    (id: SoundChannelId) => {
      setMixer((prev) => {
        const next: SoundMixerState = {
          ...prev,
          [id]: { ...prev[id], active: !prev[id].active },
        };
        syncAudio(next, masterVolume);
        return next;
      });
    },
    [masterVolume, syncAudio],
  );

  const handleVolumeChange = useCallback(
    (id: SoundChannelId, volume: number) => {
      setMixer((prev) => {
        const next: SoundMixerState = {
          ...prev,
          [id]: { ...prev[id], volume },
        };
        syncAudio(next, masterVolume);
        return next;
      });
    },
    [masterVolume, syncAudio],
  );

  const handleSelectPreset = useCallback(
    (preset: PresetMix) => {
      setMixer((prev) => {
        const next = applyPresetMix(prev, preset);
        syncAudio(next, masterVolume);
        return next;
      });
    },
    [masterVolume, syncAudio],
  );

  const handleMasterVolumeChange = useCallback(
    (volume: number) => {
      setMasterVolume(volume);
      syncAudio(mixer, volume);
    },
    [mixer, syncAudio],
  );

  const handleStopAll = useCallback(() => {
    setMixer((prev) => {
      const next: SoundMixerState = { ...prev };
      for (const id of CHANNEL_ORDER) {
        next[id] = { ...prev[id], active: false };
      }
      syncAudio(next, masterVolume);
      return next;
    });
  }, [masterVolume, syncAudio]);

  const hasActiveSound = CHANNEL_ORDER.some((id) => mixer[id].active);
  const activePresetId = getMatchingPresetId(mixer);

  return (
    <div className="min-h-dvh w-full safe-area-shell relative overflow-x-hidden flex flex-col justify-between">
      {/* Soft non-flickering sunrise atmosphere */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 -z-10 overflow-hidden"
      >
        <div className="absolute -top-[18%] -left-[12%] w-[60vw] h-[60vw] max-w-[680px] max-h-[680px] rounded-full bg-amber-200/45 blur-3xl" />
        <div className="absolute top-[25%] -right-[15%] w-[55vw] h-[55vw] max-w-[620px] max-h-[620px] rounded-full bg-teal-200/40 blur-3xl" />
      </div>

      <HeaderBar
        language={language}
        copy={copy}
        onLanguageChange={setLanguage}
        isInstallable={isInstallable}
        isInstalled={isInstalled}
        isIOS={isIOS}
        onInstallClick={() => void install()}
        onIOSGuideOpen={() => setShowIOSGuide(true)}
      />

      <main className="w-full max-w-6xl mx-auto flex-1 py-4 sm:py-6 grid grid-cols-1 lg:grid-cols-12 gap-5 lg:gap-8 items-start">
        <div className="lg:col-span-5 flex flex-col items-center gap-4">
          <BreathingSunOrb
            breathing={breathing}
            isBreathActive={isBreathGuiding}
            formattedClock={timer.formattedClock}
            timerProgress={timer.progress}
            timerStatus={timer.status}
            copy={copy}
            prefersReducedMotion={prefersReducedMotion}
            onDismissCompletion={timer.dismissCompletion}
            onRestartTimer={timer.startOrResume}
          />

          <TimerControls
            selectedMinutes={timer.selectedMinutes}
            status={timer.status}
            copy={copy}
            onSelectDuration={timer.selectDuration}
            onStartOrResume={timer.startOrResume}
            onPause={timer.pause}
            onReset={timer.reset}
          />
        </div>

        <div className="lg:col-span-7 flex flex-col gap-5">
          <PresetMixRow
            activePresetId={activePresetId}
            copy={copy}
            onSelectPreset={handleSelectPreset}
          />

          <SoundMixerGrid
            mixer={mixer}
            copy={copy}
            onToggleChannel={handleToggleChannel}
            onVolumeChange={handleVolumeChange}
          />

          <MasterControlBar
            masterVolume={masterVolume}
            hasActiveSound={hasActiveSound}
            isOnline={isOnline}
            copy={copy}
            onMasterVolumeChange={handleMasterVolumeChange}
            onStopAll={handleStopAll}
          />
        </div>
      </main>

      <IOSInstallModal
        open={showIOSGuide}
        copy={copy}
        onClose={() => setShowIOSGuide(false)}
      />
    </div>
  );
}
