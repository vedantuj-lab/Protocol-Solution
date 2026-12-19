import React, { useState } from 'react';
import { Menu, X } from 'lucide-react';
import { getTranslations } from '../shared/i18n.ts';
import type { SupportedLanguage } from '../shared/rukoTypes.ts';
import { Button } from './ui/Button.tsx';
import { RukoLogo } from './ui/RukoLogo.tsx';

interface TopBarProps {
  language: SupportedLanguage;
  onLanguageChange: (lang: SupportedLanguage) => void;
  onNavigateHomeSection: (sectionId?: string) => void;
  onNavigateChecker: () => void;
}

const HEADER_LANGUAGES: Array<{ code: SupportedLanguage; short: string; name: string }> = [
  { code: 'en', short: 'EN', name: 'English' },
  { code: 'hi', short: 'हिं', name: 'हिन्दी' },
  { code: 'ta', short: 'த', name: 'தமிழ்' },
];

export const TopBar: React.FC<TopBarProps> = ({
  language,
  onLanguageChange,
  onNavigateHomeSection,
  onNavigateChecker,
}) => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const t = getTranslations(language);

  const navLinks = [
    { sectionId: 'top', label: t.nav.home },
    { sectionId: 'how-it-works', label: t.nav.howItWorks },
    { sectionId: 'features', label: t.nav.features },
    { sectionId: 'safety-guide', label: t.nav.safetyGuide },
    { sectionId: 'about', label: t.nav.about },
  ];

  return (
    <header className="sticky top-0 z-30 border-b border-[#DCE2DC] bg-[#F8F4EC]/85 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-4 sm:px-6 lg:gap-8">
        <a
          href="/"
          onClick={(e) => {
            e.preventDefault();
            onNavigateHomeSection('top');
          }}
          aria-label="RUKO home"
          className="whitespace-nowrap shrink-0 rounded-md py-1"
        >
          <RukoLogo variant="compact" surface="light" />
        </a>

        <nav
          aria-label="Primary navigation"
          className="hidden lg:flex items-center gap-6 text-sm font-medium text-[#535E63]"
        >
          {navLinks.map((link) => (
            <a
              key={link.sectionId}
              href={`/#${link.sectionId}`}
              onClick={(e) => {
                e.preventDefault();
                onNavigateHomeSection(link.sectionId);
              }}
              className="hover:text-[#173E3A] hover:underline underline-offset-4 transition-colors duration-150 whitespace-nowrap shrink-0 py-2"
            >
              {link.label}
            </a>
          ))}
        </nav>

        <div className="flex items-center gap-2 shrink-0">
          <div
            role="group"
            aria-label="Header language selector"
            className="inline-flex items-center rounded-lg border border-[#DCE2DC] bg-[#FDFCF8] p-0.5"
          >
            {HEADER_LANGUAGES.map((lang) => {
              const active = language === lang.code;
              return (
                <button
                  key={lang.code}
                  type="button"
                  aria-label={`Switch language to ${lang.name}`}
                  aria-pressed={active}
                  onClick={() => onLanguageChange(lang.code)}
                  className={`min-h-[34px] min-w-[34px] rounded-md px-2 text-xs font-medium transition-all whitespace-nowrap shrink-0 cursor-pointer ${
                    active
                      ? 'bg-[linear-gradient(135deg,#173E3A_0%,#2B7A58_100%)] text-white shadow-xs'
                      : 'text-[#535E63] hover:text-[#202A29]'
                  }`}
                >
                  {lang.short}
                </button>
              );
            })}
          </div>

          <Button
            variant="primary"
            size="sm"
            onClick={onNavigateChecker}
            className="hidden sm:inline-flex"
          >
            {t.nav.checkMessage}
          </Button>

          <button
            type="button"
            aria-expanded={mobileMenuOpen}
            aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            className="flex lg:hidden min-h-[44px] min-w-[44px] items-center justify-center rounded-lg border border-[#DCE2DC] bg-white text-[#202A29] hover:bg-[#EFF2EC] cursor-pointer"
          >
            {mobileMenuOpen ? (
              <X className="h-5 w-5" aria-hidden="true" />
            ) : (
              <Menu className="h-5 w-5" aria-hidden="true" />
            )}
          </button>
        </div>
      </div>

      {mobileMenuOpen && (
        <div className="ruko-enter lg:hidden border-t border-[#DCE2DC] bg-white px-4 py-4 space-y-3">
          <nav aria-label="Mobile navigation" className="space-y-1">
            {navLinks.map((link) => (
              <a
                key={link.sectionId}
                href={`/#${link.sectionId}`}
                onClick={(e) => {
                  e.preventDefault();
                  setMobileMenuOpen(false);
                  onNavigateHomeSection(link.sectionId);
                }}
                className="flex min-h-[44px] items-center rounded-lg px-3 text-sm font-medium text-[#202A29] hover:bg-[#EFF2EC]"
              >
                {link.label}
              </a>
            ))}
          </nav>

          <div className="pt-1">
            <Button
              variant="primary"
              size="md"
              onClick={() => {
                setMobileMenuOpen(false);
                onNavigateChecker();
              }}
              className="w-full"
            >
              {t.nav.checkMessage}
            </Button>
          </div>
        </div>
      )}
    </header>
  );
};
