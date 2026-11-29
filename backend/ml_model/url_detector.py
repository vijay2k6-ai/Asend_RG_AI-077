
import re
import ipaddress
from urllib.parse import urlparse
import tldextract


# Use the bundled Public Suffix List.
extract_domain = tldextract.TLDExtract(suffix_list_urls=())


SHORTENED_DOMAINS = {
    "bit.ly",
    "tinyurl.com",
    "t.co",
    "is.gd",
    "cutt.ly",
    "rebrand.ly",
    "ow.ly",
    "buff.ly",
}

KNOWN_BRANDS = {
    "google": "google.com",
    "microsoft": "microsoft.com",
    "paypal": "paypal.com",
    "amazon": "amazon.com",
    "facebook": "facebook.com",
    "apple": "apple.com",
}

SUSPICIOUS_KEYWORDS = {
    "login", "verify", "account", "secure",
    "update", "password", "claim", "reward",
    "signin", "banking", "payment",
}

PATH_KEYWORDS = {
    "login", "verify", "password", "account",
    "signin", "payment", "bank", "credential",
}


def extract_urls(message):
    """Extract URLs from a text message."""

    if not isinstance(message, str):
        return []

    pattern = r"(?:https?://|www\.)[^\s<>\"']+"
    matches = re.findall(pattern, message, flags=re.IGNORECASE)

    return [
        url.rstrip(".,!?;:)]}")
        for url in matches
    ]


