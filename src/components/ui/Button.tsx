import React from 'react';
import { Loader2 } from 'lucide-react';

export type ButtonVariant = 'primary' | 'caution' | 'secondary' | 'ghost' | 'danger' | 'gradient';
export type ButtonSize = 'sm' | 'md' | 'lg';

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  isLoading?: boolean;
  loadingLabel?: string;
  leftIcon?: React.ReactNode;
  rightIcon?: React.ReactNode;
}

const VARIANT_CLASSES: Record<ButtonVariant, string> = {
  primary:
    'bg-[linear-gradient(135deg,#173E3A_0%,#2A695E_56%,#2B7A58_100%)] text-white hover:brightness-110 active:brightness-95 border border-transparent ruko-shadow-petrol',
  gradient:
    'bg-[linear-gradient(135deg,#4E347A_0%,#8C5696_54%,#E87A54_100%)] text-white hover:brightness-110 active:brightness-95 border border-transparent ruko-shadow-purple',
  caution:
    'bg-[linear-gradient(135deg,#E6B254_0%,#D99A35_55%,#DFBA74_100%)] text-[#202A29] hover:brightness-105 active:brightness-95 border border-[#C68E23]/40 font-semibold',
  secondary:
    'bg-[#FDFCF8] text-[#202A29] border border-[#DCE2DC] hover:bg-[#EFF4F0] hover:border-[#558A78]',
  ghost:
    'bg-transparent text-[#202A29] border border-transparent hover:bg-[#EFF2EC]',
  danger:
    'bg-[linear-gradient(135deg,#B83A3A_0%,#C94D4D_60%,#B84068_100%)] text-white hover:brightness-110 active:brightness-95 border border-transparent',
};

const SIZE_CLASSES: Record<ButtonSize, string> = {
  sm: 'min-h-[40px] px-3.5 py-2 text-xs',
  md: 'min-h-[44px] px-5 py-2.5 text-sm',
  lg: 'min-h-[48px] px-6 py-3 text-base',
};

export const Button: React.FC<ButtonProps> = ({
  variant = 'primary',
  size = 'md',
  isLoading = false,
  loadingLabel,
  leftIcon,
  rightIcon,
  children,
  className = '',
  disabled,
  type = 'button',
  ...rest
}) => {
  return (
    <button
      type={type}
      disabled={disabled || isLoading}
      aria-busy={isLoading || undefined}
      className={`inline-flex items-center justify-center gap-2 rounded-lg font-medium transition-all duration-150 text-center sm:whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed ${VARIANT_CLASSES[variant]} ${SIZE_CLASSES[size]} ${className}`}
      {...rest}
    >
      {isLoading ? (
        <>
          <Loader2 className="h-4 w-4 animate-spin shrink-0" aria-hidden="true" />
          <span>{loadingLabel || children}</span>
        </>
      ) : (
        <>
          {leftIcon && <span className="shrink-0" aria-hidden="true">{leftIcon}</span>}
          <span>{children}</span>
          {rightIcon && <span className="shrink-0" aria-hidden="true">{rightIcon}</span>}
        </>
      )}
    </button>
  );
};
