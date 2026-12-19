import React, { useId } from 'react';

export type RukoLogoVariant = 'horizontal' | 'square' | 'compact' | 'icon';
export type RukoLogoSurface = 'light' | 'dark';
export type RukoLogoFinish = 'brand' | 'monochrome';
export type RukoLogoSize = 'sm' | 'md' | 'lg' | 'xl';

export interface RukoLogoProps {
  variant?: RukoLogoVariant;
  surface?: RukoLogoSurface;
  finish?: RukoLogoFinish;
  size?: RukoLogoSize;
  showTagline?: boolean;
  className?: string;
}

const SIZE_MAP: Record<
  RukoLogoSize,
  { icon: number; wordmarkHeight: number; gap: string; taglineClass: string }
> = {
  sm: {
    icon: 28,
    wordmarkHeight: 18,
    gap: 'gap-2.5',
    taglineClass: 'text-[10px]',
  },
  md: {
    icon: 34,
    wordmarkHeight: 21,
    gap: 'gap-3',
    taglineClass: 'text-[11px]',
  },
  lg: {
    icon: 48,
    wordmarkHeight: 28,
    gap: 'gap-3.5',
    taglineClass: 'text-xs',
  },
  xl: {
    icon: 64,
    wordmarkHeight: 34,
    gap: 'gap-4',
    taglineClass: 'text-xs',
  },
};

