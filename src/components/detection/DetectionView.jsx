import React, { useState, useEffect, useMemo } from 'react';
import {
  MessageSquare,
  Mail,
  Link2,
  Phone,
  ScanSearch,
  Loader2,
  AlertCircle,
  Sparkles,
  RotateCcw,
  Camera,
  Image as ImageIcon
} from 'lucide-react';
import { CHANNELS, CLASSIFICATIONS, SAMPLE_PRESETS } from '../../data/demoData';
import { validateDetectionInput } from '../../utils/validators';
import { analyzeSubmission, isBackendConfigured } from '../../services/apiContract';
import { useAppContext } from '../../contexts/AppContext';
import GoogleLensScanner from '../camera/GoogleLensScanner';

function getPresetTagClass(category) {
  if (category === CLASSIFICATIONS.SAFE) return 'safe';
  if (category === CLASSIFICATIONS.FRAUDULENT) return 'fraud';
  return 'suspicious';
}

export default function DetectionView({ onAnalysisComplete, prefillData, onClearPrefill }) {
  const { t } = useAppContext();
  const [channel, setChannel] = useState(CHANNELS.SMS);
  const [sender, setSender] = useState('');
  const [subject, setSubject] = useState('');
  const [content, setContent] = useState('');
  const [error, setError] = useState('');
  const [errorField, setErrorField] = useState('');
  const [loadedPresetLabel, setLoadedPresetLabel] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  // Google Lens camera scanning states
  const [lensOpen, setLensOpen] = useState(false);
  const [lensInitialMode, setLensInitialMode] = useState('camera');

  const CHANNEL_OPTIONS = useMemo(() => [
    { id: CHANNELS.SMS, label: t('dashboard.tabSms'), icon: MessageSquare },
    { id: CHANNELS.EMAIL, label: t('dashboard.tabEmail'), icon: Mail },
    { id: CHANNELS.URL, label: t('dashboard.tabUrl'), icon: Link2 },
    { id: CHANNELS.PHONE, label: t('dashboard.tabPhone'), icon: Phone }
  ], [t]);

  useEffect(() => {
    if (prefillData) {
      setChannel(prefillData.channel || CHANNELS.SMS);
      setSender(prefillData.sender || '');
      setSubject(prefillData.subject || '');
      setContent(prefillData.content || '');
      setError('');
      setErrorField('');
      setLoadedPresetLabel('');
      onClearPrefill?.();
    }
  }, [prefillData, onClearPrefill]);

  const backendReady = isBackendConfigured();
  const presets = SAMPLE_PRESETS[channel] || [];

  const handleChannelChange = (nextChannel) => {
    setChannel(nextChannel);
    setSender('');
    setSubject('');
    setContent('');
    setError('');
    setErrorField('');
    setLoadedPresetLabel('');
  };

  const handleLoadPreset = (preset) => {
    setSender(preset.sender || '');
    setSubject(preset.subject || '');
    setContent(preset.content || '');
    setError('');
    setErrorField('');
    setLoadedPresetLabel(preset.label);
  };

  const handleClear = () => {
    setSender('');
    setSubject('');
    setContent('');
    setError('');
    setErrorField('');
    setLoadedPresetLabel('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setErrorField('');

    const validation = validateDetectionInput({ channel, content, sender });
    if (!validation.valid) {
      setError(validation.error);
      setErrorField(validation.field || 'content');
      return;
    }

    setIsLoading(true);
    try {
      const result = await analyzeSubmission({
        channel,
        sender: sender.trim(),
        subject: subject.trim(),
        content: validation.normalizedContent
      });
      onAnalysisComplete(result);
    } catch (err) {
      setError(err?.message || 'Unable to complete analysis. Please verify input and try again.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div>
      {/* ── Google Lens Camera Scanner Modal ── */}
      <GoogleLensScanner
        isOpen={lensOpen}
        onClose={() => setLensOpen(false)}
        initialMode={lensInitialMode}
        onInsertToDetector={(text) => {
          setContent(text);
          setChannel(CHANNELS.SMS);
        }}
        onAnalysisComplete={onAnalysisComplete}
      />

      {/* ── Google Lens Scanning Quick Action Card ── */}
      <section className="card detection-lens-card" aria-label="Camera & OCR Scanning">
        <div className="detection-lens-content">
          <div className="detection-lens-icon-box">
            <Camera size={22} />
          </div>
          <div className="detection-lens-info">
            <h3 className="detection-lens-title">
              {t('camera.scanWithCamera') || 'Scan with Camera'}
              <span className="lens-badge-pill">Google Lens AI OCR</span>
            </h3>
            <p className="detection-lens-subtitle">
              Point your camera at an SMS, WhatsApp message, email, or select an image from your gallery to extract and verify text instantly.
            </p>
          </div>
        </div>

        <div className="detection-lens-btns">
          <button
            type="button"
            className="btn btn-primary"
            onClick={() => {
              setLensInitialMode('camera');
              setLensOpen(true);
            }}
          >
            <Camera size={16} />
            <span>{t('camera.scanWithCamera') || 'Scan with Camera'}</span>
          </button>

          <button
            type="button"
            className="btn btn-secondary"
            onClick={() => {
              setLensInitialMode('gallery');
              setLensOpen(true);
            }}
          >
            <ImageIcon size={16} />
            <span>{t('camera.chooseFromGallery') || 'Choose from Gallery'}</span>
          </button>
        </div>
      </section>

      {/* ── Channel Navigation Tabs ── */}
      <div
        className="channel-tabs"
        role="tablist"
        aria-label="Detection Input Channel"
        onKeyDown={(e) => {
          if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
          e.preventDefault();
          const idx = CHANNEL_OPTIONS.findIndex((o) => o.id === channel);
          const nextIdx = e.key === 'ArrowRight'
            ? (idx + 1) % CHANNEL_OPTIONS.length
            : (idx - 1 + CHANNEL_OPTIONS.length) % CHANNEL_OPTIONS.length;
          handleChannelChange(CHANNEL_OPTIONS[nextIdx].id);
          const tabBtns = e.currentTarget.querySelectorAll('[role="tab"]');
          tabBtns[nextIdx]?.focus();
        }}
      >
        {CHANNEL_OPTIONS.map((opt) => {
          const Icon = opt.icon;
          const active = channel === opt.id;
          return (
            <button
              key={opt.id}
              type="button"
              role="tab"
              aria-selected={active}
              className={`channel-tab ${active ? 'active' : ''}`}
              onClick={() => handleChannelChange(opt.id)}
              disabled={isLoading}
            >
              <Icon size={18} />
              <span>{opt.label}</span>
            </button>
          );
        })}
      </div>

      <div className="detection-layout">
        <form className="card" onSubmit={handleSubmit} noValidate>
          <div className="card-header">
            <div>
              <h3 className="card-title">
                {channel === CHANNELS.SMS && t('detection.smsTitle')}
                {channel === CHANNELS.EMAIL && t('detection.emailTitle')}
                {channel === CHANNELS.URL && t('detection.urlTitle')}
                {channel === CHANNELS.PHONE && t('detection.phoneTitle')}
              </h3>
              <p className="card-subtitle">
                {backendReady
                  ? t('detection.backendLive')
                  : t('detection.demoMode')}
              </p>
            </div>
          </div>

          {channel === CHANNELS.SMS && (
            <div className="form-group">
              <label htmlFor="sms-sender" className="form-label">
                {t('detection.senderIdLabel')}
                <span className="form-hint">{t('detection.optional')}</span>
              </label>
              <input
                id="sms-sender"
                type="text"
                className={`form-control ${errorField === 'sender' ? 'has-error' : ''}`}
                placeholder="e.g., VK-ALERTS or +1-800-555-0199"
                value={sender}
                onChange={(e) => {
                  setSender(e.target.value);
                  if (errorField === 'sender') {
                    setError('');
                    setErrorField('');
                  }
                }}
                disabled={isLoading}
              />
            </div>
          )}

          {channel === CHANNELS.EMAIL && (
            <div className="form-row-two">
              <div className="form-group">
                <label htmlFor="email-sender" className="form-label">
                  {t('detection.senderEmailLabel')}
                  <span className="form-hint">{t('detection.optional')}</span>
                </label>
                <input
                  id="email-sender"
                  type="email"
                  className={`form-control ${errorField === 'sender' ? 'has-error' : ''}`}
                  placeholder="e.g., security@domain.com"
                  value={sender}
                  onChange={(e) => {
                    setSender(e.target.value);
                    if (errorField === 'sender') {
                      setError('');
                      setErrorField('');
                    }
                  }}
                  disabled={isLoading}
                />
              </div>
              <div className="form-group">
                <label htmlFor="email-subject" className="form-label">
                  {t('detection.emailSubjectLabel')}
                  <span className="form-hint">{t('detection.optional')}</span>
                </label>
                <input
                  id="email-subject"
                  type="text"
                  className="form-control"
                  placeholder="e.g., Action Required: Verify Account"
                  value={subject}
                  onChange={(e) => setSubject(e.target.value)}
                  disabled={isLoading}
                />
              </div>
            </div>
          )}

          {channel === CHANNELS.URL ? (
            <div className="form-group">
              <label htmlFor="url-input" className="form-label">
                {t('detection.targetUrlLabel')}
                <span className="form-hint">{t('detection.requiredHint')}</span>
              </label>
              <input
                id="url-input"
                type="url"
                className={`form-control mono ${errorField === 'content' ? 'has-error' : ''}`}
                placeholder={t('detection.urlPlaceholder')}
                value={content}
                onChange={(e) => {
                  setContent(e.target.value);
                  if (errorField === 'content') {
                    setError('');
                    setErrorField('');
                  }
                }}
                disabled={isLoading}
              />
            </div>
          ) : channel === CHANNELS.PHONE ? (
            <div className="form-group">
              <label htmlFor="phone-input" className="form-label">
                {t('detection.phoneLabel')}
                <span className="form-hint">{t('detection.phoneHint')}</span>
              </label>
              <input
                id="phone-input"
                type="tel"
                className={`form-control mono ${errorField === 'content' ? 'has-error' : ''}`}
                placeholder={t('detection.phonePlaceholder')}
                value={content}
                onChange={(e) => {
                  setContent(e.target.value);
                  if (errorField === 'content') {
                    setError('');
                    setErrorField('');
                  }
                }}
                disabled={isLoading}
              />
            </div>
          ) : (
            <div className="form-group">
              <label htmlFor="message-content" className="form-label">
                {channel === CHANNELS.SMS ? t('detection.smsBodyLabel') : t('detection.emailBodyLabel')}
                <span className="form-hint">{content.trim().length} / 5000 {t('dashboard.charCount')}</span>
              </label>
              <textarea
                id="message-content"
                className={`form-control ${errorField === 'content' ? 'has-error' : ''}`}
                placeholder={
                  channel === CHANNELS.SMS
                    ? t('detection.smsPlaceholder')
                    : t('detection.emailPlaceholder')
                }
                value={content}
                onChange={(e) => {
                  setContent(e.target.value);
                  if (errorField === 'content') {
                    setError('');
                    setErrorField('');
                  }
                }}
                disabled={isLoading}
              />
            </div>
          )}

          {error && (
            <div className="alert-error" role="alert">
              <AlertCircle size={18} style={{ flexShrink: 0, marginTop: 1 }} />
              <span>{error}</span>
            </div>
          )}

          <div className="form-actions">
            <button
              type="button"
              className="btn btn-ghost"
              onClick={handleClear}
              disabled={isLoading || (!content && !sender && !subject)}
            >
              <RotateCcw size={15} />
              {t('detection.clearInput')}
            </button>

            <button type="submit" className="btn btn-primary" disabled={isLoading}>
              {isLoading ? (
                <>
                  <Loader2 size={17} className="spin" />
                  {backendReady ? t('detection.analyzingBackend') : t('detection.analyzingDemo')}
                </>
              ) : (
                <>
                  <ScanSearch size={17} />
                  {t('detection.analyze')} {channel.toUpperCase()}
                </>
              )}
            </button>
          </div>
        </form>

        <aside className="card">
          <div className="card-header">
            <div>
              <h3 className="card-title">
                <Sparkles size={17} color="#38bdf8" />
                {t('detection.sampleCases')}
              </h3>
              <p className="card-subtitle">
                {t('detection.sampleSubtitle')}
              </p>
            </div>
          </div>

          <div className="preset-list">
            {presets.map((preset) => (
              <button
                key={preset.label}
                type="button"
                className="preset-btn"
                onClick={() => handleLoadPreset(preset)}
                disabled={isLoading}
              >
                <div className="preset-btn-header">
                  <span className="preset-btn-title">{preset.label}</span>
                  <span className={`preset-tag ${getPresetTagClass(preset.expectedCategory)}`}>
                    {preset.expectedCategory === 'Safe'
                      ? t('classifications.safe')
                      : preset.expectedCategory === 'Suspicious'
                      ? t('classifications.suspicious')
                      : t('classifications.fraudulent')}
                  </span>
                </div>
                <span className="preset-btn-preview">{preset.content}</span>
              </button>
            ))}
          </div>
        </aside>
      </div>
    </div>
  );
}
