import net from 'node:net';
import { isUrlIntelConfigured, serverConfig } from '../config/env.ts';
import type { UrlInspectionSignal } from '../../src/shared/rukoTypes.ts';

const SUSPICIOUS_TLDS = new Set([
  '.xyz',
  '.top',
  '.click',
  '.link',
  '.tk',
  '.ml',
  '.ga',
  '.cf',
  '.gq',
  '.icu',
  '.buzz',
  '.shop',
  '.club',
]);

const BRAND_SPOOF_TOKENS = [
  'sbi',
  'hdfc',
  'icici',
  'axis',
  'kotak',
  'paytm',
  'phonepe',
  'gpay',
  'npci',
  'uidai',
  'aadhaar',
  'epfo',
  'parivahan',
  'indiapost',
  'rbi',
  'trai',
  'cybercrime',
];

const URL_SHORTENERS = new Set([
  'bit.ly',
  'tinyurl.com',
  't.co',
  'rb.gy',
  'cutt.ly',
  'is.gd',
  'shorturl.at',
  'ow.ly',
]);

export function isPrivateOrLocalHostname(hostname: string): boolean {
  const host = hostname.toLowerCase();
  if (
    host === 'localhost' ||
    host === '127.0.0.1' ||
    host === '::1' ||
    host === '0.0.0.0' ||
    host.endsWith('.local') ||
    host.endsWith('.internal')
  ) {
    return true;
  }

  if (net.isIPv4(host)) {
    const parts = host.split('.').map(Number);
    if (parts[0] === 10 || parts[0] === 127 || parts[0] === 0) return true;
    if (parts[0] === 169 && parts[1] === 254) return true;
    if (parts[0] === 172 && parts[1] >= 16 && parts[1] <= 31) return true;
    if (parts[0] === 192 && parts[1] === 168) return true;
  }

  if (net.isIPv6(host)) {
    if (host.startsWith('fc') || host.startsWith('fd') || host.startsWith('fe80')) {
      return true;
    }
  }

  return false;
}

export interface ValidatedUrlResult {
  valid: boolean;
  error?: string;
  parsed?: URL;
}

export function validateExternalHttpUrl(rawUrl: string): ValidatedUrlResult {
  const trimmed = rawUrl.trim();
  if (!trimmed) {
    return { valid: false, error: 'Please enter a URL to inspect.' };
  }
  if (trimmed.length > 2048) {
    return { valid: false, error: 'URL exceeds the maximum 2,048-character length.' };
  }

  let parsed: URL;
  try {
    parsed = new URL(trimmed);
  } catch {
    return {
      valid: false,
      error: 'Enter a complete link starting with http:// or https://.',
    };
  }

  if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
    return {
      valid: false,
      error: 'Only http:// and https:// web links are supported for inspection.',
    };
  }

  if (isPrivateOrLocalHostname(parsed.hostname)) {
    return {
      valid: false,
      error: 'Local, private-network, or loopback addresses cannot be checked.',
    };
  }

  return { valid: true, parsed };
}

export function inspectUrlDeterministically(parsed: URL): UrlInspectionSignal {
  const host = parsed.hostname.toLowerCase();
  const flags: string[] = [];

  if (parsed.protocol === 'http:') {
    flags.push('Unencrypted http:// transport (lacks TLS encryption)');
  }

  if (net.isIP(host)) {
    flags.push('Direct IP address host instead of a registered domain name');
  }

  if (host.includes('xn--')) {
    flags.push('Punycode (xn--) internationalized domain that may mimic another name');
  }

  if (parsed.username || parsed.password || parsed.href.includes('@')) {
    flags.push('Contains @ credential syntax that can disguise the real destination host');
  }

  if (URL_SHORTENERS.has(host)) {
    flags.push('Uses a public link shortener that hides the final destination domain');
  }

  for (const tld of SUSPICIOUS_TLDS) {
    if (host.endsWith(tld)) {
      flags.push(`Uses low-cost or high-abuse top-level domain (${tld})`);
      break;
    }
  }

  const labelParts = host.split('.');
  const twoPartCountrySlds = ['.co.in', '.gov.in', '.org.in', '.nic.in', '.ac.in', '.co.uk'];
  const hasTwoPartSld = twoPartCountrySlds.some((suffix) => host.endsWith(suffix));
  if (labelParts.length >= (hasTwoPartSld ? 5 : 4)) {
    flags.push('Deeply nested subdomain structure often used to imitate official portals');
  }

  const officialDomainSuffixes = [
    '.gov.in',
    '.nic.in',
    '.sbi.co.in',
    '.hdfcbank.com',
    '.icicibank.com',
    '.axisbank.com',
    '.npci.org.in',
    '.rbi.org.in',
  ];
  const looksOfficialSuffix = officialDomainSuffixes.some((s) => host.endsWith(s));

  if (!looksOfficialSuffix) {
    for (const token of BRAND_SPOOF_TOKENS) {
      if (host.includes(token)) {
        flags.push(
          `Domain contains "${token}" outside a verified official .gov.in / primary bank domain`,
        );
        break;
      }
    }
  }

  const pathLower = `${parsed.pathname}${parsed.search}`.toLowerCase();
  if (/(kyc|verify|pan-update|aadhaar|refund|claim|login|reward)/i.test(pathLower)) {
    flags.push('URL path contains common credential-harvesting or lure keywords');
  }

  const providerConfigured = isUrlIntelConfigured();
  const threatStatus =
    flags.length > 0
      ? 'known_threat_indicator_found'
      : providerConfigured
        ? 'no_known_threat_indicator_found'
        : 'service_unavailable';

  return {
    url: parsed.toString(),
    normalizedHost: host,
    scheme: parsed.protocol.replace(':', ''),
    flags,
    threatStatus,
    providerStatus: providerConfigured ? 'provider_configured' : 'heuristic_only',
    note: providerConfigured
      ? 'Structural inspection completed; external threat-intelligence lookup ready. Absence of a known threat indicator does not guarantee safety.'
      : 'Structural and lexical checks completed, but no live threat-intelligence provider key is configured. Absence of a known threat indicator never guarantees safety.',
  };
}

