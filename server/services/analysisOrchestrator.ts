import crypto from 'node:crypto';
import { saveSubmissionAndAnalysis } from '../db/sqlite.ts';
import { runContextualAiAnalysis } from './aiAnalysis.ts';
import { sanitizeSensitiveCredentials } from './credentialGuard.ts';
import { extractUrlsFromText } from './deterministicRules.ts';
import { extractTextFromScreenshot } from './ocrService.ts';
import { runPythonRulesEngine } from './pythonRulesBridge.ts';
import {
  inspectUrlWithThreatIntel,
  validateExternalHttpUrl,
} from './urlIntelService.ts';
import type {
  AnalysisResult,
  RiskSignalLevel,
  SupportedLanguage,
  TacticConfidence,
  TacticFinding,
  UrlInspectionSignal,
} from '../../src/shared/rukoTypes.ts';

const LEVEL_RANK: Record<RiskSignalLevel, number> = {
  unable_to_assess_reliably: 0,
  no_strong_indicators_detected: 1,
  potentially_risky: 2,
  suspicious_indicators_detected: 3,
};

function higherConfidence(a: TacticConfidence, b: TacticConfidence): TacticConfidence {
  const rank: Record<TacticConfidence, number> = { low: 1, medium: 2, high: 3 };
  return rank[a] >= rank[b] ? a : b;
}

export function mergeTactics(
  deterministic: TacticFinding[],
  aiFindings: TacticFinding[],
): TacticFinding[] {
  const byId = new Map<string, TacticFinding>();

  for (const item of deterministic) {
    byId.set(item.tacticId, { ...item });
  }

  for (const aiItem of aiFindings) {
    const existing = byId.get(aiItem.tacticId);
    if (existing) {
      const combinedEvidence = Array.from(
        new Set([...existing.evidenceSnippets, ...aiItem.evidenceSnippets]),
      ).slice(0, 4);
      byId.set(aiItem.tacticId, {
        tacticId: existing.tacticId,
        label: aiItem.label || existing.label,
        evidenceSnippets: combinedEvidence,
        explanation: aiItem.explanation || existing.explanation,
        confidence: higherConfidence(existing.confidence, aiItem.confidence),
        reason: aiItem.reason || existing.reason,
        source: 'hybrid',
      });
    } else {
      byId.set(aiItem.tacticId, aiItem);
    }
  }

  return Array.from(byId.values());
}

/**
 * Enforces rule-engine authority: AI output can elevate caution based on context,
 * or mark an incoherent input as unable_to_assess_reliably only when no deterministic
 * high-risk triggers exist, but AI can NEVER downgrade below the deterministic safety floor.
 */
export function resolveFinalAssessmentLevel(params: {
  deterministicLevel: RiskSignalLevel;
  lockMinimumLevel: RiskSignalLevel;
  aiLevel: RiskSignalLevel | null;
  mergedTactics: TacticFinding[];
  urlSignals: UrlInspectionSignal[];
}): RiskSignalLevel {
  const { deterministicLevel, lockMinimumLevel, aiLevel, mergedTactics, urlSignals } = params;
  const urlFlagCount = urlSignals.reduce((sum, u) => sum + u.flags.length, 0);

  let candidate: RiskSignalLevel = deterministicLevel;

  if (mergedTactics.length >= 2 || (mergedTactics.length >= 1 && urlFlagCount >= 1) || urlFlagCount >= 2) {
    candidate = 'suspicious_indicators_detected';
  } else if (mergedTactics.length === 1 || urlFlagCount === 1) {
    candidate = 'potentially_risky';
  }

  if (aiLevel) {
    if (aiLevel === 'unable_to_assess_reliably' && LEVEL_RANK[lockMinimumLevel] <= 1) {
      return 'unable_to_assess_reliably';
    }
    if (LEVEL_RANK[aiLevel] > LEVEL_RANK[candidate]) {
      candidate = aiLevel;
    }
  }

  if (LEVEL_RANK[candidate] < LEVEL_RANK[lockMinimumLevel]) {
    return lockMinimumLevel;
  }

  return candidate;
}

