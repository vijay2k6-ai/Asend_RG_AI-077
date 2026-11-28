import React, { useState } from 'react';
import {
  Shield,
  Cpu,
  Server,
  CheckCircle2,
  AlertTriangle,
  ShieldAlert,
  HelpCircle,
  ChevronDown
} from 'lucide-react';
import { API_CONFIG, isBackendConfigured } from '../../services/apiContract';

const PIPELINE_STEPS = [
  {
    step: '1',
    title: 'Multi-Channel Ingestion',
    description:
      'Accepts raw SMS text, email headers/bodies, or standalone URLs with client-side format validation.'
  },
  {
    step: '2',
    title: 'Feature & URL Extraction',
    description:
      'Extracts linguistic urgency cues, credential lures, shortened links, IP-based hosts, and lookalike domains.'
  },
  {
    step: '3',
    title: 'AI Fraud Classification',
    description:
      'Python ML/NLP backend evaluates threat probability and classifies inputs into Safe, Suspicious, or Potentially Fraudulent.'
  },
  {
    step: '4',
    title: 'Explainable Risk Output',
    description:
      'Returns a 0–100 risk score, highlighted suspicious spans, URL indicators, and actionable guidance.'
  }
];

const FAQ_ITEMS = [
  {
    q: 'What is smishing?',
    a: 'Smishing (SMS phishing) is a cyberattack that uses text messages to trick recipients into revealing sensitive information or clicking malicious links. Attackers often impersonate banks, parcel carriers, or government agencies.'
  },
  {
    q: 'What does the risk score mean?',
    a: 'The risk score is a 0–100 number produced by the AI backend. 0–29 = Safe (low threat), 30–69 = Suspicious (caution advised), 70–100 = Potentially Fraudulent (high probability of a scam). It is not a guarantee — always apply your own judgement.'
  },
  {
    q: 'What are "suspicious phrases"?',
    a: 'These are linguistic patterns associated with social engineering: urgency cues ("Verify immediately"), credential lures ("Confirm your password"), prize bait ("You have won"), or financial pressure ("Your account is blocked"). Their presence raises the risk score.'
  },
  {
    q: 'What URL indicators are checked?',
    a: 'The system flags shortened URLs (bit.ly, tinyurl), HTTP (non-HTTPS) links, IP-address-based hosts, long numeric subdomains, homograph characters in domain names, and known typosquatted brand names (e.g. paypa1, amaz0n).'
  },
  {
    q: 'Is my message data stored on a server?',
    a: 'In Demo Mode, all processing happens locally in your browser using frontend rules — nothing is sent to any server. When a backend API is configured, messages are sent to that API for classification. Review the backend privacy policy of your deployment.'
  },
  {
    q: 'Can I export my analysis history?',
    a: 'Yes. Go to Analysis History and click the "Export CSV" button to download all currently visible (filtered) records as a CSV file. History is also persisted in your browser\'s localStorage between sessions.'
  },
  {
    q: 'How do I connect the Python backend?',
    a: 'Create a .env file in the project root (copy .env.example), set VITE_API_BASE_URL to your backend URL and VITE_ANALYZE_ENDPOINT to the analysis endpoint path, then restart the Vite dev server. The About page shows current configuration status.'
  }
];

function FaqItem({ item }) {
  const [open, setOpen] = useState(false);
  return (
    <div className={`faq-item${open ? ' faq-item--open' : ''}`}>
      <button
        type="button"
        className="faq-trigger"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
      >
        <span>{item.q}</span>
        <ChevronDown size={17} className="faq-chevron" />
      </button>
      {open && <div className="faq-answer">{item.a}</div>}
    </div>
  );
}

