#!/usr/bin/env python3
"""
RUKO Standalone FastAPI Backend Module.

Implements the RUKO social-engineering analysis, Tesseract OCR screenshot processing,
external URL threat-intelligence lookup, adaptive situation assessment, and safety
guidance API with Pydantic validation, SQLite TTL persistence, CORS, and rate limiting.

Run standalone in Python environments with dependencies from requirements.txt:
    uvicorn server.python.fastapi_app:app --host 0.0.0.0 --port 8000
"""

from __future__ import annotations

import contextlib
import ipaddress
import json
import os
import re
import sqlite3
import tempfile
import time
import uuid
from collections import defaultdict
from datetime import datetime, timedelta, timezone
from pathlib import Path
from typing import Any, Dict, List, Literal, Optional
from urllib.parse import urlparse

import httpx
from fastapi import FastAPI, File, Form, HTTPException, Request, Response, UploadFile
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field, field_validator

from .ruko_rules_engine import evaluate_message

try:
    from PIL import Image, ImageOps, UnidentifiedImageError
    import pytesseract
except ImportError:  # pragma: no cover - optional when running Express primary runtime
    Image = None  # type: ignore[assignment]
    ImageOps = None  # type: ignore[assignment]
    UnidentifiedImageError = Exception  # type: ignore[assignment,misc]
    pytesseract = None  # type: ignore[assignment]


SUPPORTED_LANGUAGES = {"en", "hi", "ta"}
ALLOWED_IMAGE_MIMES = {"image/png", "image/jpeg", "image/jpg", "image/webp"}
MAX_IMAGE_BYTES = 5 * 1024 * 1024
SESSION_TTL_HOURS = max(1, min(168, int(os.getenv("RUKO_SESSION_TTL_HOURS", "24"))))
DB_PATH = os.getenv("RUKO_PYTHON_DB_PATH", os.path.join(os.getcwd(), "data", "ruko-python.sqlite"))
URL_INTEL_API_KEY = os.getenv("URL_INTEL_API_KEY", "").strip()
GEMINI_API_KEY = os.getenv("GEMINI_API_KEY", "").strip()


def _allowed_origins() -> List[str]:
    origins = ["http://localhost:3000", "http://127.0.0.1:3000"]
    for env_key in ("APP_URL", "RUKO_CORS_ORIGINS"):
        raw = os.getenv(env_key, "")
        for part in raw.split(","):
            cleaned = part.strip().rstrip("/")
            if cleaned and cleaned not in origins:
                origins.append(cleaned)
    return origins


def _utc_now() -> datetime:
    return datetime.now(timezone.utc)


def _iso_now() -> str:
    return _utc_now().isoformat()


def _iso_expiry() -> str:
    return (_utc_now() + timedelta(hours=SESSION_TTL_HOURS)).isoformat()


def mask_sensitive_credentials(text: str) -> Dict[str, Any]:
    redacted = text
    matched: List[str] = []

    patterns = [
        ("OTP / PIN", re.compile(r"\b(?:otp|pin|cvv|mpin|upi\s*pin)\s*(?:is|:|-|=)?\s*\d{4,8}\b", re.IGNORECASE)),
        ("Card Number", re.compile(r"\b(?:\d[ -]*?){13,16}\b")),
        ("Aadhaar Number", re.compile(r"\b\d{4}[\s-]?\d{4}[\s-]?\d{4}\b")),
    ]
    for label, rx in patterns:
        if rx.search(redacted):
            matched.append(label)
            redacted = rx.sub(f"[REDACTED-{label.split()[0].upper()}]", redacted)

    return {
        "redacted_text": redacted,
        "matched_kinds": matched,
        "warning": (
            "Detected credential-like digits were automatically masked. Never share OTPs, UPI PINs, or passwords."
            if matched
            else None
        ),
    }


