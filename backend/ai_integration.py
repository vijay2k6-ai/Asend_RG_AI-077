"""AI detection module integration for ScamShield AI.

This module connects the FastAPI backend to the teammate's `detector.py`.
Expected interface in `detector.py`:
    - analyze_text(text: str) -> dict
    - analyze_url(url: str) -> dict

Each function should return a dict with:
    - category: "Safe" | "Suspicious" | "Potentially Fraudulent"
    - risk_score: int (0-100)
    - reasons: list[str]
    - recommendation: str

If `detector.py` is not present yet, a temporary development fallback is used
so the backend and frontend can be developed and tested end-to-end.
"""

from typing import Any
from urllib.parse import urlparse

VALID_CATEGORIES = ("Safe", "Suspicious", "Potentially Fraudulent")

try:
    from detector import analyze_text as _detector_analyze_text
    from detector import analyze_url as _detector_analyze_url

    USING_DETECTOR_MODULE = True
except ImportError:
    _detector_analyze_text = None
    _detector_analyze_url = None
    USING_DETECTOR_MODULE = False


def _fallback_analyze_text(text: str) -> dict[str, Any]:
    """TEMPORARY DEVELOPMENT FALLBACK (not an ML model).

    Used only until the AI teammate provides `detector.py`.
    """
    lowered = text.lower()
    reasons: list[str] = []
    score = 10

    urgency_terms = ("immediately", "urgent", "act now", "blocked", "suspended", "verify")
    sensitive_terms = ("kyc", "otp", "password", "pin", "bank account", "credit card", "ssn")
    lure_terms = ("won", "prize", "lottery", "free gift", "click here", "claim now")

    if any(term in lowered for term in urgency_terms):
        score += 35
        reasons.append("Urgent or threatening language detected (dev fallback rule)")
    if any(term in lowered for term in sensitive_terms):
        score += 35
        reasons.append("Request for sensitive account or identity details (dev fallback rule)")
    if any(term in lowered for term in lure_terms):
        score += 25
        reasons.append("Reward or click-bait lure phrasing detected (dev fallback rule)")
    if "http://" in lowered or "https://" in lowered:
        score += 15
        reasons.append("Embedded link found inside message text (dev fallback rule)")

    score = min(score, 95)

    if score >= 70:
        category = "Potentially Fraudulent"
        recommendation = (
            "Do not click any links or share personal/OTP details. "
            "Verify directly through the official website or app."
        )
    elif score >= 40:
        category = "Suspicious"
        recommendation = (
            "Treat this message with caution and independently verify the sender "
            "before taking any action."
        )
    else:
        category = "Safe"
        if not reasons:
            reasons.append("No obvious scam keywords detected (dev fallback rule)")
        recommendation = "No immediate red flags found, but always stay cautious with unsolicited messages."

    return {
        "category": category,
        "risk_score": score,
        "reasons": reasons,
        "recommendation": recommendation,
    }


def _fallback_analyze_url(url: str) -> dict[str, Any]:
    """TEMPORARY DEVELOPMENT FALLBACK (not an ML model).

    Used only until the AI teammate provides `detector.py`.
    """
    parsed = urlparse(url if "://" in url else f"http://{url}")
    host = (parsed.netloc or parsed.path).lower()
    full = url.lower()

    reasons: list[str] = []
    score = 10

    if parsed.scheme == "http":
        score += 20
        reasons.append("Uses unencrypted HTTP instead of HTTPS (dev fallback rule)")

    suspicious_keywords = ("login", "verify", "kyc", "secure", "update", "bank", "free", "bonus")
    if any(kw in full for kw in suspicious_keywords):
        score += 35
        reasons.append("Suspicious authentication or financial keywords in URL (dev fallback rule)")

    if "@" in url or host.count("-") >= 2 or host.count(".") >= 3:
        score += 25
        reasons.append("Unusual domain structure or obfuscation pattern (dev fallback rule)")

    shorteners = ("bit.ly", "tinyurl.com", "t.co", "goo.gl")
    if any(shortener in host for shortener in shorteners):
        score += 20
        reasons.append("Shortened URL hides the final destination (dev fallback rule)")

    score = min(score, 95)

    if score >= 70:
        category = "Potentially Fraudulent"
        recommendation = (
            "Do not open this URL or enter credentials. "
            "Navigate manually to the official website instead."
        )
    elif score >= 40:
        category = "Suspicious"
        recommendation = "Verify the domain owner carefully before visiting or signing in."
    else:
        category = "Safe"
        if not reasons:
            reasons.append("No obvious suspicious URL patterns detected (dev fallback rule)")
        recommendation = "URL appears normal, though you should still verify the domain before entering credentials."

    return {
        "category": category,
        "risk_score": score,
        "reasons": reasons,
        "recommendation": recommendation,
    }


def _normalize_result(raw: dict[str, Any]) -> dict[str, Any]:
    """Ensure the detector output matches the API contract."""
    category = raw.get("category", "Suspicious")
    if category not in VALID_CATEGORIES:
        category = "Suspicious"

    try:
        risk_score = int(raw.get("risk_score", 50))
    except (TypeError, ValueError):
        risk_score = 50
    risk_score = max(0, min(100, risk_score))

    reasons = raw.get("reasons") or []
    if isinstance(reasons, str):
        reasons = [reasons]
    reasons = [str(item) for item in reasons]

    recommendation = str(
        raw.get("recommendation")
        or "Verify the source through official channels before taking action."
    )

    return {
        "category": category,
        "risk_score": risk_score,
        "reasons": reasons,
        "recommendation": recommendation,
    }


def run_analysis(content: str, input_type: str) -> dict[str, Any]:
    """Route content to the appropriate detector."""

    if input_type == "url":
        raw = (
            _detector_analyze_url(content)
            if USING_DETECTOR_MODULE
            else _fallback_analyze_url(content)
        )

    elif input_type in ("text","sms", "email"):
        raw = (
            _detector_analyze_text(content)
            if USING_DETECTOR_MODULE
            else _fallback_analyze_text(content)
        )

    elif input_type == "phone":
        raise ValueError(
            "Phone-number reputation analysis is not configured yet."
        )

    else:
        raise ValueError(f"Unsupported input type: {input_type}")

    return _normalize_result(raw)
