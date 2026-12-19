import React, { useId } from 'react';

interface InputFieldProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label: string;
  hint?: string;
  error?: string | null;
  leadingIcon?: React.ReactNode;
  mono?: boolean;
}

export const InputField: React.FC<InputFieldProps> = ({
  label,
  hint,
  error,
  leadingIcon,
  mono = false,
  id,
  className = '',
  ...rest
}) => {
  const autoId = useId();
  const inputId = id || autoId;
  const hintId = `${inputId}-hint`;
  const errorId = `${inputId}-error`;

  const describedBy = [hint ? hintId : null, error ? errorId : null]
    .filter(Boolean)
    .join(' ');

  return (
    <div className="space-y-1.5">
      <label htmlFor={inputId} className="block text-sm font-medium text-[#202A29]">
        {label}
      </label>

      <div className="relative">
        {leadingIcon && (
          <span
            className="pointer-events-none absolute inset-y-0 left-3.5 flex items-center text-[#56635E]"
            aria-hidden="true"
          >
            {leadingIcon}
          </span>
        )}
        <input
          id={inputId}
          aria-invalid={Boolean(error) || undefined}
          aria-describedby={describedBy || undefined}
          className={`min-h-[44px] w-full rounded-lg border bg-[#F7F8F4] py-2.5 pr-3.5 text-sm text-[#202A29] placeholder:text-[#66736E] transition-colors duration-150 focus:bg-white focus:outline-none ${
            leadingIcon ? 'pl-10' : 'pl-3.5'
          } ${mono ? 'font-mono-tabular' : ''} ${
            error
              ? 'border-[#C94D4D] focus:border-[#C94D4D]'
              : 'border-[#DCE2DC] focus:border-[#173E3A]'
          } ${className}`}
          {...rest}
        />
      </div>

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
  );
};
