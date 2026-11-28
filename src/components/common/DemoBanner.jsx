import React from 'react';
import { FlaskConical, ArrowRight } from 'lucide-react';
import { isBackendConfigured } from '../../services/apiContract';

export default function DemoBanner({ onNavigateAbout }) {
  if (isBackendConfigured()) {
    return null;
  }

  return (
    <div className="demo-banner" role="status">
      <div className="demo-banner-main">
        <FlaskConical size={18} className="demo-banner-icon" />
        <span>
          <strong>Demo Mode (Sample Data Only):</strong> Teammates&apos; Python backend API contract is not
          connected yet. Current scores and explanations are sample frontend previews — not live AI predictions.
        </span>
      </div>
      {onNavigateAbout && (
        <button type="button" className="btn btn-secondary btn-sm" onClick={onNavigateAbout}>
          API Integration Status
          <ArrowRight size={14} />
        </button>
      )}
    </div>
  );
}
