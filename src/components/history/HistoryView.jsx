import React, { useState, useMemo, useEffect } from 'react';
import {
  Search,
  Eye,
  Trash2,
  RotateCcw,
  History,
  MessageSquare,
  Mail,
  Link2,
  HardDrive,
  Pencil,
  ArrowUpDown,
  ArrowUp,
  ArrowDown,
  Download
} from 'lucide-react';
import { CHANNELS, CLASSIFICATIONS } from '../../data/demoData';
import StatusBadge from '../common/StatusBadge';
import EmptyState from '../common/EmptyState';
import { formatTimestamp, truncateText } from '../../utils/formatters';

function getScoreBarColor(classification) {
  if (classification === CLASSIFICATIONS.SAFE) return '#16a34a';
  if (classification === CLASSIFICATIONS.FRAUDULENT) return '#dc2626';
  return '#ea580c';
}

function ChannelIcon({ channel }) {
  if (channel === CHANNELS.EMAIL) return <Mail size={13} />;
  if (channel === CHANNELS.URL) return <Link2 size={13} />;
  return <MessageSquare size={13} />;
}

function SortIcon({ field, sortField, sortDir }) {
  if (sortField !== field)
    return <ArrowUpDown size={13} style={{ opacity: 0.4, marginLeft: 4 }} />;
  return sortDir === 'asc'
    ? <ArrowUp size={13} style={{ marginLeft: 4, color: '#38bdf8' }} />
    : <ArrowDown size={13} style={{ marginLeft: 4, color: '#38bdf8' }} />;
}

/** Build a CSV string from filtered history rows */
function buildCsv(rows) {
  const headers = ['ID', 'Channel', 'Sender', 'Subject', 'Content', 'Classification', 'Risk Score', 'Risk Level', 'Timestamp', 'Source'];
  const escape = (v) => `"${String(v ?? '').replace(/"/g, '""')}"`;
  const lines = [
    headers.join(','),
    ...rows.map((r) =>
      [
        r.id,
        r.channel,
        r.sender ?? '',
        r.subject ?? '',
        r.content,
        r.classification,
        r.riskScore,
        r.riskLevel ?? '',
        new Date(r.timestamp).toISOString(),
        r.isDemoData ? 'Demo Sample' : 'Backend AI'
      ]
        .map(escape)
        .join(',')
    )
  ];
  return lines.join('\r\n');
}

/** Trigger a CSV file download in the browser */
function downloadCsv(csv, filename) {
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}

