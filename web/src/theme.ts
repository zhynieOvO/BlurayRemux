export type Theme = 'light' | 'dark';
export type ThemeStyle = 'macos' | 'cinema' | 'linear' | 'console' | 'paper';

export const themeStorageKey = 'mkv-maker-theme';
export const themeStyleStorageKey = 'mkv-maker-theme-style';

export const THEME_STYLES: readonly ThemeStyle[] = [
  'macos',
  'cinema',
  'linear',
  'console',
  'paper',
] as const;

export type ThemeStyleSwatch = {
  light: { canvas: string; surface: string; accent: string };
  dark: { canvas: string; surface: string; accent: string };
};

export const THEME_STYLE_SWATCHES: Record<ThemeStyle, ThemeStyleSwatch> = {
  macos: {
    light: { canvas: '#f5f5f7', surface: '#ffffff', accent: '#0071e3' },
    dark: { canvas: '#1c1c1e', surface: '#252528', accent: '#0a84ff' },
  },
  cinema: {
    light: { canvas: '#f6f3ee', surface: '#fffdf9', accent: '#b45309' },
    dark: { canvas: '#0e0d0c', surface: '#181614', accent: '#f59e0b' },
  },
  linear: {
    light: { canvas: '#fafafa', surface: '#ffffff', accent: '#4f46e5' },
    dark: { canvas: '#09090b', surface: '#121216', accent: '#6366f1' },
  },
  console: {
    light: { canvas: '#ecebe6', surface: '#f9f8f5', accent: '#c2410c' },
    dark: { canvas: '#111214', surface: '#191b1e', accent: '#f97316' },
  },
  paper: {
    light: { canvas: '#f4f0e8', surface: '#fcfaf5', accent: '#1f6f54' },
    dark: { canvas: '#191815', surface: '#23211d', accent: '#34a87d' },
  },
};

export const THEME_COLORS: Record<Theme, string> = {
  light: THEME_STYLE_SWATCHES.macos.light.canvas,
  dark: THEME_STYLE_SWATCHES.macos.dark.canvas,
};

export function isThemeStyle(value: unknown): value is ThemeStyle {
  return (
    value === 'macos' ||
    value === 'cinema' ||
    value === 'linear' ||
    value === 'console' ||
    value === 'paper'
  );
}

/** Loads an explicitly saved light/dark theme preference from localStorage, if valid. */
export function loadStoredTheme(): Theme | null {
  if (typeof window === 'undefined') {
    return null;
  }
  try {
    const stored = window.localStorage.getItem(themeStorageKey);
    if (stored === 'light' || stored === 'dark') {
      return stored;
    }
    return null;
  } catch {
    return null;
  }
}

/** Persists the user's explicit light/dark preference to localStorage. */
export function saveStoredTheme(theme: Theme): void {
  if (typeof window === 'undefined') {
    return;
  }
  try {
    window.localStorage.setItem(themeStorageKey, theme);
  } catch {
    // Ignore storage quota or privacy-mode restrictions.
  }
}

/** Loads a saved theme style preset from localStorage, if valid. */
export function loadStoredThemeStyle(): ThemeStyle | null {
  if (typeof window === 'undefined') {
    return null;
  }
  try {
    const stored = window.localStorage.getItem(themeStyleStorageKey);
    return isThemeStyle(stored) ? stored : null;
  } catch {
    return null;
  }
}

/** Persists the user's selected theme style preset to localStorage. */
export function saveStoredThemeStyle(style: ThemeStyle): void {
  if (typeof window === 'undefined') {
    return;
  }
  try {
    window.localStorage.setItem(themeStyleStorageKey, style);
  } catch {
    // Ignore storage quota or privacy-mode restrictions.
  }
}

/** Detects the operating system's preferred color scheme, defaulting to light. */
export function getSystemTheme(): Theme {
  if (typeof window !== 'undefined' && typeof window.matchMedia === 'function') {
    return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
  }
  return 'light';
}

/** Resolves the initial light/dark theme from stored preference or OS fallback. */
export function resolveInitialTheme(): Theme {
  return loadStoredTheme() ?? getSystemTheme();
}

/** Resolves the initial theme style preset from stored preference or macos default. */
export function resolveInitialThemeStyle(): ThemeStyle {
  return loadStoredThemeStyle() ?? 'macos';
}

/** Applies the active theme mode, theme style dataset attribute, and theme-color metadata. */
export function applyTheme(theme: Theme, style: ThemeStyle = 'macos'): void {
  if (typeof document === 'undefined') {
    return;
  }
  document.documentElement.classList.toggle('dark', theme === 'dark');
  document.documentElement.dataset.themeStyle = style;
  const meta = document.querySelector('meta[name="theme-color"]');
  if (meta) {
    meta.setAttribute('content', THEME_STYLE_SWATCHES[style][theme].canvas);
  }
}