export const RukoShieldMark: React.FC<{
  size?: number;
  surface?: RukoLogoSurface;
  finish?: RukoLogoFinish;
  squareTile?: boolean;
  className?: string;
}> = ({
  size = 36,
  surface = 'light',
  finish = 'brand',
  squareTile = false,
  className = '',
}) => {
  const rawId = useId();
  const uid = rawId.replace(/[^a-zA-Z0-9_-]/g, '');

  const isDarkSurface = surface === 'dark';
  const isMono = finish === 'monochrome';

  const outerContrastStroke = isMono
    ? isDarkSurface
      ? '#FFFFFF'
      : '#173E3A'
    : isDarkSurface
      ? 'rgba(247, 248, 244, 0.92)'
      : 'rgba(23, 62, 58, 0.9)';

  const monoInk = isDarkSurface ? '#FFFFFF' : '#173E3A';
  const monoSurfaceFill = isDarkSurface ? 'rgba(255, 255, 255, 0.08)' : 'rgba(23, 62, 58, 0.06)';
  const monoAccent = isDarkSurface ? 'rgba(255, 255, 255, 0.72)' : 'rgba(23, 62, 58, 0.72)';

  const tileFill = isMono
    ? isDarkSurface
      ? '#141B1A'
      : '#F7F8F4'
    : isDarkSurface
      ? '#142423'
      : '#FFFFFF';

  const tileBorder = isMono
    ? isDarkSurface
      ? 'rgba(255,255,255,0.28)'
      : 'rgba(23,62,58,0.26)'
    : isDarkSurface
      ? 'rgba(223,186,116,0.34)'
      : 'rgba(23,62,58,0.18)';

  const shieldSvg = (
    <svg
      width={squareTile ? Math.round(size * 0.76) : size}
      height={squareTile ? Math.round(size * 0.76) : size}
      viewBox="0 0 64 64"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
      className={!squareTile ? className : undefined}
    >
      <defs>
        {/* Layered petrol green -> deep forest -> royal purple shield body */}
        <linearGradient
          id={`ruko-body-${uid}`}
          x1="8"
          y1="6"
          x2="56"
          y2="58"
          gradientUnits="userSpaceOnUse"
        >
          <stop offset="0%" stopColor="#173E3A" />
          <stop offset="48%" stopColor="#1F4E48" />
          <stop offset="78%" stopColor="#353E68" />
          <stop offset="100%" stopColor="#4E347A" />
        </linearGradient>

        {/* Soft muted jade & lavender ambient intelligence glow inside shield */}
        <radialGradient
          id={`ruko-sheen-${uid}`}
          cx="22"
          cy="16"
          r="42"
          gradientUnits="userSpaceOnUse"
        >
          <stop offset="0%" stopColor="#558A78" stopOpacity="0.48" />
          <stop offset="55%" stopColor="#B5A4E3" stopOpacity="0.16" />
          <stop offset="100%" stopColor="#173E3A" stopOpacity="0" />
        </radialGradient>

        {/* Multi-colour layered outer border outline */}
        <linearGradient
          id={`ruko-outer-border-${uid}`}
          x1="6"
          y1="6"
          x2="58"
          y2="58"
          gradientUnits="userSpaceOnUse"
        >
          <stop offset="0%" stopColor="#E9CD91" />
          <stop offset="36%" stopColor="#558A78" />
          <stop offset="72%" stopColor="#B5A4E3" />
          <stop offset="100%" stopColor="#E87A54" />
        </linearGradient>

        {/* Secondary thin inner rim */}
        <linearGradient
          id={`ruko-inner-border-${uid}`}
          x1="12"
          y1="10"
          x2="52"
          y2="54"
          gradientUnits="userSpaceOnUse"
        >
          <stop offset="0%" stopColor="#F5E5C0" stopOpacity="0.88" />
          <stop offset="50%" stopColor="#B5A4E3" stopOpacity="0.72" />
          <stop offset="100%" stopColor="#558A78" stopOpacity="0.82" />
        </linearGradient>

        {/* Refined upper-left specular bevel highlight */}
        <linearGradient
          id={`ruko-edge-hi-${uid}`}
          x1="9"
          y1="10"
          x2="34"
          y2="24"
          gradientUnits="userSpaceOnUse"
        >
          <stop offset="0%" stopColor="#FFF7E2" stopOpacity="0.95" />
          <stop offset="65%" stopColor="#DFBA74" stopOpacity="0.65" />
          <stop offset="100%" stopColor="#B5A4E3" stopOpacity="0" />
        </linearGradient>

        {/* Pause Pillar 1: Champagne gold & warm pearl */}
        <linearGradient
          id={`ruko-pillar-left-${uid}`}
          x1="21"
          y1="21"
          x2="28"
          y2="42"
          gradientUnits="userSpaceOnUse"
        >
          <stop offset="0%" stopColor="#FFF6DF" />
          <stop offset="55%" stopColor="#E9CD91" />
          <stop offset="100%" stopColor="#D3A557" />
        </linearGradient>

        {/* Pause Pillar 2: Coral orange -> champagne gold -> lavender hint */}
        <linearGradient
          id={`ruko-pillar-right-${uid}`}
          x1="35"
          y1="21"
          x2="43"
          y2="42"
          gradientUnits="userSpaceOnUse"
        >
          <stop offset="0%" stopColor="#F29B74" />
          <stop offset="55%" stopColor="#E87A54" />
          <stop offset="100%" stopColor="#C9647C" />
        </linearGradient>

        {/* Human-friendly cradle & intelligence connectors */}
        <linearGradient
          id={`ruko-cradle-${uid}`}
          x1="19"
          y1="45"
          x2="45"
          y2="45"
          gradientUnits="userSpaceOnUse"
        >
          <stop offset="0%" stopColor="#7EC2AA" />
          <stop offset="50%" stopColor="#E9CD91" />
          <stop offset="100%" stopColor="#B5A4E3" />
        </linearGradient>

        <clipPath id={`ruko-clip-${uid}`}>
          <path d="M32 5C41.8 5 50 7.5 55 10.7C56.3 11.5 57 12.9 57 14.5V31.4C57 44.3 46.2 54.1 33.4 58.9C32.5 59.2 31.5 59.2 30.6 58.9C17.8 54.1 7 44.3 7 31.4V14.5C7 12.9 7.7 11.5 9 10.7C14 7.5 22.2 5 32 5Z" />
        </clipPath>
      </defs>

      {/* Outer high-contrast framing rim (ensures legibility on both light and dark surfaces) */}
      <path
        d="M32 3.2C42.4 3.2 51.1 5.9 56.5 9.3C58.1 10.3 59 12 59 13.9V31.4C59 45.4 47.4 55.9 33.9 60.9C32.7 61.3 31.3 61.3 30.1 60.9C16.6 55.9 5 45.4 5 31.4V13.9C5 12 5.9 10.3 7.5 9.3C12.9 5.9 21.6 3.2 32 3.2Z"
        stroke={outerContrastStroke}
        strokeWidth="1.8"
      />

      {/* Shield body fill */}
      <path
        d="M32 5C41.8 5 50 7.5 55 10.7C56.3 11.5 57 12.9 57 14.5V31.4C57 44.3 46.2 54.1 33.4 58.9C32.5 59.2 31.5 59.2 30.6 58.9C17.8 54.1 7 44.3 7 31.4V14.5C7 12.9 7.7 11.5 9 10.7C14 7.5 22.2 5 32 5Z"
        fill={isMono ? monoSurfaceFill : `url(#ruko-body-${uid})`}
      />

      {/* Ambient sheen & subtle architectural facet clipped to shield */}
      {!isMono && (
        <g clipPath={`url(#ruko-clip-${uid})`}>
          <path
            d="M32 5C41.8 5 50 7.5 55 10.7C56.3 11.5 57 12.9 57 14.5V31.4C57 44.3 46.2 54.1 33.4 58.9C32.5 59.2 31.5 59.2 30.6 58.9C17.8 54.1 7 44.3 7 31.4V14.5C7 12.9 7.7 11.5 9 10.7C14 7.5 22.2 5 32 5Z"
            fill={`url(#ruko-sheen-${uid})`}
          />
          <path
            d="M32 5L57 25V59H32V5Z"
            fill="#111C21"
            fillOpacity="0.16"
          />
        </g>
      )}

      {/* Gradient outer border stroke */}
      <path
        d="M32 5C41.8 5 50 7.5 55 10.7C56.3 11.5 57 12.9 57 14.5V31.4C57 44.3 46.2 54.1 33.4 58.9C32.5 59.2 31.5 59.2 30.6 58.9C17.8 54.1 7 44.3 7 31.4V14.5C7 12.9 7.7 11.5 9 10.7C14 7.5 22.2 5 32 5Z"
        stroke={isMono ? monoInk : `url(#ruko-outer-border-${uid})`}
        strokeWidth="2.1"
      />

      {/* Secondary thin inner border */}
      <path
        d="M32 8.8C40.4 8.8 47.6 10.9 51.9 13.7C52.7 14.2 53.2 15.1 53.2 16V31.1C53.2 41.8 44.1 50.1 32.9 54.4C32.3 54.6 31.7 54.6 31.1 54.4C19.9 50.1 10.8 41.8 10.8 31.1V16C10.8 15.1 11.3 14.2 12.1 13.7C16.4 10.9 23.6 8.8 32 8.8Z"
        stroke={isMono ? monoAccent : `url(#ruko-inner-border-${uid})`}
        strokeWidth="1"
      />

      {/* Refined specular highlight along upper-left shoulder edge */}
      <path
        d="M11 23.5V16C11 15 11.5 14 12.4 13.4C16.8 10.6 23.9 8.7 32 8.7"
        stroke={isMono ? monoInk : `url(#ruko-edge-hi-${uid})`}
        strokeWidth="1.5"
        strokeLinecap="round"
        opacity={isMono ? 0.55 : 0.95}
      />

      {/* Digital-intelligence micro nodes flanking the core */}
      <path
        d="M12.5 31H17.5"
        stroke={isMono ? monoAccent : '#7EC2AA'}
        strokeWidth="1.2"
        strokeLinecap="round"
      />
      <circle cx="18" cy="31" r="1.4" fill={isMono ? monoInk : '#B5A4E3'} />

      <path
        d="M46.5 31H51.5"
        stroke={isMono ? monoAccent : '#B5A4E3'}
        strokeWidth="1.2"
        strokeLinecap="round"
      />
      <circle cx="46" cy="31" r="1.4" fill={isMono ? monoInk : '#7EC2AA'} />

      {/* Human-centred beacon point above the pause pillars */}
      <circle
        cx="32"
        cy="16.4"
        r="2.3"
        fill={isMono ? monoInk : '#E9CD91'}
      />

      {/* Sculpted Pause Element 1 (Left pillar — calm authority) */}
      <path
        d="M22.2 25.4C22.2 23.3 23.9 21.6 26 21.6C27.9 21.6 29.4 23.1 29.4 25V37.6C29.4 39.5 27.9 41 26 41C23.9 41 22.2 39.3 22.2 37.2V25.4Z"
        fill={isMono ? monoInk : `url(#ruko-pillar-left-${uid})`}
      />

      {/* Sculpted Pause Element 2 (Right pillar — angled awareness notch for distinction) */}
      <path
        d="M34.6 23.8C34.6 22.6 35.6 21.6 36.8 21.6C39.6 21.6 41.8 23.8 41.8 26.6V37.2C41.8 39.3 40.1 41 38 41C36.1 41 34.6 39.5 34.6 37.6V23.8Z"
        fill={isMono ? monoAccent : `url(#ruko-pillar-right-${uid})`}
      />

      {/* Subtle human-friendly protective cradle arc under the pause */}
      <path
        d="M21 44.6C24.4 48 39.6 48 43 44.6"
        stroke={isMono ? monoInk : `url(#ruko-cradle-${uid})`}
        strokeWidth="2.1"
        strokeLinecap="round"
      />
    </svg>
  );

  if (!squareTile) {
    return shieldSvg;
  }

  return (
    <span
      className={`inline-flex items-center justify-center rounded-2xl border ${className}`}
      style={{
        width: size,
        height: size,
        backgroundColor: tileFill,
        borderColor: tileBorder,
        boxShadow: isDarkSurface
          ? 'inset 0 1px 0 rgba(255,255,255,0.08)'
          : '0 2px 10px rgba(23, 62, 58, 0.08)',
      }}
    >
      {shieldSvg}
    </span>
  );
};

