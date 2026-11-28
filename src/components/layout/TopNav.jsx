import React from 'react';
import { Menu, ScanSearch, FlaskConical, Radio } from 'lucide-react';
import { isBackendConfigured } from '../../services/apiContract';

const VIEW_META = {
  dashboard: {
    title: 'Security Overview Dashboard',
    subtitle: 'AI-Powered Scam, Phishing & Digital Fraud Detection System (AI-PS01)'
  },
  detect: {
    title: 'Multi-Channel Scam Detection',
    subtitle: 'Analyze suspicious SMS messages, emails, and URLs with explainable output'
  },
  results: {
    title: 'Explainable Analysis Results',
    subtitle: 'Risk score breakdown, highlighted phrases, URL indicators, and rationale'
  },
  history: {
    title: 'Analysis History Log',
    subtitle: 'Review past inspections, risk scores, classifications, and timestamps'
  },
  about: {
    title: 'About AI-PS01 & How It Works',
    subtitle: 'Architecture, detection pipeline, and Python backend integration guide'
  }
};

export default function TopNav({ activeTab, onOpenSidebar, onQuickAnalyze }) {
  const meta = VIEW_META[activeTab] || VIEW_META.dashboard;
  const backendReady = isBackendConfigured();

  return (
    <header className="topnav">
      <div className="topnav-left">
        <button
          type="button"
          className="mobile-menu-btn"
          onClick={onOpenSidebar}
          aria-label="Open navigation menu"
        >
          <Menu size={20} />
        </button>
        <div className="topnav-title-group">
          <h2>{meta.title}</h2>
          <p>{meta.subtitle}</p>
        </div>
      </div>

      <div className="topnav-actions">
        <span className={`mode-pill ${backendReady ? 'live' : ''}`}>
          {backendReady ? <Radio size={14} /> : <FlaskConical size={14} />}
          <span className="hide-mobile">
            {backendReady ? 'Live Backend' : 'Demo Mode (Sample Data)'}
          </span>
        </span>
        {activeTab !== 'detect' && (
          <button type="button" className="btn btn-primary btn-sm" onClick={onQuickAnalyze}>
            <ScanSearch size={15} />
            <span className="hide-mobile">New Scan</span>
          </button>
        )}
      </div>
    </header>
  );
}
