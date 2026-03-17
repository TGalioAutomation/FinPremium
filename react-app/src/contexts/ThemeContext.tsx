import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import type { ReactNode } from 'react';
import { settingsService } from '../services/api/settingsService';
import { getAccessToken } from '../services/api/storage';

export type ThemePreference = 'light' | 'dark' | 'system';
export type ResolvedTheme = 'light' | 'dark';

const THEME_STORAGE_KEY = 'finpremium.theme_preference';

interface ThemeContextValue {
  readonly preference: ThemePreference;
  readonly resolvedTheme: ResolvedTheme;
  readonly setPreference: (next: ThemePreference) => void;
  readonly toggle: () => void;
}

const ThemeContext = createContext<ThemeContextValue | undefined>(undefined);

const getSystemTheme = (): ResolvedTheme => {
  if (typeof window === 'undefined') return 'light';
  return window.matchMedia?.('(prefers-color-scheme: dark)')?.matches ? 'dark' : 'light';
};

const resolveTheme = (preference: ThemePreference): ResolvedTheme => {
  if (preference === 'system') return getSystemTheme();
  return preference;
};

const applyThemeToDom = (theme: ResolvedTheme) => {
  if (typeof document === 'undefined') return;
  const root = document.documentElement;
  root.classList.toggle('dark', theme === 'dark');
  root.dataset.theme = theme;
};

export const ThemeProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [preference, setPreferenceState] = useState<ThemePreference>(() => {
    if (typeof window === 'undefined') return 'system';
    const stored = window.localStorage.getItem(THEME_STORAGE_KEY);
    return stored === 'light' || stored === 'dark' || stored === 'system' ? stored : 'system';
  });

  const resolvedTheme = useMemo(() => resolveTheme(preference), [preference]);

  const persistPreference = useCallback((next: ThemePreference) => {
    try {
      window.localStorage.setItem(THEME_STORAGE_KEY, next);
    } catch {
      // ignore storage failures
    }
  }, []);

  const setPreference = useCallback(
    (next: ThemePreference) => {
      setPreferenceState(next);
      if (typeof window !== 'undefined') {
        persistPreference(next);
      }

      // Best-effort sync to backend settings when authenticated.
      if (getAccessToken()) {
        void settingsService.updateSettings({ theme_preference: next }).catch(() => undefined);
      }
    },
    [persistPreference],
  );

  const toggle = useCallback(() => {
    const next: ThemePreference =
      preference === 'light'
        ? 'dark'
        : preference === 'dark'
          ? 'system'
          : 'light';
    setPreference(next);
  }, [preference, setPreference]);

  // Apply resolved theme immediately.
  useEffect(() => {
    applyThemeToDom(resolvedTheme);
  }, [resolvedTheme]);

  // Listen for system theme changes when preference is "system".
  useEffect(() => {
    if (typeof window === 'undefined') return;
    if (preference !== 'system') return;

    const media = window.matchMedia?.('(prefers-color-scheme: dark)');
    if (!media) return;

    const onChange = () => {
      applyThemeToDom(getSystemTheme());
    };

    if (typeof media.addEventListener === 'function') {
      media.addEventListener('change', onChange);
      return () => media.removeEventListener('change', onChange);
    }

    // Safari fallback
    media.addListener(onChange);
    return () => media.removeListener(onChange);
  }, [preference]);

  // Pull server preference once (if available) to reduce mismatch across devices.
  useEffect(() => {
    if (!getAccessToken()) return;
    let cancelled = false;

    void settingsService
      .getSettings()
      .then((settings) => {
        if (cancelled) return;
        const serverPref = settings.theme_preference;
        if (serverPref === 'light' || serverPref === 'dark' || serverPref === 'system') {
          setPreferenceState(serverPref);
          persistPreference(serverPref);
        }
      })
      .catch(() => undefined);

    return () => {
      cancelled = true;
    };
  }, [persistPreference]);

  const value = useMemo(
    () => ({
      preference,
      resolvedTheme,
      setPreference,
      toggle,
    }),
    [preference, resolvedTheme, setPreference, toggle],
  );

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
};

// eslint-disable-next-line react-refresh/only-export-components
export const useTheme = () => {
  const context = useContext(ThemeContext);
  if (!context) {
    throw new Error('useTheme must be used within ThemeProvider');
  }
  return context;
};
