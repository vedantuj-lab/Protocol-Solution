import React, { useEffect, useState } from 'react';
import { ArrowLeft, ArrowRight, ChevronDown, ChevronUp, RotateCcw, Trash2 } from 'lucide-react';
import { apiUrl } from '../shared/apiClient.ts';
import { getTranslations } from '../shared/i18n.ts';
import type {
  AnalysisResult,
  SupportedLanguage,
  UrlThreatStatus,
} from '../shared/rukoTypes.ts';
import {
  AlertBanner,
  Button,
  ErrorState,
  GradientButton,
  HighlightBadge,
  LoadingState,
  ProgressIndicator,
  RiskAssessmentCard,
  StatusBadge,
  TacticEvidenceCard,
  useToast,
} from '../components/designSystem.ts';
import type { StatusTone } from '../components/ui/StatusBadge.tsx';

interface AnalysisResultsPageProps {
  analysisId: string;
  language: SupportedLanguage;
  initialResult: AnalysisResult | null;
  onContinueToAssessment: (analysis: AnalysisResult) => void;
  onCheckAnother: () => void;
  onNavigateHome: () => void;
  onOpenMethodology: () => void;
}

function isCompleteAnalysisPayload(data: unknown): data is AnalysisResult {
  if (!data || typeof data !== 'object') return false;
  const candidate = data as Partial<AnalysisResult>;
  return Boolean(
    typeof candidate.analysisId === 'string' &&
      candidate.analysisId.length > 0 &&
      typeof candidate.riskSignalLevel === 'string' &&
      typeof candidate.summary === 'string' &&
      Array.isArray(candidate.tactics) &&
      Array.isArray(candidate.limitations),
  );
}

function mapUrlThreatToTone(status: UrlThreatStatus): StatusTone {
  switch (status) {
    case 'known_threat_indicator_found':
      return 'caution';
    case 'no_known_threat_indicator_found':
      return 'neutral';
    case 'could_not_be_checked':
    case 'service_unavailable':
      return 'pending';
  }
}

