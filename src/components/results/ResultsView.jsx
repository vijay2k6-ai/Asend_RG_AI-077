import React, { useState, useEffect } from 'react';
import {
  FileSearch,
  ScanSearch,
  AlertTriangle,
  Link2,
  Lightbulb,
  ShieldCheck,
  Clock,
  FlaskConical,
  Pencil,
  Copy,
  Check,
  ChevronLeft,
  ChevronRight
} from 'lucide-react';
import StatusBadge from '../common/StatusBadge';
import EmptyState from '../common/EmptyState';
import RiskGauge from './RiskGauge';
import HighlightedContent from './HighlightedContent';
import { formatTimestamp } from '../../utils/formatters';

export default function ResultsView({
  result,
  history = [],
  onSelectResult,
  onAnalyzeAnother,
  onEditAndRescan
}) {
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    setCopied(false);
  }, [result?.id]);

  if (!result) {
    return (
      <EmptyState
        icon={FileSearch}
        title="No analysis selected yet"
        description="Submit an SMS, Email, or URL in Scam Detection, or inspect an entry from Analysis History to view explainable predictions."
        actionLabel="Start New Scan"
        onAction={onAnalyzeAnother}
      />
    );
  }

  const phrases = result.suspiciousPhrases || [];
  const urlIndicators = result.urlIndicators || [];
  const explanations = result.explanations || [];

  const currentIndex = history.findIndex((item) => item.id === result.id);
  const hasPrev = currentIndex > 0;
  const hasNext = currentIndex >= 0 && currentIndex < history.length - 1;

  const handleCopyReport = async () => {
    const lines = [
      `AI-PS01 Analysis Report (${result.isDemoData ? 'Mock Demo Preview' : 'Backend Result'})`,
      `Channel: ${result.channel.toUpperCase()}`,
      `Classification: ${result.classification}`,
      `Risk Score: ${result.riskScore}/100 (${result.riskLevel})`,
      `Suspicious Phrases: ${phrases.length > 0 ? phrases.join(', ') : 'None'}`,
      `URL Indicators: ${
        urlIndicators.length > 0
          ? urlIndicators.map((u) => (typeof u === 'string' ? u : `${u.indicator} (${u.reason})`)).join('; ')
          : 'None'
      }`,
      `Explanations:\n- ${explanations.join('\n- ')}`,
      `Recommended Action: ${result.recommendedAction}`
    ].join('\n');

    try {
      await navigator.clipboard.writeText(lines);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Clipboard API unavailable in restricted contexts
    }
  };

  return (
    <div>
      {result.isDemoData && (
        <div className="result-demo-notice" role="note">
          <FlaskConical size={16} />
          <span>
            <strong>Mock Demo Output:</strong> This preview was generated locally with sample frontend rules for UI
            testing — not live AI backend inference.
          </span>
        </div>
      )}

      <div className="results-top-grid">
        <section
          className="card"
          style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between', gap: '14px' }}
        >
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
            <StatusBadge classification={result.classification} />
            <span className="channel-pill">{result.channel}</span>
          </div>

          <RiskGauge
            score={result.riskScore}
            classification={result.classification}
            riskLevel={result.riskLevel}
          />

          <div style={{ display: 'flex', flexDirection: 'column', gap: '6px', fontSize: '0.78rem', color: 'var(--text-muted)' }}>
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: '6px' }}>
              <Clock size={13} />
              Analyzed: <span className="mono">{formatTimestamp(result.timestamp)}</span>
            </span>
            {result.isDemoData && (
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', color: '#c2410c', fontWeight: 600 }}>
                <FlaskConical size={13} />
                Source: Mock Demo Data
              </span>
            )}
          </div>

          {history.length > 1 && currentIndex >= 0 && (
            <div style={{ display: 'flex', justifyContent: 'space-between', gap: '8px', paddingTop: '8px', borderTop: '1px solid var(--border-muted)' }}>
              <button
                type="button"
                className="btn btn-ghost btn-sm"
                disabled={!hasPrev}
                onClick={() => hasPrev && onSelectResult?.(history[currentIndex - 1])}
              >
                <ChevronLeft size={14} />
                Newer
              </button>
              <span className="mono" style={{ fontSize: '0.74rem', color: 'var(--text-muted)', alignSelf: 'center' }}>
                {currentIndex + 1} / {history.length}
              </span>
              <button
                type="button"
                className="btn btn-ghost btn-sm"
                disabled={!hasNext}
                onClick={() => hasNext && onSelectResult?.(history[currentIndex + 1])}
              >
                Older
                <ChevronRight size={14} />
              </button>
            </div>
          )}
        </section>

        <section className="card">
          <div className="card-header">
            <div>
              <h3 className="card-title">Inspected Content &amp; Inline Highlights</h3>
              <p className="card-subtitle">
                Suspicious keywords and risky URL indicators detected in the submission
              </p>
            </div>
            <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
              <button type="button" className="btn btn-ghost btn-sm" onClick={handleCopyReport}>
                {copied ? <Check size={14} color="#10b981" /> : <Copy size={14} />}
                {copied ? 'Copied' : 'Copy Report'}
              </button>
              {onEditAndRescan && (
                <button
                  type="button"
                  className="btn btn-secondary btn-sm"
                  onClick={() => onEditAndRescan(result)}
                >
                  <Pencil size={14} />
                  Edit &amp; Re-scan
                </button>
              )}
              <button type="button" className="btn btn-primary btn-sm" onClick={onAnalyzeAnother}>
                <ScanSearch size={14} />
                New Scan
              </button>
            </div>
          </div>

          {(result.sender || result.subject) && (
            <div
              style={{
                display: 'flex',
                gap: '16px',
                flexWrap: 'wrap',
                marginBottom: '12px',
                fontSize: '0.84rem',
                color: 'var(--text-secondary)'
              }}
            >
              {result.sender && (
                <span>
                  <strong style={{ color: 'var(--text-muted)' }}>Sender:</strong>{' '}
                  <span className="mono">{result.sender}</span>
                </span>
              )}
              {result.subject && (
                <span>
                  <strong style={{ color: 'var(--text-muted)' }}>Subject:</strong> {result.subject}
                </span>
              )}
            </div>
          )}

          <HighlightedContent
            content={result.content}
            suspiciousPhrases={phrases}
            urlIndicators={urlIndicators}
          />

          <div className="recommendation-box">
            <strong
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '6px',
                color: 'var(--accent-cyan)',
                marginBottom: '4px'
              }}
            >
              <ShieldCheck size={16} />
              Recommended Guidance
            </strong>
            <p style={{ margin: 0, color: 'var(--text-secondary)' }}>{result.recommendedAction}</p>
          </div>
        </section>
      </div>

      <div className="results-detail-grid">
        <section className="card">
          <div className="card-header">
            <div>
              <h3 className="card-title">
                <Lightbulb size={18} color="#38bdf8" />
                Explainable Prediction Rationale
              </h3>
              <p className="card-subtitle">Human-readable reasons behind the classification and score</p>
            </div>
          </div>

          <ul className="explanation-list">
            {explanations.map((reason, idx) => (
              <li key={idx}>{reason}</li>
            ))}
          </ul>
        </section>

        <section className="card">
          <div className="card-header">
            <div>
              <h3 className="card-title">
                <AlertTriangle size={18} color="#f59e0b" />
                Suspicious Phrases &amp; URL Indicators
              </h3>
              <p className="card-subtitle">Detected linguistic triggers and link anomalies</p>
            </div>
          </div>

          <div style={{ marginBottom: '18px' }}>
            <p
              style={{
                margin: '0 0 8px',
                fontSize: '0.8rem',
                fontWeight: 600,
                color: 'var(--text-muted)',
                textTransform: 'uppercase',
                letterSpacing: '0.05em'
              }}
            >
              Suspicious Phrases ({phrases.length})
            </p>
            {phrases.length === 0 ? (
              <p style={{ margin: 0, fontSize: '0.84rem', color: 'var(--text-muted)' }}>
                No suspicious phrases flagged.
              </p>
            ) : (
              <div className="chip-list">
                {phrases.map((phrase) => (
                  <span key={phrase} className="phrase-chip">
                    {phrase}
                  </span>
                ))}
              </div>
            )}
          </div>

          <div>
            <p
              style={{
                margin: '0 0 8px',
                fontSize: '0.8rem',
                fontWeight: 600,
                color: 'var(--text-muted)',
                textTransform: 'uppercase',
                letterSpacing: '0.05em'
              }}
            >
              Detected URL Indicators ({urlIndicators.length})
            </p>
            {urlIndicators.length === 0 ? (
              <p style={{ margin: 0, fontSize: '0.84rem', color: 'var(--text-muted)' }}>
                No risky URL indicators detected.
              </p>
            ) : (
              <div className="indicator-list">
                {urlIndicators.map((item, idx) => {
                  const label = typeof item === 'string' ? item : item.indicator;
                  const reason = typeof item === 'string' ? 'Flagged by URL inspection' : item.reason;
                  return (
                    <div key={`${label}-${idx}`} className="indicator-item">
                      <span className="indicator-code mono">
                        <Link2 size={13} style={{ verticalAlign: 'middle', marginRight: 6 }} />
                        {label}
                      </span>
                      <p className="indicator-reason">{reason}</p>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </section>
      </div>
    </div>
  );
}
