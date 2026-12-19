import fs from 'node:fs';
import path from 'node:path';
import { DatabaseSync } from 'node:sqlite';
import { serverConfig } from '../config/env.ts';
import type {
  AnalysisResult,
  AssessmentAnswerRecord,
  RecentCheckSummary,
  RiskSignalLevel,
  SafetyGuidanceResult,
  SituationStage,
  SubmissionType,
  SupportedLanguage,
  TacticFinding,
  UrlInspectionSignal,
} from '../../src/shared/rukoTypes.ts';

let dbInstance: DatabaseSync | null = null;
let cleanupTimerStarted = false;

export function getExpiryIso(hours = serverConfig.sessionTtlHours): string {
  return new Date(Date.now() + hours * 3600 * 1000).toISOString();
}

export function getDatabase(): DatabaseSync {
  if (dbInstance) {
    return dbInstance;
  }

  const dbDir = path.dirname(serverConfig.dbPath);
  fs.mkdirSync(dbDir, { recursive: true });

  const db = new DatabaseSync(serverConfig.dbPath);
  db.exec('PRAGMA journal_mode = WAL;');
  db.exec('PRAGMA foreign_keys = ON;');

  initializeSchema(db);
  purgeExpiredRecordsInternal(db);

  if (!cleanupTimerStarted) {
    cleanupTimerStarted = true;
    setInterval(() => {
      try {
        if (dbInstance) purgeExpiredRecordsInternal(dbInstance);
      } catch {
        // Non-fatal periodic cleanup
      }
    }, 15 * 60 * 1000).unref();
  }

  dbInstance = db;
  return db;
}

function ensureColumnExists(db: DatabaseSync, table: string, column: string, definition: string): void {
  const cols = db.prepare(`PRAGMA table_info(${table})`).all() as Array<{ name: string }>;
  if (!cols.some((c) => c.name === column)) {
    db.exec(`ALTER TABLE ${table} ADD COLUMN ${column} ${definition};`);
  }
}

function initializeSchema(db: DatabaseSync): void {
  db.exec(`
    CREATE TABLE IF NOT EXISTS sessions (
      id TEXT PRIMARY KEY,
      preferred_language TEXT NOT NULL CHECK (preferred_language IN ('en', 'hi', 'ta')),
      store_message_consent INTEGER NOT NULL DEFAULT 0,
      created_at TEXT NOT NULL,
      expires_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS submissions (
      id TEXT PRIMARY KEY,
      session_id TEXT,
      submission_type TEXT NOT NULL CHECK (submission_type IN ('text', 'screenshot', 'url')),
      preferred_language TEXT NOT NULL CHECK (preferred_language IN ('en', 'hi', 'ta')),
      sanitized_content TEXT NOT NULL,
      extracted_ocr_text TEXT,
      metadata_json TEXT NOT NULL DEFAULT '{}',
      created_at TEXT NOT NULL,
      expires_at TEXT
    );

    CREATE TABLE IF NOT EXISTS analyses (
      id TEXT PRIMARY KEY,
      submission_id TEXT NOT NULL,
      status TEXT NOT NULL CHECK (status IN ('completed', 'partial')),
      risk_signal_level TEXT NOT NULL CHECK (
        risk_signal_level IN (
          'suspicious_indicators_detected',
          'potentially_risky',
          'no_strong_indicators_detected',
          'unable_to_assess_reliably'
        )
      ),
      summary TEXT NOT NULL,
      tactics_json TEXT NOT NULL,
      url_signals_json TEXT NOT NULL,
      assessment_details_json TEXT NOT NULL DEFAULT '{}',
      limitations_json TEXT NOT NULL,
      uncertainty_note TEXT NOT NULL,
      ai_status TEXT NOT NULL CHECK (ai_status IN ('used', 'unavailable')),
      created_at TEXT NOT NULL,
      expires_at TEXT,
      FOREIGN KEY (submission_id) REFERENCES submissions(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS assessments (
      id TEXT PRIMARY KEY,
      analysis_id TEXT NOT NULL,
      answers_json TEXT NOT NULL,
      inferred_stage TEXT NOT NULL,
      created_at TEXT NOT NULL,
      expires_at TEXT,
      FOREIGN KEY (analysis_id) REFERENCES analyses(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS guidance_records (
      id TEXT PRIMARY KEY,
      assessment_id TEXT NOT NULL,
      language TEXT NOT NULL CHECK (language IN ('en', 'hi', 'ta')),
      guidance_json TEXT NOT NULL,
      created_at TEXT NOT NULL,
      expires_at TEXT,
      FOREIGN KEY (assessment_id) REFERENCES assessments(id) ON DELETE CASCADE
    );

    CREATE INDEX IF NOT EXISTS idx_submissions_created_at ON submissions(created_at DESC);
    CREATE INDEX IF NOT EXISTS idx_analyses_submission_id ON analyses(submission_id);
    CREATE INDEX IF NOT EXISTS idx_sessions_expires_at ON sessions(expires_at);
  `);

  migrateAnalysesIfNeeded(db);
  ensureColumnExists(db, 'submissions', 'session_id', 'TEXT');
  ensureColumnExists(db, 'submissions', 'expires_at', 'TEXT');
  ensureColumnExists(db, 'analyses', 'expires_at', 'TEXT');
  ensureColumnExists(db, 'assessments', 'expires_at', 'TEXT');
  ensureColumnExists(db, 'guidance_records', 'expires_at', 'TEXT');
}