def is_private_or_local_host(hostname: str) -> bool:
    host = hostname.strip().lower()
    if host in {"localhost", "127.0.0.1", "::1", "0.0.0.0"} or host.endswith((".local", ".internal")):
        return True
    try:
        ip = ipaddress.ip_address(host)
        return ip.is_private or ip.is_loopback or ip.is_link_local or ip.is_reserved or ip.is_multicast
    except ValueError:
        return False


def validate_external_url(raw_url: str) -> urlparse:
    cleaned = raw_url.strip()
    if not cleaned or len(cleaned) > 2048:
        raise HTTPException(status_code=400, detail={"errorCode": "invalid_url", "error": "Provide a valid URL (max 2048 characters)."})
    parsed = urlparse(cleaned)
    if parsed.scheme not in {"http", "https"} or not parsed.hostname:
        raise HTTPException(status_code=400, detail={"errorCode": "invalid_url", "error": "Only complete http:// and https:// URLs are supported."})
    if is_private_or_local_host(parsed.hostname):
        raise HTTPException(status_code=400, detail={"errorCode": "invalid_url", "error": "Local or private-network URLs cannot be inspected."})
    return parsed


def inspect_url_heuristics(raw_url: str) -> Dict[str, Any]:
    parsed = validate_external_url(raw_url)
    host = (parsed.hostname or "").lower()
    flags: List[str] = []

    if parsed.scheme == "http":
        flags.append("Unencrypted http:// transport (lacks TLS encryption)")
    try:
        ipaddress.ip_address(host)
        flags.append("Direct IP address host instead of a domain name")
    except ValueError:
        pass
    if "xn--" in host:
        flags.append("Punycode (xn--) internationalized domain")
    if "@" in parsed.netloc:
        flags.append("Contains @ credential syntax disguising destination host")
    if host in {"bit.ly", "tinyurl.com", "t.co", "rb.gy", "cutt.ly", "is.gd", "shorturl.at", "ow.ly"}:
        flags.append("Uses a public URL shortener")
    for tld in (".xyz", ".top", ".click", ".link", ".tk", ".ml", ".ga", ".cf", ".gq", ".icu"):
        if host.endswith(tld):
            flags.append(f"Uses high-abuse top-level domain ({tld})")
            break
    for token in ("sbi", "hdfc", "icici", "axis", "paytm", "phonepe", "npci", "uidai", "rbi", "trai"):
        if token in host and not host.endswith((".gov.in", ".nic.in", ".sbi.co.in", ".hdfcbank.com", ".icicibank.com")):
            flags.append(f'Domain contains "{token}" outside a primary official suffix')
            break
    return {"parsed": parsed, "host": host, "flags": flags}


