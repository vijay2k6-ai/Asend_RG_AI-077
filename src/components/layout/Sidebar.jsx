import React from 'react';
import {
  Shield,
  LayoutDashboard,
  ScanSearch,
  FileSearch,
  History,
  Info,
  X
} from 'lucide-react';
import { isBackendConfigured } from '../../services/apiContract';

const NAV_ITEMS = [
  { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { id: 'detect', label: 'Scam Detection', icon: ScanSearch },
  { id: 'results', label: 'Analysis Results', icon: FileSearch },
  { id: 'history', label: 'Analysis History', icon: History },
  { id: 'about', label: 'About / How It Works', icon: Info }
];

export default function Sidebar({
  activeTab,
  onSelectTab,
  historyCount,
  isOpen,
  onClose
}) {
  const backendReady = isBackendConfigured();

  return (
    <>
      {isOpen && <div className="sidebar-backdrop" onClick={onClose} aria-hidden="true" />}
      <aside className={`sidebar ${isOpen ? 'open' : ''}`} aria-label="Primary Navigation">
        <div className="sidebar-brand">
          <div className="brand-lockup">
            <div className="brand-icon">
              <Shield size={20} />
            </div>
            <div>
              <h1 className="brand-title">AI-PS01</h1>
              <p className="brand-subtitle">Fraud Defense UI</p>
            </div>
          </div>
          <button
            type="button"
            className="sidebar-close-btn"
            onClick={onClose}
            aria-label="Close navigation menu"
          >
            <X size={18} />
          </button>
        </div>

        <nav className="sidebar-nav">
          <p className="nav-section-label">Threat Workspace</p>
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                className={`nav-item ${isActive ? 'active' : ''}`}
                onClick={() => {
                  onSelectTab(item.id);
                  onClose();
                }}
              >
                <Icon size={18} />
                <span>{item.label}</span>
                {item.id === 'history' && (
                  <span className="nav-badge">{historyCount}</span>
                )}
              </button>
            );
          })}
        </nav>

        <div className="sidebar-footer">
          <div className="api-status-card">
            <p className="api-status-title">
              <span className={`status-dot ${backendReady ? 'live' : 'demo'}`} />
              {backendReady ? 'Python API Connected' : 'Sample Demo Mode'}
            </p>
            <p className="api-status-desc">
              {backendReady
                ? 'Sending detection requests to configured backend endpoint.'
                : 'Awaiting teammates’ backend API contract. Using clearly labelled sample data.'}
            </p>
          </div>
        </div>
      </aside>
    </>
  );
}
