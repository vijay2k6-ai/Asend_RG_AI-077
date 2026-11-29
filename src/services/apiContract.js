import { CLASSIFICATIONS } from '../data/demoData';
import { getRiskLevelFromScore } from '../utils/formatters';

/**
 * Backend API Integration Contract (Placeholder — No Invented Endpoints)
 *
 * Ask your backend teammates for:
 *  1. Base URL (e.g. http://localhost:8000) -> set VITE_API_BASE_URL in .env
 *  2. Endpoint path(s) -> set VITE_ANALYZE_ENDPOINT in .env
 *  3. HTTP method & request body keys
 *  4. Response JSON schema
 */
export const API_CONFIG = {
  baseUrl: (import.meta.env.VITE_API_BASE_URL || '').trim(),
  analyzeEndpoint: (import.meta.env.VITE_ANALYZE_ENDPOINT || '').trim(),
  timeoutMs: 12000
};

export function isBackendConfigured() {
  return Boolean(API_CONFIG.baseUrl && API_CONFIG.analyzeEndpoint);
}

export function getBackendIntegrationStatus() {
  return {
    configured: isBackendConfigured(),
    baseUrl: API_CONFIG.baseUrl || null,
    analyzeEndpoint: API_CONFIG.analyzeEndpoint || null,
    modeLabel: isBackendConfigured() ? 'Connected Backend API' : 'Demo Mode (Sample Data Only)'
  };
}

/**
 * Normalizes a response from the Python backend into the UI model.
 * Update the property mappings below once the backend API contract is finalized.
 */
export function normalizeBackendResponse(raw, requestPayload) {
  const score = Number(raw?.risk_score ?? 0);
  const clampedScore = Math.max(0, Math.min(100, Number.isNaN(score) ? 0 : score));

  let classification = CLASSIFICATIONS.SUSPICIOUS;

  if (raw?.category === 'Safe') {
    classification = CLASSIFICATIONS.SAFE;
  } else if (raw?.category === 'Potentially Fraudulent') {
    classification = CLASSIFICATIONS.FRAUDULENT;
  }

  return {
    id: raw?.id ?? `live-${Date.now()}`,
    channel: requestPayload.channel,
    sender: requestPayload.sender || '',
    subject: requestPayload.subject || '',
    content: requestPayload.content,
    classification,
    riskScore: clampedScore,
    riskLevel: getRiskLevelFromScore(clampedScore),
    suspiciousPhrases: [],
    urlIndicators: [],
    explanations: Array.isArray(raw?.reasons)
      ? raw.reasons
      : [],
    recommendedAction: raw?.recommendation ||
      'Review the analysis carefully before taking action.',
    timestamp: raw?.created_at || new Date().toISOString(),
    isDemoData: false
  };
}

/**
 * Deterministic DEMO-ONLY sample analyzer for frontend testing while the backend is disconnected.
 * IMPORTANT: This is NOT an AI model and must always be presented with `isDemoData: true`.
 */