async def inspect_url_with_threat_intel(raw_url: str) -> Dict[str, Any]:
    heuristics = inspect_url_heuristics(raw_url)
    parsed = heuristics["parsed"]
    flags: List[str] = list(heuristics["flags"])

    if not URL_INTEL_API_KEY:
        return {
            "url": parsed.geturl(),
            "normalizedHost": heuristics["host"],
            "scheme": parsed.scheme,
            "flags": flags,
            "threatStatus": "known_threat_indicator_found" if flags else "service_unavailable",
            "providerStatus": "heuristic_only",
            "note": "No live threat-intelligence API key is configured; structural checks ran locally. Absence of indicators never guarantees safety.",
        }

    endpoint = f"https://safebrowsing.googleapis.com/v4/threatMatches:find?key={URL_INTEL_API_KEY}"
    body = {
        "client": {"clientId": "ruko-python-backend", "clientVersion": "1.0.0"},
        "threatInfo": {
            "threatTypes": ["MALWARE", "SOCIAL_ENGINEERING", "UNWANTED_SOFTWARE"],
            "platformTypes": ["ANY_PLATFORM"],
            "threatEntryTypes": ["URL"],
            "threatEntries": [{"url": parsed.geturl()}],
        },
    }
    try:
        async with httpx.AsyncClient(timeout=5.0) as client:
            resp = await client.post(endpoint, json=body)
        if resp.status_code == 429 or resp.status_code >= 400:
            return {
                "url": parsed.geturl(),
                "normalizedHost": heuristics["host"],
                "scheme": parsed.scheme,
                "flags": flags,
                "threatStatus": "known_threat_indicator_found" if flags else "service_unavailable",
                "providerStatus": "heuristic_only",
                "note": "Threat-intelligence provider unavailable or rate-limited; structural checks ran locally.",
            }
        matches = resp.json().get("matches") or []
        if matches:
            labels = sorted({m.get("threatType", "THREAT_MATCH") for m in matches})
            flags.insert(0, f"External threat-intelligence match: {', '.join(labels)}")
            return {
                "url": parsed.geturl(),
                "normalizedHost": heuristics["host"],
                "scheme": parsed.scheme,
                "flags": flags,
                "threatStatus": "known_threat_indicator_found",
                "providerStatus": "provider_configured",
                "note": "External threat-intelligence flagged this URL. Do not visit or enter personal details.",
            }
        return {
            "url": parsed.geturl(),
            "normalizedHost": heuristics["host"],
            "scheme": parsed.scheme,
            "flags": flags,
            "threatStatus": "known_threat_indicator_found" if flags else "no_known_threat_indicator_found",
            "providerStatus": "provider_configured",
            "note": "Absence of a known threat indicator does not guarantee that this website is safe or legitimate.",
        }
    except Exception:
        return {
            "url": parsed.geturl(),
            "normalizedHost": heuristics["host"],
            "scheme": parsed.scheme,
            "flags": flags,
            "threatStatus": "known_threat_indicator_found" if flags else "service_unavailable",
            "providerStatus": "heuristic_only",
            "note": "Threat-intelligence service could not be reached; structural checks ran locally.",
        }


# --- SQLite Persistence Layer ---

def _connect_db() -> sqlite3.Connection:
    Path(DB_PATH).parent.mkdir(parents=True, exist_ok=True)
    conn = sqlite3.connect(DB_PATH, check_same_thread=False)
    conn.row_factory = sqlite3.Row
    conn.execute("PRAGMA journal_mode = WAL;")
    conn.execute("PRAGMA foreign_keys = ON;")
    return conn


def init_db() -> None:
    with _connect_db() as conn:
        conn.executescript(
            """
            CREATE TABLE IF NOT EXISTS sessions (
                id TEXT PRIMARY KEY,
                preferred_language TEXT NOT NULL,
                store_message_consent INTEGER NOT NULL DEFAULT 0,
                created_at TEXT NOT NULL,
                expires_at TEXT NOT NULL
            );
            CREATE TABLE IF NOT EXISTS analyses (
                id TEXT PRIMARY KEY,
                session_id TEXT NOT NULL,
                submission_type TEXT NOT NULL,
                risk_signal_level TEXT NOT NULL,
                summary TEXT NOT NULL,
                tactics_json TEXT NOT NULL,
                url_signals_json TEXT NOT NULL,
                submitted_content TEXT,
                created_at TEXT NOT NULL,
                expires_at TEXT NOT NULL,
                FOREIGN KEY (session_id) REFERENCES sessions(id) ON DELETE CASCADE
            );
            CREATE TABLE IF NOT EXISTS assessment_answers (
                id TEXT PRIMARY KEY,
                session_id TEXT NOT NULL,
                answers_json TEXT NOT NULL,
                inferred_stage TEXT NOT NULL,
                created_at TEXT NOT NULL,
                expires_at TEXT NOT NULL,
                FOREIGN KEY (session_id) REFERENCES sessions(id) ON DELETE CASCADE
            );
            CREATE TABLE IF NOT EXISTS guidance_records (
                id TEXT PRIMARY KEY,
                session_id TEXT NOT NULL,
                language TEXT NOT NULL,
                guidance_json TEXT NOT NULL,
                created_at TEXT NOT NULL,
                expires_at TEXT NOT NULL,
                FOREIGN KEY (session_id) REFERENCES sessions(id) ON DELETE CASCADE
            );
            """
        )
        now = _iso_now()
        conn.execute("DELETE FROM sessions WHERE expires_at <= ?", (now,))
        conn.commit()


