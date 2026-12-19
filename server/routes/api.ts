import crypto from 'node:crypto';
import express from 'express';
import multer from 'multer';
import { isGeminiConfigured, isUrlIntelConfigured } from '../config/env.ts';
import {
  checkDatabaseHealth,
  deleteAnalysisRecord,
  getAnalysisById,
  getAssessmentByAnalysisOrId,
  listRecentChecks,
  saveAssessmentAndGuidance,
} from '../db/sqlite.ts';
import { createRateLimiter } from '../middleware/security.ts';
import {
  analyzeScreenshotSubmission,
  analyzeTextSubmission,
  analyzeUrlSubmission,
} from '../services/analysisOrchestrator.ts';
import {
  getNextAdaptiveQuestion,
  getOfficialIndiaResources,
  STAGE_3_ASSESSMENT_BLUEPRINT,
} from '../services/assessmentService.ts';
import { buildSafetyGuidance } from '../services/guidanceService.ts';
import type {
  AssessmentAnswerRecord,
  AssessmentAnswerValue,
  HealthStatus,
  SupportedLanguage,
} from '../../src/shared/rukoTypes.ts';

const VALID_LANGUAGES = new Set<SupportedLanguage>(['en', 'hi', 'ta']);
const ALLOWED_IMAGE_MIMES = new Set(['image/png', 'image/jpeg', 'image/jpg', 'image/webp']);
const MAX_IMAGE_BYTES = 5 * 1024 * 1024;

const screenshotUpload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: MAX_IMAGE_BYTES,
    files: 1,
  },
  fileFilter: (_req, file, cb) => {
    if (!ALLOWED_IMAGE_MIMES.has(file.mimetype.toLowerCase())) {
      cb(new Error('UNSUPPORTED_IMAGE_FORMAT'));
      return;
    }
    cb(null, true);
  },
});

const apiRateLimiter = createRateLimiter({
  keyPrefix: 'api-general',
  windowMs: 60_000,
  maxRequests: 120,
});

const analyzeRateLimiter = createRateLimiter({
  keyPrefix: 'api-analyze',
  windowMs: 60_000,
  maxRequests: 40,
});

function normalizeLanguage(input: unknown): SupportedLanguage {
  if (typeof input === 'string' && VALID_LANGUAGES.has(input.trim().toLowerCase() as SupportedLanguage)) {
    return input.trim().toLowerCase() as SupportedLanguage;
  }
  return 'en';
}

function parseRequestedLanguage(
  input: unknown,
): { ok: true; language: SupportedLanguage } | { ok: false } {
  if (input === undefined || input === null || (typeof input === 'string' && input.trim() === '')) {
    return { ok: true, language: 'en' };
  }
  if (typeof input === 'string') {
    const code = input.trim().toLowerCase();
    if (VALID_LANGUAGES.has(code as SupportedLanguage)) {
      return { ok: true, language: code as SupportedLanguage };
    }
  }
  return { ok: false };
}

function parseConsentFlag(input: unknown): boolean {
  if (input === true || input === 'true' || input === '1' || input === 1) {
    return true;
  }
  return false;
}

export function buildHealthPayload(): HealthStatus {
  const dbOk = checkDatabaseHealth();
  return {
    status: 'ok',
    database: dbOk ? 'connected' : 'error',
    capabilities: {
      textAnalysis: true,
      deterministicRules: true,
      pythonRuleEngine: true,
      aiExplanationConfigured: isGeminiConfigured(),
      urlHeuristicChecks: true,
      urlThreatProviderConfigured: isUrlIntelConfigured(),
      screenshotOcrReady: true,
      situationAssessmentReady: true,
    },
  };
}

