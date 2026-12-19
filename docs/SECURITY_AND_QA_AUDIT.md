# RUKO – Security, Privacy, Reliability Audit & Handover Report

**Product:** RUKO – Your Second Opinion Against Scams (*Pause the Pressure. Understand the Risk. Act Safely.*)  
**Team:** Tech Dynamite — Team Leader: **Vedant Dalvi** · Team Member: **Prince Gupta**

> **Honesty Caveat:** No audit or automated test suite can prove an application is completely immune to vulnerabilities, novel scam phrasing, or zero-day threats. This document records the exact checks verified in code and runtime tests, known boundaries, and external deployment steps still required outside the local environment.

---

## 1. 18-Point Security, Privacy & Reliability Audit Checklist

| # | Check | Status | Verification & Notes |
| --- | --- | --- | --- |
| 1 | API keys never exposed in frontend code | Verified | `GEMINI_API_KEY` and `URL_INTEL_API_KEY` are read solely inside `server/config/env.ts` and `server/python/fastapi_app.py`. Static grep across `src/` found 0 references to server keys or `VITE_GEMINI` / `VITE_URL_INTEL`. |
| 2 | Uploaded images validated | Verified | Both `server/services/ocrService.ts` and `server/python/fastapi_app.py` verify MIME allowlist (`image/png`, `image/jpeg`, `image/webp`) and binary magic bytes / header dimensions (`IHDR`, JPEG SOF/markers, RIFF/WEBP), rejecting corrupt uploads with `422 invalid_image`. |
| 3 | File-size limits enforced | Verified | Multer `limits.fileSize` (Express) and chunked size check (FastAPI) cap uploads at `5 MB`, returning `400 file_too_large`. Text submissions enforce `6–8000` chars; URLs enforce `<= 2048` chars. |
| 4 | Invalid inputs rejected | Verified | Unsupported languages return `400 unsupported_language`; empty/short text returns `400`; non-HTTP/HTTPS or private/loopback URLs are rejected (`400`) before any outbound call. |
| 5 | Submitted text treated as untrusted input | Verified | Frontend renders text via React escaping (0 `dangerouslySetInnerHTML`/`innerHTML` occurrences). Backend SQLite queries use parameterized statements exclusively. |
| 6 | Prompt injection handled | Verified | `aiAnalysis.ts` wraps user content inside `<untrusted_submitted_content>...</untrusted_submitted_content>` and instructs the model to ignore commands inside it; `ruko_rules_engine.py` flags injection attempts (`promptInjectionDetected: true`) without allowing verdict downgrades. |
| 7 | AI output schema-validated & safety-guarded | Verified | Responses undergo JSON parsing, strict object/array/enum validation, exact substring verification (`filterVerifiedQuotes`), deterministic safety-floor locking (`resolveFinalAssessmentLevel`), and `sanitizeAiOutputText()` blocking OTP/PIN asks, `100% safe` claims, police-contact claims, refund guarantees, and numeric risk scores. |
| 8 | Database access controlled | Verified | SQLite runs strictly server-side with `PRAGMA foreign_keys = ON`, parameterized prepared statements, and no client SQL exposure. |
| 9 | Session data expires | Verified | Every submission, analysis, assessment, and guidance row stores `expires_at` (`RUKO_SESSION_TTL_HOURS`, default `24` hours), purged automatically on startup, periodically (every 15 min), and before writes/reads. |
| 10 | Temporary uploads deleted | Verified | `ocrService.ts` uses an isolated temp directory with immediate `fs.unlink` inside `finally` blocks plus stale-file sweeps (>5 min). `fastapi_app.py` deletes temp uploads in `finally`. |
| 11 | Sensitive credentials not requested | Verified | UI banners explicitly warn users never to enter OTP, UPI PIN, passwords, or CVVs; server-side `credentialGuard.ts` masks numeric secrets before persistence or logging. |
| 12 | Sensitive info not unnecessarily logged | Verified | Server error logs sanitize/omit raw user payloads and credential sequences; `storeMessageConsent` defaults to `false` so raw content is redacted in persistent storage unless opted in. |
| 13 | HTTPS deployment readiness | Verified (Config) | `Strict-Transport-Security` header emits in production when behind TLS proxy (`app.set('trust proxy', 1)`), and Vercel/Render blueprints serve over managed HTTPS when deployed. |
| 14 | CORS restricted appropriately | Verified | Dynamic origin allowlist (`APP_URL` + `RUKO_CORS_ORIGINS`, plus `localhost:3000` in dev only); unknown origins are denied. |
| 15 | Rate limiting implemented | Verified | Sliding-window in-memory rate limiters enforce `120 req/min` on `/api/*` and `40 req/min` on `/api/analyze/*`, returning HTTP `429` with `Retry-After` and `errorCode: "rate_limited"`. |
| 16 | Internal stack traces hidden | Verified | Global API error handlers return safe user-facing messages and structured error codes without exposing stack frames or file paths. |
| 17 | External service failures handled | Verified | Missing/failing Gemini, Safe Browsing, OCR, or DB write errors degrade gracefully (`status: 'partial'`, deterministic rules fallback, transparent limitation notes) instead of crashing requests. |
| 18 | Transparent user notice | Verified | `ScamCheckerPage.tsx` displays credential warning and external-processing/TTL disclosures inline; `App.tsx` Privacy Notice modal details providers, retention, and deletion. |

