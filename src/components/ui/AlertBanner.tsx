import React from 'react';
import { AlertTriangle, CheckCircle2, Info, ShieldAlert, X } from 'lucide-react';

export type AlertTone = 'info' | 'caution' | 'danger' | 'success';

interface AlertBannerProps {
  tone: AlertTone;
  title?: string;
  children: React.ReactNode;
  onDismiss?: () => void;
}

const ALERT_STYLES: Record<AlertTone, { box: string; icon: React.ReactNode }> = {
  info: {
    box: 'border-[#DCE2DC] bg-white text-[#202A29]',
    icon: <Info className="h-4 w-4 shrink-0 text-[#558A78]" aria-hidden="true" />,
  },
  caution: {
    box: 'border-[#ECCD94] bg-[#FDF7EA] text-[#7B520D]',
    icon: <AlertTriangle className="h-4 w-4 shrink-0 text-[#D99A35]" aria-hidden="true" />,
  },
  danger: {
    box: 'border-[#E6B8B8] bg-[#FCF0F0] text-[#922B2B]',
    icon: <ShieldAlert className="h-4 w-4 shrink-0 text-[#C94D4D]" aria-hidden="true" />,
  },
  success: {
    box: 'border-[#B5DEC9] bg-[#EFF7F3] text-[#1E593E]',
    icon: <CheckCircle2 className="h-4 w-4 shrink-0 text-[#31835E]" aria-hidden="true" />,
  },
};

export const AlertBanner: React.FC<AlertBannerProps> = ({
  tone,
  title,
  children,
  onDismiss,
}) => {
  const style = ALERT_STYLES[tone];
  const role = tone === 'danger' || tone === 'caution' ? 'alert' : 'status';

  return (
    <div
      role={role}
      className={`rounded-xl border px-4 py-3.5 text-xs leading-relaxed flex items-start gap-3 ${style.box}`}
    >
      <span className="mt-0.5">{style.icon}</span>
      <div className="min-w-0 flex-1">
        {title && <p className="font-semibold mb-0.5">{title}</p>}
        <div>{children}</div>
      </div>
      {onDismiss && (
        <button
          type="button"
          onClick={onDismiss}
          aria-label="Dismiss notification"
          className="flex min-h-[36px] min-w-[36px] -mr-1 -mt-1 items-center justify-center rounded-md opacity-75 hover:opacity-100 cursor-pointer"
        >
          <X className="h-4 w-4" aria-hidden="true" />
        </button>
      )}
    </div>
  );
};
