import { createContext, useContext, useEffect, useState, useCallback } from 'react';
import defaultContent from '../data/defaultContent.json';

const ThemeContext = createContext(null);

const TOKEN_VAR_MAP = {
  primary: '--color-primary',
  primaryHover: '--color-primary-hover',
  accent: '--color-accent',
  bg: '--color-bg-body',
  surface: '--color-surface',
  surfaceAlt: '--color-surface-alt',
  text: '--color-text-main',
  textMuted: '--color-text-muted',
  border: '--color-border',
};

function applyTokens(mode, customTheme) {
  const root = document.documentElement;
  root.classList.toggle('dark', mode === 'dark');

  const palette = customTheme?.[mode] || defaultContent.theme[mode];
  if (!palette) return;

  Object.entries(TOKEN_VAR_MAP).forEach(([key, cssVar]) => {
    if (palette[key]) {
      root.style.setProperty(cssVar, palette[key]);
    }
  });
}

function getInitialMode() {
  try {
    const saved = localStorage.getItem('ol_theme_mode');
    if (saved === 'dark' || saved === 'light') return saved;
  } catch {
    // Ignore storage errors
  }
  if (typeof window !== 'undefined' && window.matchMedia?.('(prefers-color-scheme: dark)').matches) {
    return 'dark';
  }
  return 'light';
}

function getInitialTheme() {
  try {
    const saved = localStorage.getItem('ol_custom_theme');
    if (saved) return JSON.parse(saved);
  } catch {
    // Ignore storage errors
  }
  return defaultContent.theme;
}

export function ThemeProvider({ children }) {
  const [mode, setMode] = useState(getInitialMode);
  const [customTheme, setCustomTheme] = useState(getInitialTheme);

  useEffect(() => {
    applyTokens(mode, customTheme);
    try {
      localStorage.setItem('ol_theme_mode', mode);
    } catch {
      // Ignore storage errors
    }
  }, [mode, customTheme]);

  const toggleMode = useCallback(() => {
    setMode((prev) => (prev === 'dark' ? 'light' : 'dark'));
  }, []);

  const updateCustomTheme = useCallback((nextTheme) => {
    setCustomTheme(nextTheme);
    try {
      localStorage.setItem('ol_custom_theme', JSON.stringify(nextTheme));
    } catch {
      // Ignore storage errors
    }
  }, []);

  return (
    <ThemeContext.Provider
      value={{
        mode,
        isDark: mode === 'dark',
        setMode,
        toggleMode,
        customTheme,
        updateCustomTheme,
        defaultTheme: defaultContent.theme,
      }}
    >
      {children}
    </ThemeContext.Provider>
  );
}

// eslint-disable-next-line react-refresh/only-export-components
export function useTheme() {
  const ctx = useContext(ThemeContext);
  if (!ctx) {
    throw new Error('useTheme must be used within a ThemeProvider');
  }
  return ctx;
}