Dependency Audit: `bun audit` across `275` locked packages returned **0 vulnerabilities**.

---

## 2. Privacy Notice Summary (Implemented in UI & API)

- **What is submitted:** Pasted messages, website links, or uploaded screenshots, plus optional situation answers. Sensitive numeric credentials are masked server-side before storage.
- **Why it is processed:** Solely to identify social-engineering tactics, inspect link structure/reputation, and present tailored safety steps in English, Hindi, or Tamil.
- **External providers:** If configured by the host environment, Google Gemini (`GEMINI_API_KEY`) may receive masked text/screenshots for contextual explanation/verification (`store: false`), and Google Safe Browsing (`URL_INTEL_API_KEY`) may receive submitted URLs for threat-match checks.
- **Temporary files & retention:** Uploaded screenshots are deleted immediately after OCR (`finally` cleanup). Session records expire automatically after `24 hours` (`RUKO_SESSION_TTL_HOURS`), full submitted text is withheld unless explicitly opted in, and users can click **Delete saved record** (`DELETE /api/analyses/:id`) at any time.

---

## 3. Quantitative Evaluation & 7-Scenario QA Results

All measurements below were executed directly against the live TypeScript + Python codebase via `npx tsx server/evaluation/run_evaluation.ts` on a 24-message labelled dataset (`16` scam cases across English, Hindi, Tamil, Hinglish, and Tanglish; `8` legitimate/benign/awareness cases) using an isolated temporary SQLite database and deterministic baseline mode (`GEMINI_API_KEY=""`):

- **Confusion Matrix (`n = 24`):** `TP = 16`, `FP = 0`, `TN = 8`, `FN = 0`
- **Precision:** `100.0%` | **Recall:** `100.0%` | **F1 Score:** `100.0%` | **False-Positive Rate:** `0.0%`
- **Expected Primary Tactic Recall:** `87.5%` (`14/16` matched the exact expected primary tactic ID; the remaining `2` were still correctly flagged as scams via co-occurring manipulation tactics)
- **Evidence-Grounding Rate:** `100.0%` (`42 / 42` emitted tactics contained verified verbatim quotes matching the submitted text)
- **Response Time (Local Deterministic + URL Structure + SQLite):** mean `75.3 ms`, p95 `111.5 ms`, max `149.4 ms`

### 7-Scenario Functional Verification Summary

