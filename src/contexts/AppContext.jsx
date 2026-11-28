import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { TRANSLATIONS } from '../data/translations';

// ─── Context ──────────────────────────────────────────────────────────────────
const AppContext = createContext(null);

const LANG_KEY  = 'smartshield_lang_v1';
const THEME_KEY = 'smartshield_theme_v1';
const A11Y_KEY  = 'smartshield_accessibility_v1';

export const DEFAULT_ACCESSIBILITY = {
  textSize: 'default',       // 'small' | 'default' | 'large' | 'xlarge'
  highContrast: false,
  focusIndicators: true,
  reduceMotion: false,
  screenReaderSupport: true,
  colorAccessible: true
};

function loadInitialA11y() {
  try {
    const raw = localStorage.getItem(A11Y_KEY);
    if (raw) {
      return { ...DEFAULT_ACCESSIBILITY, ...JSON.parse(raw) };
    }
  } catch {}
  // Respect OS prefers-reduced-motion on first load if no saved pref
  try {
    if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) {
      return { ...DEFAULT_ACCESSIBILITY, reduceMotion: true };
    }
  } catch {}
  return DEFAULT_ACCESSIBILITY;
}

// ─── Provider ─────────────────────────────────────────────────────────────────
export function AppProvider({ children }) {
  const [language, setLanguageState] = useState(() => {
    try { return localStorage.getItem(LANG_KEY) || 'en'; } catch { return 'en'; }
  });

  const [theme, setThemeState] = useState(() => {
    try { return localStorage.getItem(THEME_KEY) || 'light'; } catch { return 'light'; }
  });

  const [accessibility, setAccessibilityState] = useState(loadInitialA11y);
  const [liveAnnouncement, setLiveAnnouncement] = useState('');

  // Apply theme & lang attributes to <html>
  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark-theme');
    } else {
      root.classList.remove('dark-theme');
    }
  }, [theme]);

  useEffect(() => {
    document.documentElement.lang = language || 'en';
  }, [language]);

  // Apply accessibility classes to <html>
  useEffect(() => {
    const root = document.documentElement;
    root.classList.remove('a11y-text-small', 'a11y-text-default', 'a11y-text-large', 'a11y-text-xlarge');
    root.classList.add(`a11y-text-${accessibility.textSize || 'default'}`);

    root.classList.toggle('a11y-high-contrast', Boolean(accessibility.highContrast));
    root.classList.toggle('a11y-focus-indicators', Boolean(accessibility.focusIndicators));
    root.classList.toggle('a11y-reduce-motion', Boolean(accessibility.reduceMotion));
    root.classList.toggle('a11y-color-accessible', Boolean(accessibility.colorAccessible));
  }, [accessibility]);

  const setLanguage = useCallback((lang) => {
    setLanguageState(lang);
    try { localStorage.setItem(LANG_KEY, lang); } catch {}
  }, []);

  const setTheme = useCallback((t) => {
    setThemeState(t);
    try { localStorage.setItem(THEME_KEY, t); } catch {}
  }, []);

  const updateAccessibility = useCallback((patch) => {
    setAccessibilityState((prev) => {
      const next = { ...prev, ...patch };
      try { localStorage.setItem(A11Y_KEY, JSON.stringify(next)); } catch {}
      return next;
    });
  }, []);

  const resetAccessibility = useCallback(() => {
    setAccessibilityState(DEFAULT_ACCESSIBILITY);
    try { localStorage.setItem(A11Y_KEY, JSON.stringify(DEFAULT_ACCESSIBILITY)); } catch {}
  }, []);

  const announce = useCallback((message) => {
    if (!message) return;
    setLiveAnnouncement('');
    setTimeout(() => setLiveAnnouncement(message), 40);
  }, []);

  // t(key) returns translated string; supports nested keys with dot notation
  const t = useCallback((key) => {
    const dict = TRANSLATIONS[language] || TRANSLATIONS.en;
    const keys = key.split('.');
    let val = dict;
    for (const k of keys) {
      if (val == null) break;
      val = val[k];
    }
    // Fallback to English
    if (val == null) {
      let fb = TRANSLATIONS.en;
      for (const k of keys) {
        if (fb == null) break;
        fb = fb[k];
      }
      return fb ?? key;
    }
    return val;
  }, [language]);

  return (
    <AppContext.Provider
      value={{
        language,
        setLanguage,
        theme,
        setTheme,
        accessibility,
        updateAccessibility,
        resetAccessibility,
        liveAnnouncement,
        announce,
        t
      }}
    >
      {children}
    </AppContext.Provider>
  );
}

// ─── Hook ─────────────────────────────────────────────────────────────────────
export function useAppContext() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useAppContext must be used inside <AppProvider>');
  return ctx;
}
