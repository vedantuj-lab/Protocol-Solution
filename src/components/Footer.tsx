import React from 'react';
import { getTranslations } from '../shared/i18n.ts';
import type { SupportedLanguage } from '../shared/rukoTypes.ts';
import { RukoLogo } from './ui/RukoLogo.tsx';

export type LegalModalKind = 'privacy' | 'terms' | 'disclaimer';

interface FooterProps {
  language: SupportedLanguage;
  onNavigateHomeSection: (sectionId?: string) => void;
  onNavigateChecker: () => void;
  onOpenLegalModal: (kind: LegalModalKind) => void;
}

export const Footer: React.FC<FooterProps> = ({
  language,
  onNavigateHomeSection,
  onNavigateChecker,
  onOpenLegalModal,
}) => {
  const t = getTranslations(language);

  return (
    <footer className="border-t border-[#DCE2DC] bg-[#F7F8F4] py-12">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="grid grid-cols-1 gap-8 md:grid-cols-12">
          <div className="md:col-span-6 space-y-3">
            <RukoLogo variant="horizontal" surface="light" size="sm" />
            <p className="max-w-md text-xs leading-relaxed text-[#56635E]">
              {t.hero.kicker}. {t.brandTagline}
            </p>
            <p className="text-xs text-[#202A29]">
              <span className="font-semibold">Team Tech Dynamite</span> · Leader: Vedant Dalvi ·
              Member: Prince Gupta
            </p>
          </div>

          <div className="md:col-span-3 space-y-2.5">
            <p className="font-mono-tabular text-[11px] font-semibold text-[#2F5D4E]">
              {t.nav.home}
            </p>
            <ul className="space-y-1.5 text-xs font-medium text-[#56635E]">
              <li>
                <a
                  href="/#about"
                  onClick={(e) => {
                    e.preventDefault();
                    onNavigateHomeSection('about');
                  }}
                  className="hover:text-[#173E3A] hover:underline underline-offset-4"
                >
                  {t.nav.about}
                </a>
              </li>
              <li>
                <a
                  href="/#features"
                  onClick={(e) => {
                    e.preventDefault();
                    onNavigateHomeSection('features');
                  }}
                  className="hover:text-[#173E3A] hover:underline underline-offset-4"
                >
                  {t.nav.features}
                </a>
              </li>
              <li>
                <a
                  href="/#safety-guide"
                  onClick={(e) => {
                    e.preventDefault();
                    onNavigateHomeSection('safety-guide');
                  }}
                  className="hover:text-[#173E3A] hover:underline underline-offset-4"
                >
                  {t.nav.safetyGuide}
                </a>
              </li>
              <li>
                <a
                  href="/check"
                  onClick={(e) => {
                    e.preventDefault();
                    onNavigateChecker();
                  }}
                  className="hover:text-[#173E3A] hover:underline underline-offset-4"
                >
                  {t.nav.scamChecker}
                </a>
              </li>
            </ul>
          </div>

          <div className="md:col-span-3 space-y-2.5">
            <p className="font-mono-tabular text-[11px] font-semibold text-[#2F5D4E]">
              {t.nav.privacy}
            </p>
            <ul className="space-y-1.5 text-xs font-medium text-[#56635E]">
              <li>
                <button
                  type="button"
                  onClick={() => onOpenLegalModal('privacy')}
                  className="hover:text-[#173E3A] hover:underline underline-offset-4 cursor-pointer"
                >
                  {t.nav.privacy}
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onOpenLegalModal('terms')}
                  className="hover:text-[#173E3A] hover:underline underline-offset-4 cursor-pointer"
                >
                  {t.nav.terms}
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onOpenLegalModal('disclaimer')}
                  className="hover:text-[#173E3A] hover:underline underline-offset-4 cursor-pointer"
                >
                  {t.nav.disclaimer}
                </button>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-8 border-t border-[#DCE2DC] pt-6 text-xs leading-relaxed text-[#56635E]">
          {t.footerDisclaimer}
        </div>
      </div>
    </footer>
  );
};