# --- Pydantic Schemas ---

class TextAnalysisRequest(BaseModel):
    text: str = Field(..., min_length=6, max_length=8000)
    language: str = "en"
    storeMessageConsent: bool = False

    @field_validator("language")
    @classmethod
    def check_language(cls, v: str) -> str:
        code = v.strip().lower() or "en"
        if code not in SUPPORTED_LANGUAGES:
            raise ValueError("Unsupported language code; expected en, hi, or ta.")
        return code


class UrlAnalysisRequest(BaseModel):
    url: str = Field(..., min_length=4, max_length=2048)
    contextNote: str = Field(default="", max_length=1500)
    language: str = "en"
    storeMessageConsent: bool = False

    @field_validator("language")
    @classmethod
    def check_language(cls, v: str) -> str:
        code = v.strip().lower() or "en"
        if code not in SUPPORTED_LANGUAGES:
            raise ValueError("Unsupported language code; expected en, hi, or ta.")
        return code


class AnswerRecordModel(BaseModel):
    questionId: str = Field(..., max_length=60)
    questionPrompt: str = Field(default="", max_length=300)
    signalRole: Literal[
        "money_transferred",
        "credentials_shared",
        "link_clicked",
        "active_pressure",
        "channel_or_threat",
    ]
    answer: Literal["yes", "no", "not_sure"]


class AssessmentQuestionRequest(BaseModel):
    sessionId: Optional[str] = Field(default=None, max_length=100)
    analysisId: Optional[str] = Field(default=None, max_length=100)
    language: str = "en"
    answers: List[AnswerRecordModel] = Field(default_factory=list, max_length=3)


class AssessmentAnswersRequest(BaseModel):
    sessionId: Optional[str] = Field(default=None, max_length=100)
    analysisId: Optional[str] = Field(default=None, max_length=100)
    language: str = "en"
    answers: List[AnswerRecordModel] = Field(..., min_length=1, max_length=3)


# --- Rate Limiting ---

_rate_buckets: Dict[str, List[float]] = defaultdict(list)


def enforce_rate_limit(request: Request, max_requests: int = 40, window_sec: int = 60) -> None:
    client_ip = request.headers.get("x-forwarded-for", "").split(",")[0].strip() or (
        request.client.host if request.client else "unknown"
    )
    key = f"{request.url.path}:{client_ip}"
    now = time.monotonic()
    recent = [ts for ts in _rate_buckets[key] if now - ts < window_sec]
    if len(recent) >= max_requests:
        raise HTTPException(
            status_code=429,
            detail={"errorCode": "rate_limited", "error": "Too many requests. Please wait before trying again."},
            headers={"Retry-After": str(window_sec)},
        )
    recent.append(now)
    _rate_buckets[key] = recent


# --- FastAPI Application ---

app = FastAPI(title="RUKO Python Safety API", version="1.0.0")
app.add_middleware(
    CORSMiddleware,
    allow_origins=_allowed_origins(),
    allow_credentials=False,
    allow_methods=["GET", "POST", "OPTIONS"],
    allow_headers=["Content-Type"],
)


@app.middleware("http")
async def security_headers_middleware(request: Request, call_next: Any) -> Response:
    response = await call_next(request)
    response.headers["X-Content-Type-Options"] = "nosniff"
    response.headers["Referrer-Policy"] = "strict-origin-when-cross-origin"
    return response


@app.on_event("startup")
def on_startup() -> None:
    init_db()


