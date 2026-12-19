import React from 'react';
import { AlertTriangle, CheckCircle2, Clock, Info, ShieldAlert } from 'lucide-react';

export type StatusTone = 'danger' | 'caution' | 'success' | 'neutral' | 'pending';

interface StatusBadgeProps {
  tone: StatusTone;
  label: string;
  monoMeta?: string;
}

const TONE_MAP: Record<
  StatusTone,
  { container: string; icon: React.ReactNode }
> = {
  danger: {
    container: 'border-[#E6B8B8] bg-[#FCF0F0] text-[#922B2B]',
    icon: <ShieldAlert className="h-4 w-4 shrink-0 text-[#C94D4D]" aria-hidden="true" />,
  },
  caution: {
    container: 'border-[#ECCD94] bg-[#FDF7EA] text-[#7B520D]',
    icon: <AlertTriangle className="h-4 w-4 shrink-0 text-[#D99A35]" aria-hidden="true" />,
  },
  success: {
    container: 'border-[#B5DEC9] bg-[#EFF7F3] text-[#1E593E]',
    icon: <CheckCircle2 className="h-4 w-4 shrink-0 text-[#31835E]" aria-hidden="true" />,
  },
  neutral: {
    container: 'border-[#DCE2DC] bg-[#EFF2EC] text-[#202A29]',
    icon: <Info className="h-4 w-4 shrink-0 text-[#558A78]" aria-hidden="true" />,
  },
  pending: {
    container: 'border-[#DCE2DC] bg-white text-[#56635E]',
    icon: <Clock className="h-4 w-4 shrink-0 text-[#56635E]" aria-hidden="true" />,
  },
};

export const StatusBadge: React.FC<StatusBadgeProps> = ({
  tone,
  label,
  monoMeta,
}) => {
  const style = TONE_MAP[tone];
  return (
    <div
      className={`inline-flex items-center gap-2 rounded-md border px-3 py-1.5 text-xs font-semibold ${style.container}`}
    >
      {style.icon}
      <span>{label}</span>
      {monoMeta && (
        <span className="font-mono-tabular font-normal opacity-80">· {monoMeta}</span>
      )}
    </div>
  );
};