export function runDemoPreviewAnalysis({ channel, content, sender = '', subject = '' }) {
  const combinedText = `${sender} ${subject} ${content}`;

  const phraseRules = [
    { pattern: /\burgent\b/gi, weight: 16, reason: 'Urgency pressure trigger' },
    { pattern: /\bimmediately\b/gi, weight: 14, reason: 'Immediate action pressure' },
    {
      pattern: /account\s+(?:has\s+been\s+)?suspended|account\s+suspension|permanent\s+freeze|will\s+be\s+locked/gi,
      weight: 24,
      reason: 'Coercive account freeze threat'
    },
    {
      pattern: /verify\s+your\s+kyc|update\s+your\s+kyc|\bkyc\b/gi,
      weight: 22,
      reason: 'Common identity/KYC phishing lure'
    },
    {
      pattern: /password|card\s+pin|\bpin\b|\bcvv\b|bank\s+details|\botp\b/gi,
      weight: 15,
      reason: 'References sensitive credentials',
      skipIfDoNotShare: true
    },
    {
      pattern: /congratulations|exclusive\s+reward|reward\s+voucher|\bprize\b|\bbonus\b|\bwinner\b/gi,
      weight: 18,
      reason: 'Unsolicited reward or prize bait'
    },
    {
      pattern: /overdue\s+invoice|handling\s+fee|customs\s+fee|late\s+charges/gi,
      weight: 16,
      reason: 'Unexpected fee or invoice lure'
    },
    {
      pattern: /unauthorized\s+sign-in|unusual\s+login/gi,
      weight: 18,
      reason: 'Security alert impersonation'
    },
    {
      pattern: /click\s+(?:here|below)|claim\s+now|within\s+\d+\s+hours?/gi,
      weight: 12,
      reason: 'Urgent link-clicking or deadline prompt'
    }
  ];

  const matchedPhrases = [];
  const explanations = [];
  let score = 6;
  const hasDoNotShare = /do not share/i.test(combinedText);

  for (const rule of phraseRules) {
    if (rule.skipIfDoNotShare && hasDoNotShare) {
      continue;
    }
    const matches = [...combinedText.matchAll(rule.pattern)];
    if (matches.length > 0) {
      score += rule.weight;
      for (const m of matches) {
        matchedPhrases.push(m[0]);
      }
      explanations.push(`Demo rule matched "${matches[0][0]}" (${rule.reason}).`);
    }
  }

  // Extract explicit URLs and scheme-less shorteners
  const urlRegex =
    /(?:https?:\/\/[^\s<>"{}|\\^`[\]]+|(?:bit\.ly|tinyurl\.com|t\.co|goo\.gl|rb\.gy|cutt\.ly)\/[^\s<>"{}|\\^`[\]]+)/gi;
  const extractedUrls = channel === 'url' ? [content.trim()] : combinedText.match(urlRegex) || [];
  const uniqueUrls = [...new Set(extractedUrls)];
  const urlIndicators = [];

  for (const rawUrl of uniqueUrls) {
    const urlLower = rawUrl.toLowerCase();
    if (/^http:\/\//i.test(rawUrl)) {
      score += 14;
      urlIndicators.push({
        indicator: rawUrl,
        reason: 'Uses unencrypted HTTP instead of HTTPS'
      });
    }
    if (/https?:\/\/\d{1,3}(?:\.\d{1,3}){3}/.test(urlLower)) {
      score += 28;
      urlIndicators.push({
        indicator: rawUrl,
        reason: 'Uses raw IP address instead of a registered domain'
      });
    }
    if (/(bit\.ly|tinyurl\.com|t\.co|goo\.gl|rb\.gy|cutt\.ly)/i.test(urlLower)) {
      score += 24;
      urlIndicators.push({
        indicator: rawUrl,
        reason: 'URL shortener hides final destination domain'
      });
    }
    if (
      /(paypa1|micr0soft|amaz0n|g00gle|verify-account|confirm-card|chasebank-verify|\.xyz|\.top|\.buzz)/i.test(
        urlLower
      )
    ) {
      score += 28;
      urlIndicators.push({
        indicator: rawUrl,
        reason: 'Lookalike domain pattern or high-risk promotional TLD'
      });
    }
  }

  // Lookalike sender domain check for Email
  if (sender && /(paypa1|micr0soft|amaz0n|support-verify|redelivery-fee)/i.test(sender)) {
    score += 22;
    explanations.push(`Sender "${sender}" exhibits lookalike or unverified domain traits in mock demo rules.`);
  }

  // Phone number mock heuristics (when channel === 'phone')
  if (channel === 'phone') {
    const digits = content.replace(/\D/g, '');
    if (/(\d)\1{4,}/.test(digits) || /0199|0900|9999/.test(digits)) {
      score += 48;
      matchedPhrases.push(content.trim());
      explanations.push('Phone number matches common demo scam/spoofed toll-free digit patterns.');
    } else if (/^\+?(1800|1888|1900|4470|234)/.test(digits)) {
      score += 36;
      matchedPhrases.push(content.trim());
      explanations.push('Toll-free or high-risk international prefix flagged for caller verification in demo preview.');
    } else {
      explanations.push('No high-risk prefix or known spoofed number pattern matched in demo preview.');
    }
  }

  if (hasDoNotShare && uniqueUrls.length === 0) {
    score = Math.min(score, 14);
    explanations.push('Contains standard security reminder ("Do not share") with no external links.');
  }

  const finalScore = Math.max(4, Math.min(98, score));
  let classification = CLASSIFICATIONS.SAFE;
  let recommendedAction =
    'No strong scam indicators matched in demo preview. Continue verifying unexpected requests via official channels.';

  if (finalScore >= 70) {
    classification = CLASSIFICATIONS.FRAUDULENT;
    recommendedAction =
      'High-risk indicators matched in demo preview. Do not click links, share OTPs/passwords, or authorize payments.';
  } else if (finalScore >= 30) {
    classification = CLASSIFICATIONS.SUSPICIOUS;
    recommendedAction =
      'Moderate-risk indicators matched in demo preview. Independently verify the sender and destination domain before interacting.';
  }

  if (explanations.length === 0) {
    explanations.push('No high-risk keywords or suspicious URL patterns were matched in the frontend demo preview.');
  }

  if (urlIndicators.length > 0) {
    explanations.push(`Detected ${urlIndicators.length} URL indicator(s) requiring verification.`);
  }

  return {
    id: `demo-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    channel,
    sender: sender.trim(),
    subject: subject.trim(),
    content: content.trim(),
    classification,
    riskScore: finalScore,
    riskLevel: getRiskLevelFromScore(finalScore),
    suspiciousPhrases: [...new Set(matchedPhrases)],
    urlIndicators,
    explanations,
    recommendedAction,
    timestamp: new Date().toISOString(),
    isDemoData: true
  };
}

/**
 * Unified analysis entry point used by the UI.
 * Calls the teammates' Python backend if configured; otherwise runs Demo Preview Mode.
 */
export async function analyzeSubmission(payload, { mode = 'auto' } = {}) {
  if (mode === 'live' && !isBackendConfigured()) {
    throw new Error('Backend API is not configured. Check your root .env file.');
  }

  if (isBackendConfigured() && mode !== 'demo') {
    const endpointUrl =
      `${API_CONFIG.baseUrl.replace(/\/+$/, '')}/${API_CONFIG.analyzeEndpoint.replace(/^\/+/, '')}`;

    const inputType = payload.channel;

    const requestBody = {
      content: payload.content,
      input_type: inputType
    };

    const controller = new AbortController();
    const timeoutId = setTimeout(
      () => controller.abort(),
      API_CONFIG.timeoutMs
    );

    try {
      const response = await fetch(endpointUrl, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(requestBody),
        signal: controller.signal
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(
          errorData.detail || `Backend request failed: HTTP ${response.status}`
        );
      }

      const data = await response.json();

      return normalizeBackendResponse(data, payload);

    } catch (err) {
      if (err?.name === 'AbortError') {
        throw new Error('Backend request timed out. Check that FastAPI is running.');
      }

      throw err;

    } finally {
      clearTimeout(timeoutId);
    }
  }

  if (mode === 'live') {
    throw new Error('Live backend connection is unavailable.');
  }

  await new Promise(resolve => setTimeout(resolve, 650));

  return runDemoPreviewAnalysis(payload);
}
