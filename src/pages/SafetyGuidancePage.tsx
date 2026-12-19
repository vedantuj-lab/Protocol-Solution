import React, { useEffect, useState } from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  CheckCircle2,
  PhoneCall,
  RotateCcw,
  ShieldAlert,
} from 'lucide-react';
import { apiUrl } from '../shared/apiClient.ts';
import { getTranslations } from '../shared/i18n.ts';
import type { SafetyGuidanceResult, SupportedLanguage } from '../shared/rukoTypes.ts';
import {
  AlertBanner,
  Button,
  ErrorState,
  GradientHeading,
  HighlightBadge,
  LoadingState,
  ProgressIndicator,
  SafetyInstructionCard,
  StatusBadge,
} from '../components/designSystem.ts';

interface SafetyGuidancePageProps {
  assessmentId: string;
  language: SupportedLanguage;
  initialGuidance: SafetyGuidanceResult | null;
  onRetakeAssessment: (analysisId: string) => void;
  onBackToAnalysis: (analysisId: string) => void;
  onCheckAnother: () => void;
}

export const SafetyGuidancePage: React.FC<SafetyGuidancePageProps> = ({
  assessmentId,
  language,
  initialGuidance,
  onRetakeAssessment,
  onBackToAnalysis,
  onCheckAnother,
}) => {
  const t = getTranslations(language);

  const [guidance, setGuidance] = useState<SafetyGuidanceResult | null>(
    initialGuidance &&
      initialGuidance.assessmentId === assessmentId &&
      initialGuidance.language === language
      ? initialGuidance
      : null,
  );
  const [isLoading, setIsLoading] = useState<boolean>(!guidance);
  const [loadError, setLoadError] = useState<string | null>(null);

  useEffect(() => {
    if (
      initialGuidance &&
      initialGuidance.assessmentId === assessmentId &&
      initialGuidance.language === language
    ) {
      setGuidance(initialGuidance);
      setIsLoading(false);
      setLoadError(null);
      return;
    }

    let active = true;
    setIsLoading(true);
    setLoadError(null);

    fetch(
      apiUrl(
        `/api/assessments/${encodeURIComponent(assessmentId)}/guidance?lang=${encodeURIComponent(language)}`,
      ),
    )
      .then(async (res) => {
        if (!res.ok) {
          const errBody = (await res.json().catch(() => ({}))) as { error?: string };
          throw new Error(errBody.error || t.results.incompleteErrorBody);
        }
        return (await res.json()) as SafetyGuidanceResult;
      })
      .then((data) => {
        if (active) {
          setGuidance(data);
        }
      })
      .catch((err) => {
        if (active) {
          setLoadError(err instanceof Error ? err.message : t.results.incompleteErrorBody);
        }
      })
      .finally(() => {
        if (active) setIsLoading(false);
      });

    return () => {
      active = false;
    };
  }, [assessmentId, language, initialGuidance, t.results.incompleteErrorBody]);

  const workflowSteps = [
    { id: 'submit', label: t.checker.modeMessage },
    { id: 'analyze', label: t.results.section2Title.split('·')[1]?.trim() || 'Findings' },
    { id: 'assess', label: t.assessment.pageTitle },
    { id: 'guide', label: t.guidance.recommendationsHeading.split(' ')[0] || 'Guidance' },
  ];

  return (
    <section className="mx-auto max-w-5xl px-4 sm:px-6 py-8 md:py-12 space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        {guidance ? (
          <button
            type="button"
            onClick={() => onBackToAnalysis(guidance.analysisId)}
            className="inline-flex min-h-[44px] items-center gap-2 rounded-lg px-2 text-xs font-medium text-[#56635E] hover:text-[#173E3A] cursor-pointer"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            <span>{t.guidance.backToAnalysis}</span>
          </button>
        ) : (
          <span />
        )}

        <Button
          variant="secondary"
          size="sm"
          onClick={onCheckAnother}
          leftIcon={<RotateCcw className="h-3.5 w-3.5" />}
        >
          {t.guidance.checkAnotherMessage}
        </Button>
      </div>

      <ProgressIndicator steps={workflowSteps} currentIndex={3} label="Guidance progress" />

      {isLoading ? (
        <LoadingState title={t.results.loadingTitle} stageLabel={t.results.loadingStage} />
      ) : loadError || !guidance ? (
        <ErrorState
          title={t.results.incompleteErrorTitle}
          message={loadError || t.results.incompleteErrorBody}
          onRetry={onCheckAnother}
          retryLabel={t.results.returnCheckerCta}
        />
      ) : (
        <div className="ruko-enter space-y-6">
          {/* Prominent Emergency Section for Path 4 (Money Already Transferred) */}
          {guidance.isEmergency && (
            <div className="rounded-2xl border border-[#E6B8B8] bg-[#FCF0F0] p-6 sm:p-8 space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <StatusBadge tone="danger" label={t.guidance.emergencyBadge} />
                <a
                  href="tel:1930"
                  className="inline-flex min-h-[44px] items-center gap-2 rounded-lg bg-[#C94D4D] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#AD3E3E] transition-colors"
                >
                  <PhoneCall className="h-4 w-4 shrink-0" aria-hidden="true" />
                  <span>{t.guidance.dial1930Now}</span>
                </a>
              </div>

              <div>
                <h1 className="font-editorial text-3xl text-[#922B2B] sm:text-4xl">
                  {guidance.heading}
                </h1>
                <p className="mt-2 text-sm leading-relaxed text-[#202A29]">
                  {guidance.subheading}
                </p>
              </div>

              <ol className="space-y-2.5 rounded-xl border border-[#E6B8B8] bg-white p-5">
                {guidance.recommendations.map((step, idx) => (
                  <li
                    key={idx}
                    className="flex items-start gap-2.5 text-sm font-medium leading-relaxed text-[#202A29]"
                  >
                    <ShieldAlert
                      className="mt-0.5 h-4 w-4 shrink-0 text-[#C94D4D]"
                      aria-hidden="true"
                    />
                    <span>{step}</span>
                  </li>
                ))}
              </ol>
            </div>
          )}

          {/* Explainable Situation Classification */}
          <div className="ruko-border-grad-emerald ruko-shadow-forest rounded-2xl p-6 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className="font-mono-tabular text-xs font-semibold text-[#183B35]">
                {t.guidance.classificationHeading}
              </p>
              <HighlightBadge theme="emerald">
                {t.guidance.categoryPrefix} {guidance.classification.categoryCode}
              </HighlightBadge>
            </div>

            <GradientHeading as="h2" theme="emerald" className="text-2xl">
              {guidance.classification.categoryTitle}
            </GradientHeading>
            <p className="text-sm leading-relaxed text-[#535E63]">
              {guidance.classification.explanation}
            </p>

            {guidance.classification.hasUncertainty && (
              <AlertBanner tone="caution">{t.guidance.uncertaintyNotice}</AlertBanner>
            )}
          </div>

          {/* Structured Recommendations for Paths 1, 2, and 3 */}
          {!guidance.isEmergency && (
            <div className="rounded-2xl border border-[#BDE0CF] bg-[linear-gradient(135deg,#F2FAF5_0%,#FDF8EA_100%)] ruko-shadow-forest p-6 space-y-4">
              <div>
                <h2 className="font-editorial text-2xl text-[#183B35]">{guidance.heading}</h2>
                <p className="mt-1.5 text-sm leading-relaxed text-[#535E63]">
                  {guidance.subheading}
                </p>
              </div>

              <div className="border-t border-[#BDE0CF] pt-4 space-y-3">
                <h3 className="text-xs font-semibold text-[#183B35]">
                  {t.guidance.recommendationsHeading}
                </h3>
                <ul className="space-y-2.5">
                  {guidance.recommendations.map((rec, idx) => (
                    <li
                      key={idx}
                      className="flex items-start gap-2.5 rounded-xl border border-[#C6E5D4] bg-[#FDFCF8] px-4 py-3 text-sm leading-relaxed text-[#202A29]"
                    >
                      <CheckCircle2
                        className="mt-0.5 h-4 w-4 shrink-0 text-[#2B7A58]"
                        aria-hidden="true"
                      />
                      <span>{rec}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          )}

          {/* Context-Specific Notes */}
          {guidance.contextNotes.length > 0 && (
            <div className="rounded-xl border border-[#ECCD94] bg-[#FDF7EA] p-6 space-y-2.5">
              <div className="flex items-center gap-2 text-xs font-semibold text-[#7B520D]">
                <AlertTriangle className="h-4 w-4 shrink-0 text-[#D99A35]" aria-hidden="true" />
                <span>{t.guidance.contextNotesHeading}</span>
              </div>
              <ul className="space-y-1.5 text-xs leading-relaxed text-[#7B520D]">
                {guidance.contextNotes.map((note, idx) => (
                  <li key={idx}>· {note}</li>
                ))}
              </ul>
            </div>
          )}

          {/* Official Indian Reporting Channels */}
          <div className="rounded-xl border border-[#DCE2DC] bg-white p-6 space-y-4">
            <div>
              <h2 className="text-base font-semibold text-[#202A29]">
                {t.guidance.officialResourcesHeading}
              </h2>
              <p className="mt-1 text-xs leading-relaxed text-[#56635E]">
                {t.guidance.officialResourcesIntro}
              </p>
            </div>

            <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
              {guidance.officialResources.map((res) => (
                <SafetyInstructionCard
                  key={res.id}
                  kicker={res.channel}
                  title={res.name}
                  description={res.whenToUse}
                  href={res.url}
                  telNumber={res.telNumber}
                  actionLabel={
                    res.telNumber ? t.guidance.dial1930Now : t.guidance.visitPortal
                  }
                  urgency={
                    res.id === 'helpline_1930' && guidance.isEmergency ? 'urgent' : 'normal'
                  }
                />
              ))}
            </div>
          </div>

          {/* Non-Promissory Safety Reminders */}
          <div className="rounded-xl border border-[#DCE2DC] bg-[#F7F8F4] p-5 space-y-2">
            <h3 className="text-xs font-semibold text-[#202A29]">
              {t.guidance.safetyCommitmentsHeading}
            </h3>
            <ul className="space-y-1 text-xs leading-relaxed text-[#56635E]">
              {guidance.safetyReminders.map((rem, idx) => (
                <li key={idx}>· {rem}</li>
              ))}
            </ul>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <Button
              variant="secondary"
              size="md"
              onClick={() => onRetakeAssessment(guidance.analysisId)}
              className="w-full sm:w-auto"
            >
              {t.guidance.retakeAssessment}
            </Button>

            <Button
              variant="secondary"
              size="md"
              onClick={() => onBackToAnalysis(guidance.analysisId)}
              className="w-full sm:w-auto"
            >
              {t.guidance.backToAnalysis}
            </Button>

            <Button
              variant="primary"
              size="md"
              onClick={onCheckAnother}
              className="w-full sm:w-auto"
            >
              {t.guidance.checkAnotherMessage}
            </Button>
          </div>
        </div>
      )}
    </section>
  );
};
