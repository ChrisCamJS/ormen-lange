import { createContext, useContext, useEffect, useState, useCallback } from 'react';
import defaultContent from '../data/defaultContent.json';
import { apiClient } from '../services/api';
import { useTheme } from './ThemeContext';

const ContentContext = createContext(null);

function mergeContent(base, incoming) {
  if (!incoming || typeof incoming !== 'object') return base;
  return {
    ...base,
    ...incoming,
    brand: { ...base.brand, ...(incoming.brand || {}) },
    seo: { ...base.seo, ...(incoming.seo || {}) },
    theme: {
      light: { ...base.theme.light, ...(incoming.theme?.light || {}) },
      dark: { ...base.theme.dark, ...(incoming.theme?.dark || {}) },
    },
    home: { ...base.home, ...(incoming.home || {}) },
    about: { ...base.about, ...(incoming.about || {}) },
    contact: { ...base.contact, ...(incoming.contact || {}) },
    images: Array.isArray(incoming.images) ? incoming.images : base.images,
    uploadConfig: incoming.uploadConfig || {
      maxBytes: 5 * 1024 * 1024,
      maxWidth: 1600,
      webpQuality: 82,
    },
  };
}

export function ContentProvider({ children }) {
  const [content, setContent] = useState(() => mergeContent(defaultContent, null));
  const [loading, setLoading] = useState(true);
  const [apiOnline, setApiOnline] = useState(false);
  const { updateCustomTheme } = useTheme();

  const refreshContent = useCallback(async () => {
    try {
      const data = await apiClient.get('/content');
      const merged = mergeContent(defaultContent, data);
      setContent(merged);
      setApiOnline(true);
      if (data?.theme) {
        updateCustomTheme(merged.theme);
      }
      return merged;
    } catch {
      // Seamless offline fallback so demo always renders cleanly
      setApiOnline(false);
      return null;
    } finally {
      setLoading(false);
    }
  }, [updateCustomTheme]);

  useEffect(() => {
    let active = true;
    apiClient
      .get('/content')
      .then((data) => {
        if (!active) return;
        const merged = mergeContent(defaultContent, data);
        setContent(merged);
        setApiOnline(true);
        if (data?.theme) {
          updateCustomTheme(merged.theme);
        }
      })
      .catch(() => {
        if (active) setApiOnline(false);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [updateCustomTheme]);

  return (
    <ContentContext.Provider
      value={{
        content,
        setContent,
        loading,
        apiOnline,
        refreshContent,
      }}
    >
      {children}
    </ContentContext.Provider>
  );
}

// eslint-disable-next-line react-refresh/only-export-components
export function useContent() {
  const ctx = useContext(ContentContext);
  if (!ctx) {
    throw new Error('useContent must be used within a ContentProvider');
  }
  return ctx;
}
