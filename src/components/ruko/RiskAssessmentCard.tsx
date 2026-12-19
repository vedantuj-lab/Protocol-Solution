import React from 'react';
import { getTranslations } from '../../shared/i18n.ts';
import type { AnalysisResult, RiskSignalLevel, SupportedLanguage } from '../../shared/rukoTypes.ts';
import { AlertBanner } from '../ui/AlertBanner.tsx';
import { StatusBadge, type StatusTone } from '../ui/StatusBadge.tsx';

interface RiskAssessmentCardProps {
  analysis: AnalysisResult;
  language: SupportedLanguage;
  onOpenLimitations?: () => void;
}

function mapRiskToTone(level: RiskSignalLevel): StatusTone {
  switch (level) {
    case 'suspicious_indicators_detected':
      return 'danger';
    case 'potentially_risky':
      return 'caution';
    case 'no_strong_indicators_detected':
      return 'neutral';
    case 'unable_to_assess_reliably':
      return 'pending';
  }
}

export const RiskAssessmentCard: React.FC<RiskAssessmentCardProps> = ({
  analysis,
  language,
  onOpenLimitations,
}) => {
  const t = getTranslations(language);
  const tone = mapRiskToTone(analysis.riskSignalLevel);
  const statusLabel =
    t.results.riskStatusLabels[analysis.riskSignalLevel] ||
    t.results.riskStatusLabels.unable_to_assess_reliably;

  return (
    <div className="ruko-enter ruko-border-grad-purple ruko-shadow-purple rounded-2xl p-6 space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[#535E63]">
        <span className="font-mono-tabular text-[#4E347A] font-semibold">
          {t.results.section1Title}
        </span>
        <span className="font-mono-tabular">
          {analysis.submissionType.toUpperCase()} · {new Date(analysis.createdAt).toLocaleString()}
        </span>
      </div>

      <StatusBadge tone={tone} label={statusLabel} />

      {analysis.credentialWarning && (
        <AlertBanner tone="caution" title={t.results.credentialMaskedTitle}>
          {analysis.credentialWarning}
        </AlertBanner>
      )}

      {analysis.promptInjectionDetected && (
        <AlertBanner tone="info" title={t.results.promptInjectionTitle}>
          {t.results.promptInjectionBody}
        </AlertBanner>
      )}

      <div>
        <h3 className="font-editorial text-xl ruko-text-grad-purple">{t.results.summaryHeading}</h3>
        <p className="mt-2 text-sm leading-relaxed text-[#202A29]">{analysis.summary}</p>
      </div>

      {(analysis.highRiskRequests.length > 0 || analysis.suspiciousCombinations.length > 0) && (
        <div className="grid grid-cols-1 gap-4 border-t border-[#DCE2DC] pt-4 md:grid-cols-2">
          {analysis.highRiskRequests.length > 0 && (
            <div className="rounded-lg border border-[#E6B8B8] bg-[#FCF0F0] p-4 space-y-1.5">
              <p className="text-xs font-semibold text-[#922B2B]">
                {t.results.highRiskRequestsTitle}
              </p>
              <ul className="space-y-1 text-xs leading-relaxed text-[#922B2B]">
                {analysis.highRiskRequests.map((req, idx) => (
                  <li key={idx}>· {req}</li>
                ))}
              </ul>
            </div>
          )}

          {analysis.suspiciousCombinations.length > 0 && (
            <div className="rounded-lg border border-[#ECCD94] bg-[#FDF7EA] p-4 space-y-1.5">
              <p className="text-xs font-semibold text-[#7B520D]">
                {t.results.combinationsTitle}
              </p>
              <ul className="space-y-1 text-xs leading-relaxed text-[#7B520D]">
                {analysis.suspiciousCombinations.map((combo, idx) => (
                  <li key={idx}>· {combo}</li>
                ))}
              </ul>
            </div>
          )}
        </div>
      )}

      <div className="border-t border-[#DCE2DC] pt-4 space-y-2">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h4 className="text-xs font-semibold text-[#202A29]">
            {t.results.limitationsHeading}
          </h4>
          {onOpenLimitations && (
            <button
              type="button"
              onClick={onOpenLimitations}
              className="text-xs font-medium text-[#173E3A] hover:underline underline-offset-2 cursor-pointer"
            >
              {t.results.readMethodology}
            </button>
          )}
        </div>
        <p className="text-xs leading-relaxed text-[#56635E]">{analysis.uncertaintyNote}</p>
        <ul className="space-y-1 text-xs leading-relaxed text-[#56635E]">
          {analysis.limitations.map((lim, idx) => (
            <li key={idx}>· {lim}</li>
          ))}
        </ul>
      </div>
    </div>
  );
};
