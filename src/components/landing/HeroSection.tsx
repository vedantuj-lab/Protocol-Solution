import React from 'react';
import { ArrowRight, CheckCircle2, FileSearch, MessageSquareWarning, ShieldCheck, Sparkles } from 'lucide-react';
import { getTranslations } from '../../shared/i18n.ts';
import type { SupportedLanguage } from '../../shared/rukoTypes.ts';
import { Button } from '../ui/Button.tsx';
import { StatusBadge } from '../ui/StatusBadge.tsx';
import {
  CustomIconContainer,
  GlassPanel,
  GradientButton,
  GradientHeading,
  HighlightBadge,
} from '../ui/SurfacePrimitives.tsx';

interface HeroSectionProps {
  language: SupportedLanguage;
  onStartCheck: () => void;
  onScrollToHowItWorks: () => void;
}

export const HeroSection: React.FC<HeroSectionProps> = ({
  language,
  onStartCheck,
  onScrollToHowItWorks,
}) => {
  const t = getTranslations(language);

  return (
    <section className="relative overflow-hidden mx-auto max-w-6xl px-4 sm:px-6 pt-10 pb-14 md:pt-16 md:pb-20">
      {/* Subtle decorative layered shapes in Landing Petrol, Jade, Lavender & Coral */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-12 right-0 h-72 w-72 rounded-full opacity-35 blur-3xl"
        style={{ background: 'radial-gradient(circle, #B5A4E3 0%, transparent 70%)' }}
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute bottom-4 right-1/4 h-56 w-56 rounded-full opacity-25 blur-3xl"
        style={{ background: 'radial-gradient(circle, #E87A54 0%, transparent 70%)' }}
      />

      <div className="relative grid grid-cols-1 gap-10 lg:grid-cols-12 lg:items-stretch">
        <div className="flex flex-col justify-between lg:col-span-6">
          <div>
            <HighlightBadge theme="petrol" icon={<Sparkles className="h-3.5 w-3.5" />}>
              {t.hero.kicker}
            </HighlightBadge>

            <GradientHeading
              as="h1"
              theme="petrol"
              className="mt-4"
              style={{
                fontSize: 'clamp(2.25rem, 4.2vw, 3.6rem)',
                lineHeight: 1.08,
                textWrap: 'balance',
              }}
            >
              {t.hero.headline}
            </GradientHeading>

            <p className="mt-5 max-w-xl text-base leading-relaxed text-[#535E63]">
              {t.hero.subheadline}
            </p>
          </div>

          <div className="mt-8 flex flex-wrap items-center gap-3.5">
            <GradientButton
              theme="petrol"
              size="lg"
              onClick={onStartCheck}
              rightIcon={<ArrowRight className="h-4 w-4" />}
              className="w-full sm:w-auto"
            >
              {t.hero.primaryCta}
            </GradientButton>

            <Button
              variant="secondary"
              size="lg"
              onClick={onScrollToHowItWorks}
              className="w-full sm:w-auto"
            >
              {t.hero.secondaryCta}
            </Button>
          </div>

          <p className="mt-4 text-xs text-[#535E63]">{t.hero.reassurance}</p>
        </div>

        <div className="lg:col-span-6">
          <div
            aria-label="Illustrative product workflow diagram"
            className="h-full rounded-2xl ruko-border-grad-petrol ruko-shadow-petrol p-5 sm:p-6 flex flex-col justify-between space-y-4"
          >
            <GlassPanel tone="light" className="flex flex-wrap items-center justify-between gap-2 px-3.5 py-2.5 shadow-none">
              <span className="font-mono-tabular text-[11px] font-medium text-[#173E3A]">
                {t.hero.diagramNote}
              </span>
              <StatusBadge tone="pending" label={t.hero.diagramBadge} />
            </GlassPanel>

            <div className="space-y-3">
              <div className="rounded-xl border border-[#F2C3B2] bg-[#FEF4F0] p-3.5">
                <div className="flex items-center gap-2.5 text-xs font-semibold text-[#9C3A19]">
                  <CustomIconContainer theme="coral" size="sm">
                    <MessageSquareWarning className="h-4 w-4" aria-hidden="true" />
                  </CustomIconContainer>
                  <span>{t.hero.step1Title}</span>
                </div>
                <p className="mt-2 font-mono-tabular text-xs leading-relaxed text-[#535E63]">
                  {t.hero.step1Quote}
                </p>
              </div>

              <div className="rounded-xl border border-[#D7CBEA] bg-[#F5F1FB] p-3.5">
                <div className="flex items-center justify-between gap-2 text-xs font-semibold text-[#36215C]">
                  <span className="inline-flex items-center gap-2.5">
                    <CustomIconContainer theme="purple" size="sm">
                      <FileSearch className="h-4 w-4" aria-hidden="true" />
                    </CustomIconContainer>
                    <span>{t.hero.step2Title}</span>
                  </span>
                  <span className="font-mono-tabular text-[11px] text-[#4E347A]">
                    {t.hero.step2Tag}
                  </span>
                </div>
                <div className="mt-2.5 h-1.5 w-full overflow-hidden rounded-full bg-[#E3DAF5]">
                  <div className="h-full w-3/4 rounded-full bg-[linear-gradient(90deg,#4E347A_0%,#B5A4E3_65%,#E87A54_100%)]" />
                </div>
              </div>

              <div className="rounded-xl border border-[#ECCD94] bg-[#FDF7EA] p-3.5">
                <div className="flex items-center gap-2.5 text-xs font-semibold text-[#7B520D]">
                  <CustomIconContainer theme="coral" size="sm">
                    <ShieldCheck className="h-4 w-4" aria-hidden="true" />
                  </CustomIconContainer>
                  <span>{t.hero.step3Title}</span>
                </div>
                <p className="mt-2 text-xs leading-relaxed text-[#7B520D]">
                  {t.hero.step3Body}
                </p>
              </div>

              <div className="rounded-xl border border-[#B5DEC9] bg-[#EFF7F3] p-3.5">
                <div className="flex items-center gap-2.5 text-xs font-semibold text-[#183B35]">
                  <CustomIconContainer theme="emerald" size="sm">
                    <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                  </CustomIconContainer>
                  <span>{t.hero.step4Title}</span>
                </div>
                <p className="mt-2 text-xs leading-relaxed text-[#1E593E]">
                  {t.hero.step4Body}
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