def analyze_url(url):
    """Analyze a URL using context-aware heuristic scoring."""

    if not isinstance(url, str) or not url.strip():
        raise ValueError("Please provide a valid URL.")

    original_url = url.strip()

    # Normalize URLs without a scheme.
    if original_url.lower().startswith("www."):
        normalized_url = "https://" + original_url

    elif not re.match(
        r"^[a-zA-Z][a-zA-Z0-9+.-]*://",
        original_url
    ):
        normalized_url = "https://" + original_url

    else:
        normalized_url = original_url

    try:
        parsed = urlparse(normalized_url)
        hostname = parsed.hostname
        port = parsed.port

    except ValueError:
        raise ValueError("Invalid URL address or port.")

    if parsed.scheme.lower() not in {"http", "https"}:
        raise ValueError("Only HTTP and HTTPS URLs are supported.")

    if not hostname:
        raise ValueError("The URL does not contain a hostname.")

    hostname = hostname.lower().rstrip(".")

    if not hostname or any(char.isspace() for char in hostname):
        raise ValueError("Invalid hostname.")

    indicators = []

    # Separate scoring groups prevent repeated related signals
    # from inflating the total score.
    risk_groups = {
        "identity": 0,
        "hostname": 0,
        "transport": 0,
        "path": 0,
    }

    def add_indicator(group, points, risk_level, reason):

        indicators.append({
            "risk_level": risk_level,
            "reason": reason,
        })

        risk_groups[group] = max(
            risk_groups[group],
            points
        )

    # --------------------------------------------------
    # 1. IP ADDRESS ANALYSIS
    # --------------------------------------------------

    try:
        ip_address = ipaddress.ip_address(hostname)
        is_ip = True

    except ValueError:
        ip_address = None
        is_ip = False

    registered_domain = hostname
    brand_impersonation = False
    suspicious_hostname = False

    if is_ip:

        if ip_address.is_global:

            add_indicator(
                "identity",
                35,
                "High Risk",
                "The URL uses a public IP address instead of a domain name."
            )

        else:

            add_indicator(
                "identity",
                0,
                "Informational",
                "The URL uses a private or non-public IP address. "
                "This alone does not indicate fraud."
            )

    else:

        # --------------------------------------------------
        # 2. DOMAIN NORMALIZATION
        # --------------------------------------------------

        try:
            ascii_hostname = hostname.encode("idna").decode("ascii")

        except UnicodeError:
            raise ValueError("Invalid internationalized hostname.")

        labels = ascii_hostname.split(".")

        if any(
            not label
            or len(label) > 63
            or not re.fullmatch(r"[a-z0-9-]+", label)
            or label.startswith("-")
            or label.endswith("-")
            for label in labels
        ):
            raise ValueError("The hostname format is invalid.")

        if len(ascii_hostname) > 253:
            raise ValueError("The hostname is too long.")

        extracted = extract_domain(ascii_hostname)

        registered_domain = (
            extracted.top_domain_under_public_suffix
            or extracted.domain
            or ascii_hostname
        )

        # --------------------------------------------------
        # 3. PUNYCODE DETECTION
        # --------------------------------------------------

        if any(label.startswith("xn--") for label in labels):

            add_indicator(
                "identity",
                25,
                "Medium Risk",
                "The hostname contains punycode. "
                "Check for possible lookalike characters."
            )

        # --------------------------------------------------
        # 4. BRAND IMPERSONATION
        # --------------------------------------------------

        hostname_tokens = set()

        for label in labels:
            hostname_tokens.update(
                token for token in label.split("-") if token
            )

        for brand, official_domain in KNOWN_BRANDS.items():

            # Official domains and their subdomains are allowed.
            if registered_domain == official_domain:
                continue

            if brand in hostname_tokens:

                brand_impersonation = True

                add_indicator(
                    "identity",
                    45,
                    "High Risk",
                    f"The hostname contains the brand '{brand}', "
                    f"but its registered domain is not "
                    f"the official domain '{official_domain}'."
                )

        # --------------------------------------------------
        # 5. HOSTNAME STRUCTURE
        # --------------------------------------------------

        subdomain_count = (
            len(extracted.subdomain.split("."))
            if extracted.subdomain
            else 0
        )

        if subdomain_count >= 3:

            suspicious_hostname = True

            add_indicator(
                "hostname",
                15,
                "Medium Risk",
                "The hostname contains several subdomain levels."
            )

        if len(ascii_hostname) > 50:

            suspicious_hostname = True

            add_indicator(
                "hostname",
                10,
                "Low Risk",
                "The hostname is unusually long."
            )

        if ascii_hostname.count("-") >= 3:

            suspicious_hostname = True

            add_indicator(
                "hostname",
                10,
                "Low Risk",
                "The hostname contains several hyphens."
            )

        # --------------------------------------------------
        # 6. SUSPICIOUS HOSTNAME KEYWORDS
        # --------------------------------------------------

        hostname_words = set(
            re.findall(r"[a-z]+", ascii_hostname)
        )

        matched_keywords = hostname_words.intersection(
            SUSPICIOUS_KEYWORDS
        )

        if len(matched_keywords) >= 3:

            suspicious_hostname = True

            add_indicator(
                "hostname",
                25,
                "Medium Risk",
                "The hostname contains multiple suspicious "
                "account or verification-related keywords."
            )

        elif len(matched_keywords) == 2:

            suspicious_hostname = True

            add_indicator(
                "hostname",
                15,
                "Medium Risk",
                "The hostname contains multiple account-related keywords."
            )

        elif len(matched_keywords) == 1:

            suspicious_hostname = True

            add_indicator(
                "hostname",
                5,
                "Low Risk",
                "The hostname contains an account or verification-related word."
            )

        # --------------------------------------------------
        # 7. SHORTENED URL
        # --------------------------------------------------

        if registered_domain in SHORTENED_DOMAINS:

            add_indicator(
                "identity",
                25,
                "Medium Risk",
                "The URL uses a shortening service. "
                "Its final destination has not been checked."
            )

    # --------------------------------------------------
    # 8. URL CREDENTIALS
    # --------------------------------------------------

    if parsed.username is not None or parsed.password is not None:

        add_indicator(
            "identity",
            45,
            "High Risk",
            "The URL contains username or password information "
            "before the hostname."
        )

    # --------------------------------------------------
    # 9. TRANSPORT SECURITY
    # --------------------------------------------------

    if parsed.scheme.lower() == "http":

        add_indicator(
            "transport",
            5,
            "Low Risk",
            "The URL uses HTTP instead of encrypted HTTPS."
        )

    if port is not None and port not in {80, 443}:

        add_indicator(
            "transport",
            10,
            "Low Risk",
            f"The URL uses a non-standard web port ({port})."
        )

    # --------------------------------------------------
    # 10. CONTEXT-AWARE PATH ANALYSIS
    # --------------------------------------------------

    path_words = set(
        re.findall(r"[a-zA-Z]+", parsed.path.lower())
    )

    suspicious_path_found = bool(
        path_words.intersection(PATH_KEYWORDS)
    )

    if suspicious_path_found:

        if brand_impersonation or suspicious_hostname:

            add_indicator(
                "path",
                15,
                "Medium Risk",
                "Account-related path words appear together with "
                "other suspicious hostname indicators."
            )

        else:

            indicators.append({
                "risk_level": "Informational",
                "reason": "The URL contains an account-related path, "
                          "but this alone is not evidence of phishing."
            })

    # --------------------------------------------------
    # 11. URL LENGTH
    # --------------------------------------------------

    if len(normalized_url) > 150:

        add_indicator(
            "path",
            5,
            "Low Risk",
            "The complete URL is unusually long."
        )

    # --------------------------------------------------
    # 12. FINAL RISK SCORE
    # --------------------------------------------------

    risk_score = min(sum(risk_groups.values()), 100)

    if risk_score >= 60:
        category = "Potentially Fraudulent"

    elif risk_score >= 25:
        category = "Suspicious"

    else:
        category = "Low Risk"

    return {
        "url": original_url,
        "normalized_url": normalized_url,
        "domain": hostname,
        "registered_domain": registered_domain,
        "risk_score": risk_score,
        "category": category,
        "indicators": indicators,
    }


# --------------------------------------------------
# TESTING
# --------------------------------------------------

if __name__ == "__main__":

    test_urls = [
        "https://www.google.com",
        "http://192.168.1.1/login",
        "https://bit.ly/example",
        "https://paypal.com.example.net/login",
        "http://secure-account-verify.example.com",
        "https://www.microsoft.com",
        "https://login.paypal.com",
        "https://example.com/account/verify",
        "https://paypal-login.example.net/account/verify",
        "https://google-login.example.org",
        "https://example.co.uk",
    ]

    for test_url in test_urls:

        print("\nURL:", test_url)
        print("-" * 60)

        try:
            result = analyze_url(test_url)

            for key, value in result.items():
                print(f"{key}: {value}")

        except ValueError as error:
            print("Error:", error)

        print("=" * 60)

