import React, { useState } from 'react';
import { Cookie, Settings } from 'lucide-react';
import { SupportedLang } from '../config/seo';
import { SitePage } from '../types/study';

export interface ConsentState {
  essential: true;
  advertising: boolean;
  timestamp: number;
}

const CONSENT_STORAGE_KEY = 'learncue_consent_v1';

export function loadStoredConsent(): ConsentState | null {
  try {
    const raw = localStorage.getItem(CONSENT_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as ConsentState;
    if (typeof parsed?.advertising === 'boolean') return parsed;
  } catch {
    // ignore storage errors
  }
  return null;
}

export function saveStoredConsent(advertising: boolean): ConsentState {
  const next: ConsentState = {
    essential: true,
    advertising,
    timestamp: Date.now(),
  };
  try {
    localStorage.setItem(CONSENT_STORAGE_KEY, JSON.stringify(next));
  } catch {
    // ignore storage errors
  }
  return next;
}

interface CookieConsentBannerProps {
  lang: SupportedLang;
  forceOpen: boolean;
  onCloseForceOpen: () => void;
  onNavigatePage: (page: Exclude<SitePage, 'home'>) => void;
}

export const CookieConsentBanner: React.FC<CookieConsentBannerProps> = ({
  lang,
  forceOpen,
  onCloseForceOpen,
  onNavigatePage,
}) => {
  const [consent, setConsent] = useState<ConsentState | null>(() => loadStoredConsent());
  const [showPrefs, setShowPrefs] = useState(false);
  const [adChoice, setAdChoice] = useState<boolean>(consent?.advertising ?? true);

  const isVisible = forceOpen || consent === null;
  if (!isVisible) return null;

  const isEs = lang === 'es';

  const commitChoice = (advertising: boolean) => {
    const saved = saveStoredConsent(advertising);
    setConsent(saved);
    setShowPrefs(false);
    onCloseForceOpen();
  };

  return (
    <aside
      role="dialog"
      aria-label={isEs ? 'Preferencias de privacidad y cookies (RGPD)' : 'Privacy & Cookie Preferences (GDPR)'}
      className="fixed bottom-4 left-4 right-4 z-50 mx-auto max-w-4xl rounded-xl border border-slate-300 bg-white p-4 shadow-lg sm:p-5 no-print"
    >
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div className="space-y-1.5 text-xs leading-relaxed text-slate-700">
          <div className="flex items-center gap-2 font-display text-sm font-bold text-slate-900">
            <Cookie className="h-4 w-4 text-indigo-600" aria-hidden="true" />
            <span>
              {isEs
                ? 'Privacidad y Cookies (RGPD / TCF v2.2 · España y UE)'
                : 'Privacy & Cookies (GDPR / TCF v2.2)'}
            </span>
          </div>
          <p>
            {isEs
              ? 'LearnCue guarda tu progreso localmente y utiliza Google AdSense (cookies propias o de terceros como DoubleClick) para mantener la plataforma gratuita. Puedes aceptar, rechazar publicidad personalizada o configurar tus opciones.'
              : 'LearnCue stores study progress locally and uses Google AdSense (including third-party cookies such as DoubleClick) to keep the platform free. You can accept all, keep essential storage only, or customize.'}
          </p>
          <div className="flex flex-wrap gap-3 text-[11px] font-semibold text-indigo-700">
            <a
              href="?page=cookies"
              onClick={(e) => {
                e.preventDefault();
                onNavigatePage('cookies');
              }}
              className="hover:underline underline-offset-4"
            >
              {isEs ? 'Política de Cookies' : 'Cookie Policy'}
            </a>
            <span aria-hidden="true" className="text-slate-300">·</span>
            <a
              href="?page=privacy"
              onClick={(e) => {
                e.preventDefault();
                onNavigatePage('privacy');
              }}
              className="hover:underline underline-offset-4"
            >
              {isEs ? 'Política de Privacidad (AdSense)' : 'Privacy Policy (AdSense)'}
            </a>
          </div>
        </div>

        <div className="flex shrink-0 flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setShowPrefs((p) => !p)}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 whitespace-nowrap"
          >
            <Settings className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{isEs ? 'Configurar' : 'Preferences'}</span>
          </button>
          <button
            type="button"
            onClick={() => commitChoice(false)}
            className="rounded-lg border border-slate-300 bg-slate-50 px-3 py-2 text-xs font-semibold text-slate-800 hover:bg-slate-100 whitespace-nowrap"
          >
            {isEs ? 'Solo esenciales' : 'Essential only'}
          </button>
          <button
            type="button"
            onClick={() => commitChoice(true)}
            className="rounded-lg bg-indigo-600 px-4 py-2 text-xs font-semibold text-white hover:bg-indigo-700 whitespace-nowrap"
          >
            {isEs ? 'Aceptar todas' : 'Accept all'}
          </button>
        </div>
      </div>

      {showPrefs && (
        <div className="mt-4 space-y-3 border-t border-slate-200 pt-3 text-xs text-slate-700">
          <div className="flex items-center justify-between gap-4">
            <div>
              <div className="font-semibold text-slate-900">
                {isEs ? 'Almacenamiento técnico necesario' : 'Strictly necessary storage'}
              </div>
              <div className="text-[11px] text-slate-500">
                {isEs
                  ? 'Perfiles, cursos en local e idioma (siempre activo).'
                  : 'Local profiles, courses, and language preference (always active).'}
              </div>
            </div>
            <span className="font-semibold text-emerald-700">
              {isEs ? 'Activo' : 'Always on'}
            </span>
          </div>

          <label className="flex cursor-pointer items-center justify-between gap-4">
            <div>
              <div className="font-semibold text-slate-900">
                {isEs ? 'Cookies publicitarias (Google AdSense)' : 'Advertising cookies (Google AdSense)'}
              </div>
              <div className="text-[11px] text-slate-500">
                {isEs
                  ? 'Permite mostrar anuncios personalizados según tus preferencias.'
                  : 'Allows personalized ads measurement and selection.'}
              </div>
            </div>
            <input
              type="checkbox"
              checked={adChoice}
              onChange={(e) => setAdChoice(e.target.checked)}
              className="h-4 w-4 accent-indigo-600"
            />
          </label>

          <div className="flex justify-end">
            <button
              type="button"
              onClick={() => commitChoice(adChoice)}
              className="rounded-lg bg-slate-900 px-4 py-1.5 text-xs font-semibold text-white hover:bg-slate-800"
            >
              {isEs ? 'Guardar preferencias' : 'Save preferences'}
            </button>
          </div>
        </div>
      )}
    </aside>
  );
};
