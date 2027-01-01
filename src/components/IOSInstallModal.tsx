import React from 'react';
import { X } from 'lucide-react';
import { TranslationBundle } from '../core/i18n';

interface IOSInstallModalProps {
  open: boolean;
  copy: TranslationBundle;
  onClose: () => void;
}

export const IOSInstallModal: React.FC<IOSInstallModalProps> = ({
  open,
  copy,
  onClose,
}) => {
  if (!open) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="ios-install-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-stone-950/40 backdrop-blur-xs p-4"
    >
      <div className="w-full max-w-sm rounded-3xl bg-white/95 backdrop-blur-xl border border-white p-6 shadow-xl text-stone-900">
        <div className="flex items-start justify-between gap-3 mb-3">
          <h2 id="ios-install-title" className="font-serif text-lg font-semibold">
            {copy.pwa.iosTitle}
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label={copy.pwa.close}
            className="min-h-[44px] min-w-[44px] -mt-2 -mr-2 rounded-xl flex items-center justify-center text-stone-600 hover:text-stone-900 focus-visible:outline-2 focus-visible:outline-teal-700"
          >
            <X className="w-5 h-5" aria-hidden="true" />
          </button>
        </div>

        <div className="space-y-2 text-sm text-stone-700 mb-5">
          <p>{copy.pwa.iosStep1}</p>
          <p>{copy.pwa.iosStep2}</p>
        </div>

        <button
          type="button"
          onClick={onClose}
          className="w-full min-h-[44px] rounded-2xl bg-teal-700 hover:bg-teal-800 text-white text-sm font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-700"
        >
          {copy.pwa.close}
        </button>
      </div>
    </div>
  );
};
