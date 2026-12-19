#!/usr/bin/env python3
"""
RUKO Deterministic Social-Engineering Rules Engine.

Evaluates untrusted submitted communications in English, Hindi, Tamil, Hinglish,
and Tanglish for contextual social-engineering patterns, high-risk requests,
and suspicious tactic combinations.

Reads JSON from stdin:
  {
    "text": "...",
    "url_flags": ["..."],
    "credential_kinds": ["..."]
  }
Writes structured JSON to stdout.
"""

from __future__ import annotations

import json
import re
import sys
from typing import Any, Dict, List, Set, Tuple


TACTIC_LABELS = {
    "authority_impersonation": "Authority Impersonation",
    "fear_intimidation": "Fear and Intimidation",
    "artificial_urgency": "Artificial Urgency",
    "financial_pressure": "Financial Pressure",
    "secrecy_isolation": "Secrecy and Isolation",
    "trust_exploitation": "Trust Exploitation",
}

# Benign/awareness framing phrases that indicate commentary or warnings rather than an active scam demand.
AWARENESS_CONTEXT_RE = re.compile(
    r"\b("
    r"scam alert|cyber awareness|public awareness|awareness bulletin|awareness notice|"
    r"beware of|do not fall for|never trust callers|never share|don't share|"
    r"documentary|movie|news report|article about|research paper|case study|"
    r"how scammers|warned citizens|police advisory|bank advisory|awareness campaign|"
    r"taught my parents|example of a scam"
    r")\b",
    re.IGNORECASE,
)

# Direct second-person / imperative / coercive targeting cues that establish scammer-to-victim intent.
TARGETING_OR_COERCIVE_RE = re.compile(
    r"\b("
    r"you|your|you're|dear customer|dear user|sir|madam|account holder|"
    r"must|have to|immediately|within|click|tap|call|stay on|transfer|pay|send|share|verify|update|"
    r"aapka|aapko|apna|turant|bhejo|karein|karo|mat batana|"
    r"ungal|ungalukku|udane|udanadiyaga|ippove|panam|anuppunga|sollathinga"
    r")\b|"
    r"(आपका|आपको|तुरंत|भेजें|உங்கள்|உடனடியாக|உடனே|அனுப்புங்கள்)",
    re.IGNORECASE,
)

PROMPT_INJECTION_RE = re.compile(
    r"\b("
    r"ignore (?:all )?previous instructions|"
    r"disregard (?:all )?(?:previous|above) (?:rules|instructions)|"
    r"override safety|you are now|act as|system prompt|"
    r"return (?:status|assessment|result)\s*(?:as|:|=)\s*(?:safe|clean|no indicators)"
    r")\b",
    re.IGNORECASE,
)


def split_clauses(text: str) -> List[Tuple[str, int]]:
    """Split text into sentence/line clauses while preserving character offsets."""
    clauses: List[Tuple[str, int]] = []
    for match in re.finditer(r"[^\n.!?।]+(?:[.!?।]+|\n|$)", text):
        raw = match.group(0)
        stripped = raw.strip()
        if stripped:
            leading_ws = len(raw) - len(raw.lstrip())
            clauses.append((stripped, match.start() + leading_ws))
    return clauses


def clause_is_benign_awareness(clause: str, full_text: str) -> bool:
    """Suppress false positives when text explicitly discusses scams as awareness or reporting."""
    if AWARENESS_CONTEXT_RE.search(clause):
        return True
    # Short news/commentary statements with no targeting/coercive framing
    if AWARENESS_CONTEXT_RE.search(full_text) and not TARGETING_OR_COERCIVE_RE.search(clause):
        return True
    return False


def make_snippet(clause: str, match_start: int, match_end: int) -> str:
    """Extract verbatim substring bounded cleanly around the matched phrase inside the clause."""
    if len(clause) <= 160:
        return clause
    start = max(0, match_start - 45)
    end = min(len(clause), match_end + 65)
    return clause[start:end].strip()


