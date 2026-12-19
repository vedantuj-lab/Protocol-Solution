import React from 'react';
import { ExternalLink, PhoneCall } from 'lucide-react';

interface SafetyInstructionCardProps {
  kicker: string;
  title: string;
  description: string;
  actionLabel?: string;
  href?: string;
  telNumber?: string;
  urgency?: 'normal' | 'urgent';
}

export const SafetyInstructionCard: React.FC<SafetyInstructionCardProps> = ({
  kicker,
  title,
  description,
  actionLabel,
  href,
  telNumber,
  urgency = 'normal',
}) => {
  return (
    <div
      className={`flex flex-col justify-between rounded-xl border p-5 transition-colors duration-150 ${
        urgency === 'urgent'
          ? 'border-[#ECCD94] bg-[#FDF7EA]'
          : 'border-[#DCE2DC] bg-[#F7F8F4] hover:border-[#C5CEC5]'
      }`}
    >
      <div>
        <p
          className={`font-mono-tabular text-xs font-medium ${
            urgency === 'urgent' ? 'text-[#7B520D]' : 'text-[#2F5D4E]'
          }`}
        >
          {kicker}
        </p>
        <h4 className="mt-1.5 text-base font-semibold text-[#202A29]">{title}</h4>
        <p className="mt-2 text-xs leading-relaxed text-[#56635E] break-words">{description}</p>
      </div>

      {href && (
        <a
          href={href}
          target="_blank"
          rel="noopener noreferrer"
          className="mt-4 inline-flex min-h-[44px] items-center gap-1.5 text-xs font-semibold text-[#173E3A] hover:underline underline-offset-2 break-words"
        >
          <span>{actionLabel || `Visit ${href.replace('https://', '')}`}</span>
          <ExternalLink className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
        </a>
      )}

      {!href && telNumber && (
        <a
          href={`tel:${telNumber}`}
          className="mt-4 inline-flex min-h-[44px] items-center gap-1.5 text-xs font-semibold text-[#173E3A] hover:underline underline-offset-2 break-words"
        >
          <PhoneCall className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
          <span>{actionLabel || `Call ${telNumber}`}</span>
        </a>
      )}
    </div>
  );
};
