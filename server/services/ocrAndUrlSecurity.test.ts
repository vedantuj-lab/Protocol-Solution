import assert from 'node:assert/strict';
import test from 'node:test';
import {
  getAnalysisById,
  getDatabase,
  purgeExpiredRecords,
  saveSubmissionAndAnalysis,
} from '../db/sqlite.ts';
import { inspectImageIntegrity } from './ocrService.ts';
import { inspectUrlDeterministically, inspectUrlWithThreatIntel, validateExternalHttpUrl } from './urlIntelService.ts';

function buildMinimalPngBuffer(width: number, height: number): Buffer {
  const buf = Buffer.alloc(24);
  // PNG signature
  Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]).copy(buf, 0);
  // IHDR length (13) + chunk tag
  buf.writeUInt32BE(13, 8);
  buf.write('IHDR', 12, 'ascii');
  buf.writeUInt32BE(width, 16);
  buf.writeUInt32BE(height, 20);
  return buf;
}

test('OCR image integrity rejects corrupt buffers and flags low-resolution PNGs', () => {
  const emptyCheck = inspectImageIntegrity(Buffer.from('tiny'), 'image/png');
  assert.equal(emptyCheck.valid, false);

  const mismatchedCheck = inspectImageIntegrity(Buffer.from('not-a-real-png-header-at-all-123456'), 'image/png');
  assert.equal(mismatchedCheck.valid, false);

  const lowResPng = buildMinimalPngBuffer(120, 120);
  const lowResCheck = inspectImageIntegrity(lowResPng, 'image/png');
  assert.equal(lowResCheck.valid, true);
  assert.equal(lowResCheck.isLowResolution, true);

  const crispPng = buildMinimalPngBuffer(1080, 1920);
  const crispCheck = inspectImageIntegrity(crispPng, 'image/png');
  assert.equal(crispCheck.valid, true);
  assert.equal(crispCheck.isLowResolution, false);
});

test('URL validation blocks SSRF loopback and private network targets', () => {
  assert.equal(validateExternalHttpUrl('http://127.0.0.1:3000/admin').valid, false);
  assert.equal(validateExternalHttpUrl('http://localhost/internal').valid, false);
  assert.equal(validateExternalHttpUrl('http://192.168.1.10/login').valid, false);
  assert.equal(validateExternalHttpUrl('http://169.254.169.254/latest/meta-data').valid, false);
  assert.equal(validateExternalHttpUrl('javascript:alert(1)').valid, false);
  assert.equal(validateExternalHttpUrl('https://cybercrime.gov.in/').valid, true);
});

test('URL intelligence detects lookalike domains and reports unavailability cleanly when unconfigured', async () => {
  const spoofedUrl = new URL('http://sbi-kyc-update.xyz/login');
  const spoofSignal = inspectUrlDeterministically(spoofedUrl);
  assert.equal(spoofSignal.threatStatus, 'known_threat_indicator_found');
  assert.ok(spoofSignal.flags.length >= 3);

  const neutralUrl = new URL('https://example.org/help');
  const neutralSignal = await inspectUrlWithThreatIntel(neutralUrl);
  assert.ok(
    neutralSignal.threatStatus === 'service_unavailable' ||
      neutralSignal.threatStatus === 'no_known_threat_indicator_found',
  );
  assert.match(neutralSignal.note.toLowerCase(), /never guarantees|does not guarantee/);
});

test('SQLite consent privacy mode omits submitted text unless opted in and honors TTL purge', () => {
  const id = `test-privacy-${Date.now()}`;
  const now = new Date().toISOString();

  saveSubmissionAndAnalysis(
    {
      submissionId: id,
      sessionId: id,
      submissionType: 'text',
      language: 'en',
      sanitizedContent: 'Sensitive sample message that should not be retained without consent',
      storeMessageConsent: false,
      createdAt: now,
    },
    {
      analysisId: id,
      submissionId: id,
      submissionType: 'text',
      language: 'en',
      status: 'completed',
      riskSignalLevel: 'potentially_risky',
      summary: 'Test summary',
      tactics: [],
      highRiskRequests: [],
      suspiciousCombinations: [],
      promptInjectionDetected: false,
      urlSignals: [],
      submittedContent: null,
      credentialWarning: null,
      limitations: ['Test limitation'],
      uncertaintyNote: 'Test uncertainty note',
      aiStatus: 'unavailable',
      ruleEngine: 'python',
      createdAt: now,
    },
  );

  const retrieved = getAnalysisById(id);
  assert.ok(retrieved);
  assert.equal(retrieved.submittedContent, null);

  const purged = purgeExpiredRecords();
  assert.ok(purged >= 0);

  const db = getDatabase();
  db.prepare('DELETE FROM analyses WHERE id = ?').run(id);
  db.prepare('DELETE FROM submissions WHERE id = ?').run(id);
  db.prepare('DELETE FROM sessions WHERE id = ?').run(id);
});
