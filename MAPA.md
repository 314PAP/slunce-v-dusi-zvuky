# MAPA.md — Architektura projektu Slunce v duši zvuky

Tento dokument udržuje přehled souborů, tříd a hlavních proměnných aplikace.

## Soubory a moduly

- `index.html` — Vstupní HTML dokument, PWA a iOS meta tagy, bezpečný viewport (`viewport-fit=cover`), favicon `./icon.svg`, načtení písem `Fraunces` a `Plus Jakarta Sans`.
- `metadata.json` — Základní metadata aplikace (`Slunce v duši zvuky`).
- `vite.config.ts` — Konfigurace Vite s relativní cestou `base: './'` (pro GitHub Pages i Vercel) a pluginem `VitePWA` (manifest, ikony, Workbox offline cache).
- `vercel.json` — Konfigurace statického nasazení na Vercel (`dist/`).
- `.github/workflows/deploy-pages.yml` — GitHub Actions workflow pro automatické sestavení a publikování na GitHub Pages.
- `public/icon.svg`, `public/pwa-192x192.png`, `public/pwa-512x512.png`, `public/pwa-maskable-512x512.png`, `public/apple-touch-icon.png` — Vektorová a rastrové PWA ikony se slunečním motivem.

### Jádro logiky (`src/core/`)
- `src/core/types.ts` — Datové typy: `Language`, `SoundChannelId`, `BreathingPhase`, `TimerStatus`, `SoundChannelState`, `SoundMixerState`, `PresetMix`, `BreathingSnapshot`.
- `src/core/i18n.ts` — Kompletní překladový slovník `TRANSLATIONS` (`cs` / `en`) včetně štítků časovače, fází dechu, zvuků, předvoleb a přístupnosti.
- `src/core/meditationLogic.ts` — Čisté výpočetní funkce:
  - Konstanty: `CHANNEL_ORDER`, `TIMER_PRESETS_MINUTES`, `INHALE_SECONDS` (4), `HOLD_SECONDS` (4), `EXHALE_SECONDS` (6), `BREATH_CYCLE_SECONDS` (14), `PRESET_MIXES`, `LANGUAGE_STORAGE_KEY`.
  - Funkce: `createInitialMixerState`, `applyPresetMix`, `getMatchingPresetId`, `getBreathingSnapshot`, `calculateRemainingMs`, `formatTimerClock`, `calculateTimerProgress`, `clampCustomMinutes`, `loadSavedLanguage`, `saveLanguage`.
- `src/core/meditationLogic.test.ts` — Jednotkové testy logiky (`node:test`) spouštěné přes `tsx --test`.

### Zvukový syntezátor (`src/audio/`)
- `src/audio/noiseUtils.ts` — Generátory bezešvých šumových bufferů (`createPinkNoiseBuffer`, `createBrownNoiseBuffer`) a funkce `smoothAudioParam` pro hladké změny hlasitosti bez lupání.
- `src/audio/soundGenerators.ts` — Procedurální Web Audio uzly: `createBreathChannel`, `createRainChannel`, `createSeaChannel`, `createForestChannel`, `createBellsChannel`, `triggerSingingBowlNote`.
- `src/audio/SoundEngine.ts` — Třída `SoundEngine` řídící `AudioContext` (odložená aktivace až po akci uživatele), hlavní hlasitost (`masterGain`), plynulé zapínání/vypínání kanálů (`syncMixer`), synchronizaci s fází dechu (`updateBreathing`) a závěrečný gong (`playCompletionChime`).

### React hooky a komponenty (`src/hooks/`, `src/components/`)
- `src/hooks/useMeditationTimer.ts` — Hook `useMeditationTimer` založený na časových razítkách (`endTimestampRef`) a `visibilitychange` pro přesnost na pozadí.
- `src/hooks/usePWAInstall.ts` — Hooky `usePWAInstall` (zachycení `beforeinstallprompt`, detekce iOS / standalone) a `useOnlineStatus`.
- `src/components/HeaderBar.tsx` — Horní lišta s názvem aplikace, tlačítkem instalace PWA a přepínačem `CZ | EN`.
- `src/components/BreathingSunOrb.tsx` — Středový dýchací sluneční kruh s kruhovým indikátorem časovače, odpočtem a klidným oznámením dokončení.
- `src/components/TimerControls.tsx` — Ovládání časovače (předvolby 5–30 min, vlastní minuty, Spustit/Pozastavit/Resetovat).
- `src/components/PresetMixRow.tsx` — Řádek rychlých kombinací (*Ranní klid*, *Déšť v lese*, *U moře*).
- `src/components/SoundMixerGrid.tsx` — Mřížka 5 zvukových karet s tlačítky přehrávání a posuvníky hlasitosti.
- `src/components/MasterControlBar.tsx` — Hlavní hlasitost, tlačítko *Zastavit vše*, offline indikátor a diskrétní patička `PIPAP DEV`.
- `src/components/IOSInstallModal.tsx` — Modální návod pro instalaci aplikace na iOS Safari.
- `src/App.tsx` — Hlavní komponenta propojující stav jazyka (`language`), mixér (`mixer`), hlavní hlasitost (`masterVolume`), `SoundEngine` (`engineRef`) a časovač (`timer`).
- `src/main.tsx` — Vstupní bod Reactu a registrace PWA service workeru (`registerSW`).
- `src/index.css` — Tailwind CSS v4, východový gradient, `.safe-area-shell`, stylované posuvníky `.sunrise-slider` a podpora `prefers-reduced-motion`.
