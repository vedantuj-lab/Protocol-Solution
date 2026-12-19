import assert from 'node:assert/strict';
import test from 'node:test';
import { getTranslations } from '../../src/shared/i18n.ts';
import type {
  AnalysisResult,
  AssessmentAnswerRecord,
  SupportedLanguage,
  TacticId,
} from '../../src/shared/rukoTypes.ts';
import {
  classifySituation,
  getNextAdaptiveQuestion,
  inferScamScenario,
} from './assessmentService.ts';
import { buildSafetyGuidance } from './guidanceService.ts';

function makeMockAnalysis(overrides: Partial<AnalysisResult> = {}): AnalysisResult {
  return {
    analysisId: 'test-analysis-1',
    submissionId: 'test-sub-1',
    submissionType: 'text',
    language: 'en',
    status: 'completed',
    riskSignalLevel: 'suspicious_indicators_detected',
    summary: 'Suspicious patterns detected.',
    tactics: [],
    highRiskRequests: [],
    suspiciousCombinations: [],
    promptInjectionDetected: false,
    urlSignals: [],
    credentialWarning: null,
    limitations: ['Cannot verify sender identity.'],
    uncertaintyNote: 'Pattern check only.',
    aiStatus: 'used',
    ruleEngine: 'python',
    createdAt: new Date().toISOString(),
    ...overrides,
  };
}

test('adaptive situation assessment selects scenario-specific questions up to max 3 and skips irrelevant link questions', () => {
  const kycAnalysis = makeMockAnalysis({
    submissionType: 'url',
    summary: 'Fake KYC update alert urging immediate action.',
    tactics: [
      {
        tacticId: 'trust_exploitation',
        label: 'Trust Exploitation',
        evidenceSnippets: ['Update KYC immediately'],
        explanation: 'Mimics bank KYC notice.',
        confidence: 'high',
        reason: 'Combines KYC lure with urgent link.',
        source: 'hybrid',
      },
    ],
  });

  assert.equal(inferScamScenario(kycAnalysis), 'fake_kyc');

  const q1 = getNextAdaptiveQuestion({
    analysis: kycAnalysis,
    language: 'en',
    priorAnswers: [],
  });
  assert.equal(q1.nextQuestion?.id, 'kyc_channel');

  const ans1: AssessmentAnswerRecord = {
    questionId: q1.nextQuestion!.id,
    questionPrompt: q1.nextQuestion!.prompt,
    signalRole: q1.nextQuestion!.signalRole,
    answer: 'yes',
  };

  const q2 = getNextAdaptiveQuestion({
    analysis: kycAnalysis,
    language: 'en',
    priorAnswers: [ans1],
  });
  assert.equal(q2.nextQuestion?.id, 'kyc_clicked_link');

  // If user answered "no" to clicking link, Q3 skips kyc_entered_info and asks fin_still_pressuring
  const ans2No: AssessmentAnswerRecord = {
    questionId: q2.nextQuestion!.id,
    questionPrompt: q2.nextQuestion!.prompt,
    signalRole: q2.nextQuestion!.signalRole,
    answer: 'no',
  };
  const q3Adapted = getNextAdaptiveQuestion({
    analysis: kycAnalysis,
    language: 'en',
    priorAnswers: [ans1, ans2No],
  });
  assert.equal(q3Adapted.nextQuestion?.id, 'fin_still_pressuring');

  const ans3: AssessmentAnswerRecord = {
    questionId: q3Adapted.nextQuestion!.id,
    questionPrompt: q3Adapted.nextQuestion!.prompt,
    signalRole: q3Adapted.nextQuestion!.signalRole,
    answer: 'no',
  };

  const done = getNextAdaptiveQuestion({
    analysis: kycAnalysis,
    language: 'en',
    priorAnswers: [ans1, ans2No, ans3],
  });
  assert.equal(done.done, true);
  assert.equal(done.nextQuestion, null);
});

test('situation classification maps Categories A-E explainably to Guidance Paths 1-4', () => {
  const analysis = makeMockAnalysis();

  const catA = classifySituation({
    analysis,
    language: 'en',
    answers: [
      { questionId: 'fin_transferred', questionPrompt: 'Q1', signalRole: 'money_transferred', answer: 'no' },
      { questionId: 'gen_clicked_or_installed', questionPrompt: 'Q2', signalRole: 'link_clicked', answer: 'no' },
      { questionId: 'fin_still_pressuring', questionPrompt: 'Q3', signalRole: 'active_pressure', answer: 'no' },
    ],
  });
  assert.equal(catA.categoryCode, 'A');
  assert.equal(catA.stage, 'received_only');

  const catB = classifySituation({
    analysis,
    language: 'en',
    answers: [
      { questionId: 'da_threat', questionPrompt: 'Q1', signalRole: 'active_pressure', answer: 'yes' },
    ],
  });
  assert.equal(catB.categoryCode, 'B');
  assert.equal(catB.stage, 'active_pressure');

  const catC = classifySituation({
    analysis,
    language: 'en',
    answers: [
      { questionId: 'kyc_clicked_link', questionPrompt: 'Q2', signalRole: 'link_clicked', answer: 'yes' },
    ],
  });
  assert.equal(catC.categoryCode, 'C');
  assert.equal(catC.stage, 'clicked_link');

  const catD = classifySituation({
    analysis,
    language: 'en',
    answers: [
      { questionId: 'fin_shared_secret', questionPrompt: 'Q2', signalRole: 'credentials_shared', answer: 'yes' },
    ],
  });
  assert.equal(catD.categoryCode, 'D');
  assert.equal(catD.stage, 'shared_info');

  const catE = classifySituation({
    analysis,
    language: 'en',
    answers: [
      { questionId: 'fin_transferred', questionPrompt: 'Q1', signalRole: 'money_transferred', answer: 'yes' },
      { questionId: 'fin_shared_secret', questionPrompt: 'Q2', signalRole: 'credentials_shared', answer: 'not_sure' },
    ],
  });
  assert.equal(catE.categoryCode, 'E');
  assert.equal(catE.stage, 'lost_money');
  assert.equal(catE.hasUncertainty, true);
});

