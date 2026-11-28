import React, { useState } from 'react';
import {
  Shield,
  MessageSquare,
  Mail,
  Link2,
  Phone,
  RotateCcw,
  AlertCircle,
  Loader2,
  Sparkles,
  AlertTriangle,
  ShieldCheck,
  ArrowRight,
  Camera,
  Upload,
  FlaskConical,
  Mic,
  Square,
  X
} from 'lucide-react';
import { CHANNELS, CLASSIFICATIONS } from '../../data/demoData';
import { validateDetectionInput } from '../../utils/validators';
import { analyzeSubmission } from '../../services/apiContract';
import { useAppContext } from '../../contexts/AppContext';
import { useVoiceInput, VOICE_LANG_OPTIONS } from '../../hooks/useVoiceInput';
import StatusBadge from '../common/StatusBadge';
import { truncateText } from '../../utils/formatters';
import CameraModal from '../camera/CameraModal';
import FileUpload from '../upload/FileUpload';

const TAB_OPTIONS = [
  {
    id: CHANNELS.SMS,
    labelKey: 'dashboard.tabSms',
    icon: MessageSquare,
    placeholder:
      'Paste a suspicious SMS text message here (e.g., "URGENT: Your bank account has been suspended. Verify KYC at http://...")'
  },
  {
    id: CHANNELS.EMAIL,
    labelKey: 'dashboard.tabEmail',
    icon: Mail,
    placeholder:
      'Paste the suspicious email message or body here (including any links, urgent requests, or sender details)...'
  },
  {
    id: CHANNELS.URL,
    labelKey: 'dashboard.tabUrl',
    icon: Link2,
    placeholder:
      'Paste a suspicious website link or URL to check (e.g., http://secure-login-verify.xyz/auth)...'
  },
  {
    id: CHANNELS.PHONE,
    labelKey: 'dashboard.tabPhone',
    icon: Phone,
    placeholder:
      'Enter a suspicious caller or sender phone number (e.g., +1-800-555-0199 or +91 98765 43210)...'
  }
];

const QUICK_EXAMPLES = {
  [CHANNELS.SMS]:
    'URGENT: Your bank account has been suspended due to unusual login activity. Verify your KYC immediately at http://192.168.45.12/kyc-update.',
  [CHANNELS.EMAIL]:
    'Dear Customer, we noticed an unauthorized sign-in. Click https://paypa1-support-verify.com/login-confirm immediately and confirm your password.',
  [CHANNELS.URL]: 'http://bit.ly/3xVerifyAccountNow',
  [CHANNELS.PHONE]: '+1-800-555-0199'
};

// Input mode: 'type' | 'camera' | 'upload'
const INPUT_MODES = ['type', 'camera', 'upload'];

function ChannelIcon({ channel }) {
  if (channel === CHANNELS.EMAIL) return <Mail size={13} />;
  if (channel === CHANNELS.URL) return <Link2 size={13} />;
  if (channel === CHANNELS.PHONE) return <Phone size={13} />;
  return <MessageSquare size={13} />;
}

function getScoreBarColor(classification) {
  if (classification === CLASSIFICATIONS.SAFE) return '#16a34a';
  if (classification === CLASSIFICATIONS.FRAUDULENT) return '#dc2626';
  return '#ea580c';
}

