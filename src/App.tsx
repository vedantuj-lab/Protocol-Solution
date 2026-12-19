import { useCallback, useEffect, useState } from 'react';
import { Footer, type LegalModalKind } from './components/Footer.tsx';
import { LandingSection } from './components/LandingSection.tsx';
import { TopBar } from './components/TopBar.tsx';
import { Button, ModalDialog, ToastProvider } from './components/designSystem.ts';
import { AnalysisResultsPage } from './pages/AnalysisResultsPage.tsx';
import { SafetyGuidancePage } from './pages/SafetyGuidancePage.tsx';
import { ScamCheckerPage } from './pages/ScamCheckerPage.tsx';
import { SituationAssessmentPage } from './pages/SituationAssessmentPage.tsx';
import { getTranslations } from './shared/i18n.ts';
import type {
  AnalysisResult,
  SafetyGuidanceResult,
  SupportedLanguage,
} from './shared/rukoTypes.ts';

type ActiveModal = LegalModalKind | 'methodology' | null;

type AppRoute =
  | { page: 'landing' }
  | { page: 'checker' }
  | { page: 'results'; analysisId: string }
  | { page: 'assessment'; analysisId: string }
  | { page: 'guidance'; assessmentId: string };

const SESSION_LANG_KEY = 'ruko_session_lang';

function loadSessionLanguage(): SupportedLanguage {
  try {
    const saved = window.sessionStorage.getItem(SESSION_LANG_KEY);
    if (saved === 'en' || saved === 'hi' || saved === 'ta') {
      return saved;
    }
  } catch {
    // Ignore storage restriction
  }
  return 'en';
}

function parseRouteFromPath(pathname: string): AppRoute {
  if (pathname === '/check') {
    return { page: 'checker' };
  }
  const resultsMatch = pathname.match(/^\/results\/([^/]+)$/);
  if (resultsMatch && resultsMatch[1]) {
    return { page: 'results', analysisId: decodeURIComponent(resultsMatch[1]) };
  }
  const assessmentMatch = pathname.match(/^\/assessment\/([^/]+)$/);
  if (assessmentMatch && assessmentMatch[1]) {
    return { page: 'assessment', analysisId: decodeURIComponent(assessmentMatch[1]) };
  }
  const guidanceMatch = pathname.match(/^\/guidance\/([^/]+)$/);
  if (guidanceMatch && guidanceMatch[1]) {
    return { page: 'guidance', assessmentId: decodeURIComponent(guidanceMatch[1]) };
  }
  return { page: 'landing' };
}

const MODAL_CONTENT: Record<
  Exclude<ActiveModal, null>,
  { title: string; subtitle: string; paragraphs: Array<{ heading: string; body: string }> }