export default function AboutView() {
  const backendReady = isBackendConfigured();

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
      <section className="card">
        <div className="card-header">
          <div>
            <h3 className="card-title">
              <Shield size={19} color="#38bdf8" />
              AI-Powered Scam, Phishing &amp; Digital Fraud Detection System (AI-PS01)
            </h3>
            <p className="card-subtitle">
              Built for transparent, real-time citizen &amp; analyst protection against smishing, phishing emails, and malicious URLs
            </p>
          </div>
        </div>
        <p style={{ margin: 0, color: 'var(--text-secondary)', fontSize: '0.92rem', lineHeight: 1.65 }}>
          Digital fraud relies on social engineering—urgency, brand impersonation, and deceptive links. AI-PS01 pairs
          automated classification with explainable indicators so users not only see a risk score, but understand{' '}
          <strong style={{ color: 'var(--text-primary)' }}>why</strong> a message or URL was flagged before clicking.
        </p>
      </section>

      <section className="pipeline-grid" aria-label="Detection Pipeline">
        {PIPELINE_STEPS.map((item) => (
          <article key={item.step} className="pipeline-step">
            <span className="step-num">{item.step}</span>
            <h4>{item.title}</h4>
            <p>{item.description}</p>
          </article>
        ))}
      </section>

      <section className="card">
        <div className="card-header">
          <div>
            <h3 className="card-title">
              <Cpu size={18} color="#38bdf8" />
              Risk Score Tiers (0–100)
            </h3>
            <p className="card-subtitle">How AI-PS01 maps numeric risk scores to decision categories</p>
          </div>
        </div>

        <div className="tier-grid">
          <div className="tier-card" style={{ borderColor: 'var(--status-safe-border)' }}>
            <span className="status-badge safe">
              <CheckCircle2 size={14} /> Safe (0–29)
            </span>
            <h4>Low Risk</h4>
            <p>No significant phishing phrases, impersonation domains, or suspicious link patterns detected.</p>
          </div>

          <div className="tier-card" style={{ borderColor: 'var(--status-suspicious-border)' }}>
            <span className="status-badge suspicious">
              <AlertTriangle size={14} /> Suspicious (30–69)
            </span>
            <h4>Medium Risk</h4>
            <p>Contains cautionary traits such as shortened URLs, unencrypted HTTP, or unsolicited fee prompts.</p>
          </div>

          <div className="tier-card" style={{ borderColor: 'var(--status-fraud-border)' }}>
            <span className="status-badge fraud">
              <ShieldAlert size={14} /> Potentially Fraudulent (70–100)
            </span>
            <h4>High / Critical Risk</h4>
            <p>Strong scam signals including credential harvesting, urgent threats, IP URLs, or typosquatted domains.</p>
          </div>
        </div>
      </section>

      {/* ── FAQ Accordion ─────────────────────────────────── */}
      <section className="card">
        <div className="card-header">
          <div>
            <h3 className="card-title">
              <HelpCircle size={18} color="#38bdf8" />
              Frequently Asked Questions
            </h3>
            <p className="card-subtitle">Common questions about scam detection, risk scores, and system usage</p>
          </div>
        </div>
        <div className="faq-list">
          {FAQ_ITEMS.map((item) => (
            <FaqItem key={item.q} item={item} />
          ))}
        </div>
      </section>

      <section className="card">
        <div className="card-header">
          <div>
            <h3 className="card-title">
              <Server size={18} color="#38bdf8" />
              Python Backend Integration Readiness
            </h3>
            <p className="card-subtitle">
              Current Status:{' '}
              <strong style={{ color: backendReady ? '#15803d' : '#c2410c' }}>
                {backendReady ? 'Connected to Configured API' : 'Demo Mode (Awaiting Backend API Contract)'}
              </strong>
            </p>
          </div>
        </div>

        <p style={{ margin: '0 0 12px', color: 'var(--text-secondary)', fontSize: '0.88rem' }}>
          No API endpoints have been invented or hardcoded. Once your backend teammates finalize the Python API
          contract, configure <span className="mono">VITE_API_BASE_URL</span> and{' '}
          <span className="mono">VITE_ANALYZE_ENDPOINT</span> in <span className="mono">.env</span> and update{' '}
          <span className="mono">normalizeBackendResponse()</span> in{' '}
          <span className="mono">src/services/apiContract.js</span> if field names differ.
        </p>

        <pre className="contract-code mono">
{`// Current environment configuration
VITE_API_BASE_URL     = ${API_CONFIG.baseUrl || '(not configured — using Demo Mode)'}
VITE_ANALYZE_ENDPOINT = ${API_CONFIG.analyzeEndpoint || '(not configured — using Demo Mode)'}

// Expected normalized frontend shape in src/services/apiContract.js
{
  "classification": "Safe | Suspicious | Potentially Fraudulent",
  "risk_score": 0..100,
  "risk_level": "Low | Medium | High | Critical",
  "suspicious_phrases": ["..."],
  "url_indicators": [{ "indicator": "...", "reason": "..." }],
  "explanations": ["..."],
  "recommended_action": "..."
}`}
        </pre>
      </section>
    </div>
  );
}
