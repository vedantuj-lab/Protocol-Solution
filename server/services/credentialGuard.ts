import type { CredentialGuardResult } from '../../src/shared/rukoTypes.ts';

interface GuardPattern {
  kind: string;
  regex: RegExp;
  replacer: (...args: string[]) => string;
}

const GUARD_PATTERNS: GuardPattern[] = [
  {
    kind: 'Payment card number',
    regex: /\b(?:\d[ -]*?){13,19}\b/g,
    replacer: () => '[REDACTED-CARD-NUMBER]',
  },
  {
    kind: 'OTP / PIN / CVV code',
    regex: /\b(otp|mpin|upi\s*pin|atm\s*pin|pin|cvv|passcode|password)(\s*(?:is|:|=|-)?\s*)\d{4,8}\b/gi,
    replacer: (_match, label, sep) => `${label}${sep}[REDACTED-CODE]`,
  },
  {
    kind: '12-digit identity number',
    regex: /\b\d{4}[\s-]?\d{4}[\s-]?\d{4}\b/g,
    replacer: () => '[REDACTED-ID-NUMBER]',
  },
];

export function sanitizeSensitiveCredentials(rawText: string): CredentialGuardResult {
  let redactedText = rawText;
  const matchedKinds: string[] = [];

  for (const pattern of GUARD_PATTERNS) {
    if (pattern.regex.test(redactedText)) {
      matchedKinds.push(pattern.kind);
      pattern.regex.lastIndex = 0;
      redactedText = redactedText.replace(pattern.regex, pattern.replacer);
    }
    pattern.regex.lastIndex = 0;
  }

  const triggered = matchedKinds.length > 0;
  return {
    triggered,
    redactedText,
    matchedKinds,
    warning: triggered
      ? `RUKO automatically masked possible sensitive numbers (${matchedKinds.join(', ')}) before saving or analyzing. Never enter OTPs, PINs, passwords, CVVs, or full bank or Aadhaar numbers into any tool.`
      : null,
  };
}
