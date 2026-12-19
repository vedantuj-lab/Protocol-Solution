import React from 'react';
import { Check } from 'lucide-react';
import type { AssessmentQuestion } from '../../shared/rukoTypes.ts';

interface QuestionCardProps {
  questionNumber: number;
  totalQuestions: number;
  question: AssessmentQuestion;
  selectedOptionId: string | null;
  onSelect: (optionId: string) => void;
  disabled?: boolean;
}

export const QuestionCard: React.FC<QuestionCardProps> = ({
  questionNumber,
  totalQuestions,
  question,
  selectedOptionId,
  onSelect,
  disabled = false,
}) => {
  return (
    <div className="rounded-xl border border-[#DCE2DC] bg-white p-5 space-y-4">
      <div className="flex items-center justify-between gap-2">
        <span className="font-mono-tabular text-xs text-[#2F5D4E]">
          Situation Question {questionNumber} of {totalQuestions}
        </span>
      </div>

      <h4 className="text-base font-semibold text-[#202A29] leading-snug">
        {question.prompt}
      </h4>

      <div role="radiogroup" aria-label={question.prompt} className="space-y-2.5">
        {question.options.map((option) => {
          const isSelected = selectedOptionId === option.id;
          return (
            <button
              key={option.id}
              type="button"
              role="radio"
              aria-checked={isSelected}
              disabled={disabled}
              onClick={() => onSelect(option.id)}
              className={`flex min-h-[48px] w-full items-center justify-between gap-3 rounded-lg border px-4 py-3 text-left text-sm transition-colors duration-150 cursor-pointer disabled:opacity-60 ${
                isSelected
                  ? 'border-[#173E3A] bg-[#EFF2EC] font-medium text-[#173E3A]'
                  : 'border-[#DCE2DC] bg-[#F7F8F4] text-[#202A29] hover:border-[#558A78] hover:bg-white'
              }`}
            >
              <span>{option.label}</span>
              <span
                className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-md border ${
                  isSelected
                    ? 'border-[#173E3A] bg-[#173E3A] text-white'
                    : 'border-[#C5CEC5] bg-white'
                }`}
                aria-hidden="true"
              >
                {isSelected && <Check className="h-3.5 w-3.5" />}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
};
