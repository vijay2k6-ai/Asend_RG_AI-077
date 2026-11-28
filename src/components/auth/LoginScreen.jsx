import React, { useState, useEffect } from 'react';
import {
  Shield,
  Mail,
  Lock,
  Eye,
  EyeOff,
  ArrowRight,
  FlaskConical,
  AlertCircle,
  CheckCircle2,
  User
} from 'lucide-react';

const REMEMBER_EMAIL_KEY = 'smartshield_demo_remember_email_v1';
const USER_NAME_STORAGE_KEY = 'smartshield_user_name_v1';
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function loadRememberedEmail() {
  try {
    return localStorage.getItem(REMEMBER_EMAIL_KEY) || '';
  } catch {
    return '';
  }
}

export default function LoginScreen({ onLoginSuccess }) {
  const [mode, setMode] = useState('signin'); // 'signin' | 'signup'
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState(loadRememberedEmail);
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(() => Boolean(loadRememberedEmail()));
  const [errors, setErrors] = useState({});
  const [infoNotice, setInfoNotice] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isExiting, setIsExiting] = useState(false);

  useEffect(() => {
    setErrors({});
    setInfoNotice('');
  }, [mode]);

  const validateForm = () => {
    const nextErrors = {};
    const trimmedEmail = email.trim();

    if (mode === 'signup' && fullName.trim().length < 2) {
      nextErrors.fullName = 'Please enter your name (at least 2 characters).';
    }

    if (!trimmedEmail) {
      nextErrors.email = 'Email address is required.';
    } else if (!EMAIL_REGEX.test(trimmedEmail)) {
      nextErrors.email = 'Please enter a valid email address.';
    }

    if (!password) {
      nextErrors.password = 'Password is required.';
    } else if (password.length < 6) {
      nextErrors.password = 'Password must be at least 6 characters.';
    }

    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleForgotPassword = () => {
    setErrors({});
    setInfoNotice(
      'Demo Mode: Password recovery requires a connected authentication backend. Enter any valid email and 6+ character password to continue.'
    );
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    setInfoNotice('');

    if (!validateForm()) return;

    setIsSubmitting(true);

    // Remember only the email address if requested (never store passwords)
    try {
      if (rememberMe) {
        localStorage.setItem(REMEMBER_EMAIL_KEY, email.trim());
      } else {
        localStorage.removeItem(REMEMBER_EMAIL_KEY);
      }

      if (mode === 'signup' && fullName.trim()) {
        localStorage.setItem(USER_NAME_STORAGE_KEY, fullName.trim());
      }
    } catch {
      // Ignore storage quota errors
    }

    // Brief demo loading feedback, then smooth exit transition to dashboard
    setTimeout(() => {
      setIsSubmitting(false);
      setIsExiting(true);
      setTimeout(() => {
        onLoginSuccess({
          email: email.trim(),
          name: mode === 'signup' ? fullName.trim() : undefined,
          isDemoAuth: true
        });
      }, 360);
    }, 450);
  };

  return (
    <section
      className={`login-overlay ${isExiting ? 'login-overlay--exit' : ''}`}
      aria-label="SmartShield AI Demo Sign In"
    >
      <div className="welcome-ambient-glow" aria-hidden="true" />

      <div className={`login-card ${isExiting ? 'login-card--exit' : ''}`}>
        {/* Brand Header */}
        <div className="login-header">
          <div className="login-logo-row">
            <div className="welcome-logo-badge">
              <Shield size={24} strokeWidth={2.1} />
            </div>
            <div className="welcome-brand-text">
              <span className="welcome-brand-name">SmartShield AI</span>
              <span className="login-brand-sub">Scam &amp; Phishing Defense</span>
            </div>
          </div>

          <span className="login-demo-pill" title="Frontend demo authentication only">
            <FlaskConical size={13} />
            Demo Login
          </span>
        </div>

        {/* Heading & Subtitle */}
        <div className="login-title-block">
          <h1 className="login-title">
            {mode === 'signin' ? 'Welcome Back!' : 'Create Demo Account'}
          </h1>
          <p className="login-subtitle">
            {mode === 'signin'
              ? 'Sign in to continue protecting yourself online.'
              : 'Preview SmartShield AI with a local frontend demo session.'}
          </p>
        </div>

        {/* Info Notice (e.g. Forgot Password) */}
        {infoNotice && (
          <div className="login-info-banner" role="status">
            <CheckCircle2 size={16} />
            <span>{infoNotice}</span>
          </div>
        )}

        {/* Form */}
        <form className="login-form" onSubmit={handleSubmit} noValidate>
          {mode === 'signup' && (
            <div className="login-field">
              <label className="login-label" htmlFor="login-fullname">
                Full Name
              </label>
              <div className={`login-input-wrap ${errors.fullName ? 'login-input-wrap--error' : ''}`}>
                <User size={16} className="login-input-icon" />
                <input
                  id="login-fullname"
                  type="text"
                  className="login-input"
                  placeholder="Thushar Kumar"
                  value={fullName}
                  onChange={(e) => {
                    setFullName(e.target.value);
                    if (errors.fullName) setErrors((prev) => ({ ...prev, fullName: '' }));
                  }}
                  autoComplete="name"
                />
              </div>
              {errors.fullName && (
                <p className="login-error-text" role="alert">
                  <AlertCircle size={13} />
                  {errors.fullName}
                </p>
              )}
            </div>
          )}

          <div className="login-field">
            <label className="login-label" htmlFor="login-email">
              Email Address
            </label>
            <div className={`login-input-wrap ${errors.email ? 'login-input-wrap--error' : ''}`}>
              <Mail size={16} className="login-input-icon" />
              <input
                id="login-email"
                type="email"
                className="login-input"
                placeholder="you@example.com"
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value);
                  if (errors.email) setErrors((prev) => ({ ...prev, email: '' }));
                }}
                autoComplete="email"
              />
            </div>
            {errors.email && (
              <p className="login-error-text" role="alert">
                <AlertCircle size={13} />
                {errors.email}
              </p>
            )}
          </div>

          <div className="login-field">
            <label className="login-label" htmlFor="login-password">
              Password
            </label>
            <div className={`login-input-wrap ${errors.password ? 'login-input-wrap--error' : ''}`}>
              <Lock size={16} className="login-input-icon" />
              <input
                id="login-password"
                type={showPassword ? 'text' : 'password'}
                className="login-input"
                placeholder="Enter your password"
                value={password}
                onChange={(e) => {
                  setPassword(e.target.value);
                  if (errors.password) setErrors((prev) => ({ ...prev, password: '' }));
                }}
                autoComplete={mode === 'signin' ? 'current-password' : 'new-password'}
              />
              <button
                type="button"
                className="login-eye-btn"
                onClick={() => setShowPassword((prev) => !prev)}
                aria-label={showPassword ? 'Hide password' : 'Show password'}
              >
                {showPassword ? <EyeOff size={17} /> : <Eye size={17} />}
              </button>
            </div>
            {errors.password && (
              <p className="login-error-text" role="alert">
                <AlertCircle size={13} />
                {errors.password}
              </p>
            )}
          </div>

          <div className="login-options-row">
            <label className="login-checkbox-label">
              <input
                type="checkbox"
                className="login-checkbox"
                checked={rememberMe}
                onChange={(e) => setRememberMe(e.target.checked)}
              />
              <span>Remember Me</span>
            </label>

            {mode === 'signin' && (
              <button
                type="button"
                className="login-text-link"
                onClick={handleForgotPassword}
              >
                Forgot Password?
              </button>
            )}
          </div>

          <button
            type="submit"
            className="login-submit-btn"
            disabled={isSubmitting}
          >
            {isSubmitting ? (
              <>
                <span className="spinner" aria-hidden="true" />
                <span>Signing In (Demo)...</span>
              </>
            ) : (
              <>
                <span>{mode === 'signin' ? 'Sign In' : 'Create Demo Account'}</span>
                <ArrowRight size={17} />
              </>
            )}
          </button>
        </form>

        {/* Footer Toggle */}
        <div className="login-footer">
          <p className="login-switch-text">
            {mode === 'signin' ? (
              <>
                Don&apos;t have an account?{' '}
                <button
                  type="button"
                  className="login-text-link login-text-link--accent"
                  onClick={() => setMode('signup')}
                >
                  Sign Up
                </button>
              </>
            ) : (
              <>
                Already have an account?{' '}
                <button
                  type="button"
                  className="login-text-link login-text-link--accent"
                  onClick={() => setMode('signin')}
                >
                  Sign In
                </button>
              </>
            )}
          </p>

          <p className="login-demo-disclaimer">
            Frontend demo login only — passwords are never stored or sent to any server until the Python backend is connected.
          </p>
        </div>
      </div>
    </section>
  );
}
