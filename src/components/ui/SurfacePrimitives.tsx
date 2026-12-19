import React from 'react';
import { Loader2 } from 'lucide-react';

export type RukoSurfaceTheme =
  | 'petrol'
  | 'teal'
  | 'purple'
  | 'coral'
  | 'emerald'
  | 'indigo';

const GRADIENT_CLASSES: Record<RukoSurfaceTheme, string> = {
  petrol:
    'text-white bg-[linear-gradient(135deg,#173E3A_0%,#2F6E61_54%,#2B7A58_100%)] hover:brightness-110 ruko-shadow-petrol',
  teal: 'text-white bg-[linear-gradient(135deg,#0F5257_0%,#2A9D9E_56%,#2F7D73_100%)] hover:brightness-110 ruko-shadow-teal',
  purple:
    'text-white bg-[linear-gradient(135deg,#4E347A_0%,#764BA2_55%,#C46E85_100%)] hover:brightness-110 ruko-shadow-purple',
  coral:
    'text-white bg-[linear-gradient(135deg,#C45329_0%,#E57C35_56%,#D44F7A_100%)] hover:brightness-110 ruko-shadow-coral',
  emerald:
    'text-white bg-[linear-gradient(135deg,#183B35_0%,#2B7A58_56%,#B67B17_100%)] hover:brightness-110 ruko-shadow-forest',
  indigo:
    'text-white bg-[linear-gradient(135deg,#1D2448_0%,#4E347A_56%,#9E2E6B_100%)] hover:brightness-110 ruko-shadow-indigo',
};

const BORDER_GRADIENT_CLASS: Record<RukoSurfaceTheme, string> = {
  petrol: 'ruko-border-grad-petrol ruko-shadow-petrol',
  teal: 'ruko-border-grad-teal ruko-shadow-teal',
  purple: 'ruko-border-grad-purple ruko-shadow-purple',
  coral: 'ruko-border-grad-coral ruko-shadow-coral',
  emerald: 'ruko-border-grad-emerald ruko-shadow-forest',
  indigo: 'ruko-border-grad-indigo ruko-shadow-indigo',
};

const TINTED_BG_CLASSES: Record<RukoSurfaceTheme, string> = {
  petrol: 'border-[#B6D0C4] bg-[#EFF6F2] ruko-shadow-petrol',
  teal: 'border-[#A8DCD9] bg-[#EEF8F8] ruko-shadow-teal',
  purple: 'border-[#D7CBEA] bg-[#F5F1FB] ruko-shadow-purple',
  coral: 'border-[#F2C3B2] bg-[#FEF4F0] ruko-shadow-coral',
  emerald: 'border-[#BDE0CF] bg-[#EFF8F3] ruko-shadow-forest',
  indigo: 'border-[#C9C6E0] bg-[#F2F2F9] ruko-shadow-indigo',
};

const ICON_CONTAINER_CLASSES: Record<RukoSurfaceTheme, string> = {
  petrol:
    'border border-[#B6D0C4] bg-[linear-gradient(135deg,#E2F0E9_0%,#EDF7F3_100%)] text-[#173E3A]',
  teal: 'border border-[#A8DCD9] bg-[linear-gradient(135deg,#DDF4F3_0%,#EEF5FB_100%)] text-[#0F5257]',
  purple:
    'border border-[#D7CBEA] bg-[linear-gradient(135deg,#ECE4F8_0%,#F8E9F0_100%)] text-[#4E347A]',
  coral:
    'border border-[#F2C3B2] bg-[linear-gradient(135deg,#FCE8DF_0%,#FDF2DE_100%)] text-[#C45329]',
  emerald:
    'border border-[#BDE0CF] bg-[linear-gradient(135deg,#DCF0E5_0%,#FBF3DE_100%)] text-[#183B35]',
  indigo:
    'border border-[#C9C6E0] bg-[linear-gradient(135deg,#E5E4F5_0%,#F6E8EE_100%)] text-[#1D2448]',
};

const HIGHLIGHT_BADGE_CLASSES: Record<RukoSurfaceTheme, string> = {
  petrol: 'border-[#A8C9BA] bg-[#E8F3EE] text-[#173E3A]',
  teal: 'border-[#9AD4D2] bg-[#E5F6F5] text-[#0F5257]',
  purple: 'border-[#CABBE8] bg-[#EFE9FA] text-[#36215C]',
  coral: 'border-[#F0BA9F] bg-[#FDECE4] text-[#9C3A19]',
  emerald: 'border-[#ABD6C0] bg-[#E7F5ED] text-[#183B35]',
  indigo: 'border-[#BFC0DB] bg-[#EBECF7] text-[#1D2448]',
};

