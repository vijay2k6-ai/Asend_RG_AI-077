
import re


def detect_suspicious_phrases(message):

    if not isinstance(message, str):
        raise TypeError("Message must be a string.")

    message = message.lower().strip()

    detected = []
    seen = set()

    def add_indicator(risk_level, phrase):

        key = (risk_level, phrase)

        if key not in seen:

            seen.add(key)

            detected.append({
                "risk_level": risk_level,
                "phrase": phrase
            })

    # ======================================
    # 1. HIGH RISK INDICATORS
    # ======================================

    high_risk = [
        "share your otp",
        "send your otp",
        "enter your password",
        "share your password",
        "send your bank details",
        "share your bank details",
        "click here to claim your prize"
    ]

    # ======================================
    # 2. MEDIUM RISK INDICATORS
    # ======================================

    medium_risk = [
        "account will be blocked",
        "account will be suspended",
        "account has been blocked",
        "account is blocked",
        "verify immediately",
        "claim your reward",
        "limited time offer",
        "unusual activity detected",
        "kyc has expired",
        "kyc expired",
        "update your kyc immediately",
        "account suspension",
        "avoid account suspension",
        "pay immediately",
        "payment is pending"
    ]

    # ======================================
    # 3. LOW RISK INDICATORS
    # ======================================

    low_risk = [
        "urgent",
        "verify your account",
        "click here",
        "congratulations",
        "act now",
        "limited offer"
    ]

    # Detect known phrases
    for phrase in high_risk:

        if phrase in message:
            add_indicator("High Risk", phrase)

    for phrase in medium_risk:

        if phrase in message:
            add_indicator("Medium Risk", phrase)

    for phrase in low_risk:

        if phrase in message:
            add_indicator("Low Risk", phrase)

    # ======================================
    # 4. CONTEXT-AWARE KYC DETECTION
    # ======================================

    kyc_context = (
        "kyc" in message
        and any(word in message for word in [
            "expired",
            "suspended",
            "blocked",
            "immediately",
            "update"
        ])
    )

    if kyc_context:
        add_indicator(
            "Medium Risk",
            "urgent KYC verification context"
        )

    # ======================================
    # 5. PAYMENT SCAM DETECTION
    # ======================================

    # Remove URLs before checking payment-related words.
    # This prevents words inside domains such as "paypal.com"
    # from being mistaken for payment instructions.

    message_without_urls = re.sub(
        r'https?://\S+|www\.\S+',
        ' ',
        message
    )

    payment_context = (
        re.search(
            r'\b(payment|transaction|pay|money|transfer|fee|invoice)\b',
            message_without_urls
        )
        and any(word in message_without_urls for word in [
            "immediately",
            "urgent",
            "avoid",
            "suspended",
            "blocked"
        ])
    )

    if payment_context:
        add_indicator(
            "Medium Risk",
            "urgent payment or payment threat context"
        )

    # ======================================
    # 6. SUSPICIOUS LINK DETECTION
    # ======================================

    link_context = (
        any(word in message for word in [
            "click here",
            "open this link",
            "visit this link"
        ])
        and any(word in message for word in [
            "blocked",
            "suspended",
            "verify",
            "password",
            "otp",
            "bank"
        ])
    )

    if link_context:
        add_indicator(
            "Medium Risk",
            "suspicious link combined with account or verification pressure"
        )

    # ======================================
    # 7. URL PATTERN DETECTION
    # ======================================

    urls = re.findall(
        r'https?://[^\s]+|www\.[^\s]+',
        message
    )

    shortened_domains = [
        "bit.ly",
        "tinyurl.com",
        "t.co",
        "is.gd",
        "cutt.ly"
    ]

    for url in urls:

        clean_url = url.lower().rstrip(".,!?;:)")

        if any(domain in clean_url for domain in shortened_domains):

            add_indicator(
                "Medium Risk",
                "shortened URL detected"
            )

        elif clean_url.startswith("http://"):

            add_indicator(
                "Low Risk",
                "non-HTTPS URL detected"
            )

    return detected


# ==========================================
# 8. TEST PHRASE DETECTOR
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

        "Your transaction was successful. Thank you for banking with us."
    ]

    for message in test_messages:

        print("\nMESSAGE:", message)

        indicators = detect_suspicious_phrases(message)

        print("INDICATORS:", indicators)

        print("-" * 65)
