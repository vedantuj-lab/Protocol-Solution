import React, { useEffect, useRef, useState } from 'react';
import {
  ArrowLeft,
  Check,
  ClipboardPaste,
  Image as ImageIcon,
  Link2,
  Loader2,
  MessageSquareText,
} from 'lucide-react';
import { apiUrl } from '../shared/apiClient.ts';
import { getTranslations } from '../shared/i18n.ts';
import type {
  AnalysisResult,
  RecentCheckSummary,
  SubmissionType,
  SupportedLanguage,
} from '../shared/rukoTypes.ts';
import {
  AlertBanner,
  Button,
  ErrorState,
  GradientButton,
  GradientHeading,
  HighlightBadge,
  InputField,
  LanguageSelector,
  Tabs,
  TextAreaField,
  UploadCard,
  useToast,
} from '../components/designSystem.ts';

interface ScamCheckerPageProps {
  language: SupportedLanguage;
  onLanguageChange: (lang: SupportedLanguage) => void;
  onAnalysisReady: (result: AnalysisResult) => void;
  onOpenSavedAnalysis: (analysisId: string) => void;
  onNavigateHome: () => void;
}

type LoadingStage =
  | 'idle'
  | 'receiving'
  | 'processing'
  | 'analyzing'
  | 'ready';

const MAX_MESSAGE_CHARS = 8000;
const MAX_IMAGE_BYTES = 5 * 1024 * 1024;
const ALLOWED_IMAGE_TYPES = new Set([
  'image/png',
  'image/jpeg',
  'image/jpg',
  'image/webp',
]);


function validateClientUrl(rawUrl: string): string | null {
  const trimmed = rawUrl.trim();
  if (!trimmed) {
    return 'Please enter a website link before clicking Check.';
  }
  let parsed: URL;
  try {
    parsed = new URL(trimmed);
  } catch {
    return 'Enter a valid link starting with http:// or https://.';
  }
  if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
    return 'Only http:// and https:// links can be checked.';
  }
  const host = parsed.hostname.toLowerCase();
  if (
    host === 'localhost' ||
    host === '127.0.0.1' ||
    host === '::1' ||
    host.endsWith('.local')
  ) {
    return 'Local or private network addresses cannot be checked.';
  }
  return null;
}

function validateClientImage(file: File): string | null {
  const mime = file.type.toLowerCase();
  const ext = file.name.toLowerCase();
  const hasValidExt =
    ext.endsWith('.png') ||
    ext.endsWith('.jpg') ||
    ext.endsWith('.jpeg') ||
    ext.endsWith('.webp');

  if (!ALLOWED_IMAGE_TYPES.has(mime) && !hasValidExt) {
    return 'Unsupported file format. Please choose a PNG, JPG, JPEG, or WebP screenshot.';
  }
  if (file.size === 0) {
    return 'The selected image file appears to be empty or invalid.';
  }
  if (file.size > MAX_IMAGE_BYTES) {
    return 'Screenshot exceeds the 5 MB file-size limit. Please choose a smaller image.';
  }
  return null;
}