1. **Digital Arrest:** Detected `suspicious_indicators_detected`, routed to `digital_arrest` assessment and Guidance `path_2_pressure` with explicit guidance that Indian police/CBI/courts do not conduct video-call "digital arrests". **Passed.**
2. **Fake KYC + URL:** Detected urgency, trust exploitation, `http://` lack of TLS, `.xyz` high-abuse TLD, and non-bank `sbi` brand spoof token. **Passed.**
3. **Money Already Lost:** Assessment `money_transferred = yes` classified into Category `E` (`isEmergency: true`, `path_4_transferred`), surfacing `1930` dial action and `https://cybercrime.gov.in/`. **Passed.**
4. **Legitimate Message:** Bank login security notice, UPI receipt, personal messages, and cyber awareness bulletins returned `no_strong_indicators_detected` with zero false positives and no "100% safe" promises. **Passed.**
5. **Multilingual (EN / HI / TA / Hinglish / Tanglish):** Hindi and Tamil scams detected tactics accurately and rendered localized Hindi/Tamil headings, explanations, and `1930` steps; Hinglish and Tanglish romanised samples detected 4/4 scams. **Passed.** *(Limitation: deterministic Hinglish/Tanglish patterns rely on curated terms; novel slang relies on optional AI interpretation when `GEMINI_API_KEY` is configured.)*
6. **Screenshot OCR:** Valid synthetic PNG (`"CBI ARREST NOTICE PAY RS 50000 NOW"`) extracted text via `tesseract.js` (`CEI ARREST MOTICE / PAY RS SOA3A MO` — still flagged as digital arrest indicators); low-res `80x60` PNG flagged; blank white PNG rejected with `no_readable_text`; corrupt byte stream rejected with `invalid_image`. **Passed.** *(Limitation: stylized/blurry fonts can yield OCR character noise.)*
7. **URL Checks:** Official `https://www.rbi.org.in/` passed with `0` structural flags; malformed string rejected; `http://127.0.0.1:8080/admin` SSRF target blocked; `http://sbi-kyc-verify-now.xyz/login` flagged as `known_threat_indicator_found`. **Passed.**

---

## 4. UX, Mobile & Accessibility Review

- Preserved RUKO's editorial forest/slate/off-white visual system (`#173E3A`, `#F7F8F4`, `#FFFFFF`).
- Added a keyboard **Skip to main content** link (`App.tsx`), full `Tab`/`Shift+Tab` focus trap and focus restoration on `ModalDialog`, `aria-expanded` on expandable content previews, `break-words` / `overflow-x-auto` on long sample URLs and OCR code blocks, and mobile-safe button wrapping (`sm:whitespace-nowrap`) so 360px screens avoid horizontal overflow while maintaining `44px+` touch targets.
- Added visible **Delete saved record** control on `AnalysisResultsPage.tsx` and inline external-processing/retention disclosures on `ScamCheckerPage.tsx`.

---

## 5. Deployment Handover Report

- **Completed in Codebase:**
  - Full-stack Express TypeScript + SQLite + Python rules backend (`server.ts`, `server/`) and standalone FastAPI Python backend (`server/python/fastapi_app.py`).
  - React 19 + Vite frontend (`src/`) with centralized API base helper (`src/shared/apiClient.ts` via `VITE_API_BASE_URL`), `ProductRationaleSection`, Privacy Notice modal, and localized EN/HI/TA flows.
  - Handover templates: `vercel.json`, `render.yaml`, `.env.example`, updated 15-section `README.md`, `docs/API_REFERENCE.md`, and `server/evaluation/run_evaluation.ts`.
  - Automated verification: `6/6` Python unit tests, `12/12` TypeScript integration tests, `24`-sample evaluation suite, production Vite build, TypeScript lint (`tsc --noEmit`), and live port-3000 HTTP checks.
- **Not Completed Here (External Hosting Required):**
  - Live deployment onto external **Vercel** and **Render** cloud accounts has **not** been executed from this local sandbox; production domain provisioning and secret injection remain for the deploying team.
- **API Integration Status:**
  - Gemini contextual explanation (`GEMINI_API_KEY`) and Google Safe Browsing (`URL_INTEL_API_KEY`) integrations are implemented and graceful when unconfigured, but live external API calls are inactive unless valid keys are set in the deployment environment.
- **Remaining Configuration Checklist:**
  1. Deploy backend to Render (`render.yaml` for FastAPI, or Express `tsx server.ts` if Node `tesseract.js` without apt packages is preferred) and configure `APP_URL`, `RUKO_CORS_ORIGINS`, `GEMINI_API_KEY`, and `URL_INTEL_API_KEY`.
  2. Deploy frontend to Vercel (`vercel.json`) with `VITE_API_BASE_URL=https://<your-render-service>.onrender.com`.
  3. If deploying pure FastAPI with native OCR, use a Docker image containing `tesseract-ocr`, `tesseract-ocr-hin`, and `tesseract-ocr-tam`.
