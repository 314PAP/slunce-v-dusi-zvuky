import { Language, SoundChannelId } from './types';

export interface ChannelCopy {
  name: string;
  subtitle: string;
}

export interface TranslationBundle {
  appTitle: string;
  appSubtitle: string;
  brandCredit: string;
  languageLabel: string;
  switchToCs: string;
  switchToEn: string;
  breathing: {
    inhale: string;
    hold: string;
    exhale: string;
    idle: string;
    cycleHint: string;
    cycleAria: string;
  };
  timer: {
    sectionTitle: string;
    presetsAria: string;
    minuteShort: string;
    customLabel: string;
    customPlaceholder: string;
    applyCustom: string;
    start: string;
    pause: string;
    resume: string;
    reset: string;
    statusIdle: string;
    statusRunning: string;
    statusPaused: string;
    statusCompleted: string;
    completionTitle: string;
    completionBody: string;
    completionDismiss: string;
    completionRestart: string;
  };
  presets: {
    sectionTitle: string;
    morningCalm: string;
    rainForest: string;
    byTheSea: string;
    appliedSuffix: string;
  };
  mixer: {
    sectionTitle: string;
    masterVolume: string;
    stopAll: string;
    play: string;
    pause: string;
    volumeFor: string;
    activeCount: (count: number) => string;
    noneActive: string;
  };
  channels: Record<SoundChannelId, ChannelCopy>;
  pwa: {
    installApp: string;
    installIOS: string;
    iosTitle: string;
    iosStep1: string;
    iosStep2: string;
    close: string;
    offlineBadge: string;
  };
}