export const AnalysisResultsPage: React.FC<AnalysisResultsPageProps> = ({
  analysisId,
  language,
  initialResult,
  onContinueToAssessment,
  onCheckAnother,
  onNavigateHome,
  onOpenMethodology,
}) => {
  const t = getTranslations(language);
  const { pushToast } = useToast();

  const [result, setResult] = useState<AnalysisResult | null>(
    initialResult && initialResult.analysisId === analysisId && isCompleteAnalysisPayload(initialResult)
      ? initialResult
      : null,
  );
  const [isLoading, setIsLoading] = useState<boolean>(!result);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [showSubmittedContent, setShowSubmittedContent] = useState(false);
  const [isDeletingRecord, setIsDeletingRecord] = useState(false);
  const [recordDeleted, setRecordDeleted] = useState(false);

  useEffect(() => {
    if (
      initialResult &&
      initialResult.analysisId === analysisId &&
      isCompleteAnalysisPayload(initialResult)
    ) {
      setResult(initialResult);
      setIsLoading(false);
      setLoadError(null);
      return;
    }

    let active = true;
    setIsLoading(true);
    setLoadError(null);

    fetch(apiUrl(`/api/analyses/${encodeURIComponent(analysisId)}`))
      .then(async (res) => {
        if (!res.ok) {
          const body = (await res.json().catch(() => ({}))) as { error?: string };
          throw new Error(body.error || t.results.incompleteErrorBody);
        }
        return (await res.json()) as unknown;
      })
      .then((data) => {
        if (!active) return;
        if (!isCompleteAnalysisPayload(data)) {
          setLoadError(t.results.incompleteErrorBody);
          setResult(null);
          return;
        }
        setResult(data);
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
  }, [analysisId, initialResult, t.results.incompleteErrorBody]);

  const workflowSteps = [
    { id: 'submit', label: t.checker.modeMessage },
    { id: 'analyze', label: t.results.section2Title.split('·')[1]?.trim() || 'Findings' },
    { id: 'assess', label: t.assessment.pageTitle },
    { id: 'guide', label: t.guidance.recommendationsHeading.split(' ')[0] || 'Guidance' },
  ];

  const reviewableContent =
    result?.submittedContent || result?.extractedOcrText || null;

  return (
    <section className="mx-auto max-w-5xl px-4 sm:px-6 py-8 md:py-12 space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <button
          type="button"
          onClick={onNavigateHome}
          className="inline-flex min-h-[44px] items-center gap-2 rounded-lg px-2 text-xs font-medium text-[#56635E] hover:text-[#173E3A] cursor-pointer"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          <span>{t.nav.backToHome}</span>
        </button>

        <Button
          variant="secondary"
          size="sm"
          onClick={onCheckAnother}
          leftIcon={<RotateCcw className="h-3.5 w-3.5" />}
        >
          {t.results.checkAnother}
        </Button>
      </div>

      <ProgressIndicator steps={workflowSteps} currentIndex={1} label="Analysis progress" />

      {isLoading ? (
        <LoadingState
          title={t.results.loadingTitle}
          stageLabel={t.results.loadingStage}
        />
      ) : loadError || !result ? (
        <ErrorState
          title={t.results.incompleteErrorTitle}
          message={loadError || t.results.incompleteErrorBody}
          onRetry={onCheckAnother}
          retryLabel={t.results.returnCheckerCta}
        />
      ) : (
        <div className="space-y-6">
          {/* SECTION 1 – OVERALL ASSESSMENT */}
          <RiskAssessmentCard
            analysis={result}
            language={language}
            onOpenLimitations={onOpenMethodology}
          />

          {result.submissionType === 'screenshot' && result.extractedOcrText && (
            <div className="rounded-xl border border-[#DCE2DC] bg-white p-6 space-y-2.5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 className="text-sm font-semibold text-[#202A29]">
                  {t.results.ocrSectionTitle}
                </h2>
                <span className="font-mono-tabular text-[11px] text-[#56635E]">
                  {result.ocrSource === 'tesseract_and_gemini'
                    ? 'Tesseract.js + AI Verification'
                    : result.ocrSource === 'gemini_vision_fallback'
                      ? 'Multimodal OCR'
                      : 'Tesseract.js OCR'}
                </span>
              </div>
              <pre className="whitespace-pre-wrap break-words overflow-x-auto rounded-lg border border-[#DCE2DC] bg-[#F7F8F4] p-4 font-mono-tabular text-xs leading-relaxed text-[#202A29]">
                {result.extractedOcrText}
              </pre>
            </div>
          )}

          {/* SECTION 2 – WHAT RUKO NOTICED */}
          <div className="rounded-2xl border border-[#D7CBEA] bg-[#FDFCF8] p-6 space-y-4 ruko-shadow-purple">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="text-base font-semibold text-[#36215C]">
                {t.results.section2Title}
              </h2>
              <HighlightBadge theme="purple">
                {result.tactics.length} {t.results.tacticsFoundSuffix}
              </HighlightBadge>
            </div>

            {result.tactics.length === 0 ? (
              <p className="text-sm leading-relaxed text-[#535E63]">{t.results.noTacticsBody}</p>
            ) : (
              <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                {result.tactics.map((tactic) => (
                  <TacticEvidenceCard
                    key={tactic.tacticId}
                    tactic={tactic}
                    language={language}
                    analysisLanguage={result.language}
                  />
                ))}
              </div>
            )}
          </div>

          {/* SECTION 3 – WHY THIS MAY BE RISKY */}
          <div className="rounded-2xl border border-[#D7CBEA] bg-[#F8F5FC] p-6 space-y-3">
            <h2 className="text-base font-semibold text-[#36215C]">
              {t.results.section3Title}
            </h2>
            <p className="text-sm leading-relaxed text-[#202A29]">
              {result.riskSignalLevel === 'unable_to_assess_reliably'
                ? t.results.whyRiskyIntroUnable
                : result.tactics.length > 0
                  ? t.results.whyRiskyIntroDetected
                  : t.results.whyRiskyIntroNone}
            </p>

            {result.tactics.length > 0 && (
              <ul className="space-y-2 border-t border-[#DCE2DC] pt-3">
                {result.tactics.map((tactic) => {
                  const localized = t.tactics[tactic.tacticId];
                  return (
                    <li
                      key={tactic.tacticId}
                      className="text-xs leading-relaxed text-[#56635E]"
                    >
                      <span className="font-semibold text-[#202A29]">
                        {localized?.name || tactic.label}:
                      </span>{' '}
                      {localized?.plainRiskWhy || tactic.explanation}
                    </li>
                  );
                })}
              </ul>
            )}

            {result.tactics.length > 0 && (
              <p className="text-xs leading-relaxed text-[#56635E]">
                {t.results.whyRiskyMixedLangNote}
              </p>
            )}
          </div>

          {/* SECTION 4 – URL ASSESSMENT (only when a URL was submitted or extracted) */}
          {result.urlSignals.length > 0 && (
            <div className="rounded-xl border border-[#DCE2DC] bg-white p-6 space-y-4">
              <h2 className="text-base font-semibold text-[#202A29]">
                {t.results.section4Title}
              </h2>

              <div className="space-y-3">
                {result.urlSignals.map((sig, idx) => (
                  <div
                    key={idx}
                    className="rounded-xl border border-[#DCE2DC] bg-[#F7F8F4] p-4 space-y-2.5"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <p className="font-mono-tabular text-xs font-medium text-[#202A29] break-all">
                        {sig.normalizedHost} ({sig.scheme})
                      </p>
                      <StatusBadge
                        tone={mapUrlThreatToTone(sig.threatStatus)}
                        label={t.results.urlStatusLabels[sig.threatStatus]}
                      />
                    </div>

                    {sig.flags.length > 0 ? (
                      <ul className="space-y-1 text-xs text-[#202A29]">
                        {sig.flags.map((flag, fIdx) => (
                          <li key={fIdx}>· {flag}</li>
                        ))}
                      </ul>
                    ) : (
                      <p className="text-xs text-[#56635E]">{t.results.urlNoStructuralFlags}</p>
                    )}

                    <p className="text-xs leading-relaxed text-[#56635E]">{sig.note}</p>
                  </div>
                ))}
              </div>

              <AlertBanner tone="info">{t.results.urlSafetyDisclaimer}</AlertBanner>
            </div>
          )}

          {/* SECTION 5 – NEXT STEP */}
          <div className="ruko-border-grad-purple ruko-shadow-purple rounded-2xl p-6 space-y-5">
            <div className="space-y-1.5">
              <p className="font-mono-tabular text-xs font-semibold text-[#4E347A]">
                {t.results.section5Title}
              </p>
              <p className="text-sm leading-relaxed text-[#202A29]">
                {t.results.continueAssessmentNote}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <GradientButton
                theme="purple"
                size="lg"
                onClick={() => onContinueToAssessment(result)}
                rightIcon={<ArrowRight className="h-4 w-4" />}
                className="w-full sm:w-auto"
              >
                {t.results.continueAssessmentCta}
              </GradientButton>

              <Button
                variant="secondary"
                size="md"
                onClick={onCheckAnother}
                className="w-full sm:w-auto"
              >
                {t.results.returnCheckerCta}
              </Button>

              <button
                type="button"
                onClick={onOpenMethodology}
                className="min-h-[44px] px-2 text-xs font-medium text-[#173E3A] hover:underline underline-offset-4 cursor-pointer"
              >
                {t.results.limitationsHeading}
              </button>

              <button
                type="button"
                disabled={isDeletingRecord || recordDeleted}
                onClick={async () => {
                  setIsDeletingRecord(true);
                  try {
                    const res = await fetch(
                      apiUrl(`/api/analyses/${encodeURIComponent(result.analysisId)}`),
                      { method: 'DELETE' },
                    );
                    if (res.ok || res.status === 404) {
                      setRecordDeleted(true);
                      pushToast('Saved check record deleted from server storage.', 'success');
                    } else {
                      pushToast('Could not delete record right now. It will still auto-expire in 24 hours.', 'caution');
                    }
                  } catch {
                    pushToast('Unable to reach server to delete record.', 'caution');
                  } finally {
                    setIsDeletingRecord(false);
                  }
                }}
                className="inline-flex min-h-[44px] items-center gap-1.5 px-2 text-xs font-medium text-[#56635E] hover:text-[#922B2B] hover:underline underline-offset-4 cursor-pointer disabled:opacity-60"
              >
                <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                <span>
                  {recordDeleted
                    ? 'Record deleted'
                    : isDeletingRecord
                      ? 'Deleting...'
                      : 'Delete saved record'}
                </span>
              </button>
            </div>

            {reviewableContent && (
              <div className="border-t border-[#DCE2DC] pt-4">
                <button
                  type="button"
                  aria-expanded={showSubmittedContent}
                  onClick={() => setShowSubmittedContent((prev) => !prev)}
                  className="inline-flex min-h-[44px] items-center gap-1.5 text-xs font-medium text-[#56635E] hover:text-[#173E3A] cursor-pointer"
                >
                  {showSubmittedContent ? (
                    <ChevronUp className="h-4 w-4" aria-hidden="true" />
                  ) : (
                    <ChevronDown className="h-4 w-4" aria-hidden="true" />
                  )}
                  <span>
                    {showSubmittedContent
                      ? t.results.reviewContentToggleHide
                      : t.results.reviewContentToggleShow}
                  </span>
                </button>

                {showSubmittedContent && (
                  <div className="mt-3 space-y-1.5">
                    <p className="font-mono-tabular text-[11px] font-medium text-[#56635E]">
                      {t.results.reviewContentTitle}
                    </p>
                    <pre className="whitespace-pre-wrap break-words overflow-x-auto rounded-lg border border-[#DCE2DC] bg-[#F7F8F4] p-4 font-mono-tabular text-xs leading-relaxed text-[#202A29]">
                      {reviewableContent}
                    </pre>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      )}
    </section>
  );
};