function buildHonestFallbackSummary(
  riskSignalLevel: RiskSignalLevel,
  tacticCount: number,
  urlFlagCount: number,
  language: SupportedLanguage = 'en',
): string {
  if (language === 'hi') {
    switch (riskSignalLevel) {
      case 'suspicious_indicators_detected':
        return `नियम जांच में ${tacticCount} संदिग्ध दबाव संकेत और ${urlFlagCount} लिंक चेतावनी मिली हैं। जवाब देने, लिंक खोलने या पैसे भेजने से पहले रुकें।`;
      case 'potentially_risky':
        return `नियम जांच में ${tacticCount} संकेत और ${urlFlagCount} लिंक चेतावनी दिखी हैं। आधिकारिक ऐप या नंबर से स्वतंत्र पुष्टि करें।`;
      case 'unable_to_assess_reliably':
        return 'इस संदेश में संदर्भ बहुत छोटा या अस्पष्ट है, इसलिए भरोसे के साथ आकलन नहीं किया जा सकता। कृपया पूरा और स्पष्ट संदेश साझा करें।';
      case 'no_strong_indicators_detected':
        return 'नियम जांच में कोई मजबूत धोखाधड़ी संकेत नहीं मिला। संकेत न मिलने का अर्थ सुरक्षित होना नहीं है—अप्रत्याशित अनुरोधों को हमेशा स्वतंत्र रूप से जांचें।';
    }
  }
  if (language === 'ta') {
    switch (riskSignalLevel) {
      case 'suspicious_indicators_detected':
        return `விதி ஆய்வில் ${tacticCount} சந்தேக அறிகுறிகளும் ${urlFlagCount} இணைப்பு எச்சரிக்கைகளும் கண்டறியப்பட்டன. பதில் அளிப்பதற்கோ பணம் அனுப்புவதற்கோ முன் நிறுத்துங்கள்.`;
      case 'potentially_risky':
        return `விதி ஆய்வில் ${tacticCount} அறிகுறியும் ${urlFlagCount} இணைப்பு எச்சரிக்கையும் உள்ளன. அதிகாரப்பூர்வ செயலி அல்லது எண் மூலம் சரிபார்க்கவும்.`;
      case 'unable_to_assess_reliably':
        return 'சமர்ப்பிக்கப்பட்ட உரை மிகக் குறைவாகவோ தெளிவற்றதாகவோ இருப்பதால் நம்பகமாக மதிப்பிட முடியவில்லை. தெளிவான முழுச் செய்தியைப் பகிரவும்.';
      case 'no_strong_indicators_detected':
        return 'வலுவான மோசடி அறிகுறிகள் எதுவும் கண்டறியப்படவில்லை. அறிகுறிகள் இல்லை என்பதால் பாதுகாப்பானது என அர்த்தமல்ல—எப்போதும் தனியாகச் சரிபார்க்கவும்.';
    }
  }
  switch (riskSignalLevel) {
    case 'suspicious_indicators_detected':
      return `Deterministic rules detected ${tacticCount} social-engineering tactic(s) and ${urlFlagCount} link warning sign(s) commonly seen in coercive scams. Pause before replying, clicking links, or sending money.`;
    case 'potentially_risky':
      return `Deterministic rules noticed ${tacticCount} tactic indicator(s) and ${urlFlagCount} link signal(s) that warrant verification through an independent official app or helpline.`;
    case 'unable_to_assess_reliably':
      return 'There is not enough clear, readable context in this submission to assess manipulation tactics reliably. Please share a clearer or fuller version of the message.';
    case 'no_strong_indicators_detected':
      return 'Deterministic rules did not flag strong manipulation patterns in this submission. Absence of flagged indicators does not mean the communication is safe or authentic—always verify unexpected requests independently.';
  }
}

async function collectEmbeddedUrlSignals(text: string): Promise<UrlInspectionSignal[]> {
  const embeddedUrls = extractUrlsFromText(text);
  const urlSignals: UrlInspectionSignal[] = [];

  for (const candidateUrl of embeddedUrls) {
    const validated = validateExternalHttpUrl(candidateUrl);
    if (validated.valid && validated.parsed) {
      urlSignals.push(await inspectUrlWithThreatIntel(validated.parsed));
    } else {
      urlSignals.push({
        url: candidateUrl,
        normalizedHost: candidateUrl,
        scheme: 'unknown',
        flags: [],
        threatStatus: 'could_not_be_checked',
        providerStatus: 'heuristic_only',
        note:
          validated.error ||
          'This link could not be checked structurally or safely. Do not open unfamiliar links directly.',
      });
    }
  }
  return urlSignals;
}

