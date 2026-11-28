export function getRiskLevelFromScore(score) {
  if (score >= 85) return 'Critical';
  if (score >= 70) return 'High';
  if (score >= 30) return 'Medium';
  return 'Low';
}

export function formatTimestamp(isoString) {
  if (!isoString) return '—';
  const date = new Date(isoString);
  if (Number.isNaN(date.getTime())) return isoString;

  return new Intl.DateTimeFormat('en-US', {
    month: 'short',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit'
  }).format(date);
}

export function truncateText(text, maxLength = 78) {
  if (!text) return '';
  if (text.length <= maxLength) return text;
  return `${text.slice(0, maxLength).trimEnd()}...`;
}

/**
 * Splits text into normal and highlighted segments for suspicious phrases and URL indicators.
 */
export function buildHighlightedSegments(text, phrases = [], urlIndicators = []) {
  if (!text) return [{ text: '', highlighted: false }];

  const targets = [
    ...phrases.map((p) => ({ value: p, type: 'phrase' })),
    ...urlIndicators.map((u) => ({
      value: typeof u === 'string' ? u : u.indicator,
      type: 'url'
    }))
  ].filter((item) => item.value && item.value.trim().length > 1);

  if (targets.length === 0) {
    return [{ text, highlighted: false }];
  }

  // Sort longer matches first so full URLs take precedence over fragments
  const uniqueTargets = [];
  const seen = new Set();
  for (const item of targets.sort((a, b) => b.value.length - a.value.length)) {
    const key = item.value.toLowerCase();
    if (!seen.has(key)) {
      seen.add(key);
      uniqueTargets.push(item);
    }
  }

  const escapeRegex = (str) => str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const pattern = new RegExp(`(${uniqueTargets.map((t) => escapeRegex(t.value)).join('|')})`, 'gi');
  const parts = text.split(pattern);

  return parts
    .filter((part) => part.length > 0)
    .map((part) => {
      const matched = uniqueTargets.find((t) => t.value.toLowerCase() === part.toLowerCase());
      if (!matched) {
        return { text: part, highlighted: false };
      }
      return {
        text: part,
        highlighted: true,
        highlightType: matched.type
      };
    });
}