export async function inspectUrlWithThreatIntel(parsed: URL): Promise<UrlInspectionSignal> {
  const baseline = inspectUrlDeterministically(parsed);

  if (!isUrlIntelConfigured()) {
    return baseline;
  }

  const endpoint = `https://safebrowsing.googleapis.com/v4/threatMatches:find?key=${encodeURIComponent(
    serverConfig.urlIntelApiKey,
  )}`;

  try {
    const response = await fetch(endpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      signal: AbortSignal.timeout(5000),
      body: JSON.stringify({
        client: { clientId: 'ruko-safety-checker', clientVersion: '1.0.0' },
        threatInfo: {
          threatTypes: [
            'MALWARE',
            'SOCIAL_ENGINEERING',
            'UNWANTED_SOFTWARE',
            'POTENTIALLY_HARMFUL_APPLICATION',
          ],
          platformTypes: ['ANY_PLATFORM'],
          threatEntryTypes: ['URL'],
          threatEntries: [{ url: parsed.toString() }],
        },
      }),
    });

    if (response.status === 429) {
      return {
        ...baseline,
        threatStatus:
          baseline.flags.length > 0 ? 'known_threat_indicator_found' : 'service_unavailable',
        providerStatus: 'heuristic_only',
        note: 'Threat-intelligence provider rate limit reached; showing local structural checks only. Absence of a known threat indicator never guarantees safety.',
      };
    }

    if (!response.ok) {
      return {
        ...baseline,
        threatStatus:
          baseline.flags.length > 0 ? 'known_threat_indicator_found' : 'service_unavailable',
        providerStatus: 'heuristic_only',
        note: `Threat-intelligence provider returned status ${response.status}; showing structural checks only. Absence of a known threat indicator never guarantees safety.`,
      };
    }

    const payload = (await response.json()) as {
      matches?: Array<{ threatType?: string }>;
    };
    const matches = Array.isArray(payload.matches) ? payload.matches : [];

    if (matches.length > 0) {
      const threatLabels = Array.from(
        new Set(matches.map((m) => m.threatType || 'THREAT_MATCH')),
      );
      return {
        ...baseline,
        flags: [
          `External threat-intelligence match: ${threatLabels.join(', ')}`,
          ...baseline.flags,
        ],
        threatStatus: 'known_threat_indicator_found',
        providerStatus: 'provider_configured',
        note: 'External threat-intelligence flagged this URL. Do not open the link or enter any personal or banking details.',
      };
    }

    return {
      ...baseline,
      threatStatus:
        baseline.flags.length > 0
          ? 'known_threat_indicator_found'
          : 'no_known_threat_indicator_found',
      providerStatus: 'provider_configured',
      note:
        baseline.flags.length > 0
          ? 'External threat-intelligence returned no match, but structural warning indicators were found in the URL. Proceed with caution.'
          : 'External threat-intelligence check found no known matches and no structural warning flags triggered. Remember: absence of a known threat indicator never guarantees a site is safe.',
    };
  } catch {
    return {
      ...baseline,
      threatStatus:
        baseline.flags.length > 0 ? 'known_threat_indicator_found' : 'service_unavailable',
      providerStatus: 'heuristic_only',
      note: 'Threat-intelligence service could not be reached right now; showing structural checks only. Absence of a known threat indicator never guarantees safety.',
    };
  }
}