export async function analyzeTextSubmission(params: {
  rawText: string;
  language: SupportedLanguage;
  storeMessageConsent?: boolean;
}): Promise<AnalysisResult> {
  const guard = sanitizeSensitiveCredentials(params.rawText);
  const cleanText = guard.redactedText.trim();

  const urlSignals = await collectEmbeddedUrlSignals(cleanText);

  const allUrlFlags = urlSignals.flatMap((u) => u.flags);
  const pythonResult = await runPythonRulesEngine({
    text: cleanText,
    urlFlags: allUrlFlags,
    credentialKinds: guard.matchedKinds,
  });

  const aiResult = await runContextualAiAnalysis({
    sanitizedText: cleanText,
    language: params.language,
    deterministicFindings: pythonResult.tactics,
    highRiskRequests: pythonResult.highRiskRequests,
    suspiciousCombinations: pythonResult.suspiciousCombinations,
    urlSignals,
  });

  const mergedTactics = mergeTactics(pythonResult.tactics, aiResult.tactics);
  const riskSignalLevel = resolveFinalAssessmentLevel({
    deterministicLevel: pythonResult.assessmentLevel,
    lockMinimumLevel: pythonResult.lockMinimumLevel,
    aiLevel: aiResult.assessmentLevel,
    mergedTactics,
    urlSignals,
  });

  const limitations: string[] = [
    'Automated checks cannot verify sender identity, caller-ID spoofing, or whether a bank, police unit, or government office genuinely issued a notice.',
    'Never treat "No strong indicators detected" as proof that a message or caller is safe.',
  ];

  if (pythonResult.errorNote) {
    limitations.push(pythonResult.errorNote);
  }

  if (urlSignals.some((u) => u.providerStatus === 'heuristic_only')) {
    limitations.push(
      'Embedded web links were inspected structurally only without live external threat-intelligence lookups.',
    );
  }

  if (!aiResult.used) {
    limitations.push(
      `Contextual AI explanation was unavailable (${aiResult.errorReason || 'service not configured'}). Deterministic rules still ran.`,
    );
  }

  const now = new Date().toISOString();
  const submissionId = crypto.randomUUID();
  const analysisId = crypto.randomUUID();

  const result: AnalysisResult = {
    analysisId,
    submissionId,
    submissionType: 'text',
    language: params.language,
    status: aiResult.used ? 'completed' : 'partial',
    riskSignalLevel,
    summary:
      aiResult.used && aiResult.summary
        ? aiResult.summary
        : buildHonestFallbackSummary(
            riskSignalLevel,
            mergedTactics.length,
            allUrlFlags.length,
            params.language,
          ),
    tactics: mergedTactics,
    highRiskRequests: pythonResult.highRiskRequests,
    suspiciousCombinations: pythonResult.suspiciousCombinations,
    promptInjectionDetected: pythonResult.promptInjectionDetected,
    urlSignals,
    submittedContent: cleanText,
    credentialWarning: guard.warning,
    limitations,
    uncertaintyNote:
      aiResult.used && aiResult.uncertaintyNote
        ? aiResult.uncertaintyNote
        : 'RUKO provides an analytical second opinion based on patterns in the text you submitted. It does not verify sender identity, guarantee safety, block transactions, or recover lost funds.',
    aiStatus: aiResult.used ? 'used' : 'unavailable',
    ruleEngine: pythonResult.engine,
    createdAt: now,
  };

  try {
    saveSubmissionAndAnalysis(
      {
        submissionId,
        sessionId: analysisId,
        submissionType: 'text',
        language: params.language,
        sanitizedContent: cleanText,
        storeMessageConsent: Boolean(params.storeMessageConsent),
        metadata: {
          credentialGuardTriggered: guard.triggered,
          matchedCredentialKinds: guard.matchedKinds,
          ruleEngine: pythonResult.engine,
        },
        createdAt: now,
      },
      result,
    );
  } catch {
    result.status = 'partial';
    result.limitations.push(
      'Database persistence is temporarily unavailable; this session result will not be saved for later lookup.',
    );
  }

  return result;
}

