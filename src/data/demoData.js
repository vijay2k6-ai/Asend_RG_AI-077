/**
 * Clearly labelled SAMPLE / DEMO DATA for frontend UI testing only.
 * These records and sample previews are NOT actual AI predictions.
 * Replace or bypass once the teammates' Python backend API contract is connected.
 */

export const CLASSIFICATIONS = {
  SAFE: 'Safe',
  SUSPICIOUS: 'Suspicious',
  FRAUDULENT: 'Potentially Fraudulent'
};

export const CHANNELS = {
  SMS: 'sms',
  EMAIL: 'email',
  URL: 'url',
  PHONE: 'phone'
};

export const SAMPLE_PRESETS = {
  sms: [
    {
      label: 'Fraudulent Bank Alert (Demo)',
      expectedCategory: CLASSIFICATIONS.FRAUDULENT,
      sender: 'VK-ALERT',
      content:
        'URGENT: Your bank account has been suspended due to unusual login activity. Verify your KYC immediately within 2 hours at http://192.168.45.12/kyc-update or face permanent freeze.'
    },
    {
      label: 'Suspicious Prize Offer (Demo)',
      expectedCategory: CLASSIFICATIONS.SUSPICIOUS,
      sender: '+1-800-555-0199',
      content:
        'Congratulations! You have been selected for an exclusive reward voucher worth $500. Claim now before midnight via bit.ly/claim-gift-now.'
    },
    {
      label: 'Safe OTP Delivery (Demo)',
      expectedCategory: CLASSIFICATIONS.SAFE,
      sender: 'HDFCBK',
      content:
        'Your one-time verification code for netbanking login is 482910. Valid for 5 minutes. Do not share this code with anyone.'
    }
  ],
  email: [
    {
      label: 'Fraudulent Account Phish (Demo)',
      expectedCategory: CLASSIFICATIONS.FRAUDULENT,
      sender: 'security@paypa1-support-verify.com',
      subject: 'Action Required: Unauthorized Sign-In Attempt Detected',
      content:
        'Dear Customer, we noticed an unauthorized sign-in from an unrecognized device. Click https://paypa1-support-verify.com/login-confirm immediately and enter your password and card PIN to avoid account suspension.'
    },
    {
      label: 'Suspicious Invoice Notice (Demo)',
      expectedCategory: CLASSIFICATIONS.SUSPICIOUS,
      sender: 'billing@cloud-docs-share.info',
      subject: 'Pending Invoice #INV-9921 Due Today',
      content:
        'Hello, please review your overdue invoice attached via our external portal http://tinyurl.com/inv-9921-doc. Failure to confirm today may incur late charges.'
    },
    {
      label: 'Safe Meeting Summary (Demo)',
      expectedCategory: CLASSIFICATIONS.SAFE,
      sender: 'team@company-workspace.org',
      subject: 'Weekly Sprint Notes and Action Items',
      content:
        'Hi team, attached are the notes from today’s design review. Please update your sprint tickets before Friday afternoon.'
    }
  ],
  url: [
    {
      label: 'Fraudulent Lookalike URL (Demo)',
      expectedCategory: CLASSIFICATIONS.FRAUDULENT,
      content: 'http://secure-login-chasebank-verify.xyz/auth/confirm-card?session=9981'
    },
    {
      label: 'Suspicious Shortened URL (Demo)',
      expectedCategory: CLASSIFICATIONS.SUSPICIOUS,
      content: 'http://bit.ly/3xVerifyAccountNow'
    },
    {
      label: 'Safe Official Domain (Demo)',
      expectedCategory: CLASSIFICATIONS.SAFE,
      content: 'https://www.nist.gov/cyberframework'
    }
  ],
  phone: [
    {
      label: 'Fraudulent Toll-Free Scam (Demo)',
      expectedCategory: CLASSIFICATIONS.FRAUDULENT,
      content: '+1-800-555-9999'
    },
    {
      label: 'Suspicious International Prefix (Demo)',
      expectedCategory: CLASSIFICATIONS.SUSPICIOUS,
      content: '+44 70 1234 5678'
    },
    {
      label: 'Safe Local Business Number (Demo)',
      expectedCategory: CLASSIFICATIONS.SAFE,
      content: '+91 98450 12345'
    }
  ]
};

