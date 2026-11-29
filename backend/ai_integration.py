
"""Connect SmartShield backend to the trained ML detection engine."""

from typing import Any

from ml_model.analyze_message import analyze_message
from ml_model.url_detector import analyze_url

VALID_CATEGORIES = ("Safe", "Suspicious", "Potentially Fraudulent")
USING_DETECTOR_MODULE = True


def _normalize_result(raw: dict[str, Any]) -> dict[str, Any]:
    category = raw.get("category", "Suspicious")

    if category == "Low Risk":
        category = "Safe"

    if category not in VALID_CATEGORIES:
        category = "Suspicious"

    risk_score = max(0, min(100, int(raw.get("risk_score", 50))))

    reasons = raw.get("reasons") or []

    # URL detector returns indicators rather than a reasons list.
    if not reasons and raw.get("indicators"):
        reasons = [
            item.get("reason", "")
            for item in raw["indicators"]
            if item.get("reason")
        ]

    recommendation = {
        "Safe": "No major red flags detected. Still verify unexpected messages.",
        "Suspicious": "Be cautious. Verify the sender and links independently.",
        "Potentially Fraudulent": (
            "Do not click suspicious links or share OTPs, passwords, "
            "or banking details. Verify through official channels."
        ),
    }[category]

    return {
        "category": category,
        "risk_score": risk_score,
        "reasons": [str(item) for item in reasons],
        "recommendation": recommendation,
    }


def run_analysis(content: str, input_type: str) -> dict[str, Any]:
    """Run the trained ML engine for the requested input type."""

    if input_type == "url":
        raw = analyze_url(content)

    elif input_type in ("text", "sms", "email"):
        raw = analyze_message(content)

    elif input_type == "phone":
        raise ValueError(
            "Phone-number reputation analysis is not configured yet."
        )

    else:
        raise ValueError(f"Unsupported input type: {input_type}")

    return _normalize_result(raw)
