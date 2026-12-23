import { applyTheme } from '@portfolio/ui';
import { useEffect, useSyncExternalStore } from 'react';
import { useSettings } from './hooks.ts';

function useMediaQuery(query: string): boolean {
  return useSyncExternalStore(
    (onChange) => {
      const list = window.matchMedia(query);
      list.addEventListener('change', onChange);
      return () => {
        list.removeEventListener('change', onChange);
      };
    },
    () => window.matchMedia(query).matches,
    () => false,
  );
}

/** The theme actually shown (resolves `auto` with the OS preference). */
export function useEffectiveTheme(): 'light' | 'dark' {
  const theme = useSettings('appearance', 'theme');
  const prefersDark = useMediaQuery('(prefers-color-scheme: dark)');
  return theme === 'auto' ? (prefersDark ? 'dark' : 'light') : theme;
}

/** Mirrors appearance/accessibility/locale settings onto <html>. */
export function useThemeApplier(): void {
  const theme = useSettings('appearance', 'theme');
  const accent = useSettings('appearance', 'accent');
  const largeText = useSettings('accessibility', 'largeText');
  const reduceMotion = useSettings('accessibility', 'reduceMotion');
  const locale = useSettings('region', 'locale');
  const prefersDark = useMediaQuery('(prefers-color-scheme: dark)');
  const prefersReducedMotion = useMediaQuery('(prefers-reduced-motion: reduce)');

  useEffect(() => {
    const root = document.documentElement;
    applyTheme(root, {
      theme: theme === 'auto' ? (prefersDark ? 'dark' : 'light') : theme,
      accent,
      largeText,
      reduceMotion: reduceMotion === 'system' ? prefersReducedMotion : reduceMotion === 'on',
    });
    root.lang = locale;
  }, [theme, accent, largeText, reduceMotion, locale, prefersDark, prefersReducedMotion]);
}