export async function analyzeUrlSubmission(params: {
  rawUrl: string;
  contextNote?: string;
  language: SupportedLanguage;
  storeMessageConsent?: boolean;
}): Promise<{ ok: true; result: AnalysisResult } | { ok: false; error: string }> {
  const validated = validateExternalHttpUrl(params.rawUrl);
  if (!validated.valid || !validated.parsed) {
    return { ok: false, error: validated.error || 'Invalid URL.' };
  }

  const urlSignal = await inspectUrlWithThreatIntel(validated.parsed);
  const noteGuard = sanitizeSensitiveCredentials(params.contextNote || '');
  const cleanNote = noteGuard.redactedText.trim();
  const combinedText = cleanNote
    ? `${validated.parsed.toString()}\n\nContext: ${cleanNote}`
    : validated.parsed.toString();

  const pythonResult = await runPythonRulesEngine({
    text: combinedText,
    urlFlags: urlSignal.flags,
    credentialKinds: noteGuard.matchedKinds,
  });

  const aiResult = await runContextualAiAnalysis({
    sanitizedText: combinedText,
    language: params.language,
    deterministicFindings: pythonResult.tactics,
    highRiskRequests: pythonResult.highRiskRequests,
    suspiciousCombinations: pythonResult.suspiciousCombinations,
    urlSignals: [urlSignal],
  });

  const mergedTactics = mergeTactics(pythonResult.tactics, aiResult.tactics);
  const riskSignalLevel = resolveFinalAssessmentLevel({
    deterministicLevel: pythonResult.assessmentLevel,
    lockMinimumLevel: pythonResult.lockMinimumLevel,
    aiLevel: aiResult.assessmentLevel,
    mergedTactics,
    urlSignals: [urlSignal],
  });

  const limitations: string[] = [
    'URL inspection checks domain structure, transport security, and lookalike cues locally without fetching the remote page.',
    'A clean-looking domain can still host newly created phishing or scam pages; verify official .gov.in and bank domains independently.',
  ];

  if (!aiResult.used) {
    limitations.push(
      `Contextual AI explanation was unavailable (${aiResult.errorReason || 'service not configured'}).`,
    );
  }

  const now = new Date().toISOString();
  const submissionId = crypto.randomUUID();
  const analysisId = crypto.randomUUID();

  const result: AnalysisResult = {
    analysisId,
    submissionId,
    submissionType: 'url',
    language: params.language,
    status: aiResult.used ? 'completed' : 'partial',
    riskSignalLevel,
    summary:
      aiResult.used && aiResult.summary
        ? aiResult.summary
        : buildHonestFallbackSummary(
            riskSignalLevel,
            mergedTactics.length,
            urlSignal.flags.length,
            params.language,
          ),
    tactics: mergedTactics,
    highRiskRequests: pythonResult.highRiskRequests,
    suspiciousCombinations: pythonResult.suspiciousCombinations,
    promptInjectionDetected: pythonResult.promptInjectionDetected,
    urlSignals: [urlSignal],
    submittedContent: combinedText,
    credentialWarning: noteGuard.warning,
    limitations,
    uncertaintyNote:
      aiResult.used && aiResult.uncertaintyNote
        ? aiResult.uncertaintyNote
        : 'Structural URL checks alone cannot prove a website is legitimate. Never enter OTPs, UPI PINs, or banking passwords on links received via SMS or WhatsApp.',
    aiStatus: aiResult.used ? 'used' : 'unavailable',
    ruleEngine: pythonResult.engine,
    createdAt: now,
  };

  try {
    saveSubmissionAndAnalysis(
      {
        submissionId,
        sessionId: analysisId,
        submissionType: 'url',
        language: params.language,
        sanitizedContent: combinedText,
        storeMessageConsent: Boolean(params.storeMessageConsent),
        metadata: {
          normalizedHost: urlSignal.normalizedHost,
          credentialGuardTriggered: noteGuard.triggered,
          ruleEngine: pythonResult.engine,
        },
        createdAt: now,
      },
      result,
    );
  } catch {
    result.status = 'partial';
    result.limitations.push(
      'Database persistence is temporarily unavailable; this link check will not be saved for later lookup.',
    );
  }

  return { ok: true, result };
}

export async function analyzeScreenshotSubmission(params: {
  buffer: Buffer;
  mimeType: string;
  originalFilename: string;
  language: SupportedLanguage;
  storeMessageConsent?: boolean;
}): Promise<
  | { ok: true; result: AnalysisResult }
  | {
      ok: false;
      errorCode: 'invalid_image' | 'ocr_failed' | 'no_readable_text' | 'unsupported_language';
      error: string;
    }