export const RukoWordmarkGlyphs: React.FC<{
  height?: number;
  surface?: RukoLogoSurface;
  finish?: RukoLogoFinish;
}> = ({ height = 21, surface = 'light', finish = 'brand' }) => {
  const rawId = useId();
  const uid = rawId.replace(/[^a-zA-Z0-9_-]/g, '');

  const isDarkSurface = surface === 'dark';
  const isMono = finish === 'monochrome';
  const primaryStroke = isMono
    ? isDarkSurface
      ? '#FFFFFF'
      : '#173E3A'
    : isDarkSurface
      ? '#F7F8F4'
      : '#183B35';

  // Proportional width from viewBox 0 0 124 32
  const width = Math.round((height * 124) / 32);

  return (
    <svg
      width={width}
      height={height}
      viewBox="0 0 124 32"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
    >
      <defs>
        <linearGradient
          id={`ruko-k-accent-${uid}`}
          x1="70"
          y1="6"
          x2="85"
          y2="26"
          gradientUnits="userSpaceOnUse"
        >
          <stop offset="0%" stopColor={isDarkSurface ? '#E9CD91' : '#D98143'} />
          <stop offset="100%" stopColor={isDarkSurface ? '#E87A54' : '#4E347A'} />
        </linearGradient>
      </defs>

      {/* R — strong vertical spine + generous human-centred bowl */}
      <path
        d="M5 26V6H15.2C19.6 6 22.6 8.4 22.6 11.8C22.6 15.1 19.6 17.4 15.2 17.4H5M14.6 17.4L23.2 26"
        stroke={primaryStroke}
        strokeWidth="4.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />

      {/* U — open balanced vessel */}
      <path
        d="M34 6V18.3C34 23.1 37.9 26.2 43.5 26.2C49.1 26.2 53 23.1 53 18.3V6"
        stroke={primaryStroke}
        strokeWidth="4.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />

      {/* K — stem paired with a subtly detached pause-gap accent chevron */}
      <path
        d="M65 6V26"
        stroke={primaryStroke}
        strokeWidth="4.2"
        strokeLinecap="round"
      />
      <path
        d="M84.2 6L70.4 16L84.8 26"
        stroke={isMono ? primaryStroke : `url(#ruko-k-accent-${uid})`}
        strokeWidth="4.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />

      {/* O — geometric oval + tiny internal protection focal dot on brand finish */}
      <ellipse
        cx="107.2"
        cy="16"
        rx="10.4"
        ry="10.1"
        stroke={primaryStroke}
        strokeWidth="4.2"
      />
      {!isMono && (
        <circle
          cx="107.2"
          cy="16"
          r="2.1"
          fill={isDarkSurface ? '#7EC2AA' : '#558A78'}
        />
      )}
    </svg>
  );
};