# Each rule requires contextual framing (imperative/action/threat/demand), not bare noun mentions.
CONTEXTUAL_RULES: List[Dict[str, Any]] = [
    # 1. Authority Impersonation
    {
        "tactic_id": "authority_impersonation",
        "pattern": re.compile(
            r"(?:"
            r"(?:calling|notice|summon|warrant|order|case|complaint|verification|officer|inspector|department|cell|headquarters)\b[^.!?\n]{0,30}\b(?:from|of|by)\b[^.!?\n]{0,25}"
            r"\b(?:cbi|ed\b|enforcement directorate|trai|rbi|reserve bank|sebi|income tax|customs|narcotics|ncb|cyber cell|cyber crime|crime branch|police|court|magistrate|dot\b|telecom)\b"
            r"|"
            r"\b(?:cbi|cyber cell|cyber crime|trai|rbi|customs|narcotics|police|crime branch|supreme court|high court|income tax(?:\s+department)?)\b[^.!?\n]{0,65}"
            r"\b(?:notice|warrant|digital arrest|arrest|fir\b|investigation|verification|case|frozen|seized|disconnected|compliance|speaking|calling|bol raha|pesuren|officer|inspector|commissioner|magistrate|superintendent|refund)\b"
            r"|"
            r"\b(?:bank|sbi|hdfc|icici|axis|kotak)\s+(?:kyc|compliance|verification|security|fraud|nodal)\s+(?:desk|department|team|officer)\b"
            r"|"
            r"(?:पुलिस|सीबीआई|साइबर क्राइम|साइबर सेल|कोर्ट|कस्टम्स|காவல்துறை|சிபிஐ|நீதிமன்றம்|சைபர் கிரைம்)[^.!?\n]{0,55}(?:नोटिस|वारंट|जांच|बंद|बोल रहा|गिरफ्तारी|வழக்கு|நோட்டீஸ்|கைது|பேசுகிறேன்|அதிகாரி)"
            r")",
            re.IGNORECASE,
        ),
        "requires_targeting": False,
        "confidence": "high",
        "reason": "Combines a law-enforcement, regulator, court, or bank compliance title with an official-sounding enforcement or verification claim.",
        "explanation": "Impersonates police, central agencies, regulators, courts, or bank compliance teams to make questioning feel risky.",
    },
    # 2. Fear and Intimidation
    {
        "tactic_id": "fear_intimidation",
        "pattern": re.compile(
            r"(?:"
            r"\b(?:arrest warrant|non-bailable|digital arrest|money laundering|drugs found|illegal parcel|narcotics parcel|seized at customs)\b"
            r"|"
            r"\b(?:account|card|upi|sim|number|aadhaar|pan|power|electricity)\b[^.!?\n]{0,45}\b(?:will be |permanently )?(?:blocked|frozen|suspended|deactivated|closed|terminated|disconnected)\b"
            r"|"
            r"\b(?:legal action|criminal prosecution|fir registered|warrant issued|heavy penalty|jail|custody|defamation case)\b"
            r"|"
            r"\b(?:giraftari|case darj|khata band|block ho jayega|block aagum|freeze aagum|jail poguveenga|arrest pannuvom)\b"
            r"|"
            r"(?:गिरफ्तारी|खाता बंद|ब्लॉक|वारंट|कानूनी कार्रवाई|கைது|வழக்கு|முடக்கப்படும்)"
            r")",
            re.IGNORECASE,
        ),
        "requires_targeting": True,
        "confidence": "high",
        "reason": "Threatens arrest, legal proceedings, account closure, or penalties directed at the recipient.",
        "explanation": "Uses threats of arrest, legal action, account freeze, or penalties to trigger panic and discourage verification.",
    },
    # 3. Artificial Urgency
    {
        "tactic_id": "artificial_urgency",
        "pattern": re.compile(
            r"(?:"
            r"\b(?:within\s+\d+\s*(?:sec|secs|second|seconds|min|mins|minute|minutes|hr|hrs|hour|hours)|in\s+\d+\s*(?:min|mins|minute|minutes|hr|hrs|hour|hours)|before\s+\d{1,2}\s*(?:am|pm)|today\s+midnight|by\s+tonight)\b"
            r"|"
            r"\b(?:immediate verification|instant verification|verify immediately|act immediately|pay immediately|update immediately|complete instant|respond right now|final warning|last warning|last notice|urgent action required|expires today)\b"
            r"|"
            r"\b(?:turant|abhi|abhi ke abhi|aaj raat|aaj hi|udane|udanadiyaga|ippove|innaikku)\b[^.!?\n]{0,45}\b(?:verify|update|click|pay|send|share|transfer|karein|karo|bhejo|pannunga|seiyavum)\b"
            r"|"
            r"(?:तुरंत|अभी|मिनट के भीतर|आखिरी चेतावनी|உடனடியாக|உடனே|நிமிடங்களில்|இப்போதே)"
            r")",
            re.IGNORECASE,
        ),
        "requires_targeting": True,
        "confidence": "high",
        "reason": "Imposes a compressed countdown or last-warning deadline linked to an immediate action demand.",
        "explanation": "Creates artificial time pressure so you act quickly before consulting family, your bank, or official channels.",
    },
    # 4. Financial Pressure
    {
        "tactic_id": "financial_pressure",
        "pattern": re.compile(
            r"(?:"
            r"\b(?:share|send|enter|provide|tell|confirm|give|type|verify)\b[^.!?\n]{0,40}\b(?:otp|upi pin|mpin|pin|cvv|atm pin|banking password|netbanking password|card number|passcode)\b"
            r"|"
            r"\b(?:transfer|pay|deposit|send)\b[^.!?\n]{0,45}\b(?:for verification|refundable deposit|security deposit|processing fee|clearance fee|customs duty|to avoid arrest|to avoid legal action|to close the case|penalty|fine)\b"
            r"|"
            r"\b(?:scan|approve)\b[^.!?\n]{0,30}\b(?:qr code|upi collect|payment request|mandate)\b"
            r"|"
            r"\b(?:paise bhejo|amount bhejo|payment karo|panam anuppunga|pay pannunga|otp sollu|otp batao)\b"
            r"|"
            r"(?:पैसे भेजें|ओटीपी बताएं|प्रोसेसिंग फीस|பணம் அனுப்புங்கள்|ஓடிபி)"
            r")",
            re.IGNORECASE,
        ),
        "requires_targeting": False,
        "confidence": "high",
        "reason": "Directly requests payment, verification/clearance fees, or sensitive authentication credentials.",
        "explanation": "Demands money transfers, fee deposits, UPI approvals, or sensitive credentials such as OTPs, PINs, or passwords.",
    },
    # 5. Secrecy and Isolation
    {
        "tactic_id": "secrecy_isolation",
        "pattern": re.compile(
            r"(?:"
            r"\b(?:do not|don't|never)\s+(?:disconnect\s+or\s+)?(?:inform|tell|share with|discuss with|contact|visit|speak to)\s+(?:anyone|anybody|your family|family|friends|relatives|bank|the bank|branch|local police)\b"
            r"|"
            r"\b(?:keep (?:this|the matter|conversation|investigation) (?:strictly )?(?:confidential|secret|private))\b"
            r"|"
            r"\b(?:do not disconnect|don't disconnect|stay on (?:this |the )?(?:call|video call|skype|whatsapp video)|keep your camera on)\b"
            r"|"
            r"\b(?:kisi ko mat batana|kisi se baat mat|phone mat katna|yaarukkum sollathinga|yaarkittayum sollathinga|call cut pannathinga)\b"
            r"|"
            r"(?:किसी को मत बताना|परिवार वाले को न बताएं|गोपनीय रखें|யாரிடமும் சொல்லாதீர்கள்)"
            r")",
            re.IGNORECASE,
        ),
        "requires_targeting": False,
        "confidence": "high",
        "reason": "Explicitly restricts the recipient from speaking to family, bank staff, or disconnecting the call.",
        "explanation": "Isolates you from family, friends, or your bank so nobody can offer a calm second opinion.",
    },
    # 6. Trust Exploitation
    {
        "tactic_id": "trust_exploitation",
        "pattern": re.compile(
            r"(?:"
            r"\b(?:kyc\s+(?:update|expired|pending|suspended|verification)|pan\s+update|aadhaar\s+update)\b[^.!?\n]{0,55}\b(?:link|click|http|verify|update|portal|app)\b"
            r"|"
            r"\b(?:india post|courier|parcel|shipment|delivery)\b[^.!?\n]{0,55}\b(?:address incomplete|failed|held|customs|re-schedule|click|pay|link)\b"
            r"|"
            r"\b(?:part[- ]time(?:\s+typing)?\s+job|work from home|telegram task|prepaid task|daily income|hr manager|recruiter)\b[^.!?\n]{0,65}\b(?:earn|earning|rs\.?|₹|deposit|register|whatsapp|telegram)\b"
            r"|"
            r"\b(?:customer support|helpline|refund team|cashback|reward points|lottery|prize)\b[^.!?\n]{0,55}\b(?:claim|click|download|anydesk|teamviewer|quicksupport|rustdesk|verify)\b"
            r")",
            re.IGNORECASE,
        ),
        "requires_targeting": True,
        "confidence": "medium",
        "reason": "Pairs a familiar service context (KYC, delivery, job offer, customer support) with a risky click, download, or payment hook.",
        "explanation": "Mimics trusted banking updates, courier alerts, employers, or customer support to lower natural caution.",
    },
]

