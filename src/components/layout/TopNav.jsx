import React, { useState, useRef, useEffect, useMemo } from 'react';
import {
  Menu,
  Shield,
  Search,
  X,
  MoreVertical,
  Inbox,
  AlertTriangle,
  ShieldCheck,
  ShieldAlert,
  Settings,
  HelpCircle,
  MessageSquare,
  User,
  LogOut,
  ChevronDown,
  LayoutDashboard,
  ScanSearch,
  FileSearch,
  History,
  Info,
  Sun,
  Moon,
  Lock,
  Mic,
  Square,
  RotateCcw
} from 'lucide-react';
import { CLASSIFICATIONS } from '../../data/demoData';
import { truncateText } from '../../utils/formatters';
import { useAppContext } from '../../contexts/AppContext';
import { useVoiceInput, VOICE_LANG_OPTIONS } from '../../hooks/useVoiceInput';

function getInitials(name, email) {
  const source = (name || email || 'U').trim();
  const parts = source.split(/\s+/);
  if (parts.length >= 2) {
    return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
  }
  return source.slice(0, 2).toUpperCase();
}

export default function TopNav({
  activeTab,
  history = [],
  userSession = null,
  onOpenSidebar,
  onSelectTab,
  onNavigateHistory,
  onInspectResult,
  onNavigateSection,
  onSignInClick,
  onSignOut,
  onProfileClick
}) {
  const { theme, setTheme, language, t } = useAppContext();
  const isDark = theme === 'dark';

  const [searchQuery, setSearchQuery] = useState('');
  const [searchOpen, setSearchOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const preVoiceQueryRef = useRef('');

  const {
    isListening,
    interimText,
    errorCode,
    speechLang,
    setSpeechLang,
    startListening,
    stopListening,
    cancelListening,
    retryListening
  } = useVoiceInput({
    appLanguage: language,
    onTranscript: (spoken) => {
      const base = preVoiceQueryRef.current ? `${preVoiceQueryRef.current} ` : '';
      setSearchQuery(`${base}${spoken}`.trim());
      setSearchOpen(true);
    },
    onCancelRestore: () => {
      setSearchQuery(preVoiceQueryRef.current);
    }
  });

  const handleMicClick = () => {
    if (isListening) {
      stopListening();
    } else {
      preVoiceQueryRef.current = searchQuery.trim();
      startListening();
    }
  };

  const getVoiceErrorMessage = (code) => {
    if (code === 'permission-denied') return t('voice.errPermDenied');
    if (code === 'mic-unavailable') return t('voice.errUnavailable');
    if (code === 'not-supported') return t('voice.errUnsupported');
    if (code === 'no-speech') return t('voice.errNoSpeech');
    return t('voice.errFailed');
  };

  const searchRef = useRef(null);
  const menuRef = useRef(null);
  const profileRef = useRef(null);

  const SECTION_ITEMS = useMemo(() => [
    { id: 'dashboard', label: t('nav.dashboard'), keywords: 'home overview stats charts quick check', icon: LayoutDashboard },
    { id: 'detect', label: t('nav.detection'), keywords: 'scan analyze sms email url phone form', icon: ScanSearch },
    { id: 'camera', label: t('camera.scanWithCamera'), keywords: 'camera ocr lens photo gallery', icon: ScanSearch },
    { id: 'upload', label: t('nav.fileUpload'), keywords: 'upload file pdf txt jpg png', icon: FileSearch },
    { id: 'results', label: t('nav.results'), keywords: 'risk score breakdown phrases indicators', icon: FileSearch },
    { id: 'history', label: t('nav.history'), keywords: 'log past scans export csv filter', icon: History },
    { id: 'tips', label: t('nav.safetyTips'), keywords: 'cyber safety tips guide phishing smishing', icon: ShieldCheck },
    { id: 'about', label: t('nav.about'), keywords: 'pipeline architecture tiers', icon: Info },
    { id: 'settings', label: t('nav.settings'), keywords: 'theme language privacy controls', icon: Settings },
    { id: 'feedback', label: t('nav.helpFeedback'), keywords: 'feedback help report issue', icon: MessageSquare }
  ], [t]);

  // Close any open dropdown when clicking outside or pressing Escape
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (searchRef.current && !searchRef.current.contains(e.target)) {
        setSearchOpen(false);
      }
      if (menuRef.current && !menuRef.current.contains(e.target)) {
        setMenuOpen(false);
      }
      if (profileRef.current && !profileRef.current.contains(e.target)) {
        setProfileOpen(false);
      }
    };

    const handleEscape = (e) => {
      if (e.key === 'Escape') {
        setSearchOpen(false);
        setMenuOpen(false);
        setProfileOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleEscape);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleEscape);
    };
  }, []);

  const searchResults = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return { sections: [], historyItems: [] };

    const sections = SECTION_ITEMS.filter(
      (item) =>
        item.label.toLowerCase().includes(q) ||
        item.keywords.toLowerCase().includes(q)
    ).slice(0, 5);

    const historyItems = history
      .filter(
        (item) =>
          item.content?.toLowerCase().includes(q) ||
          item.channel?.toLowerCase().includes(q) ||
          item.classification?.toLowerCase().includes(q) ||
          item.sender?.toLowerCase().includes(q) ||
          item.subject?.toLowerCase().includes(q)
      )
      .slice(0, 5);

    return { sections, historyItems };
  }, [searchQuery, history, SECTION_ITEMS]);

  const hasSearchResults =
    searchResults.sections.length > 0 || searchResults.historyItems.length > 0;

  const handleSelectSectionResult = (targetId) => {
    setSearchOpen(false);
    setSearchQuery('');
    if (targetId.includes('#')) {
      const [tab, anchor] = targetId.split('#');
      onNavigateSection?.(tab, anchor);
    } else {
      onSelectTab?.(targetId);
    }
  };

  const handleSelectHistoryResult = (item) => {
    setSearchOpen(false);
    setSearchQuery('');
    onInspectResult?.(item);
  };

  const threeDotItems = [
    {
      label: t('topnav.primary'),
      icon: Inbox,
      onClick: () => onSelectTab?.('dashboard')
    },
    {
      label: t('topnav.spam'),
      icon: AlertTriangle,
      onClick: () => onNavigateHistory?.(CLASSIFICATIONS.SUSPICIOUS)
    },
    {
      label: t('topnav.safe'),
      icon: ShieldCheck,
      onClick: () => onNavigateHistory?.(CLASSIFICATIONS.SAFE)
    },
    {
      label: t('topnav.potentiallyFraud'),
      icon: ShieldAlert,
      onClick: () => onNavigateHistory?.(CLASSIFICATIONS.FRAUDULENT),
      dividerAfter: true
    },
    {
      label: t('nav.settings'),
      icon: Settings,
      onClick: () => onSelectTab?.('settings')
    },
    {
      label: t('topnav.help'),
      icon: HelpCircle,
      onClick: () => onSelectTab?.('about')
    },
    {
      label: t('topnav.feedback'),
      icon: MessageSquare,
      onClick: () => onSelectTab?.('feedback')
    }
  ];

  const displayName =
    userSession?.name ||
    (userSession?.email ? userSession.email.split('@')[0] : '');

  return (
    <header className="topnav">
      {/* 1. Top-left: Mobile Menu + Clickable SmartShield AI Logo */}
      <div className="topnav-left">
        <button
          type="button"
          className="mobile-menu-btn"
          onClick={onOpenSidebar}
          aria-label="Open navigation menu"
        >
          <Menu size={20} />
        </button>

        <button
          type="button"
          className="topnav-logo-btn"
          onClick={() => onSelectTab?.('dashboard')}
          aria-label="Go to SmartShield AI Dashboard"
          title="SmartShield AI"
        >
          <span className="topnav-logo-icon">
            <Shield size={18} strokeWidth={2.2} />
          </span>
          <span className="topnav-logo-text">SmartShield AI</span>
        </button>
      </div>

      {/* 2. Top-middle: Global Search Bar */}
      <div className="topnav-search-wrap" ref={searchRef}>
        <div className="topnav-search-box">
          <Search size={16} className="topnav-search-icon" />
          <input
            type="text"
            className="topnav-search-input"
            placeholder={t('topnav.searchPlaceholder')}
            value={searchQuery}
            onFocus={() => setSearchOpen(true)}
            onChange={(e) => {
              setSearchQuery(e.target.value);
              setSearchOpen(true);
            }}
            aria-label={t('topnav.searchPlaceholder')}
          />
          {searchQuery && (
            <button
              type="button"
              className="topnav-search-clear"
              onClick={() => setSearchQuery('')}
              aria-label="Clear search"
            >
              <X size={14} />
            </button>
          )}
          <button
            type="button"
            className={`topnav-mic-btn ${isListening ? 'listening' : ''}`}
            onClick={handleMicClick}
            title={t('voice.tooltip')}
            aria-label={t('voice.tooltip')}
            aria-pressed={isListening}
          >
            <Mic size={16} aria-hidden="true" />
          </button>
        </div>

        {(isListening || errorCode) && (
          <div className="voice-popover" role="status" aria-live="polite">
            {isListening ? (
              <div className="voice-listening-row">
                <span className="voice-pulse-dot" aria-hidden="true" />
                <div className="voice-status-text-wrap">
                  <span className="voice-listening-label">{t('voice.listening')}</span>
                  {interimText && <span className="voice-interim-text">"{interimText}"</span>}
                </div>
              </div>
            ) : (
              <div className="voice-error-row">
                <AlertTriangle size={15} className="voice-error-icon" aria-hidden="true" />
                <span>{getVoiceErrorMessage(errorCode)}</span>
              </div>
            )}

            <div className="voice-controls-row">
              <select
                className="voice-lang-select"
                value={speechLang}
                onChange={(e) => setSpeechLang(e.target.value)}
                aria-label={t('voice.langLabel')}
              >
                {VOICE_LANG_OPTIONS.map((opt) => (
                  <option key={opt.code} value={opt.code}>{opt.label}</option>
                ))}
              </select>

              <div className="voice-action-btns">
                {isListening && (
                  <button type="button" className="btn btn-secondary btn-xs" onClick={stopListening}>
                    <Square size={12} aria-hidden="true" />
                    <span>{t('voice.stop')}</span>
                  </button>
                )}
                {errorCode && (
                  <button type="button" className="btn btn-primary btn-xs" onClick={retryListening}>
                    <RotateCcw size={12} aria-hidden="true" />
                    <span>{t('voice.retry')}</span>
                  </button>
                )}
                <button type="button" className="btn btn-ghost btn-xs" onClick={cancelListening}>
                  <X size={12} aria-hidden="true" />
                  <span>{t('voice.cancel')}</span>
                </button>
              </div>
            </div>
          </div>
        )}

        {searchOpen && searchQuery.trim() && (
          <div className="header-dropdown search-dropdown" role="listbox" aria-label="Search results">
            {!hasSearchResults ? (
              <div className="search-empty">
                {t('topnav.noMatch')} &ldquo;{searchQuery.trim()}&rdquo;
              </div>
            ) : (
              <>
                {searchResults.sections.length > 0 && (
                  <div className="search-group">
                    <p className="search-group-label">{t('topnav.sections')}</p>
                    {searchResults.sections.map((sec) => {
                      const Icon = sec.icon;
                      return (
                        <button
                          key={sec.id}
                          type="button"
                          className="dropdown-item"
                          onClick={() => handleSelectSectionResult(sec.id)}
                        >
                          <Icon size={15} className="dropdown-item-icon" />
                          <span className="dropdown-item-text">{sec.label}</span>
                          <span className="search-kind-tag">Page</span>
                        </button>
                      );
                    })}
                  </div>
                )}

                {searchResults.historyItems.length > 0 && (
                  <div className="search-group">
                    <p className="search-group-label">{t('topnav.historyGroup')}</p>
                    {searchResults.historyItems.map((item) => (
                      <button
                        key={item.id}
                        type="button"
                        className="dropdown-item"
                        onClick={() => handleSelectHistoryResult(item)}
                      >
                        <History size={15} className="dropdown-item-icon" />
                        <span className="dropdown-item-text">
                          {truncateText(item.content, 44)}
                        </span>
                        <span className="search-kind-tag">
                          {item.classification === 'Safe'
                            ? t('classifications.safe')
                            : item.classification === 'Suspicious'
                            ? t('classifications.suspicious')
                            : t('classifications.fraudulent')}
                        </span>
                      </button>
                    ))}
                  </div>
                )}
              </>
            )}
          </div>
        )}
      </div>

      {/* 3 & 4. Top-right: Theme Toggle + Three-dot Menu + Sign In / User Profile */}
      <div className="topnav-actions">
        {/* Theme Toggle Switch */}
        <button
          type="button"
          className={`theme-toggle-btn ${isDark ? 'dark' : 'light'}`}
          onClick={() => setTheme(isDark ? 'light' : 'dark')}
          aria-label={isDark ? t('settings.light') : t('settings.dark')}
          title={isDark ? t('settings.light') : t('settings.dark')}
        >
          <Sun size={13} className="toggle-icon toggle-icon--sun" aria-hidden="true" />
          <span className="theme-toggle-track">
            <span className="theme-toggle-thumb" />
          </span>
          <Moon size={13} className="toggle-icon toggle-icon--moon" aria-hidden="true" />
        </button>

        {/* Vertical Three-dot Menu */}
        <div className="dropdown-anchor" ref={menuRef}>
          <button
            type="button"
            className={`topnav-icon-btn ${menuOpen ? 'active' : ''}`}
            onClick={() => {
              setMenuOpen((prev) => !prev);
              setProfileOpen(false);
            }}
            aria-label="Open quick navigation menu"
            aria-expanded={menuOpen}
            aria-haspopup="menu"
          >
            <MoreVertical size={18} />
          </button>

          {menuOpen && (
            <div className="header-dropdown header-dropdown--right" role="menu">
              {threeDotItems.map((item) => {
                const Icon = item.icon;
                return (
                  <React.Fragment key={item.label}>
                    <button
                      type="button"
                      className="dropdown-item"
                      role="menuitem"
                      onClick={() => {
                        setMenuOpen(false);
                        item.onClick();
                      }}
                    >
                      <Icon size={15} className="dropdown-item-icon" />
                      <span className="dropdown-item-text">{item.label}</span>
                    </button>
                    {item.dividerAfter && <div className="dropdown-divider" />}
                  </React.Fragment>
                );
              })}
            </div>
          )}
        </div>

        {/* Sign In Button OR User Profile Dropdown */}
        {!userSession ? (
          <button
            type="button"
            className="topnav-signin-btn"
            onClick={onSignInClick}
          >
            <User size={15} />
            <span>{t('nav.signIn')}</span>
          </button>
        ) : (
          <div className="dropdown-anchor" ref={profileRef}>
            <button
              type="button"
              className={`topnav-profile-btn ${profileOpen ? 'active' : ''}`}
              onClick={() => {
                setProfileOpen((prev) => !prev);
                setMenuOpen(false);
              }}
              aria-expanded={profileOpen}
              aria-haspopup="menu"
            >
              <span className="profile-avatar">
                {getInitials(displayName, userSession.email)}
              </span>
              <span className="profile-name hide-mobile">{displayName}</span>
              <ChevronDown size={14} className="profile-chevron hide-mobile" />
            </button>

            {profileOpen && (
              <div className="header-dropdown header-dropdown--right profile-dropdown" role="menu">
                <div className="profile-dropdown-header">
                  <p className="profile-dropdown-name">{displayName}</p>
                  <p className="profile-dropdown-email">{userSession.email}</p>
                </div>
                <div className="dropdown-divider" />
                <button
                  type="button"
                  className="dropdown-item"
                  role="menuitem"
                  onClick={() => {
                    setProfileOpen(false);
                    onProfileClick?.();
                  }}
                >
                  <User size={15} className="dropdown-item-icon" />
                  <span className="dropdown-item-text">{t('nav.profile')}</span>
                </button>
                <button
                  type="button"
                  className="dropdown-item"
                  role="menuitem"
                  onClick={() => {
                    setProfileOpen(false);
                    onSelectTab?.('settings');
                  }}
                >
                  <Settings size={15} className="dropdown-item-icon" />
                  <span className="dropdown-item-text">{t('nav.settings')}</span>
                </button>
                <div className="dropdown-divider" />
                <button
                  type="button"
                  className="dropdown-item dropdown-item--danger"
                  role="menuitem"
                  onClick={() => {
                    setProfileOpen(false);
                    onSignOut?.();
                  }}
                >
                  <LogOut size={15} className="dropdown-item-icon" />
                  <span className="dropdown-item-text">{t('nav.signOut')}</span>
                </button>
              </div>
            )}
          </div>
        )}
      </div>
    </header>
  );
}
