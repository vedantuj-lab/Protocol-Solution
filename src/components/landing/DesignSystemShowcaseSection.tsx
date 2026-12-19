import React, { useState } from 'react';
import {
  CheckCircle2,
  Eye,
  Layers,
  Palette,
  ShieldCheck,
  Sparkles,
  SwatchBook,
} from 'lucide-react';
import {
  RUKO_COLOUR_FAMILIES,
  RUKO_GRADIENTS,
  RUKO_PAGE_THEMES,
} from '../../shared/designTokens.ts';
import { RukoLogo, RukoShieldMark } from '../ui/RukoLogo.tsx';
import {
  CustomIconContainer,
  GlassPanel,
  GradientButton,
  GradientHeading,
  HighlightBadge,
  TintedCard,
  type RukoSurfaceTheme,
} from '../ui/SurfacePrimitives.tsx';

type ShowcaseTabId = 'palettes' | 'gradients' | 'themes' | 'components';

const SHOWCASE_TABS: Array<{ id: ShowcaseTabId; label: string; icon: React.ReactNode }> = [
  { id: 'palettes', label: '7 Colour Families', icon: <Palette className="h-4 w-4" /> },
  { id: 'gradients', label: 'Multi-Stop Gradients', icon: <Sparkles className="h-4 w-4" /> },
  { id: 'themes', label: '8 Page Themes', icon: <SwatchBook className="h-4 w-4" /> },
  { id: 'components', label: 'Components & Surfaces', icon: <Layers className="h-4 w-4" /> },
];

const SELECTABLE_THEMES: Array<{
  id: RukoSurfaceTheme;
  label: string;
  note: string;
}> = [
  { id: 'petrol', label: 'Petrol & Emerald', note: 'Landing trust anchor' },
  { id: 'teal', label: 'Teal & Aqua', note: 'Diagnostic Scam Checker' },
  { id: 'purple', label: 'Purple & Lavender', note: 'AI Tactic Analysis' },
  { id: 'coral', label: 'Coral & Champagne', note: 'Situation Assessment' },
];