export function createApiRouter(): express.Router {
  const router = express.Router();

  router.use(apiRateLimiter);

  router.get('/health', (_req, res) => {
    res.json(buildHealthPayload());
  });

  router.get('/resources', (req, res) => {
    const language = normalizeLanguage(req.query.lang);
    res.json({
      officialReporting: getOfficialIndiaResources(language),
      assessmentPreview: STAGE_3_ASSESSMENT_BLUEPRINT,
    });
  });

  router.get('/recent-checks', (req, res) => {
    try {
      const limit = Number(req.query.limit) || 6;
      const items = listRecentChecks(limit);
      res.json({ items });
    } catch {
      res.status(500).json({ error: 'Unable to load recent checks from database.' });
    }
  });

  router.get('/analyses/:id', (req, res) => {
    const analysisId = req.params.id?.trim();
    if (!analysisId || analysisId.length > 100) {
      res.status(400).json({ error: 'Invalid analysis identifier.' });
      return;
    }

    try {
      const analysis = getAnalysisById(analysisId);
      if (!analysis) {
        res.status(404).json({ error: 'Analysis record not found or expired.' });
        return;
      }
      res.json(analysis);
    } catch {
      res.status(500).json({ error: 'Unable to retrieve analysis record.' });
    }
  });

  router.delete('/analyses/:id', (req, res) => {
    const analysisId = req.params.id?.trim();
    if (!analysisId || analysisId.length > 100) {
      res.status(400).json({ error: 'Invalid analysis identifier.' });
      return;
    }

    try {
      const deleted = deleteAnalysisRecord(analysisId);
      if (!deleted) {
        res.status(404).json({ error: 'Analysis record not found or already deleted.' });
        return;
      }
      res.json({ deleted: true, analysisId });
    } catch {
      res.status(500).json({ error: 'Unable to delete analysis record.' });
    }
  });

  router.post('/analyze/text', analyzeRateLimiter, async (req, res) => {
    const rawText = typeof req.body?.text === 'string' ? req.body.text : '';
    const trimmed = rawText.trim();

    if (trimmed.length < 6) {
      res.status(400).json({
        errorCode: 'empty_message',
        error: 'Please paste at least a short message or phrase (6+ characters) to analyze.',
      });
      return;
    }

    if (trimmed.length > 8000) {
      res.status(400).json({
        errorCode: 'message_too_long',
        error: 'Submitted text exceeds the 8,000-character limit. Please trim extra thread history.',
      });
      return;
    }

    const langResult = parseRequestedLanguage(req.body?.language);
    if (!langResult.ok) {
      res.status(400).json({
        errorCode: 'unsupported_language',
        error: 'Unsupported language code. Supported languages are English (en), Hindi (hi), and Tamil (ta).',
      });
      return;
    }

    const storeMessageConsent = parseConsentFlag(req.body?.storeMessageConsent);

    try {
      const result = await analyzeTextSubmission({
        rawText: trimmed,
        language: langResult.language,
        storeMessageConsent,
      });
      res.json(result);
    } catch {
      res.status(500).json({
        errorCode: 'server_error',
        error: 'Analysis could not be completed due to a server processing error.',
      });
    }
  });

  router.post('/analyze/url', analyzeRateLimiter, async (req, res) => {
    const rawUrl = typeof req.body?.url === 'string' ? req.body.url : '';
    const contextNote =
      typeof req.body?.contextNote === 'string' ? req.body.contextNote.slice(0, 1500) : '';

    const langResult = parseRequestedLanguage(req.body?.language);
    if (!langResult.ok) {
      res.status(400).json({
        errorCode: 'unsupported_language',
        error: 'Unsupported language code. Supported languages are English (en), Hindi (hi), and Tamil (ta).',
      });
      return;
    }

    const storeMessageConsent = parseConsentFlag(req.body?.storeMessageConsent);

    try {
      const outcome = await analyzeUrlSubmission({
        rawUrl,
        contextNote,
        language: langResult.language,
        storeMessageConsent,
      });

      if (!outcome.ok) {
        res.status(400).json({ errorCode: 'invalid_url', error: outcome.error });
        return;
      }

      res.json(outcome.result);
    } catch {
      res.status(500).json({
        errorCode: 'url_service_unavailable',
        error: 'Link inspection could not be completed right now.',
      });
    }
  });

  const handleImageAnalysis = (req: express.Request, res: express.Response, includeAliasFields: boolean) => {
    const uploadFields = screenshotUpload.fields([
      { name: 'screenshot', maxCount: 1 },
      { name: 'image', maxCount: 1 },
    ]);

    uploadFields(req, res, async (uploadErr) => {
      if (uploadErr) {
        if (uploadErr instanceof multer.MulterError && uploadErr.code === 'LIMIT_FILE_SIZE') {
          res.status(400).json({
            errorCode: 'file_too_large',
            error: 'Screenshot must be 5 MB or smaller.',
          });
          return;
        }
        if (uploadErr instanceof Error && uploadErr.message === 'UNSUPPORTED_IMAGE_FORMAT') {
          res.status(400).json({
            errorCode: 'unsupported_file',
            error: 'Unsupported file format. Upload a PNG, JPG, JPEG, or WebP screenshot.',
          });
          return;
        }
        res.status(400).json({
          errorCode: 'invalid_image',
          error: 'Could not read the uploaded screenshot.',
        });
        return;
      }

      const filesMap = req.files as Record<string, Express.Multer.File[]> | undefined;
      const uploadedFile = filesMap?.screenshot?.[0] || filesMap?.image?.[0];

      if (!uploadedFile || !uploadedFile.buffer || uploadedFile.buffer.length === 0) {
        res.status(400).json({
          errorCode: 'empty_image',
          error: 'Please choose a screenshot file before clicking Analyse.',
        });
        return;
      }

      const langResult = parseRequestedLanguage(req.body?.language);
      if (!langResult.ok) {
        res.status(400).json({
          errorCode: 'unsupported_language',
          error: 'Unsupported language code. Supported languages are English (en), Hindi (hi), and Tamil (ta).',
        });
        return;
      }

      const storeMessageConsent = parseConsentFlag(req.body?.storeMessageConsent);

      try {
        const outcome = await analyzeScreenshotSubmission({
          buffer: uploadedFile.buffer,
          mimeType: uploadedFile.mimetype.toLowerCase(),
          originalFilename: uploadedFile.originalname || 'screenshot',
          language: langResult.language,
          storeMessageConsent,
        });

        if (!outcome.ok) {
          const status =
            outcome.errorCode === 'ocr_failed'
              ? 503
              : outcome.errorCode === 'unsupported_language'
                ? 400
                : 422;
          res.status(status).json({
            errorCode: outcome.errorCode,
            error: outcome.error,
          });
          return;
        }

        if (includeAliasFields) {
          res.json({
            ...outcome.result,
            ocrStatus: 'completed',
            extractedText: outcome.result.extractedOcrText ?? '',
            analysis: outcome.result,
          });
        } else {
          res.json(outcome.result);
        }
      } catch {
        res.status(500).json({
          errorCode: 'ocr_failed',
          error: 'Screenshot analysis encountered a server error.',
        });
      }
    });
  };

  router.post('/analyze/screenshot', analyzeRateLimiter, (req, res) => {
    handleImageAnalysis(req, res, false);
  });

  router.post('/analyze/image', analyzeRateLimiter, (req, res) => {
    handleImageAnalysis(req, res, true);
  });

  const handleNextQuestion = (req: express.Request, res: express.Response) => {
    const rawId =
      typeof req.body?.analysisId === 'string'
        ? req.body.analysisId
        : typeof req.body?.sessionId === 'string'
          ? req.body.sessionId
          : '';
    const analysisId = rawId.trim();

    if (!analysisId || analysisId.length > 100) {
      res.status(400).json({ error: 'Valid analysisId or sessionId is required.' });
      return;
    }

    const analysis = getAnalysisById(analysisId);
    if (!analysis) {
      res.status(404).json({ error: 'Analysis record not found or expired.' });
      return;
    }

    const language = normalizeLanguage(req.body?.language);
    const priorAnswers = sanitizeAnswerRecords(req.body?.answers);
    const plan = getNextAdaptiveQuestion({
      analysis,
      language,
      priorAnswers,
    });

    res.json(plan);
  };

  router.post('/assessments/next-question', handleNextQuestion);
  router.post('/assessment/questions', handleNextQuestion);

  const handleSubmitAnswers = (req: express.Request, res: express.Response) => {
    const rawId =
      typeof req.body?.analysisId === 'string'
        ? req.body.analysisId
        : typeof req.body?.sessionId === 'string'
          ? req.body.sessionId
          : '';
    const analysisId = rawId.trim();

    if (!analysisId || analysisId.length > 100) {
      res.status(400).json({ error: 'Valid analysisId or sessionId is required.' });
      return;
    }

    const analysis = getAnalysisById(analysisId);
    if (!analysis) {
      res.status(404).json({ error: 'Analysis record not found or expired.' });
      return;
    }

    const language = normalizeLanguage(req.body?.language);
    const answers = sanitizeAnswerRecords(req.body?.answers);
    if (answers.length === 0) {
      res.status(400).json({ error: 'At least one situation answer is required.' });
      return;
    }

    const assessmentId = crypto.randomUUID();
    const guidanceRecordId = crypto.randomUUID();
    const guidance = buildSafetyGuidance({
      assessmentId,
      analysis,
      answers,
      language,
    });

    try {
      saveAssessmentAndGuidance({
        assessmentId,
        analysisId,
        answers,
        inferredStage: guidance.classification.stage,
        guidance,
        guidanceRecordId,
      });
      res.json(guidance);
    } catch {
      res.status(500).json({ error: 'Unable to save situation assessment.' });
    }
  };

  router.post('/assessments/submit', handleSubmitAnswers);
  router.post('/assessment/answers', handleSubmitAnswers);

  const handleGetGuidance = (req: express.Request, res: express.Response) => {
    const rawParam = (req.params.id || req.params.session_id || '').trim();
    if (!rawParam || rawParam.length > 100) {
      res.status(400).json({ error: 'Invalid assessment or session identifier.' });
      return;
    }

    const record = getAssessmentByAnalysisOrId(rawParam);
    if (!record) {
      res.status(404).json({ error: 'Assessment record not found or expired.' });
      return;
    }

    const analysis = getAnalysisById(record.analysisId);
    if (!analysis) {
      res.status(404).json({ error: 'Associated analysis record not found or expired.' });
      return;
    }

    const language = normalizeLanguage(req.query.lang || analysis.language);
    const guidance = buildSafetyGuidance({
      assessmentId: record.assessmentId,
      analysis,
      answers: record.answers,
      language,
      createdAt: record.createdAt,
    });
    res.json(guidance);
  };

  router.get('/assessments/:id/guidance', handleGetGuidance);
  router.get('/assessment/:session_id/guidance', handleGetGuidance);

  return router;
}

