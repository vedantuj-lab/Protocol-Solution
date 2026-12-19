# RUKO – Your Second Opinion Against Scams

**Tagline:** *Pause the Pressure. Understand the Risk. Act Safely.*  
**Team:** Tech Dynamite — Team Leader: **Vedant Dalvi** · Team Member: **Prince Gupta**

---

## 1. What RUKO Does

RUKO is an India-focused digital safety and social-engineering explanation workspace. Rather than acting as a black-box spam score or generic chatbot, RUKO helps older adults, students, working professionals, families, and UPI/online banking users pause under pressure, inspect **which psychological tactics** appear in a suspicious SMS, WhatsApp message, screenshot, or website link, clarify **what has actually happened**, and follow **appropriate next steps** (including India's `1930` Cyber-Fraud Helpline, `cybercrime.gov.in`, and Sanchar Saathi `Chakshu`).

---

## 2. Core Features

1. **Multi-Mode Scam Checker (`/api/analyze/text`, `/api/analyze/image`, `/api/analyze/url`)**
   - Paste suspicious messages, upload PNG/JPG/JPEG/WebP screenshots (up to 5 MB), or check unfamiliar `http://` / `https://` website links.
2. **Hybrid Social-Engineering Engine (`ruko_rules_engine.py` + Schema-Validated AI)**
   - Detects 7 manipulation tactic families (Authority Impersonation, Fear & Intimidation, Artificial Urgency, Financial Pressure, Secrecy & Isolation, Trust Exploitation, Suspicious Requests) across English, Hindi, Tamil, Hinglish, and Tanglish, always quoting exact matched evidence phrases.
3. **Screenshot OCR & Verification (`ocrService.ts` / `pytesseract`)**
   - Validates binary image integrity and resolution, extracts text without fabricating output, deletes temporary image files after processing, and asks for a clearer screenshot or manual paste if unreadable.
4. **URL Structure & Threat Intelligence Check**
   - Blocks SSRF/private/loopback targets, inspects domain anomalies (punycode, IP-literal hosts, impersonation keywords, URL shorteners), and optionally queries Google Safe Browsing Lookup v4 strictly from the server.
5. **Adaptive Situation Assessment & Actionable Safety Guidance**
   - Asks up to 3 targeted follow-up questions (`Yes` / `No` / `Not sure`) and generates prioritized guidance across 5 risk categories (money lost, credentials shared, remote-access/APK risk, contact without loss, or preventive verification), localized in **English**, **Hindi**, and **Tamil**.

---

## 3. Tech Stack

- **Frontend:** React 19, TypeScript, Vite 8, Tailwind CSS v4, Lucide icons (`src/`)
- **Primary Full-Stack Runtime (Port 3000):** Express (`server.ts`, `server/routes/api.ts`), Node built-in SQLite (`node:sqlite`), Tesseract.js (`eng`, `hin`, `tam`), Python 3 deterministic rules engine (`server/python/ruko_rules_engine.py`), and optional `@google/genai`
- **Standalone Python Backend (Render / FastAPI):** FastAPI, Uvicorn, Pydantic v2, SQLite (`sqlite3`), Pillow + `pytesseract`, `httpx`, `google-genai` (`server/python/fastapi_app.py`)

---

## 4. System Architecture

```text
[React 19 + Vite UI (src/)]
   ├── Same-origin (/api/*) in Express OR VITE_API_BASE_URL -> FastAPI
   ▼
[Backend API Layer (Express server/routes/api.ts OR FastAPI fastapi_app.py)]
   ├── Security Controls: CORS allowlist, security headers, rate limiter, input validation
   ├── Credential Masking & Prompt-Injection Detection
   ├── Python Deterministic Rules Engine (7 tactic families, EN/HI/TA/Hinglish/Tanglish)
   ├── Screenshot OCR Pipeline (binary validation -> OCR -> temp file cleanup)
   ├── URL Checker (SSRF guard + structural flags + Google Safe Browsing v4)
   ├── Schema-Validated AI Contextualizer & Output Safety Guard (GEMINI_API_KEY)
   └── SQLite Session Store (24h TTL expiry, opt-in full-text storage, DELETE /api/analyses/:id)
```

---

## 5. Folder Structure

```text
.
├── docs/
│   ├── API_REFERENCE.md              # Endpoint contracts & error codes
│   └── SECURITY_AND_QA_AUDIT.md      # Security audit, evaluation metrics & handover report
├── server/
│   ├── config/env.ts                 # Environment loading, CORS & TTL config
│   ├── db/sqlite.ts                  # Parameterized SQLite schema, TTL purge & delete helper
│   ├── evaluation/
│   │   └── run_evaluation.ts         # Labelled dataset & 7-scenario quantitative test runner
│   ├── middleware/security.ts        # CORS allowlist, headers & sliding-window rate limiter
│   ├── python/
│   │   ├── fastapi_app.py            # Standalone Python FastAPI backend
│   │   ├── requirements.txt          # Python dependencies for FastAPI/Render
│   │   ├── ruko_rules_engine.py      # Deterministic social-engineering rules engine
│   │   └── test_ruko_rules_engine.py # Python unit tests
│   └── services/                     # Orchestrator, AI guard, OCR, URL intel, assessment, guidance
├── src/
│   ├── components/                   # Design system, Hero, ProductRationaleSection, Modals
│   ├── pages/                        # ScamCheckerPage, AnalysisResultsPage, Assessment, Guidance
│   └── shared/                       # i18n (EN/HI/TA), shared types, apiUrl helper
├── .env.example                      # Safe environment variable template
├── render.yaml                       # Render deployment blueprint (FastAPI backend)
├── server.ts                         # Express + Vite TypeScript entry point
└── vercel.json                       # Vercel deployment config (React SPA)
```

---

## 6. Installation Instructions

**Prerequisites:** Node.js `22+`, Python `3.11+`, and npm (or Bun).

```bash
git clone <your-repo-url>
cd ruko
npm install
```

For standalone Python FastAPI mode (install system `tesseract-ocr`, `tesseract-ocr-hin`, `tesseract-ocr-tam` for native OCR):

```bash
pip install -r server/python/requirements.txt
```

---

## 7. Frontend Startup Instructions

In single-origin local development, Express serves the Vite frontend automatically on port `3000`. To build or preview the standalone React frontend for split Vercel deployment:

```bash
# Development (served through Express + Vite middleware)
npm run dev

# Production frontend static build (outputs to dist/)
npm run build
npm run preview
```

---

## 8. Backend Startup Instructions

**Option A — Full-Stack Express + TypeScript (Primary local/AI Studio runtime, port `3000`):**
```bash
npm run dev
# Or production after `npm run build`:
NODE_ENV=production node server.ts
```

**Option B — Standalone Python FastAPI Backend (port `8000` / Render `$PORT`):**
```bash
uvicorn server.python.fastapi_app:app --host 0.0.0.0 --port 8000
```

---

## 9. Environment Setup

Copy `.env.example` to `.env` and fill in values as required (never commit `.env` or real API keys):

| Variable | Required | Default | Description |
| --- | --- | --- | --- |
| `GEMINI_API_KEY` | Optional | `""` | Server-side key for contextual explanations and multimodal OCR verification. Deterministic rules still work when unset. |
| `URL_INTEL_API_KEY` | Optional | `""` | Server-side Google Safe Browsing v4 API key for URL threat lookups. |
| `APP_URL` | Recommended | `http://localhost:3000` | Public frontend origin added to backend CORS allowlist. |
| `RUKO_CORS_ORIGINS` | Optional | `""` | Comma-separated extra allowed CORS origins (e.g. `https://ruko.vercel.app`). |
| `VITE_API_BASE_URL` | Split Deploy | `""` | Leave blank for same-origin Express; set to Render backend URL (`https://...onrender.com`) on Vercel. |
| `RUKO_DB_PATH` | Optional | `./data/ruko.sqlite` | SQLite path for Node Express server. |
| `RUKO_PYTHON_DB_PATH` | Optional | `./data/ruko-python.sqlite` | SQLite path for standalone FastAPI backend. |
| `RUKO_SESSION_TTL_HOURS` | Optional | `24` | Session/analysis retention hours (`1`–`168`) before automatic purge. |

---

## 10. API Endpoints Overview

| Method | Path | Purpose |
| --- | --- | --- |
| `GET` | `/health` (or `/api/health`) | Readiness check, SQLite status, and capability flags |
| `POST` | `/api/analyze/text` | Analyze pasted SMS/WhatsApp/email (`text`, `language`, `storeMessageConsent`) |
| `POST` | `/api/analyze/image` (alias `/api/analyze/screenshot`) | Upload PNG/JPG/JPEG/WebP screenshot (`<= 5 MB`) for OCR + analysis |
| `POST` | `/api/analyze/url` | Structural, SSRF, and threat-intelligence check on `http://`/`https://` URLs |
| `GET` | `/api/analyses/:id` | Retrieve non-expired stored analysis record |
| `DELETE` | `/api/analyses/:id` | Immediately delete stored submission, analysis, and assessment data |
| `POST` | `/api/assessment/questions` | Fetch adaptive follow-up questions (up to 3 total) |
| `POST` | `/api/assessment/answers` | Submit situation answers and generate safety guidance |
| `GET` | `/api/assessment/:sessionId/guidance` | Retrieve guidance for a session/assessment (`?lang=en\|hi\|ta`) |

Full request/response schemas and error codes are documented in [`docs/API_REFERENCE.md`](./docs/API_REFERENCE.md).

---

## 11. Database Setup

RUKO uses embedded SQLite with zero external database server setup:
- Tables (`submissions`, `analyses`, `situation_assessments`) initialize automatically at server startup.
- Expired rows (`expires_at <= now`) are automatically purged on write/read operations.
- Full submitted text/OCR content is **not stored** unless `storeMessageConsent` is explicitly `true`.
- Users can trigger immediate deletion via `DELETE /api/analyses/:id` or the **Delete saved record** button on the Results page.

---

## 12. Testing Instructions

```bash
# 1. Python deterministic rules engine unit tests
python3 -m unittest discover -s server/python -p "test_*.py" -v

# 2. Backend TypeScript security, OCR, URL, assessment, and guidance tests
npx tsx --test server/services/analysisGuard.test.ts server/services/assessmentAndGuidance.test.ts server/services/ocrAndUrlSecurity.test.ts

# 3. Quantitative evaluation dataset & 7-scenario QA suite
npx tsx server/evaluation/run_evaluation.ts

# 4. TypeScript validation & production frontend bundle
npm run lint
npm run build
```

---

## 13. Deployment Notes (Vercel + Render)

1. **Backend on Render (FastAPI via `render.yaml`)**:
   - Create a new Render Web Service or Blueprint pointing to this repository (`render.yaml`).
   - Add secret env vars in Render Dashboard: `GEMINI_API_KEY` (optional), `URL_INTEL_API_KEY` (optional), `APP_URL=https://<your-vercel-domain>`, `RUKO_CORS_ORIGINS=https://<your-vercel-domain>`.
   - Note: Render's default Python buildpack does not ship system `tesseract-ocr` apt packages unless deployed with a custom Dockerfile installing `tesseract-ocr`, `tesseract-ocr-hin`, and `tesseract-ocr-tam` (without native Tesseract or `GEMINI_API_KEY`, screenshot OCR falls back cleanly with an honest `ocr_failed` guidance response).
   - Alternatively, to deploy the Node Express + `tesseract.js` backend on Render, set Build Command `npm install && npm run build` and Start Command `NODE_ENV=production npx tsx server.ts` (`healthCheckPath: /health`).
2. **Frontend on Vercel (`vercel.json`)**:
   - Import the repository in Vercel (`Framework Preset: Vite`, Build Command `npm run build`, Output Directory `dist`).
   - Set environment variable `VITE_API_BASE_URL=https://<your-render-service>.onrender.com` (no trailing slash).
   - Update `RUKO_CORS_ORIGINS` on Render with the assigned `https://*.vercel.app` URL so cross-origin `POST`/`GET`/`DELETE` requests pass CORS.

---

## 14. Known Limitations

- **No Guaranteed-Safe Verdict:** RUKO detects documented manipulation tactics and structural/reputation signals; absence of flags never proves a message or website is authentic.
- **Multilingual & Code-Mixed Coverage:** Primary UI and guidance support English, Hindi, and Tamil. Romanised Hinglish and Tanglish coverage relies on deterministic keyword patterns plus optional AI interpretation when `GEMINI_API_KEY` is configured.
- **OCR Image Quality Dependency:** Heavily blurred, cropped, watermarked, or low-resolution screenshots can fail OCR extraction (`no_readable_text`), prompting manual text pasting instead of guessing.
- **External API Availability:** If `GEMINI_API_KEY` or `URL_INTEL_API_KEY` is unset or rate-limited, RUKO falls back gracefully to local deterministic rules and structural URL checks with clear limitation notices.

---

## 15. Privacy & Security Considerations

- **No Client-Exposed Secrets:** `GEMINI_API_KEY` and `URL_INTEL_API_KEY` are read solely by backend services.
- **Credential Hygiene:** Prompts warn users never to enter OTPs, UPI PINs, banking passwords, or CVVs; server-side redaction masks sensitive digit sequences before persistence or logging.
- **AI Safety Guardrails:** Submitted text is wrapped as untrusted data inside `<untrusted_submission>` tags, prompt-injection patterns are flagged, and AI outputs are strictly schema-validated and filtered against unsafe claims (requesting credentials, claiming 100% safety, or claiming to contact police/banks).
- **Short Retention & Immediate Deletion:** Temporary OCR images are deleted immediately in `finally` blocks, SQLite records expire after `RUKO_SESSION_TTL_HOURS` (default 24h), and `DELETE /api/analyses/:id` erases a record on demand.
