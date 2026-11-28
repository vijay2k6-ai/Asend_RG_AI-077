import React from 'react';
import { Shield, ShieldCheck, AlertTriangle, ShieldAlert } from 'lucide-react';
import { CLASSIFICATIONS } from '../../data/demoData';

export default function StatsCards({ history, onFilterHistory }) {
  const total = history.length;
  const safeCount = history.filter((item) => item.classification === CLASSIFICATIONS.SAFE).length;
  const suspiciousCount = history.filter((item) => item.classification === CLASSIFICATIONS.SUSPICIOUS).length;
  const fraudCount = history.filter((item) => item.classification === CLASSIFICATIONS.FRAUDULENT).length;

  const pct = (count) => (total === 0 ? '0%' : `${Math.round((count / total) * 100)}%`);

  const cards = [
    {
      label: 'Total Analyses',
      filterValue: 'all',
      value: total,
      share: total === 1 ? '1 record' : `${total} records`,
      icon: Shield,
      variant: 'total'
    },
    {
      label: 'Safe Messages',
      filterValue: CLASSIFICATIONS.SAFE,
      value: safeCount,
      share: `${pct(safeCount)} of total`,
      icon: ShieldCheck,
      variant: 'safe'
    },
    {
      label: 'Suspicious Messages',
      filterValue: CLASSIFICATIONS.SUSPICIOUS,
      value: suspiciousCount,
      share: `${pct(suspiciousCount)} of total`,
      icon: AlertTriangle,
      variant: 'suspicious'
    },
    {
      label: 'Potentially Fraudulent',
      filterValue: CLASSIFICATIONS.FRAUDULENT,
      value: fraudCount,
      share: `${pct(fraudCount)} of total`,
      icon: ShieldAlert,
      variant: 'fraud'
    }
  ];

  return (
    <section className="kpi-grid" aria-label="Summary Metrics">
      {cards.map((card) => {
        const Icon = card.icon;
        return (
          <button
            key={card.label}
            type="button"
            className="kpi-card kpi-card-btn"
            onClick={() => onFilterHistory?.(card.filterValue)}
            title={`View ${card.label.toLowerCase()} in history`}
          >
            <div className="kpi-top">
              <p className="kpi-label">{card.label}</p>
              <div className={`kpi-icon ${card.variant}`}>
                <Icon size={19} />
              </div>
            </div>
            <div className="kpi-value-row">
              <p className="kpi-value">{card.value}</p>
              <span className="kpi-share">{card.share}</span>
            </div>
          </button>
        );
      })}
    </section>
  );
}