function purgeExpiredRecordsInternal(db: DatabaseSync): number {
  const nowIso = new Date().toISOString();
  const delGuidance = db
    .prepare('DELETE FROM guidance_records WHERE expires_at IS NOT NULL AND expires_at <= ?')
    .run(nowIso);
  const delAssessments = db
    .prepare('DELETE FROM assessments WHERE expires_at IS NOT NULL AND expires_at <= ?')
    .run(nowIso);
  const delAnalyses = db
    .prepare('DELETE FROM analyses WHERE expires_at IS NOT NULL AND expires_at <= ?')
    .run(nowIso);
  const delSubmissions = db
    .prepare('DELETE FROM submissions WHERE expires_at IS NOT NULL AND expires_at <= ?')
    .run(nowIso);
  const delSessions = db
    .prepare('DELETE FROM sessions WHERE expires_at <= ?')
    .run(nowIso);

  return (
    Number(delGuidance.changes) +
    Number(delAssessments.changes) +
    Number(delAnalyses.changes) +
    Number(delSubmissions.changes) +
    Number(delSessions.changes)
  );
}

export function purgeExpiredRecords(): number {
  return purgeExpiredRecordsInternal(getDatabase());
}

function migrateAnalysesIfNeeded(db: DatabaseSync): void {
  const tableRow = db
    .prepare("SELECT sql FROM sqlite_master WHERE type = 'table' AND name = 'analyses'")
    .get() as { sql?: string } | undefined;

  const sql = tableRow?.sql || '';
  if (!sql || (sql.includes('suspicious_indicators_detected') && sql.includes('assessment_details_json'))) {
    return;
  }

  db.exec('PRAGMA foreign_keys = OFF;');
  db.exec('BEGIN');
  try {
    db.exec(`
      CREATE TABLE analyses_v2 (
        id TEXT PRIMARY KEY,
        submission_id TEXT NOT NULL,
        status TEXT NOT NULL CHECK (status IN ('completed', 'partial')),
        risk_signal_level TEXT NOT NULL CHECK (
          risk_signal_level IN (
            'suspicious_indicators_detected',
            'potentially_risky',
            'no_strong_indicators_detected',
            'unable_to_assess_reliably'
          )
        ),
        summary TEXT NOT NULL,
        tactics_json TEXT NOT NULL,
        url_signals_json TEXT NOT NULL,
        assessment_details_json TEXT NOT NULL DEFAULT '{}',
        limitations_json TEXT NOT NULL,
        uncertainty_note TEXT NOT NULL,
        ai_status TEXT NOT NULL CHECK (ai_status IN ('used', 'unavailable')),
        created_at TEXT NOT NULL,
        expires_at TEXT,
        FOREIGN KEY (submission_id) REFERENCES submissions(id) ON DELETE CASCADE
      );

      INSERT INTO analyses_v2 (
        id, submission_id, status, risk_signal_level, summary, tactics_json,
        url_signals_json, assessment_details_json, limitations_json, uncertainty_note,
        ai_status, created_at, expires_at
      )
      SELECT
        id,
        submission_id,
        status,
        CASE risk_signal_level
          WHEN 'elevated_caution' THEN 'suspicious_indicators_detected'
          WHEN 'moderate_caution' THEN 'potentially_risky'
          WHEN 'no_indicators_detected' THEN 'no_strong_indicators_detected'
          ELSE 'unable_to_assess_reliably'
        END,
        summary,
        tactics_json,
        url_signals_json,
        '{}',
        limitations_json,
        uncertainty_note,
        ai_status,
        created_at,
        NULL
      FROM analyses;

      DROP TABLE analyses;
      ALTER TABLE analyses_v2 RENAME TO analyses;
      CREATE INDEX IF NOT EXISTS idx_analyses_submission_id ON analyses(submission_id);
    `);
    db.exec('COMMIT');
  } catch (err) {
    db.exec('ROLLBACK');
    throw err;
  } finally {
    db.exec('PRAGMA foreign_keys = ON;');
  }
}

