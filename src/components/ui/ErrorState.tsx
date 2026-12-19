import React from 'react';
import { AlertTriangle } from 'lucide-react';
import { Button } from './Button.tsx';

interface ErrorStateProps {
  title: string;
  message: string;
  onRetry?: () => void;
  retryLabel?: string;
}

export const ErrorState: React.FC<ErrorStateProps> = ({
  title,
  message,
  onRetry,
  retryLabel = 'Try Again',
}) => {
  return (
    <div
      role="alert"
      className="ruko-enter rounded-xl border border-[#E6B8B8] bg-[#FCF0F0] p-6 space-y-4"
    >
      <div className="flex items-start gap-3">
        <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-[#C94D4D]" aria-hidden="true" />
        <div>
          <h3 className="text-sm font-semibold text-[#922B2B]">{title}</h3>
          <p className="mt-1 text-xs leading-relaxed text-[#922B2B]">{message}</p>
        </div>
      </div>

      {onRetry && (
        <Button variant="secondary" size="sm" onClick={onRetry}>
          {retryLabel}
        </Button>
      )}
    </div>
  );
};
