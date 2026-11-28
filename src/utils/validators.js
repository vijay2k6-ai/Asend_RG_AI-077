import { CHANNELS } from '../data/demoData.js';

const MAX_TEXT_LENGTH = 5000;
const MAX_URL_LENGTH = 2048;

export function validateDetectionInput({ channel, content, sender }) {
  const trimmedContent = (content || '').trim();
  const trimmedSender = (sender || '').trim();

  if (!trimmedContent) {
    return {
      valid: false,
      field: 'content',
      error:
        channel === CHANNELS.URL
          ? 'Please enter a URL to analyze (e.g., https://example.com).'
          : `Please paste the ${channel.toUpperCase()} content you want to analyze.`
    };
  }

  if (channel === CHANNELS.URL) {
    if (trimmedContent.length > MAX_URL_LENGTH) {
      return {
        valid: false,
        field: 'content',
        error: `URL is too long (maximum ${MAX_URL_LENGTH} characters).`
      };
    }

    if (/\s/.test(trimmedContent)) {
      return {
        valid: false,
        field: 'content',
        error: 'URLs cannot contain spaces. Enter a single valid link.'
      };
    }

    if (/^(javascript|data|vbscript|file):/i.test(trimmedContent)) {
      return {
        valid: false,
        field: 'content',
        error: 'Only http:// and https:// web URLs are supported for inspection.'
      };
    }

    const candidate = /^https?:\/\//i.test(trimmedContent)
      ? trimmedContent
      : `https://${trimmedContent}`;

    try {
      const parsed = new URL(candidate);
      if (!parsed.hostname || !parsed.hostname.includes('.')) {
        return {
          valid: false,
          field: 'content',
          error: 'Please enter a valid URL containing a domain or IP address.'
        };
      }
    } catch {
      return {
        valid: false,
        field: 'content',
        error: 'The entered URL format looks invalid. Include a valid domain such as https://example.com.'
      };
    }

    return { valid: true, normalizedContent: candidate };
  }

  if (channel === CHANNELS.PHONE) {
    const digitsOnly = trimmedContent.replace(/\D/g, '');
    if (!/^[+\d\s().-]+$/.test(trimmedContent) || digitsOnly.length < 7 || digitsOnly.length > 15) {
      return {
        valid: false,
        field: 'content',
        error: 'Please enter a valid phone number (7 to 15 digits, e.g., +1-800-555-0199).'
      };
    }

    return { valid: true, normalizedContent: trimmedContent };
  }

  if (trimmedContent.length < 8) {
    return {
      valid: false,
      field: 'content',
      error: 'Please enter at least 8 characters so the message can be meaningfully evaluated.'
    };
  }

  if (trimmedContent.length > MAX_TEXT_LENGTH) {
    return {
      valid: false,
      field: 'content',
      error: `Message exceeds the ${MAX_TEXT_LENGTH}-character client limit.`
    };
  }

  if (channel === CHANNELS.EMAIL && trimmedSender) {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(trimmedSender)) {
      return {
        valid: false,
        field: 'sender',
        error: 'Optional sender field must be a valid email address (e.g., alerts@domain.com).'
      };
    }
  }

  if (channel === CHANNELS.SMS && trimmedSender && trimmedSender.length > 32) {
    return {
      valid: false,
      field: 'sender',
      error: 'Sender ID / phone number should be 32 characters or fewer.'
    };
  }

  return { valid: true, normalizedContent: trimmedContent };
}