export const TRANSLATIONS: Record<Language, TranslationBundle> = {
  cs: {
    appTitle: 'Slunce v duši zvuky',
    appSubtitle: 'Klidný prostor pro dech a ticho',
    brandCredit: 'PIPAP DEV',
    languageLabel: 'Výběr jazyka',
    switchToCs: 'Přepnout aplikaci do češtiny',
    switchToEn: 'Přepnout aplikaci do angličtiny',
    breathing: {
      inhale: 'Nádech',
      hold: 'Zadržet',
      exhale: 'Výdech',
      idle: 'Klidný dech',
      cycleHint: 'Cyklus 4 · 4 · 6 s',
      cycleAria: 'Průvodce dýcháním: Nádech 4 sekundy, Zadržet 4 sekundy, Výdech 6 sekund',
    },
    timer: {
      sectionTitle: 'Časovač meditace',
      presetsAria: 'Předvolby délky meditace',
      minuteShort: 'min',
      customLabel: 'Vlastní minuty',
      customPlaceholder: 'Min',
      applyCustom: 'Nastavit',
      start: 'Spustit',
      pause: 'Pozastavit',
      resume: 'Pokračovat',
      reset: 'Resetovat',
      statusIdle: 'Připraveno ke klidu',
      statusRunning: 'Meditace běží',
      statusPaused: 'Pozastaveno',
      statusCompleted: 'Meditace dokončena',
      completionTitle: 'Čas klidu je u konce',
      completionBody: 'Dopřejte si ještě jeden tichý nádech, než se vrátíte ke svému dni.',
      completionDismiss: 'Zavřít',
      completionRestart: 'Opakovat',
    },
    presets: {
      sectionTitle: 'Rychlé kombinace',
      morningCalm: 'Ranní klid',
      rainForest: 'Déšť v lese',
      byTheSea: 'U moře',
      appliedSuffix: 'aktivní',
    },
    mixer: {
      sectionTitle: 'Zvuková krajina',
      masterVolume: 'Celková hlasitost',
      stopAll: 'Zastavit vše',
      play: 'Spustit zvuk',
      pause: 'Ztlumit zvuk',
      volumeFor: 'Hlasitost zvuku',
      activeCount: (count: number) =>
        count === 1 ? '1 aktivní zvuk' : count >= 2 && count <= 4 ? `${count} aktivní zvuky` : `${count} aktivních zvuků`,
      noneActive: 'Ticho · vyberte zvuk',
    },
    channels: {
      breath: {
        name: 'Dech',
        subtitle: 'Tón sladěný s dechem 4-4-6',
      },
      rain: {
        name: 'Déšť',
        subtitle: 'Měkký déšť na listí',
      },
      sea: {
        name: 'Moře',
        subtitle: 'Pomalé vlny příboje',
      },
      forest: {
        name: 'Les',
        subtitle: 'Vítr v listí a zpěv ptáků',
      },
      bells: {
        name: 'Zvony',
        subtitle: 'Tibetská mísa v intervalech',
      },
    },
    pwa: {
      installApp: 'Nainstalovat aplikaci',
      installIOS: 'Přidat na plochu',
      iosTitle: 'Přidat na plochu iPhonu nebo iPadu',
      iosStep1: '1. Klepněte na ikonu Sdílet v liště prohlížeče Safari.',
      iosStep2: '2. Sjeďte dolů a zvolte Přidat na plochu.',
      close: 'Zavřít',
      offlineBadge: 'Offline režim · zvuky fungují plně bez sítě',
    },
  },
  en: {
    appTitle: 'Sun in the Soul Sounds',
    appSubtitle: 'A serene sanctuary for breath and stillness',
    brandCredit: 'PIPAP DEV',
    languageLabel: 'Language selection',
    switchToCs: 'Switch application to Czech',
    switchToEn: 'Switch application to English',
    breathing: {
      inhale: 'Inhale',
      hold: 'Hold',
      exhale: 'Exhale',
      idle: 'Calm breath',
      cycleHint: '4 · 4 · 6 s cycle',
      cycleAria: 'Breathing guide: Inhale 4 seconds, Hold 4 seconds, Exhale 6 seconds',
    },
    timer: {
      sectionTitle: 'Meditation Timer',
      presetsAria: 'Meditation duration presets',
      minuteShort: 'min',
      customLabel: 'Custom minutes',
      customPlaceholder: 'Min',
      applyCustom: 'Set',
      start: 'Start',
      pause: 'Pause',
      resume: 'Resume',
      reset: 'Reset',
      statusIdle: 'Ready for stillness',
      statusRunning: 'Session in progress',
      statusPaused: 'Paused',
      statusCompleted: 'Session complete',
      completionTitle: 'Your quiet session is complete',
      completionBody: 'Take one unhurried breath before gently returning to your day.',
      completionDismiss: 'Dismiss',
      completionRestart: 'Repeat',
    },
    presets: {
      sectionTitle: 'Quick Mixes',
      morningCalm: 'Morning calm',
      rainForest: 'Rain in forest',
      byTheSea: 'By the sea',
      appliedSuffix: 'active',
    },
    mixer: {
      sectionTitle: 'Soundscape Mixer',
      masterVolume: 'Master volume',
      stopAll: 'Stop all',
      play: 'Play sound',
      pause: 'Pause sound',
      volumeFor: 'Volume for',
      activeCount: (count: number) => (count === 1 ? '1 active sound' : `${count} active sounds`),
      noneActive: 'Silence · choose a sound',
    },
    channels: {
      breath: {
        name: 'Breath',
        subtitle: 'Warm pad synced to 4-4-6',
      },
      rain: {
        name: 'Rain',
        subtitle: 'Soft steady rainfall',
      },
      sea: {
        name: 'Sea',
        subtitle: 'Slow swelling ocean waves',
      },
      forest: {
        name: 'Forest',
        subtitle: 'Canopy breeze and birdsong',
      },
      bells: {
        name: 'Bells',
        subtitle: 'Singing-bowl periodic chimes',
      },
    },
    pwa: {
      installApp: 'Install App',
      installIOS: 'Add to Home',
      iosTitle: 'Install on iPhone or iPad',
      iosStep1: '1. Tap the Share button in the Safari toolbar.',
      iosStep2: '2. Scroll down and tap Add to Home Screen.',
      close: 'Close',
      offlineBadge: 'Offline mode · all sounds work without network',
    },
  },
};
