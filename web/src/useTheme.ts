import { useCallback, useEffect, useState } from 'react';
import {
  applyTheme,
  loadStoredTheme,
  resolveInitialTheme,
  resolveInitialThemeStyle,
  saveStoredTheme,
  saveStoredThemeStyle,
  type Theme,
  type ThemeStyle,
} from './theme';

/** Manages light/dark mode + visual style preset state, DOM sync, and OS preference fallback. */
export function useTheme() {
  const [theme, setTheme] = useState<Theme>(() => resolveInitialTheme());
  const [themeStyle, setThemeStyleState] = useState<ThemeStyle>(() => resolveInitialThemeStyle());

  useEffect(() => {
    applyTheme(theme, themeStyle);
  }, [theme, themeStyle]);

  useEffect(() => {
    if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') {
      return;
    }

    const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)');
    const handleChange = (event: MediaQueryListEvent) => {
      if (loadStoredTheme() === null) {
        setTheme(event.matches ? 'dark' : 'light');
      }
    };

    if (typeof mediaQuery.addEventListener === 'function') {
      mediaQuery.addEventListener('change', handleChange);
      return () => mediaQuery.removeEventListener('change', handleChange);
    }

    if (typeof mediaQuery.addListener === 'function') {
      mediaQuery.addListener(handleChange);
      return () => mediaQuery.removeListener(handleChange);
    }
  }, []);

  const toggleTheme = useCallback(() => {
    setTheme((current) => {
      const next: Theme = current === 'dark' ? 'light' : 'dark';
      saveStoredTheme(next);
      return next;
    });
  }, []);

  const setThemeStyle = useCallback((nextStyle: ThemeStyle) => {
    saveStoredThemeStyle(nextStyle);
    setThemeStyleState(nextStyle);
  }, []);

  return { theme, toggleTheme, themeStyle, setThemeStyle };
}