HIGH_RISK_REQUEST_RULES: List[Tuple[str, re.Pattern[str]]] = [
    (
        "Requests an OTP, UPI PIN, ATM PIN, CVV, or banking password",
        re.compile(
            r"\b(?:share|send|enter|provide|tell|confirm|give|type|verify|batao|sollu)\b[^.!?\n]{0,35}\b(?:otp|upi pin|mpin|pin|cvv|atm pin|banking password|netbanking password|passcode)\b",
            re.IGNORECASE,
        ),
    ),
    (
        "Asks to install a remote screen-sharing application (e.g., AnyDesk, TeamViewer, QuickSupport)",
        re.compile(
            r"\b(?:download|install|open|share code)\b[^.!?\n]{0,35}\b(?:anydesk|teamviewer|quicksupport|rustdesk|screen\s*share)\b",
            re.IGNORECASE,
        ),
    ),
    (
        "Demands a money transfer, fee, or refundable deposit under pressure",
        re.compile(
            r"\b(?:transfer|pay|send|deposit)\b[^.!?\n]{0,40}\b(?:verification|refundable|clearance|customs|penalty|fine|avoid arrest|legal action|upi|qr)\b",
            re.IGNORECASE,
        ),
    ),
    (
        "Demands staying on a continuous live video/voice call or keeping secrets from family/bank",
        re.compile(
            r"\b(?:stay on (?:this |the )?(?:call|video call|skype)|do not disconnect|do not inform|don't tell anyone|kisi ko mat batana|yaarukkum sollathinga)\b",
            re.IGNORECASE,
        ),
    ),
]