def _persist_analysis(
    session_id: str,
    submission_type: str,
    language: str,
    consent: bool,
    sanitized_content: str,
    result_payload: Dict[str, Any],
) -> None:
    now = _iso_now()
    expires = _iso_expiry()
    stored_text = sanitized_content if consent else None
    with _connect_db() as conn:
        conn.execute(
            "INSERT OR IGNORE INTO sessions (id, preferred_language, store_message_consent, created_at, expires_at) VALUES (?, ?, ?, ?, ?)",
            (session_id, language, 1 if consent else 0, now, expires),
        )
        conn.execute(
            """
            INSERT INTO analyses (id, session_id, submission_type, risk_signal_level, summary, tactics_json, url_signals_json, submitted_content, created_at, expires_at)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
            """,
            (
                session_id,
                session_id,
                submission_type,
                result_payload["riskSignalLevel"],
                result_payload["summary"],
                json.dumps(result_payload["tactics"]),
                json.dumps(result_payload["urlSignals"]),
                stored_text,
                now,
                expires,
            ),
        )
        conn.commit()


@app.get("/health")
@app.get("/api/health")
def health() -> Dict[str, Any]:
    init_db()
    return {
        "status": "ok",
        "database": "connected",
        "capabilities": {
            "textAnalysis": True,
            "deterministicRules": True,
            "pythonRuleEngine": True,
            "aiExplanationConfigured": bool(GEMINI_API_KEY),
            "urlHeuristicChecks": True,
            "urlThreatProviderConfigured": bool(URL_INTEL_API_KEY),
            "screenshotOcrReady": pytesseract is not None and Image is not None,
            "situationAssessmentReady": True,
        },
    }


@app.post("/api/analyze/text")
async def analyze_text(req: Request, body: TextAnalysisRequest) -> Dict[str, Any]:
    enforce_rate_limit(req)
    guard = mask_sensitive_credentials(body.text.strip())
    urls = re.findall(r"https?://[^\s<>\"']+", guard["redacted_text"], re.IGNORECASE)[:5]
    url_signals = []
    for u in urls:
        try:
            url_signals.append(await inspect_url_with_threat_intel(u))
        except HTTPException:
            url_signals.append(
                {
                    "url": u,
                    "normalizedHost": u,
                    "scheme": "unknown",
                    "flags": [],
                    "threatStatus": "could_not_be_checked",
                    "providerStatus": "heuristic_only",
                    "note": "URL could not be inspected structurally.",
                }
            )

    rules_out = evaluate_message(
        {
            "text": guard["redacted_text"],
            "url_flags": [f for sig in url_signals for f in sig["flags"]],
            "credential_kinds": guard["matched_kinds"],
        }
    )
    session_id = str(uuid.uuid4())
    result = {
        "analysisId": session_id,
        "submissionId": session_id,
        "submissionType": "text",
        "language": body.language,
        "status": "completed",
        "riskSignalLevel": rules_out["assessment_level"],
        "summary": rules_out["reason"],
        "tactics": rules_out["tactics"],
        "highRiskRequests": rules_out["high_risk_requests"],
        "suspiciousCombinations": rules_out["suspicious_combinations"],
        "promptInjectionDetected": rules_out["prompt_injection_detected"],
        "urlSignals": url_signals,
        "submittedContent": guard["redacted_text"],
        "credentialWarning": guard["warning"],
        "limitations": [
            "Automated checks cannot verify sender identity or guarantee safety.",
        ],
        "uncertaintyNote": "RUKO is an educational second-opinion tool. Verify unexpected messages independently.",
        "aiStatus": "unavailable",
        "ruleEngine": "python",
        "createdAt": _iso_now(),
    }
    _persist_analysis(session_id, "text", body.language, body.storeMessageConsent, guard["redacted_text"], result)
    return result


