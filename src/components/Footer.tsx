import React from 'react';
import { LANGUAGE_META, SUPPORTED_LANGUAGES, SupportedLang } from '../config/seo';
import { TranslationBundle } from '../i18n/translations';
import { SitePage, StudyGoal } from '../types/study';

interface FooterProps {
  t: TranslationBundle;
  lang: SupportedLang;
  onSelectLang: (lang: SupportedLang) => void;
  onSelectGoal: (goal: StudyGoal) => void;
  onNavigatePage: (page: SitePage, hash?: string) => void;
  onOpenCookieSettings: () => void;
}

export const Footer: React.FC<FooterProps> = ({
  t,
  lang,
  onSelectLang,
  onSelectGoal,
  onNavigatePage,
  onOpenCookieSettings,
}) => {
  const isEs = lang === 'es';

  const modeItems: { goal: StudyGoal; label: string }[] = [
    { goal: 'test', label: t.modes.test.title },
    { goal: 'exam', label: t.modes.exam.title },
    { goal: 'debate', label: t.modes.debate.title },
    { goal: 'verbatim', label: t.modes.verbatim.title },
  ];

  const legalLinks: { page: Exclude<SitePage, 'home'>; label: string }[] = isEs
    ? [
        { page: 'about', label: 'Sobre nosotros (Quiénes somos)' },
        { page: 'privacy', label: 'Política de Privacidad (AdSense)' },
        { page: 'cookies', label: 'Política de Cookies (RGPD)' },
        { page: 'legal', label: 'Aviso Legal e Identidad' },
        { page: 'contact', label: 'Contacto (contacto@bastelar.com)' },
      ]
    : [
        { page: 'about', label: 'About Us' },
        { page: 'privacy', label: 'Privacy Policy (AdSense)' },
        { page: 'cookies', label: 'Cookie Policy (GDPR)' },
        { page: 'legal', label: 'Legal Notice' },
        { page: 'contact', label: 'Contact (contacto@bastelar.com)' },
      ];

  return (
    <footer className="mt-14 border-t border-slate-200 bg-white">
      <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
        <div className="grid grid-cols-1 gap-8 md:grid-cols-12">
          <div className="md:col-span-4">
            <div className="font-display text-lg font-bold text-slate-900">
              LearnCue · bastelar.com
            </div>
            <p className="mt-2 text-xs leading-relaxed text-slate-600">
              {t.footer.privacyNotice}
            </p>
            <p className="mt-2 text-xs text-slate-500">
              {isEs ? 'Contacto directo: ' : 'Contact: '}
              <a
                href="mailto:contacto@bastelar.com"
                className="font-medium text-indigo-700 hover:underline underline-offset-4"
              >
                contacto@bastelar.com
              </a>
            </p>
          </div>

          <div className="md:col-span-2">
            <h3 className="font-display text-xs font-semibold text-slate-900">
              {t.footer.modesHeading}
            </h3>
            <ul className="mt-2.5 space-y-1.5 text-xs text-slate-600">
              {modeItems.map((m) => (
                <li key={m.goal}>
                  <a
                    href={`?goal=${m.goal}`}
                    onClick={(e) => {
                      e.preventDefault();
                      onNavigatePage('home', 'studio');
                      onSelectGoal(m.goal);
                    }}
                    className="hover:text-indigo-600 hover:underline underline-offset-4"
                  >
                    {m.label}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          <div className="md:col-span-3">
            <h3 className="font-display text-xs font-semibold text-slate-900">
              {isEs ? 'Información Legal y Confianza' : 'Trust & Legal'}
            </h3>
            <ul className="mt-2.5 space-y-1.5 text-xs text-slate-600">
              {legalLinks.map((item) => (
                <li key={item.page}>
                  <a
                    href={`?page=${item.page}`}
                    onClick={(e) => {
                      e.preventDefault();
                      onNavigatePage(item.page);
                    }}
                    className="hover:text-indigo-600 hover:underline underline-offset-4"
                  >
                    {item.label}
                  </a>
                </li>
              ))}
              <li>
                <button
                  type="button"
                  onClick={onOpenCookieSettings}
                  className="text-start font-medium text-indigo-700 hover:underline underline-offset-4"
                >
                  {isEs ? 'Configurar cookies (RGPD)' : 'Cookie Preferences'}
                </button>
              </li>
            </ul>
          </div>

          <div className="md:col-span-3">
            <h3 className="font-display text-xs font-semibold text-slate-900">
              {t.footer.languagesHeading}
            </h3>
            <div className="mt-2.5 flex flex-wrap gap-x-3 gap-y-1.5 text-xs">
              {SUPPORTED_LANGUAGES.map((code) => (
                <a
                  key={code}
                  href={code === 'en' ? '/' : `/?lang=${code}`}
                  onClick={(e) => {
                    e.preventDefault();
                    onSelectLang(code);
                  }}
                  className={
                    code === lang
                      ? 'font-semibold text-indigo-700'
                      : 'text-slate-600 hover:text-slate-900 hover:underline underline-offset-4'
                  }
                >
                  {LANGUAGE_META[code].nativeName}
                </a>
              ))}
            </div>
          </div>
        </div>

        <div className="mt-8 border-t border-slate-100 pt-5 text-xs text-slate-500">
          {t.footer.copyright}
        </div>
      </div>
    </footer>
  );
};