> {
  const ocr = await extractTextFromScreenshot(
    params.buffer,
    params.mimeType,
    params.language,
  );
  if (!ocr.ok) {
    return {
      ok: false,
      errorCode: ocr.errorCode || 'ocr_failed',
      error: ocr.errorMessage || 'Screenshot OCR could not extract readable text.',
    };
  }

  const guard = sanitizeSensitiveCredentials(ocr.extractedText);
  const cleanText = guard.redactedText.trim();

  const urlSignals = await collectEmbeddedUrlSignals(cleanText);

  const allUrlFlags = urlSignals.flatMap((u) => u.flags);
  const pythonResult = await runPythonRulesEngine({
    text: cleanText,
    urlFlags: allUrlFlags,
    credentialKinds: guard.matchedKinds,
  });

  const aiResult = await runContextualAiAnalysis({
    sanitizedText: cleanText,
    language: params.language,
    deterministicFindings: pythonResult.tactics,
    highRiskRequests: pythonResult.highRiskRequests,
    suspiciousCombinations: pythonResult.suspiciousCombinations,
    urlSignals,
  });

  const mergedTactics = mergeTactics(pythonResult.tactics, aiResult.tactics);
  const riskSignalLevel = resolveFinalAssessmentLevel({
    deterministicLevel: pythonResult.assessmentLevel,
    lockMinimumLevel: pythonResult.lockMinimumLevel,
    aiLevel: aiResult.assessmentLevel,
    mergedTactics,
    urlSignals,
  });

  const limitations: string[] = [
    'Screenshot text extraction (OCR) can misread cropped, blurry, or stylized fonts—review the extracted text preview alongside the findings.',
    'Automated checks cannot verify sender identity, visual spoofing of bank logos, or whether an authority actually sent the screenshot.',
    ...ocr.notes,
  ];

  if (pythonResult.errorNote) {
    limitations.push(pythonResult.errorNote);
  }

  if (!aiResult.used) {
    limitations.push(
      `Contextual AI explanation was unavailable (${aiResult.errorReason || 'service not configured'}). Only deterministic rule checks ran on the extracted text.`,
    );
  }

  const now = new Date().toISOString();
  const submissionId = crypto.randomUUID();
  const analysisId = crypto.randomUUID();

  const result: AnalysisResult = {
    analysisId,
    submissionId,
    submissionType: 'screenshot',
    language: params.language,
    status: aiResult.used ? 'completed' : 'partial',
    riskSignalLevel,
    summary:
      aiResult.used && aiResult.summary
        ? aiResult.summary
        : buildHonestFallbackSummary(
            riskSignalLevel,
            mergedTactics.length,
            allUrlFlags.length,
            params.language,
          ),
    tactics: mergedTactics,
    highRiskRequests: pythonResult.highRiskRequests,
    suspiciousCombinations: pythonResult.suspiciousCombinations,
    promptInjectionDetected: pythonResult.promptInjectionDetected,
    urlSignals,
    submittedContent: cleanText,
    extractedOcrText: cleanText,
    ocrSource: ocr.ocrSource,
    credentialWarning: guard.warning,
    limitations,
    uncertaintyNote:
      aiResult.used && aiResult.uncertaintyNote
        ? aiResult.uncertaintyNote
        : 'RUKO provides an analytical second opinion on text extracted from your screenshot. It does not guarantee authenticity or safety.',
    aiStatus: aiResult.used ? 'used' : 'unavailable',
    ruleEngine: pythonResult.engine,
    createdAt: now,
  };

  try {
    saveSubmissionAndAnalysis(
      {
        submissionId,
        sessionId: analysisId,
        submissionType: 'screenshot',
        language: params.language,
        sanitizedContent: cleanText,
        extractedOcrText: cleanText,
        storeMessageConsent: Boolean(params.storeMessageConsent),
        metadata: {
          ocrSource: ocr.ocrSource,
          originalFilename: params.originalFilename,
          credentialGuardTriggered: guard.triggered,
          ruleEngine: pythonResult.engine,
        },
        createdAt: now,
      },
      result,
    );
  } catch {
    result.status = 'partial';
    result.limitations.push(
      'Database persistence is temporarily unavailable; this screenshot analysis will not be saved for later lookup.',
    );
  }

  return { ok: true, result };
}