export default function DashboardView({
  history,
  onNavigateDetect,
  onNavigateHistory,
  onInspectResult,
  onRecordAnalysis
}) {
  const { t, language } = useAppContext();

  const [selectedTab, setSelectedTab] = useState(CHANNELS.SMS);
  const [inputValue, setInputValue] = useState('');
  const [validationError, setValidationError] = useState('');
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [inlineResult, setInlineResult] = useState(null);
  const [inputMode, setInputMode] = useState('type'); // 'type' | 'camera' | 'upload'
  const [showCameraModal, setShowCameraModal] = useState(false);
  const preVoiceInputRef = React.useRef('');

  const {
    isListening,
    interimText,
    errorCode,
    speechLang,
    setSpeechLang,
    startListening,
    stopListening,
    cancelListening,
    retryListening
  } = useVoiceInput({
    appLanguage: language,
    onTranscript: (spoken) => {
      const base = preVoiceInputRef.current ? `${preVoiceInputRef.current} ` : '';
      setInputValue(`${base}${spoken}`.trim());
      if (validationError) setValidationError('');
    },
    onCancelRestore: () => {
      setInputValue(preVoiceInputRef.current);
    }
  });

  const handleDashboardMicClick = () => {
    if (isListening) {
      stopListening();
    } else {
      preVoiceInputRef.current = inputValue.trim();
      startListening();
    }
  };

  const getVoiceErrorMessage = (code) => {
    if (code === 'permission-denied') return t('voice.errPermDenied');
    if (code === 'mic-unavailable') return t('voice.errUnavailable');
    if (code === 'not-supported') return t('voice.errUnsupported');
    if (code === 'no-speech') return t('voice.errNoSpeech');
    return t('voice.errFailed');
  };

  const activeTabConfig = TAB_OPTIONS.find((t) => t.id === selectedTab) || TAB_OPTIONS[0];

  const handleTabChange = (tabId) => {
    setSelectedTab(tabId);
    setValidationError('');
  };

  const handleClear = () => {
    setInputValue('');
    setValidationError('');
    setInlineResult(null);
  };

  const handleLoadExample = () => {
    setInputValue(QUICK_EXAMPLES[selectedTab] || '');
    setValidationError('');
  };

  const runAnalysis = async (textContent) => {
    setValidationError('');
    const validation = validateDetectionInput({
      channel: selectedTab,
      content: textContent
    });

    if (!validation.valid) {
      setValidationError(validation.error);
      return;
    }

    setIsAnalyzing(true);
    try {
      const result = await analyzeSubmission({
        channel: selectedTab,
        content: validation.normalizedContent
      });
      setInlineResult(result);
      onRecordAnalysis?.(result);
    } catch (err) {
      setValidationError(err?.message || 'Unable to complete analysis. Please try again.');
    } finally {
      setIsAnalyzing(false);
    }
  };

  const handleAnalyze = async (e) => {
    e.preventDefault();
    await runAnalysis(inputValue);
  };

  // Called from CameraModal after capture
  const handleCameraAnalyze = async (extractedText) => {
    setInputMode('type');
    setInputValue(extractedText);
    await runAnalysis(extractedText);
  };

  // Called from FileUpload after extraction
  const handleFileAnalyze = async (extractedText) => {
    setInputValue(extractedText);
    await runAnalysis(extractedText);
  };

  const detectedIndicators = inlineResult
    ? [
        ...(inlineResult.suspiciousPhrases || []),
        ...(inlineResult.urlIndicators || []).map((u) =>
          typeof u === 'string' ? u : u.indicator
        )
      ]
    : [];

  return (
    <div className="dashboard-stack">
      {/* Camera Modal */}
      {showCameraModal && (
        <CameraModal
          onClose={() => setShowCameraModal(false)}
          onAnalyze={handleCameraAnalyze}
        />
      )}

      {/* ── Assistant-Style Scam Detection Workspace ──────────────── */}
      <section className="assistant-hero-card" aria-label="SmartShield AI Quick Check">
        <div className="assistant-hero-header">
          <div className="assistant-eyebrow">
            <Sparkles size={14} />
            <span>{t('dashboard.eyebrow')}</span>
          </div>
          <h1 className="assistant-heading">{t('dashboard.heading')}</h1>
          <p className="assistant-subtitle">{t('dashboard.subtitle')}</p>
        </div>

        {/* Four Selectable Channel Tabs */}
        <div className="assistant-tabs" role="tablist" aria-label="Detection Input Type">
          {TAB_OPTIONS.map((tab) => {
            const Icon = tab.icon;
            const active = selectedTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={active}
                className={`assistant-tab ${active ? 'active' : ''}`}
                onClick={() => handleTabChange(tab.id)}
              >
                <Icon size={16} />
                <span>{t(tab.labelKey)}</span>
              </button>
            );
          })}
        </div>

        {/* Input Mode Selector: Type / Scan / Upload */}
        <div className="assistant-input-modes" role="group" aria-label="Input method">
          <button
            type="button"
            className={`assistant-mode-btn ${inputMode === 'type' ? 'active' : ''}`}
            onClick={() => setInputMode('type')}
          >
            <MessageSquare size={14} />
            Type / Paste
          </button>
          <button
            type="button"
            className={`assistant-mode-btn ${inputMode === 'camera' ? 'active' : ''}`}
            onClick={() => { setInputMode('camera'); setShowCameraModal(true); }}
          >
            <Camera size={14} />
            {t('dashboard.scanMsg')}
          </button>
          <button
            type="button"
            className={`assistant-mode-btn ${inputMode === 'upload' ? 'active' : ''}`}
            onClick={() => setInputMode('upload')}
          >
            <Upload size={14} />
            {t('dashboard.uploadFile')}
          </button>
        </div>

        {/* Upload Panel */}
        {inputMode === 'upload' && (
          <FileUpload onAnalyzeText={handleFileAnalyze} isAnalyzing={isAnalyzing} />
        )}

        {/* Type / Paste Input Form */}
        {(inputMode === 'type' || inputMode === 'camera') && (
          <form className="assistant-form" onSubmit={handleAnalyze} noValidate>
            <div className={`assistant-input-box ${validationError ? 'assistant-input-box--error' : ''}`}>
              <div className="assistant-textarea-wrap">
                <textarea
                  className="assistant-textarea assistant-textarea--with-mic"
                  rows={selectedTab === CHANNELS.URL || selectedTab === CHANNELS.PHONE ? 3 : 5}
                  placeholder={activeTabConfig.placeholder}
                  value={inputValue}
                  onChange={(e) => {
                    setInputValue(e.target.value);
                    if (validationError) setValidationError('');
                  }}
                  aria-label={`${t(activeTabConfig.labelKey)} input to analyze`}
                />
                <button
                  type="button"
                  className={`assistant-mic-btn ${isListening ? 'listening' : ''}`}
                  onClick={handleDashboardMicClick}
                  title={t('voice.tooltip')}
                  aria-label={t('voice.tooltip')}
                  aria-pressed={isListening}
                >
                  <Mic size={17} aria-hidden="true" />
                </button>
              </div>

              {(isListening || errorCode) && (
                <div className="voice-inline-bar" role="status" aria-live="polite">
                  {isListening ? (
                    <div className="voice-listening-row">
                      <span className="voice-pulse-dot" aria-hidden="true" />
                      <span className="voice-listening-label">{t('voice.listening')}</span>
                      {interimText && <span className="voice-interim-text">"{interimText}"</span>}
                    </div>
                  ) : (
                    <div className="voice-error-row">
                      <AlertTriangle size={15} className="voice-error-icon" aria-hidden="true" />
                      <span>{getVoiceErrorMessage(errorCode)}</span>
                    </div>
                  )}

                  <div className="voice-controls-row">
                    <select
                      className="voice-lang-select"
                      value={speechLang}
                      onChange={(e) => setSpeechLang(e.target.value)}
                      aria-label={t('voice.langLabel')}
                    >
                      {VOICE_LANG_OPTIONS.map((opt) => (
                        <option key={opt.code} value={opt.code}>{opt.label}</option>
                      ))}
                    </select>

                    <div className="voice-action-btns">
                      {isListening && (
                        <button type="button" className="btn btn-secondary btn-xs" onClick={stopListening}>
                          <Square size={12} aria-hidden="true" />
                          <span>{t('voice.stop')}</span>
                        </button>
                      )}
                      {errorCode && (
                        <button type="button" className="btn btn-primary btn-xs" onClick={retryListening}>
                          <RotateCcw size={12} aria-hidden="true" />
                          <span>{t('voice.retry')}</span>
                        </button>
                      )}
                      <button type="button" className="btn btn-ghost btn-xs" onClick={cancelListening}>
                        <X size={12} aria-hidden="true" />
                        <span>{t('voice.cancel')}</span>
                      </button>
                    </div>
                  </div>
                </div>
              )}

              <div className="assistant-input-footer">
                <div className="assistant-input-meta">
                  <button
                    type="button"
                    className="assistant-sample-link"
                    onClick={handleLoadExample}
                    disabled={isAnalyzing}
                  >
                    {t('dashboard.trySample')} {t(activeTabConfig.labelKey)}
                  </button>
                  <span className="assistant-char-count mono">{inputValue.length} {t('dashboard.charCount')}</span>
                </div>

                <div className="assistant-actions">
                  <button
                    type="button"
                    className="btn btn-ghost btn-sm"
                    onClick={handleClear}
                    disabled={isAnalyzing || (!inputValue && !inlineResult && !validationError)}
                  >
                    <RotateCcw size={14} />
                    {t('dashboard.clearBtn')}
                  </button>

                  <button
                    type="submit"
                    className="assistant-analyze-btn"
                    disabled={isAnalyzing}
                  >
                    {isAnalyzing ? (
                      <>
                        <Loader2 size={17} className="spin" />
                        <span>{t('dashboard.analyzing')}</span>
                      </>
                    ) : (
                      <>
                        <Shield size={17} />
                        <span>{t('dashboard.analyzeBtn')}</span>
                      </>
                    )}
                  </button>
                </div>
              </div>
            </div>

            {validationError && (
              <p className="assistant-error" role="alert">
                <AlertCircle size={15} />
                <span>{validationError}</span>
              </p>
            )}
          </form>
        )}

        {/* Inline Analysis Result */}
        {inlineResult && (
          <div className="assistant-result-card" role="region" aria-label="Analysis Result">
            {inlineResult.isDemoData && (
              <div className="assistant-demo-tag">
                <FlaskConical size={14} />
                <span>
                  <strong>{t('result.mockDemo')}:</strong> {t('result.mockDemoDetail')}
                </span>
              </div>
            )}

            <div className="assistant-result-top">
              <div className="assistant-result-badges">
                <StatusBadge classification={inlineResult.classification} />
                <span className="channel-pill">
                  <ChannelIcon channel={inlineResult.channel} />
                  {inlineResult.channel}
                </span>
              </div>

              <div className="assistant-score-pill">
                <span className="assistant-score-label">{t('result.riskScore')}</span>
                <span
                  className="assistant-score-value mono"
                  style={{ color: getScoreBarColor(inlineResult.classification) }}
                >
                  {inlineResult.riskScore}/100
                </span>
              </div>
            </div>

            {/* Compact Score Bar */}
            <div className="assistant-score-bar-track" aria-hidden="true">
              <div
                className="assistant-score-bar-fill"
                style={{
                  width: `${inlineResult.riskScore}%`,
                  backgroundColor: getScoreBarColor(inlineResult.classification)
                }}
              />
            </div>

            <div className="assistant-result-grid">
              {/* Detected Indicators */}
              <div className="assistant-result-block">
                <h4 className="assistant-block-title">
                  <AlertTriangle size={15} color="#ea580c" />
                  {t('result.indicators')}
                </h4>
                {detectedIndicators.length === 0 ? (
                  <p className="assistant-muted-text">{t('result.noIndicators')}</p>
                ) : (
                  <div className="chip-list">
                    {detectedIndicators.map((item, idx) => (
                      <span key={`${item}-${idx}`} className="phrase-chip">
                        {item}
                      </span>
                    ))}
                  </div>
                )}
              </div>

              {/* Short Explanation */}
              <div className="assistant-result-block">
                <h4 className="assistant-block-title">
                  <ShieldCheck size={15} color="#0891b2" />
                  {t('result.whyResult')}
                </h4>
                <p className="assistant-explanation-text">
                  {(inlineResult.explanations && inlineResult.explanations[0]) ||
                    'Evaluated against frontend demo indicators.'}
                </p>
              </div>
            </div>

            {/* Recommended Safety Action */}
            <div className="assistant-safety-box">
              <div>
                <strong className="assistant-safety-title">{t('result.safetyAction')}</strong>
                <p className="assistant-safety-text">{inlineResult.recommendedAction}</p>
              </div>
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                onClick={() => onInspectResult(inlineResult)}
              >
                {t('result.fullDetails')}
                <ArrowRight size={14} />
              </button>
            </div>
          </div>
        )}
      </section>
    </div>
  );
}