> = {
  methodology: {
    title: 'How RUKO Evaluates Risk & Its Boundaries',
    subtitle: 'Designed for clarity, transparency, and calm verification',
    paragraphs: [
      {
        heading: '1. Hybrid Rules + Contextual AI',
        body: 'RUKO checks submitted text, extracted screenshot text, and links against deterministic rules covering six psychological manipulation tactics, then uses contextual AI analysis to summarize evidence in English, Hindi, or Tamil.',
      },
      {
        heading: '2. Honest Uncertainty',
        body: 'If no suspicious indicators are detected, that does not guarantee the sender is authentic. Always verify unexpected requests through an official bank app, .gov.in site, or a trusted family member.',
      },
      {
        heading: '3. Strict Safety Commitments',
        body: 'RUKO never asks for passwords, OTPs, UPI PINs, or complete banking details, never promises money recovery, and never claims to block transactions or contact police directly.',
      },
    ],
  },
  privacy: {
    title: 'Privacy Notice',
    subtitle: 'Minimal retention, automatic masking, and transparent external processing',
    paragraphs: [
      {
        heading: '1. What Is Submitted & Why It Is Processed',
        body: 'You may submit suspicious message text, a screenshot image (PNG, JPG, JPEG, WebP up to 5 MB), or a website link, plus optional Yes/No/Not sure answers about what happened. RUKO processes this strictly to detect manipulation tactics, extract text via OCR, inspect URL risks, and generate situation-specific safety guidance. Never enter OTPs, UPI PINs, passwords, CVVs, or bank account credentials.',
      },
      {
        heading: '2. External Service Providers',
        body: 'Before any external call, RUKO masks detected numeric credential patterns on the server. When configured by the operator, sanitized content may be sent to Google Gemini (contextual tactic explanation and multimodal OCR verification) and submitted URLs may be checked against Google Safe Browsing (threat-intelligence reputation lookup).',
      },
      {
        heading: '3. Temporary Upload Handling',
        body: 'Uploaded screenshots are validated for image integrity, written briefly to an isolated server temporary directory during OCR extraction, and deleted immediately after processing finishes or fails (with an automatic 5-minute cleanup sweep fallback).',
      },
      {
        heading: '4. Retention & How to Request Deletion',
        body: 'Full message text and extracted OCR text are withheld from database storage by default unless you check the opt-in retention box. All analysis summaries, assessment answers, and guidance records expire automatically after the configured session lifetime (24 hours by default). You can delete a saved record immediately from the Analysis Results page ("Delete saved check") or via DELETE /api/analyses/{id}.',
      },
    ],
  },
  terms: {
    title: 'Terms of Use',
    subtitle: 'Informational second-opinion guidance only',
    paragraphs: [
      {
        heading: 'Purpose of Service',
        body: 'RUKO provides educational and analytical second-opinion guidance on potential social-engineering tactics. You remain responsible for verifying financial, legal, and institutional communications independently.',
      },
      {
        heading: 'Acceptable Use',
        body: 'Do not submit internal private network URLs or use RUKO to harass individuals or test unauthorized systems.',
      },
    ],
  },
  disclaimer: {
    title: 'Disclaimer',
    subtitle: 'Important limitations of automated scam analysis',
    paragraphs: [
      {
        heading: 'No Guarantee of Safety',
        body: 'Absence of flagged rule or AI indicators never proves a message, caller, or link is genuine. New scam scripts appear continuously.',
      },
      {
        heading: 'No Enforcement or Recovery Authority',
        body: 'RUKO is an independent digital safety tool developed by Team Tech Dynamite (Vedant Dalvi & Prince Gupta). It is not a bank, telecom regulator, or police portal, cannot freeze transactions, and cannot guarantee recovery of lost money. In financial emergencies in India, call 1930 or visit https://cybercrime.gov.in/ immediately.',
      },
    ],
  },
};

