import React from 'react';
import { SupportedLang } from '../config/seo';
import { TranslationBundle } from '../i18n/translations';
import { SitePage } from '../types/study';

interface HeaderProps {
  t: TranslationBundle;
  lang: SupportedLang;
  profileName: string;
  onOpenProfiles: () => void;
  onNavigatePage: (page: SitePage, hash?: string) => void;
}

export const Header: React.FC<HeaderProps> = ({
  t,
  lang,
  profileName,
  onOpenProfiles,
  onNavigatePage,
}) => {
  const isEs = lang === 'es';

  const handleNavClick = (
    e: React.MouseEvent<HTMLAnchorElement>,
    page: SitePage,
    hash?: string
  ) => {
    e.preventDefault();
    onNavigatePage(page, hash);
  };

  return (
    <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/95 backdrop-blur-sm no-print">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-6 px-4 py-3.5 sm:px-6">
        {/* Zone 1: Single-line Brand Wordmark */}
        <a
          href="/"
          onClick={(e) => handleNavClick(e, 'home', 'studio')}
          className="font-display text-xl font-bold tracking-tight text-slate-900 whitespace-nowrap shrink-0 hover:text-indigo-600 transition-colors"
        >
          LearnCue
        </a>

        {/* Zone 2: Single-line navigation links */}
        <nav
          aria-label="Primary Navigation"
          className="hidden md:flex items-center gap-5 text-sm font-medium text-slate-600"
        >
          <a
            href="#studio"
            onClick={(e) => handleNavClick(e, 'home', 'studio')}
            className="hover:text-slate-900 hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
          >
            {t.nav.studio}
          </a>
          <a
            href="#mnemonics-lab"
            onClick={(e) => handleNavClick(e, 'home', 'mnemonics-lab')}
            className="hover:text-slate-900 hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
          >
            {isEs ? 'Mnemotecnia' : 'Mnemonics'}
          </a>
          <a
            href="#mindmaps-lab"
            onClick={(e) => handleNavClick(e, 'home', 'mindmaps-lab')}
            className="hover:text-slate-900 hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
          >
            {isEs ? 'Mapas Mentales' : 'Mind Maps'}
          </a>
          <a
            href="#ai-prompts"
            onClick={(e) => handleNavClick(e, 'home', 'ai-prompts')}
            className="hover:text-slate-900 hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
          >
            {isEs ? 'Prompts IA' : 'AI Prompts'}
          </a>
          <a
            href="?page=about"
            onClick={(e) => handleNavClick(e, 'about')}
            className="hover:text-slate-900 hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
          >
            {isEs ? 'Sobre nosotros' : 'About'}
          </a>
        </nav>

        {/* Zone 3: Primary action */}
        <div className="flex items-center shrink-0">
          <button
            type="button"
            onClick={onOpenProfiles}
            className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600 transition-colors whitespace-nowrap shrink-0 max-w-[180px] truncate"
            title={profileName}
          >
            {t.nav.profilesBtn}
          </button>
        </div>
      </div>
    </header>
  );
};