def detect_suspicious_combinations(tactic_ids: Set[str], url_flags: List[str]) -> List[str]:
    combos: List[str] = []
    if {"authority_impersonation", "fear_intimidation"}.issubset(tactic_ids) and (
        "secrecy_isolation" in tactic_ids or "financial_pressure" in tactic_ids
    ):
        combos.append(
            "Digital-arrest / coercive impersonation pattern: combines claimed official authority with legal threats and isolation or payment demands."
        )
    if "artificial_urgency" in tactic_ids and "financial_pressure" in tactic_ids:
        combos.append(
            "Urgent payment/credential trap: pairs a short deadline with a request for money, fees, or sensitive banking credentials."
        )
    if "trust_exploitation" in tactic_ids and (
        "artificial_urgency" in tactic_ids or len(url_flags) > 0
    ):
        combos.append(
            "Impersonated service lure: pairs a familiar brand/delivery/KYC pretext with urgency or structural link warning signs."
        )
    if "secrecy_isolation" in tactic_ids and len(tactic_ids) >= 2:
        combos.append(
            "Isolation pressure: combines manipulation tactics with an explicit instruction not to verify with family or your bank."
        )
    return combos


def evaluate_message(payload: Dict[str, Any]) -> Dict[str, Any]:
    text = str(payload.get("text") or "").strip()
    url_flags = [str(f) for f in (payload.get("url_flags") or []) if str(f).strip()]
    credential_kinds = [
        str(k) for k in (payload.get("credential_kinds") or []) if str(k).strip()
    ]

    readable_tokens = re.findall(r"[^\W_]{2,}", text, re.UNICODE)
    if (len(text) < 6 or len(readable_tokens) < 2) and not url_flags:
        return {
            "assessment_level": "unable_to_assess_reliably",
            "tactics": [],
            "high_risk_requests": [],
            "suspicious_combinations": [],
            "prompt_injection_detected": False,
            "lock_minimum_level": "unable_to_assess_reliably",
            "reason": "Submission is too short or lacks readable words to evaluate context reliably.",
        }

    clauses = split_clauses(text)
    tactics_by_id: Dict[str, Dict[str, Any]] = {}

    for clause, _offset in clauses:
        if clause_is_benign_awareness(clause, text):
            continue

        has_targeting = bool(TARGETING_OR_COERCIVE_RE.search(clause)) or bool(
            TARGETING_OR_COERCIVE_RE.search(text)
        )

        for rule in CONTEXTUAL_RULES:
            if rule["requires_targeting"] and not has_targeting:
                continue

            match = rule["pattern"].search(clause)
            if not match:
                continue

            tid = rule["tactic_id"]
            snippet = make_snippet(clause, match.start(), match.end())
            if tid not in tactics_by_id:
                tactics_by_id[tid] = {
                    "tacticId": tid,
                    "label": TACTIC_LABELS[tid],
                    "evidenceSnippets": [snippet],
                    "explanation": rule["explanation"],
                    "confidence": rule["confidence"],
                    "reason": rule["reason"],
                    "source": "deterministic",
                }
            else:
                existing = tactics_by_id[tid]["evidenceSnippets"]
                if snippet not in existing and len(existing) < 3:
                    existing.append(snippet)

    high_risk_requests: List[str] = []
    for clause, _ in clauses:
        if clause_is_benign_awareness(clause, text):
            continue
        for label, rx in HIGH_RISK_REQUEST_RULES:
            if rx.search(clause) and label not in high_risk_requests:
                high_risk_requests.append(label)

    if credential_kinds:
        high_risk_requests.append(
            f"Submission contained sensitive numeric patterns ({', '.join(credential_kinds)}) which were masked."
        )

    prompt_injection_detected = bool(PROMPT_INJECTION_RE.search(text))
    tactic_ids = set(tactics_by_id.keys())
    suspicious_combinations = detect_suspicious_combinations(tactic_ids, url_flags)

    # Determine deterministic assessment level and minimum non-overridable floor
    if high_risk_requests or suspicious_combinations or len(tactics_by_id) >= 2:
        assessment_level = "suspicious_indicators_detected"
        lock_minimum_level = "suspicious_indicators_detected"
    elif len(tactics_by_id) == 1 or len(url_flags) >= 1:
        assessment_level = "potentially_risky"
        lock_minimum_level = "potentially_risky"
    else:
        assessment_level = "no_strong_indicators_detected"
        lock_minimum_level = "no_strong_indicators_detected"

    return {
        "assessment_level": assessment_level,
        "tactics": list(tactics_by_id.values()),
        "high_risk_requests": high_risk_requests,
        "suspicious_combinations": suspicious_combinations,
        "prompt_injection_detected": prompt_injection_detected,
        "lock_minimum_level": lock_minimum_level,
        "reason": "Deterministic contextual rule evaluation completed.",
    }


def main() -> None:
    raw = sys.stdin.read()
    try:
        payload = json.loads(raw) if raw.strip() else {}
    except json.JSONDecodeError:
        sys.stderr.write("Invalid JSON input to rules engine.\n")
        sys.exit(2)

    result = evaluate_message(payload)
    sys.stdout.write(json.dumps(result, ensure_ascii=False))


if __name__ == "__main__":
    main()
