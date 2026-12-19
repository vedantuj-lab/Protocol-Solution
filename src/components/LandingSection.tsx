import React, { useState } from 'react';
import {
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  FileText,
  Globe,
  HelpCircle,
  Layers,
  ShieldAlert,
} from 'lucide-react';
import { getTranslations } from '../shared/i18n.ts';
import type { SupportedLanguage } from '../shared/rukoTypes.ts';
import { HeroSection } from './landing/HeroSection.tsx';
import { BrandIdentitySection } from './landing/BrandIdentitySection.tsx';
import { DesignSystemShowcaseSection } from './landing/DesignSystemShowcaseSection.tsx';
import { ProductRationaleSection } from './landing/ProductRationaleSection.tsx';
import { SafetyInstructionCard } from './ruko/SafetyInstructionCard.tsx';
import { AlertBanner } from './ui/AlertBanner.tsx';
import { Button } from './ui/Button.tsx';
import { RukoLogo } from './ui/RukoLogo.tsx';
import { StatusBadge } from './ui/StatusBadge.tsx';
import {
  CustomIconContainer,
  GradientButton,
  GradientHeading,
  HighlightBadge,
  type RukoSurfaceTheme,
} from './ui/SurfacePrimitives.tsx';

interface LandingSectionProps {
  language: SupportedLanguage;
  onLanguageChange: (lang: SupportedLanguage) => void;
  onStartCheck: () => void;
  onOpenMethodology: () => void;
}

const PROBLEM_TACTICS = [
  {
    index: '01.',
    title: 'Fake Authority',
    description:
      'Impersonating police officers, CBI, TRAI, RBI, Customs, or bank compliance teams to make questioning feel unsafe.',
    example:
      'Example: A caller claiming to be from Cyber Cell or TRAI saying your Aadhaar-linked SIM is tied to a criminal case.',
  },
  {
    index: '02.',
    title: 'Fear',
    description:
      'Threatening arrest warrants, frozen bank accounts, defamation, or parcel seizure so panic overrides calm thinking.',
    example:
      'Example: "A non-bailable warrant has been issued; stay on this video call for digital arrest verification."',
  },
  {
    index: '03.',
    title: 'Urgency',
    description:
      'Setting tight countdowns—within 30 minutes, within 2 hours, or tonight—so you act before speaking to family or your bank.',
    example:
      'Example: "Update your PAN/KYC within 2 hours or your account access will be permanently suspended."',
  },
  {
    index: '04.',
    title: 'Financial Pressure',
    description:
      'Demanding immediate UPI transfers, QR scans, "refundable" verification deposits, fines, or prepaid job-task payments.',
    example:
      'Example: "Transfer a refundable ₹18,500 verification deposit to clear your customs package or unlock task earnings."',
  },
  {
    index: '05.',
    title: 'Secrecy',
    description:
      'Insisting you tell no one—not family, friends, or bank staff—or keep a call connected without disconnecting.',
    example:
      'Example: "This is a confidential national-security inquiry; do not disconnect or inform anyone at home."',
  },
  {
    index: '06.',
    title: 'Trust Exploitation',
    description:
      'Mirroring routine banking alerts, delivery notifications, electricity bills, or work-from-home offers from familiar brands.',
    example:
      'Example: "Dear customer, claim your pending cashback reward or re-schedule your India Post parcel via this link."',
  },
];

const FIVE_STEPS = [
  {
    step: '01',
    title: 'Submit suspicious content',
    detail: 'Share a suspicious SMS, WhatsApp message, email text, web link, or screenshot.',
  },
  {
    step: '02',
    title: 'RUKO analyses the content',
    detail:
      'Deterministic rules and contextual AI examine language cues, links, and manipulation signals.',
  },
  {
    step: '03',
    title: 'Understand the warning signs',
    detail:
      'Review plain-language explanations paired with exact quoted phrases and honest technical limits.',
  },
  {
    step: '04',
    title: 'Answer a few relevant questions',
    detail:
      'Tell RUKO whether you only received the message, are under pressure, clicked a link, shared info, or lost money.',
  },
  {
    step: '05',
    title: 'Receive situation-specific safety guidance',
    detail:
      'Get calm, practical next steps and official Indian reporting resources matched to your actual situation.',
  },
];

