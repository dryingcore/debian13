import { ACCENTS, type AccentId } from '../tokens/accents.ts';

export interface ThemeInput {
  theme: 'light' | 'dark';
  accent: AccentId;
  largeText: boolean;
  reduceMotion: boolean;
}

export function applyTheme(root: HTMLElement, input: ThemeInput): void {
  const accent = ACCENTS[input.accent];
  root.dataset['theme'] = input.theme;
  root.style.setProperty('--accent-bg', accent.bg);
  root.style.setProperty('--accent-fg', accent.fg);
  root.style.setProperty('--accent-color', accent.bg);
  root.style.setProperty('--font-scale', input.largeText ? '1.15' : '1');
  root.style.setProperty('--motion-scale', input.reduceMotion ? '0' : '1');
}
