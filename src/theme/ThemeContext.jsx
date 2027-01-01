import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { DEFAULT_THEME, THEMES, applyThemeToDom } from './tokens';
import './ThemeToggle.css';

const STORAGE_KEY = 'portfolio-theme';
const ThemeContext = createContext(null);

function getInitialMode() {
  try {
    const saved = window.localStorage.getItem(STORAGE_KEY);
    if (saved && THEMES[saved]) return saved;
  } catch {
    // ignore storage errors
  }
  return DEFAULT_THEME;
}

export function ThemeProvider({ children }) {
  const [mode, setMode] = useState(getInitialMode);

  useEffect(() => {
    applyThemeToDom(mode);
    try {
      window.localStorage.setItem(STORAGE_KEY, mode);
    } catch {
      // ignore storage errors
    }
  }, [mode]);

  const value = useMemo(
    () => ({
      mode,
      theme: THEMES[mode] || THEMES[DEFAULT_THEME],
      setMode,
      toggleTheme: () => setMode((prev) => (prev === 'dark' ? 'light' : 'dark')),
    }),
    [mode]
  );

  return (
    <ThemeContext.Provider value={value}>
      {children}
      <ThemeToggle />
    </ThemeContext.Provider>
  );
}

export function useTheme() {
  const ctx = useContext(ThemeContext);
  if (!ctx) {
    return {
      mode: DEFAULT_THEME,
      theme: THEMES[DEFAULT_THEME],
      setMode: () => {},
      toggleTheme: () => {},
    };
  }
  return ctx;
}

function ThemeToggle() {
  const { mode, toggleTheme } = useTheme();
  const isDark = mode === 'dark';

  return (
    <button
      type="button"
      className="theme-toggle"
      onClick={toggleTheme}
      aria-label={`Switch to ${isDark ? 'light' : 'dark'} mode`}
      title={`Switch to ${isDark ? 'light' : 'dark'} mode`}
    >
      <span className="theme-toggle-dot" aria-hidden="true" />
      <span>{isDark ? 'DARK' : 'LIGHT'}</span>
    </button>
  );
}
