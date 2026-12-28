'use client';

import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';

export type ThemeMode = 'light' | 'dark';

interface ThemeContextValue {
  theme: ThemeMode;
  setTheme: (next: ThemeMode) => void;
  toggleTheme: () => void;
}

const ThemeContext = createContext<ThemeContextValue | undefined>(undefined);

const STORAGE_KEY = 'belttrack-theme';
const COOKIE_NAME = 'belttrack-theme';

function persistTheme(next: ThemeMode) {
  if (typeof document !== 'undefined') {
    document.documentElement.dataset.theme = next;
    const isSecure = window.location.protocol === 'https:';
    document.cookie = `${COOKIE_NAME}=${next}; path=/; max-age=31536000; samesite=lax${isSecure ? '; secure' : ''}`;
  }
  try {
    localStorage.setItem(STORAGE_KEY, next);
  } catch {
    // Ignore storage quota / privacy mode errors
  }
}

export function ThemeProvider({
  initialTheme,
  children,
}: {
  initialTheme?: ThemeMode;
  children: React.ReactNode;
}) {
  const [theme, setThemeState] = useState<ThemeMode>(initialTheme ?? 'light');

  useEffect(() => {
    let resolved: ThemeMode | null = initialTheme ?? null;

    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      if (stored === 'dark' || stored === 'light') {
        resolved = stored;
      }
    } catch {
      // Ignore storage errors
    }

    if (!resolved) {
      const prefersDark =
        typeof window !== 'undefined' &&
        typeof window.matchMedia === 'function' &&
        window.matchMedia('(prefers-color-scheme: dark)').matches;
      resolved = prefersDark ? 'dark' : 'light';
    }

    document.documentElement.dataset.theme = resolved;
    setThemeState(resolved);
  }, [initialTheme]);

  const setTheme = useCallback((next: ThemeMode) => {
    persistTheme(next);
    setThemeState(next);
  }, []);

  const toggleTheme = useCallback(() => {
    setThemeState((prev) => {
      const next: ThemeMode = prev === 'dark' ? 'light' : 'dark';
      persistTheme(next);
      return next;
    });
  }, []);

  return (
    <ThemeContext.Provider value={{ theme, setTheme, toggleTheme }}>
      {children}
    </ThemeContext.Provider>
  );
}

export function useTheme(): ThemeContextValue {
  const ctx = useContext(ThemeContext);
  if (!ctx) {
    throw new Error('useTheme must be used within a ThemeProvider');
  }
  return ctx;
}