@app.post("/api/analyze/image")
@app.post("/api/analyze/screenshot")
async def analyze_image(
    req: Request,
    image: Optional[UploadFile] = File(default=None),
    screenshot: Optional[UploadFile] = File(default=None),
    language: str = Form(default="en"),
    storeMessageConsent: bool = Form(default=False),
) -> Dict[str, Any]:
    enforce_rate_limit(req)
    lang = language.strip().lower() or "en"
    if lang not in SUPPORTED_LANGUAGES:
        raise HTTPException(
            status_code=400,
            detail={"errorCode": "unsupported_language", "error": "Unsupported language code. Use en, hi, or ta."},
        )

    upload = image or screenshot
    if upload is None:
        raise HTTPException(status_code=400, detail={"errorCode": "empty_image", "error": "Upload an image file."})
    if (upload.content_type or "").lower() not in ALLOWED_IMAGE_MIMES:
        raise HTTPException(
            status_code=400,
            detail={"errorCode": "unsupported_file", "error": "Accepted formats: PNG, JPG, JPEG, WebP."},
        )

    raw_bytes = await upload.read()
    if not raw_bytes:
        raise HTTPException(status_code=400, detail={"errorCode": "empty_image", "error": "Uploaded image is empty."})
    if len(raw_bytes) > MAX_IMAGE_BYTES:
        raise HTTPException(status_code=400, detail={"errorCode": "file_too_large", "error": "Screenshot exceeds 5 MB limit."})

    if Image is None or pytesseract is None:
        raise HTTPException(
            status_code=503,
            detail={"errorCode": "ocr_failed", "error": "Pillow and pytesseract are required in this Python environment."},
        )

    temp_path: Optional[str] = None
    try:
        with tempfile.NamedTemporaryFile(delete=False, suffix=".png") as tmp:
            tmp.write(raw_bytes)
            temp_path = tmp.name

        try:
            with Image.open(temp_path) as img:
                img.verify()
            with Image.open(temp_path) as img:
                width, height = img.size
                notes: List[str] = []
                if width < 240 or height < 240:
                    notes.append(f"Low-resolution image detected ({width}x{height}px); small fonts may be unclear.")
                processed = ImageOps.grayscale(img)
                if width < 800:
                    processed = processed.resize((width * 2, height * 2))
                tess_lang = "eng+hin" if lang == "hi" else ("eng+tam" if lang == "ta" else "eng")
                try:
                    extracted = pytesseract.image_to_string(processed, lang=tess_lang).strip()
                except pytesseract.TesseractError:
                    notes.append(f"Regional pack ({tess_lang}) unavailable; fell back to English OCR.")
                    extracted = pytesseract.image_to_string(processed, lang="eng").strip()
        except (UnidentifiedImageError, OSError):
            raise HTTPException(
                status_code=422,
                detail={"errorCode": "invalid_image", "error": "Corrupt or unreadable image file."},
            )
    finally:
        if temp_path and os.path.exists(temp_path):
            with contextlib.suppress(OSError):
                os.unlink(temp_path)

    if len(re.findall(r"[\w]{2,}", extracted)) < 2:
        raise HTTPException(
            status_code=422,
            detail={
                "errorCode": "no_readable_text",
                "error": "No readable text was extracted. Please upload a clearer screenshot or paste the message manually.",
            },
        )

    guard = mask_sensitive_credentials(extracted)
    rules_out = evaluate_message({"text": guard["redacted_text"], "url_flags": [], "credential_kinds": guard["matched_kinds"]})
    session_id = str(uuid.uuid4())
    analysis_payload = {
        "analysisId": session_id,
        "submissionId": session_id,
        "submissionType": "screenshot",
        "language": lang,
        "status": "completed",
        "riskSignalLevel": rules_out["assessment_level"],
        "summary": rules_out["reason"],
        "tactics": rules_out["tactics"],
        "highRiskRequests": rules_out["high_risk_requests"],
        "suspiciousCombinations": rules_out["suspicious_combinations"],
        "promptInjectionDetected": rules_out["prompt_injection_detected"],
        "urlSignals": [],
        "submittedContent": guard["redacted_text"],
        "extractedOcrText": guard["redacted_text"],
        "ocrSource": "tesseract_only",
        "limitations": ["OCR can misread stylized or low-res text; review the preview carefully.", *notes],
        "uncertaintyNote": "RUKO provides a second opinion on extracted screenshot text and does not guarantee safety.",
        "aiStatus": "unavailable",
        "ruleEngine": "python",
        "createdAt": _iso_now(),
        "ocrStatus": "completed",
        "extractedText": guard["redacted_text"],
    }
    _persist_analysis(session_id, "screenshot", lang, storeMessageConsent, guard["redacted_text"], analysis_payload)
    analysis_payload["analysis"] = dict(analysis_payload)
    return analysis_payload