const PROBLEM_TACTIC_STYLES = [
  'border-[#B6D0C4] bg-[#EFF6F2] hover:border-[#173E3A]',
  'border-[#D7CBEA] bg-[#F5F1FB] hover:border-[#4E347A]',
  'border-[#F2C3B2] bg-[#FEF4F0] hover:border-[#C45329]',
  'border-[#ECCD94] bg-[#FDF7EA] hover:border-[#B67B17]',
  'border-[#E2B8CA] bg-[#FCF2F6] hover:border-[#9E2E6B]',
  'border-[#A8DCD9] bg-[#EEF8F8] hover:border-[#0F5257]',
];

const CORE_FEATURES: Array<{
  title: string;
  detail: string;
  theme: RukoSurfaceTheme;
  icon: React.ReactNode;
}> = [
  {
    title: 'Multi-format scam submission',
    detail:
      'Submit copied SMS, WhatsApp chats, emails, suspicious web links, and screenshots (with OCR pipeline rollout in progress).',
    theme: 'teal',
    icon: <Layers className="h-5 w-5" aria-hidden="true" />,
  },
  {
    title: 'Social-engineering tactic detection',
    detail:
      'Identifies authority impersonation, fear, artificial urgency, financial pressure, secrecy, and trust exploitation with quoted evidence.',
    theme: 'purple',
    icon: <ShieldAlert className="h-5 w-5" aria-hidden="true" />,
  },
  {
    title: 'Interactive situation assessment',
    detail:
      'Asks up to three focused questions to distinguish a message sitting in your inbox from an active pressure call or financial loss.',
    theme: 'coral',
    icon: <HelpCircle className="h-5 w-5" aria-hidden="true" />,
  },
  {
    title: 'Multilingual explanations',
    detail:
      'Provides clear explanations in English, Hindi, and Tamil, with Hinglish and Tanglish code-mixed understanding under active evaluation.',
    theme: 'petrol',
    icon: <Globe className="h-5 w-5" aria-hidden="true" />,
  },
  {
    title: 'Situation-specific safety guidance',
    detail:
      'Tailors calm advice for suspicious messages, active calls, clicked links, shared details, or financial loss without false promises.',
    theme: 'emerald',
    icon: <FileText className="h-5 w-5" aria-hidden="true" />,
  },
];

const LANGUAGE_CARDS: Array<{
  code: SupportedLanguage;
  name: string;
  scriptName: string;
  sampleLine: string;
  note: string;
}> = [
  {
    code: 'en',
    name: 'English',
    scriptName: 'English',
    sampleLine: 'Clear, calm second-opinion explanations without technical jargon.',
    note: 'Available in checker',
  },
  {
    code: 'hi',
    name: 'Hindi',
    scriptName: 'हिन्दी',
    sampleLine: 'धोखाधड़ी के संकेतों और सुरक्षित कदमों की सरल हिन्दी में व्याख्या।',
    note: 'Available in checker',
  },
  {
    code: 'ta',
    name: 'Tamil',
    scriptName: 'தமிழ்',
    sampleLine: 'சந்தேகத்திற்குரிய செய்திகளின் அபாய அறிகுறிகளை எளிய தமிழில் விளக்குகிறது.',
    note: 'Available in checker',
  },
];

