import React from 'react';
import { Check } from 'lucide-react';

export interface ProgressStep {
  id: string;
  label: string;
}

interface ProgressIndicatorProps {
  steps: ProgressStep[];
  currentIndex: number;
  label?: string;
}

export const ProgressIndicator: React.FC<ProgressIndicatorProps> = ({
  steps,
  currentIndex,
  label = 'Workflow progress',
}) => {
  const safeIndex = Math.max(0, Math.min(steps.length - 1, currentIndex));
  const percent =
    steps.length > 1 ? Math.round(((safeIndex + 1) / steps.length) * 100) : 100;

  return (
    <div aria-label={label} className="space-y-3">
      <div className="flex items-center justify-between text-xs text-[#56635E]">
        <span className="font-medium text-[#202A29]">{label}</span>
        <span className="font-mono-tabular">
          Step {safeIndex + 1} of {steps.length}
        </span>
      </div>

      <div
        role="progressbar"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={percent}
        className="h-1.5 w-full overflow-hidden rounded-full bg-[#EFF2EC]"
      >
        <div
          className="h-full bg-[#173E3A] transition-transform duration-200 origin-left"
          style={{ transform: `scaleX(${percent / 100})` }}
        />
      </div>

      <ol className="grid grid-cols-2 gap-2 sm:grid-cols-4">
        {steps.map((step, idx) => {
          const isComplete = idx < safeIndex;
          const isCurrent = idx === safeIndex;
          return (
            <li
              key={step.id}
              className={`flex items-center gap-2 text-xs ${
                isCurrent
                  ? 'font-semibold text-[#173E3A]'
                  : isComplete
                    ? 'text-[#1E593E]'
                    : 'text-[#56635E]'
              }`}
            >
              <span
                className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-md font-mono-tabular text-[11px] ${
                  isComplete
                    ? 'bg-[#EFF7F3] text-[#1E593E] border border-[#B5DEC9]'
                    : isCurrent
                      ? 'bg-[#173E3A] text-white'
                      : 'bg-[#EFF2EC] text-[#56635E]'
                }`}
              >
                {isComplete ? <Check className="h-3 w-3" aria-hidden="true" /> : idx + 1}
              </span>
              <span className="truncate">{step.label}</span>
            </li>
          );
        })}
      </ol>
    </div>
  );
};