export const INITIAL_DEMO_HISTORY = [
  {
    id: 'demo-101',
    channel: CHANNELS.SMS,
    sender: 'VK-ALERTS',
    subject: '',
    content:
      'URGENT: Your bank account will be suspended today! Update your KYC immediately at http://198.51.100.24/verify-kyc to avoid permanent block.',
    classification: CLASSIFICATIONS.FRAUDULENT,
    riskScore: 91,
    riskLevel: 'Critical',
    suspiciousPhrases: ['URGENT', 'account will be suspended', 'Update your KYC immediately', 'permanent block'],
    urlIndicators: [
      { indicator: 'http://198.51.100.24/verify-kyc', reason: 'Direct IP-address URL instead of verified bank domain' },
      { indicator: 'http://', reason: 'Unencrypted HTTP protocol without TLS' }
    ],
    explanations: [
      'Uses high-pressure urgency ("URGENT", "immediately", "permanent block") common in smishing scams.',
      'Links to a raw IP address over insecure HTTP to harvest KYC credentials.'
    ],
    recommendedAction: 'Do not click the link or reply. Delete the SMS and verify status only via your bank’s official mobile app.',
    timestamp: '2026-11-28T15:18:00+05:30',
    isDemoData: true
  },
  {
    id: 'demo-102',
    channel: CHANNELS.EMAIL,
    sender: 'support@micr0soft-security-check.com',
    subject: 'Immediate Password Reset Required',
    content:
      'We detected unusual sign-in activity on your account. Confirm your password within 1 hour at https://micr0soft-security-check.com/reset or your mailbox will be locked.',
    classification: CLASSIFICATIONS.FRAUDULENT,
    riskScore: 87,
    riskLevel: 'High',
    suspiciousPhrases: ['Confirm your password', 'within 1 hour', 'mailbox will be locked'],
    urlIndicators: [
      { indicator: 'https://micr0soft-security-check.com/reset', reason: 'Typosquatted domain substituting zero ("0") for "o"' }
    ],
    explanations: [
      'Sender and destination domain use character substitution ("micr0soft") to impersonate a trusted brand.',
      'Threatens imminent account lockout to force credential entry.'
    ],
    recommendedAction: 'Mark as phishing and delete. Never enter credentials from an unsolicited email link.',
    timestamp: '2026-11-28T14:42:00+05:30',
    isDemoData: true
  },
  {
    id: 'demo-103',
    channel: CHANNELS.URL,
    sender: '',
    subject: '',
    content: 'http://bit.ly/claim-bonus-voucher-2026',
    classification: CLASSIFICATIONS.SUSPICIOUS,
    riskScore: 58,
    riskLevel: 'Medium',
    suspiciousPhrases: ['claim-bonus-voucher'],
    urlIndicators: [
      { indicator: 'http://bit.ly/claim-bonus-voucher-2026', reason: 'URL shortener over unencrypted HTTP obscures final domain' }
    ],
    explanations: [
      'Shortened URL conceals the true destination host.',
      'Promotional lure keywords ("claim", "bonus", "voucher") warrant caution.'
    ],
    recommendedAction: 'Expand the shortened link using a URL checker before visiting, and avoid submitting personal details.',
    timestamp: '2026-11-28T13:55:00+05:30',
    isDemoData: true
  },
  {
    id: 'demo-104',
    channel: CHANNELS.SMS,
    sender: 'AMZN-IN',
    subject: '',
    content:
      'Your package #402-99182 is scheduled for delivery today between 2 PM and 5 PM. Track it inside the official app.',
    classification: CLASSIFICATIONS.SAFE,
    riskScore: 11,
    riskLevel: 'Low',
    suspiciousPhrases: [],
    urlIndicators: [],
    explanations: [
      'Contains no external suspicious links, credential requests, or coercive urgency.',
      'Directs the recipient to check status inside the official application.'
    ],
    recommendedAction: 'No threat indicators observed in this sample. Standard caution always applies.',
    timestamp: '2026-11-28T12:30:00+05:30',
    isDemoData: true
  },
  {
    id: 'demo-105',
    channel: CHANNELS.EMAIL,
    sender: 'notices@parcel-redelivery-fee.net',
    subject: 'Missed Delivery — Small Redelivery Fee Pending',
    content:
      'Your parcel could not be delivered. Please pay a small customs handling fee of $2.99 via http://parcel-redelivery-fee.net/pay to reschedule.',
    classification: CLASSIFICATIONS.SUSPICIOUS,
    riskScore: 64,
    riskLevel: 'Medium',
    suspiciousPhrases: ['customs handling fee'],
    urlIndicators: [
      { indicator: 'http://parcel-redelivery-fee.net/pay', reason: 'Unverified third-party domain requesting payment over HTTP' }
    ],
    explanations: [
      'Requests a small fee through an unverified external payment URL—a frequent delivery-scam pattern.',
      'Uses unencrypted HTTP on a payment route.'
    ],
    recommendedAction: 'Verify tracking numbers directly on the courier’s official website before paying any fee.',
    timestamp: '2026-11-28T11:15:00+05:30',
    isDemoData: true
  },
  {
    id: 'demo-106',
    channel: CHANNELS.URL,
    sender: '',
    subject: '',
    content: 'https://developer.mozilla.org/en-US/docs/Web/Security',
    classification: CLASSIFICATIONS.SAFE,
    riskScore: 6,
    riskLevel: 'Low',
    suspiciousPhrases: [],
    urlIndicators: [],
    explanations: [
      'Uses HTTPS on a recognized documentation domain with no suspicious query tokens or obfuscation.'
    ],
    recommendedAction: 'No suspicious URL indicators detected in this sample.',
    timestamp: '2026-11-28T10:05:00+05:30',
    isDemoData: true
  }
];