@app.post("/api/analyze/url")
async def analyze_url(req: Request, body: UrlAnalysisRequest) -> Dict[str, Any]:
    enforce_rate_limit(req)
    url_sig = await inspect_url_with_threat_intel(body.url)
    combined = body.url.strip() if not body.contextNote.strip() else f"{body.url.strip()}\n{body.contextNote.strip()}"
    rules_out = evaluate_message({"text": combined, "url_flags": url_sig["flags"], "credential_kinds": []})
    session_id = str(uuid.uuid4())
    result = {
        "analysisId": session_id,
        "submissionId": session_id,
        "submissionType": "url",
        "language": body.language,
        "status": "completed",
        "riskSignalLevel": rules_out["assessment_level"],
        "summary": url_sig["note"],
        "tactics": rules_out["tactics"],
        "highRiskRequests": rules_out["high_risk_requests"],
        "suspiciousCombinations": rules_out["suspicious_combinations"],
        "promptInjectionDetected": rules_out["prompt_injection_detected"],
        "urlSignals": [url_sig],
        "submittedContent": combined,
        "limitations": ["Absence of known threat indicators does not prove a URL is safe."],
        "uncertaintyNote": "Never enter OTPs, UPI PINs, or passwords on unfamiliar links.",
        "aiStatus": "unavailable",
        "ruleEngine": "python",
        "createdAt": _iso_now(),
    }
    _persist_analysis(session_id, "url", body.language, body.storeMessageConsent, combined, result)
    return result


@app.post("/api/assessment/questions")
def assessment_questions(body: AssessmentQuestionRequest) -> Dict[str, Any]:
    target_id = (body.sessionId or body.analysisId or "").strip()
    if not target_id:
        raise HTTPException(status_code=400, detail={"error": "sessionId or analysisId is required."})
    with _connect_db() as conn:
        row = conn.execute("SELECT id FROM analyses WHERE id = ? AND expires_at > ?", (target_id, _iso_now())).fetchone()
    if not row:
        raise HTTPException(status_code=404, detail={"error": "Analysis session not found or expired."})

    asked_ids = {a.questionId for a in body.answers}
    questions = [
        {
            "id": "q_money_sent",
            "questionId": "q_money_sent",
            "signalRole": "money_transferred",
            "prompt": "Have you already sent any money, UPI payment, or transfer?",
        },
        {
            "id": "q_creds_shared",
            "questionId": "q_creds_shared",
            "signalRole": "credentials_shared",
            "prompt": "Have you shared any OTP, UPI PIN, banking password, or screen-sharing access?",
        },
        {
            "id": "q_active_pressure",
            "questionId": "q_active_pressure",
            "signalRole": "active_pressure",
            "prompt": "Is the sender or caller still pressuring you on a live call or chat right now?",
        },
    ]
    remaining = [q for q in questions if q["id"] not in asked_ids]
    return {
        "scenario": "general_suspicious",
        "completed": len(body.answers) >= 3 or not remaining,
        "nextQuestion": None if len(body.answers) >= 3 or not remaining else remaining[0],
        "answeredCount": len(body.answers),
        "totalPlanned": 3,
    }


