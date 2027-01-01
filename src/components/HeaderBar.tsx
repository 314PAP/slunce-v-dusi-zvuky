import React from 'react';
import { Download, Sun } from 'lucide-react';
import { TranslationBundle } from '../core/i18n';
import { Language } from '../core/types';

interface HeaderBarProps {
  language: Language;
  copy: TranslationBundle;
  onLanguageChange: (lang: Language) => void;
  isInstallable: boolean;
  isInstalled: boolean;
  isIOS: boolean;
  onInstallClick: () => void;
  onIOSGuideOpen: () => void;
}

export const HeaderBar: React.FC<HeaderBarProps> = ({
  language,
  copy,
  onLanguageChange,
  isInstallable,
  isInstalled,
  isIOS,
  onInstallClick,
  onIOSGuideOpen,
}) => {
  return (
    <header className="w-full max-w-6xl mx-auto flex items-center justify-between gap-4 pb-3 sm:pb-4 border-b border-amber-900/10">
      <div className="flex items-center gap-3 min-w-0">
        <div
          className="w-10 h-10 sm:w-11 sm:h-11 rounded-2xl bg-gradient-to-br from-amber-200 via-orange-200 to-teal-100 border border-white/80 shadow-sm flex items-center justify-center shrink-0"
          aria-hidden="true"
        >
          <Sun className="w-5 h-5 text-amber-700" strokeWidth={1.8} />
        </div>
        <div className="min-w-0">
          <h1
            className="font-serif font-semibold tracking-tight text-stone-900 truncate"
            style={{ fontSize: 'clamp(1.125rem, 2.4vw, 1.55rem)' }}
          >
            {copy.appTitle}
          </h1>
          <p
            className="text-stone-700/85 truncate"
            style={{ fontSize: 'clamp(0.75rem, 1.4vw, 0.875rem)' }}
          >
            {copy.appSubtitle}
          </p>
        </div>
      </div>

      <div className="flex items-center gap-2 sm:gap-3 shrink-0">
        {!isInstalled && isInstallable && (
          <button
            type="button"
            onClick={onInstallClick}
            className="min-h-[44px] px-3 sm:px-4 py-2 rounded-xl bg-white/70 hover:bg-white/90 text-stone-800 border border-white/80 shadow-xs text-xs sm:text-sm font-medium flex items-center gap-2 transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-700"
            aria-label={copy.pwa.installApp}
          >
            <Download className="w-4 h-4 text-teal-800" aria-hidden="true" />
            <span className="hidden sm:inline">{copy.pwa.installApp}</span>
          </button>
        )}

        {!isInstalled && !isInstallable && isIOS && (
          <button
            type="button"
            onClick={onIOSGuideOpen}
            className="min-h-[44px] px-3 py-2 rounded-xl bg-white/70 hover:bg-white/90 text-stone-800 border border-white/80 shadow-xs text-xs font-medium flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-700"
            aria-label={copy.pwa.installIOS}
          >
            <Download className="w-4 h-4 text-teal-800" aria-hidden="true" />
            <span className="hidden sm:inline">{copy.pwa.installIOS}</span>
          </button>
        )}

        <div
          role="group"
          aria-label={copy.languageLabel}
          className="flex items-center p-1 rounded-xl bg-white/55 backdrop-blur-md border border-white/75 shadow-xs"
        >
          <button
            type="button"
            onClick={() => onLanguageChange('cs')}
            aria-label={copy.switchToCs}
            aria-pressed={language === 'cs'}
            className={`min-h-[38px] min-w-[44px] px-3 rounded-lg text-xs sm:text-sm font-semibold transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-700 ${
              language === 'cs'
                ? 'bg-amber-600 text-white shadow-xs'
                : 'text-stone-700 hover:text-stone-950'
            }`}
          >
            CZ
          </button>
          <button
            type="button"
            onClick={() => onLanguageChange('en')}
            aria-label={copy.switchToEn}
            aria-pressed={language === 'en'}
            className={`min-h-[38px] min-w-[44px] px-3 rounded-lg text-xs sm:text-sm font-semibold transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-700 ${
              language === 'en'
                ? 'bg-amber-600 text-white shadow-xs'
                : 'text-stone-700 hover:text-stone-950'
            }`}
          >
            EN
          </button>
        </div>
      </div>
    </header>
  );
};
