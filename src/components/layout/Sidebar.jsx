import React, { useState, useRef, useEffect } from 'react';
import {
  Shield,
  LayoutDashboard,
  ScanSearch,
  Camera,
  Upload,
  FileSearch,
  History,
  Globe,
  ShieldCheck,
  Info,
  Settings,
  MessageSquare,
  X,
  Check
} from 'lucide-react';
import { isBackendConfigured } from '../../services/apiContract';
import { useAppContext } from '../../contexts/AppContext';

const LANGUAGE_OPTIONS = [
  { code: 'en', label: 'English' },
  { code: 'hi', label: 'Hindi (हिन्दी)' },
  { code: 'kn', label: 'Kannada (ಕನ್ನಡ)' }
];

export default function Sidebar({
  activeTab,
  onSelectTab,
  historyCount,
  isOpen,
  onClose
}) {
  const backendReady = isBackendConfigured();
  const { t, language, setLanguage } = useAppContext();
  const [langOpen, setLangOpen] = useState(false);
  const langRef = useRef(null);

  useEffect(() => {
    if (!langOpen) return;
    const handler = (e) => {
      if (langRef.current && !langRef.current.contains(e.target)) setLangOpen(false);
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, [langOpen]);

  const handleSelectLang = (code) => {
    setLanguage(code);
    setLangOpen(false);
  };

  const handleNavKeyDown = (e) => {
    if (e.key === 'Escape') {
      if (langOpen) {
        setLangOpen(false);
        return;
      }
      if (isOpen) onClose();
      return;
    }

    if (e.key !== 'ArrowDown' && e.key !== 'ArrowUp') return;
    const navEl = e.currentTarget;
    const buttons = Array.from(navEl.querySelectorAll('button.nav-item'));
    const idx = buttons.indexOf(document.activeElement);
    if (idx === -1) return;
    e.preventDefault();
    const nextIdx = e.key === 'ArrowDown'
      ? (idx + 1) % buttons.length
      : (idx - 1 + buttons.length) % buttons.length;
    buttons[nextIdx]?.focus();
  };

  const WORKSPACE_TOP = [
    { id: 'dashboard', labelKey: 'nav.dashboard',           icon: LayoutDashboard },
    { id: 'detect',    labelKey: 'nav.detection',           icon: ScanSearch },
    { id: 'camera',    labelKey: 'camera.scanWithCamera',   icon: Camera },
    { id: 'upload',    labelKey: 'nav.fileUpload',          icon: Upload },
    { id: 'results',   labelKey: 'nav.results',             icon: FileSearch },
    { id: 'history',   labelKey: 'nav.history',             icon: History },
  ];

  const WORKSPACE_BOTTOM = [
    { id: 'tips',      labelKey: 'nav.safetyTips',          icon: ShieldCheck },
    { id: 'about',     labelKey: 'nav.about',               icon: Info },
  ];

  const PREFERENCES_ITEMS = [
    { id: 'settings',  labelKey: 'nav.settings',            icon: Settings },
    { id: 'feedback',  labelKey: 'nav.helpFeedback',        icon: MessageSquare },
  ];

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
              <h1 className="brand-title">SmartShield AI</h1>
              <p className="brand-subtitle">{t('nav.tagline')}</p>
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

        <nav className="sidebar-nav" onKeyDown={handleNavKeyDown} aria-label="Workspace Sections">
          {/* ── THREAT WORKSPACE ─────────────────────────────────── */}
          <p className="nav-section-label">{t('nav.workspace')}</p>

          {WORKSPACE_TOP.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                aria-current={isActive ? 'page' : undefined}
                className={`nav-item ${isActive ? 'active' : ''}`}
                onClick={() => { onSelectTab(item.id); onClose(); }}
              >
                <Icon size={18} />
                <span>{t(item.labelKey)}</span>
                {item.id === 'history' && (
                  <span className="nav-badge">{historyCount}</span>
                )}
              </button>
            );
          })}

          {/* ── 7. Languages ─────────────────────────────────────── */}
          <div ref={langRef} className="sidebar-lang-wrap">
            <button
              type="button"
              className={`nav-item sidebar-lang-btn ${langOpen ? 'active' : ''}`}
              onClick={() => setLangOpen((v) => !v)}
              aria-expanded={langOpen}
              aria-haspopup="listbox"
            >
              <Globe size={18} />
              <span>{t('nav.languages')}</span>
              <span className="lang-badge">{language.toUpperCase()}</span>
            </button>

            {langOpen && (
              <div className="lang-dropdown" role="listbox" aria-label="Select language">
                {LANGUAGE_OPTIONS.map((opt) => (
                  <button
                    key={opt.code}
                    type="button"
                    role="option"
                    aria-selected={language === opt.code}
                    className={`lang-option ${language === opt.code ? 'active' : ''}`}
                    onClick={() => handleSelectLang(opt.code)}
                  >
                    <span className="lang-option-label">{opt.label}</span>
                    {language === opt.code && <Check size={14} className="lang-check" />}
                  </button>
                ))}
              </div>
            )}
          </div>

          {WORKSPACE_BOTTOM.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                aria-current={isActive ? 'page' : undefined}
                className={`nav-item ${isActive ? 'active' : ''}`}
                onClick={() => { onSelectTab(item.id); onClose(); }}
              >
                <Icon size={18} />
                <span>{t(item.labelKey)}</span>
              </button>
            );
          })}

          {/* ── PREFERENCES ──────────────────────────────────────── */}
          <p className="nav-section-label" style={{ marginTop: 14 }}>
            {t('nav.preferences')}
          </p>

          {PREFERENCES_ITEMS.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                aria-current={isActive ? 'page' : undefined}
                className={`nav-item ${isActive ? 'active' : ''}`}
                onClick={() => { onSelectTab(item.id); onClose(); }}
              >
                <Icon size={18} />
                <span>{t(item.labelKey)}</span>
              </button>
            );
          })}
        </nav>

        <div className="sidebar-footer">
          <div className="api-status-card">
            <p className="api-status-title">
              <span className={`status-dot ${backendReady ? 'live' : 'demo'}`} />
              {backendReady ? t('common.apiStatus.live') : t('common.apiStatus.demo')}
            </p>
            <p className="api-status-desc">
              {backendReady ? t('common.apiDesc.live') : t('common.apiDesc.demo')}
            </p>
          </div>
        </div>
      </aside>
    </>
  );
}