export function checkDatabaseHealth(): boolean {
  try {
    const db = getDatabase();
    const row = db.prepare('SELECT 1 AS ok').get() as { ok: number } | undefined;
    return row?.ok === 1;
  } catch {
    return false;
  }
}

export interface PersistSubmissionInput {
  submissionId: string;
  sessionId: string;
  submissionType: SubmissionType;
  language: SupportedLanguage;
  sanitizedContent: string;
  extractedOcrText?: string | null;
  storeMessageConsent: boolean;
  metadata?: Record<string, unknown>;
  createdAt: string;
}

export function saveSubmissionAndAnalysis(
  submission: PersistSubmissionInput,
  analysis: AnalysisResult,
): void {
  const db = getDatabase();
  const expiresAt = getExpiryIso();

  // Privacy-by-default: do not permanently store complete submitted messages unless user explicitly opted in
  const persistedContent = submission.storeMessageConsent
    ? submission.sanitizedContent
    : `[Session privacy mode: full content not retained · ${submission.sanitizedContent.length} chars]`;

  const persistedOcrText = submission.storeMessageConsent
    ? (submission.extractedOcrText ?? null)
    : null;

  const insertSession = db.prepare(`
    INSERT OR IGNORE INTO sessions (id, preferred_language, store_message_consent, created_at, expires_at)
    VALUES (?, ?, ?, ?, ?)
  `);

  const insertSubmission = db.prepare(`
    INSERT INTO submissions (
      id, session_id, submission_type, preferred_language, sanitized_content,
      extracted_ocr_text, metadata_json, created_at, expires_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);

  const insertAnalysis = db.prepare(`
    INSERT INTO analyses (
      id, submission_id, status, risk_signal_level, summary,
      tactics_json, url_signals_json, assessment_details_json, limitations_json,
      uncertainty_note, ai_status, created_at, expires_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);

  const assessmentDetails = JSON.stringify({
    highRiskRequests: analysis.highRiskRequests,
    suspiciousCombinations: analysis.suspiciousCombinations,
    promptInjectionDetected: analysis.promptInjectionDetected,
    ruleEngine: analysis.ruleEngine,
    storeMessageConsent: submission.storeMessageConsent,
  });

  db.exec('BEGIN');
  try {
    insertSession.run(
      submission.sessionId,
      submission.language,
      submission.storeMessageConsent ? 1 : 0,
      submission.createdAt,
      expiresAt,
    );

    insertSubmission.run(
      submission.submissionId,
      submission.sessionId,
      submission.submissionType,
      submission.language,
      persistedContent,
      persistedOcrText,
      JSON.stringify(submission.metadata ?? {}),
      submission.createdAt,
      expiresAt,
    );

    insertAnalysis.run(
      analysis.analysisId,
      analysis.submissionId,
      analysis.status,
      analysis.riskSignalLevel,
      analysis.summary,
      JSON.stringify(analysis.tactics),
      JSON.stringify(analysis.urlSignals),
      assessmentDetails,
      JSON.stringify(analysis.limitations),
      analysis.uncertaintyNote,
      analysis.aiStatus,
      analysis.createdAt,
      expiresAt,
    );
    db.exec('COMMIT');
  } catch (err) {
    db.exec('ROLLBACK');
    throw err;
  }
}

export function listRecentChecks(limit = 8): RecentCheckSummary[] {
  const safeLimit = Math.max(1, Math.min(20, Math.floor(limit)));
  const db = getDatabase();
  const nowIso = new Date().toISOString();
  const rows = db
    .prepare(
      `
      SELECT
        a.id AS analysis_id,
        a.submission_id AS submission_id,
        s.submission_type AS submission_type,
        s.preferred_language AS language,
        a.risk_signal_level AS risk_signal_level,
        a.tactics_json AS tactics_json,
        s.sanitized_content AS sanitized_content,
        a.created_at AS created_at
      FROM analyses a
      INNER JOIN submissions s ON s.id = a.submission_id
      WHERE a.expires_at IS NULL OR a.expires_at > ?
      ORDER BY a.created_at DESC
      LIMIT ?
    `,
    )
    .all(nowIso, safeLimit) as Array<{
    analysis_id: string;
    submission_id: string;
    submission_type: SubmissionType;
    language: SupportedLanguage;
    risk_signal_level: RiskSignalLevel;
    tactics_json: string;
    sanitized_content: string;
    created_at: string;
  }>;

  return rows.map((row) => {
    let tacticCount = 0;
    try {
      const parsed = JSON.parse(row.tactics_json) as TacticFinding[];
      tacticCount = Array.isArray(parsed) ? parsed.length : 0;
    } catch {
      tacticCount = 0;
    }

    const compactText = row.sanitized_content.replace(/\s+/g, ' ').trim();
    const previewText =
      compactText.length > 92 ? `${compactText.slice(0, 89)}...` : compactText;

    return {
      analysisId: row.analysis_id,
      submissionId: row.submission_id,
      submissionType: row.submission_type,
      language: row.language,
      riskSignalLevel: row.risk_signal_level,
      tacticCount,
      previewText,
      createdAt: row.created_at,
    };
  });
}

export function getAnalysisById(analysisId: string): AnalysisResult | null {
  const db = getDatabase();
  const nowIso = new Date().toISOString();
  const row = db
    .prepare(
      `
      SELECT
        a.id AS analysis_id,
        a.submission_id AS submission_id,
        s.submission_type AS submission_type,
        s.preferred_language AS language,
        s.sanitized_content AS sanitized_content,
        s.extracted_ocr_text AS extracted_ocr_text,
        s.metadata_json AS metadata_json,
        a.status AS status,
        a.risk_signal_level AS risk_signal_level,
        a.summary AS summary,
        a.tactics_json AS tactics_json,
        a.url_signals_json AS url_signals_json,
        a.assessment_details_json AS assessment_details_json,
        a.limitations_json AS limitations_json,
        a.uncertainty_note AS uncertainty_note,
        a.ai_status AS ai_status,
        a.created_at AS created_at
      FROM analyses a
      INNER JOIN submissions s ON s.id = a.submission_id
      WHERE a.id = ? AND (a.expires_at IS NULL OR a.expires_at > ?)
      LIMIT 1
    `,
    )
    .get(analysisId, nowIso) as
    | {
        analysis_id: string;
        submission_id: string;
        submission_type: SubmissionType;
        language: SupportedLanguage;
        sanitized_content: string;
        extracted_ocr_text: string | null;
        metadata_json: string;
        status: 'completed' | 'partial';
        risk_signal_level: RiskSignalLevel;
        summary: string;
        tactics_json: string;
        url_signals_json: string;
        assessment_details_json: string;
        limitations_json: string;
        uncertainty_note: string;
        ai_status: 'used' | 'unavailable';
        created_at: string;
      }
    | undefined;

  if (!row) {
    return null;
  }

  let ocrSource: AnalysisResult['ocrSource'] = null;
  try {
    const meta = JSON.parse(row.metadata_json) as { ocrSource?: AnalysisResult['ocrSource'] };
    ocrSource = meta.ocrSource ?? null;
  } catch {
    ocrSource = null;
  }

  let details: {
    highRiskRequests?: string[];
    suspiciousCombinations?: string[];
    promptInjectionDetected?: boolean;
    ruleEngine?: 'python' | 'typescript_fallback';
    storeMessageConsent?: boolean;
  } = {};
  try {
    details = JSON.parse(row.assessment_details_json || '{}');
  } catch {
    details = {};
  }

  const rawSignals = JSON.parse(row.url_signals_json) as Array<
    Partial<UrlInspectionSignal> & { url: string; normalizedHost: string; scheme: string; flags: string[] }
  >;
  const normalizedSignals: UrlInspectionSignal[] = rawSignals.map((sig) => ({
    url: sig.url,
    normalizedHost: sig.normalizedHost,
    scheme: sig.scheme,
    flags: Array.isArray(sig.flags) ? sig.flags : [],
    providerStatus: sig.providerStatus || 'heuristic_only',
    threatStatus:
      sig.threatStatus ||
      (sig.flags?.length > 0
        ? 'known_threat_indicator_found'
        : sig.providerStatus === 'provider_configured'
          ? 'no_known_threat_indicator_found'
          : 'service_unavailable'),
    note: sig.note || '',
  }));

  return {
    analysisId: row.analysis_id,
    submissionId: row.submission_id,
    submissionType: row.submission_type,
    language: row.language,
    status: row.status,
    riskSignalLevel: row.risk_signal_level,
    summary: row.summary,
    tactics: JSON.parse(row.tactics_json) as TacticFinding[],
    highRiskRequests: details.highRiskRequests ?? [],
    suspiciousCombinations: details.suspiciousCombinations ?? [],
    promptInjectionDetected: Boolean(details.promptInjectionDetected),
    urlSignals: normalizedSignals,
    submittedContent: details.storeMessageConsent ? row.sanitized_content : null,
    extractedOcrText: row.extracted_ocr_text,
    ocrSource,
    credentialWarning: null,
    limitations: JSON.parse(row.limitations_json) as string[],
    uncertaintyNote: row.uncertainty_note,
    aiStatus: row.ai_status,
    ruleEngine: details.ruleEngine || 'python',
    createdAt: row.created_at,
  };
}

export function saveAssessmentAndGuidance(params: {
  assessmentId: string;
  analysisId: string;
  answers: AssessmentAnswerRecord[];
  inferredStage: SituationStage;
  guidance: SafetyGuidanceResult;
  guidanceRecordId: string;
}): void {
  const db = getDatabase();
  const expiresAt = getExpiryIso();
  const insertAssessment = db.prepare(`
    INSERT INTO assessments (id, analysis_id, answers_json, inferred_stage, created_at, expires_at)
    VALUES (?, ?, ?, ?, ?, ?)
  `);
  const insertGuidance = db.prepare(`
    INSERT INTO guidance_records (id, assessment_id, language, guidance_json, created_at, expires_at)
    VALUES (?, ?, ?, ?, ?, ?)
  `);

  db.exec('BEGIN');
  try {
    insertAssessment.run(
      params.assessmentId,
      params.analysisId,
      JSON.stringify(params.answers),
      params.inferredStage,
      params.guidance.createdAt,
      expiresAt,
    );
    insertGuidance.run(
      params.guidanceRecordId,
      params.assessmentId,
      params.guidance.language,
      JSON.stringify(params.guidance),
      params.guidance.createdAt,
      expiresAt,
    );
    db.exec('COMMIT');
  } catch (err) {
    db.exec('ROLLBACK');
    throw err;
  }
}

export function getAssessmentById(assessmentId: string): {
  assessmentId: string;
  analysisId: string;
  answers: AssessmentAnswerRecord[];
  inferredStage: SituationStage;
  createdAt: string;
} | null {
  const db = getDatabase();
  const nowIso = new Date().toISOString();
  const row = db
    .prepare(
      `
      SELECT id, analysis_id, answers_json, inferred_stage, created_at
      FROM assessments
      WHERE id = ? AND (expires_at IS NULL OR expires_at > ?)
      LIMIT 1
    `,
    )
    .get(assessmentId, nowIso) as
    | {
        id: string;
        analysis_id: string;
        answers_json: string;
        inferred_stage: SituationStage;
        created_at: string;
      }
    | undefined;

  if (!row) return null;
  let answers: AssessmentAnswerRecord[] = [];
  try {
    answers = JSON.parse(row.answers_json) as AssessmentAnswerRecord[];
  } catch {
    answers = [];
  }
  return {
    assessmentId: row.id,
    analysisId: row.analysis_id,
    answers,
    inferredStage: row.inferred_stage,
    createdAt: row.created_at,
  };
}

export function getAssessmentByAnalysisOrId(idOrSessionId: string): {
  assessmentId: string;
  analysisId: string;
  answers: AssessmentAnswerRecord[];
  inferredStage: SituationStage;
  createdAt: string;
} | null {
  const direct = getAssessmentById(idOrSessionId);
  if (direct) return direct;

  const db = getDatabase();
  const nowIso = new Date().toISOString();
  const row = db
    .prepare(
      `
      SELECT id, analysis_id, answers_json, inferred_stage, created_at
      FROM assessments
      WHERE analysis_id = ? AND (expires_at IS NULL OR expires_at > ?)
      ORDER BY created_at DESC
      LIMIT 1
    `,
    )
    .get(idOrSessionId, nowIso) as
    | {
        id: string;
        analysis_id: string;
        answers_json: string;
        inferred_stage: SituationStage;
        created_at: string;
      }
    | undefined;

  if (!row) return null;
  let answers: AssessmentAnswerRecord[] = [];
  try {
    answers = JSON.parse(row.answers_json) as AssessmentAnswerRecord[];
  } catch {
    answers = [];
  }
  return {
    assessmentId: row.id,
    analysisId: row.analysis_id,
    answers,
    inferredStage: row.inferred_stage,
    createdAt: row.created_at,
  };
}

export function deleteAnalysisRecord(analysisId: string): boolean {
  const db = getDatabase();
  const row = db
    .prepare('SELECT submission_id FROM analyses WHERE id = ? LIMIT 1')
    .get(analysisId) as { submission_id?: string } | undefined;

  if (!row) {
    return false;
  }

  db.exec('BEGIN');
  try {
    db.prepare(
      'DELETE FROM guidance_records WHERE assessment_id IN (SELECT id FROM assessments WHERE analysis_id = ?)',
    ).run(analysisId);
    db.prepare('DELETE FROM assessments WHERE analysis_id = ?').run(analysisId);
    db.prepare('DELETE FROM analyses WHERE id = ?').run(analysisId);
    if (row.submission_id) {
      db.prepare('DELETE FROM submissions WHERE id = ?').run(row.submission_id);
    }
    db.prepare('DELETE FROM sessions WHERE id = ?').run(analysisId);
    db.exec('COMMIT');
    return true;
  } catch (err) {
    db.exec('ROLLBACK');
    throw err;
  }
}


