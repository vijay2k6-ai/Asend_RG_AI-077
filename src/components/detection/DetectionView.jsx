import React, { useState, useEffect } from 'react';
import {
  MessageSquare,
  Mail,
  Link2,
  ScanSearch,
  Loader2,
  AlertCircle,
  Sparkles,
  RotateCcw
} from 'lucide-react';
import { CHANNELS, CLASSIFICATIONS, SAMPLE_PRESETS } from '../../data/demoData';
import { validateDetectionInput } from '../../utils/validators';
import { analyzeSubmission, isBackendConfigured } from '../../services/apiContract';

const CHANNEL_OPTIONS = [
  { id: CHANNELS.SMS, label: 'SMS Message', icon: MessageSquare },
  { id: CHANNELS.EMAIL, label: 'Email', icon: Mail },
  { id: CHANNELS.URL, label: 'URL / Link', icon: Link2 }
];

function getPresetTagClass(category) {
  if (category === CLASSIFICATIONS.SAFE) return 'safe';
  if (category === CLASSIFICATIONS.FRAUDULENT) return 'fraud';
  return 'suspicious';
}

export default function DetectionView({ onAnalysisComplete, prefillData, onClearPrefill }) {
  const [channel, setChannel] = useState(CHANNELS.SMS);
  const [sender, setSender] = useState('');
  const [subject, setSubject] = useState('');
  const [content, setContent] = useState('');
  const [error, setError] = useState('');
  const [errorField, setErrorField] = useState('');
  const [loadedPresetLabel, setLoadedPresetLabel] = useState('');
  const [isLoading, setIsLoading] = useState(false);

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
      <div className="channel-tabs" role="tablist" aria-label="Detection Input Channel">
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
                {channel === CHANNELS.SMS && 'Analyze Suspicious SMS Message'}
                {channel === CHANNELS.EMAIL && 'Analyze Suspicious Email'}
                {channel === CHANNELS.URL && 'Analyze Suspicious URL'}
              </h3>
              <p className="card-subtitle">
                {backendReady
                  ? 'Connected to Python backend service for live inference.'
                  : 'Running in Demo Mode: generates clearly labelled sample frontend output until the backend API is connected.'}
              </p>
            </div>
          </div>

          {channel === CHANNELS.SMS && (
            <div className="form-group">
              <label htmlFor="sms-sender" className="form-label">
                Sender ID / Phone Number
                <span className="form-hint">Optional</span>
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
                  Sender Email
                  <span className="form-hint">Optional</span>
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
                  Email Subject
                  <span className="form-hint">Optional</span>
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
                Target URL
                <span className="form-hint">Required (http:// or https://)</span>
              </label>
              <input
                id="url-input"
                type="url"
                className={`form-control mono ${errorField === 'content' ? 'has-error' : ''}`}
                placeholder="https://example.com/login"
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
                {channel === CHANNELS.SMS ? 'SMS Body Text' : 'Email Body Content'}
                <span className="form-hint">{content.trim().length} / 5000 characters</span>
              </label>
              <textarea
                id="message-content"
                className={`form-control ${errorField === 'content' ? 'has-error' : ''}`}
                placeholder={
                  channel === CHANNELS.SMS
                    ? 'Paste the suspicious SMS message here...'
                    : 'Paste the suspicious email body text here...'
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
              Clear Input
            </button>

            <button type="submit" className="btn btn-primary" disabled={isLoading}>
              {isLoading ? (
                <>
                  <Loader2 size={17} className="spin" />
                  {backendReady ? 'Analyzing via Backend...' : 'Running Demo Preview...'}
                </>
              ) : (
                <>
                  <ScanSearch size={17} />
                  Analyze {channel.toUpperCase()}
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
                Sample Test Cases
              </h3>
              <p className="card-subtitle">
                Click any test case to populate Safe, Suspicious, or Fraudulent sample inputs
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
                    {preset.expectedCategory}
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
