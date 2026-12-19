export type SupportedLanguage = 'en' | 'hi' | 'ta';

export type SubmissionType = 'text' | 'screenshot' | 'url';

export type TacticId =
  | 'authority_impersonation'
  | 'fear_intimidation'
  | 'artificial_urgency'
  | 'financial_pressure'
  | 'secrecy_isolation'
  | 'trust_exploitation';

export type RiskSignalLevel =
  | 'suspicious_indicators_detected'
  | 'potentially_risky'
  | 'no_strong_indicators_detected'
  | 'unable_to_assess_reliably';

export type TacticConfidence = 'high' | 'medium' | 'low';

export type UrlThreatStatus =
  | 'known_threat_indicator_found'
  | 'no_known_threat_indicator_found'
  | 'could_not_be_checked'
  | 'service_unavailable';

export type SituationStage =
  | 'received_only'
  | 'active_pressure'
  | 'clicked_link'
  | 'shared_info'
  | 'lost_money';

export type SituationCategoryCode = 'A' | 'B' | 'C' | 'D' | 'E';

export type GuidancePathId =
  | 'path_1_received'
  | 'path_2_pressure'
  | 'path_3_compromised'
  | 'path_4_transferred';

export type ScamScenarioKind =
  | 'digital_arrest'
  | 'fake_kyc'
  | 'financial_fraud'
  | 'job_or_delivery'
  | 'general_suspicious';

export type AssessmentAnswerValue = 'yes' | 'no' | 'not_sure';

export interface TacticFinding {
  tacticId: TacticId;
  label: string;
  evidenceSnippets: string[];
  explanation: string;
  confidence: TacticConfidence;
  reason: string;
  source: 'deterministic' | 'ai' | 'hybrid';
}

export interface UrlInspectionSignal {
  url: string;
  normalizedHost: string;
  scheme: string;
  flags: string[];
  threatStatus: UrlThreatStatus;
  providerStatus: 'heuristic_only' | 'provider_configured';
  note: string;
}

export interface CredentialGuardResult {
  triggered: boolean;
  redactedText: string;
  matchedKinds: string[];
  warning: string | null;
}

export interface AnalysisResult {
  analysisId: string;
  submissionId: string;
  submissionType: SubmissionType;
  language: SupportedLanguage;
  status: 'completed' | 'partial';
  riskSignalLevel: RiskSignalLevel;
  summary: string;
  tactics: TacticFinding[];
  highRiskRequests: string[];
  suspiciousCombinations: string[];
  promptInjectionDetected: boolean;
  urlSignals: UrlInspectionSignal[];
  submittedContent?: string | null;
  extractedOcrText?: string | null;
  ocrSource?: 'tesseract_and_gemini' | 'tesseract_only' | 'gemini_vision_fallback' | null;
  credentialWarning: string | null;
  limitations: string[];
  uncertaintyNote: string;
  aiStatus: 'used' | 'unavailable';
  ruleEngine: 'python' | 'typescript_fallback';
  createdAt: string;
}

export interface RecentCheckSummary {
  analysisId: string;
  submissionId: string;
  submissionType: SubmissionType;
  language: SupportedLanguage;
  riskSignalLevel: RiskSignalLevel;
  tacticCount: number;
  previewText: string;
  createdAt: string;
}

export interface HealthStatus {
  status: 'ok';
  database: 'connected' | 'error';
  capabilities: {
    textAnalysis: true;
    deterministicRules: true;
    pythonRuleEngine: true;
    aiExplanationConfigured: boolean;
    urlHeuristicChecks: true;
    urlThreatProviderConfigured: boolean;
    screenshotOcrReady: boolean;
    situationAssessmentReady: boolean;
  };
}

export interface AssessmentQuestion {
  id: string;
  prompt: string;
  helpText?: string;
  options: Array<{
    id: string;
    label: string;
    stageHint: SituationStage;
  }>;
}

export interface AdaptiveQuestion {
  id: string;
  scenario: ScamScenarioKind;
  promptKey: string;
  prompt: string;
  helperText: string;
  signalRole: 'money_transferred' | 'credentials_shared' | 'link_clicked' | 'active_pressure' | 'channel_or_threat';
}

export interface AssessmentAnswerRecord {
  questionId: string;
  questionPrompt: string;
  signalRole: AdaptiveQuestion['signalRole'];
  answer: AssessmentAnswerValue;
}

export interface SituationClassification {
  categoryCode: SituationCategoryCode;
  stage: SituationStage;
  scenario: ScamScenarioKind;
  categoryTitle: string;
  explanation: string;
  hasUncertainty: boolean;
}

export interface SafetyGuidanceResult {
  assessmentId: string;
  analysisId: string;
  language: SupportedLanguage;
  classification: SituationClassification;
  guidancePath: GuidancePathId;
  isEmergency: boolean;
  heading: string;
  subheading: string;
  recommendations: string[];
  contextNotes: string[];
  safetyReminders: string[];
  officialResources: OfficialReportingResource[];
  createdAt: string;
}

export interface OfficialReportingResource {
  id: 'helpline_1930' | 'cybercrime_portal' | 'sanchar_saathi';
  name: string;
  channel: string;
  url?: string;
  telNumber?: string;
  whenToUse: string;
}