const VALID_ANSWER_VALUES = new Set<AssessmentAnswerValue>(['yes', 'no', 'not_sure']);
const VALID_SIGNAL_ROLES = new Set<AssessmentAnswerRecord['signalRole']>([
  'money_transferred',
  'credentials_shared',
  'link_clicked',
  'active_pressure',
  'channel_or_threat',
]);

function sanitizeAnswerRecords(input: unknown): AssessmentAnswerRecord[] {
  if (!Array.isArray(input)) return [];
  const clean: AssessmentAnswerRecord[] = [];
  for (const item of input.slice(0, 3)) {
    if (!item || typeof item !== 'object') continue;
    const raw = item as Record<string, unknown>;
    const questionId = typeof raw.questionId === 'string' ? raw.questionId.slice(0, 60) : '';
    const questionPrompt =
      typeof raw.questionPrompt === 'string' ? raw.questionPrompt.slice(0, 300) : '';
    const signalRole =
      typeof raw.signalRole === 'string' &&
      VALID_SIGNAL_ROLES.has(raw.signalRole as AssessmentAnswerRecord['signalRole'])
        ? (raw.signalRole as AssessmentAnswerRecord['signalRole'])
        : null;
    const answer =
      typeof raw.answer === 'string' && VALID_ANSWER_VALUES.has(raw.answer as AssessmentAnswerValue)
        ? (raw.answer as AssessmentAnswerValue)
        : null;
    if (questionId && signalRole && answer) {
      clean.push({ questionId, questionPrompt, signalRole, answer });
    }
  }
  return clean;
}
