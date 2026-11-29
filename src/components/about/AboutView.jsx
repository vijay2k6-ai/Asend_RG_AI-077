import React, { useState } from 'react';
import {
  Shield,
  Cpu,
  Server,
  CheckCircle2,
  AlertTriangle,
  ShieldAlert,
  HelpCircle,
  ChevronDown,
  Globe,
  Sun,
  Moon,
  Settings,
  ShieldCheck,
  Lock,
  ArrowRight
} from 'lucide-react';
import { API_CONFIG, isBackendConfigured } from '../../services/apiContract';
import { useAppContext } from '../../contexts/AppContext';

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
        <ChevronDown size={16} className="faq-chevron" />
      </button>
      {open && <div className="faq-answer">{item.a}</div>}
    </div>
  );
}

// ─── Preferences Settings Panel ───────────────────────────────────────────────
function PreferencesPanel({ onNavigatePrivacy }) {
  const { language, setLanguage, theme, setTheme, t } = useAppContext();
  const [saved, setSaved] = useState(false);

  const handleLangChange = (e) => {
    setLanguage(e.target.value);
    flashSaved();
  };

  const handleTheme = (val) => {
    setTheme(val);
    flashSaved();
  };

  const flashSaved = () => {
    setSaved(true);
    setTimeout(() => setSaved(false), 1800);
  };

  return (
    <section id="settings-section" className="card">
      <div className="card-header">
        <div>
          <h3 className="card-title">
            <Settings size={18} color="#38bdf8" />
            {t('settings.title')}
          </h3>
          <p className="card-subtitle">{t('settings.subtitle')}</p>
        </div>
        {saved && (
          <span style={{ fontSize: '0.8rem', color: '#16a34a', fontWeight: 600 }}>
            ✓ {t('settings.saved')}
          </span>
        )}
      </div>

      <div className="settings-pref-grid">
        {/* Language Selector */}
        <div className="settings-pref-block">
          <label className="settings-pref-label">
            <Globe size={13} style={{ marginRight: 5, verticalAlign: 'middle' }} />
            {t('settings.langLabel')}
          </label>
          <select
            className="settings-pref-select"
            value={language}
            onChange={handleLangChange}
            aria-label="Select language"
          >
            <option value="en">English</option>
            <option value="hi">Hindi (हिन्दी)</option>
            <option value="kn">Kannada (ಕನ್ನಡ)</option>
          </select>
        </div>

        {/* Theme Selector */}
        <div className="settings-pref-block">
          <p className="settings-pref-label">
            <Sun size={13} style={{ marginRight: 5, verticalAlign: 'middle' }} />
            {t('settings.themeLabel')}
          </p>
          <div className="settings-theme-row">
            <button
              type="button"
              className={`settings-theme-btn ${theme === 'light' ? 'active' : ''}`}
              onClick={() => handleTheme('light')}
            >
              <span className="theme-swatch swatch-light" />
              {t('settings.light')}
            </button>
            <button
              type="button"
              className={`settings-theme-btn ${theme === 'dark' ? 'active' : ''}`}
              onClick={() => handleTheme('dark')}
            >
              <span className="theme-swatch swatch-dark" />
              {t('settings.dark')}
            </button>
          </div>
        </div>
      </div>

      {/* Privacy Controls Quick Banner */}
      <div className="settings-privacy-callout">
        <div className="privacy-callout-left">
          <div className="privacy-callout-icon">
            <Lock size={18} />
          </div>
          <div>
            <h4 className="privacy-callout-title">{t('privacy.navLabel')}</h4>
            <p className="privacy-callout-desc">{t('privacy.navDesc')}</p>
          </div>
        </div>
        <button
          type="button"
          className="btn btn-outline btn-sm privacy-callout-btn"
          onClick={() => onNavigatePrivacy?.()}
        >
          <span>{t('privacy.openControls')}</span>
          <ArrowRight size={14} />
        </button>
      </div>
    </section>
  );
}

// ─── Main About View ──────────────────────────────────────────────────────────
export default function AboutView({ onNavigatePrivacy }) {
  const backendReady = isBackendConfigured();
  const { t } = useAppContext();

  return (
    <div className="about-stack">
      {/* Preferences & Settings */}
      <PreferencesPanel onNavigatePrivacy={onNavigatePrivacy} />

      {/* Pipeline Overview */}
      <section className="card">
        <div className="card-header">
          <div>
            <h3 className="card-title">
              <Cpu size={18} color="#38bdf8" />
              {t('about.pipelineTitle')}
            </h3>
            <p className="card-subtitle">{t('about.pipelineSubtitle')}</p>
          </div>
        </div>
        <div className="pipeline-grid">
          {PIPELINE_STEPS.map((step) => (
            <div key={step.step} className="pipeline-step">
              <div className="pipeline-step-num">{step.step}</div>
              <div>
                <p className="pipeline-step-title">{step.title}</p>
                <p className="pipeline-step-desc">{step.description}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Classification Legend */}
      <section className="card">
        <div className="card-header">
          <div>
            <h3 className="card-title">
              <Shield size={18} color="#38bdf8" />
              {t('about.legendTitle')}
            </h3>
            <p className="card-subtitle">{t('about.legendSubtitle')}</p>
          </div>
        </div>
        <div className="legend-grid">
          <div className="legend-item legend-item--safe">
            <CheckCircle2 size={18} />
            <div>
              <p className="legend-label">{t('about.safe')}</p>
              <p className="legend-desc">{t('about.safeDesc')}</p>
            </div>
          </div>
          <div className="legend-item legend-item--suspicious">
            <AlertTriangle size={18} />
            <div>
              <p className="legend-label">{t('about.suspicious')}</p>
              <p className="legend-desc">{t('about.suspiciousDesc')}</p>
            </div>
          </div>
          <div className="legend-item legend-item--fraud">
            <ShieldAlert size={18} />
            <div>
              <p className="legend-label">{t('about.fraud')}</p>
              <p className="legend-desc">{t('about.fraudDesc')}</p>
            </div>
          </div>
        </div>
      </section>

      {/* ── FAQ Accordion (Help) ──────────────────────────────────── */}
      <section id="help-section" className="card">
        <div className="card-header">
          <div>
            <h3 className="card-title">
              <HelpCircle size={18} color="#38bdf8" />
              {t('about.faqTitle')}
            </h3>
            <p className="card-subtitle">{t('about.faqSubtitle')}</p>
          </div>
        </div>
        <div className="faq-list">
          {FAQ_ITEMS.map((item) => (
            <FaqItem key={item.q} item={item} />
          ))}
        </div>
      </section>

      {/* ── Backend Config ──────────────────────────────────────────── */}
      <section id="settings-section" className="card">
        <div className="card-header">
          <div>
            <h3 className="card-title">
              <Server size={18} color="#38bdf8" />
              {t('about.backendTitle')}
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

      {/* ── Feedback ───────────────────────────────────────────────── */}
      <section id="feedback-section" className="card">
        <div className="card-header">
          <div>
            <h3 className="card-title">
              <HelpCircle size={18} color="#0891b2" />
              {t('about.feedbackTitle')}
            </h3>
            <p className="card-subtitle">
              {t('about.feedbackSubtitle')}
            </p>
          </div>
        </div>
        <p style={{ margin: 0, color: 'var(--text-secondary)', fontSize: '0.88rem', lineHeight: 1.6 }}>
          {t('about.feedbackBody')}
        </p>
      </section>
    </div>
  );
}
