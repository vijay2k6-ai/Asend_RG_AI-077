import React from 'react';
import { CLASSIFICATIONS } from '../../data/demoData';

export default function RiskGauge({ score, classification, riskLevel }) {
  const radius = 66;
  const circumference = 2 * Math.PI * radius;
  const clamped = Math.max(0, Math.min(100, Number(score) || 0));
  const strokeDashoffset = circumference - (clamped / 100) * circumference;

  let strokeColor = '#ea580c';
  if (classification === CLASSIFICATIONS.SAFE) strokeColor = '#16a34a';
  if (classification === CLASSIFICATIONS.FRAUDULENT) strokeColor = '#dc2626';

  return (
    <div className="gauge-card">
      <div className="gauge-wrap">
        <svg width="172" height="172" viewBox="0 0 172 172" role="img" aria-label={`Risk score ${clamped} out of 100`}>
          <circle
            cx="86"
            cy="86"
            r={radius}
            fill="none"
            stroke="rgba(148, 163, 184, 0.16)"
            strokeWidth="14"
          />
          <circle
            cx="86"
            cy="86"
            r={radius}
            fill="none"
            stroke={strokeColor}
            strokeWidth="14"
            strokeLinecap="round"
            strokeDasharray={circumference}
            strokeDashoffset={strokeDashoffset}
            transform="rotate(-90 86 86)"
            style={{ transition: 'stroke-dashoffset 0.5s ease' }}
          />
        </svg>
        <div className="gauge-center">
          <span className="gauge-score mono" style={{ color: strokeColor }}>
            {clamped}
          </span>
          <span className="gauge-max">out of 100</span>
        </div>
      </div>

      <span className="risk-level-pill">
        Risk Level: <strong>{riskLevel}</strong>
      </span>

      <div className="threshold-meter" aria-label="Risk score threshold spectrum">
        <div className="threshold-bar">
          <span className="threshold-zone safe" style={{ width: '30%' }} />
          <span className="threshold-zone suspicious" style={{ width: '40%' }} />
          <span className="threshold-zone fraud" style={{ width: '30%' }} />
          <span
            className="threshold-marker"
            style={{ left: `${clamped}%`, borderColor: strokeColor }}
            title={`Score: ${clamped}/100`}
          />
        </div>
        <div className="threshold-labels mono">
          <span>0 Safe</span>
          <span>30 Suspicious</span>
          <span>70+ Fraud</span>
        </div>
      </div>
    </div>
  );
}