export default function HistoryView({
  history,
  initialClassificationFilter = 'all',
  onInspectResult,
  onEditAndRescan,
  onDeleteItem,
  onClearHistory,
  onResetDemoHistory,
  onNavigateDetect
}) {
  const [searchQuery, setSearchQuery] = useState('');
  const [channelFilter, setChannelFilter] = useState('all');
  const [classificationFilter, setClassificationFilter] = useState(initialClassificationFilter);
  const [sortField, setSortField] = useState('timestamp'); // 'timestamp' | 'riskScore'
  const [sortDir, setSortDir] = useState('desc'); // 'asc' | 'desc'

  useEffect(() => {
    setClassificationFilter(initialClassificationFilter);
  }, [initialClassificationFilter]);

  const handleSort = (field) => {
    if (sortField === field) {
      setSortDir((d) => (d === 'asc' ? 'desc' : 'asc'));
    } else {
      setSortField(field);
      setSortDir('desc');
    }
  };

  const filteredHistory = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    let results = history.filter((item) => {
      if (channelFilter !== 'all' && item.channel !== channelFilter) return false;
      if (classificationFilter !== 'all' && item.classification !== classificationFilter) return false;
      if (!q) return true;
      return (
        item.content.toLowerCase().includes(q) ||
        (item.sender && item.sender.toLowerCase().includes(q)) ||
        (item.subject && item.subject.toLowerCase().includes(q))
      );
    });

    // Sort
    results = [...results].sort((a, b) => {
      let va, vb;
      if (sortField === 'riskScore') {
        va = a.riskScore ?? 0;
        vb = b.riskScore ?? 0;
      } else {
        // timestamp (default)
        va = new Date(a.timestamp).getTime();
        vb = new Date(b.timestamp).getTime();
      }
      return sortDir === 'asc' ? va - vb : vb - va;
    });

    return results;
  }, [history, searchQuery, channelFilter, classificationFilter, sortField, sortDir]);

  const handleExportCsv = () => {
    const csv = buildCsv(filteredHistory);
    const stamp = new Date().toISOString().replace(/[:.]/g, '-').slice(0, 19);
    downloadCsv(csv, `ai-ps01-history-${stamp}.csv`);
  };

  return (
    <section className="card">
      <div className="history-toolbar">
        <div className="history-filters">
          <div className="search-input-wrap">
            <Search size={16} />
            <input
              type="text"
              className="form-control"
              placeholder="Search messages, senders, or URLs..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              aria-label="Search analysis history"
            />
          </div>

          <select
            className="form-control select-control"
            value={channelFilter}
            onChange={(e) => setChannelFilter(e.target.value)}
            aria-label="Filter by channel"
          >
            <option value="all">All Channels</option>
            <option value={CHANNELS.SMS}>SMS</option>
            <option value={CHANNELS.EMAIL}>Email</option>
            <option value={CHANNELS.URL}>URL</option>
          </select>

          <select
            className="form-control select-control"
            value={classificationFilter}
            onChange={(e) => setClassificationFilter(e.target.value)}
            aria-label="Filter by classification"
          >
            <option value="all">All Classifications</option>
            <option value={CLASSIFICATIONS.SAFE}>Safe</option>
            <option value={CLASSIFICATIONS.SUSPICIOUS}>Suspicious</option>
            <option value={CLASSIFICATIONS.FRAUDULENT}>Potentially Fraudulent</option>
          </select>
        </div>

        <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            onClick={handleExportCsv}
            disabled={filteredHistory.length === 0}
            title="Download visible rows as CSV"
          >
            <Download size={14} />
            Export CSV
          </button>
          <button type="button" className="btn btn-secondary btn-sm" onClick={onResetDemoHistory}>
            <RotateCcw size={14} />
            Restore Sample Data
          </button>
          <button
            type="button"
            className="btn btn-ghost btn-sm"
            onClick={onClearHistory}
            disabled={history.length === 0}
          >
            <Trash2 size={14} />
            Clear All
          </button>
        </div>
      </div>

      <div className="history-storage-bar">
        <span style={{ display: 'inline-flex', alignItems: 'center', gap: '6px' }}>
          <HardDrive size={13} color="#38bdf8" />
          History is persisted locally in browser <span className="mono">localStorage</span>.
        </span>
        <span>
          Showing <strong>{filteredHistory.length}</strong> of <strong>{history.length}</strong> records
        </span>
      </div>

      {history.length === 0 ? (
        <EmptyState
          icon={History}
          title="Analysis history is empty"
          description="Your analyzed SMS messages, emails, and URLs will appear here with risk scores and timestamps."
          actionLabel="Run a Scam Scan"
          onAction={onNavigateDetect}
        />
      ) : filteredHistory.length === 0 ? (
        <EmptyState
          icon={Search}
          title="No matching records"
          description="Try clearing your search query or selecting a different channel/classification filter."
          actionLabel="Reset Filters"
          onAction={() => {
            setSearchQuery('');
            setChannelFilter('all');
            setClassificationFilter('all');
          }}
        />
      ) : (
        <div className="table-wrap">
          <table className="data-table">
            <thead>
              <tr>
                <th>Channel</th>
                <th>Message / URL</th>
                <th>Category</th>
                <th>
                  <button
                    type="button"
                    className="sort-th-btn"
                    onClick={() => handleSort('riskScore')}
                    title="Sort by risk score"
                  >
                    Risk Score
                    <SortIcon field="riskScore" sortField={sortField} sortDir={sortDir} />
                  </button>
                </th>
                <th>
                  <button
                    type="button"
                    className="sort-th-btn"
                    onClick={() => handleSort('timestamp')}
                    title="Sort by timestamp"
                  >
                    Timestamp
                    <SortIcon field="timestamp" sortField={sortField} sortDir={sortDir} />
                  </button>
                </th>
                <th>Source</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredHistory.map((item) => (
                <tr key={item.id}>
                  <td>
                    <span className="channel-pill">
                      <ChannelIcon channel={item.channel} />
                      {item.channel}
                    </span>
                  </td>
                  <td>
                    <div style={{ color: 'var(--text-primary)', fontWeight: 500 }}>
                      {truncateText(item.content, 64)}
                    </div>
                    {(item.sender || item.subject) && (
                      <div style={{ fontSize: '0.76rem', color: 'var(--text-muted)', marginTop: 2 }}>
                        {item.sender ? `From: ${item.sender}` : ''}
                        {item.sender && item.subject ? ' • ' : ''}
                        {item.subject ? `Subject: ${truncateText(item.subject, 36)}` : ''}
                      </div>
                    )}
                  </td>
                  <td>
                    <StatusBadge classification={item.classification} />
                  </td>
                  <td>
                    <div className="score-bar-inline">
                      <div className="score-bar-track">
                        <div
                          className="score-bar-fill"
                          style={{
                            width: `${item.riskScore}%`,
                            backgroundColor: getScoreBarColor(item.classification)
                          }}
                        />
                      </div>
                      <span className="mono" style={{ fontWeight: 600 }}>
                        {item.riskScore}
                      </span>
                    </div>
                  </td>
                  <td className="mono">{formatTimestamp(item.timestamp)}</td>
                  <td>
                    <span style={{ fontSize: '0.76rem', fontWeight: 600, color: item.isDemoData ? '#c2410c' : '#15803d' }}>
                      {item.isDemoData ? 'Demo Sample' : 'Backend AI'}
                    </span>
                  </td>
                  <td>
                    <div style={{ display: 'flex', gap: '6px', flexWrap: 'nowrap' }}>
                      <button
                        type="button"
                        className="btn btn-secondary btn-sm"
                        onClick={() => onInspectResult(item)}
                        title="Inspect full analysis"
                      >
                        <Eye size={14} />
                        Inspect
                      </button>
                      <button
                        type="button"
                        className="btn btn-ghost btn-sm"
                        onClick={() => onEditAndRescan(item)}
                        title="Edit & re-scan in detector"
                        aria-label="Edit and re-scan"
                      >
                        <Pencil size={13} />
                      </button>
                      <button
                        type="button"
                        className="btn btn-ghost btn-sm"
                        onClick={() => onDeleteItem(item.id)}
                        title="Delete record"
                        aria-label="Delete record"
                      >
                        <Trash2 size={13} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}