@app.post("/api/assessment/answers")
def assessment_answers(body: AssessmentAnswersRequest) -> Dict[str, Any]:
    target_id = (body.sessionId or body.analysisId or "").strip()
    if not target_id:
        raise HTTPException(status_code=400, detail={"error": "sessionId or analysisId is required."})

    money_yes = any(a.signalRole == "money_transferred" and a.answer == "yes" for a in body.answers)
    creds_yes = any(a.signalRole == "credentials_shared" and a.answer == "yes" for a in body.answers)
    pressure_yes = any(a.signalRole == "active_pressure" and a.answer == "yes" for a in body.answers)

    if money_yes:
        category = "D"
        stage = "money_already_sent"
        headline = "Money may have already been sent — act immediately via official channels"
    elif creds_yes:
        category = "E"
        stage = "credentials_or_access_shared"
        headline = "Sensitive credentials may have been shared — secure your accounts now"
    elif pressure_yes:
        category = "C"
        stage = "active_pressure_or_call"
        headline = "Break isolation right now and verify independently"
    else:
        category = "A"
        stage = "no_action_taken"
        headline = "No harmful action taken yet — stay cautious and verify safely"

    guidance = {
        "assessmentId": target_id,
        "analysisId": target_id,
        "language": body.language if body.language in SUPPORTED_LANGUAGES else "en",
        "classification": {
            "categoryCode": category,
            "category": category,
            "stage": stage,
            "headline": headline,
            "summary": "Guidance tailored from your Yes/No/Not sure answers.",
            "hasUncertainty": any(a.answer == "not_sure" for a in body.answers),
        },
        "officialResources": [
            {"id": "helpline_1930", "name": "National Cyber Crime Helpline", "contact": "1930", "url": "https://cybercrime.gov.in/"},
            {"id": "sanchar_saathi", "name": "Sanchar Saathi Chakshu", "url": "https://www.sancharsaathi.gov.in/"},
        ],
        "createdAt": _iso_now(),
    }

    now = _iso_now()
    expires = _iso_expiry()
    with _connect_db() as conn:
        conn.execute(
            "INSERT INTO assessment_answers (id, session_id, answers_json, inferred_stage, created_at, expires_at) VALUES (?, ?, ?, ?, ?, ?)",
            (str(uuid.uuid4()), target_id, json.dumps([a.model_dump() for a in body.answers]), stage, now, expires),
        )
        conn.execute(
            "INSERT INTO guidance_records (id, session_id, language, guidance_json, created_at, expires_at) VALUES (?, ?, ?, ?, ?, ?)",
            (str(uuid.uuid4()), target_id, guidance["language"], json.dumps(guidance), now, expires),
        )
        conn.commit()

    return guidance


@app.get("/api/assessment/{session_id}/guidance")
def get_guidance(session_id: str) -> Dict[str, Any]:
    with _connect_db() as conn:
        row = conn.execute(
            "SELECT guidance_json FROM guidance_records WHERE session_id = ? AND expires_at > ? ORDER BY created_at DESC LIMIT 1",
            (session_id.strip(), _iso_now()),
        ).fetchone()
    if not row:
        raise HTTPException(status_code=404, detail={"error": "Guidance record not found or expired."})
    return json.loads(row["guidance_json"])


@app.delete("/api/analyses/{session_id}")
def delete_analysis(session_id: str) -> Dict[str, Any]:
    cleaned = session_id.strip()
    with _connect_db() as conn:
        existing = conn.execute("SELECT id FROM sessions WHERE id = ?", (cleaned,)).fetchone()
        if not existing:
            raise HTTPException(status_code=404, detail={"error": "Analysis session not found or already deleted."})
        conn.execute("DELETE FROM sessions WHERE id = ?", (cleaned,))
        conn.commit()
    return {"deleted": True, "sessionId": cleaned}

