import React from 'react';
import { Loader2 } from 'lucide-react';

interface LoadingStateProps {
  title: string;
  stageLabel: string;
}

export const LoadingState: React.FC<LoadingStateProps> = ({ title, stageLabel }) => {
  return (
    <div
      aria-busy="true"
      aria-live="polite"
      className="ruko-enter rounded-xl border border-[#DCE2DC] bg-white p-6 space-y-5"
    >
      <div className="flex items-center gap-3">
        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-[#EFF2EC] text-[#173E3A]">
          <Loader2 className="h-5 w-5 animate-spin" aria-hidden="true" />
        </div>
        <div>
          <h3 className="text-base font-semibold text-[#202A29]">{title}</h3>
          <p className="font-mono-tabular text-xs text-[#56635E]">{stageLabel}</p>
        </div>
      </div>

      <div className="space-y-3 pt-1">
        <div className="ruko-skeleton h-4 w-3/4 rounded bg-[#EFF2EC]" />
        <div className="ruko-skeleton h-4 w-full rounded bg-[#EFF2EC]" />
        <div className="ruko-skeleton h-4 w-5/6 rounded bg-[#EFF2EC]" />
      </div>

      <div className="grid grid-cols-1 gap-3 pt-2 sm:grid-cols-2">
        <div className="ruko-skeleton h-20 rounded-lg border border-[#DCE2DC] bg-[#F7F8F4]" />
        <div className="ruko-skeleton h-20 rounded-lg border border-[#DCE2DC] bg-[#F7F8F4]" />
      </div>
    </div>
  );
};