export const DesignSystemShowcaseSection: React.FC = () => {
  const [activeTab, setActiveTab] = useState<ShowcaseTabId>('palettes');
  const [selectedDemoTheme, setSelectedDemoTheme] = useState<RukoSurfaceTheme>('purple');

  return (
    <section
      id="design-system"
      aria-labelledby="design-system-heading"
      className="relative overflow-hidden border-t border-[#DCE2DC] bg-[#F8F4EC] py-14 md:py-16"
    >
      {/* Subtle layered radial decorative backdrop */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          backgroundImage:
            'radial-gradient(circle at 8% 14%, rgba(78, 52, 122, 0.08), transparent 42%), radial-gradient(circle at 92% 18%, rgba(42, 157, 158, 0.10), transparent 44%), radial-gradient(circle at 50% 92%, rgba(232, 122, 84, 0.09), transparent 46%)',
        }}
      />

      <div className="relative mx-auto max-w-6xl px-4 sm:px-6 space-y-8">
        <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
          <div className="max-w-3xl space-y-3">
            <HighlightBadge theme="purple" icon={<Palette className="h-3.5 w-3.5" />}>
              Advanced Multi-Palette Design Architecture
            </HighlightBadge>
            <GradientHeading
              as="h2"
              theme="petrol"
              className="text-3xl sm:text-4xl"
              style={{ lineHeight: 1.15 }}
            >
              Seven Colour Families, Multi-Stop Gradients, and Page-Specific Themes
            </GradientHeading>
            <p
              id="design-system-heading"
              className="text-sm leading-relaxed text-[#535E63]"
            >
              Rather than relying on a single sterile accent colour, RUKO assigns distinct,
              accessible colour personalities to each stage—from deep teal diagnostics to royal
              purple analysis, warm coral situation checks, and seafoam-emerald safety guidance.
            </p>
          </div>
        </div>

        {/* Interactive Showcase Selector */}
        <div
          role="tablist"
          aria-label="Design system inspection tabs"
          className="grid grid-cols-2 gap-2.5 sm:grid-cols-4"
        >
          {SHOWCASE_TABS.map((tab) => {
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setActiveTab(tab.id)}
                className={`flex min-h-[46px] items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-xs sm:text-sm transition-all duration-150 cursor-pointer ${
                  active
                    ? 'ruko-border-grad-purple ruko-shadow-purple font-semibold text-[#36215C]'
                    : 'border border-[#DCE2DC] bg-[#FDFCF8] font-medium text-[#535E63] hover:border-[#B5A4E3] hover:text-[#202A29]'
                }`}
              >
                <span className="shrink-0" aria-hidden="true">
                  {tab.icon}
                </span>
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>

        {/* Panel 1: 7 Colour Families */}
        {activeTab === 'palettes' && (
          <div className="ruko-enter grid grid-cols-1 gap-5 md:grid-cols-2">
            {RUKO_COLOUR_FAMILIES.map((family) => (
              <div
                key={family.id}
                className="rounded-2xl border border-[#DCE2DC] bg-[#FDFCF8] p-6 space-y-4 ruko-shadow-petrol"
              >
                <div>
                  <h3 className="text-base font-semibold text-[#202A29]">{family.title}</h3>
                  <p className="mt-1 text-xs leading-relaxed text-[#535E63]">{family.summary}</p>
                </div>

                <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
                  {family.swatches.map((swatch) => (
                    <div
                      key={swatch.token}
                      className="rounded-xl border border-[#DCE2DC]/80 bg-[#F8F4EC]/70 p-2.5 space-y-2"
                    >
                      <div
                        className="h-9 w-full rounded-lg border border-black/10"
                        style={{ backgroundColor: swatch.hex }}
                        aria-hidden="true"
                      />
                      <div>
                        <p className="text-xs font-semibold text-[#202A29] leading-tight">
                          {swatch.name}
                        </p>
                        <p className="font-mono-tabular text-[11px] text-[#535E63]">
                          {swatch.hex}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Panel 2: Multi-Stop Gradients */}
        {activeTab === 'gradients' && (
          <div className="ruko-enter space-y-6">
            <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
              {RUKO_GRADIENTS.map((grad) => (
                <div
                  key={grad.id}
                  className="rounded-2xl border border-[#DCE2DC] bg-[#FDFCF8] p-5 space-y-3.5 ruko-shadow-petrol"
                >
                  <div
                    className="h-24 w-full rounded-xl border border-black/10"
                    style={{ backgroundImage: grad.previewCss }}
                    aria-hidden="true"
                  />
                  <div>
                    <h3 className="text-sm font-semibold text-[#202A29]">{grad.name}</h3>
                    <p className="mt-1 font-mono-tabular text-[11px] text-[#535E63]">
                      {grad.stops}
                    </p>
                    <p className="mt-1 font-mono-tabular text-[11px] text-[#2F5D4E]">
                      var({grad.cssVar})
                    </p>
                  </div>
                </div>
              ))}
            </div>

            <TintedCard theme="indigo" variant="tinted" className="p-6">
              <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <p className="font-mono-tabular text-xs font-medium text-[#1D2448]">
                    Layered Radial Washes &amp; Subtle Gradient Borders
                  </p>
                  <p className="mt-1 text-xs leading-relaxed text-[#535E63]">
                    Every gradient pair uses calibrated luminous mid-stops and high-contrast ink
                    pairings so headings and action buttons stay accessible above 4.5:1 contrast.
                  </p>
                </div>
                <HighlightBadge theme="indigo">CSS Custom Properties Ready</HighlightBadge>
              </div>
            </TintedCard>
          </div>
        )}

        {/* Panel 3: 8 Page-Specific Themes */}
        {activeTab === 'themes' && (
          <div className="ruko-enter grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-4">
            {RUKO_PAGE_THEMES.map((theme) => (
              <div
                key={theme.id}
                className="rounded-2xl border border-[#DCE2DC] bg-[#FDFCF8] p-5 flex flex-col justify-between gap-4 ruko-shadow-petrol"
              >
                <div className="space-y-3">
                  <div
                    className="h-14 w-full rounded-xl border border-black/10"
                    style={{ backgroundImage: theme.gradientCss }}
                    aria-hidden="true"
                  />
                  <div>
                    <h3 className="text-sm font-semibold text-[#202A29]">{theme.pageName}</h3>
                    <p className="mt-1 font-mono-tabular text-[11px] font-medium text-[#4E347A]">
                      {theme.dominantPalette}
                    </p>
                  </div>
                  <p className="text-xs leading-relaxed text-[#535E63]">{theme.description}</p>
                </div>

                <div className="flex items-center gap-1.5 pt-2 border-t border-[#DCE2DC]">
                  {theme.accentHexes.map((hex) => (
                    <span
                      key={hex}
                      title={hex}
                      className="h-5 w-5 rounded-md border border-black/15"
                      style={{ backgroundColor: hex }}
                      aria-hidden="true"
                    />
                  ))}
                  <span className="ml-auto font-mono-tabular text-[10px] text-[#535E63]">
                    {theme.id}
                  </span>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Panel 4: Reusable Component & Surface Primitives */}
        {activeTab === 'components' && (
          <div className="ruko-enter space-y-6">
            <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
              {/* Double-Border Logo Container + Icon Containers & Highlight Badges */}
              <TintedCard theme="petrol" variant="gradient-border" className="lg:col-span-6 p-6 space-y-5">
                <div className="flex items-center justify-between gap-2">
                  <p className="font-mono-tabular text-xs font-medium text-[#173E3A]">
                    Double-Border Logo Container &amp; Icon Primitives
                  </p>
                  <HighlightBadge theme="petrol" icon={<ShieldCheck className="h-3.5 w-3.5" />}>
                    Verified Emblem
                  </HighlightBadge>
                </div>

                {/* True Double-Border Container */}
                <div className="ruko-border-grad-petrol rounded-2xl p-1.5 ruko-shadow-petrol">
                  <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-[#B5A4E3]/60 bg-[#F8F4EC] px-5 py-4">
                    <RukoLogo variant="compact" surface="light" />
                    <RukoShieldMark size={40} surface="light" />
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-3 pt-1">
                  <CustomIconContainer theme="petrol">
                    <ShieldCheck className="h-5 w-5" />
                  </CustomIconContainer>
                  <CustomIconContainer theme="teal">
                    <Eye className="h-5 w-5" />
                  </CustomIconContainer>
                  <CustomIconContainer theme="purple">
                    <Sparkles className="h-5 w-5" />
                  </CustomIconContainer>
                  <CustomIconContainer theme="coral">
                    <Palette className="h-5 w-5" />
                  </CustomIconContainer>
                  <CustomIconContainer theme="emerald">
                    <CheckCircle2 className="h-5 w-5" />
                  </CustomIconContainer>
                </div>

                <div className="flex flex-wrap gap-2">
                  <HighlightBadge theme="teal">Teal Diagnostic</HighlightBadge>
                  <HighlightBadge theme="purple">Royal AI Cue</HighlightBadge>
                  <HighlightBadge theme="coral">Coral Caution</HighlightBadge>
                  <HighlightBadge theme="emerald">Emerald Safe Step</HighlightBadge>
                </div>
              </TintedCard>

              {/* Glass-Effect Panels over Decorative Multi-Colour Shapes */}
              <div className="lg:col-span-6 relative overflow-hidden rounded-2xl border border-[#DCE2DC] p-6 space-y-4 bg-[linear-gradient(135deg,#173E3A_0%,#4E347A_52%,#C45329_100%)]">
                {/* Decorative geometric orbs to showcase translucent glass blur */}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute -top-10 -right-10 h-40 w-40 rounded-full bg-[#74CED0]/45 blur-xl"
                />
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute -bottom-10 left-8 h-36 w-36 rounded-full bg-[#DFBA74]/45 blur-xl"
                />

                <div className="relative space-y-4">
                  <GlassPanel tone="light" className="p-4">
                    <p className="font-mono-tabular text-[11px] font-semibold text-[#173E3A]">
                      Light Glass Panel · Frosted Ivory
                    </p>
                    <p className="mt-1 text-xs leading-relaxed text-[#202A29]">
                      Translucent cream surface preserving crisp charcoal typography over rich
                      layered brand gradients.
                    </p>
                  </GlassPanel>

                  <GlassPanel tone="dark" className="p-4">
                    <p className="font-mono-tabular text-[11px] font-semibold text-[#DFBA74]">
                      Dark Glass Panel · Frosted Petrol
                    </p>
                    <p className="mt-1 text-xs leading-relaxed text-[#EEF2EC]">
                      Deep petrol glass container paired with warm champagne highlights for dark
                      navigation overlays.
                    </p>
                  </GlassPanel>
                </div>
              </div>
            </div>

            {/* Gradient Buttons & Interactive Selected-State Gradient Outlines */}
            <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
              <TintedCard theme="teal" variant="tinted" className="lg:col-span-6 p-6 space-y-4">
                <p className="font-mono-tabular text-xs font-medium text-[#0F5257]">
                  Multi-Stop Gradient Buttons &amp; Coloured Shadows
                </p>
                <div className="flex flex-wrap gap-3">
                  <GradientButton theme="petrol" size="sm">
                    Petrol Action
                  </GradientButton>
                  <GradientButton theme="teal" size="sm">
                    Teal Check
                  </GradientButton>
                  <GradientButton theme="purple" size="sm">
                    Purple Analyse
                  </GradientButton>
                  <GradientButton theme="coral" size="sm">
                    Coral Continue
                  </GradientButton>
                  <GradientButton theme="emerald" size="sm">
                    Emerald Guide
                  </GradientButton>
                </div>
              </TintedCard>

              <div className="lg:col-span-6 rounded-2xl border border-[#DCE2DC] bg-[#FDFCF8] p-6 space-y-3 ruko-shadow-purple">
                <p className="font-mono-tabular text-xs font-medium text-[#36215C]">
                  Interactive Selected-State Gradient Outlines (Click to Preview)
                </p>
                <div className="grid grid-cols-2 gap-3">
                  {SELECTABLE_THEMES.map((item) => {
                    const selected = selectedDemoTheme === item.id;
                    const activeOutline =
                      item.id === 'petrol'
                        ? 'ruko-border-grad-petrol ruko-shadow-petrol'
                        : item.id === 'teal'
                          ? 'ruko-border-grad-teal ruko-shadow-teal'
                          : item.id === 'purple'
                            ? 'ruko-border-grad-purple ruko-shadow-purple'
                            : 'ruko-border-grad-coral ruko-shadow-coral';

                    return (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => setSelectedDemoTheme(item.id)}
                        className={`rounded-xl p-3.5 text-left transition-all cursor-pointer ${
                          selected
                            ? activeOutline
                            : 'border border-[#DCE2DC] bg-[#F8F4EC]/70 hover:border-[#B5A4E3]'
                        }`}
                      >
                        <p className="text-xs font-semibold text-[#202A29]">{item.label}</p>
                        <p className="mt-0.5 text-[11px] text-[#535E63]">{item.note}</p>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </section>
  );
};
