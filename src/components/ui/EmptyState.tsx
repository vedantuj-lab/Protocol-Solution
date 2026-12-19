import React from 'react';
import { Shield } from 'lucide-react';

interface EmptyStateProps {
  title: string;
  description: string;
  highlights?: string[];
  footerNote?: React.ReactNode;
}

export const EmptyState: React.FC<EmptyStateProps> = ({
  title,
  description,
  highlights = [],
  footerNote,
}) => {
  return (
    <div className="flex h-full flex-col justify-between rounded-xl border border-[#DCE2DC] bg-white p-6">
      <div>
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-[#DCE2DC] bg-[#F7F8F4] text-[#173E3A]">
            <Shield className="h-5 w-5" aria-hidden="true" />
          </div>
          <h3 className="text-base font-semibold text-[#202A29]">{title}</h3>
        </div>

        <p className="mt-3 text-sm leading-relaxed text-[#56635E]">{description}</p>

        {highlights.length > 0 && (
          <div className="mt-5 border-t border-[#DCE2DC] pt-4">
            <ul className="space-y-2 text-xs leading-relaxed text-[#56635E]">
              {highlights.map((item, idx) => (
                <li key={idx}>· {item}</li>
              ))}
            </ul>
          </div>
        )}
      </div>

      {footerNote && (
        <div className="mt-6 rounded-lg border border-[#DCE2DC] bg-[#F7F8F4] p-4">
          {footerNote}
        </div>
      )}
    </div>
  );
};
