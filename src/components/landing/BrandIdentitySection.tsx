import React from 'react';
import { Shield } from 'lucide-react';
import { RukoLogo, RukoShieldMark } from '../ui/RukoLogo.tsx';
import { GradientHeading, HighlightBadge } from '../ui/SurfacePrimitives.tsx';

const LOGO_PALETTE = [
  { name: 'Deep Petrol Green', hex: '#173E3A', role: 'Primary shield depth & trust' },
  { name: 'Royal Purple', hex: '#4E347A', role: 'Analytical intelligence gradient' },
  { name: 'Muted Jade', hex: '#558A78', role: 'Calm balance & digital nodes' },
  { name: 'Coral Orange', hex: '#E87A54', role: 'Human warmth & pause cue' },
  { name: 'Lavender', hex: '#B5A4E3', role: 'Inner border & clarity highlight' },
  { name: 'Champagne Gold', hex: '#DFBA74', role: 'Bevel edge & protective focus' },
];

export const BrandIdentitySection: React.FC = () => {
  return (
    <section
      id="brand-identity"
      aria-labelledby="brand-identity-heading"
      className="border-t border-[#DCE2DC] bg-[#FDFCF8] py-14 md:py-16"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6 space-y-10">
        <div className="max-w-3xl space-y-3">
          <HighlightBadge theme="petrol" icon={<Shield className="h-3.5 w-3.5" />}>
            Visual Identity System · Custom Vector Emblem &amp; Wordmark
          </HighlightBadge>
          <GradientHeading
            as="h2"
            theme="petrol"
            className="text-3xl sm:text-4xl"
          >
            Built to Feel Calm, Human, and Unmistakably Trustworthy
          </GradientHeading>
          <p
            id="brand-identity-heading"
            className="text-sm leading-relaxed text-[#535E63]"
          >
            RUKO&apos;s emblem unites a softly rounded geometric shield, dual pause pillars, a
            protective human cradle arc, and subtle signal nodes. Layered gradient borders and a
            high-contrast outer framing stroke keep every variant sharp across light, dark, and
            monochrome media.
          </p>
        </div>

        {/* Row 1: Primary Light & Dark Horizontal Lockups */}
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          <div className="lg:col-span-6 rounded-2xl ruko-border-grad-petrol ruko-shadow-petrol p-7 flex flex-col justify-between gap-6">
            <div className="flex items-center justify-between gap-2">
              <span className="font-mono-tabular text-xs font-medium text-[#173E3A]">
                01 · Primary Horizontal Logo (Light Surface)
              </span>
              <span className="font-mono-tabular text-[11px] text-[#535E63]">#F8F4EC</span>
            </div>
            {/* Double-border inner logo container */}
            <div className="rounded-xl border border-[#B5A4E3]/70 bg-[#F8F4EC] p-1.5">
              <div className="flex min-h-[108px] items-center justify-center rounded-lg border border-[#DCE2DC] bg-[#FDFCF8] px-6 py-7">
                <RukoLogo variant="horizontal" surface="light" size="lg" showTagline />
              </div>
            </div>
            <p className="text-xs leading-relaxed text-[#535E63]">
              Primary product lockup pairing the layered shield emblem with bespoke geometric RUKO
              letterforms and tagline inside a double-border cream container.
            </p>
          </div>

          <div className="lg:col-span-6 rounded-2xl border border-[#202B30] bg-[linear-gradient(135deg,#173E3A_0%,#1D2448_65%,#36215C_100%)] p-7 text-white flex flex-col justify-between gap-6 ruko-shadow-indigo">
            <div className="flex items-center justify-between gap-2">
              <span className="font-mono-tabular text-xs font-medium text-[#DFBA74]">
                02 · Dark-Background Version
              </span>
              <span className="font-mono-tabular text-[11px] text-[#DCE2DC]">#173E3A · #36215C</span>
            </div>
            <div className="rounded-xl border border-[#DFBA74]/40 bg-[#122D2A]/75 p-1.5">
              <div className="flex min-h-[108px] items-center justify-center rounded-lg border border-white/15 bg-[#122D2A]/90 px-6 py-7">
                <RukoLogo variant="horizontal" surface="dark" size="lg" showTagline />
              </div>
            </div>
            <p className="text-xs leading-relaxed text-[#DCE2DC]">
              Outer champagne-ivory rim, luminous gradient bevel, and warm off-white wordmark keep
              strong separation against deep petrol and midnight indigo canvases.
            </p>
          </div>
        </div>

        {/* Row 2: Square Icon, Compact Navigation, Monochrome & Favicon */}
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-4">
          {/* Square Icon */}
          <div className="rounded-2xl border border-[#DCE2DC] bg-[#F7F8F4] p-6 flex flex-col justify-between gap-5">
            <span className="font-mono-tabular text-xs font-medium text-[#2F5D4E]">
              03 · Square App Icons
            </span>
            <div className="flex items-center justify-center gap-4 py-3">
              <RukoLogo variant="square" surface="light" size="md" />
              <RukoLogo variant="square" surface="dark" size="md" />
            </div>
            <p className="text-xs leading-relaxed text-[#56635E]">
              1:1 framed emblem for mobile launchers, link cards, and community profiles.
            </p>
          </div>

          {/* Compact Navigation Logo */}
          <div className="rounded-2xl border border-[#DCE2DC] bg-[#F7F8F4] p-6 flex flex-col justify-between gap-5">
            <span className="font-mono-tabular text-xs font-medium text-[#2F5D4E]">
              04 · Compact Nav Lockup
            </span>
            <div className="space-y-2.5 py-2">
              <div className="flex items-center justify-between rounded-lg border border-[#DCE2DC] bg-white px-3.5 py-2.5">
                <RukoLogo variant="compact" surface="light" />
                <span className="font-mono-tabular text-[11px] text-[#56635E]">Header</span>
              </div>
              <div className="flex items-center justify-between rounded-lg border border-white/15 bg-[#202B30] px-3.5 py-2.5">
                <RukoLogo variant="compact" surface="dark" />
                <span className="font-mono-tabular text-[11px] text-[#DCE2DC]">Dark Bar</span>
              </div>
            </div>
            <p className="text-xs leading-relaxed text-[#56635E]">
              Space-efficient single-row proportion engineered for sticky navigation bars.
            </p>
          </div>

          {/* Monochrome Versions */}
          <div className="rounded-2xl border border-[#DCE2DC] bg-[#F7F8F4] p-6 flex flex-col justify-between gap-5">
            <span className="font-mono-tabular text-xs font-medium text-[#2F5D4E]">
              05 · Monochrome Versions
            </span>
            <div className="space-y-2.5 py-2">
              <div className="flex items-center justify-center rounded-lg border border-[#DCE2DC] bg-white px-3.5 py-3">
                <RukoLogo variant="compact" surface="light" finish="monochrome" />
              </div>
              <div className="flex items-center justify-center rounded-lg border border-white/15 bg-[#202B30] px-3.5 py-3">
                <RukoLogo variant="compact" surface="dark" finish="monochrome" />
              </div>
            </div>
            <p className="text-xs leading-relaxed text-[#56635E]">
              Single-ink silhouettes preserving layered inner borders and pause balance.
            </p>
          </div>

          {/* Favicon & Large Emblem Craftsmanship */}
          <div className="rounded-2xl border border-[#DCE2DC] bg-[#F7F8F4] p-6 flex flex-col justify-between gap-5">
            <span className="font-mono-tabular text-xs font-medium text-[#2F5D4E]">
              06 · Favicon &amp; Mark Detail
            </span>
            <div className="flex items-center justify-center gap-4 py-2">
              <RukoShieldMark size={52} surface="light" />
              <div className="flex flex-col items-center gap-1">
                <div className="flex items-center gap-2 rounded-md border border-[#DCE2DC] bg-white px-2.5 py-1.5">
                  <img
                    src="/favicon.svg"
                    alt="RUKO 16px favicon preview"
                    width={16}
                    height={16}
                    className="h-4 w-4"
                  />
                  <span className="text-[11px] font-medium text-[#202A29]">RUKO</span>
                </div>
                <span className="font-mono-tabular text-[10px] text-[#56635E]">
                  16px Tab · 52px
                </span>
              </div>
            </div>
            <p className="text-xs leading-relaxed text-[#56635E]">
              Vector SVG favicon served at <span className="font-mono-tabular">/favicon.svg</span>{' '}
              without pixelation.
            </p>
          </div>
        </div>

        {/* Brand Gradient Palette */}
        <div className="rounded-2xl border border-[#DCE2DC] bg-[#F7F8F4] p-6">
          <p className="font-mono-tabular text-xs font-medium text-[#2F5D4E]">
            Emblem Palette · Layered Gradients
          </p>
          <div className="mt-4 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-6">
            {LOGO_PALETTE.map((swatch) => (
              <div key={swatch.hex} className="space-y-2">
                <div
                  className="h-10 w-full rounded-lg border border-black/10"
                  style={{ backgroundColor: swatch.hex }}
                  aria-hidden="true"
                />
                <div>
                  <p className="text-xs font-semibold text-[#202A29]">{swatch.name}</p>
                  <p className="font-mono-tabular text-[11px] text-[#2F5D4E]">{swatch.hex}</p>
                  <p className="mt-0.5 text-[11px] leading-snug text-[#56635E]">{swatch.role}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};
