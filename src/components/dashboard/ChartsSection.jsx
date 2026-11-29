import React, { useState } from 'react';
import { PieChart, BarChart3, MessageSquare, Mail, Link2 } from 'lucide-react';
import { CHANNELS, CLASSIFICATIONS } from '../../data/demoData';

export default function ChartsSection({ history, onFilterHistory }) {
  const [hoveredSegment, setHoveredSegment] = useState(null);

  const total = history.length;
  const safeCount = history.filter((i) => i.classification === CLASSIFICATIONS.SAFE).length;
  const suspiciousCount = history.filter((i) => i.classification === CLASSIFICATIONS.SUSPICIOUS).length;
  const fraudCount = history.filter((i) => i.classification === CLASSIFICATIONS.FRAUDULENT).length;

  // SVG Donut geometry
  const radius = 72;
  const circumference = 2 * Math.PI * radius;

  const segments = [
    { label: 'Safe', filterValue: CLASSIFICATIONS.SAFE, count: safeCount, color: '#16a34a' },
    { label: 'Suspicious', filterValue: CLASSIFICATIONS.SUSPICIOUS, count: suspiciousCount, color: '#ea580c' },
    {
      label: 'Potentially Fraudulent',
      filterValue: CLASSIFICATIONS.FRAUDULENT,
      count: fraudCount,
      color: '#dc2626'
    }
  ];

  let cumulativeOffset = 0;
  const arcs = segments.map((seg) => {
    const ratio = total > 0 ? seg.count / total : 0;
    const strokeLength = ratio * circumference;
    const arc = {
      ...seg,
      strokeDasharray: `${strokeLength} ${circumference}`,
      strokeDashoffset: -cumulativeOffset
    };
    cumulativeOffset += strokeLength;
    return arc;
  });

  const activeSeg = segments.find((s) => s.label === hoveredSegment);

  const channels = [
    { id: CHANNELS.SMS, label: 'SMS Messages', icon: MessageSquare },
    { id: CHANNELS.EMAIL, label: 'Emails', icon: Mail },
    { id: CHANNELS.URL, label: 'URLs', icon: Link2 }
  ];

  return (
    <section className="charts-grid" aria-label="Threat Distribution Charts">
      <div className="card">
        <div className="card-header">
          <div>
            <h3 className="card-title">
              <PieChart size={18} color="#38bdf8" />
              Classification Breakdown
            </h3>
            <p className="card-subtitle">Share of Safe, Suspicious, and Potentially Fraudulent items</p>
          </div>
        </div>

        <div className="donut-layout">
          <div className="donut-svg-wrap">
            <svg width="196" height="196" viewBox="0 0 196 196" role="img" aria-label="Classification donut chart">
              <circle
                cx="98"
                cy="98"
                r={radius}
                fill="none"
                stroke="rgba(148, 163, 184, 0.14)"
                strokeWidth="22"
              />
              {total > 0 &&
                arcs.map((arc) =>
                  arc.count > 0 ? (
                    <circle
                      key={arc.label}
                      cx="98"
                      cy="98"
                      r={radius}
                      fill="none"
                      stroke={arc.color}
                      strokeWidth={hoveredSegment === arc.label ? '26' : '22'}
                      strokeDasharray={arc.strokeDasharray}
                      strokeDashoffset={arc.strokeDashoffset}
                      transform="rotate(-90 98 98)"
                      style={{ cursor: 'pointer', transition: 'stroke-width 0.15s ease' }}
                      onMouseEnter={() => setHoveredSegment(arc.label)}
                      onMouseLeave={() => setHoveredSegment(null)}
                      onClick={() => onFilterHistory?.(arc.filterValue)}
                    />
                  ) : null
                )}
            </svg>
            <div className="donut-center">
              <span className="donut-center-num">{activeSeg ? activeSeg.count : total}</span>
              <span className="donut-center-label">{activeSeg ? activeSeg.label : 'Analyzed'}</span>
            </div>
          </div>

          <div className="chart-legend">
            {segments.map((seg) => {
              const pct = total > 0 ? Math.round((seg.count / total) * 100) : 0;
              return (
                <button
                  key={seg.label}
                  type="button"
                  className={`legend-item legend-item-btn ${hoveredSegment === seg.label ? 'active' : ''}`}
                  onMouseEnter={() => setHoveredSegment(seg.label)}
                  onMouseLeave={() => setHoveredSegment(null)}
                  onClick={() => onFilterHistory?.(seg.filterValue)}
                  title={`Filter history by ${seg.label}`}
                >
                  <span className="legend-left">
                    <span className="legend-swatch" style={{ backgroundColor: seg.color }} />
                    {seg.label}
                  </span>
                  <span className="legend-right">
                    {seg.count} ({pct}%)
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      <div className="card">
        <div className="card-header">
          <div>
            <h3 className="card-title">
              <BarChart3 size={18} color="#38bdf8" />
              Channel Risk Distribution
            </h3>
            <p className="card-subtitle">Risk breakdown across SMS, Email, and URL inspections</p>
          </div>
        </div>

        <div className="bar-chart-list">
          {channels.map((ch) => {
            const Icon = ch.icon;
            const items = history.filter((item) => item.channel === ch.id);
            const chTotal = items.length;
            const chSafe = items.filter((i) => i.classification === CLASSIFICATIONS.SAFE).length;
            const chSusp = items.filter((i) => i.classification === CLASSIFICATIONS.SUSPICIOUS).length;
            const chFraud = items.filter((i) => i.classification === CLASSIFICATIONS.FRAUDULENT).length;
            const avgRisk =
              chTotal > 0 ? Math.round(items.reduce((acc, cur) => acc + cur.riskScore, 0) / chTotal) : 0;

            return (
              <div key={ch.id}>
                <div className="bar-row-header">
                  <span className="bar-channel-name">
                    <Icon size={15} color="#38bdf8" />
                    {ch.label}
                  </span>
                  <span className="bar-channel-meta">
                    {chTotal} scans • Avg Risk: <strong className="mono">{avgRisk}/100</strong>
                  </span>
                </div>
                <div className="stacked-track" title={`Safe: ${chSafe}, Suspicious: ${chSusp}, Fraudulent: ${chFraud}`}>
                  {chTotal > 0 && (
                    <>
                      <div className="stacked-seg-safe" style={{ width: `${(chSafe / chTotal) * 100}%` }} />
                      <div className="stacked-seg-suspicious" style={{ width: `${(chSusp / chTotal) * 100}%` }} />
                      <div className="stacked-seg-fraud" style={{ width: `${(chFraud / chTotal) * 100}%` }} />
                    </>
                  )}
                </div>
              </div>
            );
          })}

          <div className="bar-inline-legend">
            <span>
              <span className="legend-swatch" style={{ backgroundColor: '#10b981' }} /> Safe
            </span>
            <span>
              <span className="legend-swatch" style={{ backgroundColor: '#f59e0b' }} /> Suspicious
            </span>
            <span>
              <span className="legend-swatch" style={{ backgroundColor: '#ef4444' }} /> Potentially Fraudulent
            </span>
          </div>
        </div>
      </div>
    </section>
  );
}
