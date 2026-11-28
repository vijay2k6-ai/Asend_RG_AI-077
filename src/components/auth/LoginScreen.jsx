import React, { useState, useEffect } from 'react';
import {
  Shield, Mail, Lock, Eye, EyeOff, ArrowRight,
  FlaskConical, AlertCircle, CheckCircle2, Check, User
} from 'lucide-react';
import { useAppContext } from '../../contexts/AppContext';

const REMEMBER_EMAIL_KEY    = 'smartshield_demo_remember_email_v1';
const USER_NAME_STORAGE_KEY = 'smartshield_user_name_v1';
const GMAIL_REGEX = /^[a-zA-Z0-9._%+-]+@gmail\.com$/i;

function loadRememberedEmail() {
  try { return localStorage.getItem(REMEMBER_EMAIL_KEY) || ''; } catch { return ''; }
}
function checkPasswordRules(value) {
  return {
    hasUpper:   /[A-Z]/.test(value),
    hasLower:   /[a-z]/.test(value),
    hasNumber:  /[0-9]/.test(value),
    hasSpecial: /[^A-Za-z0-9\s]/.test(value)
  };
}

export default function LoginScreen({ onLoginSuccess }) {
  const { t } = useAppContext();
  const [mode, setMode]               = useState('signin');
  const [fullName, setFullName]       = useState('');
  const [email, setEmail]             = useState(loadRememberedEmail);
  const [password, setPassword]       = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe]   = useState(() => Boolean(loadRememberedEmail()));
  const [touched, setTouched]         = useState(() => ({
    fullName: false,
    email: Boolean(loadRememberedEmail()),
    password: false
  }));
  const [infoNotice, setInfoNotice]   = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isExiting, setIsExiting]     = useState(false);

  useEffect(() => {
    setTouched({ fullName: false, email: Boolean(email.trim()), password: false });
    setInfoNotice('');
  }, [mode]);

  const trimmedEmail  = email.trim();
  const isNameValid   = mode === 'signin' || fullName.trim().length >= 2;

  let emailError = '';
  if (!trimmedEmail)                       emailError = t('login.errEmailRequired');
  else if (!GMAIL_REGEX.test(trimmedEmail)) emailError = t('login.errEmailFormat');
  const isEmailValid = !emailError;

  const passwordRules  = checkPasswordRules(password);
  const isPasswordValid =
    passwordRules.hasUpper && passwordRules.hasLower &&
    passwordRules.hasNumber && passwordRules.hasSpecial;

  let passwordError = '';
  if (!password)         passwordError = t('login.errPassRequired');
  else if (!isPasswordValid) passwordError = t('login.errPassRules');

  const nameError = mode === 'signup' && fullName.trim().length < 2 ? t('login.errNameShort') : '';

  const showNameError     = touched.fullName  && Boolean(nameError);
  const showEmailError    = Boolean(touched.email) && Boolean(emailError);
  const showPasswordError = touched.password && Boolean(passwordError);
  const isFormValid       = isNameValid && isEmailValid && isPasswordValid;

  const handleForgotPassword = () => setInfoNotice(t('login.forgotNotice'));

  const handleSubmit = (e) => {
    e.preventDefault();
    setInfoNotice('');
    setTouched({ fullName: true, email: true, password: true });
    if (!isFormValid) return;
    setIsSubmitting(true);
    try {
      if (rememberMe) localStorage.setItem(REMEMBER_EMAIL_KEY, trimmedEmail);
      else            localStorage.removeItem(REMEMBER_EMAIL_KEY);
      if (mode === 'signup' && fullName.trim())
        localStorage.setItem(USER_NAME_STORAGE_KEY, fullName.trim());
    } catch {}
    setTimeout(() => {
      setIsSubmitting(false);
      setIsExiting(true);
      setTimeout(() => onLoginSuccess({
        email: trimmedEmail,
        name: mode === 'signup' ? fullName.trim() : undefined,
        isDemoAuth: true
      }), 360);
    }, 450);
  };

  const ruleItems = [
    { key: 'hasUpper',   label: t('login.ruleUpper'),   met: passwordRules.hasUpper },
    { key: 'hasLower',   label: t('login.ruleLower'),   met: passwordRules.hasLower },
    { key: 'hasNumber',  label: t('login.ruleNumber'),  met: passwordRules.hasNumber },
    { key: 'hasSpecial', label: t('login.ruleSpecial'), met: passwordRules.hasSpecial }
  ];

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
            <div className="welcome-logo-badge"><Shield size={24} strokeWidth={2.1} /></div>
            <div className="welcome-brand-text">
              <span className="welcome-brand-name">SmartShield AI</span>
              <span className="login-brand-sub">{t('login.tagline')}</span>
            </div>
          </div>
          <span className="login-demo-pill" title="Frontend demo authentication only">
            <FlaskConical size={13} />
            {t('login.demoLogin')}
          </span>
        </div>

        {/* Heading */}
        <div className="login-title-block">
          <h1 className="login-title">
            {mode === 'signin' ? t('login.welcomeBack') : t('login.createAccount')}
          </h1>
          <p className="login-subtitle">
            {mode === 'signin' ? t('login.signInSubtitle') : t('login.createSubtitle')}
          </p>
        </div>

        {infoNotice && (
          <div className="login-info-banner" role="status">
            <CheckCircle2 size={16} /><span>{infoNotice}</span>
          </div>
        )}

        <form className="login-form" onSubmit={handleSubmit} noValidate>
          {/* Full Name (signup only) */}
          {mode === 'signup' && (
            <div className="login-field">
              <label className="login-label" htmlFor="login-fullname">{t('login.fullName')}</label>
              <div className={`login-input-wrap ${showNameError ? 'login-input-wrap--error' : ''}`}>
                <User size={16} className="login-input-icon" />
                <input
                  id="login-fullname" type="text" className="login-input"
                  placeholder="Thushar Kumar" value={fullName}
                  onChange={e => { setFullName(e.target.value); setTouched(p => ({ ...p, fullName: true })); }}
                  onBlur={() => setTouched(p => ({ ...p, fullName: true }))}
                  autoComplete="name"
                />
              </div>
              {showNameError && (
                <p className="login-error-text" role="alert"><AlertCircle size={13} />{nameError}</p>
              )}
            </div>
          )}

          {/* Email */}
          <div className="login-field">
            <label className="login-label" htmlFor="login-email">{t('login.emailAddress')}</label>
            <div className={`login-input-wrap ${showEmailError ? 'login-input-wrap--error' : ''}`}>
              <Mail size={16} className="login-input-icon" />
              <input
                id="login-email" type="email" className="login-input"
                placeholder="you@gmail.com" value={email}
                onChange={e => { setEmail(e.target.value); setTouched(p => ({ ...p, email: true })); }}
                onBlur={() => setTouched(p => ({ ...p, email: true }))}
                autoComplete="email"
              />
            </div>
            {showEmailError && (
              <p className="login-error-text" role="alert"><AlertCircle size={13} />{emailError}</p>
            )}
          </div>

          {/* Password */}
          <div className="login-field">
            <label className="login-label" htmlFor="login-password">{t('login.password')}</label>
            <div className={`login-input-wrap ${showPasswordError ? 'login-input-wrap--error' : ''}`}>
              <Lock size={16} className="login-input-icon" />
              <input
                id="login-password"
                type={showPassword ? 'text' : 'password'}
                className="login-input"
                placeholder={t('login.password')}
                value={password}
                onChange={e => { setPassword(e.target.value); setTouched(p => ({ ...p, password: true })); }}
                onBlur={() => setTouched(p => ({ ...p, password: true }))}
                autoComplete={mode === 'signin' ? 'current-password' : 'new-password'}
              />
              <button
                type="button" className="login-eye-btn"
                onClick={() => setShowPassword(p => !p)}
                aria-label={showPassword ? 'Hide password' : 'Show password'}
              >
                {showPassword ? <EyeOff size={17} /> : <Eye size={17} />}
              </button>
            </div>
            {showPasswordError && (
              <p className="login-error-text" role="alert"><AlertCircle size={13} />{passwordError}</p>
            )}
            <div className="login-rules-grid" aria-label="Password requirements">
              {ruleItems.map(rule => (
                <span key={rule.key} className={`login-rule-pill ${rule.met ? 'login-rule-pill--met' : ''}`}>
                  {rule.met && <Check size={11} strokeWidth={3} />}
                  <span>{rule.label}</span>
                </span>
              ))}
            </div>
          </div>

          {/* Options row */}
          <div className="login-options-row">
            <label className="login-checkbox-label">
              <input type="checkbox" className="login-checkbox" checked={rememberMe}
                onChange={e => setRememberMe(e.target.checked)} />
              <span>{t('login.rememberMe')}</span>
            </label>
            {mode === 'signin' && (
              <button type="button" className="login-text-link" onClick={handleForgotPassword}>
                {t('login.forgotPassword')}
              </button>
            )}
          </div>

          {/* Submit */}
          <button type="submit" className="login-submit-btn" disabled={isSubmitting || !isFormValid}>
            {isSubmitting ? (
              <><span className="spinner" aria-hidden="true" /><span>{t('login.signingIn')}</span></>
            ) : (
              <><span>{mode === 'signin' ? t('login.signIn') : t('login.createBtn')}</span><ArrowRight size={17} /></>
            )}
          </button>
        </form>

        {/* Footer toggle */}
        <div className="login-footer">
          <p className="login-switch-text">
            {mode === 'signin' ? (
              <>{t('login.noAccount')}{' '}
                <button type="button" className="login-text-link login-text-link--accent"
                  onClick={() => setMode('signup')}>{t('login.signUp')}</button>
              </>
            ) : (
              <>{t('login.haveAccount')}{' '}
                <button type="button" className="login-text-link login-text-link--accent"
                  onClick={() => setMode('signin')}>{t('login.signIn')}</button>
              </>
            )}
          </p>
          <p className="login-demo-disclaimer">{t('login.disclaimer')}</p>
        </div>
      </div>
    </section>
  );
}