export const RukoLogo: React.FC<RukoLogoProps> = ({
  variant = 'horizontal',
  surface = 'light',
  finish = 'brand',
  size = 'md',
  showTagline = false,
  className = '',
}) => {
  const effectiveSize: RukoLogoSize = variant === 'compact' ? 'sm' : size;
  const metrics = SIZE_MAP[effectiveSize];
  const isDarkSurface = surface === 'dark';

  if (variant === 'icon') {
    return (
      <span
        className={`inline-flex items-center justify-center shrink-0 ${className}`}
        role="img"
        aria-label="RUKO shield emblem"
      >
        <RukoShieldMark size={metrics.icon} surface={surface} finish={finish} />
      </span>
    );
  }

  if (variant === 'square') {
    return (
      <span
        className={`inline-flex flex-col items-center gap-2 shrink-0 ${className}`}
        role="img"
        aria-label="RUKO square brand icon"
      >
        <RukoShieldMark
          size={effectiveSize === 'sm' ? 44 : effectiveSize === 'md' ? 56 : effectiveSize === 'lg' ? 72 : 88}
          surface={surface}
          finish={finish}
          squareTile
        />
      </span>
    );
  }

  const taglineColor =
    finish === 'monochrome'
      ? isDarkSurface
        ? 'text-white/75'
        : 'text-[#173E3A]/80'
      : isDarkSurface
        ? 'text-[#DCE2DC]'
        : 'text-[#56635E]';

  return (
    <span
      className={`inline-flex items-center ${metrics.gap} whitespace-nowrap shrink-0 ${className}`}
    >
      <RukoShieldMark size={metrics.icon} surface={surface} finish={finish} />
      <span className="inline-flex flex-col">
        <span className="inline-flex items-center">
          <RukoWordmarkGlyphs
            height={metrics.wordmarkHeight}
            surface={surface}
            finish={finish}
          />
          <span className="sr-only">RUKO</span>
        </span>
        {showTagline && variant !== 'compact' && (
          <span className={`mt-0.5 font-medium tracking-wide ${metrics.taglineClass} ${taglineColor}`}>
            Pause the Pressure. Understand the Risk.
          </span>
        )}
      </span>
    </span>
  );
};
