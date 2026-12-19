import React, { useId } from 'react';

interface TextAreaFieldProps extends React.TextareaHTMLAttributes<HTMLTextAreaElement> {
  label: string;
  hint?: string;
  error?: string | null;
  maxLength?: number;
  currentLength?: number;
  headerAction?: React.ReactNode;
}

export const TextAreaField: React.FC<TextAreaFieldProps> = ({
  label,
  hint,
  error,
  maxLength,
  currentLength,
  headerAction,
  id,
  className = '',
  ...rest
}) => {
  const autoId = useId();
  const textareaId = id || autoId;
  const hintId = `${textareaId}-hint`;
  const errorId = `${textareaId}-error`;

  const describedBy = [hint ? hintId : null, error ? errorId : null]
    .filter(Boolean)
    .join(' ');

  return (
    <div className="space-y-1.5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <label htmlFor={textareaId} className="block text-sm font-medium text-[#202A29]">
          {label}
        </label>
        {headerAction}
      </div>

      <textarea
        id={textareaId}
        maxLength={maxLength}
        aria-invalid={Boolean(error) || undefined}
        aria-describedby={describedBy || undefined}
        className={`w-full rounded-lg border bg-[#F7F8F4] p-3.5 text-sm leading-relaxed text-[#202A29] placeholder:text-[#66736E] transition-colors duration-150 focus:bg-white focus:outline-none ${
          error
            ? 'border-[#C94D4D] focus:border-[#C94D4D]'
            : 'border-[#DCE2DC] focus:border-[#173E3A]'
        } ${className}`}
        {...rest}
      />

      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          {hint && !error && (
            <p id={hintId} className="text-xs text-[#56635E]">
              {hint}
            </p>
          )}
          {error && (
            <p id={errorId} role="alert" className="text-xs font-medium text-[#922B2B]">
              {error}
            </p>
          )}
        </div>
        {typeof currentLength === 'number' && typeof maxLength === 'number' && (
          <span className="font-mono-tabular text-xs text-[#56635E]">
            {currentLength} / {maxLength}
          </span>
        )}
      </div>
    </div>
  );
};
