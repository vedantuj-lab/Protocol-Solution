import type { TacticFinding, TacticId } from '../../src/shared/rukoTypes.ts';

interface RuleDefinition {
  tacticId: TacticId;
  label: string;
  explanation: string;
  patterns: RegExp[];
}

const TACTIC_RULES: RuleDefinition[] = [
  {
    tacticId: 'authority_impersonation',
    label: 'Authority Impersonation',
    explanation:
      'References government agencies, police, courts, telecom regulators, or official banking compliance desks to pressure compliance without independent verification.',
    patterns: [
      /\b(cbi|ed\b|enforcement directorate|trai|rbi|reserve bank|sebi|income tax|customs|narcotics|ncb|cyber cell|cyber crime|crime branch|supreme court|high court|magistrate|police station|thana|digital arrest|aadhaar|pan card|kyc department|sbi|hdfc|icici|axis bank)\b/gi,
      /\b(sarkari|officer speaking|inspector|vigilance|nodal officer|telecom department|dot\b)\b/gi,
      /(पुलिस|सीबीआई|आधार|केवाईसी|காவல்துறை|நீதிமன்றம்)/g,
    ],
  },
  {
    tacticId: 'fear_intimidation',
    label: 'Fear & Intimidation',
    explanation:
      'Uses threats of arrest, legal warrants, account freezes, SIM disconnection, or seized parcels to trigger panic and bypass careful checking.',
    patterns: [
      /\b(arrest warrant|non-bailable|fir\b|money laundering|illegal parcel|drugs found|seized|account will be frozen|account suspended|sim blocked|number disconnected|legal action|defamation|prosecution|jail|custody)\b/gi,
      /\b(band ho jayega|giraftari|case darj|block ho jayega|jail poguveenga|arrest pannuvom)\b/gi,
      /(गिरफ्तारी|खाता बंद|वारंट|கைது|வழக்கு|முடக்கப்படும்)/g,
    ],
  },
  {
    tacticId: 'artificial_urgency',
    label: 'Artificial Urgency',
    explanation:
      'Compresses decision time with tight deadlines ("within 2 hours", "immediately", "last warning") so you act before consulting someone you trust.',
    patterns: [
      /\b(within \d+\s*(?:min|mins|minutes|hr|hrs|hours)|immediately|right now|urgent|last warning|final notice|today midnight|before 5\s*pm|expires today|act fast|hurry)\b/gi,
      /\b(turant|abhi ke abhi|aaj hi|fatafat|udane|ippove|innaikku)\b/gi,
      /(तुरंत|अभी|आखिरी चेतावनी|உடனடியாக|இப்போதே)/g,
    ],
  },
  {
    tacticId: 'financial_pressure',
    label: 'Financial Pressure & Payment Triggers',
    explanation:
      'Pushes for direct UPI/QR transfers, "refundable" verification deposits, customs fees, fines, or guaranteed high-return payments.',
    patterns: [
      /\b(upi|scan qr|qr code|collect request|processing fee|clearance fee|customs duty|refundable deposit|security deposit|verification amount|penalty|fine|guaranteed return|double your money|daily profit|prepaid task|crypto wallet|transfer now)\b/gi,
      /\b(paise bhejo|amount bhejo|payment karo|panam anuppunga|pay pannunga)\b/gi,
      /(पैसे भेजें|फीस|जुर्माना|பணம் அனுப்புங்கள்|கட்டணம்)/g,
    ],
  },
  {
    tacticId: 'secrecy_isolation',
    label: 'Secrecy & Isolation',
    explanation:
      'Instructs you not to tell family, friends, or bank staff—or demands staying on a continuous call—to prevent an outside second opinion.',
    patterns: [
      /\b(do not tell anyone|don't tell anyone|keep this confidential|confidential investigation|do not disconnect|stay on the call|stay on skype|stay on whatsapp video|don't inform|do not share with family|do not visit the branch)\b/gi,
      /\b(kisi ko mat batana|kisi se baat mat|phone mat katna|yaarukkum sollathinga|call cut pannathinga)\b/gi,
      /(किसी को मत बताना|गोपनीय|யாரிடமும் சொல்லாதீர்கள்)/g,
    ],
  },
  {
    tacticId: 'trust_exploitation',
    label: 'Trust & Reward Exploitation',
    explanation:
      'Appeals to expected services—KYC updates, delivery alerts, job offers, cashback, lottery prizes, or familiar brand names—to earn quick clicks.',
    patterns: [
      /\b(kyc update|update your kyc|kyc expired|won a lottery|cashback|reward points|claim prize|part-time job|work from home|earn per day|like and subscribe|telegram task|selected for|loan approved|pre-approved|missed delivery|india post)\b/gi,
      /\b(inaam|ghar baithe kamaye|part time velai|parisugal)\b/gi,
      /(इनाम|लॉटरी|घर बैठे|பரிசு|வேலை வாய்ப்பு)/g,
    ],
  },
];

function extractSentenceSnippet(text: string, matchIndex: number, matchLength: number): string {
  const startWindow = Math.max(0, matchIndex - 35);
  const endWindow = Math.min(text.length, matchIndex + matchLength + 45);
  let snippet = text.slice(startWindow, endWindow).replace(/\s+/g, ' ').trim();
  if (startWindow > 0) snippet = `...${snippet}`;
  if (endWindow < text.length) snippet = `${snippet}...`;
  return snippet;
}

export function runDeterministicTacticRules(sanitizedText: string): TacticFinding[] {
  const findings: TacticFinding[] = [];

  for (const rule of TACTIC_RULES) {
    const snippets = new Set<string>();

    for (const pattern of rule.patterns) {
      pattern.lastIndex = 0;
      let match: RegExpExecArray | null;
      while ((match = pattern.exec(sanitizedText)) !== null) {
        snippets.add(extractSentenceSnippet(sanitizedText, match.index, match[0].length));
        if (snippets.size >= 3) break;
      }
      pattern.lastIndex = 0;
      if (snippets.size >= 3) break;
    }

    if (snippets.size > 0) {
      findings.push({
        tacticId: rule.tacticId,
        label: rule.label,
        evidenceSnippets: Array.from(snippets),
        explanation: rule.explanation,
        confidence: 'medium',
        reason: 'Matched deterministic social-engineering phrase pattern in fallback rules.',
        source: 'deterministic',
      });
    }
  }

  return findings;
}

export function extractUrlsFromText(text: string): string[] {
  const matches = text.match(/https?:\/\/[^\s<>"{}|\\^`[\]]+/gi) ?? [];
  return Array.from(new Set(matches)).slice(0, 5);
}
