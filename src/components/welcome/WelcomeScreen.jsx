import React, { useState, useEffect, useRef, useCallback } from 'react';
import { Shield, ChevronDown, ArrowRight } from 'lucide-react';
import { useAppContext } from '../../contexts/AppContext';

const USER_NAME_STORAGE_KEY = 'smartshield_user_name_v1';

function getTimeBasedGreetingKey(date = new Date()) {
  const hour = date.getHours();
  if (hour >= 5 && hour < 12) return 'welcome.morning';
  if (hour >= 12 && hour < 17) return 'welcome.afternoon';
  return 'welcome.evening';
}

function loadSavedName() {
  try { const s = localStorage.getItem(USER_NAME_STORAGE_KEY); return s ? s.trim() : ''; }
  catch { return ''; }
}

export default function WelcomeScreen({ onContinue }) {
  const { t } = useAppContext();

  const [userName, setUserName]       = useState(loadSavedName);
  const [nameInput, setNameInput]     = useState('');
  const [nameError, setNameError]     = useState('');
  const [greetingKey, setGreetingKey] = useState(() => getTimeBasedGreetingKey());
  const [isExiting, setIsExiting]     = useState(false);
  const inputRef        = useRef(null);
  const touchStartYRef  = useRef(null);

  useEffect(() => {
    const interval = setInterval(() => setGreetingKey(getTimeBasedGreetingKey()), 30000);
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    if (!userName && inputRef.current) inputRef.current.focus();
  }, [userName]);

  const handleTransitionOut = useCallback(() => {
    if (isExiting || !userName) return;
    setIsExiting(true);
    setTimeout(() => onContinue(), 420);
  }, [isExiting, userName, onContinue]);

  useEffect(() => {
    if (!userName) return;
    const handler = (e) => {
      if (e.key === 'ArrowDown' || e.key === 'Enter') handleTransitionOut();
    };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [userName, handleTransitionOut]);

  const handleWheel = (e) => { if (userName && e.deltaY > 24) handleTransitionOut(); };
  const handleTouchStart = (e) => { touchStartYRef.current = e.touches[0]?.clientY ?? null; };
  const handleTouchMove  = (e) => {
    if (!userName || touchStartYRef.current === null) return;
    const currentY = e.touches[0]?.clientY ?? touchStartYRef.current;
    if (touchStartYRef.current - currentY > 36) handleTransitionOut();
  };

  const handleNameSubmit = (e) => {
    e.preventDefault();
    const cleaned = nameInput.trim();
    if (cleaned.length < 2) { setNameError(t('welcome.nameError')); return; }
    try { localStorage.setItem(USER_NAME_STORAGE_KEY, cleaned); } catch {}
    setNameError('');
    setUserName(cleaned);
  };

  const greeting = t(greetingKey);

  return (
    <section
      className={`welcome-overlay ${isExiting ? 'welcome-overlay--exit' : ''}`}
      onWheel={handleWheel}
      onTouchStart={handleTouchStart}
      onTouchMove={handleTouchMove}
      aria-label="SmartShield AI Welcome Screen"
    >
      <div className="welcome-ambient-glow" aria-hidden="true" />
      <div className={`welcome-card ${isExiting ? 'welcome-card--exit' : ''}`}>

        {/* Top bar */}
        <div className="welcome-card-top">
          <div className="welcome-brand">
            <div className="welcome-logo-badge"><Shield size={24} strokeWidth={2.1} /></div>
            <div className="welcome-brand-text">
              <h1 className="welcome-brand-name">SmartShield AI</h1>
              <p className="welcome-tagline">{t('welcome.tagline')}</p>
            </div>
          </div>
          <div className="welcome-protected-pill" role="status" aria-label="System status: Protected">
            <span className="welcome-protected-dot" aria-hidden="true" />
            <span>{t('welcome.protected')}</span>
          </div>
        </div>

        <div className="welcome-divider" />

        {/* Center content */}
        {!userName ? (
          <form className="welcome-name-form welcome-fade-up" onSubmit={handleNameSubmit} noValidate>
            <h2 className="welcome-prompt-title">{greeting}!</h2>
            <p className="welcome-prompt-subtitle">{t('welcome.namePrompt')}</p>
            <div className="welcome-input-group">
              <input
                ref={inputRef}
                type="text"
                className={`welcome-input ${nameError ? 'welcome-input--error' : ''}`}
                placeholder={t('welcome.namePlaceholder')}
                value={nameInput}
                onChange={(e) => { setNameInput(e.target.value); if (nameError) setNameError(''); }}
                maxLength={40}
                aria-label="Your name"
              />
              <button type="submit" className="welcome-submit-btn">
                <span>{t('welcome.nameContinue')}</span>
                <ArrowRight size={16} />
              </button>
            </div>
            {nameError && <p className="welcome-input-error" role="alert">{nameError}</p>}
          </form>
        ) : (
          <div className="welcome-greeting-block">
            <h2 className="welcome-greeting welcome-fade-up">
              {greeting}, <span className="welcome-user-name">{userName}</span>!
            </h2>
            <p className="welcome-motto welcome-fade-up welcome-fade-up--delay-1">
              {t('welcome.motto')}
            </p>
            <div className="welcome-continue-wrap welcome-fade-up welcome-fade-up--delay-2">
              <button
                type="button"
                className="welcome-continue-btn"
                onClick={handleTransitionOut}
                aria-label="Continue to Dashboard"
              >
                <span className="welcome-continue-label">{t('welcome.continueDash')}</span>
                <span className="welcome-arrow-circle">
                  <ChevronDown size={20} className="welcome-arrow-bounce" />
                </span>
              </button>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