test('multilingual safety guidance preserves 1930, cybercrime.gov.in, and sancharsaathi.gov.in across EN, HI, and TA without unsafe promises', () => {
  const analysis = makeMockAnalysis({
    tactics: [
      {
        tacticId: 'authority_impersonation',
        label: 'Authority Impersonation',
        evidenceSnippets: ['CBI Inspector calling'],
        explanation: 'Impersonates CBI.',
        confidence: 'high',
        reason: 'Authority claim.',
        source: 'deterministic',
      },
      {
        tacticId: 'fear_intimidation',
        label: 'Fear and Intimidation',
        evidenceSnippets: ['digital arrest'],
        explanation: 'Threatens arrest.',
        confidence: 'high',
        reason: 'Legal threat.',
        source: 'deterministic',
      },
    ],
  });

  const languages: SupportedLanguage[] = ['en', 'hi', 'ta'];

  for (const lang of languages) {
    // Path 4 emergency guidance
    const emergency = buildSafetyGuidance({
      analysis,
      language: lang,
      answers: [
        { questionId: 'da_transferred_already', questionPrompt: 'Q', signalRole: 'money_transferred', answer: 'yes' },
      ],
    });
    assert.equal(emergency.isEmergency, true);
    assert.equal(emergency.guidancePath, 'path_4_transferred');
    assert.ok(emergency.recommendations.length >= 4);

    // Verify exact emergency contact numbers and URLs across every language
    const helpline = emergency.officialResources.find((r) => r.id === 'helpline_1930');
    const portal = emergency.officialResources.find((r) => r.id === 'cybercrime_portal');
    const sanchar = emergency.officialResources.find((r) => r.id === 'sanchar_saathi');

    assert.equal(helpline?.telNumber, '1930');
    assert.equal(portal?.url, 'https://cybercrime.gov.in/');
    assert.equal(sanchar?.url, 'https://www.sancharsaathi.gov.in/');
    assert.ok(emergency.recommendations.some((line) => line.includes('1930')));

    // Verify no guaranteed recovery claims and presence of explicit safety reminders
    assert.ok(emergency.safetyReminders.length >= 3);
    const joinedAll = [...emergency.recommendations, ...emergency.safetyReminders].join(' ').toLowerCase();
    assert.doesNotMatch(joinedAll, /guarantee recovery|guaranteed refund|definitely safe|100% safe/);

    // Verify Path 1 (received only)
    const receivedOnly = buildSafetyGuidance({
      analysis,
      language: lang,
      answers: [
        { questionId: 'da_threat', questionPrompt: 'Q', signalRole: 'active_pressure', answer: 'no' },
      ],
    });
    assert.equal(receivedOnly.isEmergency, false);
    assert.equal(receivedOnly.guidancePath, 'path_1_received');
    assert.ok(receivedOnly.recommendations.length >= 5);
  }
});

test('central UI i18n dictionary covers all 6 tactics, 4 risk levels, and 4 URL statuses in EN, HI, and TA', () => {
  const tacticIds: TacticId[] = [
    'authority_impersonation',
    'fear_intimidation',
    'artificial_urgency',
    'financial_pressure',
    'secrecy_isolation',
    'trust_exploitation',
  ];

  for (const lang of ['en', 'hi', 'ta'] as SupportedLanguage[]) {
    const t = getTranslations(lang);
    for (const tid of tacticIds) {
      assert.ok(t.tactics[tid].name.length > 0);
      assert.ok(t.tactics[tid].plainRiskWhy.length > 10);
    }
    assert.ok(t.results.riskStatusLabels.suspicious_indicators_detected.length > 0);
    assert.ok(t.results.riskStatusLabels.potentially_risky.length > 0);
    assert.ok(t.results.riskStatusLabels.no_strong_indicators_detected.length > 0);
    assert.ok(t.results.riskStatusLabels.unable_to_assess_reliably.length > 0);

    assert.ok(t.results.urlStatusLabels.known_threat_indicator_found.length > 0);
    assert.ok(t.results.urlStatusLabels.no_known_threat_indicator_found.length > 0);
    assert.ok(t.results.urlStatusLabels.could_not_be_checked.length > 0);
    assert.ok(t.results.urlStatusLabels.service_unavailable.length > 0);
  }
});
