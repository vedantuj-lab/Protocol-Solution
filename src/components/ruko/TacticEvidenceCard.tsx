import React from 'react';
import { getTranslations } from '../../shared/i18n.ts';
import type { SupportedLanguage, TacticFinding } from '../../shared/rukoTypes.ts';

interface TacticEvidenceCardProps {
  tactic: TacticFinding;
  language: SupportedLanguage;
  analysisLanguage: SupportedLanguage;
}

export const TacticEvidenceCard: React.FC<TacticEvidenceCardProps> = ({
  tactic,
  language,
  analysisLanguage,
}) => {
  const t = getTranslations(language);
  const localizedTactic = t.tactics[tactic.tacticId];
  const useOriginalAiCopy = language === analysisLanguage;

  const displayName = localizedTactic?.name || tactic.label;
  const displayExplanation = useOriginalAiCopy
    ? tactic.explanation || localizedTactic?.plainRiskWhy
    : localizedTactic?.plainRiskWhy || tactic.explanation;
  const displayWhyMatters = useOriginalAiCopy
    ? tactic.reason || localizedTactic?.plainRiskWhy
    : localizedTactic?.plainRiskWhy || tactic.reason;

  const confidenceLabel =
    t.results.confidenceLabel[tactic.confidence] || t.results.confidenceLabel.medium;

  return (
    <article className="rounded-xl border border-[#D7CBEA] bg-[#F7F4FC] p-5 space-y-3 transition-all duration-150 hover:border-[#4E347A]/50 ruko-shadow-purple">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h3 className="text-sm font-semibold text-[#36215C]">{displayName}</h3>
        <span className="font-mono-tabular text-[11px] font-medium text-[#4E347A]">
          {confidenceLabel}
        </span>
      </div>

      {tactic.evidenceSnippets.length > 0 && (
        <div className="space-y-1.5">
          <p className="font-mono-tabular text-[11px] font-medium text-[#535E63]">
            {t.results.exactEvidenceLabel}
          </p>
          {tactic.evidenceSnippets.map((snippet, idx) => (
            <blockquote
              key={idx}
              className="rounded-lg border border-[#DDD3EE] bg-[#FDFCF8] px-3 py-2 font-mono-tabular text-xs text-[#202A29] break-words"
            >
              &ldquo;{snippet}&rdquo;
            </blockquote>
          ))}
        </div>
      )}

      <div>
        <p className="font-mono-tabular text-[11px] font-medium text-[#535E63]">
          {t.results.explanationLabel}
        </p>
        <p className="mt-1 text-xs leading-relaxed text-[#202A29]">{displayExplanation}</p>
      </div>

      <div className="border-t border-[#DFD6EE] pt-2.5">
        <p className="font-mono-tabular text-[11px] font-medium text-[#4E347A]">
          {t.results.whyThisMattersLabel}
        </p>
        <p className="mt-1 text-xs leading-relaxed text-[#535E63]">{displayWhyMatters}</p>
      </div>
    </article>
  );
};
