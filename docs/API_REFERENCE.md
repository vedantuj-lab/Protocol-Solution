# RUKO API Reference

Base URL (Local): `http://localhost:3000`

All `/api/*` endpoints apply CORS allowlist verification, security headers (`X-Content-Type-Options: nosniff`, `Referrer-Policy`), and sliding-window rate limiting (`120 req/min` across `/api/*`; `40 req/min` on `/api/analyze/*`). Rate-limited responses return HTTP `429` with `Retry-After` headers and `errorCode: "rate_limited"`.

---

## 1. Health Check

### `GET /health` (and `GET /api/health`)

Checks application readiness, SQLite database connectivity, and configured intelligence services.

**Response (`200 OK`)**
```json
{
  "status": "ok",
  "database": "connected",
  "capabilities": {
    "textAnalysis": true,
    "deterministicRules": true,
    "pythonRuleEngine": true,
    "aiExplanationConfigured": true,
    "urlHeuristicChecks": true,
    "urlThreatProviderConfigured": false,
    "screenshotOcrReady": true,
    "situationAssessmentReady": true
  }
}
```

---

## 2. Analyze Suspicious Text

### `POST /api/analyze/text`

Analyzes pasted SMS, WhatsApp, or email text using deterministic Python social-engineering rules, sensitive-digit credential masking, URL structural/threat checks, and optional contextual AI summarization.

**Request (`application/json`)**
```json
{
  "text": "Your KYC is blocked. Update within 30 minutes at http://sbi-kyc.xyz or account freezes.",
  "language": "en",
  "storeMessageConsent": false
}
```

- `text` (string, required): `6` to `8000` characters.
- `language` (string, optional, default `"en"`): `"en"`, `"hi"`, or `"ta"`. Unsupported codes return `400` (`unsupported_language`).
- `storeMessageConsent` (boolean, optional, default `false`): When `false`, full submitted text is withheld from persistent SQLite storage.

**Response (`200 OK`)**
Returns an `AnalysisResult` payload containing:
- `analysisId` / `submissionId`
- `riskSignalLevel`: `"suspicious_indicators_detected" | "potentially_risky" | "no_strong_indicators_detected" | "unable_to_assess_reliably"`
- `tactics`: Array of detected manipulation tactics (`tacticId`, `label`, `evidenceSnippets`, `explanation`, `confidence`, `reason`, `source`)
- `urlSignals`: Embedded URL inspection states (`known_threat_indicator_found`, `no_known_threat_indicator_found`, `could_not_be_checked`, `service_unavailable`)
- `highRiskRequests`, `suspiciousCombinations`, `promptInjectionDetected`
- `limitations`, `uncertaintyNote`, `credentialWarning`

---

## 3. Analyze Screenshot Image (OCR)

### `POST /api/analyze/image` (and `POST /api/analyze/screenshot`)

Validates image format (`PNG`, `JPG`, `JPEG`, `WebP`), file size (`<= 5 MB`), and binary header integrity (rejecting corrupt/truncated files and flagging low-resolution captures), extracts text via OCR (supporting English, Hindi, and Tamil), deletes temporary image files immediately after processing, and evaluates extracted text. Never fabricates OCR output.

**Request (`multipart/form-data`)**
- `image` or `screenshot` (file, required): PNG/JPG/JPEG/WebP up to 5 MB.
- `language` (string, optional, default `"en"`): `"en" | "hi" | "ta"`.
- `storeMessageConsent` (boolean string, optional, default `"false"`).

**Error Codes**
- `400 empty_image` — missing or empty upload
- `400 unsupported_file` — unsupported MIME type
- `400 file_too_large` — exceeds 5 MB limit
- `400 unsupported_language` — language outside `en`, `hi`, `ta`
- `422 invalid_image` — corrupt or truncated image header
- `422 no_readable_text` — blurry, blank, or unreadable screenshot
- `503 ocr_failed` — OCR runtime unavailable

---

## 4. Analyze Website URL

### `POST /api/analyze/url`

Validates URL syntax (`http://` / `https://`), blocks SSRF/local/private/loopback targets, inspects domain structure locally without visiting the target site, and queries the configured external threat-intelligence provider (`URL_INTEL_API_KEY`) strictly from the backend.

**Request (`application/json`)**
```json
{
  "url": "http://198.51.100.25/kyc-update",
  "contextNote": "Sent via SMS claiming account suspension",
  "language": "en",
  "storeMessageConsent": false
}
```

**URL Threat States**
- `known_threat_indicator_found`
- `no_known_threat_indicator_found` (always paired with disclaimer that clean status does not guarantee safety)
- `could_not_be_checked`
- `service_unavailable`

---

## 5. Adaptive Situation Assessment

### `POST /api/assessment/questions` (alias: `POST /api/assessments/next-question`)

Determines the next adaptive situation-assessment question (up to 3 total) tailored to detected tactics.

**Request (`application/json`)**
```json
{
  "sessionId": "<analysisId>",
  "language": "en",
  "answers": []
}
```

### `POST /api/assessment/answers` (alias: `POST /api/assessments/submit`)

Submits `Yes` / `No` / `Not sure` responses and returns tailored safety guidance classified across Categories A–E (Paths 1–4) plus Indian helpline channels (`1930`, `https://cybercrime.gov.in/`, `https://www.sancharsaathi.gov.in/`).

### `GET /api/assessment/{session_id}/guidance` (alias: `GET /api/assessments/{id}/guidance`)

Retrieves stored guidance for a valid non-expired `assessmentId` or `sessionId` (`?lang=en|hi|ta` supported).

---

## 6. Privacy & Retention

- **Credential Masking**: OTP, PIN, CVV, card, and Aadhaar-like digit sequences are masked server-side prior to logging or persistence.
- **Consent-First Storage**: Full message/OCR content is withheld unless `storeMessageConsent` is explicitly `true`.
- **Automatic TTL Cleanup**: Records expire and are purged automatically based on `RUKO_SESSION_TTL_HOURS` (default `24` hours).
