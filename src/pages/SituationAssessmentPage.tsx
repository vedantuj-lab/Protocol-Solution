import React, { useEffect, useState } from 'react';
import { ArrowLeft, ArrowRight, Check, ShieldCheck } from 'lucide-react';
import { apiUrl } from '../shared/apiClient.ts';
import { getTranslations } from '../shared/i18n.ts';
import type {
  AdaptiveQuestion,
  AssessmentAnswerRecord,
  AssessmentAnswerValue,
  SafetyGuidanceResult,
  ScamScenarioKind,
  SupportedLanguage,
} from '../shared/rukoTypes.ts';
import {
  AlertBanner,
  Button,
  ErrorState,
  GradientButton,
  GradientHeading,
  HighlightBadge,
  LoadingState,
  ProgressIndicator,
} from '../components/designSystem.ts';

interface SituationAssessmentPageProps {
  analysisId: string;
  language: SupportedLanguage;
  onBackToResults: () => void;
  onGuidanceReady: (guidance: SafetyGuidanceResult) => void;
}

interface NextQuestionApiResponse {
  scenario: ScamScenarioKind;
  totalMaxQuestions: number;
  currentIndex: number;
  nextQuestion: AdaptiveQuestion | null;
  done: boolean;
}

export const SituationAssessmentPage: React.FC<SituationAssessmentPageProps> = ({
  analysisId,
  language,
  onBackToResults,
  onGuidanceReady,
}) => {
  const t = getTranslations(language);

  const [answers, setAnswers] = useState<AssessmentAnswerRecord[]>([]);
  const [currentQuestion, setCurrentQuestion] = useState<AdaptiveQuestion | null>(null);
  const [scenario, setScenario] = useState<ScamScenarioKind>('general_suspicious');
  const [totalMaxQuestions, setTotalMaxQuestions] = useState<number>(3);
  const [selectedAnswer, setSelectedAnswer] = useState<AssessmentAnswerValue | null>(null);

  const [isLoadingQuestion, setIsLoadingQuestion] = useState<boolean>(true);
  const [isSubmittingGuidance, setIsSubmittingGuidance] = useState<boolean>(false);
  const [validationError, setValidationError] = useState<string | null>(null);
  const [loadError, setLoadError] = useState<string | null>(null);

  const submitFinalAssessment = async (finalAnswers: AssessmentAnswerRecord[]) => {
    setIsSubmittingGuidance(true);
    setLoadError(null);
    try {
      const res = await fetch(apiUrl('/api/assessments/submit'), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          analysisId,
          language,
          answers: finalAnswers,
        }),
      });
      if (!res.ok) {
        const errBody = (await res.json().catch(() => ({}))) as { error?: string };
        throw new Error(errBody.error || t.results.incompleteErrorBody);
      }
      const guidance = (await res.json()) as SafetyGuidanceResult;
      onGuidanceReady(guidance);
    } catch (err) {
      setLoadError(err instanceof Error ? err.message : t.results.incompleteErrorBody);
      setIsSubmittingGuidance(false);
    }
  };

  useEffect(() => {
    let active = true;
    setIsLoadingQuestion(true);
    setLoadError(null);

    fetch(apiUrl('/api/assessments/next-question'), {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        analysisId,
        language,
        answers,
      }),
    })
      .then(async (res) => {
        if (!res.ok) {
          const errBody = (await res.json().catch(() => ({}))) as { error?: string };
          throw new Error(errBody.error || t.results.incompleteErrorBody);
        }
        return (await res.json()) as NextQuestionApiResponse;
      })
      .then((data) => {
        if (!active) return;
        setScenario(data.scenario);
        setTotalMaxQuestions(data.totalMaxQuestions || 3);
        if (data.done || !data.nextQuestion) {
          if (answers.length > 0) {
            void submitFinalAssessment(answers);
          } else {
            setLoadError(t.results.incompleteErrorBody);
          }
          return;
        }
        setCurrentQuestion(data.nextQuestion);
        setIsLoadingQuestion(false);
      })
      .catch((err) => {
        if (active) {
          setLoadError(err instanceof Error ? err.message : t.results.incompleteErrorBody);
          setIsLoadingQuestion(false);
        }
      });

    return () => {
      active = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [analysisId, language, answers]);

  const handleBack = () => {
    setValidationError(null);
    if (answers.length === 0) {
      onBackToResults();
      return;
    }
    const previous = answers[answers.length - 1];
    setAnswers((prev) => prev.slice(0, -1));
    setSelectedAnswer(previous.answer);
  };

  const handleContinue = () => {
    if (!currentQuestion) return;
    if (!selectedAnswer) {
      setValidationError(t.assessment.selectAnswerError);
      return;
    }
    setValidationError(null);

    const nextRecord: AssessmentAnswerRecord = {
      questionId: currentQuestion.id,
      questionPrompt: currentQuestion.prompt,
      signalRole: currentQuestion.signalRole,
      answer: selectedAnswer,
    };

    const updatedAnswers = [...answers, nextRecord];
    setSelectedAnswer(null);

    if (updatedAnswers.length >= totalMaxQuestions) {
      void submitFinalAssessment(updatedAnswers);
    } else {
      setAnswers(updatedAnswers);
    }
  };

  const workflowSteps = [
    { id: 'submit', label: t.checker.modeMessage },
    { id: 'analyze', label: t.results.section2Title.split('·')[1]?.trim() || 'Findings' },
    { id: 'assess', label: t.assessment.pageTitle },
    { id: 'guide', label: t.guidance.recommendationsHeading.split(' ')[0] || 'Guidance' },
  ];

  const answerChoices: Array<{ value: AssessmentAnswerValue; label: string }> = [
    { value: 'yes', label: t.assessment.yes },
    { value: 'no', label: t.assessment.no },
    { value: 'not_sure', label: t.assessment.notSure },
  ];

  const currentQuestionNumber = Math.min(answers.length + 1, totalMaxQuestions);

  return (
    <section className="mx-auto max-w-3xl px-4 sm:px-6 py-8 md:py-12 space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <button
          type="button"
          onClick={onBackToResults}
          className="inline-flex min-h-[44px] items-center gap-2 rounded-lg px-2 text-xs font-medium text-[#56635E] hover:text-[#173E3A] cursor-pointer"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          <span>{t.nav.backToResults}</span>
        </button>

        <HighlightBadge theme="coral">
          {t.assessment.scenarioLabels[scenario]}
        </HighlightBadge>
      </div>

      <ProgressIndicator steps={workflowSteps} currentIndex={2} label="Assessment progress" />

      <div className="space-y-2">
        <GradientHeading as="h1" theme="coral" className="text-2xl sm:text-3xl">
          {t.assessment.pageTitle}
        </GradientHeading>
        <p className="text-sm leading-relaxed text-[#535E63]">{t.assessment.pageSubtitle}</p>
      </div>

      {isSubmittingGuidance ? (
        <LoadingState title={t.assessment.submitting} stageLabel={t.assessment.privacyNote} />
      ) : loadError ? (
        <ErrorState
          title={t.results.incompleteErrorTitle}
          message={loadError}
          onRetry={onBackToResults}
          retryLabel={t.nav.backToResults}
        />
      ) : isLoadingQuestion || !currentQuestion ? (
        <LoadingState title={t.results.loadingTitle} stageLabel={t.results.loadingStage} />
      ) : (
        <div className="ruko-enter ruko-border-grad-coral ruko-shadow-coral rounded-2xl p-5 sm:p-8 space-y-6">
          <div className="flex items-center justify-between gap-3 border-b border-[#F2C3B2] pb-4">
            <span className="font-mono-tabular text-xs font-semibold text-[#C45329]">
              {t.assessment.questionProgress} {currentQuestionNumber} / {totalMaxQuestions}
            </span>
            <div className="flex items-center gap-1.5" aria-hidden="true">
              {Array.from({ length: totalMaxQuestions }).map((_, idx) => (
                <span
                  key={idx}
                  className={`h-2 w-6 rounded-full transition-colors ${
                    idx < currentQuestionNumber
                      ? 'bg-[linear-gradient(90deg,#C45329,#DFBA74)]'
                      : 'bg-[#FADBC8]'
                  }`}
                />
              ))}
            </div>
          </div>

          <div className="space-y-2">
            <h2 className="text-lg font-semibold leading-snug text-[#202A29] sm:text-xl">
              {currentQuestion.prompt}
            </h2>
            <p className="text-xs leading-relaxed text-[#56635E]">
              {currentQuestion.helperText}
            </p>
          </div>

          <div
            role="radiogroup"
            aria-label={currentQuestion.prompt}
            className="grid grid-cols-1 gap-3 sm:grid-cols-3"
          >
            {answerChoices.map((choice) => {
              const isSelected = selectedAnswer === choice.value;
              return (
                <button
                  key={choice.value}
                  type="button"
                  role="radio"
                  aria-checked={isSelected}
                  onClick={() => {
                    setSelectedAnswer(choice.value);
                    if (validationError) setValidationError(null);
                  }}
                  className={`flex min-h-[54px] items-center justify-between gap-3 rounded-xl border px-4 py-3 text-left text-sm font-medium transition-all duration-150 cursor-pointer ${
                    isSelected
                      ? 'border-[#C45329] bg-[linear-gradient(135deg,#FDECE4_0%,#FBE4EA_100%)] text-[#9C3A19] ruko-shadow-coral'
                      : 'border-[#EBD3C8] bg-[#FDFCF8] text-[#202A29] hover:border-[#E57C35] hover:bg-[#FEF6F2]'
                  }`}
                >
                  <span>{choice.label}</span>
                  <span
                    className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-md border ${
                      isSelected
                        ? 'border-[#C45329] bg-[#C45329] text-white'
                        : 'border-[#DFB7A5] bg-white'
                    }`}
                    aria-hidden="true"
                  >
                    {isSelected && <Check className="h-3.5 w-3.5" />}
                  </span>
                </button>
              );
            })}
          </div>

          {validationError && (
            <AlertBanner tone="caution">{validationError}</AlertBanner>
          )}

          <div className="flex flex-col-reverse gap-3 border-t border-[#F2C3B2] pt-5 sm:flex-row sm:items-center sm:justify-between">
            <Button
              type="button"
              variant="secondary"
              size="lg"
              onClick={handleBack}
              leftIcon={<ArrowLeft className="h-4 w-4" />}
              className="w-full sm:w-auto"
            >
              {t.assessment.back}
            </Button>

            <GradientButton
              type="button"
              theme="coral"
              size="lg"
              onClick={handleContinue}
              rightIcon={<ArrowRight className="h-4 w-4" />}
              className="w-full sm:w-auto"
            >
              {currentQuestionNumber === totalMaxQuestions
                ? t.assessment.finish
                : t.assessment.continue}
            </GradientButton>
          </div>
        </div>
      )}

      <div className="flex items-start gap-2.5 rounded-xl border border-[#DCE2DC] bg-white p-4 text-xs leading-relaxed text-[#56635E]">
        <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-[#2F5D4E]" aria-hidden="true" />
        <p>{t.assessment.privacyNote}</p>
      </div>
    </section>
  );
};