export const GRADIENT_HEADING_CLASSES: Record<RukoSurfaceTheme, string> = {
  petrol: 'ruko-text-grad-petrol',
  teal: 'ruko-text-grad-teal',
  purple: 'ruko-text-grad-purple',
  coral: 'ruko-text-grad-coral',
  emerald: 'ruko-text-grad-forest',
  indigo: 'ruko-text-grad-indigo',
};

interface GradientButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  theme?: RukoSurfaceTheme;
  size?: 'sm' | 'md' | 'lg';
  isLoading?: boolean;
  loadingLabel?: string;
  leftIcon?: React.ReactNode;
  rightIcon?: React.ReactNode;
}

export const GradientButton: React.FC<GradientButtonProps> = ({
  theme = 'petrol',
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
  const sizeClass =
    size === 'sm'
      ? 'min-h-[40px] px-4 py-2 text-xs'
      : size === 'lg'
        ? 'min-h-[48px] px-6 py-3 text-base'
        : 'min-h-[44px] px-5 py-2.5 text-sm';

  return (
    <button
      type={type}
      disabled={disabled || isLoading}
      aria-busy={isLoading || undefined}
      className={`inline-flex items-center justify-center gap-2 rounded-lg font-semibold transition-all duration-150 text-center sm:whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed ${GRADIENT_CLASSES[theme]} ${sizeClass} ${className}`}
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

export const TintedCard: React.FC<{
  theme?: RukoSurfaceTheme;
  variant?: 'tinted' | 'gradient-border' | 'glass';
  className?: string;
  children: React.ReactNode;
}> = ({ theme = 'petrol', variant = 'tinted', className = '', children }) => {
  const surfaceClass =
    variant === 'gradient-border'
      ? `${BORDER_GRADIENT_CLASS[theme]} rounded-2xl`
      : variant === 'glass'
        ? 'ruko-glass rounded-2xl border border-white/70 ruko-shadow-petrol'
        : `rounded-2xl border ${TINTED_BG_CLASSES[theme]}`;

  return <div className={`${surfaceClass} ${className}`}>{children}</div>;
};

export const GlassPanel: React.FC<{
  tone?: 'light' | 'dark';
  className?: string;
  children: React.ReactNode;
}> = ({ tone = 'light', className = '', children }) => {
  const toneClass =
    tone === 'dark'
      ? 'ruko-glass-dark border border-white/20 text-white ruko-shadow-petrol'
      : 'ruko-glass border border-[#DCE2DC]/90 text-[#202A29] ruko-shadow-petrol';

  return <div className={`rounded-2xl ${toneClass} ${className}`}>{children}</div>;
};

export const CustomIconContainer: React.FC<{
  theme?: RukoSurfaceTheme;
  size?: 'sm' | 'md' | 'lg';
  className?: string;
  children: React.ReactNode;
}> = ({ theme = 'petrol', size = 'md', className = '', children }) => {
  const boxSize =
    size === 'sm' ? 'h-9 w-9 rounded-lg' : size === 'lg' ? 'h-12 w-12 rounded-xl' : 'h-10 w-10 rounded-xl';
  return (
    <span
      className={`inline-flex shrink-0 items-center justify-center ${boxSize} ${ICON_CONTAINER_CLASSES[theme]} ${className}`}
    >
      {children}
    </span>
  );
};

export const HighlightBadge: React.FC<{
  theme?: RukoSurfaceTheme;
  icon?: React.ReactNode;
  className?: string;
  children: React.ReactNode;
}> = ({ theme = 'petrol', icon, className = '', children }) => {
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-md border px-2.5 py-1 text-xs font-semibold ${HIGHLIGHT_BADGE_CLASSES[theme]} ${className}`}
    >
      {icon && <span className="shrink-0" aria-hidden="true">{icon}</span>}
      <span>{children}</span>
    </span>
  );
};

export const GradientHeading: React.FC<{
  as?: 'h1' | 'h2' | 'h3';
  theme?: RukoSurfaceTheme;
  className?: string;
  style?: React.CSSProperties;
  children: React.ReactNode;
}> = ({ as: Tag = 'h2', theme = 'petrol', className = '', style, children }) => {
  return (
    <Tag
      className={`font-editorial tracking-tight ${GRADIENT_HEADING_CLASSES[theme]} ${className}`}
      style={style}
    >
      {children}
    </Tag>
  );
};