export const LandingSection: React.FC<LandingSectionProps> = ({
  language,
  onLanguageChange,
  onStartCheck,
  onOpenMethodology,
}) => {
  const [imageError, setImageError] = useState(false);
  const t = getTranslations(language);

  const scrollToHowItWorks = () => {
    document.getElementById('how-it-works')?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <div id="top">
      <HeroSection
        language={language}
        onStartCheck={onStartCheck}
        onScrollToHowItWorks={scrollToHowItWorks}
      />

      {/* Section 2: The Problem */}
      <section className="border-y border-[#DCE2DC] bg-[#FDFCF8] py-14 md:py-16">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
            <div className="max-w-2xl">
              <HighlightBadge theme="coral">{t.landing.problemKicker}</HighlightBadge>
              <GradientHeading as="h2" theme="petrol" className="mt-3 text-3xl sm:text-4xl">
                {t.landing.problemHeading}
              </GradientHeading>
              <p className="mt-3 text-sm leading-relaxed text-[#535E63]">
                {t.landing.problemBody}
              </p>
            </div>

            <div className="grid grid-cols-2 gap-6 rounded-2xl border border-[#DCE2DC] bg-[#F8F4EC] px-5 py-4">
              <div>
                <p className="font-mono-tabular text-xl font-medium text-[#173E3A] sm:text-2xl">
                  24,02,579
                </p>
                <p className="mt-1 text-xs text-[#535E63]">{t.landing.complaintsLabel}</p>
              </div>
              <div>
                <p className="font-mono-tabular text-xl font-medium text-[#C45329] sm:text-2xl">
                  ₹22,495 crore
                </p>
                <p className="mt-1 text-xs text-[#535E63]">{t.landing.valueLabel}</p>
              </div>
            </div>
          </div>

          <div className="mt-10 grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
            {PROBLEM_TACTICS.map((item, index) => (
              <article
                key={item.index}
                className={`rounded-2xl border p-6 flex flex-col justify-between transition-all duration-150 ${PROBLEM_TACTIC_STYLES[index % PROBLEM_TACTIC_STYLES.length]}`}
              >
                <div>
                  <p className="font-mono-tabular text-xs font-semibold text-[#535E63]">
                    {item.index}
                  </p>
                  <h3 className="mt-2 text-base font-semibold text-[#202A29]">{item.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-[#535E63]">
                    {item.description}
                  </p>
                </div>
                <p className="mt-4 border-t border-black/10 pt-3 text-xs leading-relaxed text-[#202A29]">
                  {item.example}
                </p>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* Section 3: How RUKO Works */}
      <section id="how-it-works" className="mx-auto max-w-6xl px-4 sm:px-6 py-14 md:py-16">
        <div className="max-w-2xl">
          <HighlightBadge theme="petrol">{t.landing.howKicker}</HighlightBadge>
          <h2 className="mt-3 font-editorial text-3xl tracking-tight text-[#202A29] sm:text-4xl">
            {t.landing.howHeading}
          </h2>
          <p className="mt-3 text-sm leading-relaxed text-[#535E63]">
            {t.landing.howBody}
          </p>
        </div>

        <ol className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-5">
          {FIVE_STEPS.map((item) => (
            <li
              key={item.step}
              className="rounded-2xl border border-[#DCE2DC] bg-[#FDFCF8] p-5 flex flex-col justify-between transition-all duration-150 hover:border-[#558A78] ruko-shadow-petrol"
            >
              <div>
                <span className="inline-flex rounded-md border border-[#A8C9BA] bg-[#E8F3EE] px-2 py-0.5 font-mono-tabular text-[11px] font-semibold text-[#173E3A]">
                  STEP {item.step}
                </span>
                <h3 className="mt-3 text-sm font-semibold text-[#202A29] leading-snug">
                  {item.title}
                </h3>
                <p className="mt-2 text-xs leading-relaxed text-[#535E63]">{item.detail}</p>
              </div>
            </li>
          ))}
        </ol>
      </section>

      {/* Section 4: Five Core Features */}
      <section id="features" className="border-y border-[#DCE2DC] bg-[#FDFCF8] py-14 md:py-16">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <div className="max-w-2xl">
            <HighlightBadge theme="purple">{t.landing.featuresKicker}</HighlightBadge>
            <h2 className="mt-3 font-editorial text-3xl tracking-tight text-[#202A29] sm:text-4xl">
              {t.landing.featuresHeading}
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-[#535E63]">
              {t.landing.featuresBody}
            </p>
          </div>

          <div className="mt-8 grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
            {CORE_FEATURES.map((feature) => (
              <div
                key={feature.title}
                className="rounded-2xl border border-[#DCE2DC] bg-[#F8F4EC]/75 p-6 transition-all duration-150 hover:border-[#558A78] ruko-shadow-petrol"
              >
                <CustomIconContainer theme={feature.theme}>
                  {feature.icon}
                </CustomIconContainer>
                <h3 className="mt-4 text-base font-semibold text-[#202A29]">{feature.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-[#535E63]">{feature.detail}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Section 5: Example Analysis */}
      <section id="example-analysis" className="mx-auto max-w-6xl px-4 sm:px-6 py-14 md:py-16">
        <div className="max-w-2xl">
          <HighlightBadge theme="teal">{t.landing.exampleKicker}</HighlightBadge>
          <h2 className="mt-3 font-editorial text-3xl tracking-tight text-[#202A29] sm:text-4xl">
            {t.landing.exampleHeading}
          </h2>
          <p className="mt-2 text-sm leading-relaxed text-[#535E63]">
            {t.landing.exampleBody}
          </p>
        </div>

        <div className="mt-8 rounded-2xl ruko-border-grad-petrol ruko-shadow-petrol p-6 md:p-8 space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#DCE2DC] pb-4">
            <StatusBadge tone="pending" label={t.landing.exampleBadge} />
            <span className="font-mono-tabular text-xs text-[#56635E]">
              Sample Fake KYC Alert Walkthrough
            </span>
          </div>

          <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
            <div className="lg:col-span-5 space-y-4">
              <div className="rounded-xl border border-[#DCE2DC] bg-[#F7F8F4] p-5">
                <p className="font-mono-tabular text-xs font-medium text-[#56635E]">
                  Illustrative Fake KYC Message
                </p>
                <blockquote className="mt-2.5 text-sm leading-relaxed text-[#202A29] break-words">
                  &ldquo;Dear Customer, Your National Bank KYC compliance has expired today. Your
                  debit card and UPI access will be blocked within 2 hours. Complete instant
                  verification at http://natbank-kyc-update-desk.xyz immediately.&rdquo;
                </blockquote>
              </div>

              <div className="rounded-xl border border-[#ECCD94] bg-[#FDF7EA] p-4">
                <div className="flex items-start gap-2.5">
                  <AlertTriangle
                    className="mt-0.5 h-4 w-4 shrink-0 text-[#D99A35]"
                    aria-hidden="true"
                  />
                  <div>
                    <p className="text-xs font-semibold text-[#7B520D]">Suspicious Phrase</p>
                    <p className="mt-1 font-mono-tabular text-xs text-[#7B520D] break-words">
                      &ldquo;blocked within 2 hours. Complete instant verification at
                      http://natbank-kyc-update-desk.xyz&rdquo;
                    </p>
                  </div>
                </div>
              </div>
            </div>

            <div className="lg:col-span-7 space-y-4">
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div className="rounded-xl border border-[#DCE2DC] bg-[#F7F8F4] p-4">
                  <p className="font-mono-tabular text-xs font-medium text-[#7B520D]">
                    Tactic · Artificial Urgency
                  </p>
                  <p className="mt-1.5 text-xs leading-relaxed text-[#202A29]">
                    Sets a &ldquo;within 2 hours&rdquo; deadline so you click the unfamiliar link
                    before checking your official bank app.
                  </p>
                </div>

                <div className="rounded-xl border border-[#DCE2DC] bg-[#F7F8F4] p-4">
                  <p className="font-mono-tabular text-xs font-medium text-[#7B520D]">
                    Tactic · Possible Institutional Impersonation
                  </p>
                  <p className="mt-1.5 text-xs leading-relaxed text-[#202A29]">
                    Uses &ldquo;National Bank KYC compliance&rdquo; alongside an unencrypted{' '}
                    <span className="font-mono-tabular">http://</span> non-bank{' '}
                    <span className="font-mono-tabular">.xyz</span> domain.
                  </p>
                </div>
              </div>

              <div className="rounded-xl border border-[#DCE2DC] bg-[#F7F8F4] p-4">
                <p className="text-xs font-semibold text-[#202A29]">Simple Explanation</p>
                <p className="mt-1 text-xs leading-relaxed text-[#56635E]">
                  Banks do not ask customers to verify KYC on random unencrypted websites under
                  two-hour threats. Real KYC reminders appear inside your bank&apos;s official app
                  or at a branch.
                </p>
              </div>

              <div className="rounded-xl border border-[#B5DEC9] bg-[#EFF7F3] p-4 flex items-start gap-2.5">
                <CheckCircle2
                  className="mt-0.5 h-4 w-4 shrink-0 text-[#31835E]"
                  aria-hidden="true"
                />
                <div>
                  <p className="text-xs font-semibold text-[#1E593E]">Suggested Safe Action</p>
                  <p className="mt-1 text-xs leading-relaxed text-[#1E593E]">
                    Do not tap the link or enter your PIN/OTP. Open your bank&apos;s official mobile
                    app yourself or call the customer-care number printed on the back of your card.
                  </p>
                </div>
              </div>
            </div>
          </div>

          <AlertBanner tone="info">
            Illustrative example – not a live scan. Submit your own message in the Scam Checker
            below to run deterministic checks and contextual analysis on real text or links.
          </AlertBanner>
        </div>
      </section>

      {/* Section 6: Why RUKO */}
      <section id="about" className="border-y border-[#DCE2DC] bg-white py-14 md:py-16">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-stretch">
            <div className="flex flex-col justify-between lg:col-span-7 space-y-5">
              <div>
                <p className="font-mono-tabular text-xs font-medium text-[#2F5D4E]">
                  {t.landing.whyKicker}
                </p>
                <h2 className="mt-2 font-editorial text-3xl tracking-tight text-[#202A29] sm:text-4xl">
                  {t.landing.whyHeading}
                </h2>
                <p className="mt-4 text-base leading-relaxed text-[#202A29]">
                  {t.landing.whyBody1}
                </p>
                <p className="mt-3 text-sm leading-relaxed text-[#56635E]">
                  {t.landing.whyBody2}
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-3 pt-2">
                <Button variant="secondary" size="md" onClick={onOpenMethodology}>
                  {t.landing.methodologyBtn}
                </Button>
              </div>
            </div>

            <div className="lg:col-span-5">
              <div className="h-full min-h-[240px] overflow-hidden rounded-2xl border border-[#DCE2DC] bg-[#EFF2EC]">
                {!imageError ? (
                  <img
                    src="/src/assets/images/ruko_calm_pause_1797667594979.jpg"
                    alt="Ceramic cup, closed notebook, and resting smartphone on a calm stone desk in soft morning light"
                    referrerPolicy="no-referrer"
                    onError={() => setImageError(true)}
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <div className="flex h-full min-h-[240px] flex-col items-center justify-center p-8 text-center">
                    <RukoLogo variant="square" surface="light" size="md" />
                    <p className="mt-3 font-editorial text-lg text-[#202A29]">
                      A Calm Second Opinion
                    </p>
                    <p className="mt-1 max-w-xs text-xs text-[#56635E]">
                      Designed to help households verify before acting under emotional pressure.
                    </p>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Section 7: Languages */}
      <section id="languages" className="mx-auto max-w-6xl px-4 sm:px-6 py-14 md:py-16">
        <div className="max-w-2xl">
          <p className="font-mono-tabular text-xs font-medium text-[#2F5D4E]">
            {t.landing.langKicker}
          </p>
          <h2 className="mt-2 font-editorial text-3xl tracking-tight text-[#202A29] sm:text-4xl">
            {t.landing.langHeading}
          </h2>
          <p className="mt-3 text-sm leading-relaxed text-[#56635E]">
            {t.landing.langBody}
          </p>
        </div>

        <div className="mt-8 grid grid-cols-1 gap-5 md:grid-cols-3">
          {LANGUAGE_CARDS.map((lang) => {
            const isSelected = language === lang.code;
            return (
              <div
                key={lang.code}
                className={`rounded-2xl p-6 flex flex-col justify-between transition-all duration-150 ${
                  isSelected
                    ? 'ruko-border-grad-petrol ruko-shadow-petrol'
                    : 'border border-[#DCE2DC] bg-[#FDFCF8] hover:border-[#558A78]'
                }`}
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="text-lg font-semibold text-[#202A29]">
                      {lang.scriptName} · {lang.name}
                    </h3>
                    <span className="font-mono-tabular text-[11px] text-[#2F5D4E]">
                      {lang.note}
                    </span>
                  </div>
                  <p className="mt-3 text-sm leading-relaxed text-[#535E63]">{lang.sampleLine}</p>
                </div>

                <div className="mt-5">
                  <Button
                    variant={isSelected ? 'primary' : 'secondary'}
                    size="sm"
                    onClick={() => {
                      onLanguageChange(lang.code);
                      onStartCheck();
                    }}
                  >
                    {isSelected ? `Selected (${lang.name})` : `Use ${lang.name} in Checker`}
                  </Button>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Section 8: Safety Resources */}
      <section id="safety-guide" className="border-y border-[#DCE2DC] bg-[#FDFCF8] py-14 md:py-16">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 space-y-6">
          <div className="max-w-2xl">
            <HighlightBadge theme="emerald">{t.landing.resourcesKicker}</HighlightBadge>
            <h2 className="mt-3 font-editorial text-3xl tracking-tight text-[#202A29] sm:text-4xl">
              {t.landing.resourcesHeading}
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-[#535E63]">
              {t.landing.resourcesBody}
            </p>
          </div>

          <div className="grid grid-cols-1 gap-5 md:grid-cols-3">
            <SafetyInstructionCard
              kicker="Dial 1930 (24x7 National Helpline)"
              title="1930 Financial Cyber-Fraud Helpline"
              description="Call 1930 immediately if money has already been debited or transferred via UPI, card, or net banking so authorities can attempt timely intervention."
              telNumber="1930"
              actionLabel={t.guidance.dial1930Now}
              urgency="urgent"
            />
            <SafetyInstructionCard
              kicker="Official Web Portal"
              title="National Cyber Crime Reporting Portal"
              description="Submit formal cybercrime complaints with transaction references, sender phone numbers, and screenshots at cybercrime.gov.in."
              href="https://cybercrime.gov.in/"
              actionLabel="Open cybercrime.gov.in"
            />
            <SafetyInstructionCard
              kicker="Chakshu · Department of Telecommunications"
              title="Sanchar Saathi"
              description="Report suspected fraudulent calls, SMS, or WhatsApp messages—even before any financial loss occurs—through the Chakshu facility on sancharsaathi.gov.in."
              href="https://www.sancharsaathi.gov.in/"
              actionLabel="Open sancharsaathi.gov.in"
            />
          </div>
        </div>
      </section>

      {/* Section 9: Research-Backed Product Rationale */}
      <ProductRationaleSection />

      {/* Section 10: Brand Identity & Logo System */}
      <BrandIdentitySection />

      {/* Section 11: Advanced Visual Design System & Page Themes */}
      <DesignSystemShowcaseSection />

      {/* Section 12: Final CTA */}
      <section className="mx-auto max-w-6xl px-4 sm:px-6 py-14 md:py-16">
        <div className="rounded-2xl bg-[linear-gradient(135deg,#173E3A_0%,#2B7A58_52%,#4E347A_100%)] px-6 py-10 text-white sm:px-10 md:py-12 flex flex-col justify-between gap-6 md:flex-row md:items-center ruko-shadow-petrol">
          <div className="max-w-xl">
            <h2 className="font-editorial text-3xl tracking-tight text-white sm:text-4xl">
              {t.landing.finalHeading}
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-[#E6ECE9]">
              {t.landing.finalBody}
            </p>
          </div>

          <div className="shrink-0">
            <GradientButton
              theme="coral"
              size="lg"
              onClick={onStartCheck}
              rightIcon={<ArrowRight className="h-4 w-4" />}
              className="w-full md:w-auto"
            >
              {t.landing.finalCta}
            </GradientButton>
          </div>
        </div>
      </section>
    </div>
  );
};
