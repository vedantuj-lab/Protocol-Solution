import assert from 'node:assert/strict';
import test from 'node:test';
import { filterVerifiedQuotes } from './aiAnalysis.ts';
import { resolveFinalAssessmentLevel } from './analysisOrchestrator.ts';
import { sanitizeSensitiveCredentials } from './credentialGuard.ts';
import { runPythonRulesEngine } from './pythonRulesBridge.ts';

test('credentialGuard preserves OTP/PIN labels while masking numeric secrets', () => {
  const result = sanitizeSensitiveCredentials(
    'Please share your OTP 482910 and UPI PIN: 9912 immediately to avoid block.',
  );
  assert.equal(result.triggered, true);
  assert.match(result.redactedText, /OTP \[REDACTED-CODE\]/);
  assert.match(result.redactedText, /UPI PIN: \[REDACTED-CODE\]/);
  assert.doesNotMatch(result.redactedText, /482910|9912/);
});

test('filterVerifiedQuotes drops fabricated AI quotes not present in submitted text', () => {
  const source = 'Dear customer, update your KYC within 2 hours or your account will be blocked.';
  const verified = filterVerifiedQuotes(
    [
      'account will be blocked',
      'We are from CBI headquarters and will arrest you now',
      'update your KYC within 2 hours',
    ],
    source,
  );
  assert.deepEqual(verified, ['account will be blocked', 'update your KYC within 2 hours']);
});

test('resolveFinalAssessmentLevel blocks AI downgrade below deterministic lockMinimumLevel', () => {
  const locked = resolveFinalAssessmentLevel({
    deterministicLevel: 'suspicious_indicators_detected',
    lockMinimumLevel: 'suspicious_indicators_detected',
    aiLevel: 'no_strong_indicators_detected',
    mergedTactics: [],
    urlSignals: [],
  });
  assert.equal(locked, 'suspicious_indicators_detected');

  const promptInjectedAttempt = resolveFinalAssessmentLevel({
    deterministicLevel: 'suspicious_indicators_detected',
    lockMinimumLevel: 'suspicious_indicators_detected',
    aiLevel: 'unable_to_assess_reliably',
    mergedTactics: [],
    urlSignals: [],
  });
  assert.equal(promptInjectedAttempt, 'suspicious_indicators_detected');
});

test('Python bridge detects digital arrest scam with combination rules and exact evidence', async () => {
  const output = await runPythonRulesEngine({
    text: 'This is CBI Inspector Sharma. You are under digital arrest for money laundering. Keep this confidential and do not inform your family. Pay Rs 50000 within 1 hour to avoid arrest.',
    urlFlags: [],
    credentialKinds: [],
  });

  assert.equal(output.engine, 'python');
  assert.equal(output.assessmentLevel, 'suspicious_indicators_detected');
  assert.equal(output.lockMinimumLevel, 'suspicious_indicators_detected');
  assert.ok(output.tactics.length >= 4);
  assert.ok(output.suspiciousCombinations.length >= 1);
  assert.ok(output.highRiskRequests.length >= 1);
  for (const tactic of output.tactics) {
    assert.ok(tactic.evidenceSnippets.length >= 1);
    assert.ok(tactic.reason.length > 10);
  }
});