export const ScamCheckerPage: React.FC<ScamCheckerPageProps> = ({
  language,
  onLanguageChange,
  onAnalysisReady,
  onOpenSavedAnalysis,
  onNavigateHome,
}) => {
  const { pushToast } = useToast();
  const submitLockRef = useRef(false);
  const t = getTranslations(language);

  const submissionTabs: Array<{
    id: SubmissionType;
    label: string;
    icon: React.ReactNode;
  }> = [
    {
      id: 'text',
      label: t.checker.modeMessage,
      icon: <MessageSquareText className="h-4 w-4" />,
    },
    {
      id: 'screenshot',
      label: t.checker.modeScreenshot,
      icon: <ImageIcon className="h-4 w-4" />,
    },
    {
      id: 'url',
      label: t.checker.modeUrl,
      icon: <Link2 className="h-4 w-4" />,
    },
  ];

  const [activeMode, setActiveMode] = useState<SubmissionType>('text');
  const [messageText, setMessageText] = useState('');
  const [screenshotFile, setScreenshotFile] = useState<File | null>(null);
  const [urlValue, setUrlValue] = useState('');
  const [storeMessageConsent, setStoreMessageConsent] = useState(false);

  const [fieldError, setFieldError] = useState<string | null>(null);
  const [submissionError, setSubmissionError] = useState<{
    title: string;
    message: string;
  } | null>(null);
  const [loadingStage, setLoadingStage] = useState<LoadingStage>('idle');
  const [recentChecks, setRecentChecks] = useState<RecentCheckSummary[]>([]);

  const isProcessing = loadingStage !== 'idle';

  useEffect(() => {
    let active = true;
    fetch(apiUrl('/api/recent-checks?limit=4'))
      .then((res) => (res.ok ? res.json() : null))
      .then((data: { items?: RecentCheckSummary[] } | null) => {
        if (active && data?.items) {
          setRecentChecks(data.items);
        }
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);

  const resetErrors = () => {
    setFieldError(null);
    setSubmissionError(null);
  };

  const handlePasteFromClipboard = async () => {
    resetErrors();
    if (!navigator.clipboard?.readText) {
      pushToast('Use Ctrl+V or long-press Paste inside the text box.', 'info');
      return;
    }
    try {
      const clip = await navigator.clipboard.readText();
      if (!clip.trim()) {
        pushToast('Your clipboard is currently empty.', 'info');
        return;
      }
      setMessageText(clip);
      pushToast('Message pasted from clipboard.', 'success');
    } catch {
      pushToast('Clipboard permission was not granted. Paste directly into the text box.', 'caution');
    }
  };

  const handleApiErrorResponse = async (response: Response, mode: SubmissionType) => {
    let payload: { error?: string; errorCode?: string } = {};
    try {
      payload = (await response.json()) as { error?: string; errorCode?: string };
    } catch {
      // Non-JSON error body
    }

    if (response.status === 429 || payload.errorCode === 'rate_limited') {
      return {
        title: 'Rate Limit Reached',
        message: payload.error || t.checker.errors.rateLimited,
      };
    }

    if (response.status >= 502) {
      return {
        title: 'Backend Unavailable',
        message:
          payload.error ||
          'The RUKO analysis server is temporarily unavailable. Please try again in a moment.',
      };
    }

    switch (payload.errorCode) {
      case 'unsupported_language':
        return {
          title: 'Unsupported Language',
          message: payload.error || t.checker.errors.unsupportedLanguage,
        };
      case 'unsupported_file':
        return {
          title: 'Unsupported Image Format',
          message:
            payload.error || 'Please upload a PNG, JPG, JPEG, or WebP screenshot.',
        };
      case 'file_too_large':
        return {
          title: 'File Too Large',
          message: payload.error || 'Screenshot must be 5 MB or smaller.',
        };
      case 'invalid_image':
      case 'empty_image':
        return {
          title: 'Invalid Screenshot',
          message:
            payload.error || 'The uploaded file could not be verified as a valid image.',
        };
      case 'ocr_failed':
      case 'no_readable_text':
        return {
          title: 'Screenshot OCR Could Not Complete',
          message:
            payload.error ||
            'Readable text could not be extracted from this image. Try pasting the message text directly.',
        };
      case 'url_service_unavailable':
        return {
          title: 'URL Service Unavailable',
          message:
            payload.error || 'The link checking service could not complete right now.',
        };
      default:
        return {
          title:
            mode === 'screenshot'
              ? 'Screenshot Analysis Issue'
              : mode === 'url'
                ? 'Link Check Issue'
                : 'Message Check Issue',
          message:
            payload.error ||
            'We could not complete your check. Please verify your input and try again.',
        };
    }
  };

  const runSubmission = async (
    mode: SubmissionType,
    performRequest: () => Promise<Response>,
  ) => {
    if (submitLockRef.current) return;
    submitLockRef.current = true;
    resetErrors();

    try {
      setLoadingStage('receiving');
      await Promise.resolve();

      setLoadingStage('processing');
      const requestPromise = performRequest();

      // Transition to analysis-in-progress once request is dispatched
      const stageTimer = window.setTimeout(() => {
        setLoadingStage((current) => (current === 'processing' ? 'analyzing' : current));
      }, 280);

      let response: Response;
      try {
        response = await requestPromise;
      } finally {
        window.clearTimeout(stageTimer);
      }

      if (!response.ok) {
        const mappedError = await handleApiErrorResponse(response, mode);
        setSubmissionError(mappedError);
        setLoadingStage('idle');
        return;
      }

      const result = (await response.json()) as AnalysisResult;
      if (!result || !result.analysisId) {
        setSubmissionError({
          title: 'Invalid Server Response',
          message: 'The server returned an unexpected response format.',
        });
        setLoadingStage('idle');
        return;
      }

      setLoadingStage('ready');
      window.setTimeout(() => {
        onAnalysisReady(result);
      }, 220);
    } catch {
      setSubmissionError({
        title: typeof navigator !== 'undefined' && !navigator.onLine
          ? t.checker.errors.networkLost
          : t.checker.errors.backendUnavailable,
        message:
          'Unable to reach the RUKO analysis server. Check your internet connection and try again.',
      });
      setLoadingStage('idle');
    } finally {
      submitLockRef.current = false;
    }
  };

  const handleMessageSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isProcessing) return;
    resetErrors();

    const trimmed = messageText.trim();
    if (!trimmed) {
      setFieldError(t.checker.errors.emptyMessage);
      return;
    }
    if (trimmed.length < 6) {
      setFieldError(t.checker.errors.shortMessage);
      return;
    }
    if (messageText.length > MAX_MESSAGE_CHARS) {
      setFieldError(t.checker.errors.tooLongMessage);
      return;
    }

    await runSubmission('text', () =>
      fetch(apiUrl('/api/analyze/text'), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text: trimmed, language, storeMessageConsent }),
      }),
    );
  };

  const handleScreenshotSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isProcessing) return;
    resetErrors();

    if (!screenshotFile) {
      setFieldError(t.checker.errors.emptyImage);
      return;
    }

    const clientImageErr = validateClientImage(screenshotFile);
    if (clientImageErr) {
      setFieldError(clientImageErr);
      return;
    }

    const formData = new FormData();
    formData.append('screenshot', screenshotFile);
    formData.append('language', language);
    formData.append('storeMessageConsent', String(storeMessageConsent));

    await runSubmission('screenshot', () =>
      fetch(apiUrl('/api/analyze/screenshot'), {
        method: 'POST',
        body: formData,
      }),
    );
  };

  const handleUrlSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isProcessing) return;
    resetErrors();

    const urlErr = validateClientUrl(urlValue);
    if (urlErr) {
      setFieldError(
        !urlValue.trim()
          ? t.checker.errors.emptyUrl
          : urlErr.includes('http:// or https://')
            ? t.checker.errors.invalidUrl
            : urlErr.includes('Local')
              ? t.checker.errors.localUrlBlocked
              : t.checker.errors.unsupportedUrlScheme,
      );
      return;
    }

    await runSubmission('url', () =>
      fetch(apiUrl('/api/analyze/url'), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ url: urlValue.trim(), language, storeMessageConsent }),
      }),
    );
  };

  const loadingSteps: Array<{ id: Exclude<LoadingStage, 'idle'>; label: string }> = [
    { id: 'receiving', label: t.checker.stageReceiving },
    {
      id: 'processing',
      label:
        activeMode === 'screenshot'
          ? t.checker.stageProcessingOcr
          : t.checker.stageProcessing,
    },
    { id: 'analyzing', label: t.checker.stageAnalyzing },
    { id: 'ready', label: t.checker.stageReady },
  ];

  const activeLoadingIdx =
    loadingStage === 'idle'
      ? -1
      : loadingSteps.findIndex((s) => s.id === loadingStage);

  return (
    <section className="mx-auto max-w-4xl px-4 sm:px-6 py-8 md:py-12 space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <button
          type="button"
          onClick={onNavigateHome}
          disabled={isProcessing}
          className="inline-flex min-h-[44px] items-center gap-2 rounded-lg px-2 text-xs font-medium text-[#56635E] hover:text-[#173E3A] cursor-pointer disabled:opacity-50"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          <span>{t.nav.backToHome}</span>
        </button>

        <LanguageSelector
          value={language}
          onChange={onLanguageChange}
          label={t.nav.languageLabel}
        />
      </div>

      <div className="space-y-2.5">
        <HighlightBadge theme="teal">
          Scam Checker · Deep Teal &amp; Aqua Diagnostics
        </HighlightBadge>
        <GradientHeading as="h1" theme="teal" className="text-3xl sm:text-4xl">
          {t.checker.heading}
        </GradientHeading>
        <p className="max-w-2xl text-base leading-relaxed text-[#535E63]">
          {t.checker.description}
        </p>
      </div>

      <AlertBanner tone="caution" title={t.checker.credBannerTitle}>
        {t.checker.credBannerBody}
      </AlertBanner>

      <div className="ruko-border-grad-teal ruko-shadow-teal rounded-2xl p-5 sm:p-8 space-y-6">
        <Tabs
          ariaLabel="Choose submission mode"
          options={submissionTabs}
          activeId={activeMode}
          onChange={(mode) => {
            if (isProcessing) return;
            setActiveMode(mode);
            resetErrors();
          }}
        />

        {activeMode === 'text' && (
          <form onSubmit={handleMessageSubmit} noValidate className="space-y-5">
            <TextAreaField
              label={t.checker.messageLabel}
              rows={8}
              currentLength={messageText.length}
              maxLength={MAX_MESSAGE_CHARS + 500}
              disabled={isProcessing}
              value={messageText}
              onChange={(e) => {
                setMessageText(e.target.value);
                if (fieldError) setFieldError(null);
              }}
              placeholder={t.checker.messagePlaceholder}
              hint={
                messageText.length > MAX_MESSAGE_CHARS ? undefined : t.checker.messageHint
              }
              error={
                fieldError ||
                (messageText.length > MAX_MESSAGE_CHARS
                  ? t.checker.errors.tooLongMessage
                  : null)
              }
              headerAction={
                <button
                  type="button"
                  disabled={isProcessing}
                  onClick={() => void handlePasteFromClipboard()}
                  className="inline-flex min-h-[36px] items-center gap-1.5 rounded-md border border-[#DCE2DC] bg-[#F7F8F4] px-2.5 py-1 text-xs font-medium text-[#173E3A] hover:bg-[#EFF2EC] cursor-pointer disabled:opacity-50"
                >
                  <ClipboardPaste className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>{t.checker.pasteBtn}</span>
                </button>
              }
            />

            <div className="flex flex-wrap items-center gap-3">
              <GradientButton
                type="submit"
                theme="teal"
                size="lg"
                isLoading={isProcessing}
                loadingLabel={t.checker.analysingBtn}
                className="w-full sm:w-auto"
              >
                {t.checker.analyseBtn}
              </GradientButton>

              <Button
                type="button"
                variant="secondary"
                size="lg"
                disabled={isProcessing || !messageText}
                onClick={() => {
                  setMessageText('');
                  resetErrors();
                }}
                className="w-full sm:w-auto"
              >
                {t.checker.clearBtn}
              </Button>
            </div>
          </form>
        )}

        {activeMode === 'screenshot' && (
          <form onSubmit={handleScreenshotSubmit} noValidate className="space-y-5">
            <UploadCard
              title={t.checker.uploadTitle}
              description={t.checker.uploadDesc}
              accept="image/png,image/jpeg,image/webp"
              selectedFile={screenshotFile}
              disabled={isProcessing}
              supportedFormatsNote={t.checker.uploadFormats}
              error={fieldError}
              onFileSelect={(file) => {
                resetErrors();
                if (!file) {
                  setScreenshotFile(null);
                  return;
                }
                const err = validateClientImage(file);
                if (err) {
                  setFieldError(
                    err.includes('5 MB')
                      ? t.checker.errors.largeImage
                      : t.checker.errors.unsupportedImage,
                  );
                  setScreenshotFile(null);
                  return;
                }
                setScreenshotFile(file);
              }}
            />

            <div className="flex flex-wrap items-center gap-3">
              <GradientButton
                type="submit"
                theme="teal"
                size="lg"
                isLoading={isProcessing}
                loadingLabel={t.checker.analysingBtn}
                className="w-full sm:w-auto"
              >
                {t.checker.analyseBtn}
              </GradientButton>

              {screenshotFile && (
                <Button
                  type="button"
                  variant="secondary"
                  size="lg"
                  disabled={isProcessing}
                  onClick={() => {
                    setScreenshotFile(null);
                    resetErrors();
                  }}
                  className="w-full sm:w-auto"
                >
                  {t.checker.clearBtn}
                </Button>
              )}
            </div>
          </form>
        )}

        {activeMode === 'url' && (
          <form onSubmit={handleUrlSubmit} noValidate className="space-y-5">
            <InputField
              label={t.checker.urlLabel}
              type="url"
              mono
              disabled={isProcessing}
              leadingIcon={<Link2 className="h-4 w-4" />}
              value={urlValue}
              onChange={(e) => {
                setUrlValue(e.target.value);
                if (fieldError) setFieldError(null);
              }}
              placeholder="https://example.com/verify"
              hint={t.checker.urlHint}
              error={fieldError}
            />

            <div className="flex flex-wrap items-center gap-3">
              <GradientButton
                type="submit"
                theme="teal"
                size="lg"
                isLoading={isProcessing}
                loadingLabel={t.checker.checkingBtn}
                className="w-full sm:w-auto"
              >
                {t.checker.checkBtn}
              </GradientButton>

              <Button
                type="button"
                variant="secondary"
                size="lg"
                disabled={isProcessing || !urlValue}
                onClick={() => {
                  setUrlValue('');
                  resetErrors();
                }}
                className="w-full sm:w-auto"
              >
                {t.checker.clearBtn}
              </Button>
            </div>
          </form>
        )}

        <div className="space-y-2">
          <label className="flex items-start gap-2.5 rounded-xl border border-[#E6ECE6] bg-[#F7F8F4] px-3.5 py-2.5 text-xs leading-relaxed text-[#56635E] cursor-pointer">
            <input
              type="checkbox"
              checked={storeMessageConsent}
              disabled={isProcessing}
              onChange={(e) => setStoreMessageConsent(e.target.checked)}
              className="mt-0.5 h-4 w-4 rounded border-[#C5CEC5] accent-[#173E3A] cursor-pointer"
            />
            <span>{t.checker.storeConsentLabel}</span>
          </label>
          <p className="px-1 text-[11px] leading-relaxed text-[#56635E]">
            After masking detected codes, your submission may be processed by server-configured AI
            explanation or URL threat-intelligence providers. Temporary OCR screenshots are deleted
            immediately after extraction, and session records expire after 24 hours.
          </p>
        </div>

        {isProcessing && (
          <div
            aria-busy="true"
            aria-live="polite"
            className="ruko-enter rounded-xl border border-[#DCE2DC] bg-[#F7F8F4] p-5 space-y-3"
          >
            <p className="text-sm font-semibold text-[#202A29]">{t.checker.checkingTitle}</p>
            <ol className="space-y-2">
              {loadingSteps.map((step, idx) => {
                const isDone = idx < activeLoadingIdx;
                const isCurrent = idx === activeLoadingIdx;
                return (
                  <li
                    key={step.id}
                    className={`flex items-center gap-2.5 text-xs ${
                      isDone
                        ? 'text-[#1E593E] font-medium'
                        : isCurrent
                          ? 'text-[#173E3A] font-semibold'
                          : 'text-[#56635E]'
                    }`}
                  >
                    {isDone ? (
                      <Check className="h-4 w-4 shrink-0 text-[#31835E]" aria-hidden="true" />
                    ) : isCurrent ? (
                      <Loader2
                        className="h-4 w-4 shrink-0 animate-spin text-[#173E3A]"
                        aria-hidden="true"
                      />
                    ) : (
                      <span
                        className="h-4 w-4 shrink-0 rounded-full border border-[#C5CEC5] inline-block"
                        aria-hidden="true"
                      />
                    )}
                    <span>{step.label}</span>
                  </li>
                );
              })}
            </ol>
          </div>
        )}

        {submissionError && (
          <ErrorState
            title={submissionError.title}
            message={submissionError.message}
            onRetry={resetErrors}
            retryLabel={t.checker.errors.tryAgain}
          />
        )}
      </div>

      {recentChecks.length > 0 && !isProcessing && (
        <div className="rounded-xl border border-[#DCE2DC] bg-white p-5">
          <div className="flex items-center justify-between gap-2">
            <h2 className="text-sm font-semibold text-[#202A29]">{t.checker.recentHeading}</h2>
            <span className="font-mono-tabular text-xs text-[#56635E]">
              {recentChecks.length} {t.checker.recentStoredLabel}
            </span>
          </div>

          <ul className="mt-3 divide-y divide-[#DCE2DC]">
            {recentChecks.map((item) => (
              <li key={item.analysisId} className="py-2 first:pt-0 last:pb-0">
                <button
                  type="button"
                  onClick={() => onOpenSavedAnalysis(item.analysisId)}
                  className="min-h-[44px] w-full rounded-lg p-2 text-left hover:bg-[#F7F8F4] transition-colors cursor-pointer"
                >
                  <div className="flex items-center justify-between gap-3 font-mono-tabular text-[11px] text-[#56635E]">
                    <span>
                      {item.submissionType.toUpperCase()} · {item.language.toUpperCase()} ·{' '}
                      {item.tacticCount} tactic(s)
                    </span>
                    <span>
                      {new Date(item.createdAt).toLocaleTimeString([], {
                        hour: '2-digit',
                        minute: '2-digit',
                      })}
                    </span>
                  </div>
                  <p className="mt-1 truncate text-sm text-[#202A29]">{item.previewText}</p>
                </button>
              </li>
            ))}
          </ul>
        </div>
      )}
    </section>
  );
};