function RukoShell() {
  const [route, setRoute] = useState<AppRoute>(() =>
    parseRouteFromPath(window.location.pathname),
  );
  const [latestResult, setLatestResult] = useState<AnalysisResult | null>(null);
  const [latestGuidance, setLatestGuidance] = useState<SafetyGuidanceResult | null>(null);
  const [language, setLanguageState] = useState<SupportedLanguage>(loadSessionLanguage);
  const [activeModal, setActiveModal] = useState<ActiveModal>(null);

  const t = getTranslations(language);

  const handleLanguageChange = useCallback((lang: SupportedLanguage) => {
    setLanguageState(lang);
    try {
      window.sessionStorage.setItem(SESSION_LANG_KEY, lang);
    } catch {
      // Ignore storage restriction
    }
  }, []);

  useEffect(() => {
    document.documentElement.lang = language;
  }, [language]);

  useEffect(() => {
    const onPopState = () => {
      setRoute(parseRouteFromPath(window.location.pathname));
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  const navigateTo = useCallback((path: string) => {
    if (window.location.pathname !== path) {
      window.history.pushState({}, '', path);
    }
    setRoute(parseRouteFromPath(path));
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const navigateHomeSection = useCallback((sectionId?: string) => {
    const wasOnLanding = window.location.pathname === '/';
    if (!wasOnLanding) {
      window.history.pushState({}, '', '/');
      setRoute({ page: 'landing' });
    }
    if (!sectionId || sectionId === 'top') {
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }
    const scrollTarget = () => {
      document.getElementById(sectionId)?.scrollIntoView({ behavior: 'smooth' });
    };
    if (wasOnLanding) {
      scrollTarget();
    } else {
      window.setTimeout(scrollTarget, 60);
    }
  }, []);

  const handleAnalysisReady = useCallback(
    (result: AnalysisResult) => {
      setLatestResult(result);
      setLatestGuidance(null);
      navigateTo(`/results/${encodeURIComponent(result.analysisId)}`);
    },
    [navigateTo],
  );

  const handleOpenSavedAnalysis = useCallback(
    (analysisId: string) => {
      setLatestResult(null);
      setLatestGuidance(null);
      navigateTo(`/results/${encodeURIComponent(analysisId)}`);
    },
    [navigateTo],
  );

  const handleContinueToAssessment = useCallback(
    (analysis: AnalysisResult) => {
      setLatestResult(analysis);
      navigateTo(`/assessment/${encodeURIComponent(analysis.analysisId)}`);
    },
    [navigateTo],
  );

  const handleGuidanceReady = useCallback(
    (guidance: SafetyGuidanceResult) => {
      setLatestGuidance(guidance);
      navigateTo(`/guidance/${encodeURIComponent(guidance.assessmentId)}`);
    },
    [navigateTo],
  );

  const modalData = activeModal ? MODAL_CONTENT[activeModal] : null;
  const activeTheme =
    route.page === 'checker'
      ? 'checker'
      : route.page === 'results'
        ? 'analysis'
        : route.page === 'assessment'
          ? 'assessment'
          : route.page === 'guidance'
            ? 'guidance'
            : 'landing';

  return (
    <div className="min-h-screen flex flex-col bg-[#F8F4EC] text-[#202A29]">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:rounded-lg focus:bg-[#173E3A] focus:px-4 focus:py-2 focus:text-xs focus:font-semibold focus:text-white"
      >
        Skip to main content
      </a>

      <TopBar
        language={language}
        onLanguageChange={handleLanguageChange}
        onNavigateHomeSection={navigateHomeSection}
        onNavigateChecker={() => navigateTo('/check')}
      />

      <main
        id="main-content"
        data-page-theme={activeTheme}
        tabIndex={-1}
        className="flex-1 ruko-page-wash focus:outline-none"
      >
        {route.page === 'landing' && (
          <LandingSection
            language={language}
            onLanguageChange={handleLanguageChange}
            onStartCheck={() => navigateTo('/check')}
            onOpenMethodology={() => setActiveModal('methodology')}
          />
        )}

        {route.page === 'checker' && (
          <ScamCheckerPage
            language={language}
            onLanguageChange={handleLanguageChange}
            onAnalysisReady={handleAnalysisReady}
            onOpenSavedAnalysis={handleOpenSavedAnalysis}
            onNavigateHome={() => navigateHomeSection('top')}
          />
        )}

        {route.page === 'results' && (
          <AnalysisResultsPage
            analysisId={route.analysisId}
            language={language}
            initialResult={latestResult}
            onContinueToAssessment={handleContinueToAssessment}
            onCheckAnother={() => navigateTo('/check')}
            onNavigateHome={() => navigateHomeSection('top')}
            onOpenMethodology={() => setActiveModal('methodology')}
          />
        )}

        {route.page === 'assessment' && (
          <SituationAssessmentPage
            analysisId={route.analysisId}
            language={language}
            onBackToResults={() => navigateTo(`/results/${encodeURIComponent(route.analysisId)}`)}
            onGuidanceReady={handleGuidanceReady}
          />
        )}

        {route.page === 'guidance' && (
          <SafetyGuidancePage
            assessmentId={route.assessmentId}
            language={language}
            initialGuidance={latestGuidance}
            onRetakeAssessment={(aId) => navigateTo(`/assessment/${encodeURIComponent(aId)}`)}
            onBackToAnalysis={(aId) => navigateTo(`/results/${encodeURIComponent(aId)}`)}
            onCheckAnother={() => navigateTo('/check')}
          />
        )}
      </main>

      <Footer
        language={language}
        onNavigateHomeSection={navigateHomeSection}
        onNavigateChecker={() => navigateTo('/check')}
        onOpenLegalModal={(kind) => setActiveModal(kind)}
      />

      <ModalDialog
        isOpen={Boolean(modalData)}
        onClose={() => setActiveModal(null)}
        title={modalData?.title ?? ''}
        subtitle={modalData?.subtitle}
        footer={
          <Button variant="primary" size="sm" onClick={() => setActiveModal(null)}>
            {t.nav.close}
          </Button>
        }
      >
        {modalData && (
          <div className="space-y-4 text-xs leading-relaxed text-[#56635E]">
            {modalData.paragraphs.map((item) => (
              <div key={item.heading}>
                <p className="font-semibold text-[#202A29]">{item.heading}</p>
                <p className="mt-1">{item.body}</p>
              </div>
            ))}
          </div>
        )}
      </ModalDialog>
    </div>
  );
}

export default function App() {
  return (
    <ToastProvider>
      <RukoShell />
    </ToastProvider>
  );
}
