import React from 'react';
import { ArrowRight, ScanSearch, Eye, MessageSquare, Mail, Link2 } from 'lucide-react';
import StatsCards from './StatsCards';
import ChartsSection from './ChartsSection';
import StatusBadge from '../common/StatusBadge';
import EmptyState from '../common/EmptyState';
import { formatTimestamp, truncateText } from '../../utils/formatters';

function ChannelIcon({ channel }) {
  if (channel === 'email') return <Mail size={13} />;
  if (channel === 'url') return <Link2 size={13} />;
  return <MessageSquare size={13} />;
}

export default function DashboardView({
  history,
  onNavigateDetect,
  onNavigateHistory,
  onInspectResult
}) {
  const recentItems = history.slice(0, 5);

  return (
    <div>
      <StatsCards history={history} onFilterHistory={onNavigateHistory} />
      <ChartsSection history={history} onFilterHistory={onNavigateHistory} />

      <section className="card">
        <div className="card-header">
          <div>
            <h3 className="card-title">Recent Analyses</h3>
            <p className="card-subtitle">Latest evaluated SMS, Email, and URL entries</p>
          </div>
          <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
            <button type="button" className="btn btn-secondary btn-sm" onClick={() => onNavigateHistory('all')}>
              View Full History
              <ArrowRight size={14} />
            </button>
            <button type="button" className="btn btn-primary btn-sm" onClick={onNavigateDetect}>
              <ScanSearch size={14} />
              Analyze New Input
            </button>
          </div>
        </div>

        {recentItems.length === 0 ? (
          <EmptyState
            icon={ScanSearch}
            title="No analyses recorded yet"
            description="Run an SMS, Email, or URL scan to populate dashboard metrics and threat charts."
            actionLabel="Go to Scam Detection"
            onAction={onNavigateDetect}
          />
        ) : (
          <div className="table-wrap">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Channel</th>
                  <th>Preview</th>
                  <th>Classification</th>
                  <th>Risk Score</th>
                  <th>Timestamp</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {recentItems.map((item) => (
                  <tr key={item.id}>
                    <td>
                      <span className="channel-pill">
                        <ChannelIcon channel={item.channel} />
                        {item.channel}
                      </span>
                    </td>
                    <td>{truncateText(item.subject ? `${item.subject} — ${item.content}` : item.content, 64)}</td>
                    <td>
                      <StatusBadge classification={item.classification} />
                    </td>
                    <td className="mono">
                      <strong>{item.riskScore}</strong>/100
                    </td>
                    <td className="mono">{formatTimestamp(item.timestamp)}</td>
                    <td>
                      <button
                        type="button"
                        className="btn btn-ghost btn-sm"
                        onClick={() => onInspectResult(item)}
                      >
                        <Eye size={14} />
                        Inspect
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}
