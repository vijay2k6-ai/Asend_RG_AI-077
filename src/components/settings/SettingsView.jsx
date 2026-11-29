import React, { useState } from 'react';
import {
  Settings,
  Globe,
  Sun,
  Moon,
  Accessibility,
  Type,
  Contrast,
  Keyboard,
  Focus,
  Sparkles,
  Volume2,
  Palette,
  RotateCcw
} from 'lucide-react';
import { useAppContext } from '../../contexts/AppContext';
import PrivacyControlsView from '../privacy/PrivacyControlsView';
import StatusBadge from '../common/StatusBadge';
import { CLASSIFICATIONS } from '../../data/demoData';

export default function SettingsView({
  history = [],
  onDeleteHistoryItem,
  onClearHistory,
  onNavigateHistory
}) {
  const {
    language,
    setLanguage,
    theme,
    setTheme,
    accessibility,
    updateAccessibility,
    resetAccessibility,
    announce,
    t
  } = useAppContext();
  const [saved, setSaved] = useState(false);

  const flashSaved = (msg) => {
    setSaved(true);
    if (msg) announce(msg);
    setTimeout(() => setSaved(false), 1800);
  };

  const handleLangChange = (e) => {
    setLanguage(e.target.value);
    flashSaved(t('settings.saved'));
  };

  const handleTheme = (val) => {
    setTheme(val);
    flashSaved(t('settings.saved'));
  };

  const handleTextSize = (size) => {
    updateAccessibility({ textSize: size });
    flashSaved(`${t('a11y.textSize')}: ${size}`);
  };

  const handleToggleA11y = (key, label) => {
    const nextVal = !accessibility[key];
    updateAccessibility({ [key]: nextVal });
    flashSaved(`${label}: ${nextVal ? 'ON' : 'OFF'}`);
  };

  const handleResetA11y = () => {
    resetAccessibility();
    flashSaved(t('a11y.resetSuccess'));
  };

  const TEXT_SIZE_OPTIONS = [
    { id: 'small', label: t('a11y.sizeSmall'), sample: '14px' },
    { id: 'default', label: t('a11y.sizeDefault'), sample: '16px' },
    { id: 'large', label: t('a11y.sizeLarge'), sample: '18px' },
    { id: 'xlarge', label: t('a11y.sizeXLarge'), sample: '20px' }
  ];

  const A11Y_TOGGLES = [
    {
      key: 'highContrast',
      icon: Contrast,
      title: t('a11y.highContrastTitle'),
      desc: t('a11y.highContrastDesc')
    },
    {
      key: 'focusIndicators',
      icon: Focus,
      title: t('a11y.focusTitle'),
      desc: t('a11y.focusDesc')
    },
    {
      key: 'reduceMotion',
      icon: Sparkles,
      title: t('a11y.reduceMotionTitle'),
      desc: t('a11y.reduceMotionDesc')
    },
    {
      key: 'screenReaderSupport',
      icon: Volume2,
      title: t('a11y.screenReaderTitle'),
      desc: t('a11y.screenReaderDesc')
    },
    {
      key: 'colorAccessible',
      icon: Palette,
      title: t('a11y.colorAccessTitle'),
      desc: t('a11y.colorAccessDesc')
    }
  ];

  return (
    <div className="view-container settings-view-container">
      <div className="view-header">
        <div className="view-header-main">
          <div className="view-title-wrap">
            <div className="view-icon-badge">
              <Settings size={22} aria-hidden="true" />
            </div>
            <div>
              <h1 className="view-title">{t('settings.title')}</h1>
              <p className="view-subtitle">{t('settings.subtitle')}</p>
            </div>
          </div>
          {saved && (
            <span role="status" aria-live="polite" style={{ fontSize: '0.85rem', color: '#16a34a', fontWeight: 600 }}>
              ✓ {t('settings.saved')}
            </span>
          )}
        </div>
      </div>

      {/* Theme & Language Preferences */}
      <section className="card" aria-labelledby="settings-general-heading" style={{ marginBottom: 20 }}>
        <h2 id="settings-general-heading" className="sr-only">{t('settings.title')}</h2>
        <div className="settings-pref-grid">
          <div className="settings-pref-block">
            <label htmlFor="settings-lang-select" className="settings-pref-label">
              <Globe size={13} style={{ marginRight: 5, verticalAlign: 'middle' }} aria-hidden="true" />
              {t('settings.langLabel')}
            </label>
            <select
              id="settings-lang-select"
              className="settings-pref-select"
              value={language}
              onChange={handleLangChange}
              aria-label={t('settings.langLabel')}
            >
              <option value="en">English</option>
              <option value="hi">Hindi (हिन्दी)</option>
              <option value="kn">Kannada (ಕನ್ನಡ)</option>
            </select>
          </div>

          <div className="settings-pref-block">
            <p className="settings-pref-label" id="theme-selector-label">
              {theme === 'dark' ? (
                <Moon size={13} style={{ marginRight: 5, verticalAlign: 'middle' }} aria-hidden="true" />
              ) : (
                <Sun size={13} style={{ marginRight: 5, verticalAlign: 'middle' }} aria-hidden="true" />
              )}
              {t('settings.themeLabel')}
            </p>
            <div className="settings-theme-row" role="group" aria-labelledby="theme-selector-label">
              <button
                type="button"
                aria-pressed={theme === 'light'}
                className={`settings-theme-btn ${theme === 'light' ? 'active' : ''}`}
                onClick={() => handleTheme('light')}
              >
                <span className="theme-swatch swatch-light" aria-hidden="true" />
                {t('settings.light')}
              </button>
              <button
                type="button"
                aria-pressed={theme === 'dark'}
                className={`settings-theme-btn ${theme === 'dark' ? 'active' : ''}`}
                onClick={() => handleTheme('dark')}
              >
                <span className="theme-swatch swatch-dark" aria-hidden="true" />
                {t('settings.dark')}
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* ── Accessibility Settings Section ── */}
      <section className="card a11y-settings-card" aria-labelledby="a11y-settings-heading" style={{ marginBottom: 20 }}>
        <div className="card-header">
          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <div className="view-icon-badge" style={{ width: 40, height: 40 }}>
              <Accessibility size={20} aria-hidden="true" />
            </div>
            <div>
              <h2 id="a11y-settings-heading" className="card-title">{t('a11y.title')}</h2>
              <p className="card-subtitle">{t('a11y.subtitle')}</p>
            </div>
          </div>
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            onClick={handleResetA11y}
            aria-label={t('a11y.resetDefault')}
          >
            <RotateCcw size={14} aria-hidden="true" />
            <span>{t('a11y.resetDefault')}</span>
          </button>
        </div>

        {/* Text Size Selector */}
        <div className="a11y-block">
          <div className="a11y-block-header">
            <Type size={16} className="section-icon" aria-hidden="true" />
            <div>
              <h3 className="a11y-block-title" id="a11y-text-size-label">{t('a11y.textSize')}</h3>
              <p className="a11y-block-desc">{t('a11y.textSizeDesc')}</p>
            </div>
          </div>
          <div className="a11y-size-grid" role="group" aria-labelledby="a11y-text-size-label">
            {TEXT_SIZE_OPTIONS.map((opt) => {
              const active = accessibility.textSize === opt.id;
              return (
                <button
                  key={opt.id}
                  type="button"
                  aria-pressed={active}
                  className={`a11y-size-btn ${active ? 'active' : ''}`}
                  onClick={() => handleTextSize(opt.id)}
                >
                  <span className="a11y-size-name">{opt.label}</span>
                  <span className="a11y-size-px">{opt.sample}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Toggle Switches */}
        <div className="privacy-toggles-list" style={{ marginTop: 18 }}>
          {A11Y_TOGGLES.map((item) => {
            const Icon = item.icon;
            const checked = Boolean(accessibility[item.key]);
            return (
              <div key={item.key} className="privacy-toggle-item">
                <div className="a11y-toggle-left">
                  <Icon size={18} className="section-icon" aria-hidden="true" />
                  <div className="toggle-text-block">
                    <h3 className="toggle-label" id={`label-${item.key}`}>{item.title}</h3>
                    <p className="toggle-desc" id={`desc-${item.key}`}>{item.desc}</p>
                  </div>
                </div>
                <button
                  type="button"
                  className={`privacy-switch ${checked ? 'active' : ''}`}
                  onClick={() => handleToggleA11y(item.key, item.title)}
                  role="switch"
                  aria-checked={checked}
                  aria-labelledby={`label-${item.key}`}
                  aria-describedby={`desc-${item.key}`}
                >
                  <span className="switch-thumb" />
                </button>
              </div>
            );
          })}
        </div>

        {/* Color Accessibility Live Badge Preview */}
        <div className="a11y-preview-strip" aria-label={t('a11y.colorPreviewLabel')}>
          <span className="a11y-preview-label">{t('a11y.colorPreviewLabel')}:</span>
          <div className="a11y-preview-badges">
            <StatusBadge classification={CLASSIFICATIONS.SAFE} />
            <StatusBadge classification={CLASSIFICATIONS.SUSPICIOUS} />
            <StatusBadge classification={CLASSIFICATIONS.FRAUDULENT} />
          </div>
        </div>

        {/* Keyboard Navigation Reference */}
        <div className="a11y-keyboard-box">
          <div className="a11y-keyboard-header">
            <Keyboard size={16} className="section-icon" aria-hidden="true" />
            <h3>{t('a11y.keyboardTitle')}</h3>
          </div>
          <p className="a11y-block-desc" style={{ marginBottom: 10 }}>{t('a11y.keyboardDesc')}</p>
          <div className="a11y-shortcut-list">
            <div className="a11y-shortcut-item"><kbd>Tab</kbd> / <kbd>Shift + Tab</kbd> <span>{t('a11y.keyTab')}</span></div>
            <div className="a11y-shortcut-item"><kbd>Enter</kbd> / <kbd>Space</kbd> <span>{t('a11y.keyEnter')}</span></div>
            <div className="a11y-shortcut-item"><kbd>↑</kbd> <kbd>↓</kbd> <kbd>←</kbd> <kbd>→</kbd> <span>{t('a11y.keyArrows')}</span></div>
            <div className="a11y-shortcut-item"><kbd>Esc</kbd> <span>{t('a11y.keyEsc')}</span></div>
          </div>
        </div>
      </section>

      {/* Embedded Privacy Controls */}
      <PrivacyControlsView
        history={history}
        onDeleteHistoryItem={onDeleteHistoryItem}
        onClearHistory={onClearHistory}
        onNavigateHistory={onNavigateHistory}
      />
    </div>
  );
}
