

import joblib
from pathlib import Path

# Support both direct execution and package imports.
try:
    from .phrase_detector import detect_suspicious_phrases
    from .url_detector import extract_urls, analyze_url
except ImportError:
    from phrase_detector import detect_suspicious_phrases
    from url_detector import extract_urls, analyze_url


# ==========================================
# 1. LOAD TRAINED ML MODEL
# ==========================================
BASE_DIR = Path(__file__).resolve().parent

model = joblib.load(BASE_DIR / "models" / "text_model.pkl")
vectorizer = joblib.load(BASE_DIR / "models" / "vectorizer.pkl")

# ==========================================
# 2. RISK CONFIGURATION
# ==========================================

RISK_WEIGHTS = {
    "High Risk": 45,
    "Medium Risk": 20,
    "Low Risk": 5
}

SPAM_WEIGHT = 20

HIGH_RISK_THRESHOLD = 60
SUSPICIOUS_THRESHOLD = 25


# ==========================================
# 3. MESSAGE ANALYSIS
# ==========================================

def analyze_message(message):

    # Validate input
    if not isinstance(message, str):
        raise TypeError("Message must be a string.")

    message = message.strip()

    if not message:
        raise ValueError("Please enter a message to analyze.")

    # --------------------------------------
    # A. ML PREDICTION
    # --------------------------------------

    message_tfidf = vectorizer.transform([message])

    prediction = model.predict(message_tfidf)[0]
    probabilities = model.predict_proba(message_tfidf)[0]

    ml_category = (
        "Spam"
        if str(prediction).strip().lower() in ("1", "spam", "true")
        else "Ham"
    )

    confidence = max(probabilities) * 100

    # --------------------------------------
    # B. SUSPICIOUS PHRASE DETECTION
    # --------------------------------------

    detected_indicators = detect_suspicious_phrases(message)

    unique_indicators = []
    seen = set()

    for indicator in detected_indicators:

        level = indicator.get("risk_level")
        phrase = indicator.get("phrase", "")

        if level not in RISK_WEIGHTS or not phrase:
            continue

        key = (level, phrase.lower())

        if key not in seen:
            seen.add(key)
            unique_indicators.append(indicator)

    # --------------------------------------
    # C. MESSAGE RISK SCORE
    # --------------------------------------

    message_score = 0
    reasons = []

    if ml_category == "Spam":

        message_score += SPAM_WEIGHT

        reasons.append(
            f"ML model identified spam-like patterns (+{SPAM_WEIGHT})"
        )

    for indicator in unique_indicators:

        level = indicator["risk_level"]
        phrase = indicator["phrase"]

        weight = RISK_WEIGHTS[level]

        message_score += weight

        reasons.append(
            f"{level} message indicator: '{phrase}' (+{weight})"
        )

    has_high_risk = any(
        item["risk_level"] == "High Risk"
        for item in unique_indicators
    )

    if has_high_risk and ml_category == "Spam":

        message_score += 10

        reasons.append(
            "ML spam prediction and high-risk phrase detected together (+10)"
        )

    message_score = min(message_score, 100)

    # --------------------------------------
    # D. AUTOMATIC URL EXTRACTION
    # --------------------------------------

    extracted_urls = extract_urls(message)

    url_results = []

    for url in extracted_urls:

        try:
            result = analyze_url(url)
            url_results.append(result)

        except ValueError as error:

            url_results.append({
                "url": url,
                "risk_score": 0,
                "category": "Unable to Analyze",
                "indicators": [],
                "error": str(error)
            })

    # --------------------------------------
    # E. URL RISK SCORE
    # --------------------------------------

    # Use the highest URL score rather than adding
    # every URL score together.
    url_score = max(
        (item["risk_score"] for item in url_results),
        default=0
    )

    for result in url_results:

        for indicator in result.get("indicators", []):

            if indicator["risk_level"] == "Informational":
                continue

            reasons.append(
                f"URL indicator ({indicator['risk_level']}): "
                f"{indicator['reason']}"
            )

    # --------------------------------------
    # F. COMBINED RISK SCORE
    # --------------------------------------

    # Combine independent evidence without simply
    # adding both scores at full strength.
    stronger_score = max(message_score, url_score)
    additional_score = min(message_score, url_score)

    combined_score = (
        stronger_score + (additional_score * 0.25)
    )

    risk_score = min(round(combined_score), 100)

    if message_score > 0 and url_score > 0:

        reasons.append(
            "Message and URL risk signals were combined "
            "using a reduced additional contribution."
        )

    # --------------------------------------
    # G. FINAL CLASSIFICATION
    # --------------------------------------

    if risk_score >= HIGH_RISK_THRESHOLD:

        category = "Potentially Fraudulent"

    elif risk_score >= SUSPICIOUS_THRESHOLD:

        category = "Suspicious"

    else:

        category = "Safe"

    # --------------------------------------
    # H. RETURN RESULTS
    # --------------------------------------

    return {
        "ml_prediction": ml_category,

        "ml_confidence": round(confidence, 2),

        "message_risk_score": message_score,

        "url_risk_score": url_score,

        "risk_score": risk_score,

        "category": category,

        "extracted_urls": extracted_urls,

        "url_analysis": url_results,

        "reasons": reasons,

        "detected_indicators": unique_indicators
    }


# ==========================================
# 4. TEST SMARTSHIELD
# ==========================================

if __name__ == "__main__":

    test_messages = [

        "Your bank account verification is complete. Thank you.",

        "URGENT! Your account will be blocked. Share your OTP now.",

        "Congratulations! Claim your reward today.",

        "Your KYC has expired. Update your KYC immediately or your account will be suspended.",

        "Your payment is pending. Pay immediately to avoid account suspension.",

        "Your bank account is blocked. Click here to verify your account.",

        "Hello! How are you? Let's meet tomorrow.",

        "Your transaction was successful. Thank you for banking with us.",

        # URL integration tests

        "Your PayPal account needs verification. Visit https://paypal.com.example.net/login",

        "Your account is ready. Visit https://www.google.com",

        "URGENT! Your account will be blocked. Share your OTP now. Visit https://paypal-login.example.net/account/verify"
    ]

    for message in test_messages:

        try:

            result = analyze_message(message)

            print("\nMESSAGE:", message)
            print("-" * 75)

            for key, value in result.items():

                print(f"{key}: {value}")

            print("=" * 75)

        except (TypeError, ValueError) as error:

            print("Input Error:", error)
