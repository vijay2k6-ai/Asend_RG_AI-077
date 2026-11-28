import React, { useState, useEffect, useRef, useCallback } from 'react';
import { Shield, ChevronDown, ArrowRight } from 'lucide-react';

const USER_NAME_STORAGE_KEY = 'smartshield_user_name_v1';

function getTimeBasedGreeting(date = new Date()) {
  const hour = date.getHours();
  if (hour >= 5 && hour < 12) return 'Good Morning';
  if (hour >= 12 && hour < 17) return 'Good Afternoon';
  return 'Good Evening';
}

function loadSavedName() {
  try {
    const saved = localStorage.getItem(USER_NAME_STORAGE_KEY);
    return saved ? saved.trim() : '';
  } catch {
    return '';
  }
}

export default function WelcomeScreen({ onContinue }) {
  const [userName, setUserName] = useState(loadSavedName);
  const [nameInput, setNameInput] = useState('');
  const [nameError, setNameError] = useState('');
  const [greeting, setGreeting] = useState(() => getTimeBasedGreeting());
  const [isExiting, setIsExiting] = useState(false);
  const inputRef = useRef(null);
  const touchStartYRef = useRef(null);

  // Keep greeting synchronized with local time of day
  useEffect(() => {
    const interval = setInterval(() => {
      setGreeting(getTimeBasedGreeting());
    }, 30000);
    return () => clearInterval(interval);
  }, []);

  // Focus input automatically when name is not yet stored
  useEffect(() => {
    if (!userName && inputRef.current) {
      inputRef.current.focus();
    }
  }, [userName]);

  const handleTransitionOut = useCallback(() => {
    if (isExiting || !userName) return;
    setIsExiting(true);
    setTimeout(() => {
      onContinue();
    }, 420);
  }, [isExiting, userName, onContinue]);

  // Allow downward scroll / ArrowDown key to continue once greeted
  useEffect(() => {
    if (!userName) return;

    const handleKeyDown = (e) => {
      if (e.key === 'ArrowDown' || e.key === 'Enter') {
        handleTransitionOut();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [userName, handleTransitionOut]);

  const handleWheel = (e) => {
    if (userName && e.deltaY > 24) {
      handleTransitionOut();
    }
  };

  const handleTouchStart = (e) => {
    touchStartYRef.current = e.touches[0]?.clientY ?? null;
  };

  const handleTouchMove = (e) => {
    if (!userName || touchStartYRef.current === null) return;
    const currentY = e.touches[0]?.clientY ?? touchStartYRef.current;
    if (touchStartYRef.current - currentY > 36) {
      handleTransitionOut();
    }
  };

  const handleNameSubmit = (e) => {
    e.preventDefault();
    const cleaned = nameInput.trim();
    if (cleaned.length < 2) {
      setNameError('Please enter at least 2 characters.');
      return;
    }
    try {
      localStorage.setItem(USER_NAME_STORAGE_KEY, cleaned);
    } catch {
      // Ignore storage quota errors
    }
    setNameError('');
    setUserName(cleaned);
  };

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
        {/* Top bar: Brand + Protected Status */}
        <div className="welcome-card-top">
          <div className="welcome-brand">
            <div className="welcome-logo-badge">
              <Shield size={24} strokeWidth={2.1} />
            </div>
            <div className="welcome-brand-text">
              <h1 className="welcome-brand-name">SmartShield AI</h1>
              <p className="welcome-tagline">Your Personal Digital Safety Assistant</p>
            </div>
          </div>

          <div className="welcome-protected-pill" role="status" aria-label="System status: Protected">
            <span className="welcome-protected-dot" aria-hidden="true" />
            <span>Protected</span>
          </div>
        </div>

        <div className="welcome-divider" />

        {/* Center Content: Either Name Prompt (first visit) or Animated Greeting */}
        {!userName ? (
          <form className="welcome-name-form welcome-fade-up" onSubmit={handleNameSubmit} noValidate>
            <h2 className="welcome-prompt-title">{greeting}!</h2>
            <p className="welcome-prompt-subtitle">
              Enter your name once to personalize your SmartShield AI experience.
            </p>

            <div className="welcome-input-group">
              <input
                ref={inputRef}
                type="text"
                className={`welcome-input ${nameError ? 'welcome-input--error' : ''}`}
                placeholder="Your first name (e.g. Thushar)"
                value={nameInput}
                onChange={(e) => {
                  setNameInput(e.target.value);
                  if (nameError) setNameError('');
                }}
                maxLength={40}
                aria-label="Your name"
              />
              <button type="submit" className="welcome-submit-btn">
                <span>Continue</span>
                <ArrowRight size={16} />
              </button>
            </div>

            {nameError && (
              <p className="welcome-input-error" role="alert">
                {nameError}
              </p>
            )}
          </form>
        ) : (
          <div className="welcome-greeting-block">
            <h2 className="welcome-greeting welcome-fade-up">
              {greeting}, <span className="welcome-user-name">{userName}</span>!
            </h2>

            <p className="welcome-motto welcome-fade-up welcome-fade-up--delay-1">
              Stay alert. Stay safe. Let&apos;s check before you trust.
            </p>

            <div className="welcome-continue-wrap welcome-fade-up welcome-fade-up--delay-2">
              <button
                type="button"
                className="welcome-continue-btn"
                onClick={handleTransitionOut}
                aria-label="Continue to Dashboard"
              >
                <span className="welcome-continue-label">Continue to Dashboard</span>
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
